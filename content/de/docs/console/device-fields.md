---
title: Gerätefelder
description: Eigene Angaben zu jedem Gerät pflegen, etwa Kunde, Vertragsende oder Inventarnummer, und sie in Geräteliste, Gruppen, Berichten und Warnungen nutzen.
order: 4.5
---

Gerätefelder sind Angaben zu einem Gerät, die kein Client meldet: der Kunde,
zu dem es gehört, wann sein Vertrag endet, wo es steht, seine Inventarnummer.
Ein Admin legt ein Feld einmal an, danach kann jedes Gerät einen Wert dafür
haben. Du siehst die Werte auf der Geräteseite, zeigst sie als Spalten in der
Geräteliste, filterst und sortierst danach und nutzt sie in Gruppen,
Flottenaufgaben, Berichten und Alarmregeln.

Die Felder legst du unter **Einstellungen**, **Gerätestandards**, **Gerätefelder** an. Die Suche in
der oberen Leiste findet die Seite auch, zum Beispiel über „custom fields“,
„contract“ oder „warranty“.

![Einstellungen, Gerätestandards, Gerätefelder: die Serverfelder Customer, Contract end, Location, Asset number, Warranty until, Managed backup und ein eingeschränktes Contract price, jedes mit Schaltflächen zum Verschieben, Ändern und Löschen](shot:device-fields)

## Wer sie nutzen kann {#who-can-use-them}

Zwei Berechtigungen bestimmen, was ein Konto mit Feldern darf:

| Berechtigung | Was sie erlaubt | Rollen, die sie von Anfang an haben |
|---|---|---|
| **Gerätefelder bearbeiten** | Werte setzen und leeren, für ein Gerät oder viele. Mit einer Rolle auf Serverebene oder **Servereinstellungen ändern** auch Felder anlegen, für den Server und für Organisationen. Als [Organisationsadmin](/docs/people/organizations#organization-admins) die Felder dieser Organisation anlegen. | Super-Admin, Administrator, Globaler Administrator, Remote-Operator |
| **Eingeschränkte Gerätefelder sehen** | Die als eingeschränkt markierten Felder und ihre Werte sehen | Super-Admin, Administrator, Globaler Administrator |

Wer ein Gerät sehen darf, sieht seine Werte der Felder, die er sehen darf.
Felder, die des Servers und die von Organisationen, legen Konten mit
**Gerätefelder bearbeiten** an, die dazu eine Rolle auf Serverebene haben
(Super-Admin, Administrator, Serveradministrator und Globaler Administrator)
oder **Servereinstellungen ändern**; mit den Standardberechtigungen fällt der
Serveradministrator damit heraus. Ein
[Organisationsadmin](/docs/people/organizations#organization-admins) braucht nur
**Gerätefelder bearbeiten**, um die Felder seiner Organisation anzulegen. Jeder andere Remote-Operator setzt Werte, legt aber keine Felder an.
Die Berechtigungen einer Rolle änderst du auf der Seite
[Berechtigungen](/docs/people/permissions).

## Serverfelder und Felder einer Organisation {#server-fields-and-organization-fields}

**Serverfelder** hat jedes Gerät des Servers. Unter **Felder für eine
Organisation** wählst du eine **Organisation** und klickst **Felder
hinzufügen**, um Felder anzulegen, die nur die Geräte dieser Organisation
haben. Nur die Mitglieder der Organisation und die Rollen auf Serverebene sehen
sie. Ein Serverfeld und ein Feld einer Organisation können nicht denselben
Schlüssel haben.

Die Felder einer Organisation stehen auch auf ihrer eigenen Seite:
**Verwalten**, **Personen**, **Organisationen**, die Organisation,
**Gerätefelder**. Dort legen ihre Admins sie an.

Ein Server kann 50 Serverfelder haben und jede Organisation 50 eigene Felder.
Der Abschnitt sagt, wie viele es sind, zum Beispiel „7 von höchstens 50
Feldern.“

## Ein Feld hinzufügen {#adding-a-field}

**Feld hinzufügen** öffnet das Formular des Felds:

- **Name**: was die Leute sehen, etwa Kunde oder Garantie bis. Bis zu 80
  Zeichen.
- **Schlüssel**: für die Kommandozeile, die API und CSV-Dateien. Ein
  Kleinbuchstabe, dann Kleinbuchstaben, Ziffern und Unterstriche, bis zu 40
  Zeichen. Er folgt dem Namen, bis du einen eintippst, und lässt sich nicht
  mehr ändern, sobald das Feld gespeichert ist.
- **Typ**: siehe die Tabelle unten.
- **Hilfetext**: steht beim Feld auf der Geräteseite. Bis zu 300 Zeichen.
- **Standardwert**: der Wert, den ein Gerät hat, bis jemand einen setzt. Leer
  lassen für keinen.
- **Pflichtfeld**: Der Wert eines Geräts lässt sich ändern, aber nicht leeren.
- **Eingeschränkt** und **Personenbezogene Daten**: siehe unten.

| Typ | Werte |
|---|---|
| **Text** | Eine Zeile, bis zu 200 Zeichen |
| **Langer Text** | Mehrere Zeilen, bis zu 2.000 Zeichen |
| **Zahl** | Eine Zahl, etwa 42 oder 3,5 |
| **Datum** | Ein Tag, im Kalender gewählt |
| **Ja/Nein** | Ja oder Nein |
| **Link** | Eine Adresse, die mit `http://` oder `https://` beginnt, bis zu 2.000 Zeichen. Sie öffnet sich in einem neuen Tab. |
| **Auswahl** | Ein Wert aus einer Liste, die du anlegst, oder mehrere |

Ein Feld vom Typ **Auswahl** hat **Werte der Liste**: bis zu 100, jeder bis zu
80 Zeichen lang und ohne Semikolon. **Wert hinzufügen** fügt einen hinzu; die
Schaltflächen neben einem Wert schieben ihn nach oben oder unten oder
entfernen ihn. Hake **Mehrere Werte** an, wenn ein Gerät mehr als einen Wert
der Liste haben kann. Benennst du einen Wert um, heißt er auf jedem Gerät, das
ihn hat, neu.

![Das Formular des Felds Customer: der Name, der Schlüssel customer, der sich nicht ändern lässt, der Typ Auswahl mit seinen drei Werten und Mehrere Werte](shot:device-fields-editor)

Die Pfeile neben jedem Feld in der Liste schieben es nach oben oder unten. In
dieser Reihenfolge stehen die Felder auf der Geräteseite.

## Eingeschränkte Felder {#restricted-fields}

Ein Feld mit **Eingeschränkt** ist für Angaben, die nicht alle lesen sollen,
etwa einen Vertragspreis. Nur Konten mit **Eingeschränkte Gerätefelder sehen**
sehen das Feld und seine Werte. Für alle anderen gibt es das Feld nicht: Es
fehlt auf der Geräteseite, in der Liste, in CSV-Dateien und in Berichten, und
ein Filter danach wird abgelehnt, als hätte kein Feld diesen Schlüssel. Ein
Konto, das Felder anlegen darf, aber eingeschränkte nicht sieht, sieht das
Feld dort, wo es Felder anlegt, trotzdem, damit es es verwalten kann, aber nie
seine Werte. Typ und Liste eines solchen Felds kann es nicht ändern und
**Eingeschränkt** nicht wegnehmen. Das Audit-Log sagt nur, dass sich ein Wert geändert hat, nie den
Wert. Webhooks und Syslog-Ziele bekommen eingeschränkte Werte nie.

## Personenbezogene Daten {#personal-data}

Hake **Personenbezogene Daten** an, wenn die Werte eine Person nennen oder
beschreiben, etwa den Nutzer eines Laptops. Der
[Export personenbezogener Daten](/docs/people/users-and-roles#export-or-erase-a-persons-data)
eines Kontos enthält dann die Werte, die es in solche Felder eingetragen hat.
Wird ein Konto restlos gelöscht, bleiben seine Werte auf den Geräten, ohne
seinen Namen.

## Ein Feld ändern und löschen {#changing-and-deleting-a-field}

Die Stift-Schaltfläche neben einem Feld öffnet sein Formular wieder. Alles
außer dem Schlüssel lässt sich ändern. Eine Änderung, zu der gespeicherte
Werte passen müssen, etwa ein neuer Typ, ein Wert statt **Mehrere Werte** oder
ein Wert, der aus einer Auswahlliste fällt, wird zuerst gegen den Wert jedes
Geräts geprüft. Passt einer nicht, ändert sich nichts, und das Formular sagt,
wie viele nicht passen, zum Beispiel „3 gespeicherte Werte passen nicht zu
dieser Änderung. Es wurde nichts geändert.“ Passende Werte werden umgewandelt,
etwa der Text 42 in die Zahl 42.

Die Papierkorb-Schaltfläche fragt erst nach und sagt, wie viele Geräte einen
Wert in dem Feld haben. **Feld löschen** löscht die Werte mit dem Feld; sie
lassen sich nicht wiederherstellen.

## Werte auf der Geräteseite {#values-on-the-device-page}

Der Geräte-Seitenbereich hat einen Tab **Felder**, wenn das Gerät ein Feld hat,
das du sehen kannst. **Werte ändern** setzt sie; siehe
[Gerätedetails](/docs/console/device-details#fields). Ein Gerät ohne eigenen
Wert zeigt den Standardwert des Felds, markiert mit **Standard**.

Um ein Feld auf vielen Geräten auf einmal zu setzen, wähle sie in der
Geräteliste aus und nimm **Feld setzen**; siehe
[Mehrere Geräte auswählen](/docs/console/devices#selecting-several-devices).
Eine Änderung umfasst bis zu 10.000 Geräte.

## Tags in Felder umwandeln {#turning-tags-into-fields}

Hast du Angaben bisher als Tags in der Form name:value gepflegt, etwa
`customer:Acme`, macht **Tags in Felder umwandeln** Felder daraus. Es
gruppiert die Tags nach Namen, egal in welcher Groß- und Kleinschreibung, und
schlägt für jede Gruppe einen Schlüssel und einen Namen vor. Hake die Namen an,
die du umwandeln willst, und klicke auf **Erstellen**, das nennt, wie viele
Felder es anlegt: Jeder Name wird ein Textfeld für den ganzen Server, und jedes
Gerät bekommt den Wert aus seinem Tag. Die Tags bleiben, wie sie sind; entferne
sie selbst, wenn du sie nicht mehr brauchst.

Ein Name lässt sich nicht umwandeln, solange ein Gerät zwei Werte davon hat
oder einen Wert, der länger ist, als ein Textfeld fasst. Die Vorschau listet
diese Geräte. Umwandeln braucht eine Rolle auf Serverebene mit
**Gerätefelder bearbeiten**.

## Als CSV importieren und exportieren {#import-and-export-as-csv}

In der Geräteliste hat das Menü am Ende der Werkzeugleiste (**Weitere
Aktionen**) den Eintrag **Feldwerte importieren oder exportieren**. Die Datei
hat eine Zeile pro Gerät: die Spalte `id` mit der Geräte-ID, dann eine Spalte
pro Feldschlüssel.

![Der Import nach der Prüfung einer Datei: 5 Zeilen, 9 Änderungen und 2 Zeilen mit Problemen, mit den alten und neuen Werten jeder Zeile](shot:device-fields-import)

**CSV exportieren** schreibt die Werte, die auf jedem Gerät gesetzt sind, das
du siehst, für die Felder, die du siehst, mit Komma oder Semikolon als
**Trennzeichen**. Ein Gerät, das den Standardwert eines Felds hat, bekommt eine
leere Zelle, so lässt sich eine exportierte Datei ohne Änderungen wieder
importieren. Die Datei heißt `device-fields-2026-12-02.csv`, nach dem Tag in
der Zeitzone des Servers, in UTF-8 mit Byte Order Mark und CRLF als
Zeilenende.

Zum Importieren wählst du eine **CSV-Datei**. Bis zu 2 MB und 10.000 Zeilen.
Die Konsole prüft die Datei zuerst und ändert nichts, bis du auf die
Import-Schaltfläche klickst, die die Zahl der Änderungen nennt, etwa **8
Änderungen importieren**. Die Prüfung listet jede Zeile mit dem, was sich
ändert, und ihren Problemen: ein Wert, der nicht zum Typ passt, ein
unbekanntes Gerät, ein Gerät in zwei Zeilen, das Feld einer Organisation auf
einem Gerät außerhalb davon, ein Pflichtfeld, das leer bleibt. Eine Spalte,
die kein Schlüssel eines Felds ist, das du sehen kannst, hält den Import an,
bis du sie aus der Datei nimmst.

- Eine leere Zelle lässt den Wert, wie er ist.
- Eine Zelle mit nur `-` leert den Wert.
- Mehrere Werte eines Auswahlfelds trennst du mit `;`.
- Komma, Semikolon und Tabulator gehen als Trennzeichen.

Zeilen mit Problemen halten den Import an, außer du hakst **Zeilen mit
Problemen weglassen** an. Haben sich Werte zwischen Prüfung und Import
geändert, lehnt die Konsole ab und bittet, die Datei neu zu prüfen. So setzt
sie nie etwas, das die Vorschau nicht gezeigt hat.

Ein Text, den eine Tabellenkalkulation als Formel lesen würde, weil er mit `=`,
`+`, `-` oder `@` beginnt, bekommt im Export ein einfaches Anführungszeichen
davor. Der Import nimmt es wieder weg.

## Werte für neue Computer {#values-for-new-computers}

Ein Gerätetoken kann Feldwerte vorgeben, sodass jeder Computer, der damit
beitritt, gleich mit Kunde oder Standort startet. Siehe
[Gerätefelder auf einem Token](/docs/console/enrollment#token-field-presets).

## Felder an anderen Stellen {#using-fields-elsewhere}

- Die [Geräteliste](/docs/console/devices#device-fields-in-the-list) zeigt
  Felder als Spalten, filtert und sortiert danach und findet ihre Werte in der
  Suche.
- Eine [Gruppe](/docs/console/devices#groups) kann die Geräte aufnehmen, deren
  Felder zu Bedingungen passen.
- [Geplante Aufgaben](/docs/console/fleet-tasks#tasks) können auf den Geräten
  laufen, deren Feld einen Wert hat.
- [Berichte](/docs/console/reports#device-fields-in-reports) nehmen Felder als
  Spalten auf und gruppieren Geräte nach einem Feld.
- Eine [Alarmregel](/docs/console/alerts-and-automation#date-fields) warnt,
  wenn ein Datumsfeld, etwa ein Vertragsende, näher rückt.
- [Inventar](/docs/console/inventory) und
  [Hilfeanfragen](/docs/console/help-requests) zeigen die ersten drei Felder
  unter jedem Gerät, und ein [Ticket](/docs/console/tickets) zeigt die Felder
  seines Geräts.
- [Webhooks](/docs/console/settings/webhooks) und Syslog-Ziele mit JSON
  bekommen die Werte des Geräts mit jedem Ereignis eines Geräts.

Backups enthalten die Felder und ihre Werte. Die Werte eines Geräts, das
endgültig gelöscht wird, gehen mit ihm.

## Grenzen {#limits}

| Was | Grenze |
|---|---|
| Felder des Servers | 50 |
| Felder jeder Organisation | 50 |
| Schlüssel | 40 Zeichen |
| Name und jeder Wert einer Auswahlliste | 80 Zeichen |
| Hilfetext | 300 Zeichen |
| Textwert | 200 Zeichen |
| Wert von langem Text und Link | 2.000 Zeichen |
| Werte einer Auswahlliste | 100 |
| Bedingungen eines Filters | 20 |
| Geräte in einer Massenänderung | 10.000 |
| CSV-Import | 2 MB und 10.000 Zeilen |

## Über die Kommandozeile {#from-the-command-line}

`neodesk device-fields` macht dasselbe über die
[Kommandozeile](/docs/command-line/neodesk):

```sh
neodesk device-fields list
neodesk device-fields add --key customer --type choice --label Customer
neodesk device-fields set 123456789 --values '{"customer":"Acme","warranty":"2027-03-31"}'
neodesk device-fields bulk --devices 111,222,333 --key customer --value Acme
neodesk device-fields values --filter warranty:max:2027-01-31 --filter customer:eq:Acme
neodesk device-fields export --output fields.csv
neodesk device-fields import --file fields.csv --dry-run
```

Die übrigen Befehle sind `show`, `change`, `delete`, `order`, `get`, `tags` und
`from-tags`. Ein Filter ist `key:operator:value` mit den Operatoren `eq`,
`contains`, `min` und `max`, oder `key:empty` und `key:notempty`.
`neodesk devices list --filter` filtert die Geräteliste genauso, und
`neodesk device-tokens create --field-presets` gibt Werte auf einem Token vor.
