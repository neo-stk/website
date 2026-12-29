---
title: Ports and firewall
description: Which ports NeoDesk listens on, who connects to each, which to open to the internet, and firewall commands for Linux and Windows.
order: 2
seoTitle: NeoDesk ports and firewall for RustDesk clients
related: /docs/operations/reverse-proxy-tls, /docs/operations/sites-and-relay-nodes, /docs/operations/configuration, /docs/operations/troubleshooting
icon: router
---

RustDesk clients reach the server on a handful of ports, and people open the web console in a browser on another. This page lists them, says which ones the internet has to reach, and shows how to open them.

## The ports

| Port | Protocol | Who connects | Open to the internet |
|---|---|---|---|
| 21115 | TCP | RustDesk clients, for the NAT type test | Yes, for clients outside your network |
| 21116 | TCP and UDP | RustDesk clients: the ID server, where they register and ask for connections | Yes |
| 21117 | TCP | RustDesk clients: the relay, used when no direct connection works | Yes |
| 21118 | TCP | RustDesk clients set to use WebSocket: the ID server | Only for such clients |
| 21119 | TCP | RustDesk clients set to use WebSocket: the relay | Only for such clients |
| 21121 | TCP (HTTP) | RustDesk clients: the client API, for system information, sign-in and the address book. In Docker also the server's own API, with the same limit as on 21114 | Yes |
| 21114 | TCP (HTTP) | RustDesk clients whose **API server** is empty: the client API. Also the server's own API, which only this machine and the addresses in `API_ALLOW_FROM` get in full | Yes, for clients without an API server setting. The installers open it |
| 21122 | TCP | CDAP device agents | Only when you use them |
| 21123 | TCP (TLS) | Relay nodes at your sites: their control connection | Only for relay nodes that reach the server over the internet |
| 3375 | TCP (HTTP) | Browsers: the web console, and remote desktop in the browser | Only through a reverse proxy with TLS |
| 5443 | TCP (HTTPS) | Browsers: the console when it serves HTTPS itself | Only when no reverse proxy is in front |
| 80, 443 | TCP (HTTP, HTTPS) | Browsers and Let's Encrypt: Traefik in front of the console, on Docker with [HTTPS with Let's Encrypt](/docs/getting-started/docker#https-with-lets-encrypt) | Yes, when you use it |

Reserve TCP two below the ID server port for RustDesk clients with an empty **API server**. The NAT test uses one below the ID server port. The WebSocket ports are two above the ID server and relay ports.

The console on port 3375 speaks plain HTTP. Open it as `http://<server-address>:3375`, or put it behind a reverse proxy with TLS before people use it over the internet; see [Reverse proxy and TLS](/docs/operations/reverse-proxy-tls). The Linux and Windows installers turn on HTTPS with a self-signed certificate, so on those installs the console is on 5443 and the plain port redirects there; see [HTTPS without a proxy](/docs/operations/reverse-proxy-tls#https-without-a-proxy).

The last column of the table says what the internet should reach once people use the console. The installers open the console's port anyway, so you can sign in right after the install: 3375, and 5443 only while HTTPS is on. With `TRUST_PROXY` on, or with `--domain` on Docker, they leave both closed. [Firewall on Linux](#firewall-on-linux) says which ports each installer opens and when.

### The console's port before 3.6.0-rc.5

Up to 3.6.0-rc.4 the console's default port was 5000. Which installs moved:

- New installs of any kind use 3375.
- Linux and Windows installs made before 3.6.0-rc.5 keep 5000, because the installers wrote the port into their env file, and an install whose settings name a port keeps it.
- Docker installs with the default compose file move to 3375 at their next update with the script, which says so. With `NEODESK_CONSOLE_PORT=5000` in `/opt/neodesk/docker/.env` they keep 5000. A reverse proxy in front of a Docker install has to forward to 3375 after the update unless you keep 5000.

`CONSOLE_PORT` or `PORT` in the env file (`NEODESK_CONSOLE_PORT` in Docker's `.env`) shows the port an install uses.

### The API port {#the-api-port-on-linux-and-windows}

The default client API port is 21121. In Docker the server's API itself listens there. On a Linux or Windows install the server's API listens on 21114, and the console answers the client API on 21121 and passes it on to 21114. The console gives clients `http://<server-address>:21121` as their API server. Check **Public client endpoints** under **Settings**, **Server**, **General**. An empty field shows the fallback address below it.

A stock RustDesk client whose **API server** is empty uses the ID server's address and port minus two (21114 by default). NeoDesk Desktop and the Companion use 21121 when the field is empty. The client API handles sign-in, the address book, heartbeats and system information. Docker serves the API on 21114 too and the compose file publishes it; a compose file of your own needs `- "21114:21114"` in the `neodesk` service's ports. The installers open 21114 in the host firewall. An install made before that opens it when the installer's firewall step runs again, so run the installer again or add the rule by hand. Where no API answers on 21114, the device connects, but the device list shows it without host name, OS or version, and signing in from the client and the address book don't work. Setting **API server** to `http://<server-address>:21121` works on every install type too.

The port of the server's API gives callers from other hosts only the client API, with the same paths, rate limits and body limits on every install type; everything else answers 404. On Linux and Windows this is 21114, in Docker and on Kubernetes 21121 and 21114. The whole API is for:

- this machine, so the console, `neodesk` and scripts on the server itself work. In Docker this is the container: calls from the Docker host come from the address of Docker's network and count as another host
- the addresses in `API_ALLOW_FROM`, IPs and CIDR ranges separated by commas, for scripts, SDK clients and monitoring on other hosts
- for `/metrics`, `/api/health/detail` and `/api/server/stats` only, the addresses in `METRICS_IP_ALLOWLIST`, callers with the `METRICS_TOKEN` bearer token, or every address with `METRICS_PUBLIC=Y`; see [Monitoring](/docs/operations/monitoring)

A script on another host is best off with an [API token](/docs/command-line/api-tokens) of the console, which needs no change here. A script that calls the server's API with an API key gets 404 until its address is in `API_ALLOW_FROM`. Set it in the env file and restart the server, with the script's address, or several addresses and ranges separated by commas, in place of `<script-address>`:

```bash
sudo neodesk-setup --set-config API_ALLOW_FROM=<script-address>
```

In Docker, add `API_ALLOW_FROM=<script-address>` to the `.env` file next to the compose file, then recreate the container:

```bash
docker compose up -d
```

Don't add the address of Docker's own network, such as 172.17.0.1: with some setups, rootless Docker among them, every caller comes from it. There, run the script inside the container, or use an API token of the console.

A reverse proxy on the same machine in front of 21114 needs `TRUST_PROXY` and `TRUSTED_PROXIES` set to the proxy's address. Without them every request through it comes from this machine and gets the whole API. While the server starts, the API on 21114 answers callers from other hosts with 503 and `Retry-After` for a few seconds, and keeps answering 503 if the client API doesn't start. A computer's support chat and `/api/health` answer every caller. A server without a console (`CONSOLE_PORT=0`) has no client API of its own, so there the port answers everyone in full.

The installers' self-signed certificate is not used on 21121: they set `RUSTDESK_API_TLS=false` in the env file, which keeps the port on plain HTTP, because RustDesk clients don't accept a self-signed certificate. With a certificate clients trust in `SSL_CERT_PATH` and `SSL_KEY_PATH`, set `RUSTDESK_API_TLS=auto`, and after a restart 21121 serves HTTPS and clients get an `https://` address.

### Other ports

- 21118 and 21119 take TLS only while the ID server and relay use TLS (`TLS_SIGNAL` and `TLS_RELAY`), which the Linux and Windows installers turn on with their self-signed certificate.
- 21122, the CDAP gateway, is on by default. RustDesk clients don't use it. The Docker compose files publish it, and the Docker install script opens it in ufw or firewalld whether the gateway is on or off. The Linux and Windows installers open it unless the env file sets `CDAP_ENABLED=N`; **Disable gateway** on the IoT devices page doesn't change what they open. [The gateway](/docs/console/cdap#the-gateway) explains how to turn it off.
- 21123, the control port for relay nodes, is on by default. RustDesk clients don't use it. The relay nodes of your sites connect to it, see [Sites and relay nodes](/docs/operations/sites-and-relay-nodes). The compose files publish it, and the installers open it unless the env file sets `NODE_CONTROL_PORT=0`, which turns relay nodes off. It carries its own TLS, so a reverse proxy has to pass it on as plain TCP.
- `ADMIN_PORT`: a management interface that is off by default, only ever listens on 127.0.0.1, and starts only with `ADMIN_PASSWORD` set.
- PostgreSQL: the `postgres` service in the compose file publishes no port.

## Remote desktop in the browser

The browser opens two WebSockets on the console's own address, `/ws/rendezvous` and `/ws/relay`, and the console passes them to the ID server and the relay inside the server. The browser therefore needs only the console's address, port 3375 or your reverse proxy. The device you connect to reaches the server on 21116 and 21117 like any RustDesk client.

Behind a reverse proxy, the proxy has to pass WebSocket upgrades for those paths. See [Remote desktop in the browser](/docs/console/remote-in-browser) for using it.

## Firewall on Linux

With ufw:

```bash
sudo ufw allow 21114/tcp
sudo ufw allow 21115/tcp
sudo ufw allow 21116/tcp
sudo ufw allow 21116/udp
sudo ufw allow 21117/tcp
sudo ufw allow 21121/tcp
```

Open the console's port too as long as no reverse proxy is in front of it, or you can't reach the console from other machines: `3375/tcp`, and `5443/tcp` on a Linux or Windows install, where the console serves HTTPS on it.

```bash
sudo ufw allow 3375/tcp
sudo ufw allow 5443/tcp
```

Add `21118/tcp` and `21119/tcp` only for clients that use WebSocket, `21122/tcp` for CDAP agents, `21123/tcp` for relay nodes, and 443 on the machine that runs your reverse proxy.

With firewalld:

```bash
sudo firewall-cmd --permanent --add-port=21114-21117/tcp
sudo firewall-cmd --permanent --add-port=21116/udp
sudo firewall-cmd --permanent --add-port=21121/tcp
sudo firewall-cmd --permanent --add-port=3375/tcp
sudo firewall-cmd --permanent --add-port=5443/tcp
sudo firewall-cmd --reload
```

The lines with 3375 and 5443 are for the console, as long as no reverse proxy is in front of it.

The Linux installer opens the ports itself when ufw or firewalld is active, and adds iptables rules only when neither of them is installed. A ufw or firewalld that is installed but switched off stays as it is, with no rules added. The ports it opens are 21114 to 21117 over TCP, 21116 over UDP, the client API port 21121, 21122 unless the env file sets `CDAP_ENABLED=N`, 21123 unless it sets `NODE_CONTROL_PORT=0`, and the console's port (3375 on a new install) and, with HTTPS on, 5443. With `TRUST_PROXY` on it leaves the console's ports closed. It takes the ID server and relay ports from the env file, and at the end it prints the list for a firewall outside the machine, such as your cloud provider's.

The Docker install script, `neodesk-docker.sh`, opens its ports in ufw or firewalld only when one of them is active, before the container starts, and adds no iptables rules. `install.sh` leaves this step to it, so both paths do the same. It opens 21114 to 21119 and 21121 to 21123 over TCP and 21116 over UDP. It opens the console's ports by the same rule as the Linux installer, read from the `.env` file: 3375, plus 5443 with `HTTPS_ENABLED=true`, and neither with `TRUST_PROXY` on or `NEODESK_CONSOLE_BIND=127.0.0.1`. With `--domain` it opens 80 and 443 instead. Its rules carry the comment "NeoDesk port ...". A later run closes the rules it added for ports it no longer serves, so `--no-traefik` closes 80 and 443, and `uninstall` closes all of them. When `TRUST_PROXY` keeps the console's port closed, it prints the command to open it by hand. `--skip-firewall`, on both scripts, or `NEODESK_SKIP_FIREWALL=true` leaves ufw and firewalld as they are; see [Install with the script](/docs/getting-started/docker#install-with-the-script).

::: note
Docker publishes container ports over IPv4 through its own firewall rules, and ufw doesn't filter them. With the IPv6 network that a new install on Docker Engine 27 or newer gets (`NEODESK_IPV6=true`), it does the same on IPv6, so a port closed in ufw doesn't block it on either. An install without the IPv6 network sends IPv6 visitors through the host's firewall, which is why the script opens the ports there; see [IPv6](/docs/getting-started/docker#ipv6). To keep the console off the network, publish it on the loopback address only: set `NEODESK_CONSOLE_BIND=127.0.0.1` in the `.env` file next to the compose file, or `[::1]` for IPv6 loopback, and recreate the container in that folder:

```bash
docker compose up -d
```
:::

## Firewall on Windows

In PowerShell as Administrator:

```powershell
New-NetFirewallRule -DisplayName "NeoDesk TCP" -Direction Inbound -Protocol TCP -LocalPort 21114,21115,21116,21117,21121 -Action Allow
New-NetFirewallRule -DisplayName "NeoDesk UDP" -Direction Inbound -Protocol UDP -LocalPort 21116 -Action Allow
New-NetFirewallRule -DisplayName "NeoDesk console" -Direction Inbound -Protocol TCP -LocalPort 3375,5443 -Action Allow
```

The last line opens the console, for as long as no reverse proxy is in front of it.

The Windows installer creates inbound rules for the same ports as the Linux installer, relay nodes' 21123 included, for every network profile, each named "NeoDesk - " and what the port is for. With `TRUST_PROXY` on it removes the two rules of the console's ports, and an uninstall removes every "NeoDesk - " rule.

## Check the ports from outside

From a machine outside your network, check that the TCP ports accept connections and that the client API answers. Put your server's address in place of `<server-address>`:

```bash
nc -vz <server-address> 21114
nc -vz <server-address> 21115
nc -vz <server-address> 21116
nc -vz <server-address> 21117
curl http://<server-address>:21121/api/health
```

The API answers `{"status":"ok","version":"..."}`. UDP has no handshake, so `nc` can't show whether UDP 21116 is open; check the firewall rule for it instead.

## Changing a port

The console's port:

- Docker: set `NEODESK_CONSOLE_PORT=8080` in the `.env` file next to the compose file, and `NEODESK_CONSOLE_HTTPS_PORT` for 5443, then recreate the container in that folder. Inside the container the console stays on 3375 and 5443.

  ```bash
  docker compose up -d
  ```

- Linux and Windows: set `CONSOLE_PORT` (and `HTTPS_PORT`) in the env file and restart the service. On Linux:

  ```bash
  sudo systemctl restart neodesk-server
  ```

  On Windows, restart the Windows service `NeoDeskServer`:

  ```powershell
  Restart-Service NeoDeskServer
  ```

The RustDesk ports can move too, but then every client needs the port in its server addresses, so keep the defaults unless something else holds them.

- Docker: change the host side of each mapping in `docker-compose.yml` and keep the container side. For example, with `22116:21116` on TCP and UDP, map `22114:21114` for the fallback API and `22115:21115` for the NAT test. Keep the WebSocket ports two above the ID and relay ports. Set `RELAY_SERVERS` to the relay's host and new port.
- Linux and Windows: set `SIGNAL_PORT` and `RELAY_PORT` in the env file and restart the service. The fallback API, NAT test and WebSocket ports move with them, and so does the relay port the server gives devices, unless the relay address names a port. The installers' update and repair keep these ports. Open the new ports in the firewall.

If clients reach the API on another port than the server listens on, for example through a different host port in Docker or a reverse proxy, set **Public API URL** under **Settings**, **Server**, **General**. The console builds the API address from the port the server listens on.
