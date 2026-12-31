---
title: NeoDesk Companion
description: Bring NeoDesk Companion auf die Computer, die du betreust, damit Leute Hilfe holen, dir schreiben und Tickets eröffnen, und installiere ihn still per MSI.
order: 6.5
---

NeoDesk Companion ist die App für den Computer, den du betreust. Er ist für
die Person gemacht, die daran sitzt, nicht für die Helfer: Er hat keine
Einstellungen, keine ID und kein Passwort und kann sich nicht mit anderen
Computern verbinden. Sein Fenster hat drei Bereiche:

- **Hilfe holen**: Die Person gibt den Code oder Link ein, den du ihr gegeben
  hast, und eine Support-Sitzung beginnt.
- **Nachrichten**: der Chat mit deinem Team.
- **Meine Tickets**: Die Person meldet mit **Etwas funktioniert nicht** ein
  Problem und liest deine Antworten.

Firmenname, Logo und Akzentfarbe kommen aus dem Branding deines Servers.
[NeoDesk Companion benutzen](/docs/console/companion/using-the-app)
beschreibt den Companion für die Person am Computer; diese Seite kannst du ihr
schicken.

Der Companion läuft auf drei Arten:

- **Für eine Sitzung**, für die [Schnellhilfe](/docs/console/quick-support):
  Der Schnellhilfe-Link gibt den Companion aus, er führt eine Sitzung aus,
  und auf dem Computer bleibt nichts zurück.
- **Aus seinem Download gestartet**, ohne Installation: das Programm `.exe`
  oder das Zip unter Windows, die App aus dem Disk-Image unter macOS, das
  tar.gz unter Linux. Es öffnet dasselbe Fenster mit Hilfe holen,
  Nachrichten und Meine Tickets, nachdem die Person deinem Server mit einer
  Einladung beigetreten ist. Der Support erreicht den Computer nur, solange
  dieses Fenster offen ist, und das Fenster sagt das. Unter Windows
  installiert sein Knopf **Installieren** ihn mit dem Server und der ID, die
  er hat; unter macOS zieht die Person ihn nach Programme. Das braucht
  NeoDesk Companion 0.0.17 oder neuer, und 0.0.18 oder neuer bei einem
  Companion, den dein Server mit seinen Einstellungen eingebaut kompiliert.
  Ältere Companions öffnen stattdessen ein kleines Fenster mit der ID und dem
  Code.
- **Installiert**, als Windows-Dienst mit einem Symbol im Infobereich. Er
  tritt deinem Server von selbst bei, erscheint unter **Geräte** und hält
  Nachrichten und Meine Tickets auch zwischen Sitzungen offen.

Diese Seite beschreibt den installierten Companion unter Windows. Unter
macOS lässt sich der Companion nach Programme kopieren und aktualisiert sich
selbst, sobald sein Hintergrunddienst läuft; siehe [Updates](#updates). Für Linux
siehe [Der Companion für Linux](#the-companion-for-linux).

## Flottenaufgaben {#fleet-tasks}

Ein verwalteter Companion nimmt [geplante Aufgaben](/docs/console/fleet-tasks)
von deinem Server an wie NeoDesk Desktop. Ein Companion, den du unter Windows
mit dem Rollout-Installationspaket installierst, ist verwaltet. Einer, der
[aus einer Einladung](#install-it-from-an-invite) installiert wurde, ist es auch und
nimmt Aufgaben an, sobald ein Administrator deinen Server erlaubt hat. Allgemeine
Builds für eingehende Verbindungen und Schnellhilfe-Sitzungen nehmen keine
Aufgaben an. Aktualisiere ältere verwaltete Companions, bevor du ihnen Aufgaben
zuweist.

Der Windows-Dienst führt Aufgaben als LocalSystem aus. Auf einem Mac, den
dein Server [verwaltet](#manage-a-mac), führt der Hintergrunddienst des
Companions Installationen, Aktualisierungen, Neustarts und das Kopieren von
Dateien als root aus. Skripte und Compliance-Scans laufen im Companion mit den
Rechten der angemeldeten Person. Der Companion für Linux nimmt keine Aufgaben an;
dort kann dein Server
[NeoDesk Desktop verwalten](/docs/console/fleet-tasks#manage-a-linux-desktop). Bei
einer Standardinstallation läuft NeoDesk Headless als root.

## Verteilen {#deploy-it}

Öffne **Verwalten**, **Geräte hinzufügen**, Tab **Schnelleinrichtung**, und
gehe zu **Unbeaufsichtigte Windows-Verteilung**. Dafür brauchst du die
Berechtigung **Beitritt verwalten**.

**Verteilungsbefehl und Installer erstellen** macht einen Token für viele
Computer und zeigt den Befehl. Willst du die Grenzen des Tokens selbst
festlegen, öffne **MSI-Eigenschaften**.

![Der Abschnitt Silent Windows rollout mit eingetragenem Rollout-Token, dem PowerShell-Befehl und darunter den MSI-Eigenschaften mit dem Installationsbefehl](shot:silent-install)

### Der Token {#the-token}

Der Token lässt die Computer in jedem
[Beitrittsmodus](/docs/console/enrollment#enrollment-modes) auf deinen
Server, ohne Zwischenstopp unter **Warten auf Beitritt**. Befehl und Download
erscheinen, sobald ein Token eingetragen ist.

Klicke unter **MSI-Eigenschaften** auf **Rollout-Token erstellen** für einen Token, mit dem viele Computer
beitreten:

![Der Dialog Create token mit gewähltem For many computers, einem Namen, Computers allowed und Expires after](shot:silent-install-rollout-token)

| Feld | Was es macht |
|---|---|
| Name | Steht in der Liste der Tokens, damit du weißt, wofür der Token war. |
| Erlaubte Computer | Wie viele Computer insgesamt mit diesem Token beitreten können, 1 bis 100.000. Anfangs 100. |
| Läuft ab nach | 24 Stunden, 7 Tage, 30 Tage (Standard), 90 Tage oder 1 Jahr. Danach tritt kein Computer mehr damit bei; die beigetretenen arbeiten weiter. |
| Ordner | Der Ordner, in den jeder Computer kommt, der mit dem Token beitritt. |
| Richtlinien | Die Organisation, deren Richtlinien diese Computer bekommen. |

Klicke auf **Token erstellen**, und der Tab trägt den Token ein. Es wird nur
dieses eine Mal angezeigt. Jeder Computer bekommt beim Beitritt seinen eigenen
Zugang, der Rollout-Token ist also nie die Anmeldung eines Computers. Unter
**Gerätetokens** zeigt die Zeile des Tokens, wie viele Computer beigetreten
und wie viele Plätze übrig sind, zum Beispiel „12 beigetreten, 88 übrig“.
**Widerrufen** stoppt dort neue Beitritte und lässt die beigetretenen Computer
in Ruhe; dort kannst du auch die Grenze erhöhen.

Ein Token aus **Gerätetokens**, der **Für einen Computer** erstellt wurde,
geht auch, für genau diesen einen Computer.

**Ordner** neben der Schaltfläche gilt nur, wenn der Token keinen eigenen
Ordner hat.

### Der Download {#the-download}

**Installationsprogramm herunterladen** liefert ein Zip,
`neodesk-companion-<server-address>.zip`, mit `neodesk-companion.msi` und
`install.cmd`. Das MSI ist das Release von
NeoDesk Companion, das dein Server auf dem Tab **Companion** importiert hat;
ohne eines sagt der Tab das und verlinkt dorthin. Unter **Prozessor** wählst
du x64 oder ARM64, wenn das Release beides hat.

Für einen einzelnen Computer führst du `install.cmd` als Administrator aus.
Es startet das MSI mit den Eigenschaften deines Servers und bricht ab, wenn
es keine Administratorrechte hat.

## Still installieren {#install-it-silently}

Das MSI nimmt die Werte deines Servers als Eigenschaften. **MSI-Eigenschaften**
auf dem Tab zeigt jede mit einer Kopieren-Schaltfläche, **Installationsbefehl**
den ganzen Befehl.

| Eigenschaft | Was hinein gehört | Nötig |
|---|---|---|
| `SERVER` | Der ID-Server, Hostname und optional der Port | Ja, für eine stille Installation |
| `KEY` | Der öffentliche Schlüssel des Servers | Ja, für eine stille Installation |
| `API` | Die API-Adresse. Ohne sie nimmt die App `https://` und den Host von `SERVER`. Ein Port in einer `https://`-Adresse bleibt erhalten, `https://desk.example.com:21114` geht also an 21114. | Nein |
| `TOKEN` | Ein Rollout-Token oder ein Token für einen Computer | Auf Servern im Modus **Verwaltet** und **Gesperrt** |
| `GROUP` | Ein Ordner, als ID oder Name. Der eigene Ordner des Tokens hat Vorrang. | Nein |

Führe den Befehl dort aus, wo `neodesk-companion.msi` liegt, zum Beispiel als
Installationsbefehl einer Win32-App in Intune, in einem Skript deines
RMM-Werkzeugs oder in einem Computer-Startskript per Gruppenrichtlinie:

```powershell
msiexec /i neodesk-companion.msi /qn SERVER=<id-server> KEY=<key> API=<api-address> TOKEN=<rollout-token> GROUP=<folder-id>
```

Setz die Werte vom Tab ein: `SERVER` für `<id-server>`, `KEY` für
`<key>`, `API` für `<api-address>`, deinen Token für
`<rollout-token>` und die ID des Ordners für `<folder-id>`. Oder kopiere den
ganzen Befehl aus **Installationsbefehl**. Lass `GROUP` weg, wenn der Token
einen Ordner hat. Setze einen Wert nur dann
in doppelte Anführungszeichen, wenn er ein Leerzeichen oder ein
Anführungszeichen enthält, und verdopple ein Anführungszeichen darin.

Ist `API` die Adresse der Konsole und steht ein Reverse Proxy vor der
Konsole, setz auf dem Server `TRUSTED_PROXIES` auf die Adresse des Proxys,
zusätzlich zu `TRUST_PROXY`. Die Konsole gibt einige Aufrufe der App, etwa
den Beitritt, an die API des Servers weiter, und die nimmt die Adresse der
App nur von einem Proxy in `TRUSTED_PROXIES` aus dessen Headern. Ohne das
zählt jeder Companion für die Limits des Servers als die Adresse des
Proxys. Siehe
[Dem Proxy vertrauen](/docs/operations/reverse-proxy-tls#trusting-the-proxy).

`TOKEN` ist eine verborgene Eigenschaft: Das MSI hält sie aus seinem Protokoll
heraus. Ein Wert, den eine signierte Konfiguration der App schon festlegt,
hat Vorrang vor einer Eigenschaft; das Release von NeoDesk Companion hat
keine, für sein MSI sind die Eigenschaften also die einzigen
Servereinstellungen.

## Aus einer Einladung installieren {#install-it-from-an-invite}

Unter Windows installiert die Setup-Datei, die jemand mit einer Einladung aus
[Computer hinzufügen](/docs/console/add-a-computer) herunterlädt, ab Version 1.8.0
einen verwalteten Companion. Dein Server legt seine Regeln fest, und **Hilfe
holen** und Support-Links öffnen sich in dieser einen App, mit der eigenen ID des
Computers. Die Seite vor der Installation nennt deinen Server.

Manches wartet, bis ein Administrator des Computers es erlaubt:

- verbinden, ohne dass dort jemand auf **Erlauben** klickt
- ein Gerätepasswort aus der Konsole
- [Aufgaben](#fleet-tasks)
- die Sperre gegen das Entfernen der App

Das sagen das Ende des Beitritts und **Hilfe holen**. **Erlauben** fragt dort
Windows nach Administratorrechten, zeigt deinen Server und seinen Schlüssel und
fragt einmal nach. Ein Administrator kann den Server auch in einer PowerShell
mit Administratorrechten erlauben:

```powershell
& "$env:ProgramFiles\NeoDesk Companion\neodesk.exe" --allow-server
```

Hast du vorher schon ein Gerätepasswort gesetzt, hebt der Server es auf und
schickt es ab NeoDesk Server 4.3.7 nach dem Ja von selbst. Bei einem älteren
Server setzt du es in der Konsole noch einmal.

Solange ein Computer wartet, sagt das die Konsole in der **Übersicht** seiner
Seite, in seiner **Zugriffsrichtlinie** und im Blatt **Gerätepasswort**, und sie
lehnt Aufgaben für ihn ab. Nach **Erlauben** dauert es ein paar Sekunden.

Computer, die mit einer älteren Version beigetreten sind, bleiben, wie sie sind,
auch nach einem Update. Eine Ausnahme gibt es unter Windows: Hat nur eine Person
ohne Administratorrechte den Server eingetragen, kann er nach dem Update auf
1.8.0 auf **Erlauben** warten, siehe [Updates](#updates).

Öffnet jemand auf einem Computer mit installiertem Companion die Setup-Datei eines
anderen Servers, fragt der Companion, bevor der Computer wechselt, und ein Administrator muss das
bestätigen. Ohne ein Ja ändert sich nichts.

### Wenn dein Server kein HTTPS hat {#when-your-server-has-no-https}

Ohne HTTPS beweist nichts, welcher Server antwortet. Ein Beitritt und die
Installation nach der [Schnellhilfe](#the-offer-after-quick-support) zeigen dann
den Server und seinen Schlüssel und fragen einen Administrator, bevor der Server
den Computer verwalten darf. Vergleiche den Schlüssel mit dem unter
**Verwalten**, **Geräte hinzufügen**, **Manuelle Einrichtung**. Sagt der
Administrator vor der Installation Nein, wird nichts installiert.

## Was auf dem Computer passiert {#what-happens-on-the-computer}

Das MSI installiert den Companion nach `C:\Program Files\NeoDesk Companion\`
und schreibt die Eigenschaften in `neodesk-install.txt` in diesem Ordner. Die
App liest die Datei nur, wenn sie in ihrem eigenen Ordner unter Program Files
liegt und nur Administratoren und das System sie ändern können.

Wenn der Dienst zum ersten Mal startet, tritt die App deinem Server mit dem
Token bei und erscheint unter **Geräte**, im Ordner und in der Organisation
des Tokens. Sobald der Server geantwortet hat, entfernt die App den Token aus
der Datei. Ein Symbol im Infobereich öffnet die App für jede Person, die sich
anmeldet.

Wird das MSI noch einmal ohne Eigenschaften installiert, bleiben die
bisherigen Einstellungen; ein Update braucht sie also nicht. Das MSI des
Companions aktualisiert auch einen NeoDesk Support Agent, der vor der
Umbenennung installiert wurde, an Ort und Stelle: Der Computer behält seine
ID, seinen Server und seine Einstellungen.

Ein installierter Companion zählt als Gerät, auch für die Gerätegrenze
eines Tenants.

### Neben NeoDesk Desktop {#next-to-neodesk-desktop}

Ab NeoDesk Companion 0.0.18 und NeoDesk Desktop 1.6.0-rc.4, mit dem Server ab
4.0.0-rc.3, lassen sich der Companion und Desktop auf demselben Computer
installieren. Jede App hat eine eigene ID, und der Computer erscheint unter
**Geräte** als zwei Geräte mit demselben Hostnamen.

- Ein neuer Companion nimmt seine eigene ID. Ein Companion, der allein
  installiert ist, behält seine ID, auch über Updates.
- Wird Desktop neben einem Companion installiert, der die ID des Computers
  hat, wechselt der Companion zu seiner eigenen ID und bittet den Server, sein
  Gerät dorthin zu verschieben. Das Gerät behält seinen Namen, seinen Ordner,
  seine Richtlinien und seinen Token. Desktop tritt dann als neues Gerät bei
  und wartet im Modus **Verwaltet** wie jedes andere auf die Genehmigung.
- Hatte Desktop die ID des Computers zuerst, tritt der Companion als neues
  Gerät bei und braucht unter Umständen seine Einladung noch einmal.
- Eine Anmeldung in Desktop macht dieses Konto nicht zum Besitzer des
  Companion-Geräts, und eine Strategie, die einer der beiden Apps zugewiesen
  ist, erreicht die andere nicht.
- Jede App hat ihren eigenen Dienst, unter Windows eigene Dienst-Pipes und
  unter macOS und Linux eigene launchd-Jobs und Sockets. Installieren,
  Aktualisieren oder Entfernen der einen lässt die andere weiterlaufen.
- `neodesk://`-Links: Unter Windows öffnet Desktop sie und reicht
  Support-Einladungen, Beitritte, **Hilfe holen** und **Meine Tickets** an den
  Companion weiter. Ist nur der Companion installiert, öffnet er sie selbst.
  Auf einem Mac, wo macOS jede der beiden Apps starten kann, reicht jede App
  die Links der anderen weiter.

### Hinter einem Proxy {#behind-a-proxy}

Ist auf dem Computer ein Proxy eingestellt, verbindet sich der Companion nur über
ihn, auch für den Support-Chat. Mit einem falschen Proxy bleibt der Computer
offline, bis die Einstellung stimmt. Prüfe ihn deshalb, bevor du auf 1.8.0
aktualisierst.

### Der Companion für Linux {#the-companion-for-linux}

Ab 1.8.0 gibt es einen Companion für Linux, als tar.gz für x64 und ARM64 auf der
[Download-Seite](/de/download/#companion). Entpacke es, starte
`root/usr/share/neodesk/neodesk` und tritt mit einer Einladung bei. Ein Paket zum
Installieren gibt es nicht: Dein Support erreicht den Computer, solange das
Fenster offen ist, und zum Aktualisieren lädst du das neuere tar.gz herunter.

Der Linux-Download, der bis 1.7.3 Companion hieß, war NeoDesk Desktop. Computer,
die ihn haben, bleiben bei NeoDesk Desktop, behalten ihre Einstellungen und werden
so aktualisiert. Willst du dort den Companion, entpacke ihn in einen eigenen
Ordner und tritt noch einmal bei; entpacke ihn nicht über NeoDesk Desktop, sonst
bekommt er eine neue ID und verliert seinen Server. Aktualisiere vorher deinen
Server auf 4.3.6: Sein einzeiliger Installationsbefehl für Linux installiert
NeoDesk Desktop, wie bisher.

## Updates {#updates}

Ein installierter Companion aktualisiert sich über deinen Server, nie direkt
über GitHub. Viele Netzwerke der Computer, die du betreust, erreichen nur
deinen Server, und du entscheidest, welche Version ausgerollt wird. Wie
NeoDesk Desktop installiert der Companion eine neue Version nur direkt nach
dem Start des Computers oder einer Anmeldung und wartet, solange eine Sitzung
läuft.

Version 1.8.1 behebt ein Sicherheitsproblem von NeoDesk unter Windows, im
Companion und in Desktop, siehe [die Sicherheitsmeldung](https://github.com/neo-stk/neodesk-client/security/advisories/GHSA-vr8v-f3r2-r9cm).
Aktualisiere Windows-Computer bald. Hieß die App dort früher NeoDesk Client oder
NeoDesk Support Agent und wurde ihr alter Einstellungsordner seitdem gelöscht,
musst du den Server vielleicht noch einmal erlauben und das Gerätepasswort neu
setzen.

Version 1.8.0 behebt ein Sicherheitsproblem in den Updates des Companions 1.7.1
bis 1.7.3 unter Windows, siehe
[die Sicherheitsmeldung](https://github.com/neo-stk/neodesk-client/security/advisories/GHSA-wgjq-gp87-qwhc).
Beim Update von diesen Versionen unter Windows:

1. Importiere Companion 1.8.1 im Tab **Companion**, damit installierte
   Companions darauf aktualisieren.
2. Auf Windows-Computern, auf denen nur eine Person ohne Administratorrechte
   den Server eingetragen hat, kann der Server nach dem Update auf einen
   Administrator warten, bevor er Aufgaben ausführt, ein Gerätepasswort setzt
   oder sich ohne Nachfrage verbindet. Klicke unter **Hilfe holen** einmal auf
   **Erlauben** (nur für deinen eigenen Server), oder führe den Befehl in einer
   PowerShell mit Administratorrechten aus:

   ```powershell
   & "$env:ProgramFiles\NeoDesk Companion\neodesk.exe" --allow-server
   ```

3. Auf Server 4.3.6 oder älter: Hast du ein Gerätepasswort aus der Konsole
   gesetzt, bevor der Server erlaubt war, setze es danach noch einmal (ab 4.3.7
   hält der Server es zurück und schickt es, sobald er erlaubt ist).

![Der Tab NeoDesk Companion: die importierte Version, automatische Updates und die installierten Companions](shot:companion-updates)

- **Dein Server importiert neue Releases selbst.** Er sucht alle sechs
  Stunden auf GitHub nach einem neuen Companion-Release, prüft seine Signatur
  und legt es ab, so wie **Neueste Version importieren** auf dem Tab
  **Companion**. Klappt das nicht, etwa weil der Download abbricht, versucht er
  es nach 5, 15 und 60 Minuten noch einmal. Willst du Updates zurückhalten,
  schaltest du
  **Neue Versionen automatisch importieren** auf diesem Tab aus; von Hand
  importieren geht dann weiterhin. `NEODESK_COMPANION_AUTO_IMPORT=off` in der
  Konfiguration des Servers hält den Import aus, und der Tab sagt das. Der Tab zeigt die letzte Prüfung und ihr Ergebnis, das
  Release, auf das die Companions aktualisieren, und wie viele Companions
  welche Version haben.
- **Alte Versionen verschwinden von selbst.** **Die neuesten Versionen
  behalten** auf demselben Tab legt fest, wie viele bleiben: 1, 2, 3, 5, 10
  oder **Alle**; ohne Änderung sind es 3. Eine Version, auf die eine Gruppe
  festgelegt ist, bleibt ebenfalls, genauso die neueste signierte und alle,
  die in den letzten 7 Tagen importiert wurden. Solange der automatische Import
  auf dem Tab ausgeschaltet ist, wird nichts entfernt. Das Audit-Log nennt, was
  entfernt wurde.
- **Der Companion prüft, was er bekommt.** Er nimmt ein Update nur, wenn die
  Signatur des Releases zu dem Schlüssel passt, der in die App eingebaut ist,
  und die Version neuer ist als seine eigene. Ein Server kann ihm keine
  anderen Dateien unterschieben, und eine ältere Version nur, wenn du eine
  Gruppe zurückrollst (siehe [Pilotgruppen](#pilot-groups)).
- **Die Richtlinie entscheidet.** Ist **Updates automatisch installieren** in
  den [Richtlinien](/docs/console/policies) einer Organisation aus,
  aktualisieren sich ihre Companions nicht.

### Pilotgruppen {#pilot-groups}

**Update-Gruppen für Companion** am Ende des Tabs **Companion** lässt
einige Computer ein Release testen, bevor die übrigen es bekommen.

![Update-Gruppen für Companion mit companion-v0.0.18 für die Pilotgruppe festgelegt, keiner Version für die Produktion und den Companions ohne Gruppe bei automatischen Updates](shot:companion-pilot) Ein
Companion ist in einer von drei Gruppen:

- **Ohne Gruppe**, wo jeder Companion anfängt: Er nimmt das neueste Release,
  das der Server importiert hat, wie oben.
- **Pilotgruppe** und **Produktion**: Er nimmt das Release, das für seine
  Gruppe festgelegt ist, und keins, solange die Gruppe keins hat.

Einer Gruppe zuweisen kannst du einen Companion, sobald er sich mit einer
Version gemeldet hat, die Gruppen kennt, ab 0.0.15. So testest du ein
Release:

1. Setz unter **Installierte Companions** die **Update-Gruppe** der
   Testcomputer auf **Pilotgruppe** und die der übrigen auf **Produktion**.
2. Wähle in der Zeile **Pilotgruppe** ein signiertes Release und klicke auf
   **Version festlegen**. Die Companions der Pilotgruppe installieren es;
   **Update-Ergebnis** zeigt, wie viele die festgelegte Version haben, noch
   warten oder gescheitert sind.
3. Sobald ein Computer der Pilotgruppe das Release hat, legt **Pilotversion
   für Produktion übernehmen** denselben Build für die Produktion fest.

Um zurückzugehen, wähle in der Zeile einer Gruppe ein älteres Release und
klicke auf **Rollback freigeben**. Nachdem du bestätigt hast, dürfen die
Companions der Gruppe mit dem aktuellen Release das ältere installieren; die
Zeile sagt, ab welcher Version der Rollback freigegeben ist.

Schalte **Vor dem Rollout Genehmigung verlangen** ein, wenn Companions **Ohne
Gruppe** nicht jedes neu importierte Release übernehmen, sondern auf deine
Freigabe warten sollen. Sie folgen dann der festgelegten Version von
**Produktion**. Beim Einschalten legt der Server **Produktion** nur dann auf
das neueste importierte Release fest, wenn **Produktion** noch keine Version
hat; eine bereits festgelegte Version bleibt.

Unter macOS aktualisiert sich der Companion über seinen Hintergrunddienst,
der eigene launchd-Jobs neben denen von NeoDesk Desktop hat. Sein Fenster bietet mit
**Installieren** an, den Dienst zu installieren, und fragt dafür nach dem
Passwort eines Administrators. Mit einem Werkzeug zur Geräteverwaltung führst
du stattdessen das hier als root aus, ohne Passwort:

```sh
"/Applications/NeoDesk Companion.app/Contents/MacOS/NeoDesk Companion" --install-service
```

Der Dienst sucht dann auf deinem Server nach einem Update, mit denselben
Prüfungen. Mit dem Dienst können sich deine Mitarbeitenden auch verbinden,
wenn niemand angemeldet ist.

### Einen Mac verwalten {#manage-a-mac}

Ein Mac ist verwaltet, sobald ein Administrator des Macs das deinem Server
erlaubt hat. Ab dann nimmt er [Aufgaben](#fleet-tasks) mit
Administratorrechten und einen [Wazuh-Agenten](/docs/operations/wazuh/agents)
an und lässt sich [isolieren und sperren](/docs/operations/wazuh/response).
Seine Sitzungen kommen über dein Relay, und jemand am Mac klickt weiterhin für
jede auf **Erlauben**. Das geht ab Companion 1.7.1 und Server 4.3.2.

- In der App: Installiere den Dienst, wenn der Companion deinem Server
  beigetreten ist. Die Passwortabfrage nennt deinen Server. Hat der Companion
  seinen Dienst schon, sagt er, dass deine IT den Mac noch nicht verwalten
  kann; **Erlauben** öffnet dieselbe Abfrage. Dafür braucht die API eine
  https-Adresse.
- Mit einem Werkzeug zur Geräteverwaltung nennst du den Server als root, mit der
  Adresse deines Servers statt `<server-address>` und seinem Schlüssel statt
  `<key>`:

```sh
"/Applications/NeoDesk Companion.app/Contents/MacOS/NeoDesk Companion" --install-service \
  server=<server-address> key=<key> api=https://<server-address>
```

Genehmige danach den Hintergrunddienst des Macs in der Konsole, einmal pro Mac.
Bis dahin warten Aufgaben mit Administratorrechten. Steht der Mac selbst noch
unter **Geräte**, **Warten auf Beitritt**, genehmigst du seinen Dienst mit ihm
zusammen. Für Macs, die schon in der Konsole sind, hat diese Seite eine Zeile
mit **Genehmigen…**: Sie listet die Macs mit ihren Seriennummern auf und
genehmigt die angehakten. Die Seite des Geräts zeigt dieselbe Anfrage, und dort
nimmst du die Genehmigung auch zurück. Auf der Kommandozeile geht das mit
`neodesk enrollment service-keys` und
`neodesk enrollment service-keys-approve`.

Ein Companion, den du selbst gebaut hast, ist nicht von NeoDesk signiert: Die
Passwortabfrage sagt das, und jede neue Version braucht einen Administrator.

Ein Companion, den dein Server mit eingebauten Einstellungen kompiliert hat,
braucht keine Argumente. Der Mac gehört dann zu diesem Server: Seine
Servereinstellungen stehen fest, bis ein Administrator den Dienst
deinstalliert.

Für automatische Updates [eingebetteter Companions](/docs/development/architecture#the-companion-generator)
setze `NEODESK_CLIENT_GENERATOR_MODE=embedded` und `AGENT_BUILD_WORKER=on`.
Lass `NEODESK_CLIENT_REF` leer. Bei jedem Import plant der Server dann einen
Build mit dem Release-Tag für jedes Profil ein, von dem er in den letzten
90 Tagen einen Heartbeat erhalten hat. Die Vorlagen für Linux und Windows
schalten den Worker aus und setzen den Wert auf `main`. Jeder gesetzte
Wert, auch `main`, verhindert den neuen Build beim Import.

Ein Server, der in `NEODESK_COMPANION_RELEASE_PUBLIC_KEY` einen eigenen
Release-Schlüssel setzt, importiert zusätzlich die offiziellen Releases in
einen eigenen Ordner und bietet diese installierten Companions an: Die App
prüft jedes Update mit dem offiziellen Schlüssel. Downloads und Schnellhilfe
geben weiter die Releases aus, die mit deinem Schlüssel signiert sind.

Was sich nicht selbst aktualisiert:

- Ein Companion 0.0.14 oder älter. Installiere ihn einmal neu mit dem MSI
  (siehe [Still installieren](#install-it-silently)); ab 0.0.15 aktualisiert
  er sich selbst.
- Releases, die dein Server importiert hat, bevor er Updates anbot. Die
  Companions aktualisieren sich ab dem nächsten Release, das er importiert.
- Ein Companion unter macOS ohne seinen Hintergrunddienst.
- Der Companion für Linux.

## Unbeaufsichtigter Zugriff {#unattended-access}

Deine Mitarbeiter können sich mit einem Computer mit dem installierten
Companion verbinden, ohne dass dort jemand auf **Erlauben** klickt, wenn die
Richtlinien es erlauben. Auf dem Computer gibt es dafür kein Passwort. Der
Server bestätigt, wer sich verbindet, und Server und Companion prüfen beide
die Richtlinien.

### So funktioniert es {#how-it-works}

Mitarbeiter verbinden sich auf einem von zwei Wegen:

- Mit **Verbinden** in
  [NeoDesk Viewer](/docs/console/remote-in-browser), der im Browser läuft.
- Aus NeoDesk Desktop, das bei deinem Server
  [angemeldet](/docs/getting-started/connect-a-client#sign-in-from-the-client)
  ist.

Wenn die Verbindung ankommt, fragt der Companion den Server, wer das ist. Der
Server bestätigt den Mitarbeiter, wenn sein Konto aktiv ist, das Recht
**Mit Geräten verbinden** hat, den Computer sehen kann und die Regeln unten
den Zugriff ohne Nachfrage für ihn in diesem Moment erlauben. Der Companion prüft
dann dieselben Regeln mit seiner eigenen Kopie der Richtlinien und lässt ihn
hinein. Klappt davon etwas nicht, bekommt die Person am Computer die übliche
Frage mit **Erlauben**, und ist niemand da, kommt niemand hinein.

- Es geht nur über HTTPS: Die API-Adresse des Companions muss mit `https://`
  beginnen. So ist es, wenn das MSI keine Eigenschaft `API` bekommen hat.
  Über einfaches HTTP bekommt jeder die Frage mit **Erlauben**. Steht ein
  Reverse Proxy vor der Konsole, beachte den Hinweis zu `TRUSTED_PROXIES`
  unter [Still installieren](#install-it-silently).
- Ein Companion, der [aus einer Einladung](#install-it-from-an-invite) installiert
  wurde, lässt niemanden ohne Nachfrage hinein, bis ein Administrator des
  Computers deinen Server erlaubt hat.
- Mitarbeiter, die sich aus NeoDesk Desktop verbinden, brauchen eine
  aktuelle Version davon. Eine ältere Version bekommt die Frage mit
  **Erlauben**.
- Ein Desktop, der nicht angemeldet ist oder nur ein im Adressbuch
  gespeichertes Passwort hat, bekommt die Frage mit **Erlauben**. Der Companion
  hat kein dauerhaftes Passwort, also öffnet sie ein gespeichertes Passwort
  nicht.
- Verbindungen zum Companion laufen immer über einen Relay-Server. So weiß der
  Server, welches Konto am anderen Ende ist.
- Eine Sitzung über **Hilfe holen** ändert sich nicht: Sie beginnt immer
  damit, dass die Person auf **Erlauben** klickt.

Auch NeoDesk Desktop folgt **Freigabe von Sitzungen**
und den Listen der Mitarbeiter, wenn es beigetreten ist und die Konsole
über HTTPS läuft. Siehe
[Freigabe von Sitzungen aus der Richtlinie](/docs/console/unattended-access#session-approval-from-the-policy).

### Was du einstellst {#what-you-set}

Drei Stellen entscheiden, in dieser Reihenfolge:

1. **Freigabe von Sitzungen** in den [Richtlinien](/docs/console/policies) der Organisation des
   Computers, unter **Verwalten**, **Richtlinien und Sicherheit**, **Richtlinien**, Gruppe **Verbindung**.
2. Die eigene Zugriffsrichtlinie des Computers.
3. **Mitarbeiter, die sich ohne Nachfrage verbinden dürfen** in den
   Richtlinien der Organisation, Gruppe **Sicherheit**, und **Zugelassene
   Operatoren** in der Zugriffsrichtlinie des Computers.

| Freigabe von Sitzungen | Mitarbeiter kommen ohne Nachfrage hinein |
|---|---|
| **Immer fragen** | Nie. Jemand am Computer muss immer auf **Erlauben** klicken. |
| **Unbetreut: ohne Rückfrage verbinden** | Ja, im Zeitplan des Computers und nach den Listen der Mitarbeiter. **Unbeaufsichtigten Zugriff aktivieren** in der Zugriffsrichtlinie ist nicht nötig. |
| **Betreut: die Person am Gerät muss zustimmen** oder nicht festgelegt | Nur wenn **Unbeaufsichtigten Zugriff aktivieren** in der Zugriffsrichtlinie des Computers an ist, dann im Zeitplan und nach den Listen der Mitarbeiter. Ein Computer ohne Zugriffsrichtlinie fragt immer. |

Zeitplan und Listen grenzen das weiter ein:

- **Zeitplan**: Mit **Zeitplan aktivieren** kommen Mitarbeiter nur an den
  Tagen unter **Zugelassene Tage** hinein, von **Startzeit** bis
  **Endzeit**, in der **Zeitzone** der Zugriffsrichtlinie, zum Beispiel
  Europe/Berlin. Eine Endzeit
  vor der Startzeit läuft über Mitternacht, und gleiche Start- und Endzeit
  bedeuten den ganzen Tag. Eine Zeitzone, die der Server nicht kennt, lässt
  niemanden hinein.
- **Listen der Mitarbeiter**: Beide Listen nehmen Benutzernamen von Konten.
  Ist eine Liste gesetzt, muss der Benutzername des Mitarbeiters darin
  stehen, und sind beide gesetzt, in beiden. Der Benutzername muss genau
  stimmen, auch in Groß- und Kleinschreibung. Eine leere Liste lässt alle hinein, die sich mit dem
  Computer verbinden dürfen.

Die Zugriffsrichtlinie eines Computers öffnest du unter **Geräte** mit
**Zugriffsrichtlinie** im Menü des Computers oder in seinem Tab
**Aktionen**. Kann dein Konto die Richtlinien der Organisation lesen, hat
ein Computer mit dem Companion auf seiner **Übersicht** auch einen Abschnitt
**Unbeaufsichtigter Zugriff**, der das alles in einem Satz sagt, zum
Beispiel „Mitarbeiter können sich ohne Nachfrage verbinden, Mo bis Fr 8:00
bis 18:00.“, „Mitarbeiter können sich ohne Nachfrage verbinden, nur anna
und ben.“ oder „Jemand am Computer muss auf Erlauben klicken.“ Die Zeiten
sind die des Computers; liegt er in einer anderen Zeitzone als du, nennt
der Satz sie. **Ändern** daneben öffnet die Zugriffsrichtlinie. Ändern
kann die Zugriffsrichtlinie eines Computers nur ein Administratorkonto mit
dem Recht **Organisationen bearbeiten**.

Der Server prüft jede Verbindung mit den Einstellungen, wie sie gerade
sind. Der Companion liest die Richtlinien alle fünf Minuten, daher kann eine
Änderung, die mehr Mitarbeiter hineinlässt, ein paar Minuten brauchen, bis
sie auf dem Computer ankommt.

### Was die Person am Computer sieht {#what-the-person-at-the-computer-sees}

Unter **Hilfe holen** sagt der Companion, dass sich dein Support ohne Nachfrage
verbinden kann, zum Beispiel „Der Support deiner Firma kann sich ohne
Nachfrage mit diesem Computer verbinden, Mo bis Fr 8:00 bis 18:00.“ Tage
und Zeiten stehen nur da, wenn die Zugriffsrichtlinie einen Zeitplan hat,
und zwar in der Zeitzone des Computers. Fragen die Richtlinien immer, gibt
es keine Zeile.

![Die Seite Get help mit der Zeile Your support team can connect to this computer without asking you, Mon to Fri 8:00 to 18:00](shot:companion-unattended "side by side")

Wenn eine Sitzung beginnt, zeigt Windows eine Benachrichtigung mit dem
Namen des Mitarbeiters und deiner Firma, zum Beispiel „Sam Keller von
Fernhill IT hat sich mit diesem Computer verbunden.“ Während der Sitzung
zeigt die
[Leiste oben auf dem Bildschirm](/docs/console/companion/using-the-app#the-bar-at-the-top-of-the-screen)
den Namen, den der Server bestätigt hat, und die Person kann die Sitzung
mit **Beenden** beenden.

![Eine Windows-Benachrichtigung von NeoDesk Companion: Sam Keller from Fernhill IT connected to this computer](shot:companion-notification "side by side")

Der Companion hat keinen Schalter, um das auszuschalten. Das entscheidest du in
den Richtlinien.

### Niemand angemeldet {#nobody-signed-in}

Der Zugriff ohne Nachfrage geht auch, wenn niemand bei Windows angemeldet
ist oder der Computer gesperrt ist. Der Mitarbeiter kommt ohne Klick hinein
und sieht den Anmelde- oder Sperrbildschirm von Windows. Auf dem
Anmeldebildschirm erscheint nichts, und die Benachrichtigung erscheint nur
in der Sitzung von jemandem, der angemeldet ist.

### Im Audit-Protokoll {#in-the-audit-log}

Jede Sitzung ohne Nachfrage steht unter **Verwalten**, **Berichte und Protokoll**, **Audit-Protokoll**:

| Eintrag | Wann | Details |
|---|---|---|
| **Sitzung ohne Nachfrage begonnen** | Der Server hat einen Mitarbeiter bestätigt. | Der Mitarbeiter, worüber er sich verbunden hat (die Webkonsole oder NeoDesk Desktop) und die Relay-Sitzung. |
| **Sitzung ohne Nachfrage beendet** | Die Sitzung ist zu Ende. | Wann sie begonnen hat und wie lange sie gedauert hat, in Sekunden. |
| **Sitzung ohne Nachfrage abgelehnt** | Ein Mitarbeiter hat sich verbunden, und der Server hat ihn nicht bestätigt. | Der Grund, zum Beispiel „außerhalb der erlaubten Zeiten“ oder „kein erlaubter Mitarbeiter“. |

Eine Sitzung, die noch läuft, wenn der Server neu startet, oder die ein
anderer Server eines Clusters beendet, bekommt keinen Eintrag zum Ende.

## Die App entfernen {#removing-the-app}

Eine Person mit Administratorrechten entfernt die App in Windows unter
**Einstellungen**, **Apps**, **Installierte Apps**. Das stoppt und löscht den
Dienst und entfernt die Dateien, auch `neodesk-install.txt`. Aus einem
Verteilungswerkzeug führst du als Administrator dort, wo das MSI liegt, aus:

```powershell
msiexec /x neodesk-companion.msi /qn
```

Unter macOS entfernst du zuerst den Hintergrunddienst (das fragt nach dem
Passwort eines Administrators) und legst dann `NeoDesk Companion.app` aus
Programme in den Papierkorb:

```sh
"/Applications/NeoDesk Companion.app/Contents/MacOS/NeoDesk Companion" --uninstall-service
```

Damit Leute die App nicht entfernen, schalte **Personen können die App
entfernen** in den Richtlinien der Organisation der Computer aus, unter
**Verwalten**, **Richtlinien und Sicherheit**, **Richtlinien**, Gruppe **Sicherheit**. Die App blendet dann
ihren Eintrag in **Installierte Apps** und in Programme und Features aus und
nimmt ihre Verknüpfung zum Deinstallieren aus dem Startmenü. Ist der Schalter
an oder nicht festgelegt, ist das Entfernen erlaubt. Ein Administrator kann
die App mit `msiexec /x` trotzdem entfernen. Bei einem Companion, der
[aus einer Einladung](#install-it-from-an-invite) installiert wurde, gilt der
Schalter, sobald ein Administrator des Computers deinen Server erlaubt hat.

## Das Angebot nach der Schnellhilfe {#the-offer-after-quick-support}

Am Ende einer [Schnellhilfe](/docs/console/quick-support)-Sitzung, nach der
[Rückmeldung](/docs/console/quick-support/feedback), fragt der Companion „Den Support von Fernhill IT auf diesem Computer
behalten?“ mit dem Namen deiner Firma, dazu **Installieren** oder
**Nein, danke**.

![Das Fenster von NeoDesk Companion mit der Frage Keep Fernhill IT support on this computer?, Install und No thanks, hell und dunkel](shot:companion-offer "side by side")

**Installieren** fragt Windows nach Administratorrechten, installiert den
Companion und lässt den Computer deinem Server beitreten. Einen Token braucht es nicht:
Die Sitzung bringt eine einmalige Zulassung mit, die 24 Stunden gilt, für
genau diesen Computer, auch auf einem Server im Modus **Verwaltet** oder
**Gesperrt**. Der Computer kommt in keinen Ordner.

Auf einem Computer, der schon NeoDesk hat, fragt der Companion nicht, und er
fragt nur unter Windows. Schalte das Angebot unter **Einstellungen**, **Gerätestandards**, **Schnellhilfe-Formular** mit **Nach der Schnellhilfe die Installation anbieten** aus.
Es ist anfangs an und gilt für Sitzungen, die nach der Änderung beginnen.

## Wo du antwortest {#where-you-answer}

- **Nachrichten** in der App ist die Unterhaltung des Computers unter
  **Support**, **Chat**. Siehe [Chat](/docs/console/chat).
- Ein Ticket aus der App erscheint unter **Anfragen**, **Tickets**. Die
  Auswahl neben der Priorität zeigt mit **Von Computern** nur diese Tickets.

![Die Ticketliste gefiltert auf From computers, mit zwei Tickets, die Personen an ihren Computern eröffnet haben](shot:tickets-from-computers)

So ein Ticket sagt, wer es eröffnet hat, zum Beispiel „Von Anna Weber am
Computer 900100001 erstellt“, mit einem Link zum Computer. Der Server hängt an,
was er über den Computer weiß, als `computer-info.json`. Deine öffentlichen
Antworten und Statusänderungen erreichen die App sofort, solange sie online
ist, und zeigen der Person eine Benachrichtigung; interne Notizen bleiben in
der Konsole. Die Glocke in der oberen Leiste meldet dir neue Tickets und
Antworten von Computern. Siehe
[Tickets](/docs/console/tickets#tickets-from-computers).
