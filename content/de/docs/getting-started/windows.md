---
title: Installation unter Windows
description: Installiere Server und Web-Konsole mit dem Skript neodesk.ps1 als Windows-Dienst.
order: 4
seoTitle: NeoDesk unter Windows installieren, RustDesk-kompatibel
---

Das Skript `neodesk.ps1` installiert NeoDesk auf einem Windows-Rechner. Es
betreibt den Server als Windows-Dienst `NeoDeskServer`. Es lädt das
neueste Release von `neodesk-server.exe` von GitHub herunter und legt eine
Kopie von sich selbst in `C:\NeoDesk` ab. Damit aktualisierst und reparierst
du die Installation später und legst Backups an. Diese Seite beschreibt die
erste Installation.

::: note
Die Unterstützung für Windows ist experimentell, und das Skript sagt das beim
Start. Linux ist die Hauptplattform: Hast du die Wahl, installiere mit
[Docker](/docs/getting-started/docker) oder unter [Linux](/docs/getting-started/linux).
Probleme meldest du auf [GitHub](https://github.com/neo-stk/neodesk/issues).
:::

## Voraussetzungen {#requirements}

- 64-Bit-Windows.
- PowerShell, als Administrator ausgeführt. Sonst bricht das Skript ab.
- Zugriff auf neode.sk für den ersten Download und auf github.com,
  api.github.com und release-assets.githubusercontent.com, wo die Releases
  liegen. Für die öffentliche IP-Adresse des Rechners fragt das Skript
  ipv4.icanhazip.com, ifconfig.me und icanhazip.com. Gib diese Hosts frei, wenn
  ein Proxy oder eine Firewall nur bestimmte Hosts durchlässt.
- Nur um den Server aus dem Repository zu bauen (`-FromSource`): git und
  Node.js 22.17 oder neuer mit npm im `PATH`. Fehlt der Befehl `go`, lädt das
  Skript Go 1.26.12 nach `C:\Go` herunter und trägt es in den System-`PATH`
  ein.

## Installieren {#install}

Öffne PowerShell als Administrator, lade das Skript in deinen Temp-Ordner und
führe es aus:

```powershell
Invoke-WebRequest https://neode.sk/neodesk.ps1 -OutFile $env:TEMP\neodesk.ps1 -UseBasicParsing
& $env:TEMP\neodesk.ps1
```

Die Installation legt eine eigene Kopie in `C:\NeoDesk` ab, die heruntergeladene
Datei kannst du danach löschen.

### Wenn PowerShell das Skript verweigert {#when-powershell-refuses-the-script}

Die Ausführungsrichtlinie von Windows entscheidet, ob ein Skript laufen darf:

- „Die Ausführung von Skripts ist auf diesem System deaktiviert“: der Standard
  unter Windows 10 und 11. Erlaube Skripte nur für dieses Fenster und führe das
  Skript erneut aus:

  ```powershell
  Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
  ```

- „ist nicht digital signiert“: Die Datei kam aus einem Browser, der Downloads
  aus dem Internet markiert. Entferne die Markierung und führe es erneut aus:

  ```powershell
  Unblock-File $env:TEMP\neodesk.ps1
  ```

- Eine Gruppenrichtlinie, die nur signierte Skripte erlaubt: Das Skript ist
  nicht signiert und läuft auf diesem Rechner nicht, und `-Scope Process`
  hebt die Richtlinie nicht auf.

`Set-ExecutionPolicy -Scope Process` gilt nur, bis du das Fenster schließt. Für
die Befehle, die du später ausführst, startest du das Skript über `powershell`
mit der Richtlinie für diesen einen Lauf, wie es die Befehle auf dieser Seite
tun:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\NeoDesk\neodesk.ps1
```

Das Skript öffnet sein Menü. Bewege dich mit den Pfeiltasten und wähle
**Fresh installation**, oder tippe `1`.

### Woher der Server kommt {#where-the-server-comes-from}

Standardmäßig installiert das Skript das neueste stabile Release von
neo-stk/neodesk.

Das Skript prüft den SHA-256 des Downloads gegen die `SHA256SUMS` des
Releases. Windows hat kein Werkzeug, um die Signatur des Releases zu prüfen,
bevor `neodesk-server` installiert ist. Die erste Installation meldet das
deshalb und verlässt sich auf die SHA-256-Prüfung über HTTPS. Ab dem nächsten
Update prüft der installierte Server die Signatur und lehnt ein Release ohne
gültige Signatur ab.

| Parameter | Woher der Server kommt |
|-----------|------------------------|
| `-Channel dev` | Der Entwicklungs-Build. Die Installation behält diesen Kanal für spätere Updates. |
| `-FromSource` | Ein Build des Checkouts, in dem das Skript läuft, siehe [Aus dem Repository bauen](#build-from-the-repository). |
| `-Binary <path>` | Eine `neodesk-server.exe`, die du schon hast. Bevor sie läuft, sucht das Skript ihren SHA-256 in den `SHA256SUMS` der neuesten Releases (und prüft die Signatur der Liste, sobald ein Server installiert ist). Eine Datei, die kein Release aufführt, läuft erst nach einer Warnung, um ihre Version zu lesen: Ist diese Version ein Release, wird sie abgelehnt; jedes andere Binary wird mit dem Hinweis installiert, dass es nicht geprüft wurde. `-Release <version>` nennt das eine Release, das angesehen wird. `-SkipVerify` prüft nichts. Wie du die Datei vorher selbst prüfst, steht unter [Einen Download selbst prüfen](#check-a-download). |

### Einen Download selbst prüfen {#check-a-download}

Um eine selbst geladene `neodesk-server-windows-amd64.exe` zu prüfen, zum
Beispiel für `-Binary`, vergleichst du ihren SHA-256 mit ihrer Zeile in der
`SHA256SUMS` des Releases, in PowerShell im Ordner mit beiden Dateien:

```powershell
(Get-FileHash .\neodesk-server-windows-amd64.exe -Algorithm SHA256).Hash.ToLower()
Select-String neodesk-server-windows-amd64.exe .\SHA256SUMS
```

Die beiden Hashes müssen gleich sein. Das zeigt, dass die Datei die ist, die
die Liste nennt; ob der Release-Schlüssel die Liste signiert hat, kann Windows
ohne ein zusätzliches Werkzeug nicht prüfen. Führe dafür die Befehle aus
[Einen Download selbst prüfen](/docs/getting-started/linux#check-a-download)
auf der Linux-Seite in Git Bash (kommt mit Git for Windows) oder in WSL im
selben Ordner aus.

### Was das Skript fragt {#what-the-script-asks}

1. **Datenbank.** SQLite, der Standard, oder PostgreSQL. Unter Windows
   installiert das Skript PostgreSQL nicht: Server und Datenbank müssen
   existieren, bevor du PostgreSQL wählst, und das Skript fragt nach ihrer
   Adresse und dem Passwort. Siehe [PostgreSQL](/docs/operations/postgresql).
2. **Relay-Adresse.** Die Adresse, die Clients für das Relay bekommen: die
   öffentliche IP-Adresse des Rechners (der Standard), seine LAN-Adresse für
   einen Server, der nur dein lokales Netzwerk bedient, oder eine IP-Adresse
   oder ein Hostname, den du eintippst.
3. **Verbindungsstrategie.** „P2P first“, der empfohlene Standard, versucht
   eine direkte Verbindung zwischen den beiden Computern, bevor es das Relay
   nutzt. „Relay only“ schickt jede Sitzung über das Relay.

Nach HTTPS fragt es nicht: Die Installation schaltet HTTPS mit einem
selbstsignierten Zertifikat selbst ein.

### Was das Skript macht {#what-the-script-does}

- Lädt oder baut den Server und installiert ihn als
  `C:\NeoDesk\neodesk-server.exe`.
- Schreibt die Einstellungen nach `C:\NeoDeskConsole\.env`, mit einem
  zufälligen Admin-Passwort.
- Erzeugt in `C:\NeoDesk\ssl` ein selbstsigniertes Zertifikat, das zehn Jahre
  gilt, und schaltet damit HTTPS für die Konsole ein. Die Client-API auf 21121
  bleibt bei einfachem HTTP, weil RustDesk-Clients ein selbstsigniertes
  Zertifikat ablehnen.
- Setzt den Beitrittsmodus einer neuen Installation auf **Verwaltet**,
  damit neue RustDesk-Clients auf eine Genehmigung warten.
- Beschränkt `C:\NeoDesk`, `C:\NeoDeskConsole` und `C:\NeoDesk-Backups` auf
  Administratoren, SYSTEM und `NT SERVICE\NeoDeskServer`, weil sie die
  Schlüssel und Einstellungen des Servers enthalten. Andere Benutzer des
  Rechners können sie nicht lesen.
- Registriert den Windows-Dienst `NeoDeskServer` mit dem Anzeigenamen
  „NeoDesk Server“. `neodesk-server.exe` ist der Dienst selbst. Er startet mit
  Windows und läuft unter einem eigenen Konto mit wenigen Rechten,
  `NT SERVICE\NeoDeskServer`; die Zeile **Runs as** der Zusammenfassung zeigt
  es.
- Öffnet diese Ports in der Windows-Firewall, für alle Netzwerkprofile: 21114
  für RustDesk-Clients ohne API-Server-Einstellung, 21115, 21116 für TCP und
  UDP, 21117, 21121, 21122 für CDAP-Geräte-Agents, außer die
  env-Datei setzt `CDAP_ENABLED=N`, 21123 für Relay-Knoten, außer sie setzt
  `NODE_CONTROL_PORT=0`, und die Ports 3375 und 5443 der Konsole.
  Sagt `TRUST_PROXY`, dass ein Reverse Proxy davor steht, schließt es die
  beiden Regeln der Konsole wieder.
- Startet den Server und wartet, bis die API, die Konsole und die Ports 21116
  und 21117 antworten.
- Speichert sich selbst als `C:\NeoDesk\neodesk.ps1`.
- Legt die Kommandozeile [`neodesk`](/docs/command-line/neodesk) in den `Path`
  des Rechners: `C:\NeoDesk\bin\neodesk.exe`, ein Link auf
  `neodesk-server.exe`. Ein neues Terminal findet sie.

## Ohne Rückfragen installieren {#install-without-questions}

```powershell
.\neodesk.ps1 -Auto
```

`-Auto` überspringt das Menü und alle Fragen. Es wählt SQLite, die öffentliche
IP-Adresse für das Relay und „P2P first“ und fragt nichts zu HTTPS. Läuft es
erneut auf einem Rechner, auf dem NeoDesk installiert ist, aktualisiert es die
Installation. Diese Parameter ändern, was es tut:

| Parameter | Was er macht |
|-----------|--------------|
| `-RelayServers <address>` | Gibt Clients diese Relay-Adresse, eine IP-Adresse oder `host:port`. |
| `-RelayMode local` | Nutzt die LAN-Adresse des Rechners für das Relay. |
| `-PgUri <uri>` | Nutzt diese vorhandene PostgreSQL-Datenbank statt SQLite. |
| `-Minimal` | Installiert den Server mit ausgeschalteter Web-Konsole. |
| `-RunAsRoot` | Betreibt den Dienst als LocalSystem statt unter seinem eigenen Konto. |
| `-TakeOverFolders` | Mit `-Auto`, `-Update` oder `-Node`: macht weiter, wenn die Ordner des Servers oder etwas darin einem Konto gehören, das kein Administrator ist. Siehe [Wenn der Installer ein Konto nennt](#when-the-installer-names-an-account). |
| `-Channel dev`, `-FromSource`, `-Binary <path>` | Woher der Server kommt, siehe oben. |

Willst du mit deinem eigenen Admin-Passwort starten, setze es zuerst im selben
Fenster. Setze für `<admin-password>` dein Passwort ein:

```powershell
$env:ADMIN_PASSWORD = '<admin-password>'
.\neodesk.ps1 -Auto
```

`.\neodesk.ps1 -Help` oder `Get-Help .\neodesk.ps1 -Full` listet alle
Parameter und Variablen.

## Admin-Zugangsdaten {#admin-credentials}

Die Zusammenfassung am Ende zeigt das Konto, mit dem du dich anmeldest:

```text
  First sign-in: user admin, password <password>
                 Copy the password now: it is not shown again.
```

Das Passwort besteht aus 16 zufälligen Buchstaben und Ziffern. Kopiere es
jetzt. Das Skript entfernt es aus der env-Datei, sobald der Server gestartet
ist, und eine Installation mit Rückfragen endet mit „Copy the admin password
above, then press Enter“, bevor etwas den Bildschirm leert.

Geht es verloren, gibt dieser Befehl dem Konto `admin` ein neues Passwort, das
aus `ADMIN_PASSWORD` oder ein zufälliges, und zeigt es einmal an:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "C:\NeoDesk\neodesk.ps1" -ResetPassword
```

Im Menü des Skripts kannst du unter **Reset admin password** auch selbst eines
eintippen, mit mindestens 8 Zeichen. Hat der Admin auch Handy und
Wiederherstellungscodes der Zwei-Faktor-Anmeldung verloren, nimm stattdessen
`-ResetTwoFactor`: Das schaltet auch die Zwei-Faktor-Anmeldung des Kontos aus.
Siehe [Wenn der einzige Admin ausgesperrt ist](/docs/people/two-factor#if-the-only-admin-is-locked-out).

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "C:\NeoDesk\neodesk.ps1" -ResetTwoFactor
```

Für ein anderes Konto siehe
[Admin-Passwort vergessen](/docs/operations/troubleshooting#forgot-the-admin-password).

## Adresse für die erste Anmeldung {#first-sign-in-address}

Am Ende gibt das Skript aus, was du als Nächstes brauchst: die Ports, die eine
Firewall außerhalb dieses Rechners durchlassen muss, dann die Zeile
**Web console** mit der Adresse der Konsole, **On your LAN** mit ihrer Adresse
in deinem eigenen Netzwerk, die erste Anmeldung, ID-Server, Relay-Server,
API-Server und Schlüssel für RustDesk-Clients, wie der Server läuft, und die
Befehle für später. Mit dem selbstsignierten Zertifikat einer frischen
Installation ist die Konsole unter `https://<server-address>:5443` erreichbar,
und `http://<server-address>:3375` führt dorthin. Dein Browser warnt wegen des
Zertifikats, weil keine Stelle, der er vertraut, es signiert hat.

In deinem eigenen Netzwerk nimmst du die Adresse aus **On your LAN**:
`http://<lan-address>:3375` führt zu `https://<lan-address>:5443`. Auf dem
Rechner selbst führt `http://localhost:3375` zu `https://localhost:5443`. Jeder
andere Name auf dem einfachen Port führt zur Adresse, die die Installation
gespeichert hat, der öffentlichen IP-Adresse, außer du hast eine andere
Relay-Adresse gewählt. Das Zertifikat deckt die öffentliche Adresse, die
LAN-Adresse und `localhost` ab. Für einen Hostnamen setzt du ihn im selben
Fenster, bevor du das Skript startest, mit dem Namen statt `<host-name>`:

```powershell
$env:SSL_DOMAIN = '<host-name>'
```

Für ein Zertifikat, dem Browser vertrauen, stellst du einen Reverse Proxy mit
TLS davor oder bringst dein eigenes Zertifikat mit: Hol es mit einem
ACME-Client oder von deiner Zertifizierungsstelle und wähle dann im Menü des
Skripts **Configure SSL certificates**, dann **Custom certificate**. Zertifikate
von Let's Encrypt holt das Skript unter Windows nicht selbst.

Halte die Konsole vom Internet fern, außer ein Reverse Proxy mit TLS steht
davor, siehe [Reverse Proxy und TLS](/docs/operations/reverse-proxy-tls). Ist
`TRUST_PROXY` für den Proxy gesetzt, schließt das Skript die Firewall-Regeln
der Konsole selbst. Ist dieser Rechner ohne Proxy aus dem Internet erreichbar,
entferne die beiden Regeln, die das Skript für die Ports der Konsole angelegt
hat:

```powershell
Remove-NetFirewallRule -DisplayName "NeoDesk - NeoDesk web console", "NeoDesk - NeoDesk web console HTTPS"
```

Weiter geht es dann mit
[Die erste Anmeldung](/docs/getting-started/first-sign-in).

## Dateien und der Dienst {#files-and-the-service}

| Pfad | Inhalt |
|------|--------|
| `C:\NeoDesk` | Der Server `neodesk-server.exe`, die Datenbank `db_v2.sqlite3`, das Schlüsselpaar `id_ed25519` und `id_ed25519.pub`, der API-Schlüssel `.api_key`, die Schlüsseldatei der gespeicherten Anmeldung `.device_vault_key`, `ssl\`, `logs\`, die Kopie des Skripts, `neodesk.ps1`, und `bin\neodesk.exe`, die Kommandozeile |
| `C:\NeoDeskConsole` | Die Einstellungsdatei `.env` und der Ordner `data\` der Konsole |
| `C:\NeoDesk-Backups` | Backups, die das Skript anlegt, zum Beispiel vor einem Update |

Nur Administratoren, SYSTEM und das Dienstkonto `NT SERVICE\NeoDeskServer`
haben Rechte in den drei Ordnern, und die Ordner gehören den Administratoren.
Der Installer prüft das bei jeder Installation und jedem Update, bevor er dort
etwas ausführt oder liest, und auch mit `-RepairPermissions`. Rechte anderer
Konten entzieht er und sagt, wessen sie waren. Ein Backup-Programm braucht also
ein Konto in Administratoren oder Sicherungs-Operatoren. Die Seite **Updates**
der Konsole prüft die Ordner nicht. Sie müssen auf einem Laufwerk dieses
Rechners mit NTFS liegen. Die Kommandozeile `neodesk` liest den API-Schlüssel in `C:\NeoDesk`, führe sie also
in einem Fenster aus, das als Administrator gestartet ist.

Der Server schreibt sein Log selbst nach `C:\NeoDesk\logs\server.log` und
verschiebt es bei 10 MB nach `server.log.1`; eine alte Datei bleibt. Das
Systemprotokoll von Windows hat die Starts, Stopps und Abstürze des Dienstes,
vom Dienststeuerungs-Manager (Service Control Manager).

Du verwaltest ihn wie jeden Windows-Dienst, hier oder in `services.msc`:

```powershell
Get-Service NeoDeskServer
Stop-Service NeoDeskServer
Start-Service NeoDeskServer
Restart-Service NeoDeskServer
```

Ein Stopp beendet den Server sauber. Endet der Server auf andere Weise, nach
einem Absturz oder wenn die Konsole ihn für einen Neustart, ein Update oder
eine Wiederherstellung neu startet, startet Windows ihn nach 2, 5 und dann 10
Sekunden wieder, wie es der Reiter **Wiederherstellung** des Dienstes zeigt.
Außer `C:\NeoDeskConsole\.env` bekommt der Dienst beim Start ein paar eigene
Einstellungen aus der Registry, aus dem Wert `Environment` unter
`HKLM\SYSTEM\CurrentControlSet\Services\NeoDeskServer`; sie gelten vor der
env-Datei.

Eine Installation von einem älteren Skript hat den Server über NSSM oder als
geplante Aufgabe unter SYSTEM betrieben. Ihr nächstes Update mit dem Skript
(`-Update`, oder im Menü **Repair installation**, dann **Repair services**)
macht daraus den Windows-Dienst, behält ihre Einstellungen und entfernt die
Aufgabe und `C:\NeoDesk\start-neodesk-server.cmd`. Ein Update über die Seite
**Updates** der Konsole ersetzt nur das Binary, führe also einmal das Update
des Skripts aus. Bis dahin startest du eine NSSM-Installation wie bisher als Dienst neu, und
eine Installation als Aufgabe startet neu, wenn du den Server beendest, weil
die Aufgabe ihn wieder startet:

```powershell
Stop-Process -Name neodesk-server -Force
```

Die env-Datei setzt **Verwaltet** nur als ersten Beitrittsmodus. Ein
Modus, den du in der Konsole wählst, bleibt nach einem Neustart erhalten. Was
die Modi bewirken, steht unter
[Warten auf Beitritt](/docs/console/enrollment).

### Wenn der Installer ein Konto nennt {#when-the-installer-names-an-account}

Der Installer hält an, wenn einer der Ordner oder etwas darin einem Konto gehört, das nicht Mitglied der Gruppe Administratoren dieses Rechners ist. Er nennt das Konto und die Datei und hat dort nichts ausgeführt und nichts gelesen. Mitglieder über eine Domänengruppe erkennt er nicht.

1. Sieh dir den Ordner an. Bei einem neuen Server benennst du ihn mit `Rename-Item` um und startest erneut.
2. Gehört das Konto zu deinen Administratoren oder zu einem früheren Windows auf diesem Laufwerk, öffne `C:\NeoDeskConsole\.env` und prüfe, ob das deine Einstellungen sind.
3. Starte den Installer erneut mit `-TakeOverFolders`, bei einem Update mit der heruntergeladenen Datei:

   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File $env:TEMP\neodesk.ps1 -Update -TakeOverFolders
   ```

Einstellungen, Schlüssel und Datenbank bleiben. Die Programme in den Ordnern bleiben nicht: Der Installer benennt sie um und legt neue dorthin. Sagt er, dass andere Konten Dateien des Servers ändern konnten, sieh dir `.env` an, ändere das Admin-Passwort und starte Windows einmal neu, denn ein Programm, das noch eine Datei offen hat, behält bis dahin seinen Zugriff.

Einen Ordner, der ein Link so eines Kontos ist, übernimmt er nicht. Er sagt, wohin der Link führt: Kopiere von dort, was der Server braucht, lösche den Link und starte erneut.

### Ordner ohne Einstellung {#folders-without-a-setting}

Das betrifft nur einen Server, den du ohne den Installer startest. Nennt keine Einstellung einen Ordner, sieht der Server an seinen üblichen Stellen nach, etwa in `C:\NeoDeskConsole`. Er prüft, ob andere Konten dort etwas ändern dürfen, und sagt das im Log:

- **„is used, but“**: Der Server nutzt den Ordner trotzdem. Lass nur Administratoren und den Server etwas daran ändern, oder verschiebe ihn und nenne den neuen Ort in der Einstellung aus der Meldung.
- **„is not used“**: Der Server lässt die Datei aus. Ist es deine, nenne sie in der Einstellung aus der Meldung, oder lass nur Administratoren und den Server etwas daran ändern.

`reset-password` und die anderen Kontobefehle fragen aus demselben Grund vielleicht nach `DATA_DIR`. Setze es auf den Ordner mit der Datenbank des Servers und starte den Befehl erneut.

## Später: aktualisieren, Diagnose und deinstallieren {#later-update-and-uninstall}

Führe sie in einem PowerShell- oder cmd-Fenster aus, das als Administrator
gestartet ist:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "C:\NeoDesk\neodesk.ps1" -Update
powershell -NoProfile -ExecutionPolicy Bypass -File "C:\NeoDesk\neodesk.ps1" -Uninstall
```

Ohne Parameter öffnet das Skript sein Menü. **Diagnostics** zeigt dort den
Serverprozess, die Datenbank, die Ports und ob die API und die Konsole
antworten.

`-Uninstall` stoppt und entfernt den Dienst, seine
Firewall-Regeln und den Eintrag `C:\NeoDesk\bin` im `Path` des Rechners. Es
fragt, ob es vorher ein Backup machen soll und ob es `C:\NeoDesk`,
`C:\NeoDeskConsole` und die Backups in `C:\NeoDesk-Backups` löschen soll. Mit
zusätzlich `-Auto` macht es das Backup und behält die Ordner; mit zusätzlich
`-Purge` löscht es alle drei. Am Ende listet es, was es behalten hat. Updates
beschreibt [Aktualisieren](/docs/operations/updating).

## Aus dem Repository bauen {#build-from-the-repository}

Willst du eigene Änderungen betreiben, baue den Server aus einem Checkout:

```powershell
git clone --recurse-submodules https://github.com/neo-stk/neodesk.git
cd neodesk
.\install\neodesk.ps1 -FromSource
```

Wähle im Menü **Fresh installation** oder ergänze `-Auto`. `-FromSource` baut
die Web-App mit npm, baut sie in den Server ein und kompiliert den Server mit
Go. Siehe die Voraussetzungen oben.

Der Checkout enthält das gemeinsame UI-Kit, das Submodul `web-ui/kit`. Nach
einem `git pull` holst du es nach, bevor du wieder baust:

```powershell
git submodule update --init web-ui/kit
```

## Nächste Schritte {#next-steps}

- [Die erste Anmeldung](/docs/getting-started/first-sign-in)
- [Einen RustDesk-Client verbinden](/docs/getting-started/connect-a-client)
- [Aktualisieren](/docs/operations/updating) und
  [Backup und Wiederherstellung](/docs/operations/backup)
