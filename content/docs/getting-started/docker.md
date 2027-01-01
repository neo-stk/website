---
title: Install with Docker
description: Run the server and the web console in one container from the published image, with the install script or a compose file.
order: 2
seoTitle: Install NeoDesk with Docker: a RustDesk-compatible server
related: /docs/getting-started/first-sign-in, /docs/operations/ports, /docs/operations/reverse-proxy-tls, /docs/operations/updating
howto: requirements, install-with-the-script, get-the-admin-password, sign-in
icon: deployed_code
---

The Docker setup runs `neodesk-server` in one container: the ID server, the
relay, the API for RustDesk clients and the web console. The image is published
as `ghcr.io/neo-stk/neodesk`, so nothing is built on your machine. You
can install it with the script `neodesk-docker.sh` or with the compose file by
hand. Building the image from the repository is covered at the end.

## Requirements

- Docker with Docker Compose 2.24 or newer, so that `docker compose` works.
  `docker compose version` shows it. The compose file reads its settings from a
  `.env` file, which older versions can't do.
- Access to `ghcr.io`, where the image is published.
- Free ports on the host: 3375 and 5443 for the console; 21114, the API for
  RustDesk clients whose **API server** field is empty; 21115 to 21119 and 21121
  to 21123 over TCP; and 21116 over UDP. The container publishes all of them.
  [HTTPS with Let's Encrypt](#https-with-lets-encrypt) needs 80 and 443 as
  well.

The install script below installs Docker with Docker's own install script from
get.docker.com when it is missing. It stops when Compose is older than 2.24.

## Install with the script

```bash
curl -fsSL https://neode.sk/install.sh | sudo bash
```

This saves `neodesk-docker.sh` in `/opt/neodesk/docker` and runs it there. To
read the script before it runs, download it and start it yourself:

```bash
curl -fsSL https://neode.sk/neodesk-docker.sh -o neodesk-docker.sh
sudo bash neodesk-docker.sh
```

What the script does:

- It checks the files it takes from the release against the release's
  `SHA256SUMS` and that list's signature against the release key, and stops
  without changing anything when the signature doesn't match. `--skip-verify`
  takes a fork's release on its SHA-256 sums. See
  [A system without OpenSSL 3](#without-openssl-3) when it can't check the
  signature.
- It pulls the image by the digest in the release's signed list.
- It checks that the ports are free and that it can reach `ghcr.io`.
- It writes `docker-compose.yml` and `.env` into `/opt/neodesk/docker`.
- It looks up the address clients reach this server at and saves it as
  `RELAY_SERVERS` in `.env`. It asks checkip.amazonaws.com, then api.ipify.org.
  When neither answers, it uses the LAN address and warns.
- When ufw or firewalld is active, it opens the ports there before the
  container starts, see [The host firewall](#the-host-firewall).
- On Docker Engine 27 or newer it gives the containers' network IPv6
  (`NEODESK_IPV6=true` in `.env`), so the console sees IPv6 visitors' own
  addresses. On an older engine, or where Docker can't make an IPv6 network,
  the network stays IPv4 and the script says why. See [IPv6](#ipv6).
- On Linux hosts with systemd, it sets up `neodesk-docker-update.path` and
  `neodesk-docker-update.service` and bind-mounts
  `${NEODESK_UPDATER_DIR:-./updater}:/app/data/host-updater` into the container
  so one-click updates and **Go back** work from the browser without mounting
  `/var/run/docker.sock` into the container.
- It pulls the image, starts the container and waits up to three minutes until
  the API and the console answer.
- It prints the console's address, the admin password, the four values for
  RustDesk clients and the ports a firewall in front of the machine has to let
  through.

The admin password is shown once, at the end of the first install. Copy it.

Run the script again later to update the install; see
[Updating](/docs/operations/updating).

### A system without OpenSSL 3 {#without-openssl-3}

Checking the signature of a release takes OpenSSL 3. Debian 11, Ubuntu 20.04, RHEL, AlmaLinux and Rocky Linux 8, Amazon Linux 2, CentOS 7 and Macs with Docker Desktop don't have it. A first install stops there before it changes anything and names the option that goes on with the SHA-256 sums alone:

```bash
curl -fsSL https://neode.sk/install.sh | sudo bash -s -- --skip-verify
```

Updates don't need the option: the image that runs already checks their signature.

### The host firewall {#the-host-firewall}

When ufw or firewalld is active, the script opens 21114 to 21119 and 21121 to
21123 over TCP and 21116 over UDP, and the console's 3375. It opens 5443 only
when `HTTPS_ENABLED=true` is set, and leaves the console's ports closed when a
reverse proxy is in front (`TRUST_PROXY`) or the console answers on this host
only (`NEODESK_CONSOLE_BIND=127.0.0.1`). With `--domain` it opens 80 and 443
instead. It opens 21122, the CDAP gateway's port, whether the gateway is on or
off. The rules carry the comment "NeoDesk port ...".

A later run closes the rules for ports the install no longer serves, so
`--no-traefik` closes 80 and 443, and `uninstall` closes all of them.
`--skip-firewall` leaves ufw and firewalld as they are.

Docker publishes IPv4 ports past ufw and firewalld, so a port closed there
still answers over IPv4. With the IPv6 network it does the same on IPv6. Only
an install without it (`NEODESK_IPV6=false`, `--no-ipv6`, an older engine, or
an install from before the setting) sends IPv6 visitors through the host
firewall, which then decides. To keep a port closed, don't publish it, or bind
it to one address as `NEODESK_CONSOLE_BIND` does for the console.

### IPv6 {#ipv6}

With `NEODESK_IPV6=true` the containers' network has IPv6, and the server sees
each IPv6 visitor's own address, in the activity log and in sign-in lockouts.
Without it, IPv6 visitors reach the container through Docker's proxy and show up
as the network's gateway, such as `172.18.0.1`, and sign-in limits count them as
one visitor.

The script decides once, for a new install: on Docker Engine 27 or newer it
turns IPv6 on, unless you give `--no-ipv6`; on an older engine or a host without
IPv6 it stays off. `.env` keeps the answer, so later runs leave it alone, and an
install from before the setting stays on IPv4. A compose file you set up by hand
is IPv4 only until you set the variable.

To switch an install later, set `NEODESK_IPV6=true` or `false` in `.env`, then
make the network again:

```bash
cd /opt/neodesk/docker && docker compose down && docker compose up -d
```

### Options

| Option | What it does |
|--------|--------------|
| `--relay <address>` | Gives clients this address, a public IP address or a DNS name, instead of looking it up. |
| `--relay-mode local` | Gives clients the machine's LAN address, for a server that only serves your local network. |
| `--tag <tag>` | Runs this image tag instead of `latest`, for example a version number. |
| `--console-port <port>` | Publishes the console on this host port instead of 3375. |
| `--postgres` | Installs on PostgreSQL instead of SQLite, in a second container. |
| `--dir <path>` | Installs into this folder instead of `/opt/neodesk/docker`. |
| `--no-install-docker` | Stops with an error when Docker is missing instead of installing it. |
| `--skip-firewall` | Leaves ufw and firewalld as they are, see [The host firewall](#the-host-firewall). |
| `--no-ipv6` | Keeps a new install's network on IPv4, see [IPv6](#ipv6). |
| `--import-keys <folder>` | Uses the key pair of a RustDesk server, `id_ed25519` and `id_ed25519.pub` in that folder, instead of a new one, so its clients keep working. See [Migrate from a RustDesk server](/docs/getting-started/migrate-from-rustdesk). |
| `--domain <domain>` | Serves the console over HTTPS at this DNS name, with a certificate from Let's Encrypt. See [HTTPS with Let's Encrypt](#https-with-lets-encrypt). |
| `--email <email-address>` | Optional: the contact address of your Let's Encrypt account. |
| `--letsencrypt-staging` | Gets the certificate from Let's Encrypt's staging server, which browsers don't trust. For a test run; a later run without it gets a trusted certificate. |
| `--no-traefik` | Takes HTTPS with Let's Encrypt out again. |

To choose the admin password yourself, put it after `sudo`, because `sudo` drops
variables you set in front of it. Put the password in place of `<admin-password>`:

```bash
sudo ADMIN_PASSWORD='<admin-password>' bash neodesk-docker.sh
```

With `install.sh`, options go after `bash -s --`. For example, for a server that
only serves your local network:

```bash
curl -fsSL https://neode.sk/install.sh | sudo bash -s -- --relay-mode local
```

The two installers name two of these options differently: `install.sh` takes
`--relay-servers` and `--version` where `neodesk-docker.sh` takes `--relay` and
`--tag`, and passes them on under the script's names. Its other options here
are `--relay-mode`, `--admin-password`, `--skip-firewall`, `--no-ipv6`,
`--import-keys`, `--domain`, `--email`, `--letsencrypt-staging` and
`--no-traefik`. This lists them all:

```bash
curl -fsSL https://neode.sk/install.sh | sudo bash -s -- --help
```

### Other commands of the script

| Command | What it does |
|---------|--------------|
| `update` | Backs up the data, pulls the image and starts it. When the new container does not get healthy, it goes back to the old image. |
| `rollback` | Goes back to the previous image and pre-update backup; pass `--yes` (`sudo bash neodesk-docker.sh rollback --yes`) to run without prompting. |
| `status` | Shows the container, its health, the version and the values for clients. |
| `logs` | Follows the container's log. |
| `backup` | Stops the container, saves the data volumes as a `.tar.gz` in `backups` in the install folder, and starts it again. Keep [all files with the same timestamp](/docs/operations/backup#cold-backup-of-a-docker-install) together. The script keeps the last five backups. |
| `reset-password` | Gives `admin` a new random password and prints it once. `--user <name>` picks another account, and `--reset-two-factor` also turns off the account's two-factor sign-in, for an admin who lost the phone and the recovery codes. |
| `postgres` | Moves the install from SQLite to PostgreSQL; see [PostgreSQL](/docs/operations/postgresql). |
| `uninstall` | Removes the containers. The volumes, the image and the folder stay; `--purge` also deletes the volumes, after a backup. `--purge` asks you to type `delete` first; without a terminal, as in a script, it needs `--yes` instead. |
| `menu` | The same commands as a menu. |

After the one-line install the script is in `/opt/neodesk/docker`. For example,
to see the status:

```bash
sudo bash /opt/neodesk/docker/neodesk-docker.sh status
```

`--help` lists every command and option.

### An older NeoDesk container

When the script finds a NeoDesk container from another install, such as one
made by an older script, a two-container install or an install in another folder,
it stops and changes nothing. `--adopt` takes it over: the script copies the old container's
data into this install's volumes, and keeps the old container, stopped and
renamed. An install that runs on PostgreSQL can't be taken over this way.

## Install with the compose file

Create a folder for NeoDesk and put the compose file in it:

```bash
mkdir neodesk && cd neodesk
curl -fsSL https://neode.sk/install/docker-compose.quick.single.yml -o docker-compose.yml
docker compose up -d
```

Docker pulls the image and starts the container. Its health check asks the API and
the console every 10 seconds whether they answer, and the status turns to
healthy soon after the server is ready:

```bash
docker compose ps
```

Run the `docker compose` commands on this page in that folder. On a Synology NAS,
see [Docker on a Synology NAS](/docs/getting-started/docker/synology).

### Settings in .env

Settings go into a file called `.env` next to `docker-compose.yml`, one
`KEY=value` per line. Every key in it reaches the server, except the few the
compose file fixes itself, such as the ports inside the container. After a change,
recreate the container with it:

```bash
docker compose up -d
```

| Setting | What it does |
|---------|--------------|
| `RELAY_SERVERS` | The address clients reach this server at. Empty, the container looks it up at every start; see [The relay address](#the-relay-address). |
| `NEODESK_IMAGE_TAG` | The image tag. `latest`, the default, is the newest stable release; a version number pins one. |
| `NEODESK_CONSOLE_PORT` | The host port of the console, 3375 by default. Up to 3.6.0-rc.4 it was 5000. |
| `NEODESK_CONSOLE_HTTPS_PORT` | The host port of the console's HTTPS, 5443 by default. The install checks that it is free, also while HTTPS is off. |
| `NEODESK_CONSOLE_BIND` | The host address the console is published on, for example `127.0.0.1` (or `[::1]` for IPv6) behind a reverse proxy on the same machine. Without it, the console answers on every IPv4 and IPv6 address. |
| `NEODESK_IPV6` | `true` gives the containers' network IPv6, so the activity log and sign-in lockouts see IPv6 visitors' own addresses instead of the network's gateway, such as `172.18.0.1`. Needs Docker Engine 27 or newer. The install script sets it for a new install; without it the network is IPv4 only. After a change, run `docker compose down` before `docker compose up -d`, see [IPv6](#ipv6). |
| `NEODESK_UPDATER_DIR` | Host folder bind-mounted at `/app/data/host-updater` for browser updates on systemd Linux hosts (`./updater` by default). |
| `ADMIN_PASSWORD` | The admin's password at the first start. |
| `TRUST_PROXY` | `1` when the console is behind one reverse proxy. |
| `TRUSTED_PROXIES` | That proxy's address, or its Docker network when it is a container. See [Trusting the proxy](/docs/operations/reverse-proxy-tls#trusting-the-proxy). |

[Configuration](/docs/operations/configuration) lists more settings.

## Get the admin password

The container creates the account `admin` with a random password of 32
characters at its first start. The script prints it at the end of the install. Print it again with:

```bash
docker compose exec neodesk neodesk-show-admin-credentials
```

```text
Admin Username: admin
Admin Password: <password>
Generated by: NeoDesk Docker bootstrap
Timestamp: <first-start-time>
```

For an install made with the script, run it in `/opt/neodesk/docker`.

The command reads `/opt/neodesk/data/.admin_credentials` in the data volume. If it
answers "No readable admin credentials file found", the first start has not
finished yet. Wait a moment and run it again, or follow the start in the log:

```bash
docker compose logs -f neodesk
```

Once you change the admin password in the console, the server deletes that file,
and the command says so and how to set a new password. On an install made with
the script, this prints a new random one:

```bash
sudo bash /opt/neodesk/docker/neodesk-docker.sh reset-password
```

On an install with the compose file, choose the new password yourself: type it
after the first command (it does not show), then run the second in the folder
with the compose file:

```bash
read -rs NEWPASS
printf '%s\n' "$NEWPASS" | docker compose exec -T -e DB_TYPE= -u neodesk neodesk neodesk-server reset-password admin
```

### Choose the password yourself

To start with your own password instead, put `ADMIN_PASSWORD` into `.env` before
the first start, or pass it to the script as shown above. `ADMIN_USERNAME` changes
the account name the same way. Put your password in place of `<admin-password>`:

```ini
ADMIN_PASSWORD=<admin-password>
```

This only works while the data volume is empty. An account that already exists
keeps its password. The password needs at least 8 characters, and the log warns
about one shorter than 12.

## Sign in

Open `http://<server-address>:3375` in a browser, or the port you chose, and sign in as
`admin` with the password from above. The console speaks plain HTTP on this port,
not HTTPS.

With [HTTPS with Let's Encrypt](#https-with-lets-encrypt), open
`https://<domain>` instead.

Continue with [First sign-in](/docs/getting-started/first-sign-in).

::: note
Port 3375 has no TLS. Before the console is reachable from the internet, give
it HTTPS: with `--domain` as below, or with a reverse proxy of your own in front
of it, `TRUST_PROXY=1` and `TRUSTED_PROXIES`. See
[Reverse proxy and TLS](/docs/operations/reverse-proxy-tls).
:::

The console can also serve HTTPS itself on port 5443: set `HTTPS_ENABLED=true`,
and `SSL_CERT_PATH` and `SSL_KEY_PATH` to a certificate and key in the data
volume, under `/opt/neodesk/data`.

## HTTPS with Let's Encrypt {#https-with-lets-encrypt}

When people reach the server under a DNS name, the script can give the console
HTTPS. It adds a small Traefik container in front of the console. Traefik gets a
certificate for the name from Let's Encrypt, renews it by itself and sends
plain HTTP on to HTTPS.

It needs:

- A DNS name that points at this server. Let's Encrypt gives no certificate for
  an IP address or a name without a dot.
- Ports 80 and 443, free on the host and reachable from the internet. Let's
  Encrypt checks the name over port 80.
- Optionally an email address, the contact of your Let's Encrypt account.
  Let's Encrypt sends no expiry mails any more and Traefik renews by itself, so
  you can leave it out. The script refuses addresses at example.com,
  example.net and example.org and at reserved names such as `.test` or
  `.local`.

For a new install, put the DNS name in place of `<domain>`:

```bash
curl -fsSL https://neode.sk/install.sh | sudo bash -s -- --domain <domain>
```

For an install that runs already, run the script with the same value in place
of `<domain>`. With the image it runs already, it applies the settings without
making a backup, and Compose can recreate containers whose settings changed;
only a new image triggers a backup first, as `update` does:

```bash
sudo bash /opt/neodesk/docker/neodesk-docker.sh --domain <domain>
```

Add `--email <email-address>` to either command for a contact address.

The script stops when another program has port 80 or 443, and warns when the
name doesn't point at any of this server's IPv4 and IPv6 addresses. It then
waits up to two minutes for the certificate, and the summary shows the console
at `https://<domain>`. With `--letsencrypt-staging` it reports success only for
a certificate of the staging server.

### When the certificate doesn't come {#when-the-certificate-doesnt-come}

When the certificate hasn't come within the two minutes, the script warns and
prints the cause from Traefik's last try, such as
`no valid A records found for <domain>`. Traefik doesn't try again soon after a
failure. Once DNS points at the server and ports 80 and 443 reach it, run the
script with `--domain` again, which makes the Traefik container again and has
it ask again, or restart Traefik:

```bash
cd /opt/neodesk/docker && docker compose restart traefik
```

Traefik's log says more; look for the lines with `ERR`:

```bash
cd /opt/neodesk/docker && docker compose logs traefik
```

A run of the script with a new `--domain` moves the console to the new name,
and a run without `--letsencrypt-staging` after a staging run gets a trusted
certificate: the script moves the staging server's account and certificate
aside, as `acme.json.other-server-*` in the volume, and Traefik asks the
production server.

### What it changes

The script writes these settings into `.env`:

| Setting | Value |
|---------|-------|
| `COMPOSE_PROFILES` | Gets `traefik`, which starts the Traefik container. |
| `NEODESK_DOMAIN` | The DNS name. |
| `LETSENCRYPT_EMAIL` | The email address, when you gave one. |
| `NEODESK_CONSOLE_BIND` | `127.0.0.1`: the console's own ports, 3375 and 5443, answer only on the host itself. |
| `TRUST_PROXY` | `1`: the console takes each visitor's address from Traefik. |
| `PANEL_PUBLIC_URL` | `https://<domain>`, for the links in mails, unless you set another address there yourself. |
| `LETSENCRYPT_CA_SERVER` | Only with `--letsencrypt-staging`: Let's Encrypt's staging server. |

Traefik takes ports 80 and 443, so a firewall in front of the machine needs
those two instead of 3375 and 5443. It speaks TLS 1.2 or newer and tells
browsers with HSTS to use only HTTPS for this name for a year. The
certificate is kept in the volume `neodesk-traefik-letsencrypt`.

Traefik carries only the console. The ID server, the relay and the client API
on 21121 stay as they are, so clients keep their values and ports: the
console's **Client setup** keeps offering the address in `RELAY_SERVERS`, not
the domain.

To set it up with the compose file by hand, put these lines into `.env`, with
the DNS name in place of `<domain>` and your email address in place of
`<email-address>`, or leave the `LETSENCRYPT_EMAIL` line out. With PostgreSQL,
the first line is
`COMPOSE_PROFILES=traefik,postgres`.

```ini
COMPOSE_PROFILES=traefik
NEODESK_DOMAIN=<domain>
LETSENCRYPT_EMAIL=<email-address>
NEODESK_CONSOLE_BIND=127.0.0.1
TRUST_PROXY=1
PANEL_PUBLIC_URL=https://<domain>
```

Then recreate the containers:

```bash
docker compose up -d
```

`docker compose up -d` also makes the Traefik container again after you change
`NEODESK_DOMAIN`. An older compose file doesn't: there, download the compose
file again, or recreate Traefik yourself:

```bash
docker compose up -d --force-recreate traefik
```

To move from the staging server to the production server by hand, stop
Traefik, move `acme.json` aside in the volume `neodesk-traefik-letsencrypt`, and
start it again:

```bash
mp=$(docker volume inspect -f '{{ .Mountpoint }}' neodesk-traefik-letsencrypt) &&
test -n "$mp" &&
docker compose stop traefik &&
sudo mv "$mp/acme.json" "$mp/acme.json.staging-$(date +%Y%m%d-%H%M%S)" &&
docker compose up -d
```

### When not to use it

- Another web server or a reverse proxy of your own has ports 80 and 443 on
  this host. Put the console behind that proxy instead; see
  [Reverse proxy and TLS](/docs/operations/reverse-proxy-tls).
- The server can't be reached from the internet on port 80. Let's Encrypt
  can't check the name then.

### Turn it off

```bash
sudo bash /opt/neodesk/docker/neodesk-docker.sh --no-traefik
```

This removes the Traefik container, closes 80 and 443 in the host firewall, and
takes `traefik` out of
`COMPOSE_PROFILES`. It removes `NEODESK_DOMAIN`, `LETSENCRYPT_CA_SERVER` and
`TRUST_PROXY` from `.env`, and `NEODESK_CONSOLE_BIND` and `PANEL_PUBLIC_URL`
while they still have the values it set, so the console is published on port
3375 for every address again. It removes `TRUST_PROXY` even when you set it
yourself: set it again when a proxy of your own stands in front. The volume with
the certificate stays.

## The relay address

Clients need the relay's address, so the server has to know its own public
address. The script looks it up once and saves it as `RELAY_SERVERS` in `.env`.
The console's **Client setup** and invite links use the same address while
**Public ID server** in the settings is empty, also when you open the console
over an SSH tunnel as `localhost`.

Without a value there, the container looks it up at every start: it asks
checkip.amazonaws.com for its public IPv4 address, then api.ipify.org or
ifconfig.me if that fails, and uses the answer. The log shows the result on a line
that starts with `Relay IP:`.

The server itself also asks these services for its address once at every start,
whether `RELAY_SERVERS` has a value or not, and logs the answer as
`Detected public IP`. With a value in `RELAY_SERVERS`, clients still get that
value. [Privacy](/docs/project/privacy#the-public-ip-address) lists the hosts.
The server remembers the answer: when a later start gets none, clients keep
getting the address it found last.

If no lookup has ever worked or it returns a private address, the log shows a
warning and clients outside your network can't use the relay. Set the address yourself in
`.env`, with the public IP address or DNS name clients reach the server at in
place of `<public-address>`:

```ini
RELAY_SERVERS=<public-address>
```

For a server that only serves your local network, put its LAN address there.
Then recreate the container:

```bash
docker compose up -d
```

## Where the data lives

| Volume | Mounted at | What it holds |
|--------|------------|---------------|
| `neodesk-data` | `/opt/neodesk/data` | The database `db_v2.sqlite3`, the key pair `id_ed25519` and `id_ed25519.pub`, the API key `.api_key`, `.admin_credentials`, the key for stored remote target passwords `.remote_target_vault_key`, the key of saved sign-in and the address book's device passwords `.device_vault_key`, and the mesh agent certificate `mesh_agent_server.pem` |
| `neodesk-console-data` | `/app/data` | The console's own files, such as uploaded pictures, fonts, Companion builds and the public client endpoints saved in the console |
| `neodesk-postgres-data` | `/var/lib/postgresql/data` | Only with PostgreSQL |
| `neodesk-traefik-letsencrypt` | `/letsencrypt` in the Traefik container | Only with [HTTPS with Let's Encrypt](#https-with-lets-encrypt): the certificate and the Let's Encrypt account |
| `neodesk-cli` | `/root/.config/neodesk` | The [command line's](/docs/command-line/neodesk) sign-in: the console's address and an API token. No backup takes it. |

The compose file names the volumes itself, so the names are the same whatever the
folder is called. `docker volume ls` lists them. An install of 3.6.0-rc.4 or
older mounted `neodesk-data` at `/opt/rustdesk`, and the script's update moves
the mount to `/opt/neodesk/data`. A compose file of your own that still mounts it
at `/opt/rustdesk` keeps working, and the log says to change it.

::: warning
Clients trust the server's key pair in `neodesk-data`. If you delete that
volume, the server creates a new key at its next start and every client needs
the new key. `docker compose down -v` deletes the volumes.
:::

For backups, see [Backup](/docs/operations/backup).

## Stop, start and logs

```bash
docker compose stop
docker compose start
docker compose logs -f neodesk
```

`docker compose down` removes the container and its network and keeps the volumes.
The container has the restart policy `unless-stopped`: it comes back after a
reboot of the host unless you stopped it.

A compose file of your own that you copied from an older one needs two lines
the current file has: `- "21114:21114"` under the `neodesk` service's `ports`,
for RustDesk clients without an API server, and `KILL` under its `cap_add`,
so that `docker stop` shuts the server down cleanly.

The first lines of the log show the version, the database and the relay address.
On the first start they also show the join mode. When setting up the database
takes more than a few seconds, the log says "Database: setting up its tables;
the first start takes up to a minute..." and then how long it took.

## Join mode {#enrollment-mode}

On a new data volume the container starts in the **Managed** join mode. A
RustDesk client that connects for the first time waits under **Waiting to
join** until someone approves it. You can change the mode in the console, see
[Waiting to join](/docs/console/enrollment). The mode you pick there stays after a
restart.

`ENROLLMENT_MODE=open`, `managed` or `locked` in `.env` only sets the mode the
server starts with while none is saved. To make the server apply it at every
start, over what the console saved, also add `ENROLLMENT_MODE_ENV_OVERRIDE=Y`.

## PostgreSQL

SQLite is the default. The compose file also has a `postgres` service that runs
PostgreSQL in a second container: `--postgres` installs on it, and the script's
`postgres` command moves an install over. How to do it by hand is in
[PostgreSQL](/docs/operations/postgresql).

## Updating

Installs set up with `install.sh` or `neodesk-docker.sh` on a systemd Linux host
can update in one click from the web console's **Updates** page, where a super
admin can also use **Go back**. The container writes update requests to the bind-mounted folder
`${NEODESK_UPDATER_DIR:-./updater}:/app/data/host-updater`, and the host
systemd units `neodesk-docker-update.path` and `neodesk-docker-update.service`
run the update on the host without exposing `/var/run/docker.sock` inside the
container. From the command line on a script-installed host,
`sudo bash neodesk-docker.sh rollback --yes` runs the same rollback to the
previous image and pre-update backup.

Custom Compose setups, Synology NAS installs and Kubernetes clusters keep
updating from the host. On a Compose host:

```bash
docker compose pull
docker compose up -d
```

This pulls the newest image of your tag and recreates the container; the volumes
stay. Running `neodesk-docker.sh update` on the host makes a backup first and
takes the image by the digest the release was signed with; `docker compose pull`
takes it by its tag, without that check. [Updating](/docs/operations/updating) has the details.

## Build the image from the repository

To run your own changes, build the image from a checkout instead. The repository
has a second compose file for that, `install/docker-compose.single.yml`:

```bash
git clone --recurse-submodules https://github.com/neo-stk/neodesk.git
cd neodesk
docker compose -f install/docker-compose.single.yml up -d --build
```

The build runs in containers: it builds the web app with Node.js, builds the
server with the web app inside it, and copies the one binary into a small Alpine
image called `neodesk:local`. The host needs no Node.js or Go, but the build
downloads npm packages, Go modules and Alpine packages, and the first one takes a
few minutes.

The checkout includes the shared UI kit, the submodule `web-ui/kit`. After a
`git pull`, bring it along before you build again:

```bash
git submodule update --init web-ui/kit
```

This file works like the published one, with these differences:

- Every command needs `-f install/docker-compose.single.yml`. To print the admin
  password, for example:

  ```bash
  docker compose -f install/docker-compose.single.yml exec neodesk neodesk-show-admin-credentials
  ```
- Compose puts the name of the compose file's folder, `install`, in front of
  each volume name, so the data volume is `install_neodesk-data`.
- Its PostgreSQL password is `PG_PASSWORD`, not `POSTGRES_PASSWORD`.
- `docker compose pull` does not update it. Pull the repository and build again;
  `NEODESK_COMMIT_SHA` tells the binary its commit:

  ```bash
  git pull
  NEODESK_COMMIT_SHA=$(git rev-parse HEAD) docker compose -f install/docker-compose.single.yml up -d --build
  ```

`sudo bash install/neodesk-docker.sh --build`, run from the checkout, builds the same
image as `ghcr.io/neo-stk/neodesk:local` and installs it like the
published one.
