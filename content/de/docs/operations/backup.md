---
title: Backup und Wiederherstellung
description: Was du je Installationsart sicherst, was die Konsole sichert, kalte Backups der Docker-Volumes, das Wiederherstellen und warum die Schlüsseldatei zählt.
order: 6
---

Eine NeoDesk-Installation hält ihren Zustand in einer Datenbank und in einigen Dateien daneben. Diese Seite listet sie für jede Installationsart auf, erklärt, was die Seite **Sicherungen** der Konsole speichert, und zeigt, wie du eine vollständige Kopie anlegst und wiederherstellst. Für eine tägliche verschlüsselte Kopie auf Speicher abseits des Servers, mit den Aufzeichnungen, siehe [Wiederherstellung von außerhalb](/docs/operations/backup/offsite-recovery).

## Warum die Schlüsseldatei zählt {#why-the-key-file-matters}

Die Identität des Servers ist sein Ed25519-Schlüsselpaar, `id_ed25519` und `id_ed25519.pub`. Die öffentliche Hälfte ist der **Schlüssel**, den jeder RustDesk-Client in seinen Netzwerkeinstellungen hat, und die Clients prüfen ihn bei jeder Verbindung. Findet der Server beim Start keine Schlüsseldatei, erzeugt er ohne Rückfrage ein neues Paar. Danach braucht jeder Client den neuen Schlüssel, bevor er sich wieder verbindet.

Sichere die Schlüsseldateien deshalb zusammen mit der Datenbank, und stelle beide gemeinsam wieder her. Eine Datenbank ohne ihre Schlüssel gibt dir deine Geräte und Konten zurück, aber nicht deine Clients.

`.device_vault_key` liegt im selben Ordner wie das Schlüsselpaar und enthält den Schlüssel der Angaben für die [gespeicherte Anmeldung](/docs/console/saved-sign-in) und der Gerätepasswörter, die Organisationen in ihrem Adressbuch speichern. Der Server legt die Datei beim ersten Start an. Weder die vollständige Sicherung der Konsole noch die Backups der Installer für Linux und Windows enthalten sie, damit ein Backup allein diese Passwörter nicht öffnet. Das Backup des Docker-Skripts enthält sie, weil es das ganze Daten-Volume kopiert. Ziehst du mit dem Server um, kopiere die Datei mit den Daten. Ein Server ohne sie erzeugt einen neuen Schlüssel, und die Angaben der gespeicherten Anmeldung und die Gerätepasswörter im Adressbuch müssen neu gespeichert werden. Bewahre die Datei so sicher auf wie das Schlüsselpaar: Die Datei und eine Kopie der Datenbank öffnen zusammen die Passwörter.

Mehrere Server einer Installation brauchen dieselbe `.device_vault_key`. Haben sie verschiedene, steht das im Dashboard unter **Benötigt Aufmerksamkeit**. Ein Passwort öffnet sich nur mit der Datei, mit der es gespeichert wurde. Ersetze deshalb keine Datei, von der du keine Kopie hast. So kommt eine Datei auf alle Server:

1. Kopiere die `.device_vault_key` jedes Servers an einen sicheren Ort, mit dem Namen des Servers.
2. Finde die Datei, die bleibt. Lass immer nur einen Server laufen, stoppe die anderen und öffne **Gespeicherte Anmeldung** bei einem Computer, der eine hat. Mit der richtigen Datei zeigt das Fenster den Kontonamen. Ein Passwort, das du in der Konsole gesetzt hast, zeigt **Passwort anzeigen** nur mit der richtigen Datei an.
3. Stoppe alle Server, leg diese Datei auf jeden und starte sie wieder.
4. Passwörter, die mit einer anderen Datei gespeichert wurden, musst du neu speichern. Die Gerätepasswörter kannst du vorher noch nachsehen, wenn du einen Server mit der Kopie dieser Datei startest.

Behalte die Kopien, bis jedes Passwort wieder funktioniert.

`.integrations_key` im selben Ordner enthält den Schlüssel der Geheimnisse der Integrationen: die Signaturgeheimnisse der Webhooks und die Tokens und Passwörter der anderen Integrationen. Die Backups behandeln die Datei wie `.device_vault_key`: Die vollständige Sicherung der Konsole und die Backups der Installer für Linux und Windows lassen sie weg, das Backup des Docker-Skripts enthält sie mit dem Daten-Volume. Ein Server ohne sie erzeugt einen neuen Schlüssel, und die Geheimnisse aller Integrationen müssen neu eingegeben werden. Kopiere sie mit, wenn du mit dem Server umziehst, und bewahre sie so sicher auf wie das Schlüsselpaar.

`mesh_agent_server.pem` funktioniert für Mesh-Agents genauso. Ihre `.msh`-Dateien nennen den Server über eine ID, die aus dem Schlüssel dieser Datei entsteht. Fehlt die Datei beim Start, erzeugt der Server eine neue, und die ID ändert sich. Agents, die mit der alten `.msh`-Datei eingerichtet wurden, akzeptieren den Server dann nicht mehr und müssen mit einer neuen Datei neu installiert werden.

## Was du sichern musst {#what-to-back-up}

Docker speichert die Server- und Konsolendaten in benannten Volumes:

| Volume | Pfad im Container | Inhalt |
|---|---|---|
| `neodesk-data` | `/opt/neodesk/data` | Die SQLite-Datenbank `db_v2.sqlite3`, das Schlüsselpaar, der API-Schlüssel `.api_key`, `mesh_agent_server.pem`, der Schlüssel für die gespeicherten RDP- und VNC-Passwörter `.remote_target_vault_key`, der Schlüssel der gespeicherten Anmeldung und der Gerätepasswörter im Adressbuch `.device_vault_key`, der Schlüssel der Geheimnisse der Integrationen `.integrations_key` und das erste Admin-Passwort `.admin_credentials`, bis der Admin es ändert |
| `neodesk-console-data` | `/app/data` | Das Sitzungsgeheimnis, hochgeladene Bilder und Schriften, die öffentlichen Client-Endpunkte, Chat-Dateien und Ticket-Anhänge, die eigenen Backups der Konsole |
| `neodesk-postgres-data` | `/var/lib/postgresql/data` | Die Datenbank, wenn du PostgreSQL nutzt |

Das Volume `neodesk-cli` enthält die Anmeldung der Kommandozeile, das API-Token eines Admins. Lass es aus Backups heraus, wie `neodesk-docker.sh backup` und die Backups der Konsole es tun. Melde dich nach einer Wiederherstellung [neu an](/docs/command-line/neodesk#sign-in).

Bis 3.6.0-rc.4 war das Daten-Volume unter `/opt/rustdesk` eingebunden. Das Update auf 3.6.0-rc.5 verlegt den Einhängepunkt; die Daten bleiben im selben Volume.

Sichere außerdem die Datei `.env` neben der Compose-Datei und `docker-compose.override.yml`, falls du eine angelegt hast. Die Compose-Datei benennt die Volumes selbst, deshalb hängen die Namen nicht vom Ordner ab; `docker volume ls` listet sie auf. Nur `docker-compose.single.yml`, das das Image aus dem Repository baut, setzt den Namen seines Ordners, `install`, davor, sein Daten-Volume heißt also `install_neodesk-data`; siehe [Installation mit Docker](/docs/getting-started/docker#build-the-image-from-the-repository).

Eine Linux-Installation mit den Standardordnern des Installers:

| Pfad | Inhalt |
|---|---|
| `/opt/neodesk` | Das Binary, die SQLite-Datenbank, das Schlüsselpaar, `.device_vault_key`, `.integrations_key`, der API-Schlüssel, `ssl/` mit den Zertifikaten, `mesh_agent_server.pem` |
| `/opt/NeoDeskConsole` | Die env-Datei `.env` und der Ordner `data/` der Konsole |
| `/etc/systemd/system/neodesk-server.service` | Der Dienst mit seinen Argumenten |

Eine Windows-Installation nutzt `C:\NeoDesk` und `C:\NeoDeskConsole` auf dieselbe Weise. Unter Linux und Windows enthält die env-Datei den Schlüssel für die gespeicherten RDP- und VNC-Passwörter, `REMOTE_TARGET_VAULT_KEY`. Mit PostgreSQL sicherst du die Datenbank wie unter [PostgreSQL](/docs/operations/postgresql#back-up-the-database) beschrieben, und die Ordner ebenfalls.

## Die Seite „Sicherungen“ in der Konsole {#the-backup-page-in-the-console}

**Einstellungen**, **Sicherungen und Updates**, **Sicherungen** erstellt Backups, während der Server läuft. Die Links oben auf der Seite springen zu ihren Teilen: **Sicherung erstellen**, **Geplante Sicherungen**, **Vor Updates**, **Aus einer Sicherung wiederherstellen** und **Was eine Sicherung jetzt enthält**.

![Die Seite Sicherungen mit Sicherung erstellen, Geplante Sicherungen und Vor Updates](shot:backups)

Eine vollständige Sicherung enthält jedes Geheimnis des Servers. Deshalb dürfen nur Konten mit der Rolle Super-Admin oder Administrator eine herunterladen, wiederherstellen oder planen oder ihren Ordner testen. Andere Konten mit **Servereinstellungen ändern**, etwa Serveradministratoren, sehen die Update-Sicherungen (ohne sie wiederherzustellen) und was eine Sicherung enthält; die Seite sagt ihnen, dass nur ein Super-Admin vollständige Sicherungen herunterladen, planen oder wiederherstellen kann, und der Server lehnt die Anfragen mit „Nur ein Super-Admin kann ein vollständiges Backup herunterladen, wiederherstellen oder senden: Es enthält alle Secrets des Servers“ ab.

**Sicherung herunterladen** unter **Sicherung erstellen** speichert eine `.tar.gz`-Datei auf deinem Computer mit:

- einem Dump der Anwendungstabellen außer `server_private`, unter SQLite wie unter PostgreSQL,
- unter SQLite einer konsistenten Kopie der Datenbankdatei ohne die Zeilen aus `server_private`,
- dem Schlüsselpaar, dem API-Schlüssel, `mesh_agent_server.pem` und dem Steuerzertifikat der Relay-Knoten, `node_control.crt` mit `node_control.key`,
- dem Sitzungsgeheimnis der Konsole, hochgeladenen Bildern, installierten Schriften, Chat-Dateien und Ticket-Anhängen,
- den öffentlichen Client-Endpunkten, die in der Konsole gespeichert sind,
- dem TLS-Zertifikat der Konsole, seinem Schlüssel und seiner CA-Datei, wenn `SSL_CERT_PATH` und die übrigen Variablen sie nennen,
- der `.env` der Konsole, wenn ihr Ordner eine hat (eine Docker-Installation hat keine),
- einer Übersicht über die Geräte, die Sperrliste und die letzten Audit-Ereignisse.

Die Compose-Dateien, die systemd-Unit, `.device_vault_key` und `.integrations_key` sind nicht darin, und unter Docker auch nicht `.remote_target_vault_key`. Bewahre von diesen Dateien eine Kopie auf, sonst lassen sich die Angaben der gespeicherten Anmeldung, die Gerätepasswörter im Adressbuch, die Geheimnisse der Integrationen und die gespeicherten RDP- und VNC-Passwörter nach einer Wiederherstellung auf einem neuen Server oder Volume nicht mehr lesen. Das Archiv enthält Geheimnisse: die Schlüssel, Passwort-Hashes und die Geheimnisse der Zwei-Faktor-Anmeldung. Bewahre es auf wie ein Passwort.

**Jetzt sichern** schreibt dasselbe Archiv stattdessen auf dem Server, in den Ordner der geplanten Sicherungen, und löscht die ältesten über **Geplante Sicherungen behalten** hinaus.

Lässt sich während einer Sicherung eine Tabelle oder Datei nicht lesen, brechen **Sicherung herunterladen** und eine Sicherung vor einem Update ab und nennen, was nicht lesbar war (**Sicherung herunterladen** verweist auf **Jetzt sichern**, um den Rest auf dem Server zu speichern; auf **Updates** kannst du **Vor dem Update eine Sicherung erstellen** ausschalten, um ohne Sicherung zu aktualisieren). **Jetzt sichern** und geplante Sicherungen speichern den Rest trotzdem auf dem Server mit `-incomplete.tar.gz` am Ende des Dateinamens und nennen, was fehlt. Die Aufbewahrung behält die neuesten **Geplante Sicherungen behalten** vollständigen Sicherungen plus die neueste unvollständige: Eine unvollständige oder beschädigte Sicherung führt nie dazu, dass eine vollständige gelöscht wird.

**Was eine Sicherung jetzt enthält** am Ende der Seite listet, was eine Sicherung dieses Servers enthielte und was sie weglässt, mit dem Grund für jeden weggelassenen Teil, und zählt Benutzer, Einstellungen, Ordner, Gruppen, Zugriffsrichtlinien und hochgeladene Bilder.

### Geplante Sicherungen {#scheduled-backups}

Hake unter **Geplante Sicherungen** **Sicherungen nach Zeitplan erstellen** an und klicke in der Leiste unten auf **Änderungen speichern**. Der Server erstellt dann dasselbe Archiv selbst:

- **Wie oft**: jede Stunde, alle 6, 12 oder 24 Stunden oder jede Woche. Tägliche und wöchentliche Sicherungen können zu einer **Uhrzeit** in der Zeitzone des Servers laufen; mit **Keine feste Uhrzeit** und bei den anderen Werten läuft die erste Sicherung innerhalb weniger Minuten, und die nächste zählt ab der letzten.
- **Geplante Sicherungen behalten**: von 1 bis 365, 7, solange du nichts änderst. Nach jeder Sicherung werden die ältesten über dieser Zahl gelöscht.
- **Wo speichern**: **Der NeoDesk-Datenordner** (`scheduled-backups` im Datenordner der Konsole) oder **Ein Ordner auf dem Server**, mit seinem vollständigen Pfad unter **Ordner auf dem Server**. **Ordner testen** prüft, ob der Server dort schreiben kann.

Jedes Archiv wird nach dem Schreiben geprüft und bekommt seinen SHA-256-Hash in einer Datei daneben. Die Gruppe zeigt, wann die letzte geplante Sicherung lief und ob sie fehlgeschlagen oder unvollständig war, zusammen mit dem, was nicht lesbar war. Unter Docker liegt der NeoDesk-Datenordner im Volume `neodesk-console-data` und schützt dich deshalb nicht davor, das Volume zu verlieren. Wähle dann **Ein Ordner auf dem Server** auf einer anderen Platte oder einer Netzwerkfreigabe. Der Pfad muss absolut sein und darf weder das Wurzelverzeichnis einer Platte noch der Ordner der Konsole selbst sein.

### Sicherungen vor Updates {#backups-before-updates}

Jede Installation über die [Seite Updates](/docs/operations/updating#the-updates-page-in-the-console) der Konsole speichert die Dateien, die sie ersetzt. **Vor Updates** listet diese Update-Sicherungen; ein Super-Admin oder Administrator kann sie mit **Diese Dateien wiederherstellen** zurückholen. **Update-Sicherungen behalten** speichert eine Anzahl von 0 bis 1000. Solange du keine Anzahl speicherst, gilt `BACKUP_RETENTION_COUNT`. Bei 0 oder ohne Angabe bleiben alle Sicherungen. Das Limit greift beim nächsten Update. Sind es mehr, löscht **Ältere Update-Sicherungen löschen…** am Ende der Seite die ältesten sofort. Diese Sicherungen enthalten nur die ersetzten Dateien, nicht die Daten.

### Auf eine Netzwerkfreigabe sichern {#back-up-to-a-network-share}

Die Konsole schreibt in einen Ordner, binde die Freigabe deshalb zuerst auf dem Server ein. Für eine SMB-Freigabe unter Linux installierst du `cifs-utils`, legst den Ordner an und schreibst die Zugangsdaten in eine Datei, die nur root lesen kann:

```bash
sudo apt install cifs-utils
sudo mkdir -p /mnt/neodesk-backups
sudo install -m 600 /dev/null /root/.neodesk-smb
sudoedit /root/.neodesk-smb
```

Die Datei enthält zwei Zeilen, `username=...` und `password=...`. Füge dann diese Zeile in `/etc/fstab` ein, damit die Freigabe bei jedem Systemstart eingebunden wird und das Dienstkonto `neodesk` darauf schreiben darf. Setze für `<nas-address>` den Hostnamen oder die Adresse des NAS ein:

```fstab
//<nas-address>/backups /mnt/neodesk-backups cifs credentials=/root/.neodesk-smb,uid=neodesk,gid=neodesk,file_mode=0600,dir_mode=0700,_netdev 0 0
```

Binde sie ein:

```bash
sudo mount /mnt/neodesk-backups
```

Wähle in der Konsole unter **Wo speichern** **Ein Ordner auf dem Server** und gib `/mnt/neodesk-backups` als **Ordner auf dem Server** ein.

Unter Docker liegt der Pfad im Container. Binde die Freigabe auf dem Host genauso ein, mit `uid=10001,gid=10001` (oder deinen Werten für `PUID` und `PGID`) statt `neodesk`, und gib dem Container den Ordner in `docker-compose.override.yml` neben `docker-compose.yml`. Docker Compose liest diese Datei zusammen mit der Compose-Datei, und das Installationsskript lässt sie in Ruhe, wenn es `docker-compose.yml` aktualisiert:

```yaml
services:
  neodesk:
    volumes:
      - /mnt/neodesk-backups:/backups
```

Erstelle den Container in diesem Ordner neu:

```bash
docker compose up -d
```

Gib dann `/backups` als **Ordner auf dem Server** ein.

Unter Windows funktioniert auch ein UNC-Pfad wie `\\<nas-address>\backups`, wenn das Konto, unter dem der Dienst läuft, dort schreiben darf.

## Eine Sicherung aus 4.3.4 oder älter prüfen {#check-a-backup-from-434-or-older}

Vollständigen Sicherungen der Versionen 3.6.0 bis 4.3.4 können Tabellen fehlen, auch Konten und Geräte, obwohl sie sich als vollständig melden. Das passierte, wenn PostgreSQL während der Sicherung neu startete oder nicht erreichbar war, und in jeder Sicherung, wenn sich eine Tabelle nicht lesen ließ. Ab 4.3.5 meldet eine solche Sicherung nie Erfolg: Downloads und Sicherungen vor Updates brechen ab und nennen, was fehlschlug, und ab 4.3.7 speichern geplante Sicherungen den Rest als `-incomplete.tar.gz`, während vollständige Sicherungen erhalten bleiben. Erstelle nach dem Update eine neue und prüfe die älteren, die du behalten willst. Für `FILE` setzt du den Pfad der Sicherung ein:

```sh
# Linux
tar -xzOf FILE console/data.json | tr '{' '\n' | grep -oE '"(audit_log|peers|users)":\[$'
```

```sh
# Docker, alle geplanten Sicherungen, im Ordner mit docker-compose.yml
docker compose exec -T -u neodesk neodesk sh -c 'cd /app/data/scheduled-backups && for f in *.tar.gz; do echo "$f" $(tar -xzOf $f console/data.json | tr "{" "\n" | grep -oE "\"(audit_log|peers|users)\":\[$"); done'
```

```powershell
# Windows PowerShell
tar -xzOf FILE console/data.json | Select-String '"(audit_log|peers|users)":\[\{' -AllMatches | % { $_.Matches.Value }
```

Eine vollständige Sicherung gibt `audit_log`, `peers` und `users` aus. Ohne Geräte fehlt auch `peers`. Der Befehl sieht sich drei von rund 200 Tabellen an.

## Kaltes Backup einer Docker-Installation {#cold-backup-of-a-docker-install}

Stoppe NeoDesk vor dem Kopieren, damit die Dateien zur Datenbank passen.

### Skriptinstallation {#script-install}

Starte das Backup des Skripts:

```bash
sudo bash /opt/neodesk/docker/neodesk-docker.sh backup
```

Das Skript stoppt den Container `neodesk`, sichert beide Daten-Volumes in einer `.tar.gz` unter `/opt/neodesk/docker/backups` (nur für root lesbar), kopiert `.env`, `docker-compose.yml` und gegebenenfalls `docker-compose.override.yml` daneben und startet einen selbst gestoppten Container wieder. Es behält die letzten fünf Backups.

- Prüfe, ob die passenden Kopien von `.env`, `docker-compose.yml` und einer von dir verwendeten Override-Datei im Backup-Ordner liegen, denn beim Kopieren bricht das Skript nicht ab. Kopiere alle Dateien mit demselben Zeitstempel gemeinsam auf einen anderen Rechner.
- Prüfe beim mitgelieferten PostgreSQL, ob die passende Datei `.postgres.sql.gz` vorliegt.
- Stoppe NeoDesk bei einer externen Datenbank selbst (`docker compose stop neodesk`) und lass es gestoppt, bis sowohl das Skript-Backup als auch das Datenbank-Backup fertig sind. Starte NeoDesk danach wieder und prüfe, ob es läuft:

  ```bash
  docker compose start neodesk &&
  docker compose ps
  ```
- Schlägt das Skript fehl (etwa bei voller Platte), löscht es das unvollständige Archiv und behält frühere Backups. Prüfe mit `docker compose ps`, ob NeoDesk wieder läuft.

Diese Backups erscheinen nicht unter **Einstellungen**, **Sicherungen und Updates**, **Sicherungen** in der Konsole und haken den Schritt **Sicherung erstellen** der Einrichtungsanleitung nicht ab. Siehe [Installation mit Docker](/docs/getting-started/docker#other-commands-of-the-script).

### Manuelles Backup {#manual-backup}

Arbeite im Compose-Ordner mit dem Konto, das diese Docker-Installation verwaltet.

1. Prüfe vor dem Stoppen, welche Container laufen und welche Volumes sie verwenden. Setze überall deine tatsächlichen Volume-Namen ein, wenn sie abweichen (zum Beispiel `install_neodesk-data`, wenn du aus dem Repository baust):

   ```bash
   docker compose ps &&
   docker volume inspect neodesk-data neodesk-console-data >/dev/null
   ```

   Du solltest deine laufenden Container sehen und keinen Fehler von `docker volume inspect`. Fehlt ein Name, prüfe zuerst `docker compose config --volumes`. Ein falscher Name bei `docker run -v` legt ein neues leeres Volume an.

2. Lege für jedes Backup einen neuen, leeren Ordner an, damit du kein früheres Backup überschreibst:

   ```bash
   dir="backup-$(date +%Y%m%d-%H%M%S)"
   mkdir "$dir"
   ```

   Es erscheint keine Ausgabe, und der neue Ordner ist da. Meldet `mkdir`, dass der Ordner schon existiert, wähle einen anderen Namen.

3. Kopiere die Compose-Dateien und die Umgebung vor dem Stoppen in diesen Ordner:

   ```bash
   cp -p docker-compose.yml "$dir/" &&
   { [ ! -f .env ] || cp -p .env "$dir/"; } &&
   { [ ! -f docker-compose.override.yml ] || cp -p docker-compose.override.yml "$dir/"; }
   ```

   Es erscheinen keine Fehler, und die Kopien liegen in `$dir`.

4. Stoppe NeoDesk und archiviere beide Daten-Volumes nach `$dir`:

   ```bash
   (
     set -e
     docker compose stop
     docker run --rm -v neodesk-data:/data:ro -v "$PWD/$dir":/backup alpine:3.22 tar czf /backup/neodesk-data.tar.gz -C /data .
     docker run --rm -v neodesk-console-data:/data:ro -v "$PWD/$dir":/backup alpine:3.22 tar czf /backup/console-data.tar.gz -C /data .
   )
   ```

   Die Container stoppen, und beide `.tar.gz`-Dateien entstehen ohne Fehler in `$dir`. Schlägt das Kopieren fehl (etwa bei voller Platte), behalte die letzte vollständige Sicherung, entferne bei Bedarf das unvollständige `$dir` und starte NeoDesk wieder:

   ```bash
   docker compose start &&
   docker compose ps
   ```

5. Sichere bei PostgreSQL die Datenbank, bevor du NeoDesk wieder startest. Für das gestoppte mitgelieferte PostgreSQL-Volume:

   ```bash
   docker volume inspect neodesk-postgres-data >/dev/null &&
   docker run --rm -v neodesk-postgres-data:/data:ro -v "$PWD/$dir":/backup alpine:3.22 tar czf /backup/postgres-data.tar.gz -C /data .
   ```

   Alternativ startest du nur PostgreSQL (`docker compose up -d --wait postgres`) und nutzt [`pg_dump`](/docs/operations/postgresql#back-up-the-database), während NeoDesk gestoppt bleibt. Sichere eine externe Datenbank jetzt, solange NeoDesk gestoppt ist.

6. Starte NeoDesk wieder und prüfe, ob es läuft und die neuen Archive lesbar sind:

   ```bash
   docker compose start &&
   docker compose ps &&
   gzip -t "$dir"/neodesk-data.tar.gz "$dir"/console-data.tar.gz
   ```

   `neodesk` (und bei Bedarf `postgres`) sollte als `Up` und „healthy“ erscheinen, und `gzip -t` gibt keinen Fehler aus. Behalte das vorherige Backup, bis diese Prüfung besteht.

## Kaltes Backup einer Linux-Installation {#cold-backup-of-a-linux-install}

1. Wähle einen neuen Dateinamen, damit du kein früheres Backup überschreibst, und prüfe, dass er noch frei ist:

   ```bash
   file="/root/neodesk-backup-$(date +%Y%m%d-%H%M%S).tar.gz"
   sudo test ! -e "$file" && echo "$file"
   ```

   Der Pfad wird ausgegeben. Schlägt `test` fehl, wähle einen anderen Namen.

2. Stoppe `neodesk-server` und archiviere seine Ordner und die Dienstdatei. Sichere bei PostgreSQL vor dem Neustart auch [die Datenbank](/docs/operations/postgresql#back-up-the-database):

   ```bash
   sudo systemctl stop neodesk-server &&
   sudo tar czf "$file" /opt/neodesk /opt/NeoDeskConsole /etc/systemd/system/neodesk-server.service
   ```

   Es erscheinen keine Fehler (den Hinweis `tar: Removing leading '/' from member names` kannst du ignorieren). Schlägt das Archivieren fehl (etwa bei voller Platte), lösche das unvollständige `$file`, behalte das vorherige Backup und starte den Dienst wieder:

   ```bash
   sudo systemctl start neodesk-server
   ```

3. Starte den Dienst wieder und prüfe Dienst und Archiv:

   ```bash
   sudo systemctl start neodesk-server &&
   sudo systemctl status neodesk-server --no-pager &&
   sudo gzip -t "$file"
   ```

   Der Dienst zeigt `active (running)`, und `gzip -t` meldet keinen Fehler.

Der Menüpunkt **Backup** des Installers, den jedes Update als Erstes ausführt, funktioniert bei laufendem Server. Er schreibt `/opt/neodesk-backups/neodesk_backup_<time>.tar.gz` mit demselben Archiv wie **Sicherung herunterladen** auf der Seite **Sicherungen** der Konsole (unter SQLite wie unter PostgreSQL) und dazu eine Kopie des Schlüsselpaars, des API-Schlüssels und von `.admin_credentials`. Die systemd-Unit, `.device_vault_key` und `.integrations_key` lässt er weg. Nur root kann die Backups lesen: Der Ordner hat 0700 und jedes Archiv 0600. Die neuesten fünf bleiben, ältere werden entfernt; `BACKUP_KEEP=<number>` in der Umgebung des Installers behält eine andere Zahl, `BACKUP_KEEP=0` alle. Ein Backup ohne die ganze Datenbank hat `-incomplete` im Namen, bricht das Update ab und zählt für diese Zahl nicht. Ein Update, das das Release schon installiert vorfindet, macht kein Backup. Bis 3.6.0-rc.4 landeten die Backups in `/opt/rustdesk-backups`; der erste Lauf des neuen Installers als root verschiebt sie nach `/opt/neodesk-backups`. Unter Windows schreibt derselbe Menüpunkt eine ZIP-Datei nach `C:\NeoDesk-Backups`, die nur Administratoren und SYSTEM öffnen können.

Um unter Linux zu aktualisieren, obwohl das Backup fehlschlägt, öffne den Installer und wähle **Repair installation**, **Repair binaries**. Das setzt das neueste Release ein und fragt, wenn das Backup wieder fehlschlägt, ob es ohne weitergehen soll:

```bash
sudo neodesk-setup
```

## Wiederherstellen {#restore}

### Über die Seite „Sicherungen“ {#from-the-backup-page}

**Aus einer Sicherung wiederherstellen** hat drei Schritte. Wähle als **Sicherungsdatei** eine `.tar.gz`, die auf dieser Seite erstellt wurde (oder eine ältere `.json`-Einstellungsdatei), hake an, was du wiederherstellen willst, und klicke auf **Prüfen und wiederherstellen…**. Der Server prüft das Archiv zuerst: Ist die Sicherung unvollständig oder fehlen Tabellen (etwa Tabellen, die erst eine neuere Version gebracht hat), nennt der Dialog diese Tabellen und behält, was dieser Server dort hat, statt sie zu leeren. Enthält die Sicherung keine Konten, lehnt der Server die Wiederherstellung ab, bis du **Ohne Konten wiederherstellen** anhakst, denn auf einem neuen Server könnte sich danach niemand anmelden. Der Dialog nennt außerdem, was ersetzt wird, und sagt, dass verloren geht, was jetzt auf dem Server und nicht in der Sicherung ist. **Wiederherstellen** startet es. Auf der Kommandozeile prüfst du ein Archiv vor dem Wiederherstellen, mit dem Pfad des Archivs für `<backup-file>` (gib `backups restore` die Option `--allow-missing-accounts` mit, wenn das Archiv keine Konten enthält):

```bash
neodesk backups check --file <backup-file>
```

Die Teile:

- **Konsolendaten**: Benutzer, Rollen, Einstellungen, Ordner, Gruppen und die übrigen Tabellen der Datenbank, Tabelle für Tabelle ersetzt, dazu die öffentlichen Client-Endpunkte. Das gilt sofort.
- **Hochgeladene Bilder**: die hochgeladenen Bilder und die installierten Schriften. Dateien mit demselben Namen werden ersetzt.
- **Serverschlüssel und Geheimnisse**: das Schlüsselpaar, der API-Schlüssel, `mesh_agent_server.pem`, das Steuerzertifikat der Relay-Knoten, das Sitzungsgeheimnis und die TLS-Dateien der Konsole. Alle werden abgemeldet, und die Clients brauchen den Schlüssel neu, wenn das Backup von einem anderen Server stammt.
- **Umgebungsdatei (.env)**: die Ports der Konsole, die Datenbankverbindung und Geheimnisse.
- **Gerätedatenbank des Servers**: die SQLite-Datei des Servers, nur unter SQLite. Sie wird geprüft, neben die Datenbank geschrieben und beim nächsten Start an ihren Platz gesetzt.

Nach einer [Reparatur einer beschädigten Datenbank](/docs/operations/troubleshooting#a-database-table-is-damaged) gibt es außerdem **Nur die Tabellen, die die Reparatur geleert hat**. Das füllt diese Tabellen und lässt den Rest der Datenbank, wie er ist, deshalb kannst du **Konsolendaten** und **Gerätedatenbank des Servers** nicht dazu anhaken. Auf der Kommandozeile ist es `neodesk backups restore --only-emptied`.

Die letzten drei der Liste brauchen einen Neustart des Dienstes. Eine ältere `.json`-Einstellungsdatei stellt Konsoleneinstellungen, Erscheinungsbild, Geräteordner, Gruppen und Adressbücher wieder her; die Teile oben gelten für sie nicht. Eine Wiederherstellung ersetzt Daten auf diesem Server und lässt sich nicht rückgängig machen. Lade deshalb vorher ein Backup des aktuellen Stands herunter.

![Die Frage vor dem Wiederherstellen: was ersetzt wird, dass alle abgemeldet werden und was widerrufen bleibt](shot:restore-dialog)

Was das Wiederherstellen der **Konsolendaten** mit den Zugängen macht:

- **Alle werden abgemeldet,** auch du: Sitzungen der Konsole, die Anmeldungen der Apps und die Tokens der API enden. Links zum Setzen eines Passworts müssen neu verschickt werden.
- **Auf dem Server, auf dem die Sicherung entstand,** bleibt, was du seitdem widerrufen, deaktiviert, entfernt oder aufgebraucht hast: API-Tokens, Konten, Einladungen, Gerätetokens und Gastlinks. Dein eigenes Konto bleibt, wie es jetzt ist, mit Passwort und Passkeys. Seit der Sicherung gelöschte Konten kommen deaktiviert zurück, und die Seite nennt sie, damit du sie aktivieren kannst. Ein gelöschtes eigenes Konto einer Organisation kommt ohne Passwort zurück.
- **Auf einem anderen Server** ist nichts darüber bekannt, was nach der Sicherung geendet hat. Melde dich mit einem Konto und Passwort aus der Sicherung an und prüfe API-Tokens, Konten, Einladungen und Gerätetokens. Ein Klon eines Servers zählt als derselbe Server.

Kommst du mit keinem Konto aus der Sicherung hinein, setze auf dem Server mit [`reset-password`](/docs/people/users-and-roles#password-rules) ein neues Passwort.

### Ein kaltes Docker-Backup {#a-docker-cold-backup}

Öffne bei einer Skriptinstallation zuerst eine Bash als root (`sudo -i`) und wechsle nach `/opt/neodesk/docker`, bevor du die Variablen unten setzt, weil Skript-Backups nur für root lesbar sind. Verwende sonst das Konto, das diese Docker-Installation verwaltet und das Backup lesen kann, im Compose-Ordner.

Brich beim ersten Fehler ab. Behalte die bisherigen Volumes und Einstellungen, bis du dich wieder anmelden kannst und deine Geräte und Dateien siehst.

1. Setze die Variablen und prüfe vor dem Stoppen jedes Archiv und die zugehörigen Konfigurationsdateien. Ersetze bei einem Skript-Backup `20261201-020000` durch den tatsächlichen Zeitstempel (suche bei Archiven bis einschließlich 3.6.0-rc.4 nach `rustdesk/` statt `neodesk/`):

   ```bash
   unset dir
   stamp="backups/neodesk-20261201-020000"
   gzip -t "${stamp}.tar.gz" &&
   tar tzf "${stamp}.tar.gz" | head -n 40 &&
   ls -la "${stamp}".*
   ```

   Setze bei einem manuellen Backup stattdessen `dir` auf deinen Backup-Ordner und prüfe dessen Dateien:

   ```bash
   unset stamp
   dir="backup-20261201-020000"
   gzip -t "$dir/neodesk-data.tar.gz" "$dir/console-data.tar.gz" &&
   tar tzf "$dir/neodesk-data.tar.gz" | grep -F id_ed25519 &&
   ls -la "$dir"
   ```

   Ein Skript-Archiv muss `neodesk/` (oder `rustdesk/`) und `console/` enthalten, ein manuelles `neodesk-data.tar.gz` die Datei `id_ed25519`. Prüfe außerdem, ob die passende `.env`, `docker-compose.yml` und eine von dir verwendete `docker-compose.override.yml` vorhanden sind. Beschaffe fehlende Dateien zuerst, bevor du weitermachst.

2. Entpacke die Dateien in zwei neue Volumes, während die laufende Installation unverändert bleibt. Merke dir die beiden ausgegebenen Volume-Namen. Ersetze bei einem Skript-Backup bis einschließlich 3.6.0-rc.4 `neodesk` durch `rustdesk` im Einhängepfad, in der Liste der Ordner und bei der Prüfung des Schlüssels:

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

   Es werden zwei Volume-Namen ausgegeben, und der Befehl endet mit Code 0. Schlägt das Entpacken fehl (etwa bei voller Platte), bleibt die laufende Installation unberührt. Lösche die unvollständigen Volumes und behebe den Fehler:

   ```bash
   docker volume rm "$data" "$console"
   ```

3. Prüfe, dass beide Volume-Namen existieren (und lege beim mitgelieferten PostgreSQL ein drittes leeres Volume `pgdata` an):

   ```bash
   docker volume inspect "$data" "$console" >/dev/null
   ```

   Es erscheint keine Ausgabe, und der Exit-Code ist 0. Führe beim mitgelieferten PostgreSQL außerdem `pgdata=$(docker volume create) && echo "postgres-data: $pgdata"` aus.

4. Bereite die Compose-Dateien und die Umgebung in einer separaten Kopie vor, bevor du die alte Installation stoppst. Lege `.env`, `docker-compose.yml` und gegebenenfalls `docker-compose.override.yml` aus dem Backup in einen neuen Ordner `restore-config` und lass eine neuere Override-Datei weg:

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

   Setze in `restore-config/docker-compose.yml` unter `volumes:` auf oberster Ebene für `neodesk-data`, `console-data` (und beim mitgelieferten PostgreSQL auch `postgres-data`) jeweils `external: true` und übernimm bei `name:` genau den oben ausgegebenen Namen. Mit `external: true` legt Compose bei einem Tippfehler kein leeres Volume an.

5. Prüfe die vorbereitete Konfiguration, bevor du die alte Installation stoppst:

   ```bash
   docker compose --project-directory restore-config config
   ```

   Die Ausgabe muss `external: true` und genau die Volume-Namen aus `docker volume inspect` zeigen. Meldet `docker compose config` einen Fehler, korrigiere die Dateien in `restore-config/`, bevor du etwas stoppst.

6. Sichere die aktuellen Einstellungen in einem neuen Ordner, stoppe die alte Installation und kopiere die geprüften Dateien in den Compose-Ordner. Bleibe im selben Ordner (oder behalte `COMPOSE_PROJECT_NAME` bei), damit sich der Compose-Projektname nicht ändert:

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

   Die Container stoppen, und es erscheinen keine Fehler.

7. Stelle bei PostgreSQL die passende Datenbank wieder her, bevor du NeoDesk startest:
   - Spiele den `.postgres.sql.gz`-Dump eines Skript-Backups mit `psql` [in das neue, leere PostgreSQL-Volume](/docs/operations/postgresql#back-up-the-database) ein und fahre dann mit Schritt 8 fort.
   - Hast du stattdessen das gestoppte Volume `neodesk-postgres-data` gesichert, entpacke es vor dem Start von PostgreSQL nach `"$pgdata"`, prüfe `PG_VERSION` im Archiv und verwende dieselbe PostgreSQL-Hauptversion:

     ```bash
     docker run --rm -v "$pgdata":/restore -v "$PWD/$dir":/in:ro alpine:3.22 sh -ec '
       tar xzf /in/postgres-data.tar.gz -C /restore
       cat /restore/PG_VERSION
     '
     ```

   - Stelle eine externe Datenbank aus ihrer passenden Sicherung in einer neuen, leeren Datenbank wieder her und setze `DATABASE_URL` in `.env` darauf. Behalte die alte Datenbank, bis alles geprüft ist.

8. Starte NeoDesk und prüfe, ob es gesund startet:

   ```bash
   docker compose up -d --force-recreate &&
   docker compose ps
   ```

   `neodesk` (und bei Bedarf `postgres`) sollte als `Up` und „healthy“ erscheinen. Öffne die Konsole, melde dich an und prüfe deine Geräte, Einstellungen und Dateien.

   Schlägt danach ein Schritt fehl, stoppe die Container (`docker compose stop`), stelle die alten Dateien und Volume-Namen aus `config-before-restore/` wieder her, starte die Container wieder und prüfe die Anmeldung:

   ```bash
   docker compose up -d --force-recreate
   ```

Das Docker-Skript sichert immer die Volumes mit den Namen `neodesk-data` und `neodesk-console-data`. Sichere die neuen Volumes von Hand, solange du andere Namen verwendest. Willst du das Skript weiter nutzen, stelle die Daten auf einem neuen Docker-Host mit den Standardnamen wieder her. Prüfe dort zuerst, dass es keines der beiden Volumes gibt. Der Befehl muss für beide Namen einen Fehler melden:

```bash
docker volume inspect neodesk-data neodesk-console-data
```

Lege sie dann an:

```bash
docker volume create neodesk-data &&
docker volume create neodesk-console-data
```

### Ein kaltes Linux-Backup {#a-linux-cold-backup}

Brich beim ersten Fehler ab. Behalte die bisherigen Ordner und die Dienstdatei, bis du dich wieder anmelden kannst und deine Geräte siehst.

1. Setze `file` auf dein Archiv und prüfe es, bevor du etwas stoppst:

   ```bash
   file="/root/neodesk-backup-20261201-020000.tar.gz"
   sudo gzip -t "$file" && sudo tar tzf "$file" >/dev/null
   ```

   Es erscheint keine Ausgabe, und der Exit-Code ist 0. Schlägt ein Befehl fehl, brich ab; der laufende Server bleibt unberührt.

2. Entpacke das Archiv zuerst in einen neuen, leeren Ordner und prüfe, ob Serverschlüssel und `.env` vorhanden sind:

   ```bash
   stage="/root/neodesk-restore-$(date +%Y%m%d-%H%M%S)"
   sudo mkdir -m 700 "$stage" &&
   sudo tar xzf "$file" -C "$stage" &&
   sudo test -s "$stage/opt/neodesk/id_ed25519" &&
   sudo test -s "$stage/opt/NeoDeskConsole/.env"
   ```

   Es erscheinen keine Fehler. Schlägt das Entpacken fehl (etwa bei voller Platte), bleibt der laufende Server unberührt. Lösche den Zwischenordner:

   ```bash
   sudo rm -rf "${stage:?}"
   ```

3. Stoppe `neodesk-server`, verschiebe die aktuellen Ordner und die Dienstdatei in einen eigenen Sicherungsordner (damit nichts überschrieben wird und keine alten SQLite-Dateien wie `-wal` oder `-shm` zurückbleiben) und verschiebe die entpackten Dateien an ihren Platz:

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

   Es erscheinen keine Fehler.

4. Spiele bei PostgreSQL vor dem Start [den passenden Datenbank-Dump](/docs/operations/postgresql#back-up-the-database) in eine neue, leere Datenbank ein und setze `DATABASE_URL` in `/opt/NeoDeskConsole/.env` darauf.

5. Lade systemd neu, starte `neodesk-server` und prüfe den Status:

   ```bash
   sudo systemctl daemon-reload &&
   sudo systemctl start neodesk-server &&
   sudo systemctl status neodesk-server --no-pager
   ```

   Der Dienst zeigt `active (running)`. Melde dich in der Konsole an und prüfe deine Geräte und Dateien.

   Schlägt der Start oder die Anmeldung fehl, stoppe `neodesk-server`, verschiebe die neuen Ordner `/opt/neodesk` und `/opt/NeoDeskConsole` beiseite, verschiebe `$old/neodesk`, `$old/NeoDeskConsole` und `$old/neodesk-server.service` zurück, starte den Dienst wieder und prüfe die Anmeldung:

   ```bash
   sudo systemctl daemon-reload &&
   sudo systemctl start neodesk-server
   ```

   Behalte `$old`, bis alles läuft.

### Auf einem neuen Server {#on-a-new-machine}

Installiere NeoDesk auf demselben Weg wie vorher ([Docker](/docs/getting-started/docker), [Linux](/docs/getting-started/linux) oder [Windows](/docs/getting-started/windows)), stoppe es, stelle die Dateien und die passende Datenbank wie oben beschrieben wieder her, lege `.device_vault_key` und `.integrations_key` neben das Schlüsselpaar, falls dein Backup sie nicht enthält, und starte es. Lass die öffentliche Adresse des Servers auf den neuen Server zeigen oder gib den Clients die neue Adresse. Liegt die alte Schlüsseldatei an ihrem Platz, brauchen die Clients sonst nichts.

Nach einer Wiederherstellung aus der Konsole erzeugt ein Ersatzserver einen neuen Schlüssel für die verschlüsselten Heartbeats der NeoDesk-Apps, denn weder die Sicherung der Konsole noch die Backups der Installer für Linux und Windows enthalten ihn. In der Kopie der Volumes, die der Docker-Verwalter macht, ist er unter SQLite dabei. Die Apps rufen ihn innerhalb einer Stunde ab. Bis dahin kann ein Computer als offline erscheinen, und seine Telemetrie und Befehle warten.
