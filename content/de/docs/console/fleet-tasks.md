---
title: Geplante Aufgaben
description: Skripte, Installationen und Updates auf vielen Computern ausführen, Drucker und Laufwerke verteilen, Workflows bauen und Computer auf Lücken prüfen.
order: 16
---

**Geplante Aufgaben** unter **Verwalten**, **Automatisierung** erledigt Arbeit auf
vielen Computern auf einmal. Die
Seite hat vier Tabs: **Ressourcen**, **Aufgaben**, **Workflows** und
**Compliance**.

Die Seite braucht **Organisationsgeräte verwalten**, das von Haus aus
Super-Admin, Administrator und Globaler Administrator haben.

## Wie die Arbeit zum Computer kommt {#how-the-work-reaches-a-computer}

Der Server schickt jeden Auftrag mit der Antwort auf den nächsten Heartbeat
des Computers. Eine Aufgabe wartet bis zu sieben Tage auf einen Computer, der
offline ist. Eine Ressourcenliste oder ein Scan wartet einen Tag.

Ein verwalteter [NeoDesk Companion](/docs/console/companion) nimmt Flottenaufgaben
an wie NeoDesk Desktop. Allgemeine Builds für eingehende Verbindungen und
Schnellhilfe-Sitzungen nehmen keine Flottenaufgaben an. Der Server überspringt
diese Geräte, wenn sie zu einer Gruppe, Organisation oder einer anderen Auswahl
gehören. Wenn der Server einen verwalteten Companion wegen einer älteren App
ablehnt, aktualisiere ihn und warte auf seinen nächsten Heartbeat. Wartet ein
Windows-Companion noch darauf, dass ein Administrator auf dem Computer
**Erlauben** wählt, lehnt die Konsole Aufgaben dafür mit einem Hinweis ab; nach
**Erlauben** dauert es noch ein paar Sekunden, bis Aufgaben laufen.

Hat der Server keine Flottenfunktionen, sagt das ein Hinweis oben. Die
Formulare öffnen sich trotzdem, damit du siehst, was sich einstellen lässt, und
ein Workflow lässt sich weiter aufbauen und exportieren.

## Einem Server einen Computer anvertrauen {#let-a-server-manage-a-windows-computer}

Aufgaben laufen mit vollen Rechten. Deshalb muss ein Administrator des
Computers den Server erst erlauben: auf einem installierten Windows-Computer
ab Version 1.7.1 der Apps, unter Linux, macOS und bei NeoDesk ohne Installation
ab 1.7.2. Eine Installation oder ein Server, der mit Administratorrechten
eingerichtet wird, bringt das mit. Ohne HTTPS zeigt ein Beitritt erst den Server
und seinen Schlüssel und fragt einen Administrator, siehe
[Auf der Kommandozeile beitreten](/docs/getting-started/connect-a-client#join-from-the-command-line).
Stellt jemand ohne diese Rechte den Server in der App ein, funktionieren
Sitzungen, und Aufgaben schlagen fehl. In der Ausgabe steht dann, dass das
Gerät keine Aufgaben ausführen kann, die Administratorrechte brauchen.

Um den Server nachträglich zu erlauben, öffne in der App **Einstellungen**,
**Server** und klicke auf **Erlauben** (bei einem Companion aus einer Einladung
steht **Erlauben** unter **Hilfe holen**). Ein Administrator bestätigt, sieht
Adresse und Schlüssel des Servers und klickt auf **Ja**. In einer PowerShell
mit Administratorrechten geht dasselbe, für Desktop oder Companion:

```powershell
& "$env:ProgramFiles\NeoDesk Desktop\neodesk.exe" --allow-server
& "$env:ProgramFiles\NeoDesk Companion\neodesk.exe" --allow-server
```

Unter Linux zeigt die Serverseite statt des Knopfs den Befehl dafür:

```bash
sudo neodesk --allow-server
```

- Die Erlaubnis gehört zum Schlüssel des Servers. Eine neue Adresse desselben
  Servers behält sie, ein anderer Server braucht sie neu. Ist ein Server
  erlaubt, braucht ein anderer Schlüssel oder eine andere
  API-Adresse **Entsperren** auf der Serverseite.
- Hat der Server nicht nachgewiesen, dass der Schlüssel seiner ist, steht das im
  Fenster. Nachweisen kann er es nur über https mit einem Zertifikat, dem der
  Computer vertraut. Vergleiche in einem Netz ohne https den Schlüssel mit dem,
  den dir deine Konsole nennt.
- Bis er erlaubt ist, ändert der Server keine der Einstellungen, die man an dem
  Computer erst entsperren muss, und überlässt den Update-Kanal dem Computer.
  NeoDesk Desktop fragt dann auch immer nach, bevor sich Mitarbeiter verbinden,
  egal was die Richtlinie der Organisation zu
  [Mitarbeitern ohne Nachfrage](/docs/console/unattended-access#session-approval-from-the-policy)
  sagt.
- Auf einem installierten Linux-Computer oder Mac gilt ein Server, der vor
  Version 1.7.1 eingestellt wurde, als erlaubt. Die
  [USB- und Laufwerksregeln](/docs/console/usb-and-drive-access) brauchen
  dieselbe Erlaubnis.
- Wo NeoDesk ohne seinen Dienst läuft (portabel, Flatpak, AppImage, ein Mac ohne
  den Hintergrunddienst), fragen Mitarbeiter ab Version 1.7.2 vor jeder Sitzung,
  und der Server kann kein neues Gerätepasswort setzen.
- NeoDesk Headless hat denselben Befehl und kein Fenster. Bis der Server
  erlaubt ist, bekommt er dort auch kein Terminal und keine Dateien.
- Ein Server, der mit einem Rollout-Token (`--enroll`) oder von einem
  Installationsprogramm mit eingebautem Server kommt, ist immer erlaubt, weil
  ihn nur ein Administrator so einstellen kann.
- Entfernst du NeoDesk von einem Linux-Computer und installierst es neu, gehört
  der Computer weiter zu deinem Server, aber ein Administrator muss den Server
  noch einmal erlauben. Bei einem Update ist das nicht nötig.

### Wer den Server erlaubt hat {#who-allowed-the-server}

Ab Version 27.1 der Apps meldet der Computer dem Server, wenn ein Administrator
ihn erlaubt oder das zurücknimmt. Der Eintrag steht unter **Verwalten**,
**Berichte und Protokoll**, **Server-Ereignisse** als „Server darf volle Rechte
auf dem Computer nutzen“ oder „Server darf keine vollen Rechte mehr auf dem
Computer nutzen“. Seine Details nennen:

- wie es geschah: auf der Seite „Server“, über die Befehlszeile oder durch das
  Installationsprogramm
- die Uhrzeit auf dem Computer
- das Konto des Administrators auf dem Computer, wenn die App es kennt
- die Konten, die in dem Moment mit dem Computer verbunden waren

Der Eintrag ist eine Meldung des Computers, und die Details sagen das auch. Der
Server kann sie nicht prüfen. Erreicht der Computer den Server nicht, wartet die
Meldung bis zu sieben Tage. Ein Server, der schon vor einem Update eingetragen
war, wird nicht gemeldet, weil dabei niemand etwas entschieden hat.

### Einen Linux-Desktop verwalten {#manage-a-linux-desktop}

Ab NeoDesk Desktop 1.8.0 kann dein Server einen Linux-Desktop verwalten, so wie
einen [Mac](/docs/console/companion#manage-a-mac). Lass den Computer mit einem
Einladungslink beitreten, der mit `https://` beginnt, mit der Adresse deiner
Konsole für `<server-address>` und dem Code des Links für `<invite-code>`:

```bash
sudo neodesk --join "https://<server-address>/join/<invite-code>"
```

Der einzeilige Installationsbefehl aus
[Computer hinzufügen](/docs/console/add-a-computer#on-linux) macht das auch, wenn
deine Konsole HTTPS hat. Mit einem Link, der mit `http://` beginnt, oder nur mit
dem Code tritt der Computer bei, ohne dass der Server ihn verwaltet. Wird der
Computer schon von einem Server verwaltet, lehnt NeoDesk einen `http://`-Link
oder einen bloßen Code ab, bis du diesen Server zuerst verlässt.

Genehmige danach den Hintergrunddienst des Computers in der Konsole: Öffne das
Gerät und klicke unter **Hintergrunddienst** auf **Genehmigen**. Der Befehl gibt
den Fingerabdruck des Schlüssels aus, den der Dienst hat. Genehmige nur, wenn die
Konsole denselben zeigt. Bis dahin warten Aufgaben mit Administratorrechten.
Ziehst du einen verwalteten Linux-Desktop auf einen anderen Server um, legt der
Dienst nach seinem Neustart einen neuen Schlüssel an; lies dessen Fingerabdruck
vor dem Genehmigen aus:

```bash
sudo neodesk --service-key
```

Ab dann gilt:

- Aufgaben mit Administratorrechten laufen, auch wenn niemand angemeldet ist.
  Skripte laufen mit den Rechten der angemeldeten Person.
- Er nimmt einen [Wazuh-Agenten](/docs/operations/wazuh/agents) an.
- Du kannst den Computer [isolieren und seinen Bildschirm sperren](/docs/operations/wazuh/response).

Willst du das beenden, während der Dienst `neodesk` läuft, führe auf dem
Computer aus:

```bash
sudo neodesk --leave-server
```

Der Computer bleibt bei seinem Server, aber der Dienst nimmt keine Arbeit mehr
an, und der Server braucht für volle Rechte wieder die Erlaubnis eines
Administrators.

Entfernst du NeoDesk und installierst es neu, lass den Computer noch einmal mit
seinem https-Link beitreten. Bei einem Update ist das nicht nötig.

## Ressourcen {#resources}

Eine Ressource ist ein Drucker, ein Netzlaufwerk, DNS-Server, ein VPN oder ein
Proxy, den die Computer einer Organisation bekommen. Wähle die
**Organisation** und klicke auf **Ressource hinzufügen**:

- **Name** und **Typ**.
- **Adresse oder Pfad**: zum Beispiel `\\server\printer` für einen Drucker,
  `\\server\share` für ein Netzlaufwerk, `8.8.8.8, 1.1.1.1` für DNS-Server.
- **Geräte, die sie erhalten**: die ganze **Organisation**, eine **Gruppe**
  oder ein **Zielgerät**, mit dem Namen der Gruppe oder der Geräte-ID unter
  **Name oder ID**.

Die Liste ist der ganze Stand, den die Computer haben sollen. Jeder Computer
prüft sie alle fünf Minuten mit seinem Heartbeat und richtet ein, was neu ist.
Was eine spätere Liste nicht mehr enthält, nimmt die App wieder weg. **Status**
in der Tabelle sagt, auf wie vielen Geräten eine Ressource übernommen ist, und
mit **Nicht unterstützt**, auf wie vielen sie nicht möglich ist. Wartet eine
Ressource darauf, dass sich jemand am Computer anmeldet, schickt der Server sie
alle 15 Minuten wieder. Nach einer Neuinstallation bekommt der Computer seine
Ressourcen noch einmal. Eine gelöschte Ressource verschwindet von den
Computern. Was ein Computer nicht entfernen kann, steht auf seiner
[Geräteseite](/docs/console/device-details#overview) unter **Noch auf dem
Computer**.

Ab Version 27.1 der Apps richtet auf einem
[verwalteten Linux-Desktop](#manage-a-linux-desktop) und einem
[verwalteten Mac](/docs/console/companion#manage-a-mac) der Hintergrunddienst die
DNS-Server und den Proxy selbst ein, sodass sie auch dann gelten, wenn niemand
angemeldet ist. Genehmige zuvor den Schlüssel des Dienstes unter
**Hintergrunddienst** auf dem Gerät. Auf einem Mac entfernt das Abschalten des
Dienstes auch die DNS-Server und den Proxy, weil damit die Verwaltung durch den
Server endet.

## Aufgaben {#tasks}

Eine Aufgabe führt einen Auftrag auf den Computern aus, die du nennst, sofort
oder nach Zeitplan.

![Der Tab Aufgaben mit drei Aufgaben: ein Skript einmal zu einer festen Zeit, Updates jede Woche und eine Installation sofort, jede wartet auf ihre Geräte](shot:fleet-tasks)

Klicke auf **Aufgabe erstellen**:

- Name der **Aufgabe** und **Typ**.
- **Geräte**: Geräte-IDs oder Gruppennamen, durch Kommas getrennt. `org:` mit
  der ID einer Organisation, `group:` und `tag:` mit einem Namen wählen alle
  ihre Geräte. `field:` mit einem Schlüssel, einem Operator und einem Wert
  wählt die Geräte, deren [Gerätefeld](/docs/console/device-fields) diesen
  Wert hat, zum Beispiel `field:customer:eq:Kestrel Freight` oder
  `field:contract_end:max:2027-03-31`. Die Operatoren sind `eq`,
  `contains`, `min` und `max`, und `field:<key>:empty` und
  `field:<key>:notempty` brauchen keinen Wert. Wie alle anderen Einträge
  zählen mehrere `field:`-Einträge zusammen. Eine
  [Feldgruppe](/docs/console/devices#field-groups) nennst du wie jede Gruppe.
  Eine Aufgabe kann bis zu 500 Einträge nennen.
- Wann sie läuft: **Sofort**, **Einmal, zu einer festen Zeit** oder
  **Wiederholt (Cron)** mit einem Cron-Ausdruck wie `*/5 * * * *`. Der Server
  liest die Zeiten in seiner eigenen Zeitzone.
- **Alarme dieser Geräte zurückhalten, solange die Aufgabe läuft**, für
  Aufgaben vom Typ **Skript**, **Installation**, **Aktualisierung** und
  **Neustart**: Jeder Lauf der Aufgabe, ob sofort, einmal, nach ihrem Zeitplan
  oder über **Jetzt ausführen**, öffnet ein
  [Wartungsfenster](/docs/console/maintenance-windows) für die Geräte dieses
  Laufs, von seinem Start, bis sich sein letztes Gerät meldet, plus
  15 Minuten. Ein Lauf, während das Fenster noch offen ist, fügt ihm seine
  Geräte hinzu. Ein Gerät, das bis dahin nicht zurück ist, meldet seinen Alarm
  trotzdem. Die Aufgabe behält die Einstellung, und du kannst sie beim
  Bearbeiten der Aufgabe ändern. Bei Aktualisierungen und Neustarts ist es
  schon angekreuzt.
- **Skript oder Befehl**: was der Typ braucht, siehe die Tabelle.
- **Wiederholungen**, 0 bis 3, und **Zeitlimit in Sekunden**, 30 bis 3600.
  Ein Lauf, der länger dauert, wird abgebrochen und zählt als
  **Zeit überschritten**.

| Typ | Was auf dem Computer läuft | Skript oder Befehl |
|---|---|---|
| **Skript** | Das Skript, unter Windows in PowerShell, unter Linux und macOS in einer Shell | Das Skript |
| **Installation** | Das Paket aus winget unter Windows, Homebrew unter macOS oder apt-get, dnf, zypper oder yum unter Linux; oder ein Installer, der über https geladen wird | Ein Paketname, oder eine https-Adresse mit den Argumenten des Installers dahinter |
| **Aktualisierung** | Die Updates des Systems | Nichts |
| **Neustart** | Ein Neustart des Computers eine Minute später, mit einem Hinweis | Nichts |
| **Datei kopieren** | Ein Download an einen Pfad auf dem Computer | **Quellpfad oder Adresse** (eine https-Adresse), **Zielpfad** (etwa `C:\Tools\file.exe`) und, um die Datei zu prüfen, **SHA-256 (optional)** |
| **Registry ändern** | Ein Import des Texts als .reg-Datei, nur unter Windows | Die Registry-Einträge |

Installationen, Aktualisierungen, Neustarts, das Kopieren von Dateien und
Registry-Änderungen brauchen Administratorrechte. Wenn das Gerät die Aufgabe
nicht mit diesen Rechten ausführen kann, siehst du den Grund im fehlgeschlagenen Lauf.

- Unter Windows führt der installierte Companion-Dienst Aufgaben als
  LocalSystem aus. Registry-Aufgaben gibt es nur unter Windows.
- Auf einem [verwalteten Mac](/docs/console/companion#manage-a-mac) führt der
  Hintergrunddienst des Companions Installationen, Aktualisierungen,
  Neustarts und das Kopieren von Dateien als root aus. Ein Paket aus
  Homebrew installiert er mit dem Konto, dem Homebrew gehört. Skripte und
  Compliance-Scans laufen mit den Rechten der angemeldeten Person.
- Auf einem [verwalteten Linux-Desktop](#manage-a-linux-desktop) führt der
  Hintergrunddienst von NeoDesk Desktop Aufgaben mit Administratorrechten als
  root aus, Skripte laufen mit den Rechten der angemeldeten Person. NeoDesk
  Headless läuft als root und nimmt solche Aufgaben ebenfalls an. NeoDesk
  Companion für Linux nimmt keine Aufgaben an.

Ein `field:`-Eintrag kann nur ein Feld nennen, das du sehen kannst. Konten,
die das Feld nicht sehen, etwa ein eingeschränktes, zeigt die Aufgabe den
Eintrag als `field:(hidden)`, und nur ein Konto, das das Feld sieht, darf die
Aufgabe ändern. Ein geplanter Lauf wählt die Geräte nach ihren Werten in dem
Moment.

![Das Formular Aufgabe erstellen für eine Aktualisierung von tag:server sofort, mit angekreuztem Alarme dieser Geräte zurückhalten, solange die Aufgabe läuft](shot:fleet-tasks-hold-alerts)

Klicke auf eine Aufgabe, um ihren letzten Lauf Computer für Computer zu sehen:
Zustand, Exit-Code, Versuch und wann er fertig war, darunter, was die Computer
ausgegeben haben. Ein fehlgeschlagener Lauf geht erneut los, solange die
Aufgabe Wiederholungen übrig hat. **Wiederholen** startet eine
fehlgeschlagene Aufgabe neu. Ein Computer, der einen früheren Lauf der Aufgabe
noch nicht beendet hat, wird übersprungen, damit ein Zeitplan für einen
Computer, der offline ist, keine Läufe aufstaut.

## Workflows {#workflows}

Ein Workflow verkettet Schritte. Füge Schritte aus der Liste links hinzu,
indem du sie anklickst oder auf die Fläche ziehst. Verbinde dann den Punkt
rechts an einem Schritt mit dem Punkt links am nächsten, oder nimm
**Verbinden mit** in den Schritt-Einstellungen rechts. Die Werkzeugleiste hat
die Liste der gespeicherten Workflows, **Neuer Workflow**, **Exportieren**, um
ihn als JSON-Datei zu speichern, **Probelauf**, **Ausführen…** und
**Speichern**, das nach einem Namen fragt.

| Gruppe | Schritte | Was sie bei einem Lauf tun |
|---|---|---|
| Start | **Manueller Start**, **Zeitplan**, **Alarm ausgelöst**, **Wazuh-Alarm** | **Manueller Start** und **Zeitplan** nennen die **Geräte**, auf denen sie laufen; **Zeitplan** startet den Workflow nach einem Cron-Ausdruck. **Alarm ausgelöst** und **Wazuh-Alarm** starten den Workflow auf dem Gerät, das ein Alarm betrifft, siehe [Workflows aus Alarmen](/docs/operations/wazuh/response#workflows). Ein Lauf von Hand startet ihren Zweig nicht. |
| Bedingungen | **Betriebssystem prüfen**, **Schwellenwert**, **Zeitfenster** | Behalten nur die Computer mit diesem System oder mit einer CPU-, Speicher- oder Festplattenauslastung über einem Wert beim letzten Bericht, oder machen nur innerhalb der Stunden und Tage weiter, die du festlegst, in der Zeit des Servers. |
| Aktionen | **Skript ausführen**, **Software installieren**, **Dienst neu starten**, **Datei kopieren**, **Nachricht senden**, **Sitzungen beenden**, **Neue Sitzungen sperren**, **Bildschirm sperren**, **Vom Netzwerk isolieren**, **Isolierung beenden**, **Aktive Reaktion von Wazuh** | Die ersten vier werden zu einer Aufgabe auf den Computern, die bis hierher gekommen sind. **Nachricht senden** schickt ihre **Nachricht** an Benachrichtigungskanäle und zeigt sie auf den Computern, die sie anzeigen können. Die übrigen sind [Reaktionen](/docs/operations/wazuh/response#workflows) auf diesen Computern, in den Grenzen der automatischen Reaktionen. |
| Ergebnisse | **Ausgabe protokollieren**, **Warnung senden**, **Anderen Workflow starten** | Die Ausgabe bleibt bei jeder Aufgabe. **Warnung senden** schickt eine Warnung mit ihrem **Schweregrad** an Benachrichtigungskanäle. Bis zu drei Workflows können sich in einer Kette gegenseitig starten. |
| Daten ändern | **JSON auslesen**, **Filter**, **Verzögerung** | **Verzögerung** startet die Schritte danach bis zu einen Tag später. **JSON auslesen** und **Filter** laufen noch nicht. |

**Probelauf** geht den Workflow durch und zeigt, was jeder Schritt tun würde,
ohne etwas auf den Computern zu ändern. Nimm ihn vor **Ausführen…**, das erst
fragt und dann die Aufgaben anlegt.

### Warnung senden und Nachricht senden {#send-alert-and-send-message}

Diese beiden Schritte schreiben an die
[Benachrichtigungskanäle](/docs/console/settings/notification-channels), wenn
ein Lauf startet, einmal pro Schritt und Lauf, nicht einmal pro Computer.

![Der Workflow-Editor mit einem manuellen Start, verbunden mit Alert on-call und Tell technicians, und rechts den Einstellungen des Schritts Warnung senden: Nachricht, Schweregrad und die angehakten Kanäle](shot:fleet-workflow-alert)

- **Nachricht**: der Text, höchstens 2000 Zeichen. **Nachricht senden**
  braucht einen; eine Warnung ohne Text nennt den Namen des Schritts.
- **Schweregrad** (nur **Warnung senden**): **Info**, **Warnung** oder
  **Kritisch**, anfangs **Warnung**.
- **Kanäle**: die Kanäle, an die der Schritt schreibt. Ohne Auswahl geht eine
  Warnung an jeden Kanal, der **Workflow-Alarm** abonniert, und eine Nachricht
  an jeden Kanal, der **Workflow-Nachricht** abonniert. Ein Kanal, der
  ausgewählt ist und abonniert, bekommt sie einmal. Ein Kanal, der auf eine
  Organisation oder eine Gerätegruppe begrenzt ist, bekommt nur die Computer
  innerhalb seiner Grenze, und nichts, wenn keiner dazugehört. Welche Kanäle du
  auswählen kannst, steht unter
  [Kanäle als Empfänger](/docs/console/settings/notification-channels#channels-as-recipients).
  Erreicht das Konto, als das ein Workflow läuft, einen gespeicherten Kanal
  nicht oder passt dessen Grenze nicht zum Schritt, lässt der Lauf ihn aus und
  sagt das.

Die Nachricht nennt den Workflow und die Computer, die den Schritt erreicht
haben, und verlinkt auf den Workflow-Editor. Ein Schritt, den kein Computer
erreicht, etwa hinter einem **Schwellenwert**, den keiner überschreitet,
sendet nichts. Eine **Verzögerung** vor dem Schritt verzögert die Aufgaben,
aber nicht die Nachricht. Webhooks, die **Workflow-Alarm** oder
**Workflow-Nachricht** abonnieren, bekommen dieselben Ereignisse; siehe
[Webhooks](/docs/console/settings/webhooks#events).

## Compliance {#compliance}

**Compliance** zeigt, wie jeder Computer deiner Organisationen in einem
Sicherheitsscan abschneidet: Firewall, Festplattenverschlüsselung,
Systemupdates, Virenschutz und Bildschirmsperre, soweit das System sie
beantworten kann. Die **Bewertung** ist der Anteil der bestandenen Prüfungen.
Eine Zusammenfassung über der Tabelle zählt die Computer, die die Regeln
erfüllen, die mit Warnungen und die kritischen.

Der Server scannt jeden Computer einer Organisation einmal am Tag. **Scannen**
in einer Zeile oder **Alle Geräte scannen** fordert einen neuen Scan an, der
auf den nächsten Heartbeat des Computers wartet. Das Menü der Zeile hat
**Prüfungen und Software** mit jeder Prüfung, dem, was der Computer gemeldet
hat, und seiner installierten Software, und **Automatisch beheben**. Das bittet
den Computer, zu reparieren, was er kann, etwa eine ausgeschaltete Firewall
oder fehlende Updates, und kann Dienste neu starten. Ein Klick auf die Zeile
öffnet den Seitenbereich des Geräts.
