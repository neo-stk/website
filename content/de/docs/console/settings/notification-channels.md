---
title: Benachrichtigungskanäle
description: Kurze Nachrichten über Alarme, Hilfeanfragen und andere Ereignisse an Slack, Microsoft Teams, Discord, ntfy, Gotify oder Pushover senden.
order: 6
---

Ein Benachrichtigungskanal schickt eine kurze Nachricht an einen Chat- oder
Push-Dienst, wenn auf dem Server etwas passiert: ein Alarm, eine Hilfeanfrage,
eine Person, die im Chat wartet, ein Gerät, das offline geht. Die Kanäle
findest du unter **Einstellungen**, **Integrationen und E-Mail**,
**Benachrichtigungskanäle**, unter den
[Webhooks](/docs/console/settings/webhooks). Der Tab braucht
**Servereinstellungen ändern**, das Konten mit den Rollen Super-Admin und
Serveradministrator standardmäßig haben.

![Benachrichtigungskanäle mit drei Webhooks, von denen der Server einen ausgeschaltet hat, und sechs Benachrichtigungskanälen für Slack, Microsoft Teams, Discord, ntfy, Gotify und Pushover](shot:settings-integrations)

Jede Zeile zeigt Name und Dienst des Kanals, die Ereignisse, die er bekommt,
seinen Status und wann zuletzt eine Nachricht durchging oder fehlschlug. Das
Menü am Ende der Zeile hat **Test senden**, **Zustellprotokoll**, **Ändern**,
**Ausschalten** oder **Einschalten** und **Löschen**.

NeoDesk wurde mit echten ntfy- und Gotify-Servern getestet. Die Nachrichten für
Slack, Microsoft Teams, Discord und Pushover folgen den Formaten, die diese
Dienste dokumentieren, und wurden gegen einen Server getestet, der an ihrer
Stelle antwortet.

## Einen Kanal hinzufügen {#add-a-channel}

1. Klicke auf **Kanal hinzufügen**.
2. Wähle unter **Dienst** Slack, Microsoft Teams, Discord, ntfy, Gotify oder
   Pushover. Das Formular fragt dann nur, was dieser Dienst braucht; die
   Abschnitte unten sagen, wo du es bekommst.
3. Gib dem Kanal einen **Namen**, etwa den Raum oder die Person, die er
   erreicht.
4. Hake die **Ereignisse** an, zu denen der Kanal eine Nachricht bekommt;
   siehe [Ereignisse](#events-and-quick-picks).
5. Wähle unter **Nachrichten** die **Sprache** und **Zeitzone** der
   Nachrichten.
6. Klicke auf **Kanal hinzufügen** und dann im Menü der Zeile auf **Test
   senden**, um die Nachricht ankommen zu sehen.

![Das Formular Benachrichtigungskanal hinzufügen mit Slack als Dienst, dem Namen Helpdesk channel, dem leeren Feld Webhook URL und der Schnellauswahl über den Ereignissen](shot:settings-integrations-slack)

Webhook-URLs, Tokens und Schlüssel sind Geheimnisse. Der Server speichert sie
verschlüsselt und zeigt sie nie wieder an: Ein gespeichertes erscheint unter
**Ändern** als Punkte. Lass das Feld so, um es zu behalten, oder füge ein
neues ein.

## Die Dienste {#the-services}

Die Menünamen in diesem Abschnitt sind die der englischen Oberfläche des
jeweiligen Dienstes.

### Slack {#slack}

Slack bekommt die Nachrichten über einen eingehenden Webhook einer Slack-App.
Jede Webhook-URL gehört zu einem Kanal.

1. Öffne [api.slack.com/apps](https://api.slack.com/apps) und wähle deine App,
   oder klicke auf **Create New App**, um eine in deinem Workspace anzulegen.
2. Schalte unter **Incoming Webhooks** den Schalter **Activate Incoming
   Webhooks** ein.
3. Klicke auf **Add New Webhook to Workspace**, wähle den Kanal und klicke auf
   **Authorize**. Für einen privaten Kanal musst du selbst darin sein.
4. Kopiere die URL, die jetzt unter **Webhook URLs for Your Workspace** steht.
   Sie beginnt mit `https://hooks.slack.com/services/`.
5. Füge sie in NeoDesk in **Webhook-URL** ein.

Die Nachricht hat einen Titel, die Einzelheiten in Feldern, Server und Zeit
und einen Knopf, der den Alarm, das Gerät oder das Ticket in der Konsole
öffnet.

### Microsoft Teams {#microsoft-teams}

Teams bekommt die Nachrichten über einen Workflow der App Workflows. Die alten
Webhook-Adressen der Office-365-Connectors funktionieren nicht mehr: Microsoft
hat sie im Mai 2026 abgeschaltet.

1. Öffne in Teams **Workflows**.
2. Wähle die Vorlage **Send webhook alerts to a channel**.
3. Wähle das **Team** und den **Channel**, in den die Nachrichten gehen, und
   klicke auf **Save**.
4. Die Detailseite des Workflows zeigt seine Webhook-URL. Kopiere sie.
5. Füge sie in NeoDesk in **Webhook-URL** ein.

Die Nachricht ist eine Adaptive Card. Ein Workflow gehört der Person, die ihn
angelegt hat. Füge in Workflows einen weiteren Besitzer hinzu, wenn er auch
weiterlaufen soll, nachdem diese Person geht.

### Discord {#discord}

Discord bekommt die Nachrichten über einen Webhook des Kanals. Einen anzulegen
braucht die Berechtigung **Manage Webhooks** auf dem Server.

1. Öffne die Einstellungen des Kanals (**Edit Channel**, das Zahnrad neben
   seinem Namen).
2. Geh zu **Integrations** und dann zu **Webhooks**.
3. Klicke auf **New Webhook**. Discord gibt ihm einen Namen; du kannst ihn
   ändern.
4. Klicke auf **Copy Webhook URL**.
5. Füge sie in NeoDesk in **Webhook-URL** ein.

Die Nachricht ist ein Embed, dessen Balken bei Warnungen gelb und bei
kritischen Alarmen rot ist. Eine Erwähnung im Text benachrichtigt niemanden.

### ntfy {#ntfy}

ntfy schickt eine Push-Benachrichtigung an alle Handys und Browser, die ein
Thema abonniert haben, auf [ntfy.sh](https://ntfy.sh) oder auf einem eigenen
ntfy-Server.

- **Serveradresse**: leer für `https://ntfy.sh`, oder die Adresse deines
  eigenen Servers ohne Thema, zum Beispiel `https://ntfy.example.com`.
- **Thema**: der Name des Themas, bis zu 64 Buchstaben, Ziffern, `-` und `_`.
  ntfy legt ein Thema an, sobald jemand zum ersten Mal darauf sendet. Auf
  einem öffentlichen Server kann es jeder lesen, der den Namen kennt, wähle
  also einen, der schwer zu erraten ist.
- **Priorität**: 1 bis 5. 3 ist der Standard von ntfy.
- **Zugriffstoken**: nur für ein Thema, das eine Anmeldung braucht. Du legst
  eines in der Web-App von ntfy unter **Account** an, oder mit `ntfy token`
  auf deinem Server. Leere das Feld, um ein gespeichertes Token zu entfernen.

Abonniere dasselbe Thema in der ntfy-App auf deinem Handy, um die Nachrichten
zu bekommen. Ein Tippen auf die Benachrichtigung öffnet die Konsole.

![Das Formular Kanal On-call phone ändern für ntfy, mit eigener Serveradresse, dem Thema, Priorität 4 und leerem Zugriffstoken](shot:settings-integrations-ntfy)

### Gotify {#gotify}

Gotify schickt eine Push-Benachrichtigung von deinem eigenen Gotify-Server an
seine Apps.

1. Melde dich an deinem Gotify-Server an und öffne den Tab **Apps**.
2. Füge eine Anwendung hinzu, zum Beispiel „NeoDesk“. Gotify zeigt ihr Token
   einmal an: Kopiere es.
3. Trage in NeoDesk die Adresse des Servers in **Serveradresse** ein, zum
   Beispiel `https://gotify.example.com`, und das Token in
   **Anwendungstoken**.

**Priorität** geht von 0 bis 10, Standard ist 5. Wie eine Priorität auf dem
Handy erscheint, hängt von der Gotify-App ab.

### Pushover {#pushover}

Pushover schickt eine Push-Benachrichtigung an die Handys einer Person oder
einer Gruppe.

1. Melde dich auf [pushover.net](https://pushover.net) an. Das Dashboard zeigt
   deinen User Key. Ein Group Key funktioniert genauso und erreicht alle in
   der Gruppe.
2. Lege bei Pushover eine Anwendung an (kostenlos) und kopiere ihr API-Token.
3. Füge in NeoDesk den Key in **Benutzerschlüssel** und das Token in
   **API-Token** ein. Beide bestehen aus 30 Buchstaben und Ziffern.

**Priorität** geht von -2 bis 1, Standard ist 0: -2 zeigt keine
Benachrichtigung, -1 ist leise, 1 übergeht die Ruhezeiten. Die
Notfall-Priorität von Pushover, die sich wiederholt, bis jemand bestätigt,
gibt es hier nicht.

## Ereignisse und Schnellauswahl {#events-and-quick-picks}

Ein Kanal bekommt eine Nachricht zu jedem Ereignis, das unter **Ereignisse**
angehakt ist. Ein neuer Kanal beginnt mit **Alarm ausgelöst**,
**Hilfeanfrage geöffnet** und **Person wartet im Chat**. Die Schnellauswahl
über der Liste hakt eine Gruppe mit einem Klick an, und wieder ab, wenn sie
schon ganz angehakt ist:

| Schnellauswahl | Ereignisse |
|---|---|
| **Alarme** | **Alarm ausgelöst**, **Alarm bestätigt** |
| **Hilfeanfragen und Chat** | **Hilfeanfrage geöffnet**, **Person wartet im Chat** |
| **Geräte, die offline gehen** | **Gerät offline** |
| **Tickets** | **Ticket erstellt**, **Ticket geändert**, **Ticket kommentiert**, **Ticket geschlossen** |

Die [Seite über Webhooks](/docs/console/settings/webhooks#events) listet alle
Ereignisse.

Ein Kanal kann auch gar kein Ereignis haben. Dann bekommt er nur, was eine
Alarmregel oder ein Workflow-Schritt ihm ausdrücklich schickt; siehe
[Kanäle als Empfänger](#channels-as-recipients).

**Welche Geräte** beschränkt den Kanal auf die Ereignisse von **Eine
Organisation** oder **Eine Gerätegruppe**. Ereignisse, die zu keinem Gerät und
keiner Organisation gehören, etwa ein Ticket ohne Gerät, erreichen ihn dann
nicht. Die Grenze gilt überall, wo der Kanal genutzt wird: für seine eigenen
Ereignisse, wenn ihn eine Alarmregel oder ein Workflow-Schritt nennt, und in
gesammelten Warnungen und den Zusammenfassungen nach Ruhezeiten, von denen er den
Teil über seine Geräte bekommt. Er bekommt keine Zusammenfassung mit Wazuh-Alarmen
und keine Nachricht eines Workflow-Schritts ohne Geräte, außer der Workflow gehört
zu dieser Organisation. Nimm dafür einen Kanal ohne Grenze.

## Sprache und Zeitzone {#language-and-time-zone}

**Sprache** ist die Sprache, in der die Nachrichten geschrieben sind, und
**Zeitzone** die Zone der Zeiten darin. Leer folgen sie der Standardsprache
und der Zeitzone des Servers. Zwei Kanäle können denselben Alarm an zwei
Teams schicken, einmal auf Deutsch und einmal auf Englisch.

Eine Nachricht sagt im Titel, was passiert ist, etwa „Alarm: Festplatte fast
voll“, dann die Einzelheiten: das Gerät, den Schweregrad, wer um Hilfe
bittet. Ihre letzte Zeile nennt den Server und die Zeit. Ein Knopf oder ein
Tippen auf die Benachrichtigung öffnet den Alarm, das Gerät, das Ticket oder
den Chat in der Konsole. Dieser Link braucht die öffentliche Adresse der
Konsole, dieselbe, auf die ihre Mails verlinken (`PANEL_PUBLIC_URL`, siehe
[Adressen und Ports](/docs/operations/configuration#addresses-and-ports)).

## Kanäle als Empfänger {#channels-as-recipients}

Neben seinen eigenen Ereignissen bekommt ein Kanal Nachrichten von diesen
Stellen:

- **Alarmregeln**: Das Formular der Regel hat **Kanäle** unter
  **Empfänger**. Ein Alarm der Regel geht an diese Kanäle und an jeden Kanal,
  der **Alarm ausgelöst** bekommt, an jeden einmal; siehe
  [Warnungen per E-Mail und an Kanäle](/docs/console/alerts-and-automation#alert-mail).
- **Workflows**: Die Schritte **Warnung senden** und **Nachricht senden**
  gehen an die Kanäle, die im Schritt gewählt sind; siehe
  [Workflows](/docs/console/fleet-tasks#workflows).
- **Hilfeanfragen**: Die Abrechnungseinstellungen haben eine Liste von
  Kanälen für neue Hilfeanfragen; siehe
  [Hilfeanfragen](/docs/console/help-requests#notifications-and-mail).
- **Chat**: Die Chat-Einstellungen haben eine Liste von Kanälen für Personen,
  die auf eine Antwort warten; siehe
  [Chat](/docs/console/chat#mail-when-someone-waits).

Die Listen in den Einstellungen für Hilfeanfragen und Chat haken **Hilfeanfrage
geöffnet** oder **Person wartet im Chat** im Kanal selbst an, sie zeigen also
dasselbe wie seine Ereignisse hier.

Ein ausgeschalteter Kanal bekommt nichts, auch wenn eine Regel oder ein
Schritt ihn nennt. Die Auswahllisten markieren ihn als „ausgeschaltet“.

Die Auswahllisten zeigen auch, worauf ein Kanal begrenzt ist („nur Geräte von
…“). Ein Konto, das nicht serverweit ist, sieht und wählt nur die Kanäle ohne
Grenze und die seiner eigenen Organisationen und Gerätegruppen. Gespeicherte
Regeln und Workflows mit einem anderen Kanal bleiben, wie sie sind. Die Auswahl
zeigt ihn als **Ein Kanal, den du nicht auswählen kannst**, und er bleibt dabei,
bis du den Haken herausnimmst.

## Einen Test senden {#send-a-test}

**Test senden** im Menü der Zeile schickt sofort eine Testnachricht, auch an
einen ausgeschalteten Kanal, und zeigt das Ergebnis: den Status, den
HTTP-Status, mit dem der Dienst geantwortet hat, und den Anfang seiner
Antwort. Ein Test wird einmal versucht und zählt nicht für das Ausschalten des
Kanals. **Zustellprotokoll** im Ergebnis öffnet das Protokoll des Kanals.

## Zustellprotokoll {#delivery-log}

**Zustellprotokoll** im Menü der Zeile listet die neuesten 50 Nachrichten an
den Kanal, 30 Tage lang: **Status**, **Ereignis**, **Versuche**,
**HTTP-Status**, **Letzter Versuch** und **Dauer**. **Aktualisieren** lädt die
Liste neu.

![Das Zustellprotokoll eines Webhooks mit sechs Zustellungen von Ticket erstellt und Ticket kommentiert, die auf den nächsten Versuch warten, und zwei fehlgeschlagenen Tests](shot:settings-integrations-log)

Ein Klick auf eine Zeile zeigt diese Zustellung unter der Liste: den Fehler,
das erste 1 kB der Antwort des Dienstes, den nächsten Versuch und das
Ereignis, das sie trug. **Erneut zustellen** schickt sie in wenigen Sekunden
noch einmal.

Die Status sind **Zugestellt**, **Wartet auf den nächsten Versuch**,
**Fehlgeschlagen** und **Abgebrochen**. Eine Zustellung wird abgebrochen, wenn
ihr Kanal ausgeschaltet oder gelöscht wird, während sie wartet.

## Wenn Zustellungen fehlschlagen {#when-deliveries-fail}

Eine Nachricht, die nicht durchgeht, wird erneut versucht, bis zu 12-mal
insgesamt. Die erste Pause dauert 30 Sekunden und verdoppelt sich jedes Mal,
bis höchstens 6 Stunden. Antwortet ein Dienst mit `Retry-After`, bekommt er
die Pause, um die er bittet, bis höchstens 6 Stunden.

Der Server schaltet einen Kanal selbst aus:

- nach 20 fehlgeschlagenen Versuchen in Folge, die mindestens 6 Stunden
  umfassen, zum Beispiel bei einem Dienst, der einen Tag lang ausfällt. Der
  Status sagt dann **Ausgeschaltet: wiederholt fehlgeschlagen**.
- sofort, wenn der Dienst mit `410 Gone` antwortet, die Adresse also nicht
  mehr existiert. Der Status sagt **Ausgeschaltet: Empfänger nicht mehr da**.

Ein Hinweis oben im Tab nennt jeden Kanal und jeden Webhook, den der Server
ausgeschaltet hat, die Nachrichten, die noch auf ihn warten, werden
abgebrochen, und das Audit-Protokoll hat einen Eintrag. Behebe die Ursache,
etwa einen gelöschten Slack-Webhook, und nimm dann **Einschalten** im Menü der
Zeile.

## Adressen, die der Server ablehnt {#addresses-the-server-refuses}

Der Server prüft jede Adresse, an die er sendet, auch die Adresse, zu der
eine Weiterleitung führt, und worauf ein Name beim Verbinden zeigt. Er lehnt
Loopback-Adressen wie `127.0.0.1` ab, Link-Local-Adressen, Multicast und die
Metadaten-Adressen von Cloud-Anbietern wie `169.254.169.254`. Adressen in
deinem eigenen Netzwerk, etwa ein ntfy- oder Gotify-Server unter `10.0.0.5`,
funktionieren. Adressen beginnen mit `https://` oder `http://`.

## Auf der Kommandozeile {#from-the-command-line}

`neodesk integrations` verwaltet Kanäle wie Webhooks; das `kind` eines Kanals
ist der Dienst (`slack`, `teams`, `discord`, `ntfy`, `gotify`, `pushover`).
Zum Beispiel ein ntfy-Kanal für Alarme:

```bash
neodesk integrations create -f kind=ntfy -f name=On-call -F 'events=["alert.raised"]' -F 'settings={"topic":"<topic>","priority":4}'
```

Setze den Namen des Themas für `<topic>` ein. Die
[Befehlsreferenz](/docs/command-line/reference/integrations) nennt die Felder
jedes Dienstes und die Befehle, die die Kanäle einer Alarmregel setzen.
