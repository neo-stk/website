---
title: Sitzungsaufzeichnungen
description: Aufzeichnungen von Fernsitzungen auf dem Server aufbewahren, festlegen, wer aufgezeichnet wird, und Aufzeichnungen finden, abspielen, löschen und sperren.
order: 8.2
---

Der Server bewahrt Aufzeichnungen von Fernsitzungen auf: was der
Browser-Viewer aufzeichnet, was die NeoDesk-App auf einem Computer
aufzeichnet, und Terminalsitzungen als Text. **Aufzeichnungen** unter
**Sitzungen** listet sie für Konten mit
**Aufzeichnungen ansehen**. Die Regeln und der Speicher stehen unter
[Einstellungen, Aufzeichnungen](/docs/console/settings/recordings).

## Was aufgezeichnet wird

| Sitzung | Aufgezeichnet als | Woher sie kommt |
|---|---|---|
| Browser-Viewer auf einem NeoDesk-Computer | WebM-Video | Der Viewer zeichnet sein Bild auf und lädt alle 3 Sekunden ein Stück hoch |
| Browser-Viewer auf einem RDP- oder VNC-Ziel, einem MeshAgent | WebM-Video | Genauso |
| Bildschirm oder Video eines CDAP-Geräts, auf seiner Seite in der Konsole geöffnet | WebM-Video | Die Seite zeichnet das Bild auf |
| NeoDesk-App auf dem Computer | WebM- oder MP4-Video | Die App zeichnet die Sitzung auf und lädt sie hoch, während sie läuft |
| Terminal von NeoDesk Headless, eines CDAP-Geräts oder eines MeshAgents, im Browser geöffnet | Text mit Zeitangaben (asciicast) | Das Terminal der Konsole |

Nie aufgezeichnet werden, egal was die Regel sagt: Terminals, die aus der
NeoDesk-App geöffnet werden, Dateiübertragungen sowie die Befehle und Skripte
von Aufgaben.

Das Hochladen läuft, während die Sitzung läuft. Ein geschlossener
Browser-Tab oder ein Computer, der verschwindet, verliert also nur die
letzten Sekunden: Der Server beendet eine Aufzeichnung, die 2 Minuten lang
kein Stück bekommt (30 Minuten bei der NeoDesk-App), und markiert sie als
**Abgebrochen**.

## Wer aufgezeichnet wird {#who-is-recorded}

Jedes Gerät hat eine Regel: **Aus**, **Auf Wunsch** oder **Immer**.

- **Aus**: Keine Sitzung wird aufgezeichnet.
- **Auf Wunsch**: Wer sich verbindet, darf mit **Sitzung aufzeichnen**
  im Einstellungen-Menü des Viewers aufzeichnen. Das ist die Vorgabe.
- **Immer**: Jede Sitzung aus der Tabelle oben wird von Anfang bis Ende aufgezeichnet, und der
  Viewer hat keinen Stopp-Knopf, nur **Aufgezeichnet**. Eine Sitzung
  startet nicht, wenn ihre Aufzeichnung nicht starten kann, etwa weil der
  Speicher voll ist oder nicht beschrieben werden kann: Der Viewer sagt
  „<Computer> wird aufgezeichnet, und die Aufzeichnung konnte nicht
  starten.“ Nimmt der Server die Aufzeichnung während einer Sitzung nicht
  mehr an, endet die Sitzung.

Bevor eine Sitzung im Browser öffnet, fragt die Konsole nach der Regel. Kann
der Server sie nicht lesen, etwa weil die Datenbank einen Moment nicht
antwortet, fragt der Viewer etwa 10 Sekunden lang nach. Danach sagt er „Die
Sitzung zu <Computer> wurde nicht gestartet.“ und bietet **Erneut versuchen**
an. Das gilt auch für Terminals und für Gastlinks.

Ein Gerät folgt seiner eigenen Regel, sonst der strengsten Regel seiner
Gerätegruppen, sonst der seiner Organisation, sonst der des ganzen Servers.
Zwei Schalter gewinnen über jede Regel: **Sitzungsaufzeichnung erlauben**
aus in der [Richtlinie](/docs/console/policies) der Organisation, und
**Aufzeichnung der Sitzung erlauben** aus in der NeoDesk-App auf dem
Computer. Dann wird nichts aufgezeichnet, und die Sitzung öffnet trotzdem.
Hat der Schalter am Computer eine Sitzung unter „Immer“ von der
Aufzeichnung ausgenommen, zeigt die Liste sie als **Nicht aufgezeichnet:
Der Computer erlaubt keine Aufzeichnung**, der Sitzungsverlauf im Tab
**Metriken** des Geräts sagt dasselbe, und das Audit-Log hat einen Eintrag
dazu.

„Immer“ für Sitzungen aus der NeoDesk-Desktop-App braucht die NeoDesk-App
aus diesem Release auf dem gesteuerten Computer: Die App liest die Regel,
zeichnet die Sitzung selbst auf und lehnt eine Sitzung ab, die sie nicht
aufzeichnen kann. Eine ältere App kennt die Regel nicht, ihre Sitzungen
werden also nicht aufgezeichnet. Der Browser-Viewer setzt die Regel für
jeden Computer durch.

![Einstellungen, Gerätestandards, Aufzeichnung: Regeln für den ganzen Server, eine Organisation und ein Gerät, und das Formular, das eine Regel hinzufügt oder ändert](shot:settings-recordings)

## Gastlinks {#guest-links}

Sitzungen über einen [Gastzugriff-Link](/docs/console/device-details#guest-access-links)
werden auch aufgezeichnet:

- Ein Gerät unter **Immer** zeichnet jede Gastsitzung auf. Kann die
  Aufzeichnung nicht starten, startet auch die Gastsitzung nicht.
- Ein Gerät unter **Auf Wunsch** zeichnet eine Gastsitzung nur auf, wenn
  der Link mit **Die Sitzungen dieses Links aufzeichnen** erstellt wurde.
  Ohne das werden Gastsitzungen zu diesem Gerät nicht aufgezeichnet.
- Bevor eine aufgezeichnete Gastsitzung startet, liest der Gast „Diese
  Sitzung wird aufgezeichnet“ und wählt **Weiter** oder bricht ab.

Die Aufzeichnung steht beim Konto, das den Link erstellt hat, und nennt den
Link. Der Gast braucht kein Konto in der Konsole: Der Server gibt dem
Viewer des Gasts einen Upload-Schlüssel, der nur in diese eine Aufzeichnung
schreibt, solange sie läuft. Damit lässt sich keine Aufzeichnung lesen und
in keine andere schreiben.

## Die Person am Computer

Wird eine Sitzung aufgezeichnet, zeigt die NeoDesk-App auf dem Computer das
in ihrem Verbindungsfenster, ab dem Moment, in dem die Aufzeichnung
startet. RDP- und VNC-Ziele und MeshAgents haben kein solches Fenster.

## Eine Aufzeichnung finden

Die Liste zeigt die neuesten zuerst, 50 pro Seite: das Gerät, die Person,
die sich verbunden hat, den Start, die Länge, die Art der Sitzung, die
Größe und den Status, und in der Spalte **Sperre** **Gesperrt** für eine
Aufzeichnung mit [Sperre](#legal-hold). **Gerät** sucht in ID und
Name des Geräts, **Person** im Namen des Kontos, **Von** und **Bis** im
Startdatum, und **Sperre** filtert nach **Alle**, **Gesperrt** oder
**Nicht gesperrt**. Konten, die nicht alle Geräte sehen, sehen nur die
Aufzeichnungen der Geräte, die sie sehen.

Zwei weitere Wege:

- Der Tab **Metriken** im Gerätebereich: Eine aufgezeichnete Sitzung unter
  **Verbindungssitzungen** hat **Aufzeichnung ansehen** unter ihrer Länge.
- Das Audit-Log: Einträge zu einer Aufzeichnung haben **Aufzeichnung
  ansehen**.

## Eine Aufzeichnung abspielen

Ein Klick auf eine Zeile öffnet die Aufzeichnung neben der Liste. Ein Video
spielt im Browser; zieh den Balken, um an jede Stelle zu springen. Eine
Terminalsitzung läuft in einem Terminal mit **Abspielen**, einem Regler und
der Geschwindigkeit (1× bis 8×) noch einmal ab; ein Sprung zeichnet das
Terminal genau so neu, wie es in diesem Moment war.

**Herunterladen** (braucht **Aufzeichnungen herunterladen**) speichert die
Datei: `neodesk-<gerät>-<zeit>.webm`, `.mp4` oder `.cast`. Eine
`.cast`-Datei spielt mit asciinema. **Löschen** (braucht **Aufzeichnungen
löschen**) entfernt die Aufzeichnung und ihre Datei endgültig vom Server.
Eine gesperrte Aufzeichnung hat kein **Löschen**.

## Sperre (Legal Hold) {#legal-hold}

Eine Sperre behält eine Aufzeichnung, zum Beispiel für ein Gerichtsverfahren
oder eine Beschwerde: Eine gesperrte Aufzeichnung bleibt über ihre
Aufbewahrung hinaus erhalten, und niemand kann sie löschen, bis die Sperre
aufgehoben wird.

- **Sperren** im Bereich der Aufzeichnung (braucht **Aufzeichnungen sperren
  (Legal Hold)**) fragt nach der Begründung, höchstens 500 Zeichen. Der
  Bereich zeigt dann **Gesperrt** mit wann, von wem und warum, und die
  Spalte **Sperre** der Liste zeigt **Gesperrt** mit demselben beim
  Darüberfahren. Alle mit **Aufzeichnungen ansehen** sehen die Sperre.
- **Begründung ändern** gibt einer gesperrten Aufzeichnung eine neue
  Begründung.
- **Sperre aufheben** beendet die Sperre. Für die Aufzeichnung gilt wieder
  ihre Aufbewahrung; ist die abgelaufen, wird sie bei der nächsten Prüfung
  gelöscht, innerhalb einer Minute.

Solange die Sperre gilt, können weder die Konsole noch die API
(`DELETE /api/recordings/<id>` antwortet 409 mit dem Code `recording_held`),
die Kommandozeile oder die NeoDesk-App die Aufzeichnung löschen, und das
Wiederherstellen einer vollständigen Sicherung lässt sie und ihre Sperre,
wie sie sind.

## Aufbewahrung

Aufzeichnungen werden nach der Aufbewahrungszeit ihrer Organisation
gelöscht, standardmäßig 90 Tage; 0 bewahrt sie auf, bis jemand sie löscht.
Ein Gerät ohne Organisation folgt der Aufbewahrung des Servers. Der Server
prüft jede Minute. Gesperrte Aufzeichnungen bleiben und halten das Löschen
der anderen nicht auf.

## Berechtigungen

| Berechtigung | Was sie erlaubt | Rollen, die sie standardmäßig haben |
|---|---|---|
| **Aufzeichnungen ansehen** (`recording.view`) | Die Seite Aufzeichnungen und das Abspielen | Super-Admin, Globaler Administrator |
| **Aufzeichnungen herunterladen** (`recording.download`) | Herunterladen (braucht Aufzeichnungen ansehen) | Super-Admin, Globaler Administrator |
| **Aufzeichnungen löschen** (`recording.delete`) | Löschen (braucht Aufzeichnungen ansehen) | Super-Admin, Globaler Administrator |
| **Aufzeichnungsregeln festlegen** (`recording.manage`) | Die Regeln unter Einstellungen, Aufzeichnungen | Super-Admin, Globaler Administrator |
| **Aufzeichnungen sperren (Legal Hold)** (`recording.hold`) | Sperren, Begründung ändern und Sperre aufheben (braucht Aufzeichnungen ansehen) | Super-Admin |

**Aufzeichnungen sperren (Legal Hold)** haben standardmäßig nur Super-Admin
und Administrator. Ein Super-Admin kann sie unter **Verwalten**,
**Personen**, **Rollen** einer anderen Rolle oder einer
[eigenen Rolle](/docs/people/permissions#custom-roles) geben. Solange
Globaler Administrator sie nicht hat, kann ein Globaler Administrator keine
Rolle vergeben, die sie hat (siehe
[wer welche Rolle vergeben darf](/docs/people/users-and-roles#who-can-give-which-role)).

Die Speichereinstellungen brauchen **Servereinstellungen ändern**.

## Audit-Einträge

| Eintrag | Wann |
|---|---|
| Aufzeichnung gestartet (`recording_started`) | Eine Aufzeichnung startet, aus dem Viewer oder der NeoDesk-App |
| Aufzeichnung angesehen (`recording_watched`) | Jemand spielt eine Aufzeichnung ab; Springen innerhalb einer halben Stunde schreibt keinen zweiten Eintrag |
| Aufzeichnung heruntergeladen (`recording_downloaded`) | Jemand lädt eine Aufzeichnung herunter |
| Aufzeichnung gelöscht (`recording_deleted`) | Jemand löscht eine Aufzeichnung |
| Aufzeichnungsregel gespeichert (`recording_rule_saved`), Aufzeichnungsregel entfernt (`recording_rule_deleted`) | Eine Regel ändert sich |
| Speicher für Aufzeichnungen geändert (`recording_storage_saved`) | Die Speichereinstellungen ändern sich; der Eintrag nennt die Einstellungen, nie das S3-Geheimnis |
| Sitzung nicht gestartet: Aufzeichnung nicht möglich (`recording_unavailable`) | Eine Sitzung, die aufgezeichnet werden muss, wird abgelehnt |
| Aufzeichnung abgebrochen (`recording_interrupted`) | Der Server beendet eine Aufzeichnung, die keine Stücke mehr bekam |
| Sitzung nicht aufgezeichnet: Der Computer erlaubt keine Aufzeichnung (`recording_refused_by_device`) | Eine Sitzung, die die Regel aufzeichnet, lief ohne Aufzeichnung, weil **Aufzeichnung der Sitzung erlauben** am Computer aus ist |
| Aufzeichnung nach Ablauf der Aufbewahrung gelöscht (`recording_expired`) | Die Aufbewahrung entfernt eine Aufzeichnung |
| Aufzeichnung gesperrt (Legal Hold) (`recording_hold_set`) | Jemand sperrt eine Aufzeichnung; der Eintrag nennt die Aufzeichnung, das Gerät und die Begründung |
| Begründung der Sperre geändert (`recording_hold_changed`) | Jemand gibt einer gesperrten Aufzeichnung eine neue Begründung |
| Sperre aufgehoben (`recording_hold_lifted`) | Jemand hebt eine Sperre auf; der Eintrag nennt die Begründung, die die Sperre hatte |

## Kommandozeile

`neodesk recordings` listet, zeigt, lädt herunter und löscht Aufzeichnungen,
sperrt sie und hebt die Sperre auf (`recordings hold <id> --reason ...`,
`recordings release <id>`, `recordings list --held true`) und setzt die
Regeln und den Speicher; siehe die
[Befehlsreferenz](/docs/command-line/reference/recordings).
