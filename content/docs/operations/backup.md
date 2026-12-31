---
title: Backup and restore
description: What to back up for each install type, what the console's Backups page covers, cold backups of the Docker volumes, restoring, and why the key file matters.
order: 6
related: /docs/operations/updating, /docs/operations/postgresql
icon: backup
---

A NeoDesk install keeps its state in a database and in a few files next to it. This page lists them for each install type, explains what the console's **Backups** page saves, and shows how to make and restore a full copy. For a daily encrypted copy on storage away from the server, recordings included, see [Off-site recovery](/docs/operations/backup/offsite-recovery).

## Why the key file matters

The server's identity is its Ed25519 key pair, `id_ed25519` and `id_ed25519.pub`. The public half is the **Key** every RustDesk client has in its network settings, and clients check it on each connection. When the server starts and finds no key file, it makes a new pair without asking. After that, every client needs the new key before it connects again.

So back up the key files with the database, and restore both together. A database without its keys gives you your devices and accounts back, but not your clients.

`.device_vault_key`, in the same folder as the key pair, holds the key of the details saved for [saved sign-in](/docs/console/saved-sign-in) and of the device passwords that organisations store in their address book. The server makes it at its first start. Neither the console's full backup nor the Linux and Windows installers' backups hold it, so a backup alone can't open those passwords. The Docker script's backup does hold it, since it copies the whole data volume. When you move the server, copy the file with the data. A server without it makes a new key, and the saved sign-in details and the address book's device passwords have to be saved again. Keep the file as safe as the key pair: the file and a copy of the database together open the passwords.

Several servers of one installation need the same `.device_vault_key`. When they have different ones, the dashboard says so under **Needs attention**. A password opens only with the file it was saved with, so don't replace a file before you have a copy of it. To put one file on all servers:

1. Copy each server's `.device_vault_key` to a safe place, with the server's name.
2. Find the file to keep. Run one server at a time, stop the others, and open **Saved sign-in** of a computer that has one. With the right file the sheet shows the account name. For a password set from the console, **Show password** shows it only with the right file.
3. Stop all servers, put that file on each of them, and start them again.
4. Passwords that were saved with another file have to be saved again. Before you do, you can still look up the device passwords by starting one server with the copy of that file.

Keep the copies until every password works.

`.integrations_key`, in the same folder, holds the key of the integrations' secrets: webhook signing secrets and the tokens and passwords of the other integrations. The backups treat it like `.device_vault_key`: the console's full backup and the Linux and Windows installers' backups leave it out, the Docker script's backup holds it with the data volume. A server without it makes a new key, and every integration's secrets have to be entered again. Copy it along when you move the server, and keep it as safe as the key pair.

`mesh_agent_server.pem` works the same way for mesh agents. Their `.msh` files name the server by an ID made from this file's key. When the file is missing at start, the server makes a new one and the ID changes, so agents set up with the old `.msh` file no longer accept the server and have to be installed again with a new one.

## What to back up

Docker stores the server and console data in named volumes:

| Volume | Path in the container | What is in it |
|---|---|---|
| `neodesk-data` | `/opt/neodesk/data` | The SQLite database `db_v2.sqlite3`, the key pair, the API key `.api_key`, `mesh_agent_server.pem`, the key of the stored RDP and VNC passwords `.remote_target_vault_key`, the key of saved sign-in and the address book's device passwords `.device_vault_key`, the key of the integrations' secrets `.integrations_key`, and the first admin password `.admin_credentials` until the admin changes it |
| `neodesk-console-data` | `/app/data` | The session secret, uploaded pictures and fonts, the public client endpoints, chat files and ticket attachments, the console's own backups |
| `neodesk-postgres-data` | `/var/lib/postgresql/data` | The database, when you run PostgreSQL |

The volume `neodesk-cli` holds the command line's sign-in, an admin's API token. Leave it out of backups: `neodesk-docker.sh backup` and the console's backups do. After a restore, [sign in](/docs/command-line/neodesk#sign-in) again.

Up to 3.6.0-rc.4 the data volume was mounted at `/opt/rustdesk`. The update to 3.6.0-rc.5 moves the mount; the data stays in the same volume.

Also keep the `.env` file next to the compose file, and `docker-compose.override.yml` if you made one. The compose file names the volumes itself, so the names don't depend on the folder; `docker volume ls` lists them. Only `docker-compose.single.yml`, which builds the image from the repository, puts the name of its folder, `install`, in front, so its data volume is `install_neodesk-data`; see [Install with Docker](/docs/getting-started/docker#build-the-image-from-the-repository).

A Linux install, with the installer's default folders:

| Path | What is in it |
|---|---|
| `/opt/neodesk` | The binary, the SQLite database, the key pair, `.device_vault_key`, `.integrations_key`, the API key, `ssl/` with the certificates, `mesh_agent_server.pem` |
| `/opt/NeoDeskConsole` | The env file `.env` and the console's `data/` folder |
| `/etc/systemd/system/neodesk-server.service` | The service with its arguments |

A Windows install uses `C:\NeoDesk` and `C:\NeoDeskConsole` the same way. On Linux and Windows the env file holds the key of the stored RDP and VNC passwords, `REMOTE_TARGET_VAULT_KEY`. With PostgreSQL, back up the database as described in [PostgreSQL](/docs/operations/postgresql#back-up-the-database), and the folders as well.

## The Backups page in the console {#the-backup-page-in-the-console}

**Settings**, **Backups & updates**, **Backups** makes backups while the server runs. The links at the top of the page jump to its parts: **Make a backup**, **Scheduled backups**, **Before updates**, **Restore from a backup** and **What a backup holds now**.

![The Backups page with Make a backup, Scheduled backups and Before updates](shot:backups)

A full backup holds every secret of the server, so only Super admin and Administrator accounts may download, restore or schedule one, or test its folder. Other accounts with **Change server settings**, such as Server admin, see the update backups (without restoring them) and what a backup holds; the page tells them that only a super admin can download, schedule or restore full backups, and the server refuses the requests with "Only a super admin can download, restore or send a full backup: it holds every secret of the server".

**Download backup**, under **Make a backup**, saves one `.tar.gz` file on your computer with:

- a dump of the application tables except `server_private`, on SQLite and PostgreSQL,
- on SQLite, a consistent copy of the database file with the rows of `server_private` removed,
- the key pair, the API key, `mesh_agent_server.pem`, and the relay nodes' control certificate `node_control.crt` with `node_control.key`,
- the console's session secret, uploaded pictures, installed fonts, chat files and ticket attachments,
- the public client endpoints saved in the console,
- the console's TLS certificate, its key and its CA file, when `SSL_CERT_PATH` and the others name them,
- the console's `.env`, when its folder has one (a Docker install has none),
- a summary of devices, the blocklist and recent audit events.

It does not hold the compose files, the systemd unit, `.device_vault_key` or `.integrations_key`, and in Docker not `.remote_target_vault_key`: keep a copy of those files, or the saved sign-in details, the address book's device passwords, the integrations' secrets and the stored RDP and VNC passwords can't be read after a restore onto a new server or volume. The archive contains secrets: the keys, password hashes and two-factor secrets. Store it like a password.

**Make a backup now** writes the same archive on the server instead, in the folder of the scheduled backups, and deletes the oldest beyond **Keep scheduled backups**.

If a table or file can't be read while a backup runs, **Download backup** and a backup before an update stop and name what could not be read (**Download backup** points to **Make a backup now** to save the rest on the server; on **Updates**, you can turn off **Create backup before updating** to update without one). **Make a backup now** and scheduled backups still save the rest on the server with `-incomplete.tar.gz` at the end of the file name and list what is missing. Retention keeps the newest **Keep scheduled backups** complete backups plus the newest incomplete one: an incomplete or damaged archive never causes a complete backup to be deleted.

**What a backup holds now**, at the end of the page, lists what a backup of this server would hold and what it leaves out, with the reason for each part left out (for example "Docker installs take their settings from the container, there is no environment file to save"), and counts of users, settings, folders, groups, access policies and uploaded images.

### Scheduled backups

Tick **Make backups on a schedule** under **Scheduled backups** and click **Save changes** in the bar at the bottom. The server then makes the same archive on its own:

- **How often**: every hour, every 6, 12 or 24 hours, or every week. Daily and weekly backups can run at a **Time of day** in the server's time zone; with **No set time**, and for the other choices, the first backup runs within a few minutes and the next one counts from the last one.
- **Keep scheduled backups**: from 1 to 365, 7 unless you change it. After each backup the oldest beyond this number are deleted.
- **Where to save**: **The NeoDesk data folder** (`scheduled-backups` in the console's data folder) or **A folder on the server**, with its full path in **Folder on the server**. **Test the folder** checks that the server can write there.

Each archive is checked after it is written and gets its SHA-256 in a file next to it. The group shows when the last scheduled backup ran, and whether it failed or was incomplete with what could not be read. In Docker the NeoDesk data folder is inside the `neodesk-console-data` volume, so it does not protect you against losing the volume. Choose **A folder on the server** on another disk or on a network share instead. The path has to be absolute, and it can't be the root of a disk or the console's own folder.

### Backups before updates

Each install from the console's [Updates page](/docs/operations/updating#the-updates-page-in-the-console) saves the files it replaces. **Before updates** lists these update backups; a Super admin or Administrator can click **Restore these files** to put them back. **Keep update backups** saves a count from 0 to 1000. Until you save a count, `BACKUP_RETENTION_COUNT` applies. Zero or no value keeps all backups. The next update applies the limit. When there are more than that, **Delete older update backups…** at the end of the page deletes the oldest at once. These backups hold only the replaced files, not the data.

### Back up to a network share

The console writes to a folder, so mount the share on the machine first. On Linux, for an SMB share, install `cifs-utils`, create the folder and put the login in a file only root can read:

```bash
sudo apt install cifs-utils
sudo mkdir -p /mnt/neodesk-backups
sudo install -m 600 /dev/null /root/.neodesk-smb
sudoedit /root/.neodesk-smb
```

The file holds two lines, `username=...` and `password=...`. Then add this line to `/etc/fstab`, so the share is mounted at every boot and the service account `neodesk` may write to it. Put the NAS's host name or address in place of `<nas-address>`:

```fstab
//<nas-address>/backups /mnt/neodesk-backups cifs credentials=/root/.neodesk-smb,uid=neodesk,gid=neodesk,file_mode=0600,dir_mode=0700,_netdev 0 0
```

Mount it:

```bash
sudo mount /mnt/neodesk-backups
```

In the console, choose **A folder on the server** under **Where to save**, and enter `/mnt/neodesk-backups` as the **Folder on the server**.

In Docker the path is inside the container. Mount the share on the host the same way, with `uid=10001,gid=10001` (or your `PUID` and `PGID`) in place of `neodesk`, and give the container the folder in `docker-compose.override.yml` next to `docker-compose.yml`. Docker Compose reads that file together with the compose file, and the install script leaves it alone when it updates `docker-compose.yml`:

```yaml
services:
  neodesk:
    volumes:
      - /mnt/neodesk-backups:/backups
```

Recreate the container in that folder:

```bash
docker compose up -d
```

Then enter `/backups` as the **Folder on the server**.

On Windows, a UNC path such as `\\<nas-address>\backups` works as well, when the account the service runs as may write there.

## Check a backup from 4.3.4 or older

Full backups of the versions 3.6.0 to 4.3.4 can lack tables, accounts and devices among them, and still say that they are complete. It happened when PostgreSQL restarted or couldn't be reached while the backup ran, and in every backup when one table couldn't be read. From 4.3.5 on, such a backup never reports success: download and update backups stop and name what failed, and from 4.3.7 scheduled backups save the rest as `-incomplete.tar.gz` while keeping complete backups. Make a new one after the update, and check the older ones you want to keep. In place of `FILE`, give the path of the backup:

```sh
# Linux
tar -xzOf FILE console/data.json | tr '{' '\n' | grep -oE '"(audit_log|peers|users)":\[$'
```

```sh
# Docker, all scheduled backups, in the folder with docker-compose.yml
docker compose exec -T -u neodesk neodesk sh -c 'cd /app/data/scheduled-backups && for f in *.tar.gz; do echo "$f" $(tar -xzOf $f console/data.json | tr "{" "\n" | grep -oE "\"(audit_log|peers|users)\":\[$"); done'
```

```powershell
# Windows PowerShell
tar -xzOf FILE console/data.json | Select-String '"(audit_log|peers|users)":\[\{' -AllMatches | % { $_.Matches.Value }
```

A complete backup prints `audit_log`, `peers` and `users`. Without any devices, `peers` is missing too. The command looks at three of about 200 tables.

## Cold backup of a Docker install

Stop NeoDesk before copying its files so they match the database.

### Script install

Run the script's backup:

```bash
sudo bash /opt/neodesk/docker/neodesk-docker.sh backup
```

It stops the `neodesk` container, saves both data volumes in one `.tar.gz` under `/opt/neodesk/docker/backups` (readable by root only), copies `.env`, `docker-compose.yml` and any `docker-compose.override.yml` next to it, and starts a container it stopped again. It keeps the last five backups.

- Check that the backup set includes the matching `.env`, `docker-compose.yml` and any override you used, because file copies can fail without stopping the backup. Copy all files with the same timestamp off the host together.
- For bundled PostgreSQL, check that the matching `.postgres.sql.gz` is present too.
- For an external database, stop NeoDesk yourself first (`docker compose stop neodesk`) and leave it stopped until both the script backup and your database backup finish. Then start it again and check that it runs:

  ```bash
  docker compose start neodesk &&
  docker compose ps
  ```
- If the script fails (for example on a full disk), it removes the partial archive and keeps earlier backups. Check `docker compose ps` to confirm NeoDesk is running again.

These backups don't show under **Settings**, **Backups & updates**, **Backups** in the console, and they don't tick the setup guide's **Make a backup** step. See [Install with Docker](/docs/getting-started/docker#other-commands-of-the-script).

### Manual backup

Work in the Compose folder as the account that manages this Docker install.

1. Before stopping anything, check which containers are running and which volume names they mount. Substitute your actual volume names throughout if they differ (for example `install_neodesk-data` when built from the repository):

   ```bash
   docker compose ps &&
   docker volume inspect neodesk-data neodesk-console-data >/dev/null
   ```

   You should see your running containers and no error from `docker volume inspect`. If a volume name is missing, check `docker compose config --volumes` first; passing a wrong name to `docker run -v` creates a new empty volume.

2. Create a new, empty folder for this backup so you never overwrite an earlier one:

   ```bash
   dir="backup-$(date +%Y%m%d-%H%M%S)"
   mkdir "$dir"
   ```

   You should see no output and a new folder. If `mkdir` reports that the folder already exists, pick a different name.

3. Save the Compose files and environment into that folder before stopping:

   ```bash
   cp -p docker-compose.yml "$dir/" &&
   { [ ! -f .env ] || cp -p .env "$dir/"; } &&
   { [ ! -f docker-compose.override.yml ] || cp -p docker-compose.override.yml "$dir/"; }
   ```

   You should see no errors and the copied files inside `$dir`.

4. Stop NeoDesk and archive both data volumes into `$dir`:

   ```bash
   (
     set -e
     docker compose stop
     docker run --rm -v neodesk-data:/data:ro -v "$PWD/$dir":/backup alpine:3.22 tar czf /backup/neodesk-data.tar.gz -C /data .
     docker run --rm -v neodesk-console-data:/data:ro -v "$PWD/$dir":/backup alpine:3.22 tar czf /backup/console-data.tar.gz -C /data .
   )
   ```

   You should see the containers stop and both `.tar.gz` files appear in `$dir` with no errors. If copying fails (for example on a full disk), keep your last complete backup, remove the incomplete `$dir` if needed and start NeoDesk again:

   ```bash
   docker compose start &&
   docker compose ps
   ```

5. With PostgreSQL, back up the database before starting NeoDesk. For the stopped bundled PostgreSQL volume:

   ```bash
   docker volume inspect neodesk-postgres-data >/dev/null &&
   docker run --rm -v neodesk-postgres-data:/data:ro -v "$PWD/$dir":/backup alpine:3.22 tar czf /backup/postgres-data.tar.gz -C /data .
   ```

   Alternatively, start only PostgreSQL (`docker compose up -d --wait postgres`) and run [`pg_dump`](/docs/operations/postgresql#back-up-the-database) while NeoDesk stays stopped. For an external database, back it up now while NeoDesk stays stopped.

6. Start NeoDesk again and check that it is healthy and that the new archives are readable:

   ```bash
   docker compose start &&
   docker compose ps &&
   gzip -t "$dir"/neodesk-data.tar.gz "$dir"/console-data.tar.gz
   ```

   You should see `neodesk` (and `postgres`, if used) listed as `Up` and healthy, and no error from `gzip -t`. Keep your previous backup until this check succeeds.

## Cold backup of a Linux install

1. Pick a new filename so you never overwrite an earlier backup, and check that it does not exist:

   ```bash
   file="/root/neodesk-backup-$(date +%Y%m%d-%H%M%S).tar.gz"
   sudo test ! -e "$file" && echo "$file"
   ```

   You should see the path printed. If `test` fails, pick another name.

2. Stop `neodesk-server` and archive its folders and service unit. With PostgreSQL, also [back up the database](/docs/operations/postgresql#back-up-the-database) before starting the service again:

   ```bash
   sudo systemctl stop neodesk-server &&
   sudo tar czf "$file" /opt/neodesk /opt/NeoDeskConsole /etc/systemd/system/neodesk-server.service
   ```

   You should see no errors (you can ignore `tar: Removing leading '/' from member names`). If archiving fails (for example on a full disk), remove the incomplete `$file`, keep your previous backup, and start the service again:

   ```bash
   sudo systemctl start neodesk-server
   ```

3. Start the service again and verify both the service and the new archive:

   ```bash
   sudo systemctl start neodesk-server &&
   sudo systemctl status neodesk-server --no-pager &&
   sudo gzip -t "$file"
   ```

   You should see `active (running)` and no error from `gzip -t`.

The installer's **Backup** menu item, which every update runs first, works while the server runs. It writes `/opt/neodesk-backups/neodesk_backup_<time>.tar.gz` with the same archive as **Download backup** on the console's Backups page (on SQLite and on PostgreSQL), and a copy of the key pair, the API key and `.admin_credentials`. It leaves out the systemd unit, `.device_vault_key` and `.integrations_key`. Only root can read the backups: the folder is 0700 and each archive 0600. The newest five stay and older ones are removed; `BACKUP_KEEP=<number>` in the installer's environment keeps another number, and `BACKUP_KEEP=0` keeps them all. A backup without the whole database has `-incomplete` in its name, stops the update and doesn't count for that number. An update that finds the release installed already makes no backup. Up to 3.6.0-rc.4 the backups went to `/opt/rustdesk-backups`; the first run of the new installer as root moves them to `/opt/neodesk-backups`. On Windows the same item writes a zip file to `C:\NeoDesk-Backups`, which only Administrators and SYSTEM can open.

To update on Linux when the backup fails, open the installer and choose **Repair installation**, **Repair binaries**. It puts the newest release in, and when the backup fails again, it asks whether to go on without one:

```bash
sudo neodesk-setup
```

## Restore

### From the Backups page {#from-the-backup-page}

**Restore from a backup** takes three steps. Choose a `.tar.gz` made on this page (or an older `.json` settings file) as the **Backup file**, tick what to restore and click **Review and restore…**. The server checks the archive first: if the backup is incomplete or lacks tables (for example tables added by a newer version), the dialog names those tables and keeps what this server has in them instead of clearing them. If the backup holds no accounts, restoring is refused unless you tick **Restore without accounts**, because nobody could sign in on a new server afterwards. The dialog also names what will be replaced and says that what is on the server now and not in the backup is lost. **Restore** starts it. On the command line, check an archive before restoring it, with the archive's path in place of `<backup-file>` (pass `--allow-missing-accounts` to `backups restore` if the archive has no accounts):

```bash
neodesk backups check --file <backup-file>
```

The parts:

- **Console data**: users, roles, settings, folders, groups and the rest of the database tables, replaced table by table, and the public client endpoints. It applies at once.
- **Uploaded images**: the uploaded pictures and the installed fonts. Files with the same name are replaced.
- **Server keys and secrets**: the key pair, the API key, `mesh_agent_server.pem`, the relay nodes' control certificate, the session secret and the console's TLS files. Everyone is signed out, and clients need the key again if the backup comes from another server.
- **Environment file (.env)**: the console's ports, database connection and secrets.
- **Server device database**: the SQLite file of the server, on SQLite only. It is checked, written next to the database, and put in place at the next start.

After a [repair of a damaged database](/docs/operations/troubleshooting#a-database-table-is-damaged) there is also **Only the tables the repair emptied**. It fills these tables and leaves the rest of the database as it is, so you can't tick **Console data** or **Server device database** with it. On the command line it is `neodesk backups restore --only-emptied`.

The last three of the list need a restart of the service. An older `.json` settings file restores console settings, appearance, device folders, groups and address books; the parts above don't apply to it. Restoring replaces data on this server and cannot be undone, so download a backup of the current state first.

![The question before a restore: what is replaced, that everyone is signed out and what stays revoked](shot:restore-dialog)

What a restore of the **Console data** does to access:

- **Everyone is signed out,** you too: console sessions, the apps' sign-ins and the API's tokens end. Links to set a password have to be sent again.
- **On the server the backup was made on,** what you revoked, disabled, removed or used up since stays that way: API tokens, accounts, invites, device tokens and guest links. Your own account stays as it is now, with its password and passkeys. Accounts deleted since the backup come back disabled, and the page names them so you can enable them. A deleted organization account comes back without a password.
- **On another server** nothing is known about what ended after the backup. Sign in with an account and password from the backup, and check the API tokens, accounts, invites and device tokens. A clone of a server counts as the same server.

If no account from the backup can sign in, set a new password on the server with [`reset-password`](/docs/people/users-and-roles#password-rules).

### A Docker cold backup

On a script install, open a root Bash shell (`sudo -i`) and change to `/opt/neodesk/docker` before setting the variables below, because script backups are readable by root only. Otherwise use the account that manages this Docker install and can read the backup, in the Compose folder.

Stop at the first error. Keep the current volumes and settings until you can sign in and see your devices and files again.

1. Set the backup variables and check every archive and its matching configuration files before stopping anything. For a script backup, replace `20261201-020000` with the actual timestamp (for archives from 3.6.0-rc.4 or older, look for `rustdesk/` instead of `neodesk/`):

   ```bash
   unset dir
   stamp="backups/neodesk-20261201-020000"
   gzip -t "${stamp}.tar.gz" &&
   tar tzf "${stamp}.tar.gz" | head -n 40 &&
   ls -la "${stamp}".*
   ```

   For a manual backup, set `dir` to the backup folder from the manual backup steps and check its files instead:

   ```bash
   unset stamp
   dir="backup-20261201-020000"
   gzip -t "$dir/neodesk-data.tar.gz" "$dir/console-data.tar.gz" &&
   tar tzf "$dir/neodesk-data.tar.gz" | grep -F id_ed25519 &&
   ls -la "$dir"
   ```

   You should see `neodesk/` (or `rustdesk/`) and `console/` in a script archive, or `id_ed25519` in `neodesk-data.tar.gz`, plus the matching `.env`, `docker-compose.yml` and any `docker-compose.override.yml` you used. If any file is missing, recover it first before continuing.

2. Extract the data into two fresh volumes while the running install stays untouched. Save the two volume names printed. For a script backup from 3.6.0-rc.4 or older, replace `neodesk` with `rustdesk` in the mount path, the folder list and the key check:

   ```bash
   data=$(docker volume create) &&
   console=$(docker volume create) &&
   echo "neodesk-data: $data" &&
   echo "console-data: $console" &&
   docker run --rm -v "$data":/restore/neodesk -v "$console":/restore/console \
     -v "$PWD":/in:ro alpine:3.22 sh -ec '
       cd /restore
       if [ -n "$2" ]; then
         tar xzf "/in/$2/neodesk-data.tar.gz" -C neodesk
         tar xzf "/in/$2/console-data.tar.gz" -C console
       else
         tar xzf "/in/${1}.tar.gz" neodesk console
       fi
       test -s neodesk/id_ed25519
       test -n "$(ls -A console)"
     ' sh "${stamp:-}" "${dir:-}"
   ```

   You should see two volume names printed and exit code 0. If extraction fails (for example on a full disk), the running install is untouched. Remove the incomplete volumes and fix the error:

   ```bash
   docker volume rm "$data" "$console"
   ```

3. Confirm that both volume names exist (and create a third empty volume `pgdata` if you use bundled PostgreSQL):

   ```bash
   docker volume inspect "$data" "$console" >/dev/null
   ```

   You should see no output and exit code 0. For bundled PostgreSQL, also run `pgdata=$(docker volume create) && echo "postgres-data: $pgdata"`.

4. Prepare a separate copy of the Compose files and environment before stopping the old installation. Put the backup's `.env`, `docker-compose.yml` and, if present, `docker-compose.override.yml` into a new `restore-config` folder, leaving any newer override out:

   ```bash
   mkdir restore-config &&
   if [ -n "${dir:-}" ]; then
     cp -p "$dir/docker-compose.yml" restore-config/docker-compose.yml &&
     { [ ! -f "$dir/.env" ] || cp -p "$dir/.env" restore-config/.env; } &&
     { [ ! -f "$dir/docker-compose.override.yml" ] || cp -p "$dir/docker-compose.override.yml" restore-config/docker-compose.override.yml; }
   else
     cp -p "${stamp}.docker-compose.yml" restore-config/docker-compose.yml &&
     { [ ! -f "${stamp}.env" ] || cp -p "${stamp}.env" restore-config/.env; } &&
     { [ ! -f "${stamp}.docker-compose.override.yml" ] || cp -p "${stamp}.docker-compose.override.yml" restore-config/docker-compose.override.yml; }
   fi
   ```

   In `restore-config/docker-compose.yml`, under the top-level `volumes:`, set `external: true` and `name:` to the exact volume names printed above for `neodesk-data`, `console-data` (and `postgres-data` for bundled PostgreSQL). Setting `external: true` stops Compose from silently creating an empty volume if a name has a typo.

5. Check the prepared configuration before stopping the old installation:

   ```bash
   docker compose --project-directory restore-config config
   ```

   You should see the rendered configuration with `external: true` and the exact volume names from `docker volume inspect`. If `docker compose config` reports an error, fix the files in `restore-config/` before stopping anything.

6. Save the current settings into a new backup folder, stop the old installation and copy the prepared files into the Compose folder. Stay in the same folder (or keep `COMPOSE_PROJECT_NAME`) so the Compose project name does not change:

   ```bash
   mkdir config-before-restore &&
   cp -p docker-compose.yml config-before-restore/ &&
   { [ ! -f .env ] || cp -p .env config-before-restore/; } &&
   { [ ! -f docker-compose.override.yml ] || cp -p docker-compose.override.yml config-before-restore/; } &&
   docker compose stop &&
   rm -f docker-compose.override.yml &&
   cp -p restore-config/docker-compose.yml docker-compose.yml &&
   { [ ! -f restore-config/.env ] || cp -p restore-config/.env .env; } &&
   { [ ! -f restore-config/docker-compose.override.yml ] || cp -p restore-config/docker-compose.override.yml docker-compose.override.yml; }
   ```

   You should see the containers stop and no errors.

7. With PostgreSQL, restore the matching database before starting NeoDesk:
   - For a script backup's `.postgres.sql.gz` dump, [load it into the new, empty PostgreSQL volume](/docs/operations/postgresql#back-up-the-database) with `psql`, then continue with step 8.
   - If you copied the stopped `neodesk-postgres-data` volume instead, unpack it into `"$pgdata"` before starting PostgreSQL, check `PG_VERSION` inside the archive, and use the same PostgreSQL major version:

     ```bash
     docker run --rm -v "$pgdata":/restore -v "$PWD/$dir":/in:ro alpine:3.22 sh -ec '
       tar xzf /in/postgres-data.tar.gz -C /restore
       cat /restore/PG_VERSION
     '
     ```

   - For an external database, restore its matching backup into a new, empty database and point `DATABASE_URL` in `.env` at it. Keep the original database until verification succeeds.

8. Start NeoDesk and check that it becomes healthy:

   ```bash
   docker compose up -d --force-recreate &&
   docker compose ps
   ```

   You should see `neodesk` (and `postgres`, if used) listed as `Up` and healthy. Open the console, sign in and check your devices, settings and files.

   If any step after stopping fails, stop the containers (`docker compose stop`), copy the original files from `config-before-restore/` back (including the original volume names), start them again and check sign-in:

   ```bash
   docker compose up -d --force-recreate
   ```

The Docker script always backs up `neodesk-data` and `neodesk-console-data` by name. While you use the new names, back up those volumes by hand. To keep using the script, restore on a fresh Docker host with the standard volume names instead. Check first that neither volume exists there. This has to print an error for both names:

```bash
docker volume inspect neodesk-data neodesk-console-data
```

Then create them:

```bash
docker volume create neodesk-data &&
docker volume create neodesk-console-data
```

### A Linux cold backup

Stop at the first error. Keep the current folders and unit file until you can sign in and see your devices again.

1. Set `file` to the backup archive and verify it before stopping anything:

   ```bash
   file="/root/neodesk-backup-20261201-020000.tar.gz"
   sudo gzip -t "$file" && sudo tar tzf "$file" >/dev/null
   ```

   You should see no output and exit code 0. If either command fails, stop; the running server is untouched.

2. Extract the archive into a new, empty staging folder and check that the server key and `.env` are present:

   ```bash
   stage="/root/neodesk-restore-$(date +%Y%m%d-%H%M%S)"
   sudo mkdir -m 700 "$stage" &&
   sudo tar xzf "$file" -C "$stage" &&
   sudo test -s "$stage/opt/neodesk/id_ed25519" &&
   sudo test -s "$stage/opt/NeoDeskConsole/.env"
   ```

   You should see no errors. If extraction fails (for example on a full disk), the running server is untouched. Remove the staging folder:

   ```bash
   sudo rm -rf "${stage:?}"
   ```

3. Stop `neodesk-server`, move the current folders and service unit into a separate backup folder (so nothing is overwritten and no stale SQLite `-wal` or `-shm` files remain), and move the restored files into place:

   ```bash
   old="/root/neodesk-before-restore-$(date +%Y%m%d-%H%M%S)"
   sudo systemctl stop neodesk-server &&
   sudo mkdir -m 700 "$old" &&
   sudo mv /opt/neodesk "$old/neodesk" &&
   sudo mv /opt/NeoDeskConsole "$old/NeoDeskConsole" &&
   sudo cp -p /etc/systemd/system/neodesk-server.service "$old/neodesk-server.service" &&
   sudo mv "$stage/opt/neodesk" /opt/neodesk &&
   sudo mv "$stage/opt/NeoDeskConsole" /opt/NeoDeskConsole &&
   sudo mv "$stage/etc/systemd/system/neodesk-server.service" /etc/systemd/system/neodesk-server.service
   ```

   You should see no errors.

4. With PostgreSQL, [restore the matching database dump](/docs/operations/postgresql#back-up-the-database) into a new, empty database and point `DATABASE_URL` in `/opt/NeoDeskConsole/.env` at it before starting the service.

5. Reload systemd, start `neodesk-server` and check its status:

   ```bash
   sudo systemctl daemon-reload &&
   sudo systemctl start neodesk-server &&
   sudo systemctl status neodesk-server --no-pager
   ```

   You should see `active (running)`. Sign in to the console and check your devices and files.

   If startup or sign-in fails, stop `neodesk-server`, move the restored `/opt/neodesk` and `/opt/NeoDeskConsole` aside, move `$old/neodesk`, `$old/NeoDeskConsole` and `$old/neodesk-server.service` back into place, start the service again and check sign-in:

   ```bash
   sudo systemctl daemon-reload &&
   sudo systemctl start neodesk-server
   ```

   Keep `$old` until everything works.

### On a new machine

Install NeoDesk the same way as before ([Docker](/docs/getting-started/docker), [Linux](/docs/getting-started/linux) or [Windows](/docs/getting-started/windows)), stop it, restore the files and the matching database as above, put `.device_vault_key` and `.integrations_key` next to the key pair if your backup doesn't hold them, and start it. Point the server's public address at the new machine, or give clients the new address; with the old key file in place they need nothing else.

After a console restore a replacement server makes a new key for the encrypted heartbeats of NeoDesk's apps, since the console's backup and those of the Linux and Windows installers don't hold that key. The Docker manager's copy of the volumes does on SQLite. The apps ask for it within an hour. Until then a computer can show as offline, and its telemetry and commands wait.
