---
title: Tickets per E-Mail
description: Mails an deine Support-Adresse eröffnen Tickets, Antworten werden Kommentare, und Absender bekommen Mails, wenn dein Team antwortet.
order: 7.8
---

Der Server liest ein Support-Postfach per IMAP: Eine Mail an deine
Support-Adresse eröffnet ein [Ticket](/docs/console/tickets), und eine
Antwort wird zum Kommentar darauf. Wer geschrieben hat, bekommt eine Mail,
wenn dein Team antwortet oder sich der Status des Tickets ändert, und kann
auf diese Mail antworten.

## Was du brauchst {#what-you-need}

- Ein Postfach für deine Support-Adresse, das der Server per IMAP mit TLS
  oder STARTTLS lesen kann, mit Benutzername und Passwort. Ohne
  Verschlüsselung liest der Server kein Postfach.
- Einen Mailserver unter [Einstellungen, E-Mail](/docs/console/settings/email)
  für die Mails an die Absender. Ohne ihn eröffnen ihre Mails trotzdem
  Tickets, aber sie bekommen keine Bestätigung und keine Antworten, und der
  Abschnitt sagt das.
- **Servereinstellungen ändern**, das Konten mit den Rollen Super-Admin und
  Serveradministrator standardmäßig haben, um Postfächer hinzuzufügen und zu
  ändern.

Nimm ein Postfach, das nur der Server liest, oder einen Ordner darin: Jede
Mail, die in dem Ordner ankommt, wird zu einem Ticket oder einem Kommentar.

## Ein Postfach hinzufügen {#add-a-mailbox}

Geh zu **Einstellungen**, **Integrationen und E-Mail**, **E-Mail**. Der Abschnitt **Tickets per E-Mail**
listet deine Postfächer, jedes mit seiner Adresse und ob das letzte Lesen
geklappt hat: **Gelesen** und wann, **Lesen fehlgeschlagen** mit dem, was der
Mailserver gemeldet hat, **Noch nicht gelesen** oder **Aus**. **So
funktioniert es** unter der Liste fasst die Regeln dieser Seite zusammen.

![Der Abschnitt Tickets by email in den E-Mail-Einstellungen mit dem Postfach Support, seiner Adresse, dem Stand Read und geöffnetem How it works](shot:settings-email-tickets)

Klick auf **Postfach hinzufügen**, füll das Blatt aus und klick unten auf
**Postfach hinzufügen**. Das Blatt bleibt danach mit dem gespeicherten
Postfach offen.

![Das Blatt des Postfachs Support mit Name, Support-Adresse, Host, Sicherheit TLS, Port 3993 und Benutzername und den Knöpfen Delete, Test connection, Read now und Save](shot:mailbox)

| Feld | Was hineingehört |
|---|---|
| **Name** | Steht in der Liste und im Protokoll, zum Beispiel Support. Pflicht. |
| **Support-Adresse** | Die Adresse, an die man schreibt, zum Beispiel `support@example.com`. Die Mails an die Absender tragen sie als Reply-To, damit ihre Antworten hier ankommen. Pflicht. |
| **Host** | Hostname oder IP-Adresse des IMAP-Servers, ohne Port, zum Beispiel `imap.example.com`. Pflicht. |
| **Sicherheit** | **TLS** oder **STARTTLS**. |
| **Port** | Meist 993 mit TLS oder 143 mit STARTTLS. Er folgt der **Sicherheit**, bis du selbst einen Port eingibst. |
| **Benutzername** | Der Benutzername des Postfachs, oft die volle Adresse. Pflicht. |
| **Passwort** | Das Passwort des Postfachs. Es wird verschlüsselt gespeichert und nie wieder angezeigt; ein gespeichertes Postfach zeigt es maskiert, und lässt du die Maske stehen, bleibt es. Pflicht. |
| **Ordner** | Der Ordner, den der Server liest. Leer liest INBOX. |
| **Zertifikat prüfen** | Anfangs an. Schalte das nur für einen Server mit selbstsigniertem Zertifikat in einem Netz aus, dem du vertraust. |
| **Dieses Postfach lesen** | Anfangs an. Aus: Der Server liest das Postfach nicht mehr, bis du es wieder einschaltest. |
| **Neue Tickets per Mail bestätigen** | Anfangs an: Der Absender bekommt sofort eine Mail mit der Ticketnummer. |
| **Priorität** und **Kategorie** | Priorität und Kategorie der Tickets, die dieses Postfach eröffnet, anfangs **Mittel** und **Allgemein**. Die Priorität setzt die Fälligkeit wie bei jedem Ticket. |

Der IMAP-Server darf in deinem LAN stehen. Loopback-, Link-Local- und
Cloud-Metadaten-Adressen werden abgelehnt.

**Löschen** fragt erst nach. Die Tickets, die das Postfach eröffnet hat,
bleiben, aber ihre Absender bekommen keine Mails mehr dazu.

## Verbindung testen und Jetzt lesen {#test-connection-and-read-now}

Ein gespeichertes Postfach hat unten im Blatt zwei weitere Knöpfe. Beide
nutzen die gespeicherten Einstellungen, speichere deine Änderungen also
zuerst.

- **Verbindung testen** meldet sich an und öffnet den Ordner, ohne eine Mail
  zu lesen. Die Antwort lautet etwa „Verbunden. Mails in INBOX: 12.“ oder
  sagt, was schiefging.
- **Jetzt lesen** liest das Postfach sofort, statt auf die nächste Minute zu
  warten, und sagt, was dabei herauskam: „Gelesen. Neue Tickets: 1,
  Kommentare: 0, ignoriert: 0, nicht lesbar: 0.“

**Ein neues Postfach beginnt mit den Mails, die nach dem Hinzufügen
ankommen.** Das erste Lesen merkt sich nur, wo der Ordner endet, die Mails,
die schon darin liegen, eröffnen also keine Tickets. **Jetzt lesen** sagt dann
„Erstes Lesen fertig“. Dasselbe passiert, wenn der Mailserver den Ordner neu
aufbaut.

Der Server liest jedes eingeschaltete Postfach einmal pro Minute. In einem
Cluster macht das eine Instanz. Er markiert die Mails, die er gelesen hat, als
gelesen und löscht nichts.

## Was mit einer Mail passiert {#what-happens-to-a-mail}

Eine Mail, die zu keinem Ticket gehört, eröffnet eines:

- Der Titel ist der Betreff, die Beschreibung der Text der Mail; eine Mail nur
  mit HTML wird in Text umgewandelt. Eine Mail ohne Betreff bekommt „(kein
  Betreff)“.
- Als Ersteller steht der Name des Absenders mit seiner Adresse. Das Ticket
  hat Priorität und Kategorie des Postfachs, ist niemandem zugewiesen und
  keinem Gerät zugeordnet.
- Bis zu 10 Dateien der Mail kommen mit, jede bis 25 MB. Weitere Dateien
  nennt eine Zeile unter dem Text: „Dateien der Mail, die nicht übernommen
  wurden (zu groß oder mehr als 10)“.
- Mails über 40 MB werden nicht abgeholt; das Protokoll zeigt sie als
  ignoriert.

Eine Antwort wird zu einem öffentlichen Kommentar auf ihrem Ticket, als
„Sofia Brandt, per Mail“, mit ihren Dateien. Die zitierte Mail an ihrem Ende
wird abgeschnitten. Eine Antwort auf ein gelöstes oder geschlossenes Ticket
öffnet es wieder; das [Audit-Protokoll](/docs/console/activity) hält fest,
dass eine Mail von dieser Adresse es wieder geöffnet hat.

Die Glocke in der Konsole meldet dir jedes neue Ticket und jede Antwort per
Mail. Wie so ein Ticket in der Konsole aussieht, steht unter
[Tickets per E-Mail](/docs/console/tickets#tickets-by-email) auf der Seite
Tickets.

![Ein per Mail eröffnetes Ticket mit der Absenderin als Erstellerin, der Beschreibung aus der Mail und dem Hinweis, dass öffentliche Kommentare und Statusänderungen per Mail an sie gehen](shot:ticket-by-mail)

## Bei welchem Ticket eine Antwort landet {#which-ticket-a-reply-lands-on}

Eine Mail gehört zu einem Ticket, wenn:

- sie auf eine Mail des Tickets antwortet, auf die, die es eröffnet hat, oder
  auf eine, die der Server dazu geschickt hat. Das gilt für eine Mail von
  jedem, etwa einem Kollegen, an den die Person die Mail weitergeleitet hat.
- ihr Betreff die Nummer des Tickets trägt, als `[#12]`, und sie von der
  Adresse kommt, von der das Ticket stammt. Die Nummer allein von einer
  anderen Adresse eröffnet ein neues Ticket. Der Kommentar beginnt dann mit „Über die
  Ticketnummer im Betreff zugeordnet. Die Absenderadresse wurde nicht geprüft.“
  Das Ticket muss dafür offen sein; eine Antwort auf eine Mail eines gelösten
  oder geschlossenen Tickets öffnet es wieder.

Jede andere Mail eröffnet ein neues Ticket. Eine Mail, die der Server zweimal
liest, eröffnet nur ein Ticket.

## Die Mails an den Absender {#the-mails-the-person-gets}

Der Server schickt der Person, die geschrieben hat:

| Mail | Wann |
|---|---|
| Bestätigung | Eine Mail hat ein Ticket eröffnet, und **Neue Tickets per Mail bestätigen** ist an. Sie nennt die Ticketnummer. |
| Eine Antwort | Jemand aus deinem Team schreibt einen öffentlichen Kommentar. Die Mail zitiert ihn. |
| Eine Statusänderung | Der Status des Tickets ändert sich. Ist es gelöst oder geschlossen, sagt die Mail, dass eine Antwort es wieder öffnet. |

Interne Notizen gehen nie per Mail hinaus, und auch nicht, was die Mail der
Person selbst bewirkt hat: ihre Antwort und das Wiederöffnen, das damit kam.

Die Mails gehen über den Mailserver unter
[Einstellungen, E-Mail](/docs/console/settings/email) hinaus, mit dessen
Absender und Fußzeile. Der Betreff trägt die Ticketnummer, etwa `[#10]`, und
Reply-To ist die Support-Adresse des Postfachs, damit eine Antwort im Postfach
ankommt. Sie sind in der Standardsprache der Konsole geschrieben. Eine Mail,
die nicht durchgeht, wird erneut versucht; das Protokoll zeigt die Antwort des
Mailservers.

## Was ignoriert wird {#what-is-left-alone}

Diese Mails eröffnen kein Ticket, werden kein Kommentar und bekommen nie eine
Antwort:

- automatische Antworten wie Abwesenheitsnotizen (`Auto-Submitted`,
  `X-Autoreply` und ähnliche Kopfzeilen);
- Massen- und Verteilermails (`Precedence: bulk`, `junk` oder `list`);
- Zustellberichte und Unzustellbarkeitsmeldungen;
- eigene Mails des Servers, die zurückkommen.

Von einer Adresse kommen höchstens 20 Mails pro Stunde durch; der Rest wird
bis zum Ende der Stunde ignoriert. Das beendet eine Schleife mit einem anderen
automatischen System, die keine der Prüfungen erkannt hat.

Ein Postfach eröffnet höchstens 200 neue Tickets und liest höchstens 1 GB pro
Stunde, von allen Absendern zusammen, und schickt höchstens 50 Bestätigungen. Was
danach kommt, bleibt ungelesen im Postfach, auch Antworten. Der Abschnitt zeigt
das als letzten Fehler des Postfachs, und NeoDesk liest die Mails, sobald wieder
Platz ist.

## Das Protokoll {#the-log}

**Letzte Mails** unten im Blatt listet die neuesten Mails, die das Postfach
gelesen hat, und die Mails an die Absender: wann, den Betreff mit wer sie
geschickt oder bekommen hat, das Ergebnis mit einem Link zum Ticket und
Details.

![Das Protokoll Recent mails des Postfachs: eine Antwort als Kommentar, eine ignorierte Abwesenheitsnotiz, drei Mails zu Ticket 13 und die Mail, die es eröffnet hat](shot:mailbox-log)

| Ergebnis | Was es heißt |
|---|---|
| **Ticket eröffnet** | Die Mail hat das verlinkte Ticket eröffnet. |
| **Kommentar hinzugefügt** | Die Mail ist eine Antwort und wurde zum Kommentar auf dem Ticket. |
| **Ignoriert** | Die Mail wurde nicht verwendet. **Details** sagt, warum. |
| **Nicht lesbar** | Der Server konnte die Mail nicht lesen. |
| **Gesendet** | Eine Mail an die Person ging hinaus. **Details** sagt, welche: **Bestätigung mit der Ticketnummer**, **Antwort des Teams** oder **Statusänderung**. |
| **Nicht gesendet** | Eine Mail an die Person ist fehlgeschlagen, mit dem, was der Mailserver gemeldet hat. |

Die Details einer ignorierten Mail:

| Details | Warum |
|---|---|
| **Automatisch gesendet** | Sie trägt `Auto-Submitted`. |
| **Automatische Antwort, etwa eine Abwesenheitsnotiz** | Sie trägt `X-Autoreply` oder eine ähnliche Kopfzeile. |
| **Massen- oder Verteilermail** | Sie trägt `Precedence: bulk`, `junk` oder `list`. |
| **Zustellbericht (Unzustellbarkeit)** | Eine Unzustellbarkeitsmeldung oder ein anderer Zustellbericht. |
| **Eine eigene Mail dieses Servers** | Eine Mail des Servers kam zurück. |
| **Mehr als 20 Mails von dieser Adresse in einer Stunde** | Die Grenze oben. |
| **Keine Absenderadresse** | Die Mail nennt keinen Absender. |
| **Größer als 40 MB** | Sie wurde nicht abgeholt. |
| **Schon gelesen** | Dieselbe Mail wurde schon gelesen. |

## Auf der Kommandozeile {#on-the-command-line}

Die Befehle von [mail-intake](/docs/command-line/reference/mail-intake) können
dasselbe wie das Blatt: `list`, `show`, `create`,
`update`, `delete`, `test`, `run` und `log`. Ein Postfach ausschalten, zum
Beispiel:

```bash
neodesk mail-intake update <id> -F enabled=false
```

Setz die ID des Postfachs für `<id>` ein. Die Liste zeigt die IDs:

```bash
neodesk mail-intake list
```

## Wer es nutzen kann {#who-can-use-it}

Die Postfächer, ihr Test, **Jetzt lesen** und das Protokoll brauchen
**Servereinstellungen ändern**. Die Tickets, die eine Mail eröffnet, folgen
den Regeln aller Tickets: Wer sie sieht und beantwortet, steht auf der Seite
[Tickets](/docs/console/tickets#who-can-use-them). Hinzufügen, Ändern und
Löschen eines Postfachs stehen im [Audit-Protokoll](/docs/console/activity),
ohne das Passwort. Ticket-Ereignisse für
[Webhooks](/docs/console/settings/webhooks) und Benachrichtigungskanäle
enthalten die Adresse der Person nicht, die geschrieben hat.
