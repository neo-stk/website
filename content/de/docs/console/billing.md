---
title: Abrechnung
description: Supportpakete mit enthaltener Zeit pro Monat, die Gerätegruppen, denen sie zugewiesen sind, abgerechnete Remote-Sitzungen und die Arbeitsberichte danach.
order: 8.4
---

**Abrechnung** rechnet Remote-Sitzungen auf Supportpakete an. Ein Paket legt
fest, wie viel Supportzeit ein Kunde pro Monat bekommt, in welchen Schritten
Sitzungen abgerechnet werden und was eine Stunde über der enthaltenen Zeit
kostet. Du weist das Paket einer Gerätegruppe zu, und jede Remote-Sitzung auf
einem Gerät dieser Gruppe zählt darauf. Nach einer Sitzung kann der Operator
einen Arbeitsbericht schreiben.

Öffne **Verwalten**, **Abrechnung**. Die Seite hat drei Tabs: **Pakete**, **Sitzungen** und
**Berichte**. Die Konsole kennzeichnet die Abrechnung als frühe Funktion, die
sich noch ändern kann.

![Der Tab Pakete der Abrechnung mit drei Supportpaketen, ihrem Verbrauch in diesem Monat und den Paketzuweisungen darunter](shot:billing-packages)

## Wer sie nutzen darf {#who-can-use-it}

| Berechtigung | Was sie erlaubt | Rollen, die sie standardmäßig haben |
|---|---|---|
| **Abrechnung ansehen** | **Abrechnung** öffnen und Pakete, Zuweisungen und Sitzungen lesen | Super-Admin, Globaler Administrator |
| **Abrechnungspakete und Verträge verwalten** | Pakete anlegen, ändern und löschen, sie zuweisen, Zuweisungen aussetzen, die Abrechnungseinstellungen ändern | Super-Admin, Globaler Administrator |
| **Arbeitsberichte schreiben** | Den Arbeitsbericht einer Sitzung schreiben, die das Konto geöffnet hat | Super-Admin, Globaler Administrator, Remote-Operator |
| **Abrechnungsdaten exportieren** | Sitzungen und Arbeitsberichte als CSV oder PDF herunterladen | Super-Admin, Globaler Administrator |

Für den Arbeitsbericht der Sitzung eines anderen Kontos braucht es zusätzlich
**Benutzer bearbeiten**. Die Berechtigungen einer Rolle änderst du auf der Seite
[Berechtigungen](/docs/people/permissions).

## Wie Sitzungen gezählt werden {#how-sessions-are-counted}

- **Welches Paket gilt.** Wenn sich jemand mit einem Gerät verbindet, sucht der
  Server eine gültige Zuweisung: eine für das Gerät selbst, dann eine für eine
  Gerätegruppe, in der das Gerät ist, dann eine für die Organisation des
  Geräts. Die Konsole weist Pakete Gerätegruppen zu; Zuweisungen an ein
  einzelnes Gerät oder eine Organisation stammen aus älteren Daten oder der
  API. Einem Ordner lässt sich kein Paket zuweisen.
- **Wann eine Sitzung zählt.** Der Server beginnt zu zählen, sobald das Relay
  beide Seiten verbunden hat, und hört auf, wenn die Relay-Verbindung endet.
  Sitzungen im Browser laufen immer über das Relay. NeoDesk Desktop oder ein RustDesk-Client, der sich
  direkt mit dem anderen Computer verbindet, ohne Relay, wird nicht gezählt.
- **Abgerechnete Zeit.** Die Regeln unter **Abrechnungseinstellungen**,
  **Abgerechnete Zeit** machen aus der Zeit einer Sitzung abgerechnete
  Minuten: Leerlaufphasen lassen sich herausrechnen, kurze Sitzungen können
  frei sein, und eine Sitzung kann eine Mindestabrechnung und eine Obergrenze
  haben. Ein Paket kann für jede Regel einen eigenen Wert festlegen. Danach
  wird jede Sitzung auf den Schritt des Pakets aufgerundet, zum Beispiel auf
  volle 15 Minuten.
- **Enthaltene Zeit und Mehrzeit.** Eine Sitzung verbraucht zuerst die in diesem
  Monat noch enthaltene Zeit. Was darüber hinausgeht, ist Mehrzeit und wird mit
  dem Preis pro zusätzlicher Stunde abgerechnet. Eine Zuweisung kann einen
  eigenen Preis für die Mehrzeit und einen Stundensatz für die enthaltene Zeit
  haben; die Beträge der Sitzung werden damit gerechnet, in der Währung des
  Pakets. Der Betrag einer Sitzung sind ihre abgerechneten Minuten mal der
  Preis pro Stunde, geteilt durch 60, einmal auf die kleinste Einheit der
  Währung gerundet; die Summe eines Monats addiert diese gerundeten Beträge.
  Beträge in verschiedenen Währungen werden nie zusammengezählt.
- **Gleichzeitige Sitzungen.** Jede enthaltene Minute zählt einmal. Helfen zwei
  Techniker einem Kunden gleichzeitig je 60 Minuten, sind das 120 Minuten: Sind
  noch 60 Minuten enthalten, sind die anderen 60 Mehrzeit. Was eine Sitzung von
  der enthaltenen Zeit verbraucht, wird an ihrem Ende ausgerechnet.
- **Der Monat.** Um Mitternacht am 1. in der Zeitzone des Servers
  beginnt die enthaltene Zeit jeder Zuweisung wieder mit dem Wert des Pakets.
  Eine Sitzung über Mitternacht wird einmal im Ganzen gerundet, und an ihrem
  Ende werden ihre Minuten auf beide Monate aufgeteilt. Die Zeitzone
  liegt unter **Einstellungen**, **Server**, **Zeit**; siehe
  [Zeiteinstellungen](/docs/console/settings/time).
- **Wenn der Server stoppt.** Eine Sitzung, die dann läuft, wird bis zu diesem
  Moment abgerechnet, sobald wieder ein Server da ist.
- **Nach der Sitzung.** Eine beendete Sitzung ist **Abgeschlossen**, oder
  **Bericht fehlt**, wenn unter **Abrechnungseinstellungen** **Arbeitsbericht
  erforderlich** eingeschaltet ist. Das Speichern ihres Arbeitsberichts
  schließt sie ab.

Der Server lehnt eine Sitzung zu einem Gerät ab, dessen Zuweisung **Pausiert**
ist. Er lehnt auch Sitzungen zu Geräten mit Paket ab, solange die Serveruhr
nicht synchronisiert ist und **Synchronisierte Uhr für abrechenbare Sitzungen
erforderlich** eingeschaltet ist (siehe
[Zeiteinstellungen](/docs/console/settings/time#clock-synchronisation)). Die
Seite Abrechnung zeigt dann "Die Serveruhr ist nicht synchronisiert.
Abrechenbare Sitzungen können blockiert werden, bis sie es ist."

## Pakete {#packages}

**Support-Pakete** listet jedes Paket mit **Firma** (den Organisationen, denen
es zugewiesen ist), **Geräte**, **Enthaltene Zeit**, **Verbraucht in diesem
Monat** und **Preis pro zusätzlicher Stunde**. **Monatsvorschau**, oder ein
Klick auf die Zeile, zeigt den Verbrauch des Pakets in einem Monat: verbrauchte
und verbleibende Zeit, Mehrverbrauch und die Summe des Monats, eine Zeile je
Währung, wenn seine Zuweisungen in mehr als einer abrechnen, in der Zeitzone
des Servers. **Älterer Monat** und **Neuerer Monat** blättern durch die
Monate, die der Server aufbewahrt hat.

### Ein Paket anlegen {#create-a-package}

Klicke oben auf der Seite auf **Neues Paket**.

![Das Fenster für ein neues Supportpaket mit Name, Beschreibung, enthaltener Zeit pro Monat, Rundung und Preis pro zusätzlicher Stunde](shot:billing-package-sheet)

| Feld | Was es bewirkt |
|---|---|
| **Name** | Steht in der Paketliste und beim Zuweisen. |
| **Beschreibung** | Optional, steht unter dem Namen in der Liste. |
| **Enthaltene Zeit pro Monat** und **Einheit** | Die Zeit, die das Paket jeden Monat abdeckt, in **Stunden** oder **Minuten**. 0 heißt, jede Sitzung wird als Mehrzeit abgerechnet. Anfangs 10 Stunden. |
| **Abrechnung in Schritten von (Minuten)** | Jede Sitzung wird auf so viele Minuten aufgerundet: 1, 5, 10, 15, 20, 30 oder **Eigener Wert**. Anfangs **Rundung neuer Pakete** aus den **Abrechnungseinstellungen**, 1 Minute, solange du das nicht geändert hast. |
| **Preis pro zusätzlicher Stunde** und **Währung** | Der Preis jeder Stunde über der enthaltenen Zeit, in deinem Zahlenformat, und die Währung aus der Liste nach ISO 4217. Die Währung ist anfangs **Währung neuer Pakete**, EUR, solange du das nicht geändert hast. Zuweisungen und Sitzungen eines Pakets werden in seiner Währung abgerechnet, deshalb lässt sie sich nicht ändern, solange das Paket zugewiesen ist. |
| **Abrechnungsregeln** | Jede Regel von **Abgerechnete Zeit** folgt den **Abrechnungseinstellungen** als **Serverregel** oder nimmt für dieses Paket einen **Eigenen Wert**. |

**Paket erstellen** speichert es. Das Zeilenmenü eines Pakets hat
**Bearbeiten** und **Paket löschen**. Ein Paket, das noch zugewiesen ist, lässt
sich nicht löschen; entferne zuerst seine Zuweisungen.

### Ein Paket zuweisen {#assign-a-package}

**Paketzuweisungen** listet, wer welches Paket bekommt, mit der in diesem Monat
verbleibenden Zeit (**Verbleibend**), dem **Status** und der **Gültigkeit**. Klicke auf
**Paket zuweisen**, wähle die Gerätegruppe und das Paket und klicke auf
**Zuweisen**. Diese Felder sind optional, und leere Felder nehmen die Werte des
Pakets:

- **Verbleibende Minuten**: die Zeit, die von der enthaltenen Zeit dieses
  Monats übrig ist.
- **Stundensatz**: der Preis pro Stunde innerhalb der enthaltenen Zeit.
- **Eigener Preis pro zusätzlicher Stunde**: ersetzt den Preis des Pakets nur
  für diese Gruppe.
- **Gültig ab** und **Gültig bis**: ohne Daten gilt die Zuweisung ab jetzt und
  ohne Enddatum.

Ein Paket kannst du einer Gruppe auch in [der Geräteliste](/docs/console/devices)
geben: Wähle im Menü der Gruppe **Abrechnung**, um ein vorhandenes Paket
zuzuweisen oder in einem Schritt ein neues anzulegen und zuzuweisen.

Das Zeilenmenü einer Zuweisung hat **Bearbeiten**, **Aussetzen** oder
**Aktivieren** und **Zuweisung entfernen**. Beim Bearbeiten bleiben Gruppe und
Paket, und du änderst die übrige Zeit, die Preise und die Daten. Eine
ausgesetzte Zuweisung sperrt Remote-Sitzungen zu den Geräten der Gruppe, bis du
sie wieder aktivierst. Nachdem du eine Zuweisung entfernt hast, zählen
Sitzungen auf diesen Geräten nicht mehr auf das Paket.

### Abrechnungseinstellungen {#billing-settings}

**Abrechnungseinstellungen** am Ende des Tabs Pakete öffnet sich mit einem
Klick. Dort liegen die Regeln für die abgerechnete Zeit, die
E-Mail-Benachrichtigungen für [Hilfeanfragen](/docs/console/help-requests) und
ein Link zu den Zeiteinstellungen des Servers.

**Abgerechnete Zeit** legt fest, wie aus der Zeit einer Sitzung abgerechnete
Minuten werden. Eine Änderung gilt für Sitzungen, die nach dem Speichern enden.

| Einstellung | Was sie bewirkt |
|---|---|
| **Leerlaufzeit herausrechnen** | Phasen ohne Maus-, Tastatur- oder Zwischenablage-Eingaben auf dem gesteuerten Computer werden nicht abgerechnet. Der Computer meldet sie, er braucht also NeoDesk Desktop 1.6.0-rc.2 oder NeoDesk Companion 0.0.14; Computer mit älteren Apps werden voll abgerechnet. |
| **Leerlauf nach** | Eine Phase ohne Eingabe gilt als Leerlauf, sobald sie so viele Minuten dauert, 1 bis 120. |
| **Leerlaufphase** | **Die ganze Phase herausrechnen**, oder ihre ersten Minuten bis **Leerlauf nach** abrechnen und den Rest herausrechnen. |
| **Kurze Sitzungen frei** | Sitzungen unter so vielen Sekunden werden nicht abgerechnet, etwa ein falsches Gerät oder ein kurzer Blick. 0 schaltet die Regel aus. |
| **Mindestabrechnung** | Jede abgerechnete Sitzung zählt mindestens so viele Minuten. 0 schaltet die Regel aus. |
| **Obergrenze pro Sitzung** | Eine Sitzung wird nie mit mehr als so vielen Minuten abgerechnet, falls sie versehentlich offen bleibt. 0 schaltet die Regel aus. |
| **Arbeitsbericht erforderlich** | Eine beendete Sitzung wartet auf ihren Arbeitsbericht, bevor sie als abgeschlossen gilt. |
| **Rundung neuer Pakete** | Der Rundungsschritt, mit dem ein neues Paket startet, standardmäßig 1 Minute. Jedes Paket behält seinen eigenen. |
| **Währung neuer Pakete** | Die Währung, mit der ein neues Paket startet, standardmäßig EUR. |

Bis zum ersten Speichern hier nehmen **Arbeitsbericht erforderlich** und
**Rundung neuer Pakete** ihre Werte aus `BILLING_REQUIRE_WORK_REPORT` und
`BILLING_ROUNDING_MINUTES` in der Konfiguration des Servers. Bei einer Installation
mit dem Linux- oder Windows-Installer sind Arbeitsberichte zunächst Pflicht.

**E-Mail-Benachrichtigungen** gelten für Hilfeanfragen:

| Einstellung | Was sie bewirkt |
|---|---|
| **E-Mail bei neuen Hilfeanfragen senden** | Eine Mail geht raus, wenn ein Gerät um Hilfe bittet. |
| **Zugewiesene Operatoren des Geräteordners oder der Gruppe benachrichtigen** | Die Mail geht an die Operatoren, die den Ordner oder die Gruppe des Geräts haben. |
| **Warn-E-Mail verwenden, wenn keine Operator-Adresse verfügbar ist** | Bekommt kein Operator die Mail, geht sie an die **Warn-E-Mail** unter **Einstellungen**, **Integrationen und E-Mail**, **E-Mail**. |
| **Ordnernamen in den E-Mail-Betreff aufnehmen** | Der Betreff nennt den Ordner des Geräts, damit sich Mails danach sortieren lassen. |

Alle vier sind anfangs eingeschaltet. Keine Mail geht raus, bevor ein
Mailserver eingerichtet ist; siehe [E-Mail-Einstellungen](/docs/console/settings/email).

## Sitzungen {#sessions}

**Sitzungen** listet jede abgerechnete Sitzung, die neuesten zuerst, und lädt
alle 30 Sekunden neu, solange der Tab auf dem Bildschirm ist.

![Der Tab Sitzungen mit zehn abgerechneten Sitzungen, ihrer abgerechneten Zeit, dem Status und dem Arbeitsbericht](shot:billing-sessions)

Filtere nach **Organisation**, **Status** (**Aktiv**, **Bericht fehlt**,
**Abgeschlossen**) und **Gerät**, der ID des Geräts. Die Spalten sind **Gerät**,
**Operator**, **Beginn**, **Ende**, **Abgerechnete Zeit**, **Status** und
**Bericht**. Eine laufende Sitzung zeigt "Läuft noch" und "Wird am Ende
berechnet". **Details** öffnet die Sitzung: gemessene und abgerechnete Zeit,
wie viel aus der enthaltenen Zeit kam und wie viel Mehrzeit ist, die Beträge
und ihren Arbeitsbericht.

**Exportieren**, für Konten mit **Abrechnungsdaten exportieren**, lädt
**Sitzungen (CSV)** mit den aktuellen Filtern herunter, und **Arbeitsberichte
(CSV)** oder **Arbeitsberichte (PDF)** für die gewählte Organisation.

- Ein Export enthält die neuesten 5000 Zeilen und sagt am Ende, wenn es ältere
  gibt. Filtere, um diese zu bekommen.
- Die CSV-Dateien sind UTF-8 mit Byte Order Mark, durch Kommas getrennt, mit
  CRLF als Zeilenende, damit Tabellenprogramme sie so öffnen. Zeiten stehen in
  RFC 3339 in UTC mit Millisekunden, etwa `2026-12-02T13:03:00.120Z`, und
  Beträge als Dezimaltext in der Haupteinheit der Währung, etwa `12.50`, neben
  einer Spalte mit der Währung.
- Die Dateien heißen nach dem Tag des Exports:
  `billing-sessions-2026-12-02.csv`, `billing-reports-2026-12-02.csv` und
  `billing-reports-2026-12-02.pdf`, das Datum in der Zeitzone des Servers.
- Das PDF nennt Gerät und Organisation, ist in deiner Sprache der Konsole
  geschrieben, mit Daten und Beträgen in deinen Formaten (siehe
  [Formate, Uhr und Zeitzone](/docs/people/your-account#formats-clock-and-time-zone)),
  und kommt im US-Letter-Format für Formate der Vereinigten Staaten oder
  Kanadas, sonst in A4.

## Berichte {#reports}

Der Tab **Berichte** zeigt, was noch zu tun ist:

- **Warten auf einen Bericht** listet die beendeten Sitzungen ohne
  Arbeitsbericht, in allen Organisationen. Ein Klick öffnet das Berichtsformular,
  oder die Details der Sitzung für Konten ohne **Arbeitsberichte schreiben**.
- **Enthaltene Zeit in diesem Monat** zeigt für jede Zuweisung, wie viel der
  enthaltenen Zeit Sitzungen verbraucht haben, und kennzeichnet ausgesetzte.

![Der Tab Berichte der Abrechnung mit zwei Sitzungen, die auf einen Bericht warten, und der enthaltenen Zeit, die jede Zuweisung in diesem Monat verbraucht hat](shot:billing-reports)

## Einen Arbeitsbericht schreiben {#write-a-work-report}

Klicke in der Zeile einer Sitzung auf **Bericht schreiben**. Das Formular fragt
nach:

- **Kategorie**: **Software**, **Hardware**, **Netzwerk**, **Konto und
  Zugang**, **Sonstiges** oder **Keine Kategorie**.
- **Ticket-Referenz**: optional.
- **Durchgeführte Arbeit**: was du getan hast. Das Feld ist Pflicht.

**Bericht speichern** legt den Bericht ab und schließt die Sitzung ab. Eine
Sitzung hat einen Arbeitsbericht; danach lässt er sich nicht mehr ändern.

In [NeoDesk Viewer](/docs/console/remote-in-browser), der im Browser läuft, bekommen Konten mit
**Arbeitsberichte schreiben** das Formular in der Sitzungsleiste, wenn eine
abgerechnete Sitzung endet; **Vorerst überspringen** schiebt es auf. Mit
**Arbeitsbericht** im Menü des Viewers während der Sitzung öffnet sich das
Formular, wenn die Sitzung endet.

## Über die Kommandozeile {#from-the-command-line}

`neodesk billing` deckt dasselbe ab: Pakete, Zuweisungen (Verträge), Sitzungen,
Arbeitsberichte, die Exporte und die Uhr. Beträge in seinen Antworten und in
der API sind ganze Zahlen der kleinsten Einheit der Währung, etwa Cent, in
Feldern, die auf `_minor` enden, mit dem ISO-4217-Code in `currency` daneben: `overage_rate_minor`, `hourly_rate_minor`, `amount_included_minor` und `amount_overage_minor`. Siehe
[neodesk billing](/docs/command-line/reference/billing).
