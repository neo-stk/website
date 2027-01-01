---
title: PostgreSQL
description: Run NeoDesk on PostgreSQL instead of SQLite, move an existing install over, and back up the database.
order: 4
icon: database
---

By default NeoDesk keeps its devices, accounts, settings and the console's data in one SQLite file. It can keep the same data in a PostgreSQL database instead. This page covers when that is worth it, how to start on PostgreSQL, how to move an install that already runs on SQLite, and how to back the database up.

## When to use it

SQLite needs no setup, and every install type uses it unless you choose otherwise. The Linux installer suggests it for most installs and recommends PostgreSQL from about 100 devices. PostgreSQL also makes sense when you already run it and have backups and monitoring for it, or when no save may be lost: on SQLite, a power cut can take the last seconds of saves with it, though it never damages the database.

Either way, the server and the console share one database. The key pair, the API key and the console's uploaded files stay on disk, so they need a backup of their own. See [Backup and restore](/docs/operations/backup).

## Connection settings

`DATABASE_URL` names the database. The server opens PostgreSQL when it starts with `postgres://` or `postgresql://`, and treats anything else as the path of a SQLite file:

```text
postgres://neodesk:<password>@<database-host>:5432/neodesk?sslmode=require
```

- Write special characters in the password URL-encoded, or use a password of letters and digits only. This makes one:

  ```bash
  openssl rand -hex 24
  ```

- The parameters after `?` go to the PostgreSQL driver: `sslmode=disable` for a database on the same machine or network without TLS, `require` or `verify-full` for one elsewhere, and `pool_max_conns=30` to change the size of the connection pool. Without it a server opens 10 to 20 connections, one per CPU in between. A cluster needs them for each server, and once more while it updates, below `max_connections` of PostgreSQL.
- The server runs every database session in UTC, whatever the URL or the database says.

Older env files name the database with `DB_URL` and `DB_TYPE`. The server still reads them while `DATABASE_URL` is empty. On Linux and Windows, `DB_TYPE=sqlite` keeps an install on SQLite even when `DATABASE_URL` names a PostgreSQL database, and the log and the server's commands say so; remove `DB_TYPE` when you switch.

## Start a Docker install on PostgreSQL

With the install script, add `--postgres`:

```bash
sudo bash neodesk-docker.sh --postgres
```

It turns on the compose file's `postgres` service, which runs PostgreSQL in a second container, and writes a random password and the connection into `.env`.

By hand, put these lines into the `.env` file next to `docker-compose.yml` before the first start, with the same password in place of both `<password>`:

```ini
COMPOSE_PROFILES=postgres
POSTGRES_PASSWORD=<password>
DATABASE_URL=postgres://neodesk:<password>@postgres:5432/neodesk?sslmode=disable
```

Then start both containers:

```bash
docker compose up -d
```

`COMPOSE_PROFILES=postgres` makes every Compose command include the database container, so you don't have to add `--profile postgres` each time.

- The database lives in the volume `neodesk-postgres-data`. Its password is set when that volume is created; changing `POSTGRES_PASSWORD` later does not change it.
- At start the NeoDesk container waits up to a minute for the database's port, then starts anyway.
- The database container publishes no port, so only containers on the compose network reach it.
- The container's log names the database without the user name and password.

With `install/docker-compose.single.yml`, the file that builds the image from the repository, the password variable is `PG_PASSWORD` instead of `POSTGRES_PASSWORD`.

## Start a Linux or Windows install on PostgreSQL

```bash
sudo bash neodesk.sh --auto --postgresql
```

The Linux installer installs PostgreSQL on the same machine if it is missing, creates the role and the database `neodesk` with a generated password (on a system without `sudo`, run the script as root), and writes the connection into the env file as `DATABASE_URL`. For a database on this machine it also adds rules to `pg_hba.conf` that let the role sign in from `127.0.0.1` and `::1` with a password (`scram-sha-256`), and keeps a copy of the file it changed. In an interactive run, choose **PostgreSQL (production)** when it asks for the database type, then give the port, database, user and password, or leave the password empty to have one generated. Keep the host it offers: whatever host you type, the installer sets PostgreSQL up on this machine, so a database on another machine works only with `--pg-uri`, below.

To use a database that exists already, here or on another machine, give its address instead, with the role's password in place of `<password>` and the database server in place of `<database-host>`. The installer then sets up no PostgreSQL and asks nothing about the database:

```bash
sudo bash neodesk.sh --auto --pg-uri 'postgres://neodesk:<password>@<database-host>:5432/neodesk?sslmode=require'
```

The Windows installer does not install PostgreSQL or create the database: both must exist. Give it the connection, with the role's password in place of `<password>`:

```powershell
.\neodesk.ps1 -Auto -PgUri 'postgres://neodesk:<password>@localhost:5432/neodesk?sslmode=disable'
```

Or run it with `-Auto -PostgreSQL` and set `$env:POSTGRESQL_PASS`, and `POSTGRESQL_USER`, `POSTGRESQL_HOST`, `POSTGRESQL_PORT` and `POSTGRESQL_DB` where they differ from `neodesk`, `localhost`, `5432` and `neodesk`. In an interactive run it asks for them.

For a database on another machine, create the role and the database there, set `DATABASE_URL` in the env file, and restart the service. The server creates its tables at start.

## Move an existing install to PostgreSQL

The move copies every table of the server and the console into PostgreSQL with their ids, after it has created the tables itself. Before it starts, it saves a copy of the SQLite file next to it as `db_v2_backup_<time>.sqlite3`. It refuses a database that holds rows already, unless you allow it to replace everything in it.

Move with 4.0.0-rc.1 or newer: update the install while it still runs on SQLite, then move it. Up to 3.7.0-rc.1 the move stopped with leftovers on any install whose console had started once, because it didn't create the tables of the console's features.

### Docker with the script

```bash
sudo bash neodesk-docker.sh postgres
```

The script stops NeoDesk, backs up the data volumes, starts the PostgreSQL container, moves the data with the server's `migrate` command, and starts NeoDesk on PostgreSQL. If the move fails or NeoDesk does not get healthy on PostgreSQL, the install stays on SQLite as it was. If a PostgreSQL volume from an earlier try exists, it stops; `--overwrite-postgres` deletes that volume first.

### Docker by hand

In the folder with `docker-compose.yml`:

1. Stop NeoDesk:

   ```bash
   docker compose stop neodesk
   ```

2. Add the three PostgreSQL lines to `.env` as shown above, start only the database, and wait until `docker compose ps` shows it as healthy:

   ```bash
   docker compose up -d postgres
   ```

3. Run the move with the server's `migrate` command, as the user the container runs as (10001, or your `PUID` and `PGID`):

   ```bash
   docker compose run --rm --no-deps -T --user 10001:10001 --entrypoint sh neodesk -c 'exec /usr/local/bin/neodesk-server migrate -mode sqlite2pg -src /opt/neodesk/data/db_v2.sqlite3 -dst "$DATABASE_URL"'
   ```

4. Start NeoDesk, which now opens PostgreSQL:

   ```bash
   docker compose up -d
   ```

The old SQLite file stays in the `neodesk-data` volume, next to the keys, until you delete it.

### Linux and Windows

In the installer's menu, choose **Database migration**, then **SQLite -> PostgreSQL**. It asks for the SQLite file, by default the install's own, and the PostgreSQL connection, and whether to replace data that is already in the database. For the install's own database it stops the service, moves the data, writes the new `DATABASE_URL` into the env file and starts the service again. If the move fails, the install stays on its SQLite file.

The menu runs the installed server's `migrate` command. `neodesk-server migrate -h` lists its modes, among them `pg2sqlite` for the way back.

Keep the SQLite file until you have checked devices, accounts and settings in the console.

## Back up the database

`pg_dump` makes a consistent copy while the server runs. Use a fresh filename and `set -C` so a failed command never truncates an earlier dump.

In Docker, in the folder with `docker-compose.yml`:

```bash
file="neodesk-db-$(date +%Y%m%d-%H%M%S).dump"
(set -C; docker compose exec -T -u postgres postgres pg_dump -U neodesk -Fc neodesk > "$file") &&
docker compose exec -T postgres pg_restore --list < "$file" >/dev/null &&
echo "Verified: $file"
```

You should see `Verified:` followed by the filename. If the dump fails (for example on a full disk), remove the incomplete `$file` and keep your previous dump.

On a Linux install with the database on the same machine:

```bash
file="neodesk-db-$(date +%Y%m%d-%H%M%S).dump"
(set -C; sudo -u postgres pg_dump -Fc neodesk > "$file") &&
sudo -u postgres pg_restore --list < "$file" >/dev/null &&
echo "Verified: $file"
```

You should see `Verified:` followed by the filename.

### Restore a Docker script SQL dump

The Docker script's `backup` command writes plain SQL for the bundled database to a separate `.postgres.sql.gz`. Back up and restore an external database separately.

During a [Docker cold restore](/docs/operations/backup#a-docker-cold-backup), keep NeoDesk stopped and point `postgres-data` at the new, empty PostgreSQL volume. Stop at the first error.

1. In the Compose folder (in a root Bash shell on a script install), set `dump` to the `.postgres.sql.gz` file with the same timestamp as the file archive and check that it is complete:

   ```bash
   dump="backups/neodesk-20261201-020000.postgres.sql.gz"
   gzip -t "$dump" &&
   gzip -dc "$dump" | tail -n 20 | grep -F 'PostgreSQL database dump complete'
   ```

   You should see `-- PostgreSQL database dump complete`. If nothing prints or `gzip` reports an error, stop and check the file before starting NeoDesk.

2. Start only PostgreSQL and wait until it is healthy:

   ```bash
   docker compose up -d --wait postgres
   ```

   You should see `postgres` running and healthy.

3. Load the SQL dump in a single transaction:

   ```bash
   (
     set -eo pipefail
     gzip -dc "$dump" | docker compose exec -T postgres \
       psql -X -v ON_ERROR_STOP=1 --single-transaction -U neodesk -d neodesk -f -
   )
   ```

   You should see SQL output ending with `COMMIT` and exit code 0. If any statement fails, PostgreSQL rolls back the transaction; keep NeoDesk stopped and inspect the error.

4. Return to step 8 of [A Docker cold backup](/docs/operations/backup#a-docker-cold-backup) to start NeoDesk and check sign-in.

### Restore a custom-format dump

Use `pg_restore` only for the `pg_dump -Fc` files created above. Restore to a new, empty database and keep the original database and its connection settings until you verify the restore. Stop at the first error.

On Docker:

1. Check the dump file before stopping NeoDesk (this checks readability and format only):

   ```bash
   dump="neodesk-db-20261201-020000.dump"
   docker compose exec -T postgres pg_restore --list < "$dump" >/dev/null
   ```

   You should see no output and exit code 0. If it fails, stop; NeoDesk is still running.

2. Stop NeoDesk, make sure PostgreSQL is running, and create a new, empty database:

   ```bash
   docker compose stop neodesk &&
   docker compose up -d --wait postgres &&
   docker compose exec -T -u postgres postgres createdb -O neodesk neodesk_restore
   ```

   You should see no errors. If `neodesk_restore` already exists, pick a different database name.

3. Load the dump into the new database in a single transaction:

   ```bash
   docker compose exec -T -u postgres postgres pg_restore -U neodesk -d neodesk_restore --single-transaction < "$dump"
   ```

   You should see no errors. If `pg_restore` fails, the original `neodesk` database is untouched. Start NeoDesk again:

   ```bash
   docker compose start neodesk &&
   docker compose ps
   ```

4. Save a copy of `.env`, point `DATABASE_URL` in `.env` at `neodesk_restore` (or at the new database on an external server), and start NeoDesk so it picks up the updated `.env`:

   ```bash
   cp -p .env ".env.before-restore-$(date +%Y%m%d-%H%M%S)"
   ```

   After editing `DATABASE_URL` in `.env`, run:

   ```bash
   docker compose up -d neodesk &&
   docker compose ps
   ```

   You should see `neodesk` listed as `Up` and healthy. Sign in and verify your devices and settings before dropping the old database. If anything fails, copy the saved `.env` back, start NeoDesk with it and check sign-in:

   ```bash
   docker compose up -d neodesk
   ```

   For a cold Docker restore onto a new, empty PostgreSQL volume where the database name stays `neodesk`, load the dump into `neodesk` and return to step 8 of [A Docker cold backup](/docs/operations/backup#a-docker-cold-backup) instead.

On Linux:

1. Check the dump file before stopping NeoDesk (this checks readability and format only):

   ```bash
   dump="neodesk-db-20261201-020000.dump"
   sudo -u postgres pg_restore --list < "$dump" >/dev/null
   ```

   You should see no output and exit code 0. If it fails, stop; NeoDesk is still running.

2. Stop `neodesk-server` and create a new, empty database:

   ```bash
   sudo systemctl stop neodesk-server &&
   sudo -u postgres createdb -O neodesk neodesk_restore
   ```

   You should see no errors. If `neodesk_restore` already exists, pick a different database name.

3. Load the dump into the new database in a single transaction:

   ```bash
   sudo -u postgres pg_restore -d neodesk_restore --single-transaction < "$dump"
   ```

   You should see no errors. If `pg_restore` fails, the original `neodesk` database is untouched. Start the service again:

   ```bash
   sudo systemctl start neodesk-server &&
   sudo systemctl status neodesk-server --no-pager
   ```

4. Save a copy of `/opt/NeoDeskConsole/.env`, point `DATABASE_URL` at `neodesk_restore` (or at the new database on an external server), and start the service:

   ```bash
   sudo cp -p /opt/NeoDeskConsole/.env "/root/neodesk-env-before-restore-$(date +%Y%m%d-%H%M%S)"
   ```

   After editing `DATABASE_URL` in `/opt/NeoDeskConsole/.env`, run:

   ```bash
   sudo systemctl start neodesk-server &&
   sudo systemctl status neodesk-server --no-pager
   ```

   You should see `active (running)`. Sign in and check your devices before dropping the old database. If anything fails, stop the service, put the saved `.env` back and start it again:

   ```bash
   sudo systemctl start neodesk-server
   ```

The console's **Download backup** under **Settings**, **Backups & updates**, **Backups** includes the keys and files and a dump of the application tables except `server_private`. A replacement server generates a new heartbeat key. For the database itself, rely on `pg_dump`.
