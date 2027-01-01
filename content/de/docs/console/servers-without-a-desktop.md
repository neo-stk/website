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

An einem Server sitzt niemand, der **Erlauben** klickt. Eine Sitzung kommt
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
Hochfahren. Verwende für jedes Release einen eigenen leeren Ordner.
Ersetze `1.8.1` überall durch die heruntergeladene Version.

```sh
# Debian, Ubuntu
sudo apt install ./neodesk-headless_1.8.1_amd64.deb

# RHEL, Fedora, Rocky Linux, AlmaLinux
sudo dnf install ./neodesk-headless-1.8.1.x86_64.rpm

# Jedes andere Linux mit systemd: das portable Paket
tar xzf neodesk-headless-1.8.1-linux-x86_64.tar.gz &&
sudo ./neodesk-headless-1.8.1/install.sh
```

Die Pakete für ARM-Server enden auf `arm64.deb`, `aarch64.rpm` und
`linux-aarch64.tar.gz`. NeoDesk Headless und das Paket von NeoDesk Desktop
lassen sich nicht auf demselben Computer installieren. Das portable `install.sh`
installiert sich nicht über ein `.deb`- oder `.rpm`-Paket und startet den Dienst
`neodesk` selbst neu.

NeoDesk Headless gibt es auch im signierten Paket-Repository unter
pkg.neode.sk. Füge das Repository wie für NeoDesk Desktop hinzu, siehe
[Aus dem Paket-Repository installieren](/docs/getting-started/connect-a-client#install-from-the-package-repository),
und installiere `neodesk-headless` statt `neodesk`. apt und dnf aktualisieren es
dann mit dem übrigen System. Für openSUSE gibt es kein Headless-Paket.

### Windows Server {#windows-server}

NeoDesk Headless läuft auf Windows Server 2019 und neuer, auch auf Server
Core. Lade `neodesk-headless-1.8.1-windows-x86_64.zip` von der
[Download-Seite](/de/download/#headless) herunter, öffne eine PowerShell mit Administratorrechten im
Ordner des Downloads und führe aus:

```powershell
Expand-Archive .\neodesk-headless-1.8.1-windows-x86_64.zip -DestinationPath . -ErrorAction Stop
powershell -ExecutionPolicy Bypass -File .\neodesk-headless-1.8.1-windows-x86_64\install.ps1
```

Um schon bei der Installation beizutreten, ergänze den
`powershell`-Befehl oben um eine der folgenden Optionen. Die Werte findest du
unter [Mit deinem Server verbinden](#join-it-to-your-server).

- `-Join "<invite>"` übernimmt einen Einladungslink oder Code. Beginnt der Link
  mit `http://`, ergänze `-Key <key>` mit dem Schlüssel des Servers, und
  `-Api <url>`, wenn die API auf einem anderen Host liegt als der Link.
- `-Enroll -Server <host> -Key <key> -Token <token>` nutzt ein Rollout-Token.
  Du kannst `-Api <url>` und `-Group <folder>` ergänzen.

Beide Varianten akzeptieren `-ShellUser <account>` und `-AllowRootShell`.
Ohne `-ShellUser` laufen Sitzungen unter dem Konto, das den Installer gestartet hat.

`-FirewallRules 1` legt Regeln in der Windows-Firewall an, `-FirewallRules 0`
entfernt sie. Ohne diese Option legt die Erstinstallation keine Regeln an.
Ein Update behält die bisherige Wahl.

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
Die Richtlinie **Updates automatisch installieren** gilt für Headless nicht.

Egal, wie du aktualisierst: Der Server behält seine ID, seinen Beitritt, den
Shell-Benutzer und seine Einstellungen. Der Dienst startet neu, dabei enden
offene Terminals und Dateisitzungen.

**Mit apt oder dnf**

Ein Server, der das
[Paket-Repository](/docs/getting-started/connect-a-client#install-from-the-package-repository)
hat, aktualisiert NeoDesk Headless mit dem übrigen System:

```sh
# Debian, Ubuntu
sudo apt update && sudo apt upgrade

# RHEL, Fedora, Rocky Linux, AlmaLinux
sudo dnf upgrade
```

Hast du ein heruntergeladenes `.deb` oder `.rpm` installiert, füge das
Repository einmal hinzu, dann kommen die nächsten Updates von dort.

Unter Debian und Ubuntu nimmt `unattended-upgrades` nur die Quellen der
Distribution, bis du andere erlaubst. Damit NeoDesk dabei ist, schreib das hier
in eine Datei wie `/etc/apt/apt.conf.d/52neodesk`:

```text
Unattended-Upgrade::Origins-Pattern {
  "origin=NeoDesk,codename=stable";
};
```

**Es sich selbst aktualisieren lassen**

Unter Windows und mit dem portablen Paket unter Linux kann NeoDesk Headless
sich selbst aktualisieren. Das tut es erst, wenn du es auf dem Server selbst
einschaltest. Unter Linux:

```sh
sudo neodesk --option allow-headless-auto-update Y
```

Unter Windows, in einer PowerShell mit Administratorrechten:

```powershell
& "$env:ProgramFiles\NeoDesk Headless\neodesk.exe" --option allow-headless-auto-update Y
```

Es sucht dann alle sechs Stunden auf GitHub nach einem neuen Release und wartet,
bis kein Terminal, keine Dateisitzung und keine Aufgabe mehr offen ist. Nach dem
Update prüft es, ob die neue Version läuft und sich bei deinem Server
registriert. Wenn nicht, kommt die alte Version zurück.

Ab NeoDesk Server 4.3.7 geht das auch aus der Konsole, sobald ein Administrator des
Computers deinen Server erlaubt hat:

- **Für eine Organisation:** Schalte **NeoDesk Headless automatisch aktualisieren**
  in ihren [Richtlinien](/docs/console/policies) ein, Gruppe **Sicherheit**. Es ist
  anfangs aus. Ein Computer in mehreren Organisationen aktualisiert sich nur dann
  selbst, wenn es in allen an ist.
- **Für einen Computer:** Klicke im Tab **Hardware** oder **Aktionen** des Geräts
  auf **Jetzt aktualisieren**. Du brauchst **Geräte bearbeiten**. Das Update wartet
  auf offene Sitzungen und Aufgaben und beendet keine davon. Läuft auf dem
  Computer schon die neueste Version, sagt der Tab das.

Der Tab **Hardware** zeigt, wie das Update steht und warum eines fehlgeschlagen
ist. Erreicht der Computer GitHub nicht, bekommt er das Release von deinem Server.
Er installiert nur Pakete mit der Signatur von NeoDesk.

Eine Installation bis 1.7.2 musst du vorher einmal von Hand aktualisieren:

- **Windows:** Führe das `install.ps1` aus dem Zip von 1.8.1 aus. Ersetze nicht
  nur `neodesk.exe`.
- **Linux, portables Paket:** Führe das `install.sh` aus dem Paket von 1.8.1
  aus.

Lässt deine Windows-Firewall nur das installierte Programm nach außen, erreicht
das Update deinen Server nicht. Es wird dann abgebrochen, und das steht im Log.
Gib auch `C:\Program Files\NeoDesk Headless\update\stage\old\neodesk.exe` nach
außen frei, oder führe `install.ps1 -FirewallRules 1` aus, das diese Regel
anlegt.

**Von Hand**

Lade das neue Paket in einen leeren Ordner und folge den Schritten unter
[Installieren](#install-it), mit der neuen Version in jedem Dateinamen.

### Entfernen {#remove-it}

Unter Windows Server führst du `install.ps1 -Uninstall` aus (oder mit
`-KeepData`, um ID und Beitritt zu behalten), wie unter
[Windows Server](#windows-server) beschrieben.

Unter Linux entfernst du das Paket über deine Paketverwaltung:

```sh
# Debian, Ubuntu
sudo apt remove neodesk-headless

# RHEL, Fedora, Rocky Linux, AlmaLinux
sudo dnf remove neodesk-headless
```

Unter Debian und Ubuntu entfernt `apt purge` außerdem
`/etc/neodesk/neodesk-install.txt` und `/etc/neodesk/install-kind`. Beim
portablen Linux-Paket stoppst du den Dienst, hebst aktive Ressourcen- oder
Isolierungsregeln auf, deaktivierst die Units und entfernst die Dateien:

```sh
sudo systemctl stop neodesk
sudo /usr/bin/neodesk --lift-resource-rules
sudo systemctl disable neodesk neodesk-isolation
sudo rm -f /usr/bin/neodesk /etc/systemd/system/neodesk.service /etc/systemd/system/neodesk-isolation.service /etc/neodesk/install-kind /etc/neodesk/neodesk-install.txt
sudo systemctl daemon-reload
```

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
| `--key <key>` | Der Schlüssel des Servers, für einen Link, der mit `http://` beginnt. Siehe [Auf der Kommandozeile beitreten](/docs/getting-started/connect-a-client#join-from-the-command-line). |
| `--api <url>` | Die reine API-Adresse (ohne Pfad), zusammen mit `--key`, wenn die API auf einem anderen Host liegt als ein `http://`-Link. |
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
Vorrang. `--enroll` nimmt wie `--join` auch `--shell-user <account>` und
`--allow-root-shell` an. Der Befehl schreibt die Servereinstellungen und das Token nach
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
haben. Ein Konto mit nur **Shell auf Geräten öffnen** öffnet in der
Konsole Terminals und keine Bildschirmsitzungen, auch über einen Link, der nicht
sagt, was von beidem gemeint ist.
Dateien öffnet es nur auf Geräten ohne Desktop und auf einem verwalteten Mac,
solange dort niemand angemeldet ist. Ein älterer Companion auf dem Mac sagt dem
Server nicht, ob jemand angemeldet ist; dort öffnet so ein Konto ein Terminal
und keine Dateien.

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
