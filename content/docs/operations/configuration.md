---
title: Configuration
description: How the server reads its settings, where to set them for Docker, Linux and Windows, and the settings an operator changes most.
order: 1
icon: settings
---

The server and the web console run in one process, and both read their settings from environment variables. This page shows where to set them for each install type and lists the ones you are most likely to change.

## How the server reads its settings

- Environment variables: every setting on this page is one. Unless noted otherwise, on/off settings in the environment take `1` or `0`, `true` or `false`, `yes` or `no`, `y` or `n`, and `on` or `off`, in any letter case.
- Command-line flags: some settings also have a flag, listed in the tables below, and `neodesk-server -h` prints them all. When a setting is given both ways, the environment variable wins.
- An env file: when `NEODESK_ENV_FILE` names a file, the server reads it once at start. Each line is `KEY=value`, and lines starting with `#` are comments. Values may be quoted, and ` #` after a value starts a comment, as in other `.env` files. The file only fills variables the environment leaves empty, and the first line with a value for a key counts. At each start the server also adds the settings of its release that the file lacks, with their defaults.
- Settings saved in the console: once you save them, some settings live in the database and win over the environment, which then only gives the first default. These are the connection strategy, the time sync settings, the RustDesk client session lengths and the join mode. **Public client endpoints** are kept in `public-endpoints.env` in the data folder and win over `PUBLIC_SERVER_ID`, `PUBLIC_RELAY_SERVER` and `PUBLIC_API_URL`; an address saved empty lets its variable count again. Two switches make the environment win instead: `ENROLLMENT_MODE_ENV_OVERRIDE` for the join mode and `PUBLIC_ENDPOINTS_ENV_OVERRIDE` for the public client endpoints.

Restart the server after changing a variable. It reads its environment and the env file only at start.

## Docker

The compose file passes every line of the `.env` file next to it to the container (Docker Compose 2.24 or newer), so put your settings there. After an install with the script, that is `/opt/neodesk/docker/.env`. For example, with the address clients reach the server at in place of `<public-address>`:

```ini
RELAY_SERVERS=<public-address>
TRUST_PROXY=Y
LOGIN_RATE_LIMIT_MAX=10
```

Then recreate the container, in the same folder:

```bash
docker compose up -d
```

[Settings in .env](/docs/getting-started/docker#settings-in-env) lists the settings of the compose file itself, such as the image tag.

The `environment:` list in the compose file wins over `.env`. Most of its entries have the form `NAME=${NAME:-default}` and take their value from `.env` anyway, but some are fixed, among them `HOST=0.0.0.0`, `CONSOLE_PORT=3375`, `API_ENABLED=false`, `DATA_DIR=/app/data` and the paths inside the volumes. To publish the console on another host port, or on one address of the host only, set `NEODESK_CONSOLE_PORT`, `NEODESK_CONSOLE_HTTPS_PORT` and `NEODESK_CONSOLE_BIND` in `.env`; see [Changing a port](/docs/operations/ports#changing-a-port).

`ADMIN_USERNAME` and `ADMIN_PASSWORD` only count before the first start; the compose file passes them on as the first admin account.

## Linux

The installer runs the server as the systemd service `neodesk-server`, defined in `/etc/systemd/system/neodesk-server.service`. The unit sets `NEODESK_ENV_FILE` to the console's env file, by default `/opt/NeoDeskConsole/.env`, and that file holds most settings. The console can edit it too, under **Settings**, **Backups & updates**, **Configuration files**; see [Configuration files](/docs/operations/config-files).

The unit also sets a few variables itself, and those win over the env file: `GO_API_PORT=21114`, `MESH_ENABLED=Y`, and the connection strategy chosen at install (`P2P_FIRST`, `ALWAYS_USE_RELAY`, `P2P_FALLBACK_MS` and `SAME_NAT_RELAY`). Its command line passes the relay address, the key file, the API port, the registration rate limit and, when the installer made certificates, the TLS flags. A variable in the env file overrides the matching flag, for example `RELAY_SERVERS` overrides `-relay-servers`. The installer writes the unit again on every update and repair, with the arguments and extra settings the unit had.

Edit the env file, then restart:

```bash
sudoedit /opt/NeoDeskConsole/.env
sudo systemctl restart neodesk-server
```

The installer can also change settings that its built-in template knows, and restarts the service afterwards:

```bash
sudo neodesk-setup --set-config TRUST_PROXY=Y --set-config LOG_LEVEL=info
```

## Windows

The installer registers the Windows service `NeoDeskServer`. Its env file is `C:\NeoDeskConsole\.env`. The service sets a few variables itself, in the value `Environment` of its registry key `HKLM\SYSTEM\CurrentControlSet\Services\NeoDeskServer`, and those win over the env file: `NEODESK_ENV_FILE`, `NEODESK_SUPERVISOR`, `GO_API_PORT=21114`, `MESH_ENABLED=Y` and the connection strategy chosen at install. Edit the env file, then restart the service:

```powershell
Restart-Service NeoDeskServer
```

In PowerShell as Administrator, this changes template settings, like `--set-config` on Linux:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\NeoDesk\neodesk.ps1 -SetConfig KEY=VALUE
```

If the server builds clients itself, it takes tools from `C:\tools` and `C:\vcpkg` only when no other account may change these folders. Otherwise name them:

| Variable | What it names |
| --- | --- |
| `NEODESK_CLIENT_TOOLCHAIN_ROOT` | The folder with the build tools, such as Flutter |
| `NEODESK_CLIENT_LLVM_ROOT` | The folder of LLVM |
| `VCPKG_ROOT` | The folder of vcpkg |

## Addresses and ports

| Variable | Default | Flag | What it does |
|---|---|---|---|
| `SIGNAL_PORT` | `21116` | `-port` | ID server port, TCP and UDP. The fallback client API is two below it, the NAT test one below and the WebSocket ID server two above. The server does not read `PORT`. |
| `RELAY_PORT` | `21117` | `-relay-port` | Relay port. The WebSocket relay is two above it. |
| `GO_API_PORT` | `21114` | `-api-port` | Port of the server's API. Without it the server takes `API_PORT`, which the console's client API uses as well, so the start stops while that client API is on. Docker starts the server with `-api-port 21121`. |
| `RELAY_SERVERS` | detected | `-relay-servers` | Relay address the server gives devices, as host or host:port, when no **Public relay server** is saved in the console. Without either, the server uses its detected public address, then its LAN address. In Docker the entrypoint looks up the public address at every start. |
| `NODE_CONTROL_PORT` | `21123` | | The port relay nodes connect to, see [Sites and relay nodes](/docs/operations/sites-and-relay-nodes). `0` turns relay nodes off. |
| `CONSOLE_PORT` | `3375` | | Port of the web console (5000 up to 3.6.0-rc.4; installs made before keep it, see [Ports and firewall](/docs/operations/ports#the-consoles-port-before-360-rc5)). `0` turns the console off. Set it on a server that runs without its console: otherwise the API on 21114 answers other computers in full only once the console has started. |
| `HOST` | `127.0.0.1` | | Address the console listens on. Docker and the installers set `0.0.0.0`. |
| `API_ENABLED`, `API_PORT`, `API_HOST` | `true`, `21121`, `0.0.0.0` | | On Linux and Windows the console also answers the RustDesk client API on `API_PORT`, passes it to the server's API, and gives clients this port in their API server address. Docker sets `API_ENABLED=false`, because the server's API is on 21121 there. |
| `GO_API_HOST` | all interfaces | | Address the server's own API listens on. `API_HOST` only binds the console's client API. |
| `NEODESK_API_URL`, `HBBS_API_URL` | local server API | | Internal API address the console calls. The first nonempty value wins. |
| `RUSTDESK_API_PROXY` | on | | Pass client API requests from the console to the server. |
| `WS_HBBS_HOST`, `WS_HBBR_HOST` | `localhost` | | Hosts the console uses for the ID server and relay. |
| `WS_HBBS_PORT`, `WS_HBBR_PORT` | signal and relay ports | | Override the signal and relay ports the console uses for the browser viewer and server checks. Check both after a port change. The capacity test connects to the WebSocket ports two above them. |
| `RUSTDESK_API_TLS` | `auto` | | In the environment, `http` and all off values select plain HTTP. Otherwise the port serves HTTPS only if the console loads its certificate. The installer accepts only `auto`, `true` and `false`. The installers set `false` when they make their self-signed certificate. |
| `PUBLIC_SERVER_ID`, `PUBLIC_RELAY_SERVER`, `PUBLIC_API_URL` | | | The addresses clients get, the same as **Public client endpoints** in **Settings**, **Server**, **General**. A value saved there wins, unless `PUBLIC_ENDPOINTS_ENV_OVERRIDE` is on. |
| `PANEL_PUBLIC_HOST` | | | Host name of the console. The console uses it for client setup when nothing more specific is set, and as the target of its HTTPS redirect. The installers set it to the address clients use, unless the env file has one. |
| `PANEL_PUBLIC_URL` | | | Address of the console in mails. |

If two required listeners use the same port, startup stops and the log names both settings. The extra listener two below `SIGNAL_PORT` is optional. If another service has that port, NeoDesk skips it. Set **API server** explicitly in RustDesk.

## Database

| Variable | Default | Flag | What it does |
|---|---|---|---|
| `DATABASE_URL` | | | The database: a SQLite file path or a `postgres://` URL. The server takes the type from the scheme. |
| `DB_URL`, `DB_TYPE` | `./db_v2.sqlite3` | `-db` | Still read: `DB_URL` names the database when `DATABASE_URL` is empty. A `DB_TYPE` that contradicts the scheme of `DATABASE_URL` wins, and the log says so. A relative path starts in the working folder. |

For a legacy SQLite `auth.db`, `AUTH_DB_PATH` takes precedence. Otherwise the server tries the usual Linux console data folder, then `auth.db` in `CONSOLE_DATA_DIR` and `DATA_DIR`, then the file named by `NEODESK_AUTH_DB_PATH`, then paths relative to the SQLite database. It uses the first file it finds.

See [PostgreSQL](/docs/operations/postgresql).

## Connections

The first six are the first defaults of **Connection strategy** under **Settings**, **Server**, **General**. Once you save that section, the saved values win.

| Variable | Default | Flag | What it does |
|---|---|---|---|
| `P2P_FIRST` | on | `-p2p-first` | Direct connections first. Off sends every session through the relay, and so does `ALWAYS_USE_RELAY` (`-always-relay`). |
| `P2P_FALLBACK_MS` | `2000` | `-p2p-fallback-ms` | How long a client tries a direct connection before it uses the relay, in milliseconds. |
| `SAME_NAT_RELAY` | on | `-same-nat-relay` | Use the relay when both computers have the same public IP address. |
| `ALLOW_SHARED_NAT_INITIATOR` | off | `-allow-shared-nat-initiator` | Let devices that share a public IP address start sessions without signing in. See [Hardening](/docs/operations/security#limit-who-can-start-sessions). |
| `LOGGED_IN_ONLY_INITIATOR` | off | `-logged-in-only-initiator` | Only signed-in RustDesk apps can start sessions. |
| `OPERATOR_ONLY_OUTBOUND` | off | `-operator-only-outbound` | Only accounts that may connect to devices can start sessions. |
| `ALLOW_LEGACY_OUTBOUND` | off | | Lets a RustDesk app that never registered as a device start sessions, always through the relay. Only in the `open` join mode. |
| `MASK` | | `-mask` | Your LAN's range, for example `192.168.0.0/16`, which tells the server when two devices are on the same network. Without it, addresses in the same /24 count as one network. |
| `PANEL_SIGNAL_PROXY_CIDRS` | `127.0.0.0/8,::1/128` | | Addresses from which the console's bridge for remote desktop in the browser reaches the ID server. Change it only when `WS_HBBS_HOST` names another address of this machine. |

## Device agents

| Variable | Default | Flag | What it does |
|---|---|---|---|
| `CDAP_ENABLED`, `CDAP_PORT` | on, `21122` | `-cdap`, `-cdap-port` | The CDAP gateway for device agents. Once **Enable gateway** or **Disable gateway** on the IoT devices page has been used, that choice wins over `CDAP_ENABLED`. |
| `CDAP_TLS`, `CDAP_TLS_REQUIRED` | off | `-tls-cdap` | TLS on the CDAP port, with `TLS_CERT` and `TLS_KEY`. `CDAP_TLS_REQUIRED` enables TLS and refuses plain connections. For `CDAP_TLS` with `--set-config` or `-SetConfig`, use exactly `Y`, `N`, `y`, `n`, `true`, `false`, `1` or `0`. |
| `MESH_ENABLED` | on | | Support for MeshAgent devices. |
| `CDAP_RATE_LIMIT`, `MESH_RATE_LIMIT` | `30` each | | New connections per IP address per minute, counted separately for each gateway. Only positive integers change the limits. |
| `MESH_ASSETS_DIR` | | | Folder containing your copy of `neocore.js`. |
| `MESH_CORE_VERSION` | `1.2.0` | | Version label for the agent core. |
| `MESH_AGENT_CERT_FILE` | `mesh_agent_server.pem` | | The certificate mesh agents know the server by. A bare file name is looked up next to the server's key file. The server makes a new one at start when the file is missing; see [Backup and restore](/docs/operations/backup#why-the-key-file-matters). |
| `MESH_WEB_CERT_FILE` | | | The TLS certificate mesh agents see when they connect, when a reverse proxy holds it. Without it the server takes `TLS_CERT`. See [Reverse proxy and TLS](/docs/operations/reverse-proxy-tls#mesh-agents-behind-a-proxy). |

## Console, sessions and logs

| Variable | Default | What it does |
|---|---|---|
| `CONSOLE_DIR` | install folder of the console | The editor looks for `.env` here. Transfers and temporary files stay in `data/transfers` and `data/tmp` under this folder even if you change `DATA_DIR`. |
| `KEY_FILE` | `id_ed25519` | Server key path without the public key's `.pub` suffix (flag `-key-file`). |
| `KEYS_PATH` | platform key folder | The console tries `KEYS_PATH`, `RUSTDESK_DIR` and `RUSTDESK_PATH` in order before using the platform default. |
| `PUB_KEY_PATH`, `API_KEY_PATH` | `id_ed25519.pub`, `.api_key` in the key folder | Override the console's paths to the public key and API key. |
| `NEODESK_CONSOLE_PATH`, `NEODESK_PATH` | console and server folders | Set the base folders for managed configuration. |
| `DATA_DIR` | `/app/data` in Docker, else `data` in the console folder | Where the console keeps its files: session secret, uploads, fonts and backups. |
| `SESSION_SECRET` | made and saved in `DATA_DIR/.session_secret` | Signs the session cookie. Changing it signs everyone out. |
| `SESSION_IDLE_TIMEOUT` | `1800000` | Milliseconds without activity before a console session ends (1 minute to 24 hours). The server stores activity at most once a minute (every quarter of the timeout below 4 minutes), so a session can end up to that much earlier, never later. |
| `SESSION_MAX_AGE` | `86400000` | Milliseconds after sign-in when a session ends anyway (5 minutes to 7 days). |
| `SESSION_IDLE_WARN_MS` | `60000` | How long before the idle end the console warns. |
| `SESSION_REMEMBER_MAX_AGE` | `2592000000` | Milliseconds a sign-in with **Remember me** lasts: its cookie outlives the browser, and the session ends this long after sign-in, without the idle end. At least `SESSION_MAX_AGE`, at most 90 days; `0` hides **Remember me**. |
| `SESSION_MAX_PER_USER` | not set | Sessions one account may have at once. While it is not set, **One session per account** under **Settings**, **Sign-in** decides: 1 when it is on, 10 when it is off. A value here decides instead and locks that switch. A new sign-in beyond the limit ends the least recently active session; `0` allows any number. See [Your account](/docs/people/your-account). |
| `CLIENT_SESSION_EXPIRY_DAYS`, `CLIENT_SESSION_SLIDING`, `CLIENT_SESSION_MAX_DAYS` | `7`, on, `30` | Sign-in sessions of the apps, also of apps that use the console's address as their API server. Values saved under **Settings**, **Sign-in** win. |
| `DEFAULT_LANGUAGE` | `en` | Language for a browser that asks for none. |
| `STATUS_SYNC_INTERVAL` | `15` | Seconds between checks for stale devices. Values outside 1 to 86400 use the default. |
| `HEARTBEAT_STALE_THRESHOLD` | `90` | A check marks a device offline if it was last seen more than this many seconds ago. Values outside 1 to 2592000 use the default. |
| `NEODESK_COMPANION_AUTO_IMPORT` | on | `off` keeps the console from importing new NeoDesk Companion releases every 6 hours; see [Companion updates](/docs/console/companion#updates). |
| `NEODESK_CLIENT_RELEASE_DIR` | | Local folder a server without access to GitHub reads client and Companion release files from (the newest version in the folder is offered). For NeoDesk Headless the folder needs the signed list of the release and only the packages your devices use. Only the server's own user or an administrator may be able to write to it, and files must lie directly in the folder: symbolic links are not followed. |
| `LOG_LEVEL` | `info` | `error`, `warn`, `info` or `debug`, for the whole process. The installers' env file sets `info`. |
| `LOG_FORMAT` | `text` | `text` or `json`. |

## Security

| Variable | Default | Flag | What it does |
|---|---|---|---|
| `ENROLLMENT_MODE` | `managed` | | `open`, `managed` or `locked`, the mode of the first start. Without it a new install starts in `managed`; an install that had accounts, devices or a key pair before the upgrade stays `open`. After that the mode chosen in the console wins, unless `ENROLLMENT_MODE_ENV_OVERRIDE` is on. See [Waiting to join](/docs/console/enrollment). |
| `TRUST_PROXY`, `TRUSTED_PROXIES` | off | `-trust-proxy`, `-trusted-proxies` | Trust a reverse proxy's forwarded headers. `TRUSTED_PROXIES` names the proxies' addresses or networks. The ports for the apps take forwarded headers only from these; without the setting they ignore them, and the server says so at start. The console takes them from whoever reaches its port as long as `TRUSTED_PROXIES` is not set, and from these addresses only once it is. See [Reverse proxy and TLS](/docs/operations/reverse-proxy-tls#trusting-the-proxy). |
| `HTTPS_ENABLED`, `HTTPS_PORT`, `SSL_CERT_PATH`, `SSL_KEY_PATH` | off, `5443` | | HTTPS served by the console itself. See [HTTPS without a proxy](/docs/operations/reverse-proxy-tls#https-without-a-proxy). |
| `TLS_CERT`, `TLS_KEY`, `TLS_SIGNAL`, `TLS_RELAY`, `TLS_API` | off | `-tls-cert`, `-tls-key`, `-tls-signal`, `-tls-relay`, `-tls-api` | TLS on the server's own ports. Signal and relay then take plain and TLS connections on the same port, and their WebSocket ports TLS only; `TLS_API` makes the API port HTTPS only. |
| `JWT_SECRET` | made and stored in the database | `-jwt-secret` | Signs API tokens. |
| `PANEL_TRUST_SECRET`, `PANEL_TRUST_ALLOWED_HOSTS` | off | | A shared secret of at least 32 characters. With it, the console's changes to device groups reach the API as the signed-in account instead of as the console's API key, and the API port also takes requests signed with this secret from the same machine, or from the addresses in `PANEL_TRUST_ALLOWED_HOSTS`, as the account they name. Leave it unset unless a program of yours signs requests this way. |
| `REMOTE_TARGET_VAULT_KEY` | | | Encrypts stored RDP and VNC credentials. Without it, that store is off. The installers write one into the env file; Docker makes one at the first start and keeps it in the data volume as `.remote_target_vault_key`. |
| `WS_ALLOWED_ORIGINS`, `API_WS_ALLOWED_ORIGINS` | | | Comma-separated origins of browser pages allowed to open WebSockets on the server's ports: `WS_ALLOWED_ORIGINS` for the ID server and the relay, `API_WS_ALLOWED_ORIGINS` for the API's event stream. Empty lets the ID server and relay take pages from localhost only, and the event stream pages from its own host only. RustDesk clients send no origin and are not affected. |
| `API_ALLOW_FROM` | | | Comma-separated IP addresses and CIDR ranges, such as `192.0.2.10,198.51.100.0/24`, that get the whole API on the server's API port (21114, in Docker 21121), besides this machine. Other hosts get only the client API there. For scripts, SDK clients and monitoring on other hosts. See [The API port](/docs/operations/ports#the-api-port-on-linux-and-windows). |
| `CONSOLE_ALLOW_FROM` | | | Comma-separated IP addresses and CIDR ranges, such as `192.0.2.0/24,2001:db8::/32`, that may sign in to the console and keep a console session. Set here, it decides over **Allowed networks** under **Settings**, **Sign-in** and locks that field. The address is the one `TRUST_PROXY` gives. API tokens, NeoDesk Desktop and the devices are not affected. See [Allowed networks](/docs/operations/security#allowed-networks). |
| `METRICS_IP_ALLOWLIST`, `METRICS_PUBLIC`, `METRICS_TOKEN` | | | Who may read `/metrics`, `/api/health/detail` and `/api/server/stats` without an API key. See [Metrics](#metrics). |
| `BLOCKLIST_FILE` | `blocklist.txt` next to the key file | `-blocklist` | File of IP addresses, ranges and device IDs to refuse. See [Hardening](/docs/operations/security#block-addresses-and-devices). |
| `AUDIT_LOG_FILE` | | `-audit-log` | Write the server's audit events to this file, as JSON lines. See [Monitoring](/docs/operations/monitoring#audit-entries). |

## Sign-in and rate limits

Most limits count requests by client address. Some count by account. Behind a reverse proxy, set `TRUST_PROXY` and `TRUSTED_PROXIES`, or every request counts as coming from the proxy.

| Variable | Default | What it does |
|---|---|---|
| `LOGIN_RATE_LIMIT_MAX` | `5` | Sign-in attempts, and second-factor codes, per address per window. |
| `RATE_LIMIT_WINDOW_MS` | `60000` | Window for sign-in attempts, `RATE_LIMIT_MAX` and `PANEL_READ_RATE_LIMIT_MAX`. |
| `RATE_LIMIT_MAX` | `100` | General console API limit per address per window. Layout saves and signed-in reads are exempt. |
| `PANEL_READ_RATE_LIMIT_MAX` | `600` | Reads by a signed-in account per window. They don't count toward `RATE_LIMIT_MAX`. |
| `API_MAX_FAILED_ATTEMPTS` | `10` | Failed sign-ins of one account from one address within the attempt window that lock the account for that address. |
| `API_LOCKOUT_MINUTES` | `15` | How long that lock lasts after the last failure. |
| `API_ATTEMPT_WINDOW` | `15` | The attempt window, in minutes. |
| `API_IP_RATE_LIMIT` | `30` | Failed sign-ins from one address, for any account, within the window before the address is refused. |
| `SIGNAL_RATE_LIMIT_PER_IP` | `20` | Per address and minute: new device registrations, and connections to the ID server from an unknown address (flag `-signal-rate-limit-per-ip`). An address that had a session in the last hour gets 60 times as many connections. Raise it when you set up many devices behind one public address; `0` turns it off. |
| `RELAY_MAX_CONNS_PER_IP` | `20` | Open relay connections per address without an approved session (flag `-relay-max-conns-ip`). An address can have 25 times as many approved sessions, so 500. `0` means no limit. |

### Separate limits per minute

These counters use one minute even if you change `RATE_LIMIT_WINDOW_MS`. They count by address unless noted. IPv6 addresses in the same /64 share a counter.

| Variable | Default | What it counts |
|---|---|---|
| `PANEL_PREFERENCE_RATE_LIMIT_MAX` | `30` | Layout saves per signed-in user, otherwise per address. |
| `WIDGET_RATE_LIMIT_MAX` | `600` | Widget requests except reads by signed-in users. |
| `VIEWER_PAGE_RATE_LIMIT_MAX` | `120` | Viewer page requests. Falls back to `RDCLIENT_PAGE_RATE_LIMIT_MAX`. |
| `UPLOAD_RATE_LIMIT_MAX` | `30` | Upload requests. |
| `FILE_ACCESS_RATE_LIMIT_MAX` | `120` | File requests. |
| `ND_REGISTER_RATE_LIMIT_MAX` | `20` | Registrations through the console API. The ID server counts its own registrations separately. |

## Metrics

The Prometheus metrics of the server, the console and relay nodes. Every group is on by default. See [Monitoring](/docs/operations/monitoring#prometheus-metrics) for what each group holds, who may read the metrics and how to set up Prometheus.

| Variable | Default | What it does |
|---|---|---|
| `METRICS_ENABLED` | on | Every `/metrics` endpoint. Off: none answers. |
| `METRICS_RUNTIME` | on | The Go runtime and process metrics, `go_*` and `process_*`. |
| `METRICS_HTTP` | on | Request counts and times of the server's API and the console, `neodesk_http_*`. |
| `METRICS_RENDEZVOUS` | on | The ID server's punch-hole and relay requests, `neodesk_rendezvous_*`. |
| `METRICS_RELAY` | on | Relayed bytes and session lengths, on the server and on relay nodes. |
| `METRICS_DB` | on | Statement times and the connection pool of the server's database, `neodesk_db_*`. |
| `METRICS_AUTH` | on | Sign-ins and refused second-factor codes, `neodesk_auth_*`. |
| `METRICS_EVENTS` | on | Published and dropped events of the server's event bus, `neodesk_events_*`. |
| `METRICS_JOBS` | on | Runs of the background jobs, `neodesk_job_*`. |
| `METRICS_CONSOLE` | on | The console's own `/metrics`, on its port. |
| `METRICS_HTTP_BUCKETS` | `0.005,0.01,0.025,0.05,0.1,0.25,0.5,1,2.5,5,10` | Bounds of the HTTP duration histogram in seconds, comma-separated and ascending. |
| `METRICS_LISTEN` | | A port of its own for the server's `/metrics`, as a port, `:port` or `host:port`, such as `21130`. The API port then stops serving `/metrics`. |
| `METRICS_PUBLIC` | off | Everyone may read the metrics. Only behind a firewall. |
| `METRICS_IP_ALLOWLIST` | | IP addresses and CIDR ranges, comma-separated, that may read the metrics without a key. |
| `METRICS_TOKEN` | | A token every metrics endpoint accepts as `Authorization: Bearer <token>`. |
| `NODE_METRICS_PORT` | | Relay nodes only: the port of the node's `/metrics`. Empty or `0`: off. |

## Mail

The console uses these only while no mail server is saved under **Settings**, **Integrations & mail**, **Email** (see [Email settings](/docs/console/settings/email)). It reads them at every send.

| Variable | Default | What it does |
|---|---|---|
| `SMTP_HOST` | | Mail server. Mail is off without it. |
| `SMTP_PORT` | `587` | Port of the mail server. |
| `SMTP_SECURE` | `false` | `true` for TLS from the first byte, usually port 465. |
| `SMTP_USER`, `SMTP_PASS` | | Login. |
| `SMTP_FROM` | `neodesk@localhost` | Sender address. |
| `SMTP_ALERT_EMAIL` | | Where alerts go. |
| `SMTP_TLS_VERIFY` | `true` | `false` skips the check of the mail server's certificate. |
| `SMTP_REQUIRE_TLS` | `true` | `false` allows the login without TLS, for a mail server on a trusted network. |

## Billing and time

What [Billing](/docs/console/billing) counts, and the server clock it relies
on. The clock settings and the time zone can also be set under **Settings**, **Server**, **Time**; see [Time settings](/docs/console/settings/time).

| Variable | Default | What it does |
|---|---|---|
| `BILLING_REQUIRE_WORK_REPORT` | on with the Linux and Windows installers, otherwise off if unset | The first value of **Work report required** under Billing, **Billing settings**. On: an ended billed session waits for a work report. Once the setting is saved in the console, the console's value counts. |
| `BILLING_ROUNDING_MINUTES` | `1` | The first value of **Rounding of new packages** under Billing, **Billing settings**: the step a new package starts with. Once the setting is saved in the console, the console's value counts. |
| `SERVER_TIMEZONE` | `UTC` | The server's time zone, an IANA name such as `Europe/Berlin`: billing months, maintenance windows, scheduled reports and backups, alert mails and fleet schedules count in it. An unknown name stops the server at start. A zone saved under **Settings**, **Server**, **Time** wins over it. |
| `NTP_SERVERS` | `pool.ntp.org,time.google.com,time.cloudflare.com` | The time servers the server checks its clock against, comma-separated. |
| `BILLING_REQUIRE_SYNCED_CLOCK` | on | Refuse sessions to devices with a support package while the clock is not synchronized. |
| `BILLING_MAX_CLOCK_SKEW_MS` | `2000` | How far the clock may be off, in milliseconds, before it counts as not synchronized. |
| `BILLING_TRUST_OS_NTP` | on with both native installers, on only on Linux if unset | If no time server answers, Linux can use the sync status from `timedatectl`. Windows has no such fallback. |
