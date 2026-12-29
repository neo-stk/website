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

Eine vollständige Sicherung enthält jedes Geheimnis des Servers. Deshalb dürfen nur Konten mit der Rolle Super-Admin oder Administrator eine herunterladen, wiederherstellen oder planen oder ihren Ordner testen. Andere Konten mit **Servereinstellungen ändern**, etwa Serveradministratoren, sehen die Update-Sicherungen und was eine Sicherung enthält; die Seite sagt ihnen, dass nur ein Super-Admin vollständige Sicherungen herunterladen, planen oder wiederherstellen kann, und der Server lehnt die Anfragen mit „Only a super admin can download, restore or send a full backup: it holds every secret of the server“ ab.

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

**Was eine Sicherung jetzt enthält** am Ende der Seite listet, was eine Sicherung dieses Servers enthielte und was sie weglässt, mit dem Grund für jeden weggelassenen Teil, und zählt Benutzer, Einstellungen, Ordner, Gruppen, Zugriffsrichtlinien und hochgeladene Bilder.

### Geplante Sicherungen {#scheduled-backups}

Hake unter **Geplante Sicherungen** **Sicherungen nach Zeitplan erstellen** an und klicke in der Leiste unten auf **Änderungen speichern**. Der Server erstellt dann dasselbe Archiv selbst:

- **Wie oft**: jede Stunde, alle 6, 12 oder 24 Stunden oder jede Woche. Tägliche und wöchentliche Sicherungen können zu einer **Uhrzeit** in der Zeitzone des Servers laufen; mit **Keine feste Uhrzeit** und bei den anderen Werten läuft die erste Sicherung innerhalb weniger Minuten, und die nächste zählt ab der letzten.
- **Geplante Sicherungen behalten**: von 1 bis 365, 7, solange du nichts änderst. Nach jeder Sicherung werden die ältesten über dieser Zahl gelöscht.
- **Wo speichern**: **Der NeoDesk-Datenordner** (`scheduled-backups` im Datenordner der Konsole) oder **Ein Ordner auf dem Server**, mit seinem vollständigen Pfad unter **Ordner auf dem Server**. **Ordner testen** prüft, ob der Server dort schreiben kann.

Jedes Archiv wird nach dem Schreiben geprüft und bekommt seinen SHA-256-Hash in einer Datei daneben. Die Gruppe zeigt, wann die letzte geplante Sicherung lief und warum sie fehlschlug, falls sie fehlschlug. Unter Docker liegt der NeoDesk-Datenordner im Volume `neodesk-console-data` und schützt dich deshalb nicht davor, das Volume zu verlieren. Wähle dann **Ein Ordner auf dem Server** auf einer anderen Platte oder einer Netzwerkfreigabe. Der Pfad muss absolut sein und darf weder das Wurzelverzeichnis einer Platte noch der Ordner der Konsole selbst sein.

### Sicherungen vor Updates {#backups-before-updates}

Jede Installation über die [Seite Updates](/docs/operations/updating#the-updates-page-in-the-console) der Konsole speichert die Dateien, die sie ersetzt. **Vor Updates** listet diese Update-Sicherungen mit **Diese Dateien wiederherstellen**, um sie zurückzuholen. **Update-Sicherungen behalten** speichert eine Anzahl von 0 bis 1000. Solange du keine Anzahl speicherst, gilt `BACKUP_RETENTION_COUNT`. Bei 0 oder ohne Angabe bleiben alle Sicherungen. Das Limit greift beim nächsten Update. Sind es mehr, löscht **Ältere Update-Sicherungen löschen…** am Ende der Seite die ältesten sofort. Diese Sicherungen enthalten nur die ersetzten Dateien, nicht die Daten.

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

Vollständigen Sicherungen der Versionen 3.6.0 bis 4.3.4 können Tabellen fehlen, auch Konten und Geräte, obwohl sie sich als vollständig melden. Das passierte, wenn PostgreSQL während der Sicherung neu startete oder nicht erreichbar war, und in jeder Sicherung, wenn sich eine Tabelle nicht lesen ließ. Ab 4.3.5 schlägt so eine Sicherung fehl und nennt den Grund. Erstelle nach dem Update eine neue und prüfe die älteren, die du behalten willst. Für `FILE` setzt du den Pfad der Sicherung ein:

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

Stoppe NeoDesk vor dem Kopieren, damit die Dateien zur Datenbank passen. Bei einer Installation mit dem Skript führst du `sudo bash neodesk-docker.sh backup` aus. Es stoppt den Container, sichert beide Volumes in einer `.tar.gz` unter `backups` im Installationsordner und startet den Container wieder. Es legt Kopien von `.env`, `docker-compose.yml` und gegebenenfalls `docker-compose.override.yml` neben das Archiv. Kopiere alle Dateien mit demselben Zeitstempel zusammen. Prüfe beim mitgelieferten PostgreSQL, ob die passende Datei `.postgres.sql.gz` vorliegt. Sichere eine externe Datenbank separat, solange NeoDesk gestoppt ist. Es behält die letzten fünf Backups. Diese Backups erscheinen nicht unter **Einstellungen**, **Sicherungen und Updates**, **Sicherungen** in der Konsole und haken den Schritt **Sicherung erstellen** der Einrichtungsanleitung nicht ab. Siehe [Installation mit Docker](/docs/getting-started/docker#other-commands-of-the-script).

Führe diese Befehle für ein manuelles Backup im Compose-Ordner aus. Kopiere bei PostgreSQL vor dem letzten Befehl auch das gestoppte Volume `neodesk-postgres-data` auf dieselbe Weise. Alternativ lässt du nur die Datenbank laufen und nutzt [`pg_dump`](/docs/operations/postgresql#back-up-the-database). Starte NeoDesk erst nach erfolgreicher Sicherung.

```bash
(
set -e
docker compose stop
mkdir -p backup
docker run --rm -v neodesk-data:/data:ro -v "$PWD/backup":/backup alpine:3.22 tar czf /backup/neodesk-data.tar.gz -C /data .
docker run --rm -v neodesk-console-data:/data:ro -v "$PWD/backup":/backup alpine:3.22 tar czf /backup/console-data.tar.gz -C /data .
docker compose start
)
```

## Kaltes Backup einer Linux-Installation {#cold-backup-of-a-linux-install}

```bash
sudo systemctl stop neodesk-server
sudo tar czf /root/neodesk-backup.tar.gz /opt/neodesk /opt/NeoDeskConsole /etc/systemd/system/neodesk-server.service
sudo systemctl start neodesk-server
```

Der Menüpunkt **Backup** des Installers, den jedes Update als Erstes ausführt, funktioniert bei laufendem Server. Er schreibt `/opt/neodesk-backups/neodesk_backup_<time>.tar.gz` mit demselben Archiv wie **Sicherung herunterladen** auf der Seite **Sicherungen** der Konsole (unter SQLite wie unter PostgreSQL) und dazu eine Kopie des Schlüsselpaars, des API-Schlüssels und von `.admin_credentials`. Die systemd-Unit, `.device_vault_key` und `.integrations_key` lässt er weg. Nur root kann die Backups lesen: Der Ordner hat 0700 und jedes Archiv 0600. Die neuesten fünf bleiben, ältere werden entfernt; `BACKUP_KEEP=<number>` in der Umgebung des Installers behält eine andere Zahl, `BACKUP_KEEP=0` alle. Ein Update, das das Release schon installiert vorfindet, macht kein Backup. Bis 3.6.0-rc.4 landeten die Backups in `/opt/rustdesk-backups`; der erste Lauf des neuen Installers als root verschiebt sie nach `/opt/neodesk-backups`. Unter Windows schreibt derselbe Menüpunkt eine ZIP-Datei nach `C:\NeoDesk-Backups`, die nur Administratoren und SYSTEM öffnen können.

## Wiederherstellen {#restore}

### Über die Seite „Sicherungen“ {#from-the-backup-page}

**Aus einer Sicherung wiederherstellen** hat drei Schritte. Wähle als **Sicherungsdatei** eine `.tar.gz`, die auf dieser Seite erstellt wurde (oder eine ältere `.json`-Einstellungsdatei), hake an, was du wiederherstellen willst, und klicke auf **Prüfen und wiederherstellen…**. Der Dialog nennt, was ersetzt wird, und sagt, dass verloren geht, was jetzt auf dem Server und nicht in der Sicherung ist. **Wiederherstellen** startet es. Die Teile:

- **Konsolendaten**: Benutzer, Rollen, Einstellungen, Ordner, Gruppen und die übrigen Tabellen der Datenbank, Tabelle für Tabelle ersetzt, dazu die öffentlichen Client-Endpunkte. Das gilt sofort.
- **Hochgeladene Bilder**: die hochgeladenen Bilder und die installierten Schriften. Dateien mit demselben Namen werden ersetzt.
- **Serverschlüssel und Geheimnisse**: das Schlüsselpaar, der API-Schlüssel, `mesh_agent_server.pem`, das Steuerzertifikat der Relay-Knoten, das Sitzungsgeheimnis und die TLS-Dateien der Konsole. Alle werden abgemeldet, und die Clients brauchen den Schlüssel neu, wenn das Backup von einem anderen Server stammt.
- **Umgebungsdatei (.env)**: die Ports der Konsole, die Datenbankverbindung und Geheimnisse.
- **Gerätedatenbank des Servers**: die SQLite-Datei des Servers, nur unter SQLite. Sie wird geprüft, neben die Datenbank geschrieben und beim nächsten Start an ihren Platz gesetzt.

Die letzten drei brauchen einen Neustart des Dienstes. Eine ältere `.json`-Einstellungsdatei stellt Konsoleneinstellungen, Erscheinungsbild, Geräteordner, Gruppen und Adressbücher wieder her; die Teile oben gelten für sie nicht. Eine Wiederherstellung ersetzt Daten auf diesem Server und lässt sich nicht rückgängig machen. Lade deshalb vorher ein Backup des aktuellen Stands herunter.

### Ein kaltes Docker-Backup {#a-docker-cold-backup}

Arbeite im Compose-Ordner. Brich beim ersten Fehler ab. Behalte die bisherigen Volumes und Einstellungen, bis du dich wieder anmelden kannst und deine Geräte und Dateien siehst.

1. Prüfe jedes Archiv mit `gzip -t DATEI` und `tar tzf DATEI`. Bei den beiden manuellen Backups müssen die Serverschlüssel im Datenarchiv und die Konsolendateien im anderen Archiv liegen. Setze in Bash `backup=manual`. Prüfe bei einem Skript-Backup, ob `neodesk/` und `console/` enthalten sind. Setze `backup=neodesk-YYYYMMDD-HHMMSS.tar.gz` mit dem richtigen Dateinamen.
2. Entpacke die Dateien in zwei neue Volumes. Merke dir die ausgegebenen Namen. Bei einem Skript-Backup bis einschließlich 3.6.0-rc.4 ersetze `neodesk` durch `rustdesk` im Einhängepfad, in der Liste der zu entpackenden Ordner und bei der Prüfung des Schlüssels.

```bash
(
  set -e
  data=$(docker volume create)
  console=$(docker volume create)
  echo "neodesk-data: $data"
  echo "console-data: $console"
  docker run --rm -v "$data":/restore/neodesk -v "$console":/restore/console \
    -v "$PWD":/in:ro alpine:3.22 sh -ec '
      cd /restore
      if [ "$1" = manual ]; then
        tar xzf /in/backup/neodesk-data.tar.gz -C neodesk
        tar xzf /in/backup/console-data.tar.gz -C console
      else
        tar xzf "/in/backups/$1" neodesk console
      fi
      test -s neodesk/id_ed25519
      test -n "$(ls -A console)"
    ' sh "$backup"
)
```

3. Vergleiche den Inhalt der neuen Volumes mit den Dateilisten der Archive. Stoppe die bisherige Installation mit `docker compose stop`. Bewahre die aktuellen Einstellungen getrennt auf. Lege die Kopien mit dem Zeitstempel des Archivs als `.env`, `docker-compose.yml` und gegebenenfalls `docker-compose.override.yml` zurück. Lass eine neuere Override-Datei außerhalb des Ordners. Trage in der Compose-Datei unter `volumes` auf der obersten Ebene für `neodesk-data` und `console-data` jeweils den ausgegebenen Namen bei `name` ein. Prüfe die Zuordnung mit `docker compose config`.
4. Verweise bei PostgreSQL auch für `postgres-data` auf ein neues Volume. [Spiele den passenden Dump](/docs/operations/postgresql#back-up-the-database) in die leere Datenbank ein. Hast du stattdessen das gestoppte Datenbank-Volume gesichert, entpacke es vor dem Start von PostgreSQL in das neue Volume. Prüfe `PG_VERSION` und verwende dieselbe PostgreSQL-Hauptversion. Stelle eine externe Datenbank aus der passenden separaten Sicherung wieder her und prüfe `DATABASE_URL`.
5. Führe `docker compose up -d --force-recreate` aus und prüfe `docker compose ps`. Schlägt der Start fehl, stoppe die Container und stelle die alten Einstellungen und Volume-Namen wieder her, bevor du die Container neu erstellst.

Das Docker-Skript sichert immer die Volumes mit den Namen `neodesk-data` und `neodesk-console-data`. Sichere die neuen Volumes von Hand, solange du andere Namen verwendest. Willst du das Skript weiter nutzen, stelle die Daten auf einem neuen Docker-Host mit den Standardnamen wieder her. Prüfe dort vor dem Anlegen mit `docker volume create NAME`, dass beide Namen frei sind.

### Ein kaltes Linux-Backup {#a-linux-cold-backup}

```bash
sudo systemctl stop neodesk-server
sudo tar xzf /root/neodesk-backup.tar.gz -C /
sudo systemctl daemon-reload
sudo systemctl start neodesk-server
```

### Auf einem neuen Server {#on-a-new-machine}

Installiere NeoDesk auf demselben Weg wie vorher ([Docker](/docs/getting-started/docker), [Linux](/docs/getting-started/linux) oder [Windows](/docs/getting-started/windows)), stoppe es, stelle die Dateien und die passende Datenbank wie oben beschrieben wieder her, lege `.device_vault_key` und `.integrations_key` neben das Schlüsselpaar, falls dein Backup sie nicht enthält, und starte es. Lass die öffentliche Adresse des Servers auf den neuen Server zeigen oder gib den Clients die neue Adresse. Liegt die alte Schlüsseldatei an ihrem Platz, brauchen die Clients sonst nichts.

Nach einer Wiederherstellung aus der Konsole erzeugt ein Ersatzserver einen neuen Schlüssel für die verschlüsselten Heartbeats der NeoDesk-Apps, denn weder die Sicherung der Konsole noch die Backups der Installer für Linux und Windows enthalten ihn. In der Kopie der Volumes, die der Docker-Verwalter macht, ist er unter SQLite dabei. Die Apps rufen ihn innerhalb einer Stunde ab. Bis dahin kann ein Computer als offline erscheinen, und seine Telemetrie und Befehle warten.
