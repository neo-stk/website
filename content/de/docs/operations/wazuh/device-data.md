---
title: Wazuh-Daten an einem Gerät
description: Wazuh-Alarme, Schwachstellen, Konfigurationsprüfungen und Inventar eines Geräts in NeoDesk, und NeoDesk-Alarme und Tickets aus Wazuh-Alarmen.
order: 2
icon: receipt_long
related: /docs/operations/wazuh, /docs/operations/wazuh/agents, /docs/console/alerts-and-automation
---

Sobald ein Wazuh-Agent [mit einem Gerät verknüpft](/docs/operations/wazuh/agents#links-between-agents-and-devices) ist, zeigt NeoDesk im Tab **Sicherheit** im Seitenbereich des Geräts, was Wazuh über das Gerät weiß. Den Tab gibt es, solange die Agenten-Synchronisierung einer Verbindung läuft, für Konten mit **Sicherheitsdaten von Geräten sehen**.

## Der Tab Sicherheit {#the-security-tab}

![Der Tab Sicherheit eines Geräts: der Agent über seine Verbindung, von jemand anderem installiert und so gelassen, die Angaben zum verknüpften Agenten und „Wazuh active response“, Alarme nach Stufe, Schwachstellen, die Punktzahl der Konfigurationsprüfung mit dem Hinweis, dass die Ergebnisse der Prüfung des NeoDesk-Clients nach dem nächsten Scan des Agenten folgen, und das Inventar](https://img.rath.li/neodeskapp/website/docs-wazuh/security-light-b0c555b8.png "1120x3120")

Für jeden verknüpften Agenten zeigt der Tab:

- **Den Agenten**: seine ID, seinen Zustand, seine Version (markiert, wenn sie älter ist als die des Managers), Agentengruppen, letzten Kontakt, wie und von wem er verknüpft wurde, und die Verbindung. **In Wazuh öffnen** öffnet das Dashboard, wenn die Verbindung eine Dashboard-Adresse hat. Hier liegen auch [Installieren, Aktualisieren, Entfernen und Übernehmen](/docs/operations/wazuh/agents#install-the-agent-on-a-device) des Agenten.
- **Alarme**: die Alarme, die NeoDesk für das Gerät importiert hat, nach Stufe gezählt für die letzten 24 Stunden und 7 Tage, und die Liste. Niedrig sind die Stufen 0 bis 6, mittel 7 bis 11, hoch 12 bis 14 und kritisch ab 15. Eine Zeile zählt wiederholte Alarme („3-mal“) und sagt, ob eine NeoDesk-Alarmregel daraus etwas ausgelöst hat.
- **Schwachstellen**: Anzahl nach Schweregrad, der schwerste Fund und die letzte Erkennung, und die Liste, höchster Schweregrad zuerst. Braucht Wazuh ab 4.8 und den Indexer-Zugang.
- **Konfigurationsprüfungen**: die Punktzahl, also die niedrigste Punktzahl der Richtlinien des Agenten, den letzten Scan und für jede Richtlinie ihre Prüfungen mit Ergebnis, Begründung und Abhilfe. Die [Prüfung des NeoDesk-Clients](/docs/operations/wazuh/client-checks) erscheint hier als eine dieser Richtlinien.
- **Inventar**: Seriennummer, Netzwerkkarten mit ihren MAC-Adressen, installierte Pakete und Windows-Hotfixes, ab Wazuh 4.13. Benutzer, Dienste und Browser-Erweiterungen brauchen Wazuh 4.14.

In den Details eines Alarms öffnet **In Wazuh öffnen** genau diesen Alarm im Discover des Dashboards, wenn die Verbindung eine Dashboard-Adresse hat.

Die Listen laden erst, wenn du sie öffnest, und werden nie regelmäßig abgefragt. NeoDesk liest nur die Daten des eigenen Managers des Agenten, auch wenn sich mehrere Manager einen Indexer teilen.

### Woher die Daten kommen {#where-the-data-comes-from}

Der Block **Gerätedaten aus Wazuh** auf der Seite der Verbindung hat je einen Schalter für Schwachstellen, Konfigurationsprüfungen und Inventar. Sie sind eingeschaltet und lesen nur, solange die Agenten-Synchronisierung läuft. Schwachstellen und Inventar kommen alle 30 Minuten aus dem Indexer. Konfigurationsprüfungen kommen einmal am Tag je Agent über die API. Einen Agenten, für den Wazuh noch kein Scan-Ergebnis hat, fragt NeoDesk nach einer Stunde erneut, danach seltener bis einmal am Tag. **Jetzt lesen** in diesem Block liest die wartenden Agenten sofort, im Rahmen des Anfragebudgets der Verbindung.

Die Widgets **Geräte mit den schwerwiegendsten Schwachstellen**, **Wazuh-Alarme nach Stufe** und **Wazuh-Abdeckung** bringen dieselben Daten aufs Dashboard. **Wazuh-Abdeckung** zählt die Geräte der Verbindung, die in den Einstellungen des Widgets gewählt ist. Bei Konten mit **Sicherheitsdaten von Geräten sehen**, aber ohne **Servereinstellungen ändern**, zählt es die Geräte, die sie sehen dürfen, über alle Verbindungen und jedes nur einmal.

## Alarme importieren {#import-alerts}

Alarme kommen aus dem Indexer von Wazuh. Öffne die Verbindung unter **Einstellungen**, **Integrationen und E-Mail**, **Benachrichtigungskanäle**, Abschnitt **Wazuh**, trage Adresse und Zugang des Indexers ein und schalte unter **Alarme aus Wazuh** den Schalter **Alarme importieren** ein. Bei einer neuen Verbindung ist er aus.

| Einstellung | Standard | Was sie tut |
|---|---|---|
| **Niedrigste Stufe** | 7 | Alarme unter dieser Wazuh-Stufe werden nicht gelesen. 0 bis 16. |
| **Aufbewahrung in Tagen** | 30 | Ältere importierte Alarme werden gelöscht, und die ältesten, sobald eine Verbindung 200.000 hält. 1 bis 365 Tage. |
| **Stunden rückwirkend beim Einschalten** | 0 | Alarme aus bis zu 24 Stunden vor dem Einschalten werden mitgelesen. Sie werden gespeichert und lösen nie einen NeoDesk-Alarm aus. |
| **Fenster für erneutes Lesen** | 60 | Wie viele Minuten zurück der Leser noch einmal nach Alarmen sucht, die der Indexer spät aufgenommen hat. 1 bis 1440. |

Der Leser läuft alle 15 Sekunden und liest nur den eigenen Manager der Verbindung. Ein Alarm, der den Indexer später als das Fenster für erneutes Lesen nach seiner eigenen Zeit erreicht, wird verpasst. Wiederholte Alarme einer Wazuh-Regel auf einem Agenten, höchstens 60 Sekunden auseinander, werden für bis zu zehn Minuten zu einer Zeile; nur der erste davon kann einen NeoDesk-Alarm auslösen.

Der Block sagt in einem Satz, was der Leser tut: aus, kein Indexer, wartet auf die Agenten-Synchronisierung, aktuell, im Rückstand (das Anfragebudget der Verbindung reicht nicht für die eingehenden Alarme), liest verspätet nach, oder angehalten mit dem Grund. **Jetzt lesen** liest sofort. **Importierte Alarme anzeigen** öffnet **Einstellungen**, **Integrationen und E-Mail**, **Wazuh**, **Importierte Wazuh-Alarme**: alle Alarme, die NeoDesk aus Wazuh gelesen hat, auch die von Agenten ohne verknüpftes Gerät, mit Filtern. Diese Seite braucht **Servereinstellungen ändern**.

Eine Verbindung einer Organisation importiert nur die Alarme ihrer eigenen Agenten. Sie braucht die Agenten-Synchronisierung und ihre Agentengruppe (oder **Den ganzen Wazuh**, siehe [Verbindungen einer Organisation](/docs/operations/wazuh#connections-of-an-organization)) und liest nichts, bevor eine Agenten-Synchronisierung fertig ist.

### Alarme zu NeoDesks eigenen Ereignissen {#alerts-about-neodesks-own-events}

Wenn NeoDesk auch [seine Ereignisse an Wazuh sendet](/docs/operations/wazuh#send-events), betreffen manche Wazuh-Alarme genau diese. NeoDesk speichert sie und markiert sie mit **Zu NeoDesk-Ereignissen**. Ein Alarm zu einem Ereignis dieses Servers löst nie einen NeoDesk-Alarm aus, egal was eine Regel sagt, damit nichts über Wazuh im Kreis läuft. Alles, was NeoDesk aus einem Wazuh-Alarm auslöst, und was daraus folgt (das Ticket, seine Audit-Einträge), geht nicht an Wazuh.

Das gilt für die Ereignisse einer Wazuh-Verbindung. Ein [Syslog-Ziel](/docs/operations/siem-forwarding), das du selbst auf einen Wazuh-Manager richtest, ist ein gewöhnliches Ziel: Es bekommt auch diese Alarme, also nimm **Alarm ausgelöst** aus seinen Ereignissen.

## NeoDesk-Alarme aus Wazuh-Alarmen {#neodesk-alerts-from-wazuh-alerts}

Lege unter **Warnungen und Automatisierung**, **Alarmregeln** eine Regel mit der Bedingung **Wazuh-Alarm** an. Sie passt auf importierte Alarme nach:

- **Niedrigste Wazuh-Stufe**
- **Regelgruppen**, **Wazuh-Regel-IDs** und **MITRE-ATT&CK-IDs**, jeweils durch Kommas getrennt; leer passt auf alle. Eine MITRE-Technik passt auch auf ihre Untertechniken.
- den Geräten, wie bei jeder Regel

Drei Schalter erweitern sie:

- **Auch Alarme von Agenten ohne verknüpftes Gerät**: Ein solcher Alarm hat kein Gerät, also hält ihn kein Wartungsfenster auf und seine Abklingzeit zählt je Wazuh-Agent.
- **Auch Alarme zu Ereignissen anderer NeoDesk-Server**: aus, bis du es einschaltest.
- **Ticket öffnen**: Jeder Alarm, den die Regel sendet, öffnet ein Ticket an seinem Gerät, einmal je Alarm und Regel. Ein Alarm ohne Gerät öffnet keins.

Ein passender Alarm geht wie jeder Alarm an die Empfänger der Regel: E-Mail und [Benachrichtigungskanäle](/docs/console/settings/notification-channels) innerhalb der Organisation des Alarms. Nach einem Alarm löst die Regel für dasselbe Gerät (oder denselben Agenten) und dieselbe Wazuh-Regel nichts aus, bis ihre Abklingzeit endet; ein Alarm einer anderen Wazuh-Regel löst weiterhin einen aus. Eine Zeile, die die Abklingzeit zurückgehalten hat, sagt das. Bei einem Alarm, den das erneute Lesen verspätet gefunden hat, zählt die Abklingzeit ab dem Zeitpunkt des Alarms und hält so keinen auf, der gerade erst ankommt.

**Höchstens Alarme pro Stunde** ist die Bremse der Regel, standardmäßig 60: Eine Regel, die innerhalb einer Stunde mehr auslöst, pausiert und löst einen Alarm darüber aus. Sie pausiert nur für die Wazuh-Verbindung und die Organisation, aus denen die Alarme kommen; Alarme von anderen lösen weiter aus. Die Pause dauert, bis jemand die Regel fortsetzt.

Wenn eine Verbindung zum ersten Mal Alarme importiert, legt NeoDesk die Regel **Wazuh-Alarm ab Stufe 12** an: kritisch, für jedes Gerät und für Agenten ohne verknüpftes Gerät, mit 15 Minuten Abklingzeit und ohne Empfänger. Ergänze Empfänger oder ändere sie, wie du willst; gelöscht kommt sie nicht wieder.

Eine Regel vom Typ Wazuh-Alarm kann auch [Reaktionen](/docs/operations/wazuh/response#rules-and-workflows) am Gerät des Alarms auslösen, und ein Workflow kann mit einem Wazuh-Alarm starten.

## Grenzen {#limits}

- Alarme, die den Indexer später als das Fenster für erneutes Lesen erreichen, werden nicht gelesen. Wazuhs Alarmdokumente tragen keine Indexierungszeit, deshalb kann NeoDesk sie danach nicht finden.
- Die Liste aller importierten Alarme braucht **Servereinstellungen ändern**. Konten mit nur **Sicherheitsdaten von Geräten sehen** sehen die Alarme der Geräte, die sie sehen dürfen.
