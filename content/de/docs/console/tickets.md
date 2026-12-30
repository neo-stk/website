---
title: Tickets
description: Probleme bis zur Lösung verfolgen, mit Status, Priorität, Fälligkeit, Kommentaren und Dateien, auch Tickets vom Computer oder per Mail.
order: 7.7
---

Ein Ticket verfolgt ein Problem, bis es gelöst ist: Titel und Beschreibung,
ein Status, eine Priorität mit Fälligkeit, eine Kategorie, wer sich kümmert,
das Gerät, um das es geht, Kommentare und Dateien. Du findest sie unter
**Anfragen**, **Tickets**. Dein Team eröffnet Tickets in der
Konsole, und die Personen an Computern mit
[NeoDesk Companion](/docs/console/companion) eröffnen sie unter **Meine
Tickets**. Ist [Tickets per E-Mail](/docs/console/tickets-by-email)
eingerichtet, eröffnet auch eine Mail an deine Support-Adresse eines. Mit
[Ticket-Sync](/docs/console/ticket-sync) bleiben Tickets ab NeoDesk Server
4.3.6 in beide Richtungen mit Zammad synchron.

![Die Seite Tickets mit der Suche, dem Statusfilter, den Auswahlen für Quelle und Priorität, der Liste der Tickets und rechts den Zahlen nach Status und Priorität und den überfälligen Tickets](shot:tickets)

## Wer sie nutzen kann {#who-can-use-them}

| Berechtigung | Was sie erlaubt | Rollen, die sie von Anfang an haben |
|---|---|---|
| **Geräte anzeigen** | Tickets, ihre Kommentare und Dateien lesen | Super-Admin, Serveradministrator, Globaler Administrator, Remote-Operator, Betrachter, Gastlink-Aussteller |
| **Geräte bearbeiten** | Tickets eröffnen, bearbeiten und löschen, Status und Zuständigkeit ändern, kommentieren und Dateien anhängen | Super-Admin, Globaler Administrator, Remote-Operator |

Drei Regeln schränken ein, was ein Konto sieht:

- Ein **Betrachter** sieht nur die Tickets, die ihm zugewiesen sind.
- Ein Konto mit eingeschränktem
  [Gerätezugriff](/docs/people/users-and-roles) sieht die Tickets der Geräte,
  die es sehen kann. Über Tickets ohne Gerät, etwa die aus Mails oder aus dem
  [Ticket-Sync](/docs/console/ticket-sync), entscheidet **Tickets ohne Gerät sind
  für alle** unter **Einstellungen**, **Gerätestandards**, **Beitrittsregeln**: An sieht so ein Konto
  sie alle, aus nur die, die ihm zugewiesen sind oder die es selbst eröffnet hat.
  Neue Installationen beginnen mit aus; ein Server, der mit 4.3.5 oder älter
  installiert wurde, behält an, bis du es änderst. Das Konto kann kein Ticket auf
  ein anderes Gerät setzen.
- Interne Notizen sind für Konten mit **Geräte bearbeiten**; die anderen
  sehen sie nicht.

Die Berechtigungen einer Rolle änderst du auf der Seite
[Berechtigungen](/docs/people/permissions).

## Die Liste {#the-list}

Die Liste zeigt für jedes Ticket Nummer, Titel, Status, Priorität,
Kategorie, Zuständigkeit, Gerät und wann es erstellt wurde; ein schmales
Fenster zeigt Titel und Status, mit Priorität und Zuständigkeit unter dem
Titel. **Überfällig** unter einem Titel heißt, dass die Fälligkeit vorbei
ist. Ein Klick auf eine Spaltenüberschrift sortiert danach, ein Klick auf
eine Zeile öffnet das Ticket. Das Menü **⋮** einer Zeile hat **Bearbeiten**
und **Löschen**.

So grenzt du die Liste ein:

- **Tickets durchsuchen** sucht im Titel und in der Beschreibung. „47“ oder
  „#47“ findet auch Ticket 47.
- Der Statusfilter: **Alle**, **Offen**, **In Bearbeitung**, **Gelöst**,
  **Geschlossen**.
- **Alle Tickets**, **Von Computern** oder **Per Mail**: Das zweite zeigt nur
  die Tickets, die Personen in der App an ihrem Computer eröffnet haben, das
  dritte nur die Tickets, die eine Mail eröffnet hat.
- **Alle Prioritäten** oder eine Priorität.

Neben der Liste zählt **Nach Status** die Tickets jedes Status; ein Klick auf
einen Teil filtert danach. **Offene Tickets nach Priorität** zählt die
offenen Tickets und die in Bearbeitung. **Überfällig** listet die Tickets,
deren Fälligkeit vorbei ist, die am längsten überfälligen zuerst; ein Klick
öffnet eines. Die Seite lädt die Liste jede Minute neu und nach jeder
Änderung, die du machst.

## Ein Ticket eröffnen {#open-a-ticket}

Klick auf **Neues Ticket**.

![Das Blatt Neues Ticket mit Titel, Beschreibung, Priorität High, Kategorie Network und leerem Feld Device](shot:ticket-new)

| Feld | Was hineingehört |
|---|---|
| **Titel** | Eine kurze Zusammenfassung, an der andere das Ticket in der Liste erkennen. Pflicht, bis zu 200 Zeichen. |
| **Beschreibung** | Was nicht stimmt, bis zu 5000 Zeichen. |
| **Priorität** | **Kritisch**, **Hoch**, **Mittel** (Standard) oder **Niedrig**. |
| **Kategorie** | **Allgemein** (Standard), **Hardware**, **Software**, **Netzwerk**, **Zugang** oder **Sonstiges**. |
| **Gerät** | Die ID des Geräts, um das es geht, falls es eines gibt. Optional. |

**Ticket erstellen** speichert es als **Offen** und niemandem zugewiesen und
öffnet es, damit du gleich Dateien anhängen kannst. Die Priorität setzt die
Fälligkeit: 4 Stunden bei **Kritisch**, 8 bei **Hoch**, 24 bei **Mittel** und
72 bei **Niedrig**, ab dem Moment, in dem das Ticket erstellt wird. Eine
spätere Änderung der Priorität verschiebt die Fälligkeit nicht.

## An einem Ticket arbeiten {#work-on-a-ticket}

Ein Ticket öffnet sich in einem Blatt. Oben stehen Status, Priorität,
Kategorie, Zuständigkeit, Gerät, wer es erstellt hat, wann und wann es fällig
ist. Die ID des Geräts öffnet den Seitenbereich des Geräts.

![Ein geöffnetes Ticket mit seinen Angaben, den Knöpfen Mark in progress, Mark resolved, Close ticket und Assign to me, der Beschreibung und dem Feld für einen neuen Kommentar](shot:ticket)

### Status und Zuständigkeit {#status-and-assignee}

Die Knöpfe unter den Angaben ändern Status und Zuständigkeit. Jeder erscheint
nur, wo er passt:

| Knopf | Erscheint bei | Ergebnis |
|---|---|---|
| **Ticket wieder öffnen** | Gelösten und geschlossenen Tickets | **Offen** |
| **Als in Bearbeitung markieren** | Offenen Tickets | **In Bearbeitung** |
| **Als gelöst markieren** | Offenen Tickets und solchen in Bearbeitung | **Gelöst** |
| **Ticket schließen** | Jedem Ticket, das nicht geschlossen ist | **Geschlossen** |
| **Mir zuweisen** | Tickets, die jemand anderem oder niemandem zugewiesen sind | Du kümmerst dich |
| **Zuweisung aufheben** | Zugewiesenen Tickets | Niemand kümmert sich |

![Ein gelöstes Ticket mit den Knöpfen Reopen ticket, Close ticket, Assign to me und Unassign unter seinen Angaben](shot:ticket-reopen)

**Ticket wieder öffnen** öffnet ein gelöstes oder geschlossenes Ticket
wieder: Sein Status ist **Offen**, und die Zeitpunkte, zu denen es gelöst und
geschlossen wurde, werden gelöscht. Das
[Audit-Protokoll](/docs/console/activity) hält fest, wer es wieder geöffnet
hat und welchen Status es vorher hatte. Auf der Kommandozeile heißt das
`neodesk tickets reopen <ticket-number>`.

Die Konsole hat keinen Knopf, um ein Ticket einem Kollegen zuzuweisen. Die
[Kommandozeile](/docs/command-line/reference/tickets) kann das:

```bash
neodesk tickets update <ticket-number> --assigned-to <user-name>
```

Setz die Nummer des Tickets für `<ticket-number>` ein und den Benutzernamen
des Kollegen, zum Beispiel `mara.jensen`, für `<user-name>`.

**Überfällig** erscheint bei einem Ticket, dessen Fälligkeit vorbei ist und
das weder gelöst noch geschlossen ist.

### Kommentare {#comments}

![Die Anhänge und Kommentare eines Tickets: eine Antwort des Teams, eine interne Notiz und die Antwort der Person am Computer](shot:ticket-comments)

Schreib unten im Blatt in **Neuer Kommentar** und klick auf **Kommentar
hinzufügen**. Ein Kommentar hat bis zu 2000 Zeichen. Hak **Interne Notiz** an,
damit ihn nur die Konten mit **Geräte bearbeiten** sehen; er erscheint im
Ticket als „interne Notiz“.

![Die Kommentare eines Tickets: eine Antwort des Teams mit der Markierung edited und ihrem geöffneten Menü mit Edit und Delete, eine interne Notiz und die Antwort der Absenderin per Mail](shot:ticket-comment-menu)

Deine eigenen Kommentare haben ein Menü **⋮** mit **Bearbeiten** und
**Löschen…**. Nur wer einen Kommentar geschrieben hat, kann ihn ändern; das
gilt auch für Admins. Kommentare von einem Computer oder aus einer Mail
lassen sich nicht ändern.

- **Bearbeiten** öffnet den Text an Ort und Stelle; **Speichern** übernimmt
  den neuen Text, **Abbrechen** behält den alten. Der Kommentar zeigt dann
  „bearbeitet“ neben seiner Zeit, und wenn du auf das Wort zeigst, siehst du,
  wann. Ob er eine interne Notiz ist, bleibt, wie es war.
- **Löschen…** fragt erst nach und entfernt den Kommentar dann für alle, die
  das Ticket sehen.

Der alte Text eines bearbeiteten oder gelöschten Kommentars wird nirgends
aufbewahrt. Das [Audit-Protokoll](/docs/console/activity) hält fest, wer
welchen Kommentar welches Tickets bearbeitet oder gelöscht hat, ohne seinen
Text. Eine Änderung geht nicht noch einmal per Mail an die Person, die per
Mail geschrieben hat; die App eines Computers zeigt den neuen Text. Auf der
Kommandozeile heißen sie `neodesk tickets comment-edit` und
`neodesk tickets comment-delete`.

### Dateien {#files}

**Datei anhängen** fügt eine Datei bis 25 MB hinzu. Alle, die das Ticket
sehen, können seine Dateien herunterladen; ein Klick auf eine Datei lädt sie
herunter. Jede Datei zeigt ihre Größe und wer sie hinzugefügt hat.

### Bearbeiten und löschen {#edit-and-delete}

**Ticket bearbeiten** ändert Titel, Beschreibung, Priorität, Kategorie und
Gerät oder nimmt das Gerät heraus. **Ticket löschen** fragt erst nach und
löscht dann das Ticket mit seinen Kommentaren und Dateien. Das lässt sich
nicht rückgängig machen.

Eröffnen, Ändern und Löschen eines Tickets stehen im
[Audit-Protokoll](/docs/console/activity). Der Ticketbericht unter
[Berichte](/docs/console/activity#reports) zählt Tickets nach Status,
Kategorie und Priorität.

## Tickets von Computern {#tickets-from-computers}

Die Person an einem Computer mit dem Companion eröffnet ein Ticket unter
**Meine Tickets** mit **Etwas funktioniert nicht**; siehe
[NeoDesk Companion benutzen](/docs/console/companion/using-the-app#my-tickets).
So ein Ticket:

- sagt unter seinem Titel, wer es eröffnet hat, zum Beispiel „Von Anna Weber
  am Computer 900100001 erstellt“, und bei **Erstellt von** steht „Anna Weber,
  am Computer“.
- gehört zu diesem Computer, ist **Mittel** und **Allgemein** und niemandem
  zugewiesen. Ohne Titel nimmt es die erste Zeile der Beschreibung.
- bringt das Bild vom Bildschirm und die Dateien mit, die die Person angehängt
  hat, bis zu 10 Dateien und zusammen 25 MB, dazu `computer-info.json` mit
  dem, was der Server über den Computer weiß.

Deine öffentlichen Kommentare und Statusänderungen erreichen die App sofort,
solange sie online ist, und zeigen der Person eine Benachrichtigung. Interne
Notizen tun das nicht, und die Dateien, die du in der Konsole anhängst, auch
nicht. Die Antworten der Person stehen im Ticket als „Anna Weber, am
Computer“. Die App zeigt nur die Tickets, die der Computer selbst eröffnet
hat, nicht die, die dein Team zu ihm eröffnet hat.

Die Glocke in der oberen Leiste meldet dir jedes neue Ticket und jede Antwort
von einem Computer, bei den Tickets, die du sehen kannst. Ein Klick öffnet das
Ticket.

## Tickets per E-Mail {#tickets-by-email}

Ist unter [Tickets per E-Mail](/docs/console/tickets-by-email) ein
Support-Postfach eingerichtet, eröffnet eine Mail an deine Support-Adresse
ein Ticket, und eine Antwort wird zum Kommentar. So ein Ticket:

- sagt in der Liste unter seinem Titel, wer geschrieben hat, zum Beispiel
  „Per Mail eröffnet von Sofia Brandt (sofia.brandt@example.org)“, und bei
  **Erstellt von** steht „Sofia Brandt, per Mail“ und ihre Adresse.
- nimmt den Betreff der Mail als Titel und ihren Text als Beschreibung, mit
  der Priorität und Kategorie, die das Postfach seinen Tickets gibt, und ist
  niemandem zugewiesen und keinem Gerät zugeordnet.
- bringt die Dateien der Mail mit, markiert mit „per Mail“, und die Antworten
  stehen als „Sofia Brandt, per Mail“ im Ticket.

![Ein per Mail eröffnetes Ticket mit Sofia Brandt als Erstellerin, der Beschreibung aus der Mail und über dem Kommentarfeld dem Hinweis, dass öffentliche Kommentare und Statusänderungen per Mail an ihre Adresse gehen](shot:ticket-by-mail)

**Per Mail** in der Auswahl der Herkunft zeigt nur diese Tickets. Über dem
Kommentarfeld sagt so ein Ticket „Öffentliche Kommentare und Statusänderungen
gehen per Mail an“ und die Adresse: Die Person bekommt eine Mail für jeden
deiner öffentlichen Kommentare und jede Statusänderung, nie deine internen
Notizen. Ihre Antwort auf so eine Mail landet im Ticket, und eine Antwort auf
ein gelöstes oder geschlossenes Ticket öffnet es wieder.

Die Glocke meldet dir jedes Ticket, das eine Mail eröffnet, und jede Antwort
per Mail, als „Sofia Brandt hat per Mail geschrieben“ und „Sofia Brandt hat
per Mail geantwortet“. Außer diesen Mails an die Personen, die geschrieben
haben, schickt die Konsole keine E-Mails zu Tickets.

## Tickets und Chat {#tickets-and-chat}

In einer Support-Unterhaltung im [Chat](/docs/console/chat) öffnet **Neues
Ticket** im Menü der Unterhaltung das Blatt **Neues Ticket** mit der ID des
Computers als Gerät und „Support für“ und dem Namen des Computers als Titel.
Die Unterhaltung ist dann mit dem Ticket verknüpft, und ihr Kopf zeigt
„Ticket“ und die Nummer.

Hilfeanfragen haben eine eigene Seite; siehe
[Hilfeanfragen](/docs/console/help-requests).
