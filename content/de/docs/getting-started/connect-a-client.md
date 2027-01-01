---
title: Einen RustDesk-Client verbinden
description: Trage deinen Server mit den vier Werten von der Startseite der Konsole in einen RustDesk-Client ein.
order: 6
seoTitle: RustDesk-Client mit deinem NeoDesk-Server verbinden
---

Ein RustDesk-Client verbindet sich mit deinem Server, sobald er vier Werte
kennt: den ID-Server, den Relay-Server, den API-Server und den Schlüssel des
Servers. Die Konsole zeigt alle vier auf **Start**. Diese Seite
erklärt, wo die Werte im Client hingehören und was passiert, wenn der Client
verbunden ist.

Bei NeoDesk Companion musst du nichts davon eintippen: Ein Einladungslink aus
**Computer hinzufügen** installiert die App und verbindet den Computer mit deinem
Server, siehe [Computer hinzufügen](/docs/console/add-a-computer). Ohne
Einladung nimmst du die Datei des Companions oder von NeoDesk Desktop für dein System von der
[Download-Seite](/de/download/). Unter Windows brauchen NeoDesk Desktop ab
1.6.0 und NeoDesk Companion ab 0.0.18 Windows 10 oder 11 oder Windows
Server 2016 und neuer. Für Windows 7 und 8 ist
[NeoDesk Client 1.5.0](https://github.com/neo-stk/neodesk-client/releases/tag/desktop-v1.5.0) die letzte
Version von Desktop und NeoDesk Companion 0.0.17 die letzte des Companion.

NeoDesk Desktop hat keinen eingebauten ID-Server. Bis eine Einladung, ein
Kopplungscode oder seine Einstellungen ihm deinen Server nennen, verbindet er
sich mit keinem Server, und er weicht nie auf einen öffentlichen aus. Ein
normaler RustDesk-Client ohne eingetragenen ID-Server nutzt dagegen den
öffentlichen Server von RustDesk.

## Den RustDesk-Client installieren {#install-the-rustdesk-client}

NeoDesk funktioniert mit dem normalen RustDesk-Client. Du bekommst ihn auf der
Release-Seite von RustDesk auf GitHub; **Start** verlinkt sie unter
**RustDesk herunterladen**. Es gibt Versionen für Computer und für Handys.

## Die vier Werte holen {#get-the-four-values}

Öffne in der Konsole **Support**, **Start**. Die Seitenspalte
**Client-Einrichtung** enthält die Werte:

| Wert | Was es ist |
|------|------------|
| ID-Server | Der Hostname oder die IP-Adresse, bei der sich die Clients registrieren |
| Relay-Server | Die Adresse des Relay-Servers mit Port, meist 21117 |
| API-Server | Die vollständige Adresse der API, mit `http://` oder `https://` und dem Port 21121 |
| Schlüssel | Der öffentliche Schlüssel des Servers. **Anzeigen** blendet ihn ein. |

![Die Startseite mit der markierten Spalte Client-Einrichtung](shot:client-setup)

Über den Werten zeigt **Client-Serveradresse** die Adresse, für die sie gebaut
sind. Prüfe, ob deine Geräte diese Adresse erreichen. Steht dort `localhost`,
warnt dich die Konsole, denn kein anderer Computer und kein Handy erreicht
diese Adresse.

Um die Werte für eine andere Adresse zu sehen, gib sie in
**Client-Serveradresse** ein und wähle **Werte anzeigen**. Das ändert nur, was
du in diesem Browser-Tab siehst. Die Adresse für alle Clients legst du in den
Einstellungen unter **Öffentliche Client-Endpunkte** fest, siehe
[Die Adresse für die Clients festlegen](/docs/getting-started/first-sign-in#set-the-address-clients-use).

**Verwalten**, **Geräte hinzufügen**, Tab **Manuelle Einrichtung** zeigt
dieselben Werte auf einer eigenen Seite; **Serverschlüssel und QR-Code** auf
**Start** öffnet sie. Dazu kommen die **Konfigurationszeichenfolge**, die alle vier in
einer Zeile enthält (dieselbe Zeichenfolge, die **Deploy-String kopieren** auf
**Start** kopiert), der QR-Code für Handys unter **Handy einrichten** und der
Schlüssel als Datei `id_ed25519.pub` unter **Downloads**.

## Die Werte im Client eintragen {#enter-the-values-in-the-client}

Öffne im RustDesk-Client **Einstellungen**, dann **Netzwerk**. Zeigt er
**Netzwerkeinstellungen entsperren**, wähle das zuerst. Öffne dann
**ID/Relay-Server**. Kopiere jeden Wert mit seiner Schaltfläche **Kopieren**
und füge ihn in das gleichnamige Feld ein: ID-Server, Relay-Server, API-Server
und Schlüssel.

Im normalen RustDesk-Client kann **API-Server** leer bleiben. Der Client
nutzt dann den Host des ID-Servers und dessen Port minus zwei (Standard 21114).
NeoDesk Desktop und Companion nutzen auch bei geändertem ID-Port 21121. Eine Installation von vor der Zeit, als ihr
Installer 21114 öffnete, öffnet ihn, wenn du den Installer erneut ausführst,
oder du legst die Regel selbst an, siehe [Ports](/docs/operations/ports).
**API-Server** einzutragen, hier `http://desk.example.com:21121`, funktioniert
genauso. Kommen die Aufrufe
nicht an, verbindet sich das Gerät trotzdem, aber die Konsole bekommt nie
seinen Namen, sein Betriebssystem oder seine Version, und die Anmeldung im
Client und sein Adressbuch funktionieren nicht. Richtest du NeoDesk Desktop von
Hand ein und lässt **API-Server** leer, nutzt es Port 21121 auf
dem Host des ID-Servers, hier also `http://desk.example.com:21121`. Trage das
Feld auch dort ein, wenn die API unter einer anderen Adresse liegt, etwa der
eines Reverse Proxys.

**Alles kopieren** kopiert die vier Werte auf einmal, einen pro Zeile, damit du
sie jemandem schicken kannst, der den Client einrichtet:

```text
ID-Server: desk.example.com
Relay-Server: desk.example.com:21117
API-Server: http://desk.example.com:21121
Schlüssel: <the server's public key>
```

### Handys und Tablets {#phones-and-tablets}

**QR anzeigen** zeigt die Konfiguration als QR-Code. Scanne ihn mit der
RustDesk-App, dann trägt sie die Servereinstellungen ein.

Auf Handys und Tablets mit RustDesk 1.4.9 oder neuer muss die App zuerst
Servereinstellungen aus Links erlauben, über ihre Einstellung
`allow-deep-link-server-settings`. Ist das nicht der Fall, öffne **Mehr** neben
**QR anzeigen**, wähle **Deploy-String kopieren** und importiere diesen String
in der App unter Netzwerk, Serverkonfiguration importieren.

### Viele Computer {#many-computers}

Für viele Computer kann eine Einladung aus **Computer hinzufügen** mehrmals
gelten. Dem normalen RustDesk-Client kann ein Skript oder ein Werkzeug wie
Intune die Konfigurationszeichenfolge übergeben, die du über **Mehr**, dann
**Deploy-String kopieren** bekommst. Unter Windows kann es stattdessen das
Skript aus **Mehr**, dann **Windows-Installationsskript (Intune)** ausführen.
[Viele Computer auf einmal einrichten](/docs/getting-started/connect-a-client/many-computers)
erklärt beides.

## Mit Code koppeln {#pair-with-code}

**Mit Code koppeln** ist für die eigenen Apps von NeoDesk gedacht. Der
normale RustDesk-Client hat kein Feld für einen Code, nutze für ihn also die
vier Werte von oben.

1. Wähle **Mit Code koppeln**. **Serveradresse** ist mit der Client-Adresse aus
   **Start** ausgefüllt: ein Domainname oder eine IP-Adresse, ohne Port.
2. Gib dem Code bei Bedarf eine **Bezeichnung**, etwa den Namen des Laptops.
3. Wähle **Code erstellen**.

Die Konsole zeigt einen Code aus sechs Zeichen. Er wird nur einmal angezeigt,
funktioniert einmal und gilt 10 Minuten. Gib auf dem Gerät die Serveradresse
und den Code ein. Der Client bekommt dann dieselben Werte wie bei der
Einrichtung von Hand, und für das Gerät gilt der Beitrittsmodus wie für jedes
andere.

**Verwalten**, **Geräte hinzufügen**, **Tokens und Codes**, Tab **Kopplungscodes** listet die Codes,
die noch aktiv sind, und lässt dich einen davon
widerrufen. Die Schaltfläche **Mit Code koppeln** erscheint nur bei Konten, die
neue Geräte genehmigen dürfen.

## Auf der Kommandozeile beitreten {#join-from-the-command-line}

Ein installiertes NeoDesk Desktop oder NeoDesk Headless tritt auch mit einem
Befehl bei. Nimm den Link aus **Computer hinzufügen**, mit der Adresse deiner
Konsole für `<server-address>` und dem Code des Links für `<invite-code>`. Unter
Linux:

```bash
sudo neodesk --join "https://<server-address>/join/<invite-code>"
```

Unter Windows, in einer PowerShell mit Administratorrechten, wieder mit
`<server-address>` und `<invite-code>`:

```powershell
& "$env:ProgramFiles\NeoDesk Desktop\neodesk.exe" --join "https://<server-address>/join/<invite-code>"
```

Auf einem installierten Computer, der schon einen Server hat, braucht der
Beitritt zu einem anderen Server auf der Kommandozeile Administratorrechte.
Unter Linux kann dein Server mit einem https-Link außerdem
[den Desktop verwalten](/docs/console/fleet-tasks#manage-a-linux-desktop), sobald
das jemand in der Konsole genehmigt hat.

Ohne HTTPS beweist nichts, welcher Server antwortet. Beginnt der Link mit
`http://`, zeigt der Befehl deshalb den Server und seinen Schlüssel und fragt
einen Administrator, bevor der Server den Computer verwalten darf: In einem
Terminal wartet er bis zu zwei Minuten auf `y`, ohne Terminal gibt er stattdessen
den `--allow-server`-Befehl aus. Vergleiche den Schlüssel mit dem unter
**Verwalten**, **Geräte hinzufügen**, **Manuelle Einrichtung**.

In einem Skript kann niemand antworten. Nenne den Schlüssel dann im Befehl. Setze
ihn für `<key>` ein, und wie oben die Adresse und den Code für `<server-address>`
und `<invite-code>`:

```bash
sudo neodesk --join "http://<server-address>/join/<invite-code>" --key <key>
```

`--key` gilt nur mit einem Einladungslink, nicht mit einem bloßen Code. Stimmt
der Schlüssel, kommt keine Frage. Stimmt der Schlüssel oder die API-Adresse
nicht, ändert sich auf dem Computer nichts, und eine einmalige Einladung ist
danach verbraucht. Liegt die API auf einem anderen Host als der Link, ergänze
zusammen mit `--key` noch `--api` mit der reinen API-Adresse ohne Pfad. Ab
NeoDesk Server 4.3.6 steht der Schlüssel schon in den Befehlen der Konsole.
Computer, die ihren Server schon erlauben, behalten das bei, und für Server mit
HTTPS ändert sich nichts.

## Aus dem Paket-Repository installieren {#install-from-the-package-repository}

NeoDesk Desktop für Linux gibt es auch aus einem signierten
Paket-Repository unter pkg.neode.sk, für amd64 (x86_64) und arm64 (aarch64).
Dein System aktualisiert NeoDesk dann mit seinen normalen Updates. Für Server
ohne Desktop finden apt und dnf dort auch `neodesk-headless`, siehe
[Server ohne Desktop](/docs/console/servers-without-a-desktop#install-it). Dieselben
Pakete gibt es als Dateien auf der [Download-Seite](/de/download/). Der
Schlüssel des Repositorys hat den Fingerabdruck
`D9D7 D06A FB85 0424 31C6 08AB 79E8 A31B 2625 AA7B` und gilt bis zum
22. November 2029.

Nach der Installation lässt du den Computer mit dem Code einer Einladung deinem
Server beitreten: in NeoDesk unter **Einstellungen**, **Server**, **Server
beitreten**, oder [auf der Kommandozeile](#join-from-the-command-line).

### Debian und Ubuntu {#debian-and-ubuntu}

1. Installiere curl:

   ```bash
   sudo apt install curl
   ```

2. Leg den Ordner für den Schlüssel an und lade den Schlüssel hinein:

   ```bash
   sudo install -d -m 0755 /etc/apt/keyrings
   ```

   ```bash
   sudo curl -fsSLo /etc/apt/keyrings/neodesk.gpg https://pkg.neode.sk/neodesk.gpg
   ```

3. Füg das Repository hinzu:

   ```bash
   echo "deb [signed-by=/etc/apt/keyrings/neodesk.gpg] https://pkg.neode.sk/deb stable main" | sudo tee /etc/apt/sources.list.d/neodesk.list
   ```

4. Lies die Paketlisten neu ein und installiere dann NeoDesk:

   ```bash
   sudo apt update
   ```

   ```bash
   sudo apt install neodesk
   ```

Der Schlüssel gilt nur für dieses Repository (`signed-by`), nicht für deine
anderen Paketquellen.

### Fedora, RHEL, Rocky Linux und AlmaLinux {#fedora-rhel-rocky-linux-and-almalinux}

Füg das Repository hinzu:

```bash
sudo curl -fsSLo /etc/yum.repos.d/neodesk.repo https://pkg.neode.sk/rpm/neodesk.repo
```

Installiere dann NeoDesk:

```bash
sudo dnf install neodesk
```

dnf fragt einmal, ob es den NeoDesk-Schlüssel importieren soll. Vergleiche den
Fingerabdruck oben, bevor du mit Ja antwortest.

### openSUSE und SLES {#opensuse-and-sles}

Füg das Repository hinzu, lies es ein und installiere dann NeoDesk:

```bash
sudo zypper addrepo https://pkg.neode.sk/suse/neodesk.repo
```

```bash
sudo zypper refresh
```

```bash
sudo zypper install neodesk
```

zypper fragt, ob es dem NeoDesk-Schlüssel vertrauen soll. Vergleiche den
Fingerabdruck oben und wähle dann, ihm immer zu vertrauen.

### Release Candidates {#release-candidates}

Die Suite `testing` enthält Release Candidates und Releases. Du bekommst, was
neuer ist.

Unter Debian und Ubuntu schreibst du in der `echo`-Zeile oben `testing` statt
`stable`.

Unter Fedora und Verwandten installierst du einmal daraus:

```bash
sudo dnf --enablerepo=neodesk-testing install neodesk
```

Damit es eingeschaltet bleibt, setz in `/etc/yum.repos.d/neodesk.repo` unter
`[neodesk-testing]` `enabled=1`.

Unter openSUSE schaltest du es ein:

```bash
sudo zypper modifyrepo --enable neodesk-testing
```

### Entfernen {#remove}

Unter Debian und Ubuntu entfernst du NeoDesk, dann das Repository und seinen
Schlüssel:

```bash
sudo apt remove neodesk
```

```bash
sudo rm /etc/apt/sources.list.d/neodesk.list /etc/apt/keyrings/neodesk.gpg
```

Unter Fedora und Verwandten:

```bash
sudo dnf remove neodesk
```

```bash
sudo rm /etc/yum.repos.d/neodesk.repo
```

Unter openSUSE:

```bash
sudo zypper remove neodesk
```

```bash
sudo zypper removerepo neodesk neodesk-testing
```

Installierst du NeoDesk später neu, gehört der Computer weiter zu deinem Server,
aber ein Administrator muss den Server noch einmal erlauben:

```bash
sudo neodesk --allow-server
```

Ein [verwalteter Linux-Desktop](/docs/console/fleet-tasks#manage-a-linux-desktop)
tritt stattdessen noch einmal mit seinem https-Link bei. Bei einem Update ist
beides nicht nötig.

## Die Apps aktualisieren {#update-the-apps}

Ein installiertes NeoDesk Desktop unter Windows und macOS aktualisiert sich
selbst. Es installiert eine neue Version nur direkt nach dem Start des
Computers oder einer Anmeldung und wartet, solange eine Sitzung läuft. Später,
während es läuft, ersetzt es sich nie. Ist **Updates automatisch installieren**
in den Einstellungen aus, zeigt Desktop neue Versionen auf seiner Startseite,
und du installierst sie mit einem Klick auf **Update**. Ein Server kann die
Einstellung für seine Geräte mit der Richtlinie **Updates automatisch
installieren** ein- oder ausschalten.

Ein installierter NeoDesk Companion unter Windows und macOS aktualisiert sich
genauso, aber über deinen Server statt über GitHub: Dein Server importiert
jedes neue Companion-Release, und die Companions holen es dort ab. Unter
macOS braucht das den Hintergrunddienst des Companions. Siehe
[Updates](/docs/console/companion#updates) auf der Seite zum Companion.

NeoDesk Headless aus dem Paket-Repository aktualisieren apt und dnf. Unter
Windows, und unter Linux ohne Paket, kann es sich selbst aktualisieren, sobald du
das einschaltest, siehe
[Aktualisieren](/docs/console/servers-without-a-desktop#update-it).

NeoDesk Desktop und NeoDesk Companion installieren sich über eine vorhandene
Installation, auch über eine aus der Zeit vor ihren jetzigen Namen, NeoDesk
Client und NeoDesk Support Agent. Der Computer behält seine ID, seinen Server
und seine Einstellungen.

- **Windows:** Starte die neue exe oder das neue MSI über der installierten
  App. Sie ersetzen den alten Ordner, den Dienst und die Einträge im
  Startmenü. Desktop liegt in `C:\Program Files\NeoDesk Desktop\` und läuft
  als Dienst NeoDesk Desktop, der Companion in
  `C:\Program Files\NeoDesk Companion\` als Dienst NeoDesk Companion.
  Computer mit Windows 7 oder 8 bleiben bei NeoDesk Client 1.5.0: Neuere
  Versionen laufen dort nicht, und ihr MSI bricht mit „braucht Windows 10
  oder neuer“ ab.
- **Linux:** Das Paket von Desktop heißt weiter `neodesk`, deshalb
  aktualisiert die Paketverwaltung es wie jedes andere Paket, aus dem
  Paket-Repository oder aus einer heruntergeladenen Datei.
- **macOS:** Die Apps heißen `NeoDesk Desktop.app` und
  `NeoDesk Companion.app`. NeoDesk Client 1.5.0 kann sich nicht selbst
  aktualisieren, dieses erste Update machst du von Hand: das neue Disk-Image herunterladen, NeoDesk Desktop in
  Programme ziehen und öffnen. Es bietet an, seinen Dienst neu zu
  installieren, und entfernt die alte `NeoDesk Client.app`.

::: note
Ab NeoDesk Desktop 1.6.0-rc.3 und NeoDesk Companion 0.0.16 sind die Builds
für macOS mit einer Developer ID signiert und notarisiert, macOS öffnet sie
also ohne Warnung. Erlaube beim ersten Update von einem älteren Build nur die
[macOS-Berechtigungen](/docs/getting-started/connect-a-client/macos-permissions),
nach denen die App fragt. Companion braucht Bildschirmaufnahme und
Bedienungshilfen. Desktop für ausgehende Verbindungen braucht nur die
Eingabeüberwachung. Nimmt Desktop auch Verbindungen an, braucht es alle drei.
Spätere Updates behalten die Berechtigungen.
NeoDesk Client 1.5.0 ist nicht
notarisiert: Beim ersten Start meldet macOS, dass es die App nicht prüfen
kann, und du öffnest **Systemeinstellungen**, **Datenschutz & Sicherheit**
und klickst auf **Dennoch öffnen**.
:::

## Links, die die App öffnen {#links-that-open-the-app}

Ein Link kann auf dem Computer, auf dem jemand ihn anklickt, eine Client-App
starten:

- `neodesk://`-Links öffnen NeoDesk Desktop. Es übernimmt dieses Schema
  unter Windows, macOS und Linux. Auf einem Computer, der auch NeoDesk
  Companion hat, reicht Desktop die Links des Companions an ihn weiter
  (Support-Einladungen, Beitritte, **Hilfe holen** und **Meine Tickets**), und
  auf einem Mac reicht der Companion die Links von Desktop genauso weiter. Ist
  nur der Companion installiert, öffnet er sie selbst.
- `rustdesk://`-Links gehören dem normalen RustDesk. Unter Windows übernimmt
  NeoDesk Desktop sie nur auf einem Computer ohne normales RustDesk, wenn
  kein anderes Programm sie hat, und gibt sie zurück, wenn es entfernt wird.
  Unter Linux und macOS übernimmt es sie nie.

Die Konsole öffnet ein Gerät in NeoDesk Desktop mit einem `neodesk://`-Link:
**In NeoDesk Desktop öffnen** in der Geräteliste und auf der Seite des Geräts
und **NeoDesk Desktop** unter **In NeoDesk Desktop öffnen** in der
[Schnellhilfe](/docs/console/quick-support). **In RustDesk öffnen** und die
anderen RustDesk-Auswahlen daneben nutzen `rustdesk://` für das normale
RustDesk. Für Handys gibt es keine NeoDesk-App, dort bietet die Konsole die
RustDesk-App an.

Diese Links öffnen die Sitzung auf deiner Seite. Die Schnellhilfe braucht
NeoDesk nur auf dem Computer, dem du hilfst: Dort startet die Person NeoDesk
Companion, und du verbindest dich mit NeoDesk Viewer im Browser oder mit
NeoDesk Desktop oder RustDesk.

## Wenn der Client verbunden ist {#after-the-client-connects}

Was dann passiert, hängt vom Beitrittsmodus des Servers ab:

- **Offen**: Das Gerät wird sofort aufgenommen und erscheint unter **Geräte**,
  dann **Alle Geräte**.
- **Verwaltet**: Das Gerät wartet unter **Geräte**, dann
  **Warten auf Beitritt**. Es kann sich nicht verbinden, bis jemand
  **Genehmigen** wählt und ihm einen Namen gibt. Der normale RustDesk-Client
  zeigt währenddessen **Bereit**. Die Anfrage zeigt seinen Namen, sobald der
  Client seine Systeminformationen an den API-Server geschickt hat; bis dahin
  vergleichst du die ID in der Anfrage mit der im RustDesk-Fenster.
- **Gesperrt**: Nur Geräte mit einem Gerätetoken werden aufgenommen, alle
  anderen abgewiesen. Ein normaler RustDesk-Client, 1.5 oder neuer, tritt mit
  `rustdesk --deploy --token <device-token>` bei, siehe
  [Per Skript mit einem Gerätetoken beitreten](/docs/console/enrollment#join-by-script-with-a-device-token).

Solange ein normaler Client auf eine Genehmigung oder ein Token wartet, steht
in seinem Log „Server requires deployment.“, mit der Bitte,
`rustdesk --deploy --token` mit einem „api_token“ auszuführen. Gemeint ist ein
Gerätetoken aus
**Verwalten**, **Geräte hinzufügen**, **Tokens und Codes**, **Gerätetokens**, kein API-Token der
Konsole. Derselbe Befehl erspart auch im Modus **Verwaltet** das Warten.

Eine neue Installation startet im Modus **Verwaltet**, mit Docker, unter Linux
und unter Windows. Ein Computer, der mit einer Einladung aus
**Computer hinzufügen** beitritt, überspringt das Warten in jedem Modus: Er
wird gleich genehmigt aufgenommen.
[Warten auf Beitritt](/docs/console/enrollment) erklärt die Modi und wie du
sie änderst. Mehr zur Geräteliste steht unter
[Die Geräteliste](/docs/console/devices).

## Im Client anmelden {#sign-in-from-the-client}

Wer ein Konto auf dem Server hat, kann sich im Client anmelden. Der Client holt
dann das zugehörige Adressbuch vom Server. Mitglieder einer Organisation
bekommen auch die Kontakte, die sie teilt, siehe
[Das gemeinsame Adressbuch](/docs/people/organizations#the-shared-address-book).

### Über den Browser anmelden {#sign-in-through-the-browser}

Der Anmeldedialog von NeoDesk Desktop beginnt mit **Mit NeoDesk anmelden**.
Der normale RustDesk-Client zeigt dieselbe Möglichkeit als NeoDesk unter dem
Passwortformular.

1. Klicke auf **Mit NeoDesk anmelden**. Der Client öffnet die Webkonsole im
   Browser des Computers und zeigt „Warte darauf, dass du die Anmeldung im
   Browser erlaubst“.
2. Ist der Browser nicht bei der Konsole angemeldet, meldest du dich dort
   zuerst an, wie sonst auch: mit Passwort, Zwei-Faktor-Code oder
   [Single Sign-on](/docs/people/oidc). Die Konsole kehrt danach zur Anfrage
   zurück.
3. Die Seite **Bei NeoDesk Desktop anmelden** zeigt den Computer, der fragt:
   Name, System, NeoDesk-ID, IP-Adresse und wann er gefragt hat. Prüfe, dass es
   der Computer vor dir ist, und klicke auf **Erlauben**.
4. Die Seite sagt „Die App ist angemeldet“, und der Client ist mit deinem Konto
   angemeldet. Den Tab kannst du schließen.

Klicke nur dann auf **Erlauben**, wenn du die Anmeldung gerade selbst
gestartet hast. Wer dir so einen Link schickt, will seinen eigenen Computer an
deinem Konto anmelden; klicke dann auf **Ablehnen**. **Ablehnen** beendet die
Anfrage, und der Client meldet, dass die Anmeldung im Browser abgelehnt wurde.

Eine Anfrage gilt fünf Minuten und lässt sich einmal beantworten. Danach sagt
die Seite „Diese Anmeldung ist beendet“, und der Client bittet dich, neu zu
beginnen. Ist das Konto deaktiviert oder muss es erst die
Zwei-Faktor-Anmeldung einrichten oder ein neues Passwort wählen, sagt die
Seite das, und der Client wird nicht angemeldet.

Der Link im Browser führt zur Adresse der Konsole: **Konsolenadresse** unter
**Einstellungen**, **Anmeldung**, **Single Sign-on**, wenn sie gesetzt ist, sonst
`PANEL_PUBLIC_URL` oder `PUBLIC_URL` (siehe
[Konfiguration](/docs/operations/configuration)). Fehlt all das, nimmt der
Server den Hostnamen, unter dem der Client ihn erreicht hat, mit dem Port der
Konsole. Hinter einem Reverse Proxy setzt du `PANEL_PUBLIC_URL` auf die
öffentliche Adresse; das Installationsskript tut das, wenn es den Proxy
einrichtet. Findet der Server gar keine Adresse, zeigt der Client „The web
console's address is not set.“

Erlaubte und abgelehnte Anfragen stehen im Audit-Log der Konsole, die
Anmeldung des Clients mit der Methode `console_device_login`.

### Mit Passwort anmelden {#sign-in-with-a-password}

Der Anmeldedialog des Clients nimmt auch Benutzername und Passwort des Kontos.
Nutzt das Konto die Zwei-Faktor-Anmeldung, fragt der Client auch nach dem
Code. Konten mit Single Sign-on können sich nicht mit Passwort anmelden; sie
nutzen den Browser oder die Schaltfläche des Anbieters, wenn
[Single Sign-on](/docs/people/oidc#single-sign-on-in-the-client) eingeschaltet
ist.

Wie lange der Client angemeldet bleibt, legst du unter **Einstellungen**,
**Anmeldung**, **RustDesk-Clientsitzungen** fest, siehe
[Sitzungen und fehlgeschlagene Anmeldungen](/docs/people/users-and-roles#sessions-and-failed-sign-ins).

## Der Client verbindet sich nicht {#it-does-not-connect}

Geh diese Punkte der Reihe nach durch:

- **Ports.** Das Netzwerk des Clients muss den Server auf 21116 über TCP und
  UDP, auf 21115 und 21117 über TCP und auf dem Port aus dem Wert für den API-Server
  erreichen. Die Installation öffnet sie auf dem Server, wo sie kann. Ein
  Router oder eine Cloud-Firewall vor dem Server muss sie aber ebenfalls
  durchlassen. Siehe [Ports und Firewall](/docs/operations/ports).
- **Adresse.** ID- und Relay-Server müssen eine Adresse sein, die das Gerät von
  seinem Standort aus erreicht. Eine LAN-Adresse funktioniert nur innerhalb
  dieses Netzwerks. Prüfe bei Docker die Zeile mit `Relay IP:` oder `Detected public IP` im Log des
  Containers, siehe [Die Relay-Adresse](/docs/getting-started/docker#the-relay-address).
- **Schlüssel.** Füge den Schlüssel noch einmal mit **Kopieren** ein. Wurde das
  Schlüsselpaar des Servers gelöscht, hat der Server ein neues erzeugt, und
  jeder Client braucht den neuen Schlüssel.
- **API-Server.** Er beginnt mit `http://` oder `https://` und endet mit dem
  Port, den **Start** zeigt, also 21121. Der eigene Port der Konsole, 3375
  (5000 bei älteren Installationen), ist der falsche. Prüfe bei leerem Feld für NeoDesk TCP 21121 und für RustDesk den ID-Port minus zwei (meist 21114). Prüfe auch die Firewalls vor dem Server.
- **`https://` mit Port.** NeoDesk Desktop und der Companion nutzen den Port
  einer `https://`-Adresse so, wie er dasteht, `https://desk.example.com:21114`
  eingeschlossen. Releases bis NeoDesk Desktop 1.6.0-rc.3 und NeoDesk
  Companion 0.0.17 ließen `:21114` weg und gingen auf 443. Steht ein Reverse
  Proxy auf 443 vor der API, schreib die Adresse ohne Port,
  `https://desk.example.com`.
- **Proxy.** Steht in den Einstellungen ein Proxy, verbindet sich NeoDesk nur
  über ihn, auch für den Support-Chat. Ist der Proxy falsch, bleibt der Computer
  offline, bis die Einstellung stimmt, und die Startseite der App sagt das. Prüfe
  ihn unter **Einstellungen**, **Server**. Eine Adresse ohne Protokoll, etwa
  `proxy.example.com:1080`, zählt als SOCKS5-Proxy.
- **Eine öffentliche Adresse.** Erreichen mehrere Computer in einem Büro den
  Server über dieselbe öffentliche Adresse, kann eine Sitzung, die einer von
  ihnen startet, mit „ID does not exist“ fehlschlagen (im deutschen Client
  „Diese ID existiert nicht.“). Siehe
  [Fehlersuche](/docs/operations/troubleshooting#clients-show-not-ready-or-cannot-connect).
- **Genehmigung.** Schau im Modus **Verwaltet** unter
  **Warten auf Beitritt** nach. Das Gerät kann sich nicht verbinden, bis
  jemand es genehmigt, auch wenn der RustDesk-Client **Bereit** zeigt.

[Fehlersuche](/docs/operations/troubleshooting) hilft weiter.
