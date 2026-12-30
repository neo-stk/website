---
title: Reverse proxy and TLS
description: Give the web console HTTPS with Let's Encrypt on Docker, with nginx or Caddy in front, or with its own certificate, and check what clients get.
order: 3
related: /docs/operations/ports, /docs/operations/security
icon: lock
---

The web console listens on plain HTTP on port 3375. Before people use it over the internet, give it HTTPS. Remote desktop in the browser needs it too: over plain HTTP NeoDesk Viewer, which runs in the browser, shows only devices with a hardware H.264 encoder (see [HTTPS for every device](/docs/console/remote-in-browser#https-for-every-device)). There are three ways:

- Docker with a DNS name for the server: the install script puts Traefik in front of the console, with a certificate from Let's Encrypt. See [HTTPS with Let's Encrypt on Docker](#https-with-lets-encrypt-on-docker).
- A reverse proxy of your own, such as nginx or Caddy. Most of this page is about this way, from [What goes through the proxy](#what-goes-through-the-proxy) on, with complete examples, the settings NeoDesk needs behind a proxy, and what a proxy cannot carry.
- The console's own HTTPS, with a certificate you give it. See [HTTPS without a proxy](#https-without-a-proxy).

## HTTPS with Let's Encrypt on Docker {#https-with-lets-encrypt-on-docker}

On a Docker install, `--domain` makes the install script add a Traefik container in front of the console. Traefik gets a certificate for the name from Let's Encrypt, renews it by itself and sends plain HTTP on to HTTPS. The name has to point at the server, and ports 80 and 443 have to be free on the host and reachable from the internet.

For an install that runs already, run the script with the DNS name in place of `<domain>`:

```bash
sudo bash /opt/neodesk/docker/neodesk-docker.sh --domain <domain>
```

`--email <email-address>` is optional and gives your Let's Encrypt account a contact address. The one-line install takes the same options. The script turns on the compose profile `traefik`, publishes the console's own ports 3375 and 5443 on `127.0.0.1` only, and sets `TRUST_PROXY=1` and `PANEL_PUBLIC_URL=https://<domain>`. `--letsencrypt-staging` gets a test certificate from Let's Encrypt's staging server, and `--no-traefik` takes it all out again, `TRUST_PROXY` included. [HTTPS with Let's Encrypt](/docs/getting-started/docker#https-with-lets-encrypt) on the Docker page has the details.

Use your own proxy instead when another web server already has ports 80 and 443 on the host, or when the server can't be reached from the internet on port 80, where Let's Encrypt checks the name.

A new install on Docker Engine 27 or newer gets an IPv6 network for its containers (`NEODESK_IPV6=true` in `.env`), so Traefik and the console see visitors over IPv6 with their own address, as over IPv4. Without that network (an older engine, `--no-ipv6`, or an install from before the setting), Docker hands IPv6 visitors to Traefik through its own proxy, and the console sees each of them as the Docker network's gateway, such as `172.18.0.1`: the activity log shows that address, and the sign-in limits count all IPv6 visitors as one. To switch, set `NEODESK_IPV6=true` in `.env` and make the network again:

```bash
cd /opt/neodesk/docker && docker compose down && docker compose up -d
```

## Which port the proxy forwards to

The console's default port is 3375 since 3.6.0-rc.5; it was 5000. The examples on this page use 3375.

- New installs use 3375.
- Linux and Windows installs made before 3.6.0-rc.5 keep 5000, because their env file names it. A proxy in front of them stays on 5000.
- Docker installs with the default compose file move to 3375 at their next update with the script. After that update, a proxy in front of a Docker install has to forward to 3375, unless you keep 5000 with `NEODESK_CONSOLE_PORT=5000` in `/opt/neodesk/docker/.env`. Traefik, set up with `--domain`, follows by itself.

`CONSOLE_PORT` or `PORT` in the env file, and `NEODESK_CONSOLE_PORT` in Docker's `.env`, name the port an install uses. See [Ports and firewall](/docs/operations/ports#the-consoles-port-before-360-rc5).

## What goes through the proxy

- The console on port 3375: its pages, its API under `/api/`, and its WebSockets under `/ws/`, which carry remote desktop in the browser and live updates. The proxy has to pass WebSocket upgrades.
- The client API, which the console's port also serves under `/client-api`, so the same host name carries it. See [HTTPS for the client API](#https-for-the-client-api).
- Clients that connect over WebSocket, under `/ws/id` and `/ws/relay`. See [Clients that connect over WebSocket](#clients-that-connect-over-websocket).

The ID server (21116, TCP and UDP), the relay (21117) and the NAT test (21115) speak the RustDesk protocol, not HTTP. An HTTP proxy cannot carry them, so clients connect to those ports directly. See [Ports and firewall](/docs/operations/ports).

Send every path on the console's host name to the console. It uses `/ws/rendezvous` and `/ws/relay` itself for remote desktop in the browser, and passes `/ws/id` and `/ws/relay` of clients to the ID server and the relay, so don't route those paths to another port.

## Keep the console local

With the proxy on the same machine, let only the proxy reach the console's port:

- Docker: set `NEODESK_CONSOLE_BIND=127.0.0.1` in the `.env` file next to the compose file, or `[::1]` for a proxy that connects over IPv6 loopback, then recreate the container in that folder. The console's ports are then published on the loopback address only; without the setting they are published on every address, IPv6 included. With `--domain` the install script sets this for you.

  ```bash
  docker compose up -d
  ```

- Linux and Windows: set `HOST=127.0.0.1` in the env file. The installers also turn on HTTPS with a self-signed certificate, and the plain port then only redirects to 5443, so set `HTTPS_ENABLED=false` as well. Restart the service.

With the proxy on another machine, keep `HOST=0.0.0.0`, allow the console's port only from the proxy's address in the firewall and put that address into `TRUSTED_PROXIES`.

On Linux, the installer can make these settings. Start it:

```bash
sudo neodesk-setup
```

Then choose **Configure SSL certificates**, then **External reverse proxy**. A new install offers the same at its end. It asks for the console's public host name, turns off the console's own HTTPS, and sets `HOST`, `TRUST_PROXY=Y`, `PANEL_PUBLIC_HOST`, `PANEL_PUBLIC_URL`, `PUBLIC_SERVER_ID`, `WS_ALLOWED_ORIGINS` and `TRUSTED_PROXIES`. For a proxy on another machine it asks for the proxy's address, an IP address or a network, several with commas. With Enter you set it later in the env file. It also takes TLS off the ID server and relay, and writes example configurations for Caddy or nginx to `/opt/neodesk/reverse-proxy/`.

## nginx

Get a certificate for the console's host name first, for example with certbot; the paths below are where certbot keeps it. Then save this as a site, for example `/etc/nginx/conf.d/neodesk.conf`, with the host name in place of `<server-address>`:

```nginx
map $http_upgrade $connection_upgrade {
    default upgrade;
    ''      close;
}

server {
    listen 80;
    listen [::]:80;
    server_name <server-address>;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    listen [::]:443 ssl;
    server_name <server-address>;

    ssl_certificate     /etc/letsencrypt/live/<server-address>/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/<server-address>/privkey.pem;

    # The console takes backups of up to 200 MB for a restore
    client_max_body_size 200m;

    add_header Strict-Transport-Security "max-age=31536000" always;

    location / {
        proxy_pass http://127.0.0.1:3375;
        proxy_http_version 1.1;
        proxy_set_header Host $http_host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
        proxy_read_timeout 1h;
        proxy_send_timeout 1h;
    }
}
```

The long timeouts keep remote sessions in the browser open. `$http_host` passes the host name with its port: the console accepts a WebSocket only from its own address, and nginx's `$host` drops the port, so on a proxy port other than 443 every WebSocket would fail with 403, and with it live updates, chat and remote desktop in the browser. `Strict-Transport-Security` tells browsers to use HTTPS for this name from then on. `$proxy_add_x_forwarded_for` works as well as `$remote_addr`: the console and the server's API walk `X-Forwarded-For` from the right and take the first address that is not a trusted proxy, so entries a client wrote itself don't count.

Check and load the configuration:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

Then set `TRUST_PROXY` and `TRUSTED_PROXIES` as in [Trusting the proxy](#trusting-the-proxy).

## Caddy

Caddy gets and renews the certificate itself, passes WebSocket upgrades and sets the forwarded headers. Add this to `/etc/caddy/Caddyfile`, with the console's host name in place of `<server-address>`:

```caddy
<server-address> {
	header Strict-Transport-Security "max-age=31536000"
	reverse_proxy 127.0.0.1:3375
}
```

The `header` line makes browsers use HTTPS for this name from then on; Caddy doesn't send it by itself. Then reload Caddy and set `TRUST_PROXY` and `TRUSTED_PROXIES` as in [Trusting the proxy](#trusting-the-proxy):

```bash
sudo systemctl reload caddy
```

## Quantum-safe key exchange {#quantum-safe-key-exchange}

Browsers offer the hybrid key exchange X25519MLKEM768 when they connect over HTTPS. The NeoDesk apps don't offer it yet. A recorded connection that uses it stays closed even if someone can break X25519 one day. The console's own HTTPS supports it without any setting. With a proxy in front, the proxy decides:

- nginx needs OpenSSL 3.5 or newer. Debian 13 has it; Debian 12 and Ubuntu 24.04 have an older one. `nginx -V` shows the version. Leave `ssl_ecdh_curve` out of the configuration, or put `X25519MLKEM768` first in it.
- Caddy needs 2.10 or newer.
- Traefik needs 3.5 or newer. The Docker install with `--domain` brings a newer one; an older install gets it with its next update.

TLS 1.3 has to be on, which it is by default in all three. With an older proxy everything keeps working, with X25519 alone.

To see what your proxy picks, run this on a machine with OpenSSL 3.5 or newer, with the console's host name in place of `<server-address>`:

```bash
openssl s_client -connect <server-address>:443 -servername <server-address> </dev/null 2>&1 | grep -E 'Negotiated|Temp Key'
```

`Negotiated TLS1.3 group: X25519MLKEM768` is the hybrid key exchange. `Peer Temp Key: X25519` is the classical one.

## Trusting the proxy

Behind a proxy, every request reaches NeoDesk from the proxy's address. `TRUST_PROXY` tells NeoDesk to take the client's address, the scheme and the host from the proxy's headers instead.

Set it with every proxy of your own. Without it the console works, but:

- the session cookies are not marked Secure, because the console doesn't believe the proxy's `X-Forwarded-Proto: https`,
- the sign-in limits and lockouts count every person as the proxy,
- the activity log shows the proxy's address for everyone.

The console's log then says so once, at the first request that carries forwarded headers:

```text
[console] WARN: requests from <proxy-address> carry X-Forwarded-Proto: https, but TRUST_PROXY does not trust that address: the console's cookies are not Secure and the activity log shows the proxy's address. Behind a reverse proxy, set TRUST_PROXY (for example TRUST_PROXY=1, or the proxy's address)
```

`TRUSTED_PROXIES` names the addresses or networks of your proxies, separated by commas. Set it together with `TRUST_PROXY`:

- **The console's port** takes the client's address from the proxy with `TRUST_PROXY` on. An on value such as `Y`, `true` or `1` trusts one proxy in front of it; a larger number trusts that many; a comma-separated list of addresses or ranges (or `loopback`, `linklocal`, `uniquelocal`) trusts proxies with those addresses. With `TRUSTED_PROXIES` set as well, an on value or a number counts only for connections from one of its addresses. Without it the console believes whoever reaches its port, so let only the proxy reach it.
- **The ports for the apps** (the API on 21114, the client API on 21121 and the WebSocket ports 21118 and 21119) take it only from the addresses in `TRUSTED_PROXIES`. Without the setting they ignore the headers, and all apps behind a proxy count as one client: a few wrong passwords then stop the sign-in for all of them for some minutes. The server says at its start that `TRUSTED_PROXIES` is missing, and at the first request that comes through such a proxy: `[client-api] WARN: requests from <proxy-address> carry X-Forwarded-For, but TRUSTED_PROXIES does not name that address: all apps behind it count as one client.`

A proxy in front of 21114 or 21121 has to send `X-Forwarded-For`. `X-Real-IP` alone doesn't count there for chat, tickets and recordings.

Pass the header `Sec-WebSocket-Protocol` on. nginx, Caddy and Traefik do that by themselves.

If one proxy stands in front of the console and another in front of the apps' ports, name both. When `TRUSTED_PROXIES` leaves out the proxy in front of the console, passkeys and the console's network restriction don't work.

[NeoDesk Companion](/docs/console/companion#install-it-silently) needs `TRUSTED_PROXIES` too when its API address is the console: the console hands some of its calls, such as joining and the heartbeat, to the server's API. The Traefik setup of the Docker install script carries only the console, so it needs `TRUSTED_PROXIES` only when Companions reach the server through it.

`Y` works for both parts. For a proxy on the same machine as a Linux or Windows install, put this in the env file:

```ini
TRUST_PROXY=Y
TRUSTED_PROXIES=127.0.0.1/32,::1/128
```

In Docker, put both lines in the `.env` file next to the compose file. Requests from a proxy on the host reach the container from the Docker network, so use that network's range for `TRUSTED_PROXIES`. Compose puts the name of the install folder in front of the network's name: an install made with the script, in `/opt/neodesk/docker`, has the network `docker_neodesk-net`, and a compose file in a folder `neodesk` has `neodesk_neodesk-net`. `docker network ls` lists the networks. For an install made with the script, this shows the range under `Subnet`:

```bash
docker network inspect docker_neodesk-net
```

Name the network and not a container's address, which changes when the container is made anew.

::: warning
Without `TRUSTED_PROXIES`, `TRUST_PROXY=Y` trusts whoever connects to the console. Set `TRUSTED_PROXIES`, or make sure only the proxy can reach the console's port.
:::

## Secure cookies

The console marks its session and form cookies Secure when the request came over HTTPS: on its own HTTPS port, or through a trusted proxy that sends `X-Forwarded-Proto: https`. Behind a proxy that ends TLS, set `TRUST_PROXY` and leave `HTTPS_ENABLED` off; nginx with the configuration above and Caddy both send that header.

`HTTPS_ENABLED=true` belongs to a console that serves HTTPS itself. With a certificate in `SSL_CERT_PATH` and `SSL_KEY_PATH`, the plain port then only redirects to its own HTTPS port, and a proxy that sends requests to the plain port gets no console. The Linux and Windows installers turn it on, so set `HTTPS_ENABLED=false` there when a proxy sits in front, as in [Keep the console local](#keep-the-console-local).

## HTTPS for the client API

The console's port serves the client API under `/client-api` as well, the same API as port 21121. A proxy that sends every path to the console, as in the examples above, carries it already. Enter `https://<server-address>/client-api` as **Public API URL** under **Settings**, **Server**, **General**, and new clients get that address. The installer's **External reverse proxy** setting sets it for you, unless an API address was set before.

This works on every install type. Clients set up with `http://<server-address>:21121` keep working on port 21121.

If you'd rather give the API a host name of its own, route a second host name through the proxy to the client API port, 21121 on every install type. For nginx, add this server block next to the one above, with the API's host name in place of `<api-address>`:

```nginx
server {
    listen 443 ssl;
    listen [::]:443 ssl;
    server_name <api-address>;

    ssl_certificate     /etc/letsencrypt/live/<api-address>/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/<api-address>/privkey.pem;

    location / {
        proxy_pass http://127.0.0.1:21121;
        proxy_http_version 1.1;
        proxy_set_header Host $http_host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
    }
}
```

For Caddy, with the API's host name in place of `<api-address>`:

```caddy
<api-address> {
	reverse_proxy 127.0.0.1:21121
}
```

Then enter `https://<api-address>` as **Public API URL** under **Settings**, **Server**, **General**, and set `TRUSTED_PROXIES` as described above, because the proxy sends these requests to the server's own port.

The server can also serve TLS on its API port itself, with `TLS_API=Y`, `TLS_CERT` and `TLS_KEY`. The port then takes HTTPS only, and clients set up with an `http://` address fail. `TLS_SIGNAL=Y` and `TLS_RELAY=Y` are different: they add TLS to the ID server and relay ports and still take plain connections there.

## Clients that connect over WebSocket {#clients-that-connect-over-websocket}

**Connect over WebSocket** in NeoDesk Desktop (**Use WebSocket** in RustDesk) is for networks that let only HTTPS out. With a DNS name as ID server, and an API address that starts with `https://`, the app opens `wss://<id-server-address>/ws/id` and `/ws/relay` on port 443. The console answers both, so a proxy that sends every path to the console, as in the examples above, is enough.

- Enter the console's host name as **Public ID server** under **Settings**, **Server**, **General**, so the clients' ID server and relay both carry it.
- Set `TRUST_PROXY` and `TRUSTED_PROXIES`, see [Trusting the proxy](#trusting-the-proxy). Without them all these clients seem to come from the proxy's address, and the server refuses their sessions with "ID does not exist".
- If the ID server has a host name of its own, send that name to the console too: add it to `server_name` in nginx, or to the address line in the Caddyfile, and to the certificate.

With an IP address as ID server, the apps use ports 21118 and 21119 directly and need no proxy.

## Mesh agents behind a proxy

Mesh agents that reach the server through the proxy see the proxy's certificate. When `TLS_CERT` is set, as on a Linux or Windows install where the installer made certificates, the server checks that a mesh agent saw that certificate, and refuses an agent that saw another one. Point `MESH_WEB_CERT_FILE` at a copy of the proxy's certificate that the service can read. The server reads it at start, so restart it after the proxy renews the certificate.

## HTTPS without a proxy

The console can serve HTTPS itself: set `HTTPS_ENABLED=true`, `SSL_CERT_PATH` and `SSL_KEY_PATH` (and `SSL_CA_PATH` for a chain in a separate file). It then listens with TLS on `HTTPS_PORT`, 5443 by default, and the plain port (`CONSOLE_PORT`, 3375 by default) redirects every request there. A request to the IP address the connection reached, such as the machine's LAN address, or to `localhost` on the machine itself, keeps that address: `http://<lan-address>:3375` leads to `https://<lan-address>:5443`. Every other request goes to the host `PANEL_PUBLIC_HOST` names, or to the one address the console listens on. In Docker, published ports reach the container's own address, so there every request goes to `PANEL_PUBLIC_HOST`. When the console listens on every address and `PANEL_PUBLIC_HOST` is unset, the plain port shows a page that asks for it instead of redirecting. `HTTP_REDIRECT_HTTPS=false` turns the redirect off.

The Linux and Windows installers set this up on a new install with a self-signed certificate, valid for ten years, and set `PANEL_PUBLIC_HOST` to the address clients use unless the env file has one. On Linux, the installer's **Configure SSL certificates** menu replaces the certificate with one from Let's Encrypt, your own, or a new self-signed one. A Let's Encrypt certificate is copied to `/opt/neodesk/ssl/`, where the service account can read it, and a certbot deploy hook copies it again and restarts the server after each renewal. The menu also offers port 443, with port 80 for the redirect, and gives the service the right to use ports below 1024. Without that right the console falls back to 5443 and its plain port.

## Check the addresses clients get

Open **Settings**, **Server**, **General**. Under **Public client endpoints**, enter the host name clients use for the ID server as **Public ID server**, and your API address as **Public API URL** if you proxied the API. After saving, check the address in each field or the fallback shown below an empty field. See **How a connection works** for the diagram.

Without **Public ID server**, the console takes the host from `PANEL_PUBLIC_HOST`, then from the first address in `RELAY_SERVERS`, then from its API address, and last from the address the browser used. On Docker the installer writes the server's address into `RELAY_SERVERS`, so clients keep the address the installer printed, also behind Traefik with `--domain`. Without either variable, behind a proxy that is often the console's own host name. Clients then get that name for the ID server and relay, which works only when the name also leads straight to the server's ports 21115 to 21117. It doesn't when a CDN or a proxy on another machine answers for the name, or when the name has only an IPv6 address and clients come over IPv4. Then enter the server's own address, such as its public IP address, as **Public ID server**.

![Public client endpoints in General settings](shot:settings)

Then check the rest:

- Set `PANEL_PUBLIC_URL=https://<server-address>`, so links in mails point at the proxy. In Docker this goes into the `.env` file.
- `curl https://<server-address>/health` answers `{"status":"ok",...}` through the proxy.
- Sign in through the proxy. The browser's developer tools show the session cookie, `nd.sid` (or `neodesk.sid` with `HTTPS_ENABLED=true`), as Secure.
- Clients still need the ID server and relay ports open. See [Connect a client](/docs/getting-started/connect-a-client).
