---
title: Hilfeanfragen
description: Die Hilfeanfragen deiner Geräte annehmen, dich mit dem Gerät verbinden oder ihm schreiben und jede Anfrage als erledigt markieren.
order: 7.6
---

Eine Hilfeanfrage ist ein Gerät, das dir mit einer kurzen Nachricht sagt,
dass dort jemand Hilfe braucht. Du findest sie unter
**Anfragen**, **Hilfeanfragen**. Du nimmst eine Anfrage an, damit Kollegen
sehen, dass du dich kümmerst, verbindest dich mit dem Gerät oder schreibst
ihm und markierst die Anfrage als erledigt, wenn du fertig bist.

![Die Seite Hilfeanfragen mit drei offenen Anfragen, jede mit Annehmen, Verbinden, Chat und Als erledigt markieren, rechts die Anfragen nach Status und pro Tag](shot:help-requests)

## Woher Hilfeanfragen kommen {#where-help-requests-come-from}

Ein Gerät schickt eine Hilfeanfrage mit seinen eigenen Zugangsdaten an den
Server:

- Ein [CDAP-Gerät](/docs/console/cdap) oder Gateway schickt eine Nachricht
  `help_request`. Der Server behält die ersten 2048 Zeichen der Nachricht.
  Siehe [das CDAP-Protokoll](/docs/development/cdap-protocol#from-the-device).
- Ein Agent, den du selbst betreibst, schickt eine mit seinem Geräte-Token an
  `POST /api/devices/self/help-request` auf dem API-Port oder
  `POST /api/nd/help-request` an der Konsole. Der Weg über die Konsole behält
  die ersten 500 Zeichen.

Ein Computer kann über alle diese Wege zusammen höchstens 5 Hilfeanfragen pro
Minute senden; weitere Anfragen in derselben Minute erhalten 429 und werden
nicht gespeichert.

NeoDesk Desktop und [NeoDesk Companion](/docs/console/companion) schicken
keine Hilfeanfragen. Die Person an so einem Computer schreibt dir unter
**Nachrichten**, was im [Chat](/docs/console/chat) ankommt, oder meldet ein
Problem unter **Meine Tickets**, was unter [Tickets](/docs/console/tickets)
ankommt. **Hilfe holen** im Companion und ein
[Schnellhilfe](/docs/console/quick-support)-Link starten eine Fernsitzung;
auch sie legen keine Hilfeanfrage an.

## Die Liste {#the-list}

Die Liste zeigt die Nachricht, den Hostnamen und die ID des Geräts, wann es
gefragt hat, und den Status. In einem schmalen Fenster rücken Gerät und Zeit
unter die Nachricht. Ein Klick auf eine Zeile öffnet den Seitenbereich des
Geräts.

- Die Filter über der Liste sind **Offen** (wartende und angenommene
  Anfragen), **Wartend**, **Angenommen**, **Erledigt** und **Alle**. Die
  Seite beginnt mit **Offen**.
- **Älteste zuerst** oder **Neueste zuerst** sortiert die Liste. Die Konsole
  merkt sich deine Wahl.
- Die Zeile unter den Filtern sagt, wann die älteste wartende Anfrage kam.

Die Seite zeigt die neuesten 200 Anfragen. Sie fragt den Server alle 5
Sekunden, solange der Tab sichtbar ist, und sofort, wenn ein Gerät eine neue
Anfrage schickt; ein kurzer Ton erklingt, wenn jemand Neues wartet.

Neben der Liste zählt **Nach Status** die Anfragen jedes Status; ein Klick auf
einen Teil filtert die Liste danach. **Neu und erledigt pro Tag, letzte 14
Tage** zählt neue und erledigte Anfragen pro Tag. Eine Anfrage zählt an dem Tag
als erledigt, an dem sie zuletzt geändert wurde.

### Status {#statuses}

| Status | Was er bedeutet |
|---|---|
| **Wartend** | Noch niemand hat die Anfrage übernommen. |
| **Angenommen** | Jemand hat auf **Annehmen** geklickt. Die Liste nennt, wer, zum Beispiel „von mara.jensen“. |
| **Erledigt** | Jemand hat sie als erledigt markiert. Die Liste nennt, wer. |

Eine erledigte Anfrage bleibt erledigt. Braucht das Gerät wieder Hilfe,
schickt es eine neue Anfrage. Die Konsole kann keine Anfrage löschen.

## An einer Anfrage arbeiten {#work-on-a-request}

Jede Zeile hat die Knöpfe für die nächsten Schritte:

- **Annehmen** markiert eine wartende Anfrage als deine. Es verbindet nicht.
- **Verbinden** öffnet ein Menü: **Im Browser** öffnet
  [NeoDesk Viewer](/docs/console/remote-in-browser), der im Browser läuft, in einem neuen Tab,
  **In NeoDesk Desktop** und **In RustDesk** öffnen NeoDesk Desktop oder RustDesk auf
  deinem Computer, das dort installiert sein muss.
- **Chat** öffnet die Unterhaltung des Geräts im Chat-Bereich, wo du der
  Person dort schreiben kannst.
- **Als erledigt markieren** schließt die Anfrage, aus **Wartend** oder
  **Angenommen**. Du musst sie vorher nicht annehmen.

![Das Menü Verbinden einer Hilfeanfrage mit In the browser, In NeoDesk und In RustDesk](shot:help-requests-connect)

Eine erledigte Anfrage behält nur **Chat**. Jedes Annehmen und Erledigen
steht mit dem Konto, das es getan hat, im
[Audit-Protokoll](/docs/console/activity).

Chat und Hilfeanfragen kennen einander. Schreibt ein Gerät mit einer offenen
Hilfeanfrage im Chat, wird seine Unterhaltung mit der Anfrage verknüpft. Das
Abschließen dieser Unterhaltung kann die Anfrage im selben Schritt erledigen;
siehe [Eine Unterhaltung abschließen](/docs/console/chat#closing-a-conversation).

## Deine Schnellhilfe-Sitzungen {#your-quick-support-sessions}

Oben auf der Seite stehen **Schnellhilfe**, das einen
[Schnellhilfe](/docs/console/quick-support)-Link erstellt, und
**Rückmeldungen**, das die
[Antworten nach einer Sitzung](/docs/console/quick-support/feedback) zeigt.
Beide brauchen die Berechtigung **Mit Geräten verbinden**.

Hast du Schnellhilfe-Sitzungen offen, zeigt **Deine Schnellhilfe-Sitzungen**
über der Liste jede mit der Person, dem Stand, **Öffnen**, um zu ihrem Dialog
zurückzukehren, und **Sitzung beenden**. Die Liste zeigt nur deine eigenen
Sitzungen und verschwindet, wenn du keine hast.

## Benachrichtigungen und E-Mail {#notifications-and-mail}

Die Glocke in der oberen Leiste listet neue Hilfeanfragen für Konten mit
**Support-Chat beantworten**, ein Klick auf eine öffnet **Hilfeanfragen**. Die [Startseite](/docs/console/overview) kann
die offenen in einem Widget zählen.

Die Konsole schickt außerdem für jede neue Hilfeanfrage eine E-Mail. Sie geht
an die Konten, die auf den Ordner oder die Gerätegruppen des Geräts
zugreifen dürfen, namentlich oder über eine Benutzergruppe, wenn sie eine
E-Mail-Adresse haben. Passt niemand, geht sie an die Adressen unter
**Warn-E-Mail** in **Einstellungen**, **Integrationen und E-Mail**, **E-Mail**. Jede Adresse bekommt eine
E-Mail pro Anfrage. Die E-Mail nennt das Gerät, seine ID, seinen Ordner und
die Nachricht und hat einen Knopf, der **Hilfeanfragen** öffnet. Unten steht
ein Link, der diese E-Mails für die Adresse abstellt.

Diese E-Mails stellst du unter **Verwalten**,
[Abrechnung](/docs/console/billing#billing-settings) ein, im zugeklappten Abschnitt
**Abrechnungseinstellungen**, Gruppe **E-Mail-Benachrichtigungen**:

| Einstellung | Standard | Was sie tut |
|---|---|---|
| **E-Mail bei neuen Hilfeanfragen senden** | An | Aus schickt gar keine E-Mail zu Hilfeanfragen. Die anderen drei erscheinen, solange sie an ist. |
| **Zugewiesene Operatoren des Geräteordners oder der Gruppe benachrichtigen** | An | Schickt die E-Mail an die Konten, die auf den Ordner oder die Gruppen des Geräts zugreifen dürfen. |
| **Warn-E-Mail verwenden, wenn keine Operator-Adresse verfügbar ist** | An | Schickt die E-Mail an die Warnadressen, wenn kein Konto von oben sie bekommt. |
| **Ordnernamen in den E-Mail-Betreff aufnehmen** | An | Setzt den Ordner in eckigen Klammern vor den Betreff, damit sich E-Mails danach sortieren lassen. |

Den Abschnitt sehen braucht **Abrechnung ansehen**, ihn ändern
**Abrechnungspakete und Verträge verwalten**. Keine E-Mail geht raus, bevor
unter **Einstellungen**, **Integrationen und E-Mail**, **E-Mail** ein Mailserver eingerichtet ist; siehe
[E-Mail-Einstellungen](/docs/console/settings/email).

Derselbe Abschnitt hat **Benachrichtigungskanäle**, für Konten mit
**Servereinstellungen ändern**. Jeder angehakte Kanal bekommt zu jeder neuen
Hilfeanfrage eine Nachricht in Slack, Teams oder einem anderen Dienst, ob die
E-Mails zu Hilfeanfragen an oder aus sind und auch ohne Mailserver. Einen
Kanal hier anzuhaken ist dasselbe, wie **Hilfeanfrage geöffnet** im Kanal
selbst anzuhaken; siehe
[Benachrichtigungskanäle](/docs/console/settings/notification-channels).

## Wer sie nutzen kann {#who-can-use-it}

| Berechtigung | Was sie erlaubt | Rollen, die sie von Anfang an haben |
|---|---|---|
| **Support-Chat beantworten** | Die Hilfeanfragen sehen, annehmen und erledigen und den Chat öffnen | Super-Admin, Globaler Administrator, Remote-Operator, Betrachter |
| **Geräte anzeigen** | **Hilfeanfragen** im Menü sehen und aus einer Zeile den Seitenbereich des Geräts öffnen | Super-Admin, Serveradministrator, Globaler Administrator, Remote-Operator, Betrachter, Gastlink-Aussteller |
| **Mit Geräten verbinden** | **Verbinden**, **Schnellhilfe**, **Rückmeldungen** und **Deine Schnellhilfe-Sitzungen** | Super-Admin, Globaler Administrator, Remote-Operator |

Ohne **Support-Chat beantworten** sagt die Seite statt der Liste
„Hilfeanfragen sehen nur Rollen mit Chat-Zugriff.“ Ein Konto sieht, nimmt an
und erledigt nur die Hilfeanfragen der Geräte, die es sehen kann, nach
denselben [Gerätezugriffen](/docs/people/users-and-roles) wie in der
Geräteliste; die Glocke folgt derselben Regel. Die Berechtigungen einer Rolle änderst du auf der Seite
[Berechtigungen](/docs/people/permissions).

Die Kommandozeile hat dieselben drei Schritte:
[neodesk help-requests](/docs/command-line/reference/help-requests).
