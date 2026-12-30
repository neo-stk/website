---
title: Computer hinzufügen
description: Lade NeoDesk Companion für einen Computer herunter oder schick den Einladungslink. Der Computer tritt genehmigt bei, und du richtest ihn dabei ein.
order: 3
---

**Computer hinzufügen** öffnet sich mit einem Download, der deinen Server schon
kennt, und einem Einladungslink für denselben Download. Installiere NeoDesk
Companion auf dem Computer vor dir oder schick den Link an die Person an einem
anderen. Der Computer erscheint unter **Geräte**, schon genehmigt, mit seinem
eigenen Namen und in dem Ordner, den du gewählt hast. Niemand tippt eine
Serveradresse oder einen Schlüssel ein. Solange der Seitenbereich offen ist,
führt er dich durch die ersten Schritte des Computers, sobald er beitritt.

Du brauchst die Berechtigung **Beitrittsanfragen genehmigen**. Für einen normalen
RustDesk-Client nimmst du stattdessen die Werte unter **Verwalten**,
**Geräte hinzufügen**, **Manuelle Einrichtung**; siehe
[Einen RustDesk-Client verbinden](/docs/getting-started/connect-a-client).

## Eine Einladung erstellen {#make-an-invite}

Öffne **Computer hinzufügen** an einer dieser Stellen:

- **Geräte**, dann **Alle Geräte**: die Schaltfläche **Computer hinzufügen**
  über der Liste.
- **Verwalten**, **Geräte hinzufügen**, Tab **Schnelleinrichtung**: die
  Schaltfläche **Computer hinzufügen**.
- Die Suche in der oberen Leiste (Strg+K): Tippe „Computer hinzufügen“ und wähle
  die Aktion **Computer hinzufügen**.
- Der Einrichtungsleitfaden auf **Start** einer neuen Installation: der
  Schritt **Ersten Computer hinzufügen**.

![Die Geräteliste mit markierter Schaltfläche Computer hinzufügen](shot:add-computer-start)

**Geräte hinzufügen** sammelt alle Wege, auf denen ein Computer auf den Server
kommt, jeden als Tab für die Konten, die ihn nutzen dürfen:
**Schnelleinrichtung**, **Tokens und Codes**, **Companion**, **Server** und
**Manuelle Einrichtung**. **Unbeaufsichtigte Windows-Verteilung** auf
**Schnelleinrichtung** installiert NeoDesk Companion, die App für die Person am
Computer, still auf vielen Windows-Computern; siehe
[NeoDesk Companion](/docs/console/companion).

Der Seitenbereich erstellt seine Einladung, sobald er sich öffnet. Sie gilt
7 Tage für beliebig viele Computer, und sie treten genehmigt bei. Der
Seitenbereich zeigt:

- **NeoDesk Companion herunterladen**, für das System, an dem du sitzt, mit dem
  Dateinamen darunter. Unter Linux bekommst du stattdessen den
  Installationsbefehl.
- **Einladungslink**, mit **Kopieren**, für einen Computer an einem anderen Ort.
- **Ordner**, wenn du Ordner hast: der Ordner, in den die Computer kommen.
  **Nicht zugeordnet** legt sie in keinen.

Um den Computer hinzuzufügen, an dem du sitzt, lade die Datei herunter und öffne
sie. Lass den Dateinamen, wie er ist, denn in ihm steckt die Einladung.

Hat dein Server noch kein Release von NeoDesk Companion, sagt der Seitenbereich
das und verlinkt den Tab **Companion**, wo du
[eins importierst](/docs/console/companion).

Darunter sind diese Abschnitte eingeklappt:

| Abschnitt | Was darin steht |
|---|---|
| Andere Systeme | Die Downloads für die anderen Systeme. |
| Installationsbefehl (eine Zeile) | Ein Befehl zum Einfügen, für **Windows-PowerShell** oder für **macOS und Linux**. |
| Optionen | Wie lange und wie oft die Einladung gilt, und **Per E-Mail senden**. |
| Offene Einladungen | Die Einladungen, die noch gültig sind, mit **Widerrufen**; siehe [Offene Einladungen](#open-invites). |

Unter **Optionen** kannst du ändern:

| Feld | Was es bewirkt |
|---|---|
| Gilt für | 1 Tag, 7 Tage (Standard) oder 30 Tage. |
| Kann benutzt werden | **Einmal**, **5-mal**, **25-mal** oder **Bis zum Ablauf** (Standard). |
| Per E-Mail senden | Eine E-Mail-Adresse, die den Link bekommt. Erscheint nur, wenn E-Mail unter **Einstellungen**, **Integrationen und E-Mail**, **E-Mail** eingerichtet ist (siehe [E-Mail-Einstellungen](/docs/console/settings/email)). |

Änderst du **Ordner**, **Gilt für** oder **Kann benutzt werden**, entsteht eine
neue Einladung mit neuem Download und neuem Link. Die alte wird widerrufen, wenn
noch kein Computer mit ihr beigetreten ist. Wähle also zuerst aus und schick den
Link danach.

Öffnest du den Seitenbereich im selben Browser-Tab erneut, zeigt er dieselbe
Einladung, solange sie noch gilt.

## Den Link senden {#send-the-link}

![Der Seitenbereich Computer hinzufügen mit dem Einladungslink](shot:add-computer)

Kopiere den **Einladungslink** und schick ihn an die Person am Computer. Oder
gib ihre Adresse unter **Optionen**, **Per E-Mail senden** ein und klicke auf
**Senden**.

Der Link nutzt die öffentliche Adresse der Konsole (`PANEL_PUBLIC_URL` oder
`PANEL_PUBLIC_HOST`, siehe [Konfiguration](/docs/operations/configuration))
oder die Adresse, unter der du die Konsole geöffnet hast. Ist diese Adresse
reines HTTP, warnt die Einladung, dass der Computer nicht prüfen kann, ob er
mit deinem Server spricht. Nutze einen solchen Link nur in einem Netzwerk, dem
du vertraust, oder setze die Konsole hinter
[einen Reverse Proxy mit TLS](/docs/operations/reverse-proxy-tls).

Der Seitenbereich sagt, dass er wartet, etwa „Wartet noch auf den Computer. Der
Link funktioniert bis …“. Lass den Seitenbereich offen, um den Computer beim
Beitritt einzurichten, oder schließe ihn mit **Fertig**. Ist die letzte Nutzung
der Einladung verbraucht, erstellt **Weiteren Computer hinzufügen** die nächste.

## Die Willkommensmail {#the-welcome-mail}

Mit **Per E-Mail senden** verschickt der Server den Link per Mail. Die Mail sagt, wer die Person zu welchem Server eingeladen hat, etwa „Sam
hat dich zu Acme IT eingeladen“, und enthält:

- Oben das Logo des Servers, in der Akzentfarbe des Servers. Das Logo erscheint,
  wenn unter **Einstellungen**, **Erscheinungsbild**, **Branding** ([Branding-Einstellungen](/docs/console/settings/branding#name-and-logo)) ein Bild-Logo als PNG, JPEG oder
  GIF eingestellt ist und die Mail es über HTTPS laden kann. Sonst zeigt die
  Mail den Namen des Servers.
- Eine Schaltfläche, **NeoDesk Companion einrichten**, in der Akzentfarbe.
- Drei Schritte: NeoDesk Companion herunterladen, öffnen und auf Installieren
  klicken, fertig.
- Den ausgeschriebenen Link für den Fall, dass die Schaltfläche nicht geht, bis
  wann er gilt, und den Code für einen Companion, der schon installiert ist.

Die Mail hat einen reinen Textteil mit demselben Inhalt, und der Link ist das
Einzige darin, das etwas öffnet. Sie ist in der Sprache geschrieben, in der die
Konsole der Person erscheint, die sie verschickt.

## Was die Person sieht {#what-the-person-sees}

Der Link öffnet eine Seite, die sagt, wer die Person eingeladen hat, und den
Download für ihr System anbietet: ein Installationsprogramm für Windows, ein
Disk-Image für den Mac und einen Befehl zum Einfügen unter Linux. Unter Windows
und auf dem Mac zeigt die Seite die drei Schritte der Mail über dem Download.
**Andere Systeme** listet die Downloads für die anderen Systeme. Die Seite zeigt
auch den Code mit der Serveradresse. Auf einem Handy bittet sie darum, den Link
stattdessen auf dem Computer zu öffnen. Die Seite funktioniert auch ohne
JavaScript: Der Browser bekommt dann die Schritte, den Download für sein
System, die anderen Systeme und den Code.

Ist NeoDesk auf dem Computer schon installiert, bietet die Seite zuerst
**NeoDesk Companion öffnen** an, mit **Erneut herunterladen** daneben. Sie
erkennt die App an einer kleinen Schrift, die NeoDesk auf den Computer legt;
siehe [Die Marker-Schrift](/docs/getting-started/connect-a-client/marker-font).

Unter Windows sagt die Seite, was Windows fragt, bevor sich die Einrichtung
installiert. Beim Installationsprogramm (`.exe`) nennt die Abfrage den
Windows-Befehlsprozessor von Microsoft Windows, und die Seite sagt, dass das die
Einrichtung von NeoDesk Companion ist. Beim MSI nennt die Abfrage NeoDesk Companion, und die Seite
bittet die Person, den genannten Herausgeber zu prüfen. Bevor die Einrichtung den
Companion installiert, nennt sie deinen Server und sagt, wofür noch ein
Administrator des Computers gebraucht wird; siehe
[Aus einer Einladung installieren](/docs/console/companion#install-it-from-an-invite).
Auf dem Mac ergänzt die
Seite die Schritte für den Mac: NeoDesk Companion in Programme ziehen, öffnen,
zurückkommen und **NeoDesk Companion öffnen** klicken, und Bildschirmaufnahme und
Bedienungshilfen erlauben.

Die Downloads sind die offiziellen Releases von NeoDesk Companion, für Linux die
von NeoDesk Desktop. Unter
**Andere Systeme** stellt **Techniker-App benötigt? NeoDesk Desktop herunterladen** die
Seite und ihre Texte auf NeoDesk Desktop um. Auch ein System ohne Paket des
Companions bekommt NeoDesk Desktop; die Schaltfläche und die Liste nennen es
dann. Dein Server holt die Releases von GitHub, prüft
ihre Signatur und liefert sie selbst aus. Hat er noch kein Release, sagt die
Seite, dass es gerade keinen Download gibt.

### Unter Linux {#on-linux}

Der Befehl installiert NeoDesk Desktop aus seinem Paket, mit der
Paketverwaltung des Systems, und lässt den Computer dann deinem Server
beitreten. Er braucht apt-get, dnf, yum oder zypper; openSUSE bekommt ein
eigenes Paket. Auf jedem anderen System bleibt ein bereits vorhandenes NeoDesk
unter `/usr/share/neodesk/neodesk`, wie es ist, und tritt dem Server bei; sonst
sagt der Befehl das und installiert nichts.

- Die Paketverwaltung installiert den Build, den dein Server anbietet, auch
  dann, wenn sie das als Downgrade sieht, etwa nach einem Release Candidate, und
  installiert ihn erneut, wenn dieselbe Version schon da ist.
- NeoDesk Desktop läuft als eigener Dienst, `neodesk.service`, und sein Programm
  ist `/usr/bin/neodesk`. Es installiert sich neben einem normalen RustDesk und
  lässt es, wo es ist.
- Ist NeoDesk Headless auf dem Computer, bleibt es, und der Computer tritt damit
  bei.
- Bis Server 4.3.5 hat der Befehl stattdessen NeoDesk Companion entpackt. Führe
  ihn auf so einem Computer noch einmal aus, um das Paket zu bekommen: Der
  Computer behält seine ID und seine Einstellungen.

Beginnt die Adresse der Konsole mit `http://`, nennt der Befehl mit `--key` den
Schlüssel des Servers und mit `--api` die API-Adresse, wenn sie auf einem anderen
Host liegt. Die Befehle für Windows-Server und Macs machen es genauso. Bei einer
Adresse mit `https://` nennen sie beides nicht, und dein Server kann
[den Linux-Desktop verwalten](/docs/console/fleet-tasks#manage-a-linux-desktop),
sobald jemand den Hintergrunddienst in der Konsole genehmigt hat.

Ist der Computer nach der Installation nicht aufgetaucht, lass die Person
NeoDesk Companion öffnen und den Code und die Serveradresse von der Seite
eingeben. In NeoDesk Desktop geht das unter **Einstellungen**, **Server**,
**Server beitreten**.

## Den Computer beim Beitritt einrichten {#set-up-the-computer-as-it-joins}

Solange der Seitenbereich offen ist, prüft er alle paar Sekunden,
ob ein Computer beigetreten ist. Tritt einer bei, wird daraus „Annas Laptop ist
beigetreten“ mit vier kurzen Schritten:

1. **Name**: Vorgegeben ist der eigene Name des Computers. Diesen Namen zeigt er
   unter Geräte und in NeoDesk Viewer, dem Remote Desktop im Browser.
2. **Ordner**: Wer den Computer sehen und erreichen kann, richtet sich nach
   seinem Ordner.
3. **So erreichst du ihn**: die zwei Wege, sich zu verbinden. Ohne Passwort
   sieht die Person am Computer, wer sich verbinden möchte, und klickt auf
   Annehmen. Mit seinem Passwort legt jemand am Computer in NeoDesk unter
   Einstellungen, Sicherheit ein dauerhaftes Passwort fest, und du gibst es
   beim Verbinden ein.
4. **Testsitzung**: **Testsitzung starten** öffnet eine Sitzung zum Computer,
   und NeoDesk dort bittet die Person, sie anzunehmen. Solange der Computer
   offline ist, sagt der Schritt das und bietet keine Schaltfläche.

**Weiter** speichert den Schritt, **Zurück** geht einen Schritt zurück, und
**Überspringen** lässt den Computer, wie er beigetreten ist. Name und Ordner zu
ändern braucht die Berechtigung **Geräte bearbeiten**; ohne sie zeigt der
Seitenbereich beides an und sagt, dass deine Rolle es nicht ändern kann. Eine
Einladung für mehrere Computer behält ihren Link nach dem ersten im
Seitenbereich und führt durch jeden Computer, der beitritt.

## Ein Server ohne Desktop {#a-server-without-a-desktop}

Ein Linux- oder Windows-Server ohne Desktop bekommt NeoDesk Headless statt
der App. Der Tab **Server** zeigt die Installationsbefehle für beide, erstellt
einen Einladungslink für einen Server und den Befehl `--enroll` für ein
Rollout-Token. Siehe
[Server ohne Desktop](/docs/console/servers-without-a-desktop).

## Offene Einladungen {#open-invites}

**Offene Einladungen**, eingeklappt unten im Seitenbereich, listet die Einladungen, die noch
gültig sind, mit der Zahl der übrigen Nutzungen und dem Ablaufdatum. **Widerrufen**
beendet eine Einladung sofort. Eine Einladung endet von selbst, wenn ihre Zeit
abgelaufen oder ihre letzte Nutzung verbraucht ist.

Ein Computer, der über eine Einladung beitritt, ist in jedem
[Beitrittsmodus](/docs/console/enrollment#enrollment-modes) genehmigt und
bekommt seinen Gerätetoken sofort.

Auf der Kommandozeile listet `neodesk invites list` die offenen Einladungen, und
`neodesk invites show <id>` zeigt eine Einladung mit den Computern, die mit ihr
beigetreten sind, mit Name, Ordner und Zeitpunkt des Beitritts, auch wenn die
Einladung schon verbraucht ist. Siehe
[invites](/docs/command-line/reference/invites).

## Ein Computer tritt erneut bei {#a-computer-that-joins-again}

Die ID eines Computers ist kein Geheimnis, deshalb prüft der Server, wer unter
einer ID beitritt, die er schon kennt. NeoDesk Desktop ab 1.5.0 weist mit
dem Schlüssel des Computers nach, dass er dieser Computer ist, und tritt wie
gewohnt erneut bei. Ein neuer Computer, den der Server noch nicht kennt, tritt
mit jeder Client-Version bei.

Ein älterer Client kann das nicht nachweisen. Öffnet er eine Einladung unter
einer ID, die der Server kennt, lehnt der Server den Beitritt ab, und der
Client zeigt:

```text
This computer's ID is already enrolled on this server. Update NeoDesk on this computer and open the invite again, or ask your administrator to delete the device in the console.
```

Aktualisiere NeoDesk auf dem Computer und öffne die Einladung erneut, oder
lösche das Gerät dauerhaft (siehe unten). Der abgelehnte Beitritt verbraucht
nichts von der Einladung. Er erscheint unter **Verwalten**,
**Berichte und Protokoll**, **Audit-Protokoll** als „Beitritt abgelehnt: ohne Nachweis des
Computerschlüssels“, mit dem Gerät und der Adresse. Ein Computer, der es immer
wieder versucht, bekommt einen Eintrag pro Minute, der die Ablehnungen seit dem
letzten mitzählt.

## Ein Computer, der von einem anderen Server kommt {#from-another-server}

Ein Computer kann mit einer neuen Einladung von einem NeoDesk-Server zu einem anderen wechseln. Die App fragt vorher, ob er den alten Server verlassen soll. Öffnet ein installierter Companion unter Windows die Setup-Datei des neuen Servers, muss das auch ein Administrator bestätigen. Was der alte Server auf dem Computer eingerichtet hat, geht dann verschiedene Wege.

**Endet mit dem Wechsel**

- Das Gerätepasswort, das die Konsole des alten Servers gesetzt hat. Es wird entfernt, sobald der neue Server den Computer freigegeben und ihm geantwortet hat. Hat der neue Server ein Passwort für den Computer, nimmt die App erst dieses an, es entsteht also keine Lücke. Ohne eines kommt niemand mit einem permanenten Passwort herein, bis du eines setzt, in der Konsole oder am Computer unter **Einstellungen**, **Sicherheit**. Das sagen auch die Frage vor dem Wechsel und die Startseite der App. Ein Passwort, das jemand am Computer gesetzt hat, bleibt.
- Die Einstellungen, die der alte Server verwaltet hat, etwa Updates, der älteste Schlüsselaustausch und der Verbindungsmodus einer App, die ein Server steuert. Es gelten die des neuen Servers.

**Lässt sich übernehmen**

- Der Wazuh-Agent. Er berichtet weiter an seinen alten Manager, bis du entscheidest. Der Tab **Sicherheit** des Geräts sagt, dass ein früherer Server ihn verwaltet, und bietet **Agent übernehmen** und **Agent entfernen** an. Ein Rollout, zu dem das Gerät gehört, übernimmt ihn von selbst. Über einen Agenten, den jemand ohne NeoDesk installiert hat, installiert NeoDesk nichts, auch wenn der alte Server ihn verwaltet hat. **Agent entfernen** nimmt dann nur die Einstellungen von NeoDesk aus dem Agenten, er läuft weiter.

**Bleibt, wie es ist**

- Drucker, Netzlaufwerke, DNS, VPN und Proxy aus einer Flottenaufgabe. Was du nicht willst, entfernst du mit einer Aufgabe des neuen Servers oder von Hand.
- Unbeaufsichtigter Zugriff, den der alte Server ausgeschaltet hat. Ein NeoDesk-Server entscheidet darüber neu. Auf einem Computer ohne einen führt ein Administrator `neodesk --clear-unattended-access` aus.
- Andere Einstellungen aus den Richtlinien des alten Servers, etwa die ausgeschaltete Zwischenablage. Es sind jetzt gewöhnliche Einstellungen, die jeder ändern kann, der die Einstellungen ändern darf.

Für einen Computer, der zu seinem ersten Server zurückkehrt, gilt dasselbe. Sein altes Passwort kommt nicht von selbst zurück, die Konsole setzt es neu.

## Ein neu installierter oder zurückgesetzter Computer {#a-reinstalled-or-reset-computer}

Nach einer Neuinstallation von NeoDesk oder einem Zurücksetzen des Computers
kann der Computer mit derselben ID und einem neuen Schlüssel zurückkommen. Der
Server kennt das Gerät mit seinem alten Schlüssel und lehnt den Beitritt ab. Der
Client zeigt die Antwort des Servers:

```text
This computer's ID is already enrolled with another key. Ask your administrator to approve the new key or to delete the device in the console.
```

Bis sein neuer Schlüssel freigegeben ist, zeigt das Gerät offline, auch nach
einem Neustart des Servers, und der Server speichert keine der
Systeminformationen, die es schickt.

Eine neue Einladung hilft nicht, und der abgelehnte Versuch verbraucht nichts
von der Einladung. Ist der Seitenbereich der Einladung noch offen, sagt er
„Dieser Computer war schon einmal hier, mit einem anderen Schlüssel.“ und bietet
**Neuen Schlüssel genehmigen** an. Der Seitenbereich des Geräts zeigt im Tab
**Übersicht** einen Hinweis **Neuer Schlüssel** mit dem Namen des Computers,
seiner Adresse, der Uhrzeit und dem Fingerabdruck des neuen Schlüssels. Hat vor
diesem schon ein anderer Schlüssel gewartet, sagt er, von welcher Adresse und
wann der kam: Genehmige nur, wenn du weißt, welcher zum Computer gehört. Dann
hast du zwei Möglichkeiten:

- Klicke auf **Neuen Schlüssel genehmigen**, im Seitenbereich der Einladung oder
  in dem des Geräts. Die Konsole fragt vorher nach: Der neue Schlüssel wird zum
  Schlüssel des Geräts, und seine alten Gerätetokens und Sitzungen enden.
  Gespeicherte Anmeldedaten des Geräts werden gelöscht und müssen neu eingegeben
  werden. Klicke
  in der Frage auf **Neuen Schlüssel genehmigen**, um fortzufahren. Öffne dann
  die Einladung auf dem Computer erneut; er tritt mit derselben Einladung bei.
  Dafür brauchst du die Berechtigung **Beitrittsanfragen genehmigen**.
- Oder lösche das Gerät mit **Dauerhaft löschen (ID freigeben)** (siehe
  [Gelöschte Geräte](/docs/console/devices#deleted-devices)). Der Computer tritt
  dann als neues Gerät bei. Ein Löschen ohne diese Option hält die ID
  reserviert, und der Server lehnt den Computer ab.

Ein Computer mit neuem Schlüssel, der ohne Einladung zurückkommt, etwa weil er
von Hand eingerichtet wurde, erscheint als offline, und sein Tab **Übersicht**
sagt, dass der Server seinen neuen Schlüssel nicht annimmt. Schick ihm eine
Einladung und genehmige den neuen Schlüssel, oder lösche das Gerät dauerhaft.

Auf der Kommandozeile nennt `neodesk invites show <id>` den letzten Computer,
den die Einladung abgewiesen hat, und unter `refused.new_key` den `key_hash`
seines neuen Schlüssels; bei `neodesk devices show <id>` steht er unter
`key_request`. Vergleiche Adresse und Uhrzeit mit dem Computer und genehmige dann
genau diesen Schlüssel. Setze die ID des Geräts für `<device-id>` und den
`key_hash` für `<key-hash>` ein:

```bash
neodesk invites approve-key <device-id> --key <key-hash>
```

Wartet inzwischen ein anderer Schlüssel, lehnt der Befehl ab.
