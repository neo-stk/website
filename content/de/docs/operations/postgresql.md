---
title: PostgreSQL
description: NeoDesk mit PostgreSQL statt SQLite betreiben, eine bestehende Installation umziehen und die Datenbank sichern.
order: 4
---

Standardmäßig hält NeoDesk seine Geräte, Konten, Einstellungen und die Daten der Konsole in einer einzigen SQLite-Datei. Dieselben Daten kann es stattdessen in einer PostgreSQL-Datenbank halten. Diese Seite erklärt, wann sich das lohnt, wie du mit PostgreSQL startest, wie du eine Installation umziehst, die schon mit SQLite läuft, und wie du die Datenbank sicherst.

## Wann es sich lohnt {#when-to-use-it}

SQLite braucht keine Einrichtung, und jede Installationsart nutzt es, solange du nichts anderes wählst. Der Linux-Installer schlägt es für die meisten Installationen vor und empfiehlt PostgreSQL ab etwa 100 Geräten. PostgreSQL ist auch sinnvoll, wenn du es schon betreibst und Backups und Monitoring dafür hast, oder wenn keine gespeicherte Änderung verloren gehen darf: Mit SQLite kann ein Stromausfall die Änderungen der letzten Sekunden kosten, die Datenbank beschädigt er aber nie.

In beiden Fällen teilen sich Server und Konsole eine Datenbank. Das Schlüsselpaar, der API-Schlüssel und die hochgeladenen Dateien der Konsole bleiben auf der Platte und brauchen deshalb ein eigenes Backup. Siehe [Backup und Wiederherstellung](/docs/operations/backup).

## Verbindungseinstellungen {#connection-settings}

`DATABASE_URL` nennt die Datenbank. Der Server öffnet PostgreSQL, wenn der Wert mit `postgres://` oder `postgresql://` beginnt, und behandelt alles andere als Pfad einer SQLite-Datei:

```text
postgres://neodesk:<password>@<database-host>:5432/neodesk?sslmode=require
```

- Schreibe Sonderzeichen im Passwort URL-kodiert, oder nimm ein Passwort nur aus Buchstaben und Ziffern. Dieser Befehl erzeugt eins:

  ```bash
  openssl rand -hex 24
  ```

- Die Parameter nach `?` gehen an den PostgreSQL-Treiber: `sslmode=disable` für eine Datenbank auf demselben Rechner oder im selben Netz ohne TLS, `require` oder `verify-full` für eine Datenbank anderswo und `pool_max_conns=30`, um die Größe des Verbindungspools zu ändern. Ohne die Angabe öffnet ein Server 10 bis 20 Verbindungen, dazwischen eine je CPU. Ein Cluster braucht sie für jeden Server und während eines Updates noch einmal mehr, unterhalb von `max_connections` von PostgreSQL.
- Der Server führt jede Datenbanksitzung in UTC aus, egal was die URL oder die Datenbank vorgibt.

Ältere env-Dateien nennen die Datenbank mit `DB_URL` und `DB_TYPE`. Der Server liest sie weiterhin, solange `DATABASE_URL` leer ist. Unter Linux und Windows hält `DB_TYPE=sqlite` eine Installation bei SQLite, auch wenn `DATABASE_URL` eine PostgreSQL-Datenbank nennt, und das Log und die Befehle des Servers sagen das. Entferne `DB_TYPE`, wenn du wechselst.

## Eine Docker-Installation mit PostgreSQL starten {#start-a-docker-install-on-postgresql}

Mit dem Installationsskript hängst du `--postgres` an:

```bash
sudo bash neodesk-docker.sh --postgres
```

Es schaltet den Dienst `postgres` der Compose-Datei ein, der PostgreSQL in einem zweiten Container betreibt, und schreibt ein zufälliges Passwort und die Verbindung in `.env`.

Von Hand trägst du vor dem ersten Start diese Zeilen in die Datei `.env` neben `docker-compose.yml` ein. Setze für beide `<password>` dasselbe Passwort ein:

```ini
COMPOSE_PROFILES=postgres
POSTGRES_PASSWORD=<password>
DATABASE_URL=postgres://neodesk:<password>@postgres:5432/neodesk?sslmode=disable
```

Starte dann beide Container:

```bash
docker compose up -d
```

Mit `COMPOSE_PROFILES=postgres` bezieht jeder Compose-Befehl den Datenbank-Container ein, du musst also nicht jedes Mal `--profile postgres` anhängen.

- Die Datenbank liegt im Volume `neodesk-postgres-data`. Ihr Passwort wird gesetzt, wenn dieses Volume angelegt wird; wenn du `POSTGRES_PASSWORD` später änderst, ändert sich das Passwort nicht.
- Beim Start wartet der NeoDesk-Container bis zu einer Minute auf den Port der Datenbank und startet dann trotzdem.
- Der Datenbank-Container veröffentlicht keinen Port, deshalb erreichen ihn nur Container im Compose-Netz.
- Das Log des Containers nennt die Datenbank ohne Benutzername und Passwort.

Mit `install/docker-compose.single.yml`, der Datei, die das Image aus dem Repository baut, heißt die Passwort-Variable `PG_PASSWORD` statt `POSTGRES_PASSWORD`.

## Eine Linux- oder Windows-Installation mit PostgreSQL starten {#start-a-linux-or-windows-install-on-postgresql}

```bash
sudo bash neodesk.sh --auto --postgresql
```

Der Linux-Installer installiert PostgreSQL auf demselben Rechner, wenn es fehlt, legt die Rolle und die Datenbank `neodesk` mit einem erzeugten Passwort an (auf einem System ohne `sudo` startest du das Skript als root) und schreibt die Verbindung als `DATABASE_URL` in die env-Datei. Für eine Datenbank auf diesem Rechner ergänzt er außerdem Regeln in `pg_hba.conf`, mit denen sich die Rolle von `127.0.0.1` und `::1` aus mit Passwort (`scram-sha-256`) anmelden kann, und behält eine Kopie der Datei, die er geändert hat. Wähle bei einem interaktiven Lauf **PostgreSQL (production)**, wenn er nach dem Datenbanktyp fragt. Gib dann Port, Datenbank, Benutzer und Passwort an, oder lass das Passwort leer, damit eines erzeugt wird. Behalte den Host, den er vorschlägt: Egal welchen Host du eintippst, der Installer richtet PostgreSQL auf diesem Rechner ein. Eine Datenbank auf einem anderen Rechner funktioniert deshalb nur mit `--pg-uri`, siehe unten.

Um eine bestehende Datenbank zu nutzen, hier oder auf einem anderen Rechner, gibst du stattdessen ihre Adresse an. Setze für `<password>` das Passwort der Rolle und für `<database-host>` den Datenbankserver ein. Der Installer richtet dann kein PostgreSQL ein und fragt nichts zur Datenbank:

```bash
sudo bash neodesk.sh --auto --pg-uri 'postgres://neodesk:<password>@<database-host>:5432/neodesk?sslmode=require'
```

Der Windows-Installer installiert kein PostgreSQL und legt keine Datenbank an: Beides muss es schon geben. Gib ihm die Verbindung und setze für `<password>` das Passwort der Rolle ein:

```powershell
.\neodesk.ps1 -Auto -PgUri 'postgres://neodesk:<password>@localhost:5432/neodesk?sslmode=disable'
```

Oder starte ihn mit `-Auto -PostgreSQL` und setze `$env:POSTGRESQL_PASS`, dazu `POSTGRESQL_USER`, `POSTGRESQL_HOST`, `POSTGRESQL_PORT` und `POSTGRESQL_DB`, wo sie von `neodesk`, `localhost`, `5432` und `neodesk` abweichen. Bei einem interaktiven Lauf fragt er danach.

Für eine Datenbank auf einem anderen Rechner legst du Rolle und Datenbank dort an, setzt `DATABASE_URL` in der env-Datei und startest den Dienst neu. Der Server legt seine Tabellen beim Start an.

## Eine bestehende Installation auf PostgreSQL umziehen {#move-an-existing-install-to-postgresql}

Der Umzug legt die Tabellen in PostgreSQL selbst an und kopiert dann jede Tabelle von Server und Konsole mit ihren IDs dorthin. Bevor er beginnt, speichert er eine Kopie der SQLite-Datei daneben als `db_v2_backup_<time>.sqlite3`. Eine Datenbank, die schon Zeilen enthält, lehnt er ab, außer du erlaubst ihm, alles darin zu ersetzen.

Zieh mit 4.0.0-rc.1 oder neuer um: Aktualisiere die Installation, solange sie noch auf SQLite läuft, und zieh sie dann um. Bis 3.7.0-rc.1 brach der Umzug bei jeder Installation, deren Konsole einmal gestartet war, mit Resten ab, weil er die Tabellen der Funktionen der Konsole nicht anlegte.

### Docker mit dem Skript {#docker-with-the-script}

```bash
sudo bash neodesk-docker.sh postgres
```

Das Skript stoppt NeoDesk, sichert die Datenvolumes, startet den PostgreSQL-Container, zieht die Daten mit dem Befehl `migrate` des Servers um und startet NeoDesk mit PostgreSQL. Schlägt der Umzug fehl oder wird NeoDesk mit PostgreSQL nicht „healthy“, bleibt die Installation wie vorher bei SQLite. Gibt es noch ein PostgreSQL-Volume von einem früheren Versuch, bricht das Skript ab; `--overwrite-postgres` löscht dieses Volume vorher.

### Docker von Hand {#docker-by-hand}

Im Ordner mit `docker-compose.yml`:

1. Stoppe NeoDesk:

   ```bash
   docker compose stop neodesk
   ```

2. Trage die drei PostgreSQL-Zeilen wie oben gezeigt in `.env` ein, starte nur die Datenbank und warte, bis `docker compose ps` sie als „healthy“ zeigt:

   ```bash
   docker compose up -d postgres
   ```

3. Führe den Umzug mit dem Befehl `migrate` des Servers aus, als der Benutzer, unter dem der Container läuft (10001, oder deine Werte für `PUID` und `PGID`):

   ```bash
   docker compose run --rm --no-deps -T --user 10001:10001 --entrypoint sh neodesk -c 'exec /usr/local/bin/neodesk-server migrate -mode sqlite2pg -src /opt/neodesk/data/db_v2.sqlite3 -dst "$DATABASE_URL"'
   ```

4. Starte NeoDesk, das jetzt PostgreSQL öffnet:

   ```bash
   docker compose up -d
   ```

Die alte SQLite-Datei bleibt neben den Schlüsseln im Volume `neodesk-data`, bis du sie löschst.

### Linux und Windows {#linux-and-windows}

Wähle im Menü des Installers **Database migration**, dann **SQLite -> PostgreSQL**. Der Menüpunkt fragt nach der SQLite-Datei, standardmäßig der eigenen der Installation, nach der PostgreSQL-Verbindung und danach, ob Daten ersetzt werden sollen, die schon in der Datenbank sind. Für die eigene Datenbank der Installation stoppt er den Dienst, zieht die Daten um, schreibt die neue `DATABASE_URL` in die env-Datei und startet den Dienst wieder. Schlägt der Umzug fehl, bleibt die Installation bei ihrer SQLite-Datei.

Das Menü führt den Befehl `migrate` des installierten Servers aus. `neodesk-server migrate -h` listet seine Modi auf, darunter `pg2sqlite` für den Weg zurück.

Behalte die SQLite-Datei, bis du Geräte, Konten und Einstellungen in der Konsole geprüft hast.

## Die Datenbank sichern {#back-up-the-database}

`pg_dump` erstellt eine konsistente Kopie, während der Server läuft. Verwende jedes Mal einen neuen Dateinamen mit `set -C`, damit ein fehlgeschlagener Befehl keinen früheren Dump überschreibt.

Unter Docker, im Ordner mit `docker-compose.yml`:

```bash
file="neodesk-db-$(date +%Y%m%d-%H%M%S).dump"
(set -C; docker compose exec -T -u postgres postgres pg_dump -U neodesk -Fc neodesk > "$file") &&
docker compose exec -T postgres pg_restore --list < "$file" >/dev/null &&
echo "Geprüft: $file"
```

Du solltest `Geprüft:` gefolgt vom Dateinamen sehen. Schlägt der Dump fehl (etwa bei voller Platte), lösche das unvollständige `$file` und behalte deinen vorherigen Dump.

Bei einer Linux-Installation mit der Datenbank auf demselben Rechner:

```bash
file="neodesk-db-$(date +%Y%m%d-%H%M%S).dump"
(set -C; sudo -u postgres pg_dump -Fc neodesk > "$file") &&
sudo -u postgres pg_restore --list < "$file" >/dev/null &&
echo "Geprüft: $file"
```

Du solltest `Geprüft:` gefolgt vom Dateinamen sehen.

### Einen SQL-Dump des Docker-Skripts wiederherstellen {#restore-a-docker-script-sql-dump}

Der Befehl `backup` des Docker-Skripts schreibt für das mitgelieferte PostgreSQL eine eigene `.postgres.sql.gz` mit SQL-Befehlen. Sichere eine externe Datenbank separat und stelle sie auch separat wieder her.

Lass NeoDesk bei der [Wiederherstellung eines kalten Docker-Backups](/docs/operations/backup#a-docker-cold-backup) gestoppt und verweise für `postgres-data` auf das neue, leere PostgreSQL-Volume. Brich beim ersten Fehler ab.

1. Setze im Compose-Ordner (bei einer Skriptinstallation in einer Bash als root) `dump` auf die `.postgres.sql.gz`-Datei mit demselben Zeitstempel wie beim Dateiarchiv und prüfe, ob sie vollständig ist:

   ```bash
   dump="backups/neodesk-20261201-020000.postgres.sql.gz"
   gzip -t "$dump" &&
   gzip -dc "$dump" | tail -n 20 | grep -F 'PostgreSQL database dump complete'
   ```

   Du solltest `-- PostgreSQL database dump complete` sehen. Erscheint nichts oder meldet `gzip` einen Fehler, brich ab und prüfe die Datei, bevor du NeoDesk startest.

2. Starte nur PostgreSQL und warte, bis es gesund ist:

   ```bash
   docker compose up -d --wait postgres
   ```

   `postgres` sollte laufen und „healthy“ melden.

3. Spiele den SQL-Dump in einer einzigen Transaktion ein:

   ```bash
   (
     set -eo pipefail
     gzip -dc "$dump" | docker compose exec -T postgres \
       psql -X -v ON_ERROR_STOP=1 --single-transaction -U neodesk -d neodesk -f -
   )
   ```

   Die Ausgabe endet mit `COMMIT` und Exit-Code 0. Schlägt eine Anweisung fehl, rollt PostgreSQL die Transaktion zurück; lass NeoDesk gestoppt und prüfe den Fehler.

4. Gehe weiter zu Schritt 8 unter [Ein kaltes Docker-Backup](/docs/operations/backup#a-docker-cold-backup), um NeoDesk zu starten und die Anmeldung zu prüfen.

### Einen Dump im Custom-Format wiederherstellen {#restore-a-custom-format-dump}

Verwende `pg_restore` nur für die oben mit `pg_dump -Fc` erstellten Dateien. Stelle die Sicherung in einer neuen, leeren Datenbank wieder her und behalte die bisherige Datenbank sowie ihre Verbindungsdaten, bis du die Wiederherstellung geprüft hast. Brich beim ersten Fehler ab.

Unter Docker:

1. Prüfe die Dump-Datei, bevor du NeoDesk stoppst (das prüft nur Lesbarkeit und Format):

   ```bash
   dump="neodesk-db-20261201-020000.dump"
   docker compose exec -T postgres pg_restore --list < "$dump" >/dev/null
   ```

   Es erscheint keine Ausgabe, und der Exit-Code ist 0. Schlägt der Befehl fehl, brich ab; NeoDesk läuft weiter.

2. Stoppe NeoDesk, starte bei Bedarf PostgreSQL und lege eine neue, leere Datenbank an:

   ```bash
   docker compose stop neodesk &&
   docker compose up -d --wait postgres &&
   docker compose exec -T -u postgres postgres createdb -O neodesk neodesk_restore
   ```

   Es erscheinen keine Fehler. Existiert `neodesk_restore` schon, wähle einen anderen Datenbanknamen.

3. Spiele den Dump in einer einzigen Transaktion in die neue Datenbank ein:

   ```bash
   docker compose exec -T -u postgres postgres pg_restore -U neodesk -d neodesk_restore --single-transaction < "$dump"
   ```

   Es erscheinen keine Fehler. Schlägt `pg_restore` fehl, bleibt die bisherige Datenbank `neodesk` unverändert. Starte NeoDesk wieder:

   ```bash
   docker compose start neodesk &&
   docker compose ps
   ```

4. Sichere eine Kopie von `.env`, setze `DATABASE_URL` in `.env` auf `neodesk_restore` (oder bei einer externen Datenbank auf die neue Datenbank) und starte NeoDesk neu, damit es die geänderte `.env` liest:

   ```bash
   cp -p .env ".env.before-restore-$(date +%Y%m%d-%H%M%S)"
   ```

   Nachdem du `DATABASE_URL` in `.env` angepasst hast, führe aus:

   ```bash
   docker compose up -d neodesk &&
   docker compose ps
   ```

   `neodesk` sollte als `Up` und „healthy“ erscheinen. Melde dich an und prüfe deine Geräte und Einstellungen, bevor du die alte Datenbank löschst. Schlägt etwas fehl, kopiere die gesicherte `.env` zurück, starte NeoDesk damit und prüfe die Anmeldung:

   ```bash
   docker compose up -d neodesk
   ```

   Bei einem kalten Docker-Backup auf ein neues, leeres PostgreSQL-Volume, in dem der Datenbankname `neodesk` bleibt, lädst du den Dump stattdessen in `neodesk` und gehst mit Schritt 8 unter [Ein kaltes Docker-Backup](/docs/operations/backup#a-docker-cold-backup) weiter.

Unter Linux:

1. Prüfe die Dump-Datei, bevor du NeoDesk stoppst (das prüft nur Lesbarkeit und Format):

   ```bash
   dump="neodesk-db-20261201-020000.dump"
   sudo -u postgres pg_restore --list < "$dump" >/dev/null
   ```

   Es erscheint keine Ausgabe, und der Exit-Code ist 0. Schlägt der Befehl fehl, brich ab; NeoDesk läuft weiter.

2. Stoppe `neodesk-server` und lege eine neue, leere Datenbank an:

   ```bash
   sudo systemctl stop neodesk-server &&
   sudo -u postgres createdb -O neodesk neodesk_restore
   ```

   Es erscheinen keine Fehler. Existiert `neodesk_restore` schon, wähle einen anderen Datenbanknamen.

3. Spiele den Dump in einer einzigen Transaktion in die neue Datenbank ein:

   ```bash
   sudo -u postgres pg_restore -d neodesk_restore --single-transaction < "$dump"
   ```

   Es erscheinen keine Fehler. Schlägt `pg_restore` fehl, bleibt die bisherige Datenbank `neodesk` unverändert. Starte den Dienst wieder:

   ```bash
   sudo systemctl start neodesk-server &&
   sudo systemctl status neodesk-server --no-pager
   ```

4. Sichere eine Kopie von `/opt/NeoDeskConsole/.env`, setze `DATABASE_URL` auf `neodesk_restore` (oder bei einer externen Datenbank auf die neue Datenbank) und starte den Dienst:

   ```bash
   sudo cp -p /opt/NeoDeskConsole/.env "/root/neodesk-env-before-restore-$(date +%Y%m%d-%H%M%S)"
   ```

   Nachdem du `DATABASE_URL` in `/opt/NeoDeskConsole/.env` angepasst hast, führe aus:

   ```bash
   sudo systemctl start neodesk-server &&
   sudo systemctl status neodesk-server --no-pager
   ```

   Der Dienst zeigt `active (running)`. Melde dich an und prüfe deine Geräte, bevor du die alte Datenbank löschst. Schlägt etwas fehl, stoppe den Dienst, lege die gesicherte `.env` zurück und starte ihn wieder:

   ```bash
   sudo systemctl start neodesk-server
   ```

**Sicherung herunterladen** unter **Einstellungen**, **Sicherungen und Updates**, **Sicherungen** enthält die Schlüssel und Dateien und einen Dump der Anwendungstabellen außer `server_private`. Ein Ersatzserver erzeugt den Heartbeat-Schlüssel neu. Für die Datenbank selbst verlass dich auf `pg_dump`.
