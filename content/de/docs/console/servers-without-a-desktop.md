---
title: Server ohne Desktop
description: Installiere NeoDesk Headless auf einem Linux- oder Windows-Server, füge ihn per Kommandozeile hinzu und öffne Terminal und Dateien in der Konsole.
order: 6.7
---

NeoDesk Headless ist NeoDesk für Server ohne Desktop: Linux-Server und
Windows Server, auch Server Core. Es läuft als Dienst, hat kein Fenster und nimmt zwei Arten von Sitzung aus der Web-Konsole an:
ein Terminal und die Dateien. Es gibt keinen Bildschirm zum Teilen, deshalb
zeigt die Konsole **Terminal** und **Dateien**, wo andere Geräte
**Verbinden** zeigen.

An einem Server sitzt niemand, der **Zulassen** klickt. Eine Sitzung kommt
herein, weil der Server das Konto bestätigt, das sie geöffnet hat: Das Konto
braucht **Shell auf Geräten öffnen**, muss das Gerät sehen, und die
Richtlinie der Organisation muss es erlauben. Ein Gerätepasswort wird nicht
eingegeben, außer die Richtlinie verlangt es.

Beide Sitzungsarten laufen mit den Rechten eines Kontos auf dem Server, dem
**Shell-Benutzer**. Ein Terminal ist die Login-Shell dieses Kontos. Die
Dateiübertragung läuft in einem Hilfsprozess, der als dieses Konto mit
seinen Gruppen startet; die Dateien zeigen also genau das, was das Konto
lesen und schreiben darf. Der Shell-Benutzer ist nie root (unter Windows
SYSTEM), außer du stellst ihn selbst darauf.

## Installieren {#install-it}

Lade das Paket für dein System von der
[Download-Seite](/de/download/#headless) herunter und installiere es. Jedes
Release von NeoDesk Desktop enthält NeoDesk Headless in derselben Version, in
seinen signierten `SHA256SUMS`. Der Dienst startet sofort und bei jedem
Hochfahren.

```sh
# Debian, Ubuntu
sudo apt install ./neodesk-headless_*_amd64.deb

# RHEL, Fedora, Rocky Linux, AlmaLinux
sudo dnf install ./neodesk-headless-*.x86_64.rpm

# Jedes andere Linux mit systemd: das portable Paket
tar xzf neodesk-headless-*-linux-x86_64.tar.gz
sudo ./neodesk-headless-*/install.sh
```

Die Pakete für ARM-Server enden auf `arm64.deb`, `aarch64.rpm` und
`linux-aarch64.tar.gz`. NeoDesk Headless und das Paket von NeoDesk Desktop
lassen sich nicht auf demselben Computer installieren.

NeoDesk Headless ist auch in der signierten Paketquelle auf pkg.neode.sk.
Richte sie wie für die Desktop-App ein, unter
[Aus dem Paket-Repository installieren](/docs/getting-started/connect-a-client#install-from-the-package-repository),
und installiere `neodesk-headless` statt `neodesk`. Der Server aktualisiert es
dann mit apt oder dnf. Für openSUSE gibt es kein Headless-Paket.

### Windows Server {#windows-server}

NeoDesk Headless läuft auf Windows Server 2019 und neuer, auch auf Server
Core. Lade `neodesk-headless-<version>-windows-x86_64.zip` von der
[Download-Seite](/de/download/#headless) herunter, öffne eine PowerShell mit Administratorrechten im
Ordner des Downloads und führe aus:

```powershell
Expand-Archive .\neodesk-headless-*-windows-x86_64.zip .\neodesk-headless -Force
powershell -ExecutionPolicy Bypass -File (Get-Item .\neodesk-headless\*\install.ps1).FullName
```

Das Skript kopiert `neodesk.exe` nach `C:\Program Files\NeoDesk Headless` und
richtet es als Dienst **NeoDesk Headless** ein, der als SYSTEM läuft und bei
jedem Hochfahren startet. Führe es aus einem neueren Zip erneut aus, um zu
aktualisieren: ID und Beitritt bleiben. `install.ps1 -Uninstall` entfernt
Dienst, Programm und `C:\ProgramData\NeoDesk Headless` mit ID, Beitritt und
Logs, eine Neuinstallation tritt also als neues Gerät bei.
`install.ps1 -Uninstall -KeepData` behält den Ordner, und eine
Neuinstallation kommt mit derselben ID zurück. NeoDesk Desktop und NeoDesk
Headless lassen sich nicht auf demselben Computer installieren: Das Skript
bricht ab, wenn NeoDesk Desktop da ist.

Das Terminal ist PowerShell 7, wenn es installiert ist, sonst Windows
PowerShell. Es läuft als Shell-Benutzer mit dessen Profil, auch wenn niemand
am Server angemeldet ist. Windows startet es ohne das Passwort des Kontos,
deshalb öffnet die Shell keine Netzwerkfreigaben, die nach den Anmeldedaten
des Kontos fragen.

### Aktualisieren {#update-it}

Die Geräteseite und die Geräteliste markieren eine NeoDesk-Headless-Installation,
die älter als das neueste NeoDesk-Release ist, und verlinken hierher.

Ein Server, der aus der Paketquelle installiert ist, aktualisiert sich mit dem
übrigen System. Das Paket heißt `neodesk-headless`:

```sh
# Debian, Ubuntu
sudo apt upgrade

# RHEL, Fedora, Rocky Linux, AlmaLinux
sudo dnf upgrade
```

Für openSUSE gibt es kein Headless-Paket.

Für unbeaufsichtigte Updates: Die Paketquelle ist eine Quelle, die die
automatischen Updater nicht von selbst berücksichtigen. `unattended-upgrades`
unter Debian und Ubuntu nimmt standardmäßig nur die Quellen der Distribution,
und `dnf-automatic` ist aus. Damit `unattended-upgrades` NeoDesk einschließt,
erlaube seinen Origin in einer Datei wie `/etc/apt/apt.conf.d/52neodesk` (die
`Release`-Datei der Paketquelle trägt `Origin: NeoDesk`):

```text
Unattended-Upgrade::Origins-Pattern {
  "origin=NeoDesk,codename=stable";
};
```

Ein Server, der aus einer heruntergeladenen `.deb` oder `.rpm` installiert ist,
nicht aus der Paketquelle, braucht nur einmal die
[Paketquelle](/docs/getting-started/connect-a-client#install-from-the-package-repository)
hinzugefügt; danach kommen seine Updates aus der Paketquelle wie bei jeder
anderen Installation daraus. Ohne die Paketquelle installiere das neuere Paket
von Hand über das alte:

```sh
# Debian, Ubuntu
sudo apt install ./neodesk-headless_*_amd64.deb

# RHEL, Fedora, Rocky Linux, AlmaLinux
sudo dnf install ./neodesk-headless-*.x86_64.rpm
```

Das portable Paket hat dafür sein `install.sh`; starte danach den Dienst neu:

```sh
sudo systemctl restart neodesk
```

Das Zip für Windows hat sein `install.ps1`. Die Richtlinie **Updates
automatisch installieren** gilt nicht für NeoDesk Headless; sie ist für den
eigenen Updater der Desktop-App.

Jeder Weg behält die ID des Servers, seinen Beitritt, den Shell-Benutzer und
die Einstellungen des Dienstes. Deb und rpm starten den Dienst neu, damit die
neue Version läuft; dabei endet eine offene Terminal- oder Dateisitzung. Öffne
sie in der Konsole erneut.

## Mit deinem Server verbinden {#join-it-to-your-server}

**Verwalten**, **Geräte hinzufügen**, **Server** zeigt die Befehle für diesen
Server. Für den Tab brauchst du **Beitrittsanfragen genehmigen**.

Browser und Server müssen NeoDesk beide über HTTPS erreichen: Die Adresse
der Konsole und die **Öffentliche API-URL** unter **Einstellungen**, **Server**, **Allgemein**, **Öffentliche Client-Endpunkte** beginnen mit `https://`. Der
Server bestätigt eine Sitzung nur über HTTPS; über einfaches HTTP zeigt das
Terminal die Meldung des Geräts „Can't open a shell here: the server is not
reached over HTTPS.“ Siehe [Reverse Proxy und TLS](/docs/operations/reverse-proxy-tls).

### Ein Server: ein Einladungslink {#one-server-an-invite-link}

Klicke **Einladungslink erstellen** und führe den angezeigten Befehl auf dem
Server aus. Er sieht so aus, mit der Adresse deiner Konsole für
`<server-address>` und dem Code des Links für `<invite-code>`:

```sh
sudo neodesk --join "https://<server-address>/join/<invite-code>" --shell-user ops
```

Unter Windows Server zeigt der Tab denselben Befehl für das installierte
`neodesk.exe`, auszuführen in einer PowerShell mit Administratorrechten,
wieder mit der Adresse deiner Konsole für `<server-address>` und dem Code
des Links für `<invite-code>`:

```powershell
& "$env:ProgramFiles\NeoDesk Headless\neodesk.exe" --join https://<server-address>/join/<invite-code> --shell-user ops
```

| Option | Was sie tut |
|---|---|
| `--shell-user <account>` | Das Konto, unter dem Terminal- und Dateisitzungen laufen. Ohne Angabe: das Konto, das `sudo` ausgeführt hat, unter Windows das Konto der PowerShell mit Administratorrechten. Ohne beides bleibt die Shell zu, bis du in der Konsole eines setzt. Unter Windows ein lokales Konto (`admin`) oder ein Konto der Domäne (`CORP\admin`). |
| `--allow-root-shell` | Erlaubt der Konsole, den Shell-Benutzer später auf root zu stellen, unter Windows auf SYSTEM. `--shell-user root` erlaubt das ebenfalls, unter Windows `--shell-user system`. |

Der Link funktioniert einmal, 24 Stunden lang.

### Viele Server: ein Rollout-Token {#many-servers-a-rollout-token}

Erstelle unter **Verwalten**, **Geräte hinzufügen**, **Tokens und Codes**, **Gerätetokens** ein
Token für viele Computer und führe auf jedem Server aus. Der Tab **Server**
zeigt den Befehl mit der Adresse deines Servers für `<server-address>` und
seinem öffentlichen Schlüssel für `<key>`; setze das Token für `<token>` ein:

```sh
sudo neodesk --enroll --server <server-address>:21116 --key <key> \
  --api https://<server-address> --token <token> --shell-user ops
```

`--group <folder>` legt den Server in einen Ordner; der Ordner des Tokens hat
Vorrang. Der Befehl schreibt die Servereinstellungen und das Token nach
`/etc/neodesk/neodesk-install.txt`, das nur root lesen kann, und startet den
Dienst neu, der sich mit dem Token registriert. Das Token verlässt die Datei,
sobald der Server geantwortet hat.

Unter Windows Server gehen dieselben Optionen an `neodesk.exe`, in einer
PowerShell mit Administratorrechten, mit denselben Werten für
`<server-address>`, `<key>` und `<token>`:

```powershell
& "$env:ProgramFiles\NeoDesk Headless\neodesk.exe" --enroll --server <server-address>:21116 --key '<key>' --api https://<server-address> --token '<token>' --shell-user ops
```

Die Datei ist `C:\ProgramData\NeoDesk Headless\neodesk-install.txt`, die nur
Administratoren und SYSTEM lesen können.

## Terminal und Dateien öffnen {#open-a-terminal-and-the-files}

Öffne das Gerät unter **Geräte** und klicke **Terminal** oder **Dateien**.
Das Zeilenmenü und der Tab **Aktionen** im Gerätebereich haben beides. Das
Terminal öffnet sich im Viewer der Konsole als Tab neben
Bildschirmsitzungen und zeigt vor dem Verbinden, unter welchem Konto die
Shell läuft. Es behält 5000 Zeilen Verlauf, passt seine Größe an das Fenster
an, kopiert mit der Maus und fügt mit der Tastatur ein. **Erneut verbinden**
öffnet es wieder, nachdem die Shell beendet wurde oder die Verbindung
abgebrochen ist.

**Dateien** im Tab des Terminals öffnet die Dateiansicht. Sie funktioniert
ohne Bildschirmsitzung, mit den Rechten des Shell-Benutzers.

Verlangt die Richtlinie der Organisation das Gerätepasswort (siehe unten),
fragt das Terminal danach. Setze es auf dem Server, mit dem Passwort für
`<password>`:

```sh
sudo neodesk --password '<password>'
```

Unter Windows, in einer PowerShell mit Administratorrechten, mit dem
Passwort für `<password>`:

```powershell
& "$env:ProgramFiles\NeoDesk Headless\neodesk.exe" --password '<password>'
```

## Ändern, unter wem die Shell läuft {#change-who-the-shell-runs-as}

Im Gerätebereich zeigt **Aktionen**, **Shell-Benutzer** das Konto, mit dem
der Server hinzugefügt wurde, und lässt dich ein anderes setzen. Leer
geht zurück zu dem vom Beitritt. Du brauchst **Geräte bearbeiten** und
**Shell auf Geräten öffnen**. Root, unter Windows SYSTEM, geht nur auf
einem Server, der mit `--shell-user root` oder `--allow-root-shell`
hinzugefügt wurde: Sonst lehnt der Server es ab, und das Gerät auch.

Dasselbe über die Kommandozeile, mit der NeoDesk-ID des Geräts für `<id>`:

```sh
neodesk devices shell <id>
neodesk devices shell-user <id> --shell-user deploy
```

## Berechtigung {#permission}

| Berechtigung | Name in der API | Was sie tut |
|---|---|---|
| **Shell auf Geräten öffnen** | `device.shell` | Terminal und Dateien auf Geräten ohne Desktop öffnen. |

Admins und globale Admins haben sie; Operatoren und Betrachter nicht, bis ein
Admin sie unter **Verwalten**, **Personen**, **Rollen** ankreuzt. Sie ist von
**Mit Geräten verbinden** getrennt: Ein Konto kann das eine ohne das andere
haben. Ein Konto mit nur **Shell auf Geräten öffnen** öffnet im Viewer
Terminals und keine Bildschirmsitzungen.

Die [Client-Funktionen](/docs/people/permissions#client-features) des
Kontos gelten: **Terminal** aus schließt das Terminal, **Dateiübertragung**
aus die Dateien.

## Richtlinie {#policy}

Zwei Einstellungen der Gruppe **Sicherheit** auf der Seite
[Richtlinien](/docs/console/policies) gelten für Server ohne Desktop:

| Einstellung | Werte | Was sie tut |
|---|---|---|
| **Shell auf Geräten ohne Desktop** | An oder aus | Aus: Niemand öffnet ein Terminal auf den Servern der Organisation. Nicht gesetzt erlaubt es. |
| **Anmeldung für Shell und Dateien** | **Konsolenkonto** oder **Gerätepasswort** | Wie eine Sitzung hereinkommt: mit der Berechtigung des Konsolenkontos oder mit dem Gerätepasswort. Nicht gesetzt ist das Konsolenkonto. |

**Dateiübertragung erlauben** aus der Gruppe **Funktionen** schaltet auch die
Dateien ab. **Mitarbeiter, die sich ohne Nachfrage verbinden dürfen** gilt
ebenfalls: Nennt die Liste Konten, öffnen nur diese ein Terminal.
Sitzungsfreigabe und Zeitplan gelten nicht, sie betreffen eine Person am
Computer.

## Im Audit-Log {#in-the-audit-log}

| Eintrag | Wann | Details |
|---|---|---|
| **Shell-Sitzung gestartet** | Der Server hat das Konto für ein Terminal bestätigt. | Der Mitarbeiter, wie er sich verbunden hat, das Konto der Shell und die Relay-Sitzung. |
| **Shell-Sitzung beendet** | Die Terminal-Sitzung ist zu Ende. | Wann sie begann und wie lange sie dauerte, in Sekunden. |
| **Dateisitzung gestartet**, **Dateisitzung beendet** | Dasselbe für die Dateien. | Dasselbe. |
| **Shell- oder Dateisitzung abgelehnt** | Der Server hat das Konto nicht bestätigt. | Der Grund, zum Beispiel „Konto darf sich nicht verbinden“ oder „die Shell ist per Richtlinie aus“. |
| **Shell-Benutzer geändert** | Jemand hat den Shell-Benutzer in der Konsole geändert. | Das Gerät und das neue Konto. |

## Ältere und neuere Versionen {#older-and-newer-versions}

Ein Server ohne diese Funktion beantwortet die Frage des Geräts mit „nicht
gefunden“. NeoDesk Headless verlangt dann das Gerätepasswort, und das
Terminal fragt dich danach. NeoDesk Desktop und ältere Clients melden sich
nie als Server ohne Desktop; für sie zeigt die Konsole weiter **Verbinden**.
