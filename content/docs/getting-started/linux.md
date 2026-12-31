---
title: Install on Linux
description: Install the server and the web console as one systemd service with the neodesk.sh script.
order: 3
seoTitle: Install NeoDesk on Linux: a RustDesk-compatible server
related: /docs/getting-started/first-sign-in, /docs/operations/ports, /docs/operations/reverse-proxy-tls, /docs/operations/updating
howto: requirements, install, admin-credentials, first-sign-in-address
icon: dns
---

The `neodesk.sh` script installs NeoDesk on a Linux server as one systemd
service, `neodesk-server`. It downloads the newest release of
`neodesk-server` from GitHub and checks it before it installs it. It also stays
on the machine as the command `neodesk-setup`, which you use later to update,
repair, back up and uninstall, and puts the command line
[`neodesk`](/docs/command-line/neodesk) in `/usr/local/bin`. This page covers the
first install.

## Requirements

- Root access, through `sudo` or as root itself. As root, leave `sudo` out of the commands on this page.
- systemd.
- One of the package managers the script knows: apt-get, dnf, yum or pacman. It
  installs `sqlite3`, `curl`, `wget`, `openssl`, `ca-certificates`, `iproute2` and
  `lsof` with it. On other systems, install curl, openssl and SQLite yourself
  before you start.
- A 64-bit x86, arm64 or armv7 processor.
- Access to github.com, where the releases are.
- Only to build the server from the repository (`--from-source`): Node.js 22.17
  or newer with npm. If Go 1.26.12 or newer is missing, the script downloads it
  into `/usr/local/go`. The build needs HTTPS access to the npm registry and to
  proxy.golang.org, sum.golang.org and go.dev.

## Install

```bash
curl -fsSL https://neode.sk/neodesk.sh | sudo bash
```

Piped into `bash` like this, the script has no terminal to ask questions on, so
it installs with the defaults, as `--auto` does: SQLite, the server's public IP
address for the relay and P2P first.

To answer the questions, download the script and run it:

```bash
curl -fsSL https://neode.sk/neodesk.sh -o neodesk.sh
sudo bash neodesk.sh
```

The script opens its menu. Move with the arrow keys and choose
**Fresh installation**, or type `1`.

### Where the server comes from

By default the script installs the newest stable release of
neo-stk/neodesk for this processor.

Before it installs a download, the script checks its SHA-256 against the
release's `SHA256SUMS` and the release's signed manifest against the release key.
It refuses a release without a valid signature. If this machine can't check the
signature (that takes OpenSSL 3, which Debian 11, Ubuntu 20.04 and version 8 of
RHEL, AlmaLinux and Rocky Linux don't have), a first install stops before
installing NeoDesk. Run it again with `--skip-verify` to take the release by its
SHA-256 alone:

```bash
curl -fsSL https://neode.sk/neodesk.sh | sudo bash -s -- --skip-verify
```

Updates don't need the option: where OpenSSL can't check the signature, the
installed command `neodesk` does. The installer runs the server's program as the
account `neodesk`, not as root.

| Option | Where the server comes from |
|--------|-----------------------------|
| `--channel dev` | The development build. The install keeps this channel for later updates. |
| `--release <version>` | With `--binary`: the release the file is of, such as `4.0.0`. Only that release is looked at, and a file it doesn't list is refused before it runs. |
| `--from-source` | A build of the checkout the script runs in, see [Build from the repository](#build-from-the-repository). |
| `--binary <file>` | A `neodesk-server` binary you have. Before it runs, the script looks its SHA-256 up in the signed `SHA256SUMS` of the newest releases and checks the list's signature. A file no release lists runs only after a warning, to read its version: when that version is a release, the file is refused; any other binary (your own build) goes in with a note that it was not checked. `--skip-verify` checks nothing. To check the file before you give it to the script, see [Check a download yourself](#check-a-download). |

### Check a download yourself {#check-a-download}

The script checks its downloads. If you download a file yourself, put it in
a folder with the files listed below from the same release. Run the command
for your download in that folder using Bash and OpenSSL 3.

**[Server](https://github.com/neo-stk/neodesk/releases):** Download
`SHA256SUMS` and `SHA256SUMS.sig`. The signature covers the line
`neodesk-release-files-v1` followed by the checksum list.

```bash
cat > neodesk-release.pem <<'EOF'
-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEAiwissiXvSjeFFsG8SdKEZq11uAtRLWCrD7Ky1vfY2n4=
-----END PUBLIC KEY-----
EOF
printf 'neodesk-release-files-v1\n' | cat - SHA256SUMS > SHA256SUMS.signed &&
base64 -d SHA256SUMS.sig > SHA256SUMS.sig.bin &&
openssl pkeyutl -verify -pubin -inkey neodesk-release.pem -rawin \
  -in SHA256SUMS.signed -sigfile SHA256SUMS.sig.bin &&
sha256sum -c --ignore-missing SHA256SUMS
```

**[Desktop and Headless](https://github.com/neo-stk/neodesk-client/releases):**
Download `SHA256SUMS` and `SHA256SUMS.sig` from the Desktop release. The same
key signs just the list, without the extra line.

```bash
cat > neodesk-release.pem <<'EOF'
-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEAiwissiXvSjeFFsG8SdKEZq11uAtRLWCrD7Ky1vfY2n4=
-----END PUBLIC KEY-----
EOF
base64 -d SHA256SUMS.sig > SHA256SUMS.sig.bin &&
openssl pkeyutl -verify -pubin -inkey neodesk-release.pem -rawin \
  -in SHA256SUMS -sigfile SHA256SUMS.sig.bin &&
sha256sum -c --ignore-missing SHA256SUMS
```

**[Companion](https://github.com/neo-stk/neodesk-client/releases):** Download
`manifest.json` and `manifest.sig`. Companion signs the manifest with its own
key. This command uses `jq` to read the checksums from the signed manifest.
You don't need `SHA256SUMS`.

```bash
cat > companion-release.pem <<'EOF'
-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEAq/rt2VD4w5uQuSMp4C02Q+dHKfICxbEvsDPHYFPqV34=
-----END PUBLIC KEY-----
EOF
base64 -d manifest.sig > manifest.sig.bin &&
openssl pkeyutl -verify -pubin -inkey companion-release.pem -rawin \
  -in manifest.json -sigfile manifest.sig.bin &&
jq -r '.assets[] | "\(.sha256)  \(.name)"' manifest.json | sha256sum -c --ignore-missing
```

Install the file only if OpenSSL prints `Signature Verified Successfully`
and `sha256sum` prints `OK` next to that file's name.

- macOS's own `openssl` is LibreSSL, which can't check it. Use OpenSSL 3, for
  example from `brew install openssl@3`.
- On Windows, run the same in Git Bash or WSL; see
  [Check a download on Windows](/docs/getting-started/windows#check-a-download).

### What the script asks

The script asks everything before it installs anything:

1. **Database.** SQLite, the default, or PostgreSQL. For PostgreSQL it asks
   where the database is: **On this machine** installs PostgreSQL here and
   creates the database and its user, with the name, user and password you give
   (an empty password makes one). **An existing database**, on this machine or
   another, takes a connection URI such as
   `postgres://user:password@host:5432/database`. See
   [PostgreSQL](/docs/operations/postgresql).
2. **Relay address.** The address clients get for the relay: the server's public
   IP address (the default), its LAN address for a server that only serves your
   local network, or an IP address or host name you type.
3. **Connection strategy.** P2P first, the recommended default, tries a direct
   connection between the two computers before it uses the relay. Relay only
   sends every session through the relay.
4. **HTTPS.** "Will a reverse proxy (Caddy, nginx) handle HTTPS for the console
   instead?" and, if not, "Replace the self-signed certificate with Let's
   Encrypt or your own after the install?". Answer `n` to both to keep the
   defaults described below. See [Reverse proxy and TLS](/docs/operations/reverse-proxy-tls).

Then it installs, runs the HTTPS step you chose, and ends with the admin
password and the summary.

### What the script does

- Installs the packages above and creates the system user `neodesk`.
- Downloads or builds `neodesk-server` and installs it in `/opt/neodesk`.
- Writes the settings to `/opt/NeoDeskConsole/.env`, with a random admin
  password and session secret. It also sets the address the console's HTTP port
  sends browsers to (`PANEL_PUBLIC_HOST`): the relay address you chose.
- Creates a self-signed certificate in `/opt/neodesk/ssl`, valid for ten years.
  It turns on HTTPS for the console with it, and TLS for the ID and relay
  servers. The client API on 21121 stays on plain HTTP, because RustDesk clients
  refuse a self-signed certificate. RustDesk clients without TLS can still
  connect.
- Writes `neodesk-server.service`, starts it, and waits until the API, the
  console and the ports 21116 and 21117 answer.
- Opens these ports in ufw or firewalld when one of them is active, or adds
  iptables rules when neither is installed: TCP 21114 to 21117, UDP 21116,
  TCP 21121, 21122 for CDAP device agents unless the env file sets
  `CDAP_ENABLED=N`, 21123 for relay nodes unless it sets `NODE_CONTROL_PORT=0`,
  and the console's 3375 and 5443. A ufw or firewalld that
  is installed but switched off stays as it is, and the installer adds no rules
  at all then. When you then choose a reverse proxy
  on the same server at the TLS question, it closes the console's ports again.
  A proxy on another machine needs them: limit their rules to the proxy's
  address yourself, and give the installer that address when it asks, so it goes
  into [`TRUSTED_PROXIES`](/docs/operations/reverse-proxy-tls#trusting-the-proxy). Firewalls outside the server, such as a cloud provider's,
  are up to you; the script prints the list.
- Saves itself as `/usr/local/sbin/neodesk-setup`, and a copy of the server
  binary as `/usr/local/bin/neodesk`, the command line, which every user on the
  server can run. It needs an API token to do anything; see
  [The neodesk command line](/docs/command-line/neodesk).

## Install without questions

```bash
sudo bash neodesk.sh --auto
```

`--auto` skips the menu and every question. It picks SQLite, the public IP
address for the relay and P2P first, and asks nothing about TLS. Run again on a
machine where NeoDesk is installed, it updates the install. These flags change
what it does:

| Flag | What it does |
|------|--------------|
| `--relay-servers <address>` | Gives clients this relay address, an IP address or `host:port`. |
| `--relay-mode local` | Uses the server's LAN address for the relay. |
| `--postgresql` | Installs PostgreSQL on this machine and uses it instead of SQLite. |
| `--pg-uri <uri>` | Uses this existing PostgreSQL database instead of SQLite, and installs no PostgreSQL. |
| `--minimal` | Installs the server with the web console turned off. |
| `--channel dev`, `--from-source`, `--binary <file>` | Where the server comes from, see above. |

The flags also work with the one-line install, after `bash -s --`:

```bash
curl -fsSL https://neode.sk/neodesk.sh | sudo bash -s -- --relay-mode local
```

The script also reads environment variables, such as `ADMIN_PASSWORD` for your
own admin password. `sudo` drops variables you set in front of it, so put them
after `sudo`. Put your password in place of `<admin-password>`:

```bash
sudo ADMIN_PASSWORD='<admin-password>' bash neodesk.sh --auto
```

`sudo bash neodesk.sh --help` lists every flag and variable.

The self-signed certificate covers the server's public address, its LAN address,
`localhost`, and a relay address you type or give with `--relay-servers`. To put
another host name into the certificate, and have the console's HTTP port send
browsers to that name, set `SSL_DOMAIN`, with the name in place of
`<host-name>`:

```bash
sudo SSL_DOMAIN='<host-name>' bash neodesk.sh
```

Each run of the script writes its own log, `/tmp/neodesk_<date>_<time>.log`,
with the package manager's output in it. When an install fails, the end of that
file says why.

## Admin credentials

During the install the script prints the account to sign in with:

```text
PANEL LOGIN CREDENTIALS
Login:    admin
Password: <password>
```

The password is 32 random characters. Copy it now. The script shows it once,
right above the summary, and removes it from the env file when the server has
started. If you lose it, this sets the password from `ADMIN_PASSWORD`, or a
random one, and shows it once:

```bash
sudo neodesk-setup --reset-password
```

In the menu, **Reset admin password** also lets you type one, with at least 8
characters. When the admin has lost the phone and the recovery codes of
two-factor sign-in too, add `--reset-two-factor`: it also turns off the
account's two-factor sign-in. See
[If the only admin is locked out](/docs/people/two-factor#if-the-only-admin-is-locked-out).

```bash
sudo neodesk-setup --reset-password --reset-two-factor
```

## First sign-in address

At the end the script prints what you need next:

```text
NeoDesk is installed

  Web console:   https://203.0.113.10:5443  (http://203.0.113.10:3375 leads there)
                 The certificate is self-signed, so the browser warns once.
  First sign-in: user admin, with the password shown above (it is not shown again;
                 lost it? sudo neodesk-setup --reset-password)
  RustDesk clients (Settings > Network > ID/Relay server):
    ID server:     203.0.113.10
    Relay server:  203.0.113.10:21117
    API server:    http://203.0.113.10:21121
    Key:           <the server's public key>
  Log:           sudo journalctl -u neodesk-server -f
  Settings:      /opt/NeoDeskConsole/.env (then: sudo systemctl restart neodesk-server)
  Update:        sudo neodesk-setup --update
  Uninstall:     sudo neodesk-setup --uninstall
  Command line:  sudo neodesk --help
  Help:          https://discord.gg/nwERSawufr
```

The **Web console** line is the console's address. Your browser warns about the
certificate because nobody it trusts signed it. The RustDesk lines are what
clients need, see [Connect a RustDesk client](/docs/getting-started/connect-a-client).

From inside your network, use the server's LAN address:
`http://<lan-address>:3375` leads to `https://<lan-address>:5443`, and the
certificate covers it. On the server itself, `http://localhost:3375` leads to
`https://localhost:5443`. Any other name on the plain port goes to the address
in the **Web console** line.

Continue with [First sign-in](/docs/getting-started/first-sign-in).

## Files and the service

| Path | What it holds |
|------|---------------|
| `/opt/neodesk` | The binary `neodesk-server`, the database `db_v2.sqlite3`, the key pair `id_ed25519` and `id_ed25519.pub`, the API key `.api_key`, the key file of saved sign-in `.device_vault_key`, and `ssl/` |
| `/opt/NeoDeskConsole` | The settings file `.env` and the console's `data/` folder |
| `/etc/systemd/system/neodesk-server.service` | The service. It runs as the user `neodesk` and reads `/opt/NeoDeskConsole/.env`. |
| `/opt/neodesk-backups` | Backups the script makes before an update that installs a new release, and at uninstall. Only root can read them (the folder is `0700`, each archive `0600`), because they hold the server's keys and settings. The newest five stay; `BACKUP_KEEP=<number>` keeps another number, `BACKUP_KEEP=0` all. Up to 3.6.0-rc.4 they went to `/opt/rustdesk-backups`; the first run of the new script moves them here. |
| `/usr/local/sbin/neodesk-setup` | The script, as the command for later. Up to 3.6.0-rc.4 it was `/usr/local/sbin/neodesk`. |
| `/usr/local/bin/neodesk` | The command line, a copy of the server binary that every user can run |

```bash
sudo systemctl status neodesk-server
sudo journalctl -u neodesk-server -f
sudo systemctl restart neodesk-server
```

A new install starts in the **Managed** join mode: a new RustDesk client
waits under **Waiting to join** until someone approves it. The env file sets
this only as the first mode; a mode you pick in the console stays. See
[Waiting to join](/docs/console/enrollment).

## Later: neodesk-setup {#later-the-neodesk-command}

`sudo neodesk-setup` opens the same menu as the script. Without the menu:

```bash
sudo neodesk-setup --update
sudo neodesk-setup --reset-password
sudo neodesk-setup --uninstall
```

`neodesk` is the [command line](/docs/command-line/neodesk). It hands the
script's options to `neodesk-setup`, so `sudo neodesk --update` works too, and a
bare `sudo neodesk` on a terminal opens the menu.

`--uninstall` makes a backup, then removes the service and keeps the data. It
lists what is left on the machine. `--uninstall --purge` also deletes
`/opt/neodesk`, `/opt/NeoDeskConsole` and the commands `neodesk-setup` and
`neodesk`. On a terminal it asks whether to delete the backups in
`/opt/neodesk-backups` too; without a terminal it keeps them. On an install
with PostgreSQL, the database, its user and PostgreSQL stay, and the list says
how to delete the database and its user (`neodesk` unless you chose other
names):

```bash
sudo -u postgres dropdb neodesk
sudo -u postgres dropuser neodesk
```

## Build from the repository

To run your own changes, build the server from a checkout:

```bash
git clone --recurse-submodules https://github.com/neo-stk/neodesk.git
cd neodesk
sudo ./install/neodesk.sh --from-source
```

Choose **Fresh installation** in the menu, or add `--auto`. `--from-source` builds
the web app with npm, puts it into the server, and compiles the server with Go.
See the requirements above.

The checkout includes the shared UI kit, the submodule `web-ui/kit`. After a
`git pull`, bring it along before you build again:

```bash
git submodule update --init web-ui/kit
```

## Next steps

- [First sign-in](/docs/getting-started/first-sign-in)
- [Connect a RustDesk client](/docs/getting-started/connect-a-client)
- [Updating](/docs/operations/updating) and [Backup](/docs/operations/backup)
