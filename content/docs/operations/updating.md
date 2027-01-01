---
title: Updating
description: Update Docker, Linux, Windows or VM image installs, choose a release channel, use the Updates page, check the version and roll back.
order: 5
related: /docs/operations/backup, /docs/operations/troubleshooting
howto: before-you-update, docker, linux, windows, vm-image, check-the-version
icon: update
---

How you update depends on how you installed. A Docker install pulls a newer image, and installs set up with `install.sh` or `neodesk-docker.sh` on a systemd Linux host can update and use **Go back** from the browser. The Linux and Windows installers replace the server binary and keep your data and settings, the VM image updates NeoDesk and its appliance scripts and configuration in one click from the console (while Debian OS security packages update separately on a schedule), and the console's **Updates** page can run updates on all of those installs. All of them take their releases from neo-stk/neodesk on GitHub. Each release carries its installers and compose files, and an update takes the new installer from the release it installs.

## Update from 4.3.7 or older

Version 27.1 follows 4.3.7: from 2027 on, versions are year, release and fix. You update as always.

- **The first start clears up old data.** Earlier versions left folders, groups, grants and sign-ins under the IDs of devices that were deleted for good or got another ID. The server removes these once, and its log says how many rows it took. The audit log, tickets, chat and recordings stay.
- **NeoDesk Companion releases:** the server now keeps the newest 3 imported ones and a few more, see [old releases](/docs/console/companion). Set the number before the next import if you want to keep more.
- **Docker, when `docker-compose.yml.new` lies next to a `docker-compose.yml` you never changed:** put the new file in its place once, see [Docker](#docker).

## Update from 4.3.6 or older

Look at the points that fit your server before you update.

- **Linux:** start this update with:

  ```bash
  curl -fsSL https://neode.sk/neodesk.sh | sudo bash -s -- --update
  ```

- **Alert rules on CPU, memory and disk go off now.** They never did for computers with NeoDesk Desktop, Companion or Headless. Look at your [rules](/docs/console/alerts-and-automation#alert-rules) before the update, above all at those that start a workflow or isolate a computer. When a rule goes off for many computers at once, the first ten alerts come one by one and the others in one mail and one message per channel.
- **Notification channels limited to an organization or a device group** get only what concerns their devices, also from rules and workflows that name them. They get no summary with Wazuh alerts, and no message of a workflow step without devices unless the workflow belongs to that organization. Take a channel without a limit for those.
- **Free space on Linux and Windows:** the update now checks first whether the new program and the backup fit, and stops before it changes anything when they don't. See how much it wants on [Linux](#linux) and [Windows](#windows).
- **Linux, a server program of your own:** when the installed program isn't the file of its release, the newest release takes its place, and yours stays beside it as `neodesk-server.replaced`. Programs you build with the installer from now on stay.
- **Linux with Let's Encrypt:** the first update says which folder it renews the certificate from. Check that it is this server's.
- **Linux, moving a database in the installer's menu:** put the SQLite file into the server's folder first. The account `neodesk` has to be able to read it.
- **Linux without OpenSSL 3, on the development channel or with releases from another place:** `neodesk-setup` can stay as it is, with a warning. The server itself is updated.
- **Windows, a server started without the installer:** look for "is used, but" and "is not used" in the log, see [Folders without a setting](/docs/getting-started/windows#folders-without-a-setting).
- **Windows with the client builder:** tools in `C:\tools` or `C:\vcpkg` need `NEODESK_CLIENT_TOOLCHAIN_ROOT`, `NEODESK_CLIENT_LLVM_ROOT` or `VCPKG_ROOT` when other accounts may change these folders, see [Configuration](/docs/operations/configuration#windows).
- **Reverse proxy in front of the apps' ports (21114 or 21121):** its address has to be in `TRUSTED_PROXIES`, and it has to send `X-Forwarded-For` and `X-Forwarded-Proto`. That counts for chat, tickets, recordings and the question about a caller now too, see [Trusting the proxy](/docs/operations/reverse-proxy-tls#trusting-the-proxy).
- **Backups:** a backup that can't read a table or file keeps the rest and ends in `-incomplete.tar.gz`. It doesn't count for the number of backups to keep, and it stops an update. Before a restore, the console names what the backup lacks and keeps what the server has there. See [Backup and restore](/docs/operations/backup#the-backup-page-in-the-console).
- **End date:** open browser sessions of an account now end with its end date.
- **Scripts:** switches in the API (connection mode, client sessions, console sessions, enrollment) take only `true` or `false`. Anything else, such as `"true"` or `0`, answers 400 with `invalid_value`. `PUT /api/config/<key>` writes only the settings the console saves over it and answers 400 for every other key. A field you leave out when saving the connection mode, the client sessions or the enrollment stays as it is. `neodesk-server backup` ends with 1 when the backup lacks something. `neodesk backups check` checks a backup before a restore, and `neodesk backups restore` needs `--allow-missing-accounts` for one without accounts.
- **Clusters:** update all nodes together.

## Update from 4.3.5 or older

Look at the points that fit your server before you update.

**Reverse proxies**

- **A proxy in front of the apps' ports (21114 or 21121):** put its address into `TRUSTED_PROXIES` first, for a proxy on the same machine `127.0.0.1/32,::1/128`. Without it all apps behind the proxy count as one client, and a few wrong passwords stop the sign-in for all of them for some minutes. When the server's log says "without TRUSTED_PROXIES" at its start and such a proxy is in place, this is about you. See [Trusting the proxy](/docs/operations/reverse-proxy-tls#trusting-the-proxy).
- **`TRUSTED_PROXIES` is set already:** it has to name the proxy in front of the console too, or passkeys and the console's network restriction stop working until you add it. In Docker, name the proxy's network.
- A proxy in front of the console only, without `TRUSTED_PROXIES`, works as before.

**Accounts and sign-in**

- **Server admins** read the settings for LDAP, single sign-on, the mail server and the environment; saving them takes a super admin, and so does going back to an earlier version. If your server has no super admin, make one [on the server](/docs/people/users-and-roles#password-rules) with `reset-password` and a new name.
- **Single sign-on:** look for accounts that two people use, and make one account for each person before the update. At the next sign-in each account is linked to the person who signs in to it, and somebody else is refused from then on. So a shared account stays with whoever signs in first; an administrator can give it to somebody else with [**Clear single sign-on link…**](/docs/people/oidc#clear-a-link). See [Which account a person gets](/docs/people/oidc#which-account-a-person-gets). Several servers on one database need the same single sign-on settings, client ID included.
- **SAML:** a persistent NameID has to be one the provider makes, not a field people can edit.

**By installation**

- **Docker,** installed with the script: update once on the host, not from the browser. After that, updates from the browser bring the new script along.

  ```bash
  sudo bash /opt/neodesk/docker/neodesk-docker.sh update
  ```

- **Windows:** download the installer anew and run it once on every server, in PowerShell as Administrator. Don't use the copy in `C:\NeoDesk` this time, and not the console's **Updates** page, which doesn't change the folders.

  ```powershell
  Invoke-WebRequest https://neode.sk/neodesk.ps1 -OutFile $env:TEMP\neodesk.ps1 -UseBasicParsing
  powershell -NoProfile -ExecutionPolicy Bypass -File $env:TEMP\neodesk.ps1 -Update
  ```

  The server's folders and its backups then belong to Administrators, and rights you gave other accounts there are taken away. A backup program needs an account in Administrators or Backup Operators. If the update stops and names an account, see [When the installer names an account](/docs/getting-started/windows#when-the-installer-names-an-account).
- **VM image:** a new SSH key works only after a yes on the VM's own screen. If your provider gives you no screen, add your keys before the update. Keys that work today stay.
- **Clusters:** update all servers in one go, on Kubernetes one pod after the other as usual. Billing and the caps of automatic actions follow the new rules once all of them run 4.3.6.
- **A server that runs without its console** needs `CONSOLE_PORT=0`. Otherwise the apps get no answer from the API until a console has started.

**Recordings and billing**

- **Recordings** stop when less than 500 MB are free on their disk (5 % on a disk below 10 GB), and sessions that have to be recorded are refused then. Check the free space first. See [Recording settings](/docs/console/settings/recordings).
- **Billing:** when sessions of one contract run at the same time, each included minute counts once. Two technicians who help for 60 minutes at the same time use 120 minutes, so with 60 included minutes the other 60 are overage. If such a customer should pay as before, give them a package with more minutes. Compare the first bills with the month before.

**Scripts and your own programs**

- `/api/config/<key>` and saving the LDAP or OpenID Connect settings need a key with the role Super admin or Administrator.
- Approving a new key of a device needs its `key_hash`: `key` in `POST /api/onboard/devices/<id>/approve-key`, `--key` for `neodesk invites approve-key`.
- `PUT /api/remote-targets/<id>` with another host, port or protocol deletes the saved password. Send it again with `PUT /api/remote-targets/<id>/credentials`.
- `POST /api/mesh/devices/<id>/share` needs `guest.create` too.
- `POST /api/device-group`, `/api/user-groups` and the writes under `/api/strategies` need a super admin or global admin.
- `neodesk mcp` needs `--allow-exec` for fleet tasks, workflows and Wazuh agents. `neodesk chat team-delete` and `neodesk chat canned-remove` ask first, so scripts give them `--yes`.
- `neodesk generator install` takes no repository, ref or tag. The source of the client builder is set in the env file on the host.
- **Wazuh dashboards:** import them again with the import script's `--link-format` to see the address of each console link.
- A SCIM token made by a global admin can't put administrators into groups or take them out.
- A CDAP bridge that signs in with a password follows the server's sign-in rules. If its account uses single sign-on or a passkey, or still has a new password to set, give the bridge an API key.
- Your own agents get their device token from `register-status` only with a proof of the device's key.
- `POST /api/nd/connect`, `/api/nd/session/<id>`, `/api/nd/peers`, `/api/nd/peer/<id>` and `/ws/nd-relay` no longer exist. No NeoDesk app uses them.

## Update from 4.3.4 or older

4.3.5 fixes backups that reported success without holding the whole database.

- **Check your backups:** see [Check a backup from 4.3.4 or older](/docs/operations/backup#check-a-backup-from-434-or-older). Make a new one after the update.
- **The backup before an update has to work now.** When it fails, the update stops and the message says why. On the console's **Updates** page you can choose to update without one.
- **Bandwidth limit of the relay:** the total limit counted every byte twice for sessions between installed apps. A server that reaches its limit lets through about twice as much after the update, which is what you set. Lower the limit if your line can't take that.

## Update from 4.3.3 or older

4.3.4 closes security holes. Look at the points that fit your server before you update:

- **Windows:** use the [update command](#windows) this time, not the console's **Updates** page. Versions up to 4.3.3 give the new version only 10 seconds to start, which is too short on many servers with Microsoft Defender.
- **Single sign-on with OpenID Connect:** make sure that one administrator has a local account with a password. If your provider sends no user name, as Google does, every account needs an email address, see [Single sign-on](/docs/people/oidc).
- **Your own agents** on the console's device API: on a server in Managed or Locked mode they need an approval or the enrollment token of an agent template. Tokens they got without one end with the update.
- **RDP targets:** **TLS encryption** and **Trusted certificate fingerprint** take effect now, see [Remote targets](/docs/console/remote-targets).
- **PostgreSQL:** take `pool_max_conns=20` out of `DATABASE_URL` after the update if you added it for 4.3.3.
- **Clusters:** update all servers together.
- **Computers with the RustDesk app** that you approved while they were switched off, and that haven't connected since, show **New key** on their page when they come back. Compare the address, the time and the fingerprint with the computer, then choose **Approve new key**. This lists the ones it can concern:

  ```sql
  SELECT id, hostname, ip, last_online FROM peers
  WHERE soft_deleted = 0 AND (pk IS NULL OR length(pk) = 0)
    AND (COALESCE(device_type, '') IN ('', 'rustdesk') OR device_type LIKE 'neodesk%')
    AND NOT EXISTS (SELECT 1 FROM server_config WHERE key = 'device_public_key_' || peers.id);
  ```

  On PostgreSQL write `soft_deleted = FALSE`. Apps that only connect to others are in the list too and need nothing.

## Update from 4.2.0 or older

These versions can't find updates by themselves, because NeoDesk moved on GitHub from `neodeskapp` to `neo-stk`. Update once like this; after that, updates work as usual again, also from the console.

- **Linux:**

  ```bash
  sudo UPDATE_GITHUB_OWNER=neo-stk neodesk-setup --update
  ```

- **Windows**, in PowerShell as Administrator:

  ```powershell
  $env:UPDATE_GITHUB_OWNER = 'neo-stk'
  powershell -NoProfile -ExecutionPolicy Bypass -File C:\NeoDesk\neodesk.ps1 -Update
  ```

- **Docker**, installed with the script. For the development build, write `dev` instead of `latest`:

  ```bash
  sudo curl -fsSL https://neode.sk/neodesk-docker.sh -o /opt/neodesk/docker/neodesk-docker.sh &&
  sudo bash /opt/neodesk/docker/neodesk-docker.sh update --tag latest
  ```

- **Your own compose file, Kubernetes or Unraid:** change `ghcr.io/neodeskapp/` to `ghcr.io/neo-stk/` in the image name, then update as usual. A pinned version needs the new tag too.
- **VM image:** download `neodesk-appliance-{{VERSION}}-linux-amd64.tar` from the [newest release](https://github.com/neo-stk/neodesk/releases/latest). Then choose **Upload an update file…** in the console under **Settings**, **Backups & updates**, **Updates**.

3.6.0-rc.4 and older need [another step](#update-a-360-rc4-install).

## Releases so far

The first stable release of NeoDesk is 3.6.0, from 29 November 2026. The release candidates before it, 3.6.0-rc.1 to 3.6.0-rc.7, were pre-releases. 4.0.0 is the first stable release of NeoDesk 4; its release candidates 4.0.0-rc.1 to 4.0.0-rc.3 were pre-releases too. The newest release is {{VERSION}}. The Stable channel installs the newest stable release, and so does the `latest` image in Docker.

## Update from 3.6.0 or 3.7.0-rc.1

4.0 changes interfaces that scripts and apps rely on. Update as below, then
check these points; the release notes of
[4.0.0](https://github.com/neo-stk/neodesk/releases/tag/v4.0.0) and of its
candidates [4.0.0-rc.1](https://github.com/neo-stk/neodesk/releases/tag/v4.0.0-rc.1),
[4.0.0-rc.2](https://github.com/neo-stk/neodesk/releases/tag/v4.0.0-rc.2)
and [4.0.0-rc.3](https://github.com/neo-stk/neodesk/releases/tag/v4.0.0-rc.3)
have the full list. NeoDesk Desktop 1.6.0, NeoDesk Companion 1.0.0 and
NeoDesk Headless 1.6.0 go with 4.0.0.

- **Update the apps.** Chat, network traffic, file sizes and downloads,
  connection modes and script time limits need NeoDesk Desktop 1.6.0-rc.2 or
  NeoDesk Companion 0.0.15. Older apps keep connecting for remote sessions;
  see [Apps and server versions](#apps-and-server-versions) for what they
  lose. A Companion 0.0.14 or older needs one install by hand to get
  [updates from the server](/docs/console/companion#updates).
- **Check the time zone.** `BILLING_TIMEZONE` is no longer read. The update
  carries it, or the billing zone saved under **Settings**, **Server**, **Time**, over to
  `SERVER_TIMEZONE` once; without either the server uses UTC. See
  [Time settings](/docs/console/settings/time).
- **Billing keeps money in minor units.** Stored amounts are converted. API
  fields such as `overage_rate` are now `overage_rate_minor`, and the
  currency list and its commands are gone. See [Billing](/docs/console/billing).
- **Times in the API are RFC 3339** in UTC with milliseconds, and an unset
  time is `null`. Fields that were Unix numbers have new names that end in
  `_at`. Update scripts that read them; see
  [The HTTP API](/docs/development/api).
- **Numbers in the API name their unit**, such as `uptime_seconds`,
  `memory_bytes` or `max_bandwidth_bps` in bits per second, and some changed
  their unit with the name. A request that still sends an old name is refused
  with 400; see [Formats in the API](/docs/development/api#formats-in-the-api).
- **CSV exports have one shape**: UTF-8 with a byte order mark, comma
  separated, RFC 3339 times, and new file names such as
  `billing-reports-2026-12-02.csv`.
- **Log lines** start with a UTC time with milliseconds, in text mode too.
- **A Kubernetes cluster** needs one full restart for this update instead of a
  rolling one; see [Kubernetes](/docs/getting-started/kubernetes#updating-from-400-rc1-or-older).
- **Branded Companions** come from embedded builds only; the generator's
  download mode is gone.
- **The network tools** reach private addresses only for accounts with
  **Change server settings**; see [Network tools](/docs/console/network-tools).
- **`neodesk mcp`** offers no tools that delete, run or change permissions to
  a client that can't ask you, unless you give `--allow-agent-confirm`; see
  [MCP](/docs/command-line/mcp).
- **Off-site backups** need restic 0.18 or newer; see
  [Off-site recovery](/docs/operations/backup/offsite-recovery).

## Apps and server versions

Server 4.0 and the apps released with it name the units in the fields of the
device protocol, such as `received_bps`, `size_bytes` and
`timeout_seconds`, and send times as RFC 3339 text instead of Unix numbers. Neither side reads the old
names, so an app and a server from different sides of this change lose some
details. Remote sessions work in every combination.

| App | Server 3.6.0 or 3.7.0-rc.1 | Server 4.0.0-rc.1 or newer |
|-----|----------------------------|----------------------------|
| NeoDesk Desktop 1.6.0-rc.1 or older, NeoDesk Companion 0.0.14 or older | Everything | Remote sessions, with the gaps below |
| NeoDesk Desktop 1.6.0-rc.2 or newer, NeoDesk Companion 0.0.15 or newer | Remote sessions, with the gaps below | Everything |

An older app on a 4.0 server:

- The device panel shows no network traffic: no **Network** row and no
  network chart.
- **Files** in the device panel lists every file as 0 B, and a download stops
  after the first 65 kB of the file.
- A change of the **Connection mode** is refused by the app and shows as
  **Rejected**.
- Scripts in fleet runs get the app's default time limit of 5 minutes
  instead of the one you set.
- Chat doesn't open: the server refuses the app's chat protocol version 2.
  See [Chat](/docs/console/chat).
- The Companion shows the size of ticket files as 0 B.

USB and drive rules need NeoDesk Desktop 1.6.0-rc.2 or NeoDesk Companion
0.0.15 in any case; older apps don't follow them.

A newer app on a 3.6.0 or 3.7.0-rc.1 server:

- The device panel shows no network traffic.
- **Processes** shows every process with 0 % CPU and no memory.
- **Files** lists every file as 0 B, and a download stops after the first
  65 kB.
- A change of the **Connection mode** is refused by the app.
- Scripts in fleet runs get the app's default time limit of 5 minutes.
- Chat doesn't open: the app asks for chat protocol version 3, which these
  servers don't have.
- The Companion shows the size of ticket files as 0 B.

These servers have no USB and drive rules for apps, so nothing is lost there.
Update the server and the apps together, server first.

## Update a 3.6.0-rc.4 install

An install of 3.6.0-rc.4 or older needs one step by hand. Its update command fetches the installer from the repository's main branch, where it no longer is. On Linux and Windows it still updates the server, but keeps the old installer. On Docker it stops with a download error before it changes anything. Run the new installer once as below. After that, the update commands further down work again. The console's **Updates** page replaces only the server binary, so the step is needed once in any case.

On Linux:

```bash
curl -fsSL https://neode.sk/neodesk.sh | sudo bash -s -- --update
```

It updates the server, saves the installer as `neodesk-setup`, puts the command line `neodesk` in `/usr/local/bin` and moves the backups from `/opt/rustdesk-backups` to `/opt/neodesk-backups`.

On Docker:

```bash
curl -fsSL https://neode.sk/install.sh | sudo bash
```

An install pinned to a version stays on it with this command, for example one installed with `--version 3.6.0-rc.4`; the summary at the end then says "pinned". To move it to the newest release and let it follow new releases again:

```bash
curl -fsSL https://neode.sk/install.sh | sudo bash -s -- --version latest
```

On Windows, open PowerShell as Administrator, download the installer and run its update:

```powershell
Invoke-WebRequest https://neode.sk/neodesk.ps1 -OutFile $env:TEMP\neodesk.ps1 -UseBasicParsing
powershell -NoProfile -ExecutionPolicy Bypass -File $env:TEMP\neodesk.ps1 -Update
```

`-ExecutionPolicy Bypass` lets the script run where the execution policy blocks scripts, as it does on Windows 10 and 11 by default.

It saves itself as `C:\NeoDesk\neodesk.ps1` and puts `neodesk` on the machine's `Path`.

## The console's port after the update

The console's default port is 3375 since 3.6.0-rc.5; it was 5000. HTTPS stays on 5443.

- Linux and Windows installs keep their port. The installers wrote the port into every install's env file, and an install whose settings name a port keeps it.
- Docker installs with the default compose file move to 3375 at their next update with the script, which ends with "The console now answers on port 3375; it was 5000". To keep 5000, add this line to `/opt/neodesk/docker/.env` before the update, or after it and update again:

  ```ini
  NEODESK_CONSOLE_PORT=5000
  ```

- A reverse proxy of your own in front of a Docker install has to forward to 3375 after the update, unless you keep 5000. With `--domain` (Traefik) nothing changes for you: the console stays on 443.

## Before you update

Make a backup, see [Backup and restore](/docs/operations/backup), and note the version you run now (see [Check the version](#check-the-version)), so that you can go back to it.

## Release channels

| Channel | What it installs |
|---------|------------------|
| Stable | The newest stable release. |
| Development | The development build: the pre-release tagged `dev`, built again from `main` when the server or the web app changes there. Things can break. |

Stable is the default. A Linux or Windows install keeps its channel as `UPDATE_GITHUB_BRANCH` in the env file: `main` for Stable, `dev` for Development. The values name the channel, not a git branch. Change it with `--channel` (`-Channel` on Windows), with **Update**, then **Switch update channel** in the installer's menu, or with **Update channel** on the console's **Updates** page.

When the repository has no release at all, a new Linux or Windows install without a channel given takes the development build and stays on that channel. Switch to Stable once a release is out, for example on Linux:

```bash
sudo neodesk-setup --update --channel stable
```

In Docker the image tag is the channel: `latest` is the newest stable release, as for Stable above, `dev` the development build, and a release's version number pins that release.

## Docker

In the folder with `docker-compose.yml` (`/opt/neodesk/docker` for an install made with the script):

```bash
sudo bash neodesk-docker.sh update
```

Without the script, for a compose file of your own:

```bash
docker compose pull &&
docker compose up -d
```

Compose replaces the container with one from the new image, and the database, the keys and the console's files stay in their volumes. The server updates its database tables at start. Follow the start and check that the container becomes healthy:

```bash
docker compose logs -f neodesk
docker compose ps
```

The script takes the image of a release by the digest in the release's signed list. `docker compose pull` takes it by its tag, without that check. The script then stops the container, saves the data volumes in a `.tar.gz` and starts the new image. The imported NeoDesk Companion releases stay out of that archive, and going back keeps the ones on the server. The copies of `.env` and the Compose files sit next to the archive in `backups` in the install folder. Keep [all files with the same timestamp](/docs/operations/backup#a-docker-cold-backup) together. If the new container is not healthy within three minutes, the script puts the old settings back and goes back to the previous image. If the previous image also fails, the script tries to restore the backup. Without a complete PostgreSQL dump it skips restoring both files and database. Restore an external database and its matching files yourself. When the image and the settings have not changed, it changes nothing. Settings changes, such as `--domain` or `--no-traefik`, can recreate containers without a backup.

The script also replaces `docker-compose.yml` with the one of the release the image tag names, and itself with that release's `neodesk-docker.sh`, both checked against the release's signed `SHA256SUMS`. On a machine without OpenSSL 3 the installed image checks the signature. A compose file you changed by hand stays, and the new one is saved next to it as `docker-compose.yml.new`. Keep your own changes in `docker-compose.override.yml` in the same folder, which Docker Compose reads as well.

Up to 4.3.7 the script also said this about an unchanged `docker-compose.yml` once you had gone back to an older version, and kept the old file from then on. If you see the message without having changed the file, put the new one in its place once and run the update again. Later updates replace it by themselves.

```bash
cd /opt/neodesk/docker
sudo mv docker-compose.yml.new docker-compose.yml
sudo bash neodesk-docker.sh update
```

Since 3.6.0-rc.5 the data volume is mounted at `/opt/neodesk/data` in the container instead of `/opt/rustdesk`. The script's update changes `/opt/rustdesk` to `/opt/neodesk/data` in `.env`, in a compose file you changed and in `docker-compose.override.yml`, and the old files stay in its backup. A compose file of your own that still mounts the volume at `/opt/rustdesk` keeps working, and the container's log says to change it to `/opt/neodesk/data`.

`NEODESK_IMAGE_TAG` in `.env` decides which image you get, `latest` unless you set one. With a version pinned there, `docker compose pull` gets nothing newer: change the tag first, or give the script `--tag latest`.

### Browser updates on systemd hosts

Docker Compose installs set up with `install.sh` or `neodesk-docker.sh` on a systemd Linux host support one-click updates and **Go back** directly from the web console's **Updates** page. The container mounts a host updater folder (`${NEODESK_UPDATER_DIR:-./updater}:/app/data/host-updater`) and does not mount `/var/run/docker.sock`. When you trigger an update or **Go back** in the browser, the container writes the request to that folder, and the host systemd path unit `neodesk-docker-update.path` starts `neodesk-docker-update.service` on the host to back up the data, pull the image, recreate the container and roll back automatically if the new container does not become healthy. The update also brings the release's `neodesk-docker.sh` along. On the command line of a script-installed host, `sudo bash neodesk-docker.sh rollback --yes` runs the same rollback.

Custom Compose setups, Synology NAS installs and Kubernetes clusters do not use the host systemd updater and keep updating with host commands (`docker compose pull` and `docker compose up -d`, or Helm and manifests on Kubernetes).

### Built from the repository

An image built with `install/docker-compose.single.yml` is not pulled. Pull the repository and build again in the folder you cloned:

```bash
git pull &&
git submodule update --init web-ui/kit &&
NEODESK_COMMIT_SHA=$(git rev-parse HEAD) docker compose -f install/docker-compose.single.yml up -d --build
```

## Linux

```bash
sudo neodesk-setup --update
```

`neodesk-setup` is the installer, which the install left as a command. `sudo neodesk --update` reaches it too. `--update` runs without questions. In the menu (`sudo neodesk-setup`), the same is **Update**, then **Update now**.

When the release it installs has a newer installer than the installed `neodesk-setup`, the update goes on in that installer first, so the new release's checks apply: `neodesk-setup` fetches the release's `neodesk.sh`, checks it against the release's signed `SHA256SUMS` and runs it with the same options, before it stops or changes anything. The release is the one of a `--binary` file, else the newest of the install's channel. If the file or its signature doesn't match, the update stops and nothing changes. The update:

1. makes the installer's backup in `/opt/neodesk-backups/neodesk_backup_<time>.tar.gz` and keeps the newest five, see [Backup and restore](/docs/operations/backup#cold-backup-of-a-linux-install). When the release is installed already, it makes no backup, changes nothing and leaves the service running,
2. gets the new binary and keeps the old one as `neodesk-server.prev`, or as `neodesk-server.replaced` when it wasn't the file of its release,
3. adds settings that are new in this version to the env file, keeping the values you have,
4. writes the systemd unit again, restarts the service and checks that the API, the console, the ID server and the relay answer,
5. puts the old binary back if the new one does not come up,
6. replaces `neodesk-setup` with the installer of the release it installed, checked against the release's signed `SHA256SUMS`, and the command line `neodesk` with a copy of the new binary.

Before the backup, the update checks the free space. With everything on one disk it wants about 600 MB. Once the database and the uploaded files take more than about 35 MB, it wants about 520 MB plus three times their size: 820 MB for 100 MB, 3.5 GB for 1 GB. If there is less, it says how much is missing and changes nothing. Most databases need much less, because the backup is packed. This leaves the backup out of the count; the 600 MB have to be free all the same, and a backup that doesn't fit still stops the update:

```bash
sudo SKIP_ROOM_CHECK=1 neodesk-setup --update
```

If an older installer filled the disk and left the server down, delete its half-written copy and start the server again:

```bash
sudo rm /opt/neodesk/neodesk-server.prev
sudo systemctl restart neodesk-server
```

Without options, the new binary is the newest release of the install's channel, checked by its SHA-256 and the release signature before it replaces the old one. These options change where it comes from:

- `--channel dev` or `--channel stable` switches the channel first.
- `--from-source` builds it from a checkout. That needs Go, and Node.js unless `web-ui/build` exists. In the checkout:

  ```bash
  git pull
  sudo ./install/neodesk.sh --update --from-source
  ```

- `--binary <file>` installs a binary you have. It is looked up by its SHA-256 in the releases' signed `SHA256SUMS` before it runs, see the [table on the Linux page](/docs/getting-started/linux#where-the-server-comes-from); `--release <version>` names its release. A binary you built yourself with a release's version needs `--skip-verify`.

  Coming from 3.6.0, 3.7.0-rc.1, 4.0.0-rc.1 or 4.0.0-rc.2, the `neodesk-setup` your install has is that version's script: up to 4.0.0-rc.1 it doesn't check a `--binary` file at all, and 4.0.0-rc.2's runs the file to read its version before it checks it. For that update, check the file yourself first, see [Check a download yourself](/docs/getting-started/linux#check-a-download), or run the new release's `neodesk.sh`, checked the same way, in place of `neodesk-setup`:

  ```bash
  sudo bash neodesk.sh --update --binary ./neodesk-server-linux-amd64
  ```

## Windows

In PowerShell as Administrator:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\NeoDesk\neodesk.ps1 -Update
```

It works like the Linux update: a backup to `C:\NeoDesk-Backups`, the new binary with the old one kept as `.prev`, the env file merged, the Windows service `NeoDeskServer` written again and restarted, the old binary back if the new one fails, and the copy of the script replaced with the `neodesk.ps1` of the release it installed. Before it runs or reads anything there, it makes sure that the server's folders belong to Administrators, see [Files and the service](/docs/getting-started/windows#files-and-the-service). As on Linux, an update hands over to the release's `neodesk.ps1` first when it is newer, once the installed server has checked it against the release's signed `SHA256SUMS`. `-Channel`, `-FromSource` and `-Binary <path>` work as on Linux. Coming from 3.6.0, 3.7.0-rc.1, 4.0.0-rc.1 or 4.0.0-rc.2, check a `-Binary` file yourself first, see [Check a download yourself](/docs/getting-started/windows#check-a-download), or run the new release's `neodesk.ps1` with `-Update -Binary <path>` in place of `C:\NeoDesk\neodesk.ps1`, for the same reason as on Linux.

The update checks the free space first here too. With everything on one drive it wants about 800 MB plus twice the size of the database and the uploaded files; when these take more than about 140 MB, about 530 MB plus four times their size. It doesn't count a PostgreSQL database. If there is less, it changes nothing. To leave the backup out of the count:

```powershell
$env:SKIP_ROOM_CHECK = '1'; powershell -NoProfile -ExecutionPolicy Bypass -File "C:\NeoDesk\neodesk.ps1" -Update
```

An install made by an older script ran the server through NSSM or as a scheduled task. This update makes it the Windows service `NeoDeskServer`, keeping its settings, and removes the task. The console's **Updates** page replaces only the binary, so such an install stays as it was until the script's update has run once.

## VM image

Open **Settings**, **Backups & updates**, **Updates** in the web console to update the VM image in one click. The update applies NeoDesk and its appliance scripts and configuration from the signed update bundle (`neodesk-appliance-{{VERSION}}-linux-amd64.tar`), without needing shell access to the host. Debian OS security packages are handled separately under **System updates** (`unattended-upgrades`).

- **Checks and automatic backup.** Before changing anything, the VM checks that enough free disk space is available, verifies the bundle's signature and checksums and creates an automatic backup.
- **When the backup can't read everything.** If a table of the database is damaged, the update stops before it changes anything, and the page names the table. **Update once without a complete backup** then lets one update go on without it. If that update fails, the old version comes back with the database as it was. If you have to restore the backup after that, the table's content is lost, so take a snapshot of the VM first if you can. The switch counts for one update, asks for your password like every update, and leaves an entry in the audit log. If the backup lacks anything else by then, the update stops again. To repair the table, see [A database table is damaged](/docs/operations/troubleshooting#a-database-table-is-damaged).
- **Automatic rollback and Go back.** If the updated server does not become healthy after restarting, the VM automatically rolls back to the previous version. To revert a completed update manually, a super admin clicks **Go back** on the **Updates** page.
- **Offline update bundles.** On networks without direct access to GitHub, upload the signed offline update bundle (`neodesk-appliance-{{VERSION}}-linux-amd64.tar`) on the same page. The VM checks the bundle's signature before installing it.
- **System updates.** On the **Updates** page, open **System updates**. Under **Update window**, set the nightly start hour (`0` to `23`) and duration (`1` to `8` hours). You can allow automatic restarts during this window or choose **Restart now**.

See [VM image](/docs/getting-started/vm-image) for first-time import and VM operations.

## The Updates page in the console

**Settings**, **Backups & updates**, **Updates** checks GitHub for a newer release and can install it.

![The Updates page with Check for updates, the update channel and the installed version](shot:updates)

What it does:

- **Check for updates** looks up the newest release of the update channel in neo-stk/neodesk, or in the repository that `UPDATE_GITHUB_OWNER` and `UPDATE_GITHUB_REPO` name. The side column shows the channel and the repository it asks.
- **Install**, on a Linux or Windows install, downloads that release's binary for this machine into the data folder and checks its size, its SHA-256 and the release signature. It runs the binary to compare its version and commit with the release. With **Create backup before updating** ticked, it saves the running binary and a full backup of the data. Then it puts the new binary in place, keeps the old one as `neodesk-server.prev`, and the service starts the new one. If the new binary does not get ready within three starts, the fourth start puts the old one back and the page shows the failed update.
- **One-click updates and Go back on the VM image and systemd Docker hosts.** On the VM image, the page updates NeoDesk and its appliance scripts and configuration from the signed update bundle (`neodesk-appliance-{{VERSION}}-linux-amd64.tar`), runs disk-space checks and automatic backups, supports uploading the same `.tar` bundle offline, and lets you set the **Update window** under **System updates**. On Docker Compose installs created with `install.sh` or `neodesk-docker.sh` on a systemd Linux host, it hands update and **Go back** requests through `${NEODESK_UPDATER_DIR:-./updater}:/app/data/host-updater` to the host systemd units `neodesk-docker-update.path` and `neodesk-docker-update.service`, with no `/var/run/docker.sock` inside the container.
- **The free space is checked first.** The new program and a copy of the running one always have to fit, with at least 512 MB free. With **Create backup before updating** ticked, the page also counts twice the size of the database and the uploaded files. When that may not fit, it says how much the backup needs and how much is free, and **Install** waits until you tick **Try it anyway**. Most databases need much less, because the backup is packed. A backup that doesn't fit stops the update. In the API, `skip_room_check` is the same choice.
- **Update channel** picks **Stable** or **Development**. The choice is saved as `UPDATE_GITHUB_BRANCH` in the env file.
- **Before updates**, under **Settings**, **Backups & updates**, **Backups**, lists the backups each install made, with **Restore these files** for a super admin to put that binary back (see [Backups before updates](/docs/operations/backup#backups-before-updates)). **Keep update backups** on the same page sets how many it keeps.

The updater reads these environment variables:

- `UPDATE_MIN_FREE_MB` sets the least free space it requires in decimal MB; an update that needs more asks for more. The default is 512, also for zero. The minimum is 64.
- `UPDATE_GITHUB_CACHE_MS` sets how long it caches GitHub results in milliseconds. Zero uses the default of 120000. A negative value turns caching off.
- In Docker, `NEODESK_UPDATE_MODE` selects `image` or `source`. Otherwise the updater detects the install type.

Release signatures: the release key is built into the server. A release without a valid signature is refused. `UPDATE_MANIFEST_PUBLIC_KEY` adds keys, for example for a fork's own releases.

What it cannot do:

- Update a custom Docker Compose, Synology NAS or Kubernetes install. Without the host systemd updater (`neodesk-docker-update.path`), it turns **Install** off and shows `docker compose pull` and `docker compose up -d` with the image name, for example `ghcr.io/neo-stk/neodesk:latest`; run them on the host as shown above. An image built from the repository shows the same commands, but they don't update it: build again instead.
- Offer an update for a binary built without its commit. The check then says that the commit is unknown.
- Install a release older than the running version.
- Rewrite the service or the installer scripts on a Linux or Windows install, or change the rights of the folders on Windows. Only the binary is replaced. At its first start the new binary adds the settings that are new in this release to the env file, as the installer's update does. When a release's notes say that the service changed, run the installer's update as well.
- Update the command line on a Linux install. `/usr/local/bin/neodesk` is a copy of the binary that only root may replace, so it stays at the older version. The page then shows **Update the command line too** with the command for it, and `neodesk` says on its error output that it is older than the server.

## Check the version

- In the console: **Settings**, **Backups & updates**, **Updates** shows **Installed version**, and **Settings**, **Server**, **General** shows **Server version** under **Server information**.
- The binary prints it. In Docker:

  ```bash
  docker compose exec neodesk neodesk-server -version
  ```

  On Linux:

  ```bash
  sudo -u neodesk /opt/neodesk/neodesk-server -version
  ```

  On Windows:

  ```powershell
  C:\NeoDesk\neodesk-server.exe -version
  ```

  The output looks like this:

  ```text
  neodesk-server {{VERSION}} (built <date>, commit <commit>)
  ```

  A binary built with `--from-source` shows `built unknown`, and one built without its commit leaves the commit out.

- The API's health check answers with it:

  ```bash
  curl http://localhost:21121/api/health
  ```

- With the Docker script, `sudo bash neodesk-docker.sh status` shows it.

## Roll back

On Linux and Windows the update keeps the previous binary as `neodesk-server.prev` (`neodesk-server.exe.prev` on Windows). The `rollback` command puts it back and keeps the replaced one as `.prev`, so a second rollback undoes the first. Check that the `.prev` file exists and restart the service afterwards:

```bash
sudo -u neodesk /opt/neodesk/neodesk-server rollback &&
sudo systemctl restart neodesk-server &&
sudo systemctl status neodesk-server --no-pager
```

You should see `active (running)`. If `rollback` fails (for example when `.prev` is missing), the running service is not restarted.

On Windows, in PowerShell as Administrator:

```powershell
if (-not (Test-Path 'C:\NeoDesk\neodesk-server.exe.prev')) { throw 'Previous binary not found' }
Stop-Service NeoDeskServer
& 'C:\NeoDesk\neodesk-server.exe' rollback
if ($LASTEXITCODE -ne 0) { Start-Service NeoDeskServer; throw 'Rollback failed; started existing version again' }
Start-Service NeoDeskServer
Get-Service NeoDeskServer
```

You should see `Running`. If `rollback` fails, the script starts the existing version again.

In Docker, script installs on systemd Linux hosts offer **Go back** directly on the console's **Updates** page, or you can roll back on the host with the command below (omit `--yes` to confirm first).

Going back in the console takes a super admin.

**Both also put the data back to the time before the update.** What changed since then is lost, such as new accounts, devices, settings and recordings. With `--postgres` this includes the database. When the update left no whole backup of it, or with a PostgreSQL server of your own, only the version goes back: the database and the files stay as they are, and the script says so.

```bash
sudo bash /opt/neodesk/docker/neodesk-docker.sh rollback --yes
```

On custom Compose installs, pin the version you ran before in `.env`, in place of `<previous-version>`, and recreate the container:

```ini
NEODESK_IMAGE_TAG=<previous-version>
```

```bash
docker compose up -d
```

On the VM image, failed updates roll back automatically; to revert a completed update manually, a super admin clicks **Go back** under **Settings**, **Backups & updates**, **Updates**.

For an image built from the repository, check out the commit you ran before and build again, and check out your branch again before the next update.

A newer version may have changed the database tables, and an older binary may not work with them. If the old version misbehaves after a rollback, restore the backup you made before the update.

**The audit log's check after going back.** Since 4.3.2, an audit entry about one device holds that device, and its hash covers it. 4.3.1 and older don't know this form. If you go back to one of them with the data as it is, **Check the audit log** reports the first such entry as changed after it was sealed. Nothing was changed, and the same check passes again on the newer version.
