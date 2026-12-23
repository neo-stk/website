#!/usr/bin/env bash
# The console the docs screenshots are taken from: a NeoDesk server built
# from a checkout of neodeskapp/neodesk, in a Docker container with fresh
# demo data. The console answers on http://127.0.0.1:25080, and Caddy
# (shots/Caddyfile) serves it as https://desk.fernhill-it.de on
# 127.0.0.1:25443, which shots.ts maps that name to (the "resolve" in
# shots.json), so the pages show the sample company's address.
#
#   shots/console.sh up <server checkout>   build the server and start the console
#   shots/console.sh down                   remove it
#
# "up" builds the web console (npm run build in web-ui, which needs its
# node_modules) and the server and devseed with Go into $ND_SHOTS_BIN
# (default ~/.cache/neodesk-shots), then starts the container ndshots. The
# admin password ends up in $ND_SHOTS_BIN/admin_password and the device
# tokens in $ND_SHOTS_BIN/devices/, for shots/data.ts and shots.ts.
#
# Two mail servers of the sample company run next to it: ndshots-mail
# (GreenMail) holds the mailbox the console reads over IMAP, and data.ts
# hands mail to its SMTP port on 127.0.0.1:25587; ndshots-smtp (Mailpit) is
# the server the console sends through, with STARTTLS and a certificate of a
# CA made for this run that only the console's container trusts.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
bin="${ND_SHOTS_BIN:-$HOME/.cache/neodesk-shots}"
name=ndshots
remove() {
	docker rm -f "$name-https" "$name" "$name-mail" "$name-smtp" >/dev/null 2>&1 || true
	# The relay nodes and computers of the Sites shots (shots/data.ts)
	docker ps -aq --filter label="$name" | xargs -r docker rm -f >/dev/null 2>&1 || true
	docker network ls -q --filter label="$name" | xargs -r docker network rm >/dev/null 2>&1 || true
	docker volume ls -q --filter label="$name" | xargs -r docker volume rm >/dev/null 2>&1 || true
	docker network rm "$name" >/dev/null 2>&1 || true
}
case "${1:-}" in
	up)
		src="$(cd "${2:?name the server checkout}" && pwd)"
		mkdir -p "$bin"
		(cd "$src/web-ui" && npm run build)
		(cd "$src/neodesk-server" && go run ./cmd/embed-webui -from ../web-ui/build \
			&& CGO_ENABLED=0 go build -o "$bin/neodesk-server" . \
			&& CGO_ENABLED=0 go build -o "$bin/devseed" ./cmd/devseed \
			&& CGO_ENABLED=0 go build -o "$bin/sites-e2e-peer" ./cmd/sites-e2e-peer)
		# The SMTP server's certificate, and the system's CAs with its CA for the console
		mkdir -p "$bin/tls" "$bin/certs"
		openssl req -x509 -newkey rsa:2048 -nodes -days 30 -subj "/CN=Shots test CA" \
			-keyout "$bin/tls/ca.key" -out "$bin/tls/ca.crt" 2>/dev/null
		openssl req -newkey rsa:2048 -nodes -subj "/CN=smtp.fernhill-it.de" \
			-keyout "$bin/tls/smtp.key" -out "$bin/tls/smtp.csr" 2>/dev/null
		openssl x509 -req -in "$bin/tls/smtp.csr" -CA "$bin/tls/ca.crt" -CAkey "$bin/tls/ca.key" -CAcreateserial -days 30 \
			-extfile <(printf 'subjectAltName=DNS:smtp.fernhill-it.de\n') -out "$bin/tls/smtp.crt" 2>/dev/null
		chmod 644 "$bin/tls/smtp.key"
		cat /etc/ssl/certs/ca-certificates.crt "$bin/tls/ca.crt" > "$bin/certs/ca-certificates.crt"
		remove
		docker network create "$name" >/dev/null
		docker run -d --name "$name-mail" --network "$name" --network-alias mail.fernhill.example.org -p 127.0.0.1:25587:587 \
			-e GREENMAIL_OPTS='-Dgreenmail.hostname=0.0.0.0 -Dgreenmail.auth.disabled -Dgreenmail.imaps.port=3993 -Dgreenmail.smtp.port=587' \
			greenmail/standalone:2.1.3 >/dev/null
		docker run -d --name "$name-smtp" --network "$name" --network-alias smtp.fernhill-it.de -v "$bin/tls:/tls:ro" \
			-e MP_SMTP_BIND_ADDR=0.0.0.0:587 -e MP_SMTP_AUTH_ACCEPT_ANY=1 -e MP_SMTP_TLS_CERT=/tls/smtp.crt -e MP_SMTP_TLS_KEY=/tls/smtp.key \
			axllent/mailpit:v1.27.11 >/dev/null
		# ND_DEV_MOCK_REMOTE: the browser viewer draws a made-up desktop for a seeded computer
		docker run -d --name "$name" --network "$name" --hostname desk -e ND_DEV_MOCK_REMOTE=1 \
			-p 127.0.0.1:25080:5000 -p 127.0.0.1:25443:443 \
			-v "$here:/nd:ro" -v "$bin:/ndbin:ro" -v "$bin/certs:/etc/ssl/certs:ro" node:22-bookworm-slim bash /nd/instance.sh >/dev/null
		for _ in $(seq 1 120); do
			if docker exec "$name" test -f /stack/ready 2>/dev/null; then break; fi
			if [ "$(docker inspect -f '{{.State.Running}}' "$name")" != true ]; then docker logs --tail 40 "$name"; exit 1; fi
			sleep 3
		done
		docker exec "$name" test -f /stack/ready || { docker logs --tail 40 "$name"; exit 1; }
		docker run -d --name "$name-https" --network "container:$name" \
			-v "$here/Caddyfile:/etc/caddy/Caddyfile:ro" caddy:2.10.2 >/dev/null
		umask 077
		docker exec "$name" cat /stack/secrets/admin_password > "$bin/admin_password"
		rm -rf "$bin/devices" && docker cp "$name:/stack/secrets/devices" "$bin/devices" >/dev/null
		echo "The console is up on http://127.0.0.1:25080 and as https://desk.fernhill-it.de on 127.0.0.1:25443"
		;;
	down)
		remove
		;;
	*)
		sed -n '2,13p' "$0"
		exit 2
		;;
esac
