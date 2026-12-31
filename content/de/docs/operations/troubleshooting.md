---
title: Fehlersuche
description: Logs, Health-Checks und was du prüfst, wenn Konsole, Anmeldung, Client-Verbindungen, der Schlüssel oder das Relay Probleme machen.
order: 7
---

Fang mit dem Log und den Health-Checks unten an. Die Abschnitte danach gehen nach Symptomen vor und nennen die Log-Zeilen und Einstellungen, die auf die Ursache zeigen.

## Wo die Logs liegen {#where-the-logs-are}

Server und Konsole schreiben ein gemeinsames Log.

- Docker, im Ordner mit der Compose-Datei, nach einer Installation mit dem Skript also in `/opt/neodesk/docker`:

  ```bash
  docker compose logs -f neodesk
  ```

- Linux, wo der Menüpunkt **Diagnostics** des Installers mehr sammelt:

  ```bash
  journalctl -u neodesk-server -f
  ```

- Windows: `C:\NeoDesk\logs\server.log`, das der Server bei 10 MB nach `server.log.1` verschiebt. Starts, Stopps und Abstürze des Dienstes stehen im Systemprotokoll von Windows, vom Dienststeuerungs-Manager (Service Control Manager). Der Menüpunkt **Diagnostics** von `C:\NeoDesk\neodesk.ps1` prüft die Ports und den Dienst.

Der Linux-Installer schreibt außerdem für jeden Lauf ein eigenes Log, `/tmp/neodesk_<date>_<time>.log`. Schau dort nach, wenn eine Installation oder ein Update mit einem Fehler abbricht.

`LOG_LEVEL` in der env-Datei bestimmt, wie viel im Log steht; eine neue Installation setzt `info`. Mit `warn` oder `error` fehlen die Zeilen der Stufe info, etwa die Startübersicht, `[console] listening on ...` und die meisten Zeilen, die diese Seite zitiert. Um sie zu sehen, setze `LOG_LEVEL=info` in `/opt/NeoDeskConsole/.env` oder `C:\NeoDeskConsole\.env` und starte den Dienst neu.

## Health-Checks {#health-checks}

In der Konsole zeigt [Serverstatus](/docs/operations/server-status), ob ID-Server und Relay laufen und wie ausgelastet der Rechner ist.

Die Konsole beantwortet `/health` und die API `/api/health`, beide ohne Anmeldung. Wo die Konsole antwortet, hängt von der Installationsart ab, weil die Installer für Linux und Windows HTTPS mit einem selbst signierten Zertifikat einschalten.

Docker, wo die Konsole auf 3375 unverschlüsseltes HTTP spricht:

```bash
curl http://localhost:3375/health
curl http://localhost:21121/api/health
```

Linux, wo die Konsole auf 5443 liegt und der unverschlüsselte Port 3375 nur dorthin weiterleitet. `-k` nimmt das selbst signierte Zertifikat an:

```bash
curl -k https://localhost:5443/health
curl http://localhost:21121/api/health
```

Windows, in PowerShell. Tippe `curl.exe`, weil `curl` allein in Windows PowerShell ein anderer Befehl ist:

```powershell
curl.exe -k https://localhost:5443/health
curl.exe http://localhost:21121/api/health
```

Jeder antwortet mit JSON:

```text
{"status":"ok","timestamp":"..."}
{"status":"ok","version":"..."}
```

Unter Linux und Windows antwortet `curl http://localhost:3375/health` stattdessen mit `Temporary Redirect` auf `https://localhost:5443/health`. Läuft die Konsole ohne HTTPS, etwa hinter einem Reverse Proxy, nimm die Zeile für Docker. Bei einer Installation unter Linux oder Windows, die vor 3.6.0-rc.5 entstanden ist, setze für 3375 den Port 5000 der Konsole ein.

Port 21121 antwortet bei jeder Installationsart; unter Linux und Windows reicht die Konsole die Anfrage an die API des Servers auf 21114 weiter. Unter Docker zeigt `docker compose ps` den Container als „healthy“, wenn beide antworten.

Das Binary kann die Health-Adressen und Ports in einem Durchgang prüfen und gibt für jede Prüfung eine Zeile PASS oder FAIL aus:

```bash
docker compose exec neodesk neodesk-server check --port 21116 --port 21117
```

Bei einer Linux-Installation gibst du den Port der API und die HTTPS-Adresse der Konsole an. `--insecure` nimmt das selbst signierte Zertifikat an:

```bash
sudo -u neodesk /opt/neodesk/neodesk-server check --api http://127.0.0.1:21114/api/health --panel https://127.0.0.1:5443/health --insecure --port 21116 --port 21117
```

Unter Windows, in PowerShell als Administrator, ist das die Prüfung, die der Installer ausführt:

```powershell
& C:\NeoDesk\neodesk-server.exe check --api http://127.0.0.1:21114/api/health --panel https://127.0.0.1:5443/health --insecure --port 127.0.0.1:21116 --port 127.0.0.1:21117
```

`/api/health/detail` und `/metrics` liefern mehr, aber nur an die Adressen in `METRICS_IP_ALLOWLIST` oder mit einem API-Schlüssel. Ein API-Schlüssel wirkt dort nur von diesem Rechner oder von einer Adresse in `API_ALLOW_FROM`; andere Hosts bekommen nur die Client-API.

## Die Konsole öffnet nicht {#the-console-does-not-open}

- Nutze die Adresse deiner Installationsart. Docker: `http://<server-address>:3375`, unverschlüsseltes HTTP, außer du hast HTTPS eingerichtet. Linux und Windows: `https://<server-address>:5443`, weil die Installer HTTPS mit einem selbst signierten Zertifikat einschalten, vor dem der Browser warnt. Ihr unverschlüsselter Port, 3375 (oder 5000 bei einer Installation, die vor 3.6.0-rc.5 entstanden ist), leitet nur dorthin weiter.
- Unter Linux und Windows behält der unverschlüsselte Port die eingetippte Adresse, wenn sie die eigene IP-Adresse des Rechners ist, oder `localhost` auf dem Rechner selbst: `http://<lan-address>:3375` führt zu `https://<lan-address>:5443`, und das Zertifikat der Installer gilt auch für die LAN-Adresse. Ein Hostname oder eine Adresse, die die Verbindung nicht direkt erreicht hat, geht stattdessen an den Host in `PANEL_PUBLIC_HOST`. Die Installer setzen dort die Adresse, die die Clients nutzen, oft die öffentliche IP-Adresse. Hinter einem Router ohne Hairpin-NAT antwortet diese Adresse aus dem eigenen Netz nicht; öffne dann `https://<lan-address>:5443`.
- Eine Docker-Installation, die auf 5000 antwortete, wechselt beim ersten Update auf 3.6.0-rc.5 oder neuer auf 3375, außer `NEODESK_CONSOLE_PORT` in ihrer `.env` nennt einen Port. Siehe [Der Port der Konsole nach dem Update](/docs/operations/updating#the-consoles-port-after-the-update).
- Mit `CONSOLE_PORT=0` ist die Konsole aus. Eine Minimalinstallation (`--minimal`) setzt das.
- Mit `HOST=127.0.0.1` antwortet die Konsole nur auf dem Rechner selbst. Das willst du hinter einem Reverse Proxy auf demselben Rechner.
- `[console] ERROR: HTTP port 3375 is already in use` im Log heißt, dass ein anderes Programm den Port belegt. Ist `CONSOLE_PORT` gar nicht gesetzt, läuft der Server ohne seine Konsole weiter und loggt `the server runs without its console`. Setze `CONSOLE_PORT` auf einen freien Port. Unter Docker startet Compose den Container nicht, wenn der Host-Port belegt ist.
- Mit `HTTPS_ENABLED=true` und einem Zertifikat liegt die Konsole auf Port 5443, und der unverschlüsselte Port leitet dorthin weiter oder zeigt eine Seite, die dich bittet, `PANEL_PUBLIC_HOST` zu setzen.
- Die Firewall. Die Installer für Linux und Windows öffnen die Ports der Konsole in der Firewall des Rechners; eine Firewall vor dem Rechner, etwa die eines Cloud-Anbieters, ist deine Sache. Siehe [Ports und Firewall](/docs/operations/ports).

## Eine Datenbanktabelle ist beschädigt {#a-database-table-is-damaged}

Eine defekte Festplatte oder ein Stromausfall kann eine Tabelle der Datenbank beschädigen. Im Log des Servers steht dann `the database table tickets is damaged` mit dem Namen der Tabelle, und eine Seite, die sie braucht, sagt es ebenfalls. Der Rest von NeoDesk funktioniert.

Eine SQLite-Datenbank repariert ein Super-Admin unter **Einstellungen**, **Sicherungen und Updates**, **Sicherungen**. Dort nennt **Beschädigte Datenbank** die Tabellen. Mach vorher einen Snapshot des Rechners, wenn du kannst, klicke dann auf **Reparieren…** und bestätige mit deinem Passwort. Der Server startet mit einer neuen Datenbankdatei: Die beschädigten Tabellen sind leer, alles andere ist da. Ist nur ein Index einer Tabelle beschädigt, geht nichts verloren. Klappt die Reparatur nicht, läuft der Server mit der alten Datei weiter, und die Seite sagt, warum.

Die Reparatur braucht freien Platz für zwei Kopien der Datenbank. Reicht er nicht, sagt sie, wie viel fehlt.

**Tabellen wieder füllen:** Wähle auf derselben Seite unter **Aus einer Sicherung wiederherstellen** deine letzte vollständige Sicherung und lass **Nur die Tabellen, die die Reparatur geleert hat** angehakt. Zeilen, die seit der Reparatur dazugekommen sind, bleiben. Hat die Sicherung unter derselben Nummer eine andere Zeile, bleibt die neuere, und die Seite sagt, wie viele Zeilen sie ausgelassen hat. Sitzungen kommen nicht zurück: Waren sie beschädigt, melden sich danach alle neu an.

Die neueste Sicherung, die die verlorenen Zeilen noch hat, bleibt, bis sie zurück sind, egal wie viele Sicherungen behalten werden. Die Seite nennt sie. Das gilt für geplante Sicherungen, für die vor einem Update und für die der Installer. Nimm diese oder eine ältere: In einer Sicherung von nach der Reparatur sind die Tabellen ebenfalls leer, und die Wiederherstellung lehnt sie ab.

**Lösche die beschädigte Datei** auf derselben Seite, wenn nichts mehr fehlt. Bis dahin bleibt sie neben der Datenbank liegen und ist in keiner Sicherung.

### Wenn sich niemand anmelden kann {#repair-the-database-on-the-server}

Solange das Audit-Protokoll beschädigt ist, kann sich niemand anmelden, weil jede Anmeldung dort ihren Eintrag braucht. Repariere die Datenbank dann auf dem Server. Der Befehl nennt die beschädigten Tabellen und fragt, bevor er etwas tut; repariert wird beim Neustart danach.

Linux:

```bash
sudo -u neodesk env NEODESK_ENV_FILE=/opt/NeoDeskConsole/.env /opt/neodesk/neodesk-server repair-database
sudo systemctl restart neodesk-server
```

Docker, im Ordner mit der Compose-Datei:

```bash
docker compose exec -e DB_TYPE= -u neodesk neodesk neodesk-server repair-database
docker compose restart neodesk
```

Windows, in PowerShell als Administrator:

```powershell
$env:NEODESK_ENV_FILE = 'C:\NeoDeskConsole\.env'
C:\NeoDesk\neodesk-server.exe repair-database
Restart-Service NeoDeskServer
```

Beim [VM-Image](/docs/getting-started/vm-image) drückst du auf dem Bildschirm der VM Enter und wählst **Datenbank prüfen**.

Das reparierte Audit-Protokoll beginnt mit einem Eintrag über die Reparatur. Die Prüfung seiner Hash-Kette nennt die Lücke.

### Was eine Reparatur nicht leert {#what-a-repair-does-not-empty}

Bei manchen Tabellen braucht der Server den Inhalt, etwa bei Konten, Berechtigungen, Einstellungen, Sperren, Freigaben, API-Tokens und Geräteregeln. Leer würden sie jemanden hereinlassen oder einen Schutz beenden. Deshalb lehnt eine Reparatur sie ab, und ohne die wichtigsten startet der Server oder seine Konsole nicht. Spiele dann eine Sicherung in eine neue Datenbank ein. Auf demselben Server repariert das Einspielen die Tabelle nicht.

1. Lege unter **Einstellungen**, **Sicherungen und Updates**, **Sicherungen** eine neue Sicherung an, wenn die Konsole noch öffnet. Sie enthält jede Tabelle, die sich lesen lässt. Behalte auch deine letzte vollständige Sicherung.
2. Richte einen [neuen Server](/docs/operations/backup#on-a-new-machine) ein oder eine neue VM aus dem [VM-Image](/docs/getting-started/vm-image).
3. Spiele dort die letzte vollständige Sicherung ein. Brauchst du neuere Daten, nimm stattdessen die neue; ihr fehlt, was in der beschädigten Tabelle stand.

Hast du einen Snapshot der VM von vor dem Schaden, geht es schneller, zu ihm zurückzukehren. Was sich seitdem geändert hat, ist verloren.

Mit PostgreSQL reparierst du die Tabellen mit den Werkzeugen von PostgreSQL. Prüfe in jedem Fall die Festplatte des Rechners: Sie kann die nächste Tabelle beschädigen.

## Admin-Passwort vergessen {#forgot-the-admin-password}

Unter Docker gibt `neodesk-show-admin-credentials` das erste Passwort nur so lange aus, bis jemand es ändert; siehe [Das Admin-Passwort holen](/docs/getting-started/docker#get-the-admin-password). Bei einer Installation mit dem Skript gibt dieser Befehl `admin` ein neues zufälliges Passwort und zeigt es einmal an; `--user <name>` wählt ein anderes Konto:

```bash
sudo bash /opt/neodesk/docker/neodesk-docker.sh reset-password
```

Um das Passwort selbst zu wählen, und bei einer Installation mit der Compose-Datei, tippe es nach dem ersten Befehl ein (es wird nicht angezeigt) und führe dann den zweiten im Ordner mit der Compose-Datei aus:

```bash
read -rs NEWPASS
printf '%s\n' "$NEWPASS" | docker compose exec -T -e DB_TYPE= -u neodesk neodesk neodesk-server reset-password admin
```

Unter Linux setzt `sudo neodesk-setup --reset-password` das Passwort aus `ADMIN_PASSWORD` oder auf ein zufälliges und zeigt es einmal an. Im Menü von `sudo neodesk-setup` kannst du unter **Reset admin password** auch selbst eines eintippen. Der eigene Befehl des Servers funktioniert ebenfalls, ausgeführt als Dienstkonto:

```bash
read -rs NEWPASS
printf '%s\n' "$NEWPASS" | sudo -u neodesk env NEODESK_ENV_FILE=/opt/NeoDeskConsole/.env /opt/neodesk/neodesk-server reset-password admin
```

Unter Windows öffnest du PowerShell als Administrator. `-ResetPassword` gibt dem Konto `admin` das Passwort aus `ADMIN_PASSWORD` oder ein zufälliges und zeigt es einmal an. Ohne den Parameter hat das Menü des Skripts **Reset admin password**, wo du auch selbst eines eintippen kannst. `-ExecutionPolicy Bypass` lässt das Skript in jedem neuen Fenster laufen, auch wo Skripte gesperrt sind:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\NeoDesk\neodesk.ps1 -ResetPassword
```

Der eigene Befehl des Servers funktioniert auch unter Windows, für jeden Kontonamen. Tippe das Passwort an der Eingabeaufforderung ein; es wird nicht angezeigt:

```powershell
$env:NEODESK_ENV_FILE = 'C:\NeoDeskConsole\.env'
$pass = Read-Host 'New password' -AsSecureString
[Net.NetworkCredential]::new('', $pass).Password | & C:\NeoDesk\neodesk-server.exe reset-password admin
```

`reset-password` funktioniert mit SQLite und PostgreSQL und wirkt sofort. Es liest das Passwort von der Standardeingabe und weigert sich, es von einem Terminal zu lesen, damit es nie sichtbar wird. Das Passwort braucht mindestens 8 Zeichen, dieselbe Regel wie überall sonst. Es gibt eine Zeile aus, `Password updated for admin; its console sessions were signed out.`, und meldet das Konto überall in der Konsole ab. Gibt es kein Konto mit diesem Namen, legt der Befehl eines mit der Admin-Rolle an und gibt `Created admin user: <name>` aus. `--verbose` nennt auch die Datenbank. Eine Sperre nach Fehlversuchen endet von selbst, 15 Minuten nach dem letzten Versuch.

### Auch Handy und Wiederherstellungscodes verloren {#lost-the-phone-and-the-recovery-codes-too}

Das Zurücksetzen des Passworts lässt die Zwei-Faktor-Anmeldung, wie sie ist. Hat der einzige Admin Handy und Wiederherstellungscodes verloren, ergänze `--reset-two-factor`: Das setzt das neue Passwort, schaltet die Zwei-Faktor-Anmeldung des Kontos aus und löscht sein Authenticator-Geheimnis und seine Wiederherstellungscodes. Wo die Zwei-Faktor-Anmeldung verlangt ist, richtet das Konto sie bei der nächsten Anmeldung neu ein.

- Docker, eine Installation mit dem Skript (`--user <name>` für ein anderes Konto):

  ```bash
  sudo bash /opt/neodesk/docker/neodesk-docker.sh reset-password --reset-two-factor
  ```

- Docker, eine Installation mit der Compose-Datei, in ihrem Ordner:

  ```bash
  read -rs NEWPASS
  printf '%s\n' "$NEWPASS" | docker compose exec -T -e DB_TYPE= -u neodesk neodesk neodesk-server reset-password --reset-two-factor admin
  ```

- Linux:

  ```bash
  sudo neodesk-setup --reset-password --reset-two-factor
  ```

- Windows, in PowerShell als Administrator:

  ```powershell
  powershell -NoProfile -ExecutionPolicy Bypass -File C:\NeoDesk\neodesk.ps1 -ResetTwoFactor
  ```

Die Optionen der Skripte gelten dem Konto `admin` (Docker: `--user`). Für ein anderes Konto gibst du dem eigenen Befehl des Servers oben `--reset-two-factor` vor dem Namen mit. Ein Server, der älter als die Option ist, lehnt sie ab; aktualisiere ihn zuerst. Siehe [Wenn der einzige Admin ausgesperrt ist](/docs/people/two-factor#if-the-only-admin-is-locked-out).

## Anmeldung meldet „Zu viele Versuche“ {#sign-in-says-too-many-attempts}

Die Konsole lehnt eine Anmeldung mit „Zu viele Versuche. Bitte versuche es später erneut.“ ab, wenn eines dieser Limits erreicht ist:

- 5 Anmeldeversuche von einer Adresse innerhalb einer Minute,
- 10 fehlgeschlagene Anmeldungen eines Kontos von einer Adresse innerhalb von 15 Minuten. Sie sperren dieses Konto für diese Adresse bis 15 Minuten nach der letzten,
- 30 fehlgeschlagene Anmeldungen von einer Adresse, für beliebige Konten, innerhalb von 15 Minuten.

Hinter einem Reverse Proxy ohne `TRUST_PROXY` teilen sich alle Menschen die Adresse des Proxys und erreichen diese Limits gemeinsam. Setze die Variable wie unter [Reverse Proxy und TLS](/docs/operations/reverse-proxy-tls#trusting-the-proxy) beschrieben. Sonst warte, oder ändere die Limits; siehe [Konfiguration](/docs/operations/configuration#sign-in-and-rate-limits).

## Clients zeigen „not ready“ oder bekommen keine Verbindung {#clients-show-not-ready-or-cannot-connect}

- Vergleiche ID-Server und Schlüssel des Clients mit **Client-Einrichtung** auf **Start**. Prüfe unter **Einstellungen**, **Server**, **Allgemein** die **Öffentlichen Client-Endpunkte**. Die Adresse steht im jeweiligen Feld oder unter dem leeren Feld. Siehe [Einen RustDesk-Client verbinden](/docs/getting-started/connect-a-client).
- Stelle sicher, dass das Netz des Clients Port 21116 über TCP und UDP erreicht, und 21115.
- In den Beitrittsmodi `managed` und `locked` kann sich ein neues Gerät erst registrieren, wenn jemand es unter **Warten auf Beitritt** freigibt. Eine neue Installation startet in `managed`. Das Log zeigt `Rejected new peer <id> from <address> (enrollment policy)`. Siehe [Warten auf Beitritt](/docs/console/enrollment).
- `Rate limited RegisterPk for new peer` im Log heißt, dass sich mehr als `SIGNAL_RATE_LIMIT_PER_IP` neue Geräte (20 pro Minute) von einer Adresse registriert haben. Erhöhe den Wert, wenn sich viele Geräte eine öffentliche Adresse teilen.
- `Connection from <address> refused: more than 20 in a minute` heißt, dass eine Adresse mehr Verbindungen zum ID-Server geöffnet hat, als `SIGNAL_RATE_LIMIT_PER_IP` erlaubt. Adressen, die in der letzten Stunde eine Sitzung hatten, dürfen 60-mal so viele öffnen.
- `Connection rejected from <address> (per-IP limit exceeded, RELAY_MAX_CONNS_PER_IP)` heißt, dass eine Adresse zu viele Relay-Verbindungen ohne genehmigte Sitzung geöffnet hat.
- Hat der Server seine Schlüsseldatei verloren, hat er einen neuen Schlüssel erzeugt, und Clients mit dem alten können sich nicht verbinden. Stelle die alte Schlüsseldatei wieder her oder gib den Clients den neuen Schlüssel; siehe [warum die Schlüsseldatei zählt](/docs/operations/backup#why-the-key-file-matters).
- Ein RustDesk-Client erscheint in der Konsole als online, aber ohne Hostname, Benutzer oder Betriebssystem, oder die Anmeldung aus dem Client scheitert: Sein **API-Server** nennt die falsche Adresse oder den falschen Port. Setze es in den Netzwerkeinstellungen des Clients auf `http://<server-address>:21121`. Bleibt es leer, nutzt der normale RustDesk-Client den Port des ID-Servers minus zwei (Standard 21114). In der Standardkonfiguration veröffentlicht Docker diesen Port, und die Installer für Linux und Windows öffnen ihn in der Firewall. Eine Installation von einem älteren Installer öffnet ihn, wenn du den Installer erneut ausführst, oder du legst die Regel für 21114/tcp von Hand an. Siehe [den API-Port](/docs/operations/ports#the-api-port-on-linux-and-windows).
- Registriert sich ein Client zum ersten Mal, seit der Server gestartet ist, zeigt das Log `[signal] New peer registered: <id> from <address>`.
- `Rejected outbound from <address> (... reason=...)` nennt, warum der Server keine Sitzung für den anfragenden Computer gestartet hat. `initiator_pending_enrollment`: Er wartet unter **Warten auf Beitritt**. `initiator_not_registered`: Von dieser Adresse hat sich kein Gerät bei diesem Server registriert. `initiator_banned`: Das Gerät ist gesperrt. `initiator_ambiguous_same_nat`: Mehrere Geräte teilen sich die öffentliche Adresse des anfragenden Computers, etwa in einem Büro hinter einem Router, und der Server kann nicht erkennen, welches davon es ist. Der Client zeigt dann „ID does not exist“. `ALLOW_SHARED_NAT_INITIATOR=Y` lässt einen Computer an einer solchen Adresse trotzdem Sitzungen starten, ohne dass der Server weiß, welches Gerät gefragt hat; siehe [Konfiguration](/docs/operations/configuration).
- Ein Computer, der neu eingerichtet oder zurückgesetzt wurde, kann mit seiner alten ID und einem neuen Schlüssel zurückkommen. Das Log zeigt `[signal] PK mismatch for <id>`, und die Konsole zeigt das Gerät offline mit einem Hinweis **Neuer Schlüssel** im Tab **Übersicht**. Genehmige den neuen Schlüssel oder lösche das Gerät; siehe [Ein neu installierter oder zurückgesetzter Computer](/docs/console/add-a-computer#a-reinstalled-or-reset-computer).
- Nach einem Umzug von einem RustDesk-Server siehe [Umzug von einem RustDesk-Server](/docs/getting-started/migrate-from-rustdesk).

## Der Schlüssel des Servers {#the-servers-key}

Bei jedem Start loggt der Server seinen öffentlichen Schlüssel als `Server public key: <key>`. Der **Schlüssel** in jedem Client muss derselbe sein.

Das Schlüsselpaar sind `id_ed25519` und `id_ed25519.pub`: unter Linux in `/opt/neodesk/`, unter Windows in `C:\NeoDesk\` und unter Docker im Volume `neodesk-data`, das der Container unter `/opt/neodesk/data/` einbindet.

- `Failed to initialize keypair: keys: public key file does not match private key`, und der Server startet nicht: `id_ed25519.pub` gehört nicht zu `id_ed25519`, zum Beispiel weil nur eine der beiden Dateien ersetzt wurde. Lege das Paar zurück, das zusammengehört.
- `Failed to initialize keypair: keys: failed to read private key ...`: Das Konto, unter dem der Server läuft, kann `id_ed25519` nicht lesen. Unter Linux startest du das Menü des Installers und wählst **Repair installation**, dann **Repair permissions**:

  ```bash
  sudo neodesk-setup
  ```

- `Failed to initialize keypair: keys: invalid base64` oder `invalid private key size`: `id_ed25519` ist keine Schlüsseldatei, die der Server lesen kann. Schlüsseldateien von `ssh-keygen` gehören dazu. Der Server liest die Dateien, die er selbst erzeugt, und die eines RustDesk-Servers.

Für ein neues Paar stoppst du den Server, verschiebst beide Dateien an einen anderen Ort und startest ihn wieder: Ohne `id_ed25519` erzeugt er ein neues Paar. Jeder Client braucht dann den neuen Schlüssel.

## Verbindungen über das Relay scheitern {#connections-fail-through-the-relay}

Können sich zwei Geräte nicht direkt verbinden, schickt der Server beide zu seinem Relay. Als Adresse gibt er ihnen die erste dieser drei, die gesetzt ist:

1. **Öffentlicher Relay-Server** unter **Einstellungen**, **Server**, **Allgemein**. Der Server übernimmt einen gespeicherten Wert sofort, und sein Log meldet beim Start `Relay for devices: <address>, the public relay server of the console's settings`.
2. `RELAY_SERVERS`.
3. Die öffentliche Adresse, die der Server erkannt hat, sonst seine LAN-Adresse.

Steht in **Öffentlicher Relay-Server** also eine falsche Adresse, korrigiere sie dort; `RELAY_SERVERS` zählt nicht, solange das Feld gesetzt ist.

- Unter Docker ohne `RELAY_SERVERS` in `.env` ermittelt der Container die öffentliche Adresse bei jedem Start und loggt `Relay IP: ... (auto-detected)`. `Auto-detected IP ... is private` oder `Could not auto-detect public IP for relay` heißen, dass das nicht geklappt hat. Setze dann `RELAY_SERVERS=<public-address>` in der Datei `.env` neben der Compose-Datei, mit der Adresse, unter der die Clients den Server erreichen, und erstelle den Container neu. Siehe [Die Relay-Adresse](/docs/getting-started/docker#the-relay-address).

  ```bash
  docker compose up -d
  ```

- Unter Linux und Windows hat der Installer die Relay-Adresse bei der Installation in die Argumente des Dienstes geschrieben, die öffentliche oder die LAN-Adresse. Ist sie falsch oder hat sich deine öffentliche Adresse geändert, setze `RELAY_SERVERS` in der env-Datei, das gegen das Argument gewinnt, und starte den Dienst neu. Unter Linux:

  ```bash
  sudo systemctl restart neodesk-server
  ```

  Unter Windows:

  ```powershell
  Restart-Service NeoDeskServer
  ```

  Eine Installation von einem älteren Skript, die noch als geplante Aufgabe läuft, startet neu, wenn du den Server beendest, bis ihr nächstes Update sie zum Dienst macht; siehe [Installation unter Windows](/docs/getting-started/windows#files-and-the-service):

  ```powershell
  Stop-Process -Name neodesk-server -Force
  ```
- Port 21117 muss für TCP offen sein.
- `[relay] Pair timeout for UUID ...` im Log heißt, dass nur ein Gerät das Relay innerhalb von 30 Sekunden erreicht hat. Das andere erreicht die Relay-Adresse nicht.
- `[relay] Pair established: <address> <-> <address>` heißt, dass beide Geräte das Relay erreicht haben und es die Sitzung trägt.

## Hinter einem Proxy: abgemeldet oder die falsche Adresse {#behind-a-proxy-signed-out-or-the-wrong-address}

Direkt nach der Anmeldung wieder abgemeldet:

- Mit **Eine Sitzung pro Konto** unter **Einstellungen**, **Anmeldung** oder mit `SESSION_MAX_PER_USER=1` darf ein Konto nur eine Sitzung zur selben Zeit haben. Eine Anmeldung mit demselben Konto in einem anderen Browser beendet die frühere Sitzung.
- Mit `HTTPS_ENABLED=true` und einem Zertifikat leitet der unverschlüsselte Port nur auf den eigenen HTTPS-Port der Konsole weiter, und ein Proxy, der Anfragen an den unverschlüsselten Port schickt, bekommt keine Konsole. Hinter einem Proxy siehe [Sichere Cookies](/docs/operations/reverse-proxy-tls#secure-cookies).
- Ein neues Sitzungsgeheimnis meldet alle ab. Ohne `SESSION_SECRET` hält die Konsole es in ihrem Datenordner, ein verlorenes Volume `neodesk-console-data` erzeugt also ein neues.

Client-Einrichtung, QR-Codes oder Installationsbefehle zeigen die falsche Adresse: Ohne eigene Einstellungen nimmt die Konsole den Host aus `PANEL_PUBLIC_HOST`, aus ihrer API-Adresse oder aus der Adresse, die der Browser genutzt hat. Trage die Adressen unter **Öffentliche Client-Endpunkte** in **Einstellungen**, **Server**, **Allgemein** ein; siehe [Die Adressen prüfen, die Clients bekommen](/docs/operations/reverse-proxy-tls#check-the-addresses-clients-get).

## Docker: Der Container bleibt nicht am Laufen {#docker-the-container-does-not-stay-up}

- `ERROR: /opt/neodesk/data is NOT writable by the neodesk user` erscheint bei einem Bind-Mount, dessen Ordner einem anderen Benutzer gehört. Setze `PUID` und `PGID` in `.env` auf den Besitzer des Ordners, ändere den Besitzer auf 10001 oder nutze die benannten Volumes der Compose-Datei.
- `Failed to open database` mit PostgreSQL: Prüfe `DATABASE_URL` und ob der Container `postgres` läuft. Ohne `COMPOSE_PROFILES=postgres` in `.env` startest du ihn mit `--profile postgres`. Siehe [PostgreSQL](/docs/operations/postgresql).
