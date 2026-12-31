---
title: Wiederherstellung von außerhalb
description: Datenbank, Konfiguration und Aufzeichnungen täglich in zwei verschlüsselte restic-Repositorys sichern und in eine frische Installation zurückholen.
order: 1
---

`neodesk-server backup --offsite` kopiert alles, was ein verlorener Server
braucht, in zwei [restic](https://restic.net)-Repositorys auf Speicher abseits
von ihm: die SQLite- oder PostgreSQL-Datenbank, die Konfiguration und die Bytes
der [Sitzungsaufzeichnungen](/docs/console/recordings), auch die in einem
S3-Bucket. `neodesk-server restore --offsite` holt sie in eine frische
Installation zurück. restic verschlüsselt beide Repositorys mit je einem
eigenen Passwort.

Die beiden Repositorys halten die Daten getrennt von den Schlüsseln:

- Das **Daten-Repository** enthält die Datenbank, die Konfiguration und die
  Aufzeichnungen.
- Das **Schlüssel-Repository** enthält den Schlüssel der Aufzeichnungen
  (`recordings.key`), den Schlüssel der gespeicherten Gerätepasswörter, den
  Schlüssel der Secrets von [Webhooks](/docs/console/settings/webhooks) und
  Benachrichtigungskanälen (`.integrations_key`), das Schlüsselpaar des
  Servers, die privaten TLS-Schlüssel und die Konfiguration, die Passwörter
  enthalten kann.

Halte den Zugang zum Schlüssel-Repository getrennt vom Zugang zum
Daten-Repository. Jeder Daten-Snapshot nennt den Schlüssel-Snapshot, zu dem er
gehört, und eine Wiederherstellung nimmt genau diesen.

Die [Seite „Sicherungen“](/docs/operations/backup#the-backup-page-in-the-console)
der Konsole und die Sicherungen der Installer bleiben, wie sie sind. Die
Wiederherstellung von außerhalb ist für den Fall, dass der ganze Server
verloren ist.

## Was du brauchst {#what-you-need}

- restic 0.18 oder neuer auf dem Server und auf dem Rechner, auf dem du
  wiederherstellst. Die Sicherung lehnt ein älteres restic ab, etwa das Paket
  0.17 von Ubuntu und Debian, bevor sie etwas schreibt. Nimm die Binary aus
  [den Releases von restic](https://github.com/restic/restic/releases), wenn
  das Paket deines Systems älter ist.
- Mit PostgreSQL `pg_dump` in der PostgreSQL-Version des Servers oder neuer, auf
  dem Server. Die Wiederherstellung braucht keine Werkzeuge von PostgreSQL.
- Zwei Orte für Repositorys, am besten bei zwei Speicherdiensten oder
  wenigstens in zwei Konten: restic schreibt auf S3-kompatiblen Speicher,
  SFTP, seinen REST-Server und andere. Jedes Repository bekommt ein eigenes
  Passwort und eigene Zugangsdaten.
- Einen sicheren Ort außerhalb des Servers, etwa einen Passwortmanager, für
  beide Adressen der Repositorys, beide Passwörter und den Weg in die
  Speicherkonten. Ohne sie kann niemand wiederherstellen.

## Die tägliche Sicherung einrichten {#set-up-the-daily-backup}

Die Schritte gelten für eine Linux-Installation mit den Ordnern des
Installers, die als Konto `neodesk` läuft. Führe sie als root aus.

1. Lege den Ordner für die privaten Dateien an und eine env-Datei pro
   Repository. Beide nutzen dieselben Namen mit eigenen Werten. Für das
   Daten-Repository bei einem S3-kompatiblen Dienst:

   ```bash
   sudo install -d -m 0750 -o root -g neodesk /etc/neodesk/private
   sudo tee /etc/neodesk/private/data-repository.env >/dev/null <<'EOF'
   RESTIC_REPOSITORY=s3:https://<storage-host>/<bucket>/production
   RESTIC_PASSWORD_FILE=/etc/neodesk/private/data-repository.password
   AWS_ACCESS_KEY_ID=<access-key>
   AWS_SECRET_ACCESS_KEY=<secret-key>
   AWS_DEFAULT_REGION=<region>
   EOF
   ```

   Setz die Adresse des Speicherdienstes und einen Bucket für die Daten für
   `<storage-host>` und `<bucket>` ein, die Zugangsdaten des Daten-Repositorys
   für `<access-key>` und `<secret-key>` und die Region des Speichers für
   `<region>`. Schreib `key-repository.env` genauso, mit dem anderen Repository, dem
   anderen Speicherkonto und `key-repository.password`. Schreib jedes Passwort
   in seine Datei und lass das Konto `neodesk` die Dateien lesen:

   ```bash
   sudo chown root:neodesk /etc/neodesk/private/*
   sudo chmod 0640 /etc/neodesk/private/*
   ```

2. Leg jedes Repository einmal an:

   ```bash
   sudo bash -c 'set -a; . /etc/neodesk/private/data-repository.env; restic init'
   sudo bash -c 'set -a; . /etc/neodesk/private/key-repository.env; restic init'
   ```

3. Schreib `/etc/neodesk/offsite.json`. `installation` ist ein Name für
   diesen Server; die Wiederherstellung fragt nach demselben.

   ```json
   {
     "installation": "production",
     "data_repository_env": "/etc/neodesk/private/data-repository.env",
     "key_repository_env": "/etc/neodesk/private/key-repository.env",
     "staging_directory": "/var/lib/neodesk-offsite",
     "configuration_files": [],
     "environment_keys": []
   }
   ```

   | Schlüssel | Was er ist |
   |---|---|
   | `installation` | Der Name dieses Servers in den Repositorys. |
   | `data_repository_env`, `key_repository_env` | Die env-Dateien aus Schritt 1, mit absoluten Pfaden. |
   | `staging_directory` | Wo die Sicherung ihre Kopie ablegt, bevor restic sie nimmt. Der Ordner muss existieren und Platz für Datenbank und Aufzeichnungen haben; das Konto der Sicherung kann lesen, was darin liegt, bis die Sicherung fertig ist, also leg ihn auf ein verschlüsseltes Volume. Ohne Angabe der temporäre Ordner des Systems. |
   | `configuration_files` | Absolute Pfade weiterer Dateien, die mitgesichert werden, etwa die Konfiguration eines Reverse Proxys. Eine Wiederherstellung legt sie unter `deployment/` ab. |
   | `environment_keys` | Namen von Variablen aus der Umgebung des Servers, die neben seiner env-Datei mitgesichert werden. |

4. Prüfe die beiden systemd-Units. Der Installer ab 4.0.0-rc.3 schreibt sie
   bei jeder Installation und jedem Update nach `/etc/systemd/system`, mit den
   Pfaden der Installation und mit ausgeschaltetem Timer. Das zeigt sie:

   ```bash
   systemctl cat neodesk-offsite-backup.service neodesk-offsite-backup.timer
   ```

   Eine Installation, die von 4.0.0-rc.2 oder älter aktualisiert wurde, hat
   sie noch nicht, weil dieses Update noch den alten Installer ausgeführt hat.
   Führe das Update noch einmal aus:

   ```bash
   sudo neodesk-setup --update
   ```

   Oder hol sie aus `deploy/systemd/` des Tags des Release:

   ```bash
   v={{VERSION}}
   for f in neodesk-offsite-backup.service neodesk-offsite-backup.timer; do
     sudo curl -fsSL -o /etc/systemd/system/$f \
       https://raw.githubusercontent.com/neo-stk/neodesk/v$v/deploy/systemd/$f
   done
   ```

   Der Dienst läuft als `neodesk` in `/opt/neodesk` und liest die env-Datei
   `/opt/NeoDeskConsole/.env`, wo der Linux-Installer sie ablegt. Eine
   Installation mit anderen Pfaden: setze `NEODESK_ENV_FILE` in
   `/etc/neodesk/offsite-source.env`, das der Dienst nach seinen eigenen
   Einstellungen liest:

   ```bash
   echo 'NEODESK_ENV_FILE=/opt/NeoDeskConsole/.env' | sudo tee /etc/neodesk/offsite-source.env
   ```

5. Starte die erste Sicherung, such die ID des Snapshots in ihrem Log und
   schalte dann den Timer ein:

   ```bash
   sudo systemctl daemon-reload
   sudo systemctl start neodesk-offsite-backup.service
   sudo journalctl -u neodesk-offsite-backup.service -n 25
   sudo systemctl enable --now neodesk-offsite-backup.timer
   ```

Der Timer startet die Sicherung jeden Tag gegen 02:00 UTC und holt einen Lauf
nach, den er verpasst hat, während der Server aus war. Die Sicherung läuft,
während NeoDesk arbeitet. Eine Aufzeichnung, die gelöscht wird, während die
Sicherung sie kopiert, kann den Lauf scheitern lassen; der nächste Lauf nimmt
sie wieder mit, und die Snapshots davor bleiben.

Mit Docker oder Kubernetes führst du denselben Befehl einmal am Tag als eigenen
Job aus: das Image des Servers mit restic dazu, die Umgebung des Servers, sein
Daten-Volume und die Verbindung zur Datenbank, und die beiden env-Dateien. Lass
einen gescheiterten oder ausgefallenen Lauf jemanden alarmieren.

Wenn du alte Snapshots mit `restic forget` aufräumst, behalte jeden
Schlüssel-Snapshot, den ein Daten-Snapshot nennt, den du behältst. Jeder
Daten-Snapshot nennt ihn als `key_snapshot` in
`/neodesk-recovery/recovery.json`.

## Auf einem frischen Server wiederherstellen {#restore-on-a-fresh-server}

1. Installiere dieselbe NeoDesk-Version wie auf dem verlorenen Server und restic. Hol die beiden env-Dateien der
   Repositorys und ihre Passwörter von deinem sicheren Ort zurück und schreib
   `offsite.json` mit derselben `installation` wie vorher.
2. Für PostgreSQL leg eine leere Datenbank für NeoDesk an und gib ihre Adresse
   in `NEODESK_RESTORE_DATABASE_URL` oder mit `--db` an. Die
   Wiederherstellung lädt den Dump in einer Transaktion. SQLite kommt als
   Datei im Zielordner zurück.
3. Stelle in einen neuen Ordner mit genug Platz wieder her. Leg vorher den Ordner
   darüber für das Konto `neodesk` an:

   ```bash
   sudo install -d -o neodesk -g neodesk -m 700 /srv/neodesk-restore
   sudo -u neodesk /opt/neodesk/neodesk-server restore --offsite /etc/neodesk/offsite.json \
     --target /srv/neodesk-restore/recovered
   ```

   Ohne `--snapshot` nimmt der Befehl die neueste vollständige Sicherung;
   `--snapshot` mit der vollen ID, die eine Sicherung ausgegeben hat, nimmt
   diese.

   Der Ordner bekommt `server/` mit der Datenbank, dem Schlüsselpaar und den
   anderen Schlüsseldateien, `console/.env`, die Ordner `data/` und `config/`
   der Konsole und `recovery.json`, das die Snapshots nennt, aus denen er
   stammt.
4. Der Befehl gibt den Pfad der wiederhergestellten `console/.env` aus, deren
   Pfade schon in den neuen Ordner zeigen. Prüfe darin die Adressen äußerer
   Dienste und starte den Server dann mit `NEODESK_ENV_FILE` auf diese Datei
   und dem wiederhergestellten Ordner `server/` als Arbeitsverzeichnis.
5. Prüfe ihn: Spiel unter [Aufzeichnungen](/docs/console/recordings) eine
   Aufzeichnung ab, eine aus S3, falls du welche hattest, und verbinde dich
   mit einem Testgerät, für das ein Passwort gespeichert ist.

Der wiederhergestellte Server spielt die Aufzeichnungen von seiner eigenen
Platte ab, auch die aus S3, und legt neue Aufzeichnungen dort ab, bis du den
[Speicher der Aufzeichnungen](/docs/console/settings/recordings) änderst. Zum
Üben stell auf einem Rechner wieder her, den Clients im Betrieb nicht
erreichen und der keinen Zugriff auf den ursprünglichen Bucket hat.
