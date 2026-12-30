---
title: Wazuh-Agenten und Verteilung
description: Verknüpfe Wazuh-Agenten mit Geräten, installiere den Agenten unter Linux und Windows, verteile ihn, aktualisiere, entferne oder übernimm Agenten.
order: 1
icon: receipt_long
related: /docs/operations/wazuh, /docs/operations/wazuh/device-data, /docs/console/fleet-tasks
---

NeoDesk liest die Agenten einer [Wazuh-Verbindung](/docs/operations/wazuh) und verknüpft jeden mit dem Gerät, auf dem er läuft. Über dieselbe Verbindung kann es den Agenten auf einem Gerät installieren, ihn auf vielen Geräten installiert halten, ihn aktualisieren und wieder entfernen.

## Agenten lesen {#read-the-agents}

Öffne die Verbindung unter **Einstellungen**, **Integrationen und E-Mail**, **Benachrichtigungskanäle**, Abschnitt **Wazuh** und schalte im Block **Wazuh-Agenten** den Schalter **Agenten aus Wazuh synchronisieren** ein. Bei einer neuen Verbindung ist er aus. Die Synchronisierung liest alle 5 Minuten die Agenten des Managers, oder nur die einer Agentengruppe, wenn du sie unter **Wazuh-Agentengruppe** einträgst. Ein Agent, den zwei vollständige Synchronisierungen nicht mehr gefunden haben, gilt als entfernt und bleibt mit seiner Verknüpfung noch 7 Tage gespeichert. Der eigene Agent des Managers (000) wird nie mit einem Gerät verknüpft.

Um den Agenten eines Geräts im Tab **Sicherheit** zu sehen, brauchst du die Berechtigung **Sicherheitsdaten von Geräten sehen**. Super-Admin, Administrator, Serveradministrator und Globaler Administrator haben sie von Anfang an, Operatoren nicht.

## Verknüpfungen zwischen Agenten und Geräten {#links-between-agents-and-devices}

Von sich aus verknüpft NeoDesk einen Agenten nur mit einem Nachweis:

- **Registriert von NeoDesk**: NeoDesk hat den Agenten beim Installieren für dieses Gerät registriert, und Wazuh führt den Agenten noch unter dieser ID mit dieser Registrierungszeit.
- **Wird vom Gerät gemeldet**: Die signierte Meldung des Geräts nennt den Agenten und den Fingerabdruck seines Schlüssels, und beide sind die, die NeoDesk für dieses Gerät ausgegeben hat.

Alles andere ist ein Vorschlag, den eine Person unter **Einstellungen**, **Integrationen und E-Mail**, **Wazuh**, **Verknüpfungsvorschläge** bestätigt oder ablehnt, einzeln oder mehrere auf einmal. Jeder Vorschlag nennt alle Gründe, die zutreffen, den stärksten zuerst:

| Grund | Was übereinstimmt |
|---|---|
| Das Gerät meldet, dass es diesen Agenten ausführt | Das Gerät nennt den Agenten, aber NeoDesk hat ihn nicht registriert, also beweist die Meldung allein nichts |
| Das eigene Label des Agenten nennt dieses Gerät | Das Label `neodesk.device_id` am Agenten. Wer den Computer verwaltet, kann es setzen |
| Der Agentenname enthält die NeoDesk-Geräte-ID | Ein Agentenname der Form `<host>-<device-id>` |
| Die Hostnamen stimmen überein, oder ihre ersten Teile | Der Hostname des Geräts |
| Sie teilen eine IP-Adresse oder eine MAC-Adresse | Adressen von Agent und Gerät; eine MAC-Adresse erst ab Wazuh 4.13 und nie eine lokal verwaltete oder geteilte |

Ein Vorschlag verknüpft nie über Organisationsgrenzen hinweg. **Verknüpfung aufheben** beendet eine Verknüpfung: NeoDesk schlägt dieses Paar nicht mehr vor und lehnt denselben Nachweis ab, bis er sich ändert. Wird ein Gerät gelöscht, umbenannt oder in eine andere Organisation verschoben, folgen seine Verknüpfungen im selben Schritt: Beim Löschen enden sie, eine neue ID behält sie, ein Umzug beendet die der Organisationen, die das Gerät verlässt.

Auf derselben Seite listet **Wazuh-Agenten** jeden Agenten mit seiner Verknüpfung, und **Geräte ohne Agent** listet die Geräte im Bereich der Verbindung, mit denen kein Agent verknüpft ist.

## Gerätefelder, die die Verbindung pflegt {#device-fields-the-connection-keeps}

Kreuze unter **Von dieser Verbindung gepflegte Gerätefelder** an, was die Verbindung als [Gerätefelder](/docs/console/device-fields) schreibt, und wähle **Speichern**. **Status und Version des Wazuh-Agenten** legt die Felder **Wazuh-Agent** (mit **Kein Agent** als Wert), **Wazuh-Agentenversion** und **Wazuh-Agent veraltet** an. Das letzte ist an, wenn der Agent älter als der Manager ist. **Kritische Schwachstellen**, **Schwachstellen mit hohem Schweregrad**, **Punktzahl der Konfigurationsprüfung** und **Seriennummer** kommen aus den [Gerätedaten](/docs/operations/wazuh/device-data). Vor dem Speichern fragt die Konsole nach, weil dann alle, die ein Gerät sehen, diese Werte an ihm sehen.

Solange die Verbindung ein Feld pflegt, kann niemand es bearbeiten oder löschen. Gerätegruppen, Listenspalten, Alarmregeln und Webhook-Inhalte nutzen die Felder wie jedes andere, und die Geräteliste bekommt die Vorauswahlen **Kein Wazuh-Agent**, **Wazuh-Agent getrennt**, **Wazuh-Agent veraltet** und **Kritische Schwachstellen**. Schaltest du die Agenten-Synchronisierung aus, werden die Werte geleert und die Felder bleiben. Nimmst du das Häkchen weg und speicherst, oder löschst du die Verbindung, werden die Werte geleert und das Feld wird ein gewöhnliches Feld. Gerätegruppen und Alarmregeln, die es nutzen, bleiben und sehen ab dann ein leeres Feld.

## Den Agenten auf einem Gerät installieren {#install-the-agent-on-a-device}

Ein Gerät bekommt einen Agenten von NeoDesk, wenn:

- es unter Windows läuft, mit [NeoDesk Headless](/docs/console/servers-without-a-desktop) unter Linux, als [verwalteter Linux-Desktop](/docs/console/fleet-tasks#manage-a-linux-desktop) oder als [verwalteter Mac](/docs/console/companion#manage-a-mac),
- seine installierte NeoDesk-App mit vollen Rechten läuft (der Windows-Dienst als SYSTEM, root unter Linux über Headless oder den Hintergrunddienst von Desktop, der Hintergrunddienst des Companions auf einem Mac) und neu genug ist, um zu melden, dass sie den Agenten-Auftrag annimmt, und
- die Agenten-Synchronisierung der Verbindung eingeschaltet ist.

Öffne im Gerät den Tab **Sicherheit** und wähle **Agent installieren**. Du brauchst **Sicherheitsdaten von Geräten sehen** und **Organisationsgeräte verwalten**. Bei der Verbindung einer Organisation zu einem Wazuh, den sich mehrere Organisationen teilen, kommt der Agent nach seiner ersten Verbindung in die Gruppe der Organisation, und bis dahin zeigt der Tab, dass er wartet ([Verbindungen einer Organisation](/docs/operations/wazuh#connections-of-an-organization)). NeoDesk registriert den Agenten über die Verbindung in Wazuh und schickt dem Gerät dann einen Auftrag. Das Gerät lädt das Paket von Wazuh von packages.wazuh.com, prüft es gegen den SHA-512, den der Server bei Wazuh gelesen hat, installiert es, schreibt den Schlüssel des Agenten, der nur dieses Gerät in seiner versiegelten Heartbeat-Antwort erreicht, und meldet sich, sobald der Agent läuft. Das Gerät nimmt den Auftrag innerhalb eines Tages an. Der Tab zeigt dann den Zustand des Agenten, warum eine Installation fehlschlug oder worauf das Gerät wartet.

Ein Server, der packages.wazuh.com nicht erreicht, nennt seine Pakete selbst in `<data-dir>/wazuh/agent-packages.json`, einer Liste aus `{"os", "arch", "format", "version", "url", "sha512", "size"}` mit HTTPS-Adressen deines eigenen Spiegels. Solange die Datei da ist, liest der Server nichts von Wazuhs Seite.

## Den Agenten verteilen {#roll-the-agent-out}

Der Block **Verteilung des Agenten** auf der Seite der Verbindung hält auf jedem Gerät einen Agenten, das einen haben soll. Er ist aus, bis du ihn einschaltest.

![Der Block Verteilung des Agenten einer Wazuh-Verbindung: eingeschaltet, der letzte Lauf, die Geräte außerhalb der Verteilung und die Einstellungen für Geräte, Version, Gruppen und die Adresse des Managers](https://img.rath.li/neodeskapp/website/docs-wazuh/rollout-light-76719bb7.png "1342x1532")

| Einstellung | Was sie tut |
|---|---|
| **Geräte** | **Alle Geräte des Servers**, **Eine Organisation** oder **Eine Gerätegruppe**. Eine Verbindung einer Organisation nimmt nur deren Geräte. |
| **Version des Agenten** | Leer: die Version des Managers. Eine feste Version darf nicht neuer sein als die des Managers. |
| **Wazuh-Gruppen** | Gruppen, in die neue Agenten kommen, durch Kommas getrennt. Jede muss es in Wazuh geben. |
| Jeden Agenten in **neodesk-<Organisations-ID>** legen | Legt diese Gruppe in Wazuh an, wenn sie fehlt. |
| **Den Agenten eines Geräts aus Wazuh entfernen, wenn das Gerät in NeoDesk gelöscht wird** | Aus, bis du es einschaltest. Siehe [Gelöschte Geräte](#devices-that-are-deleted). |
| **Adresse des Managers für Agenten**, **Port des Managers für Agenten** | Wohin die Agenten sich verbinden. Leer: der Host der API-Adresse und Port 1514. Bei einem Cluster trägst du die Adresse des Workers oder Load Balancers ein, den die Agenten nutzen sollen. |

Alle 15 Minuten vergleicht ein Lauf jedes Gerät im Bereich mit seiner Verknüpfung, seinem letzten Auftrag und seiner letzten Meldung und schickt den Geräten, die abweichen, einen Auftrag: eine Installation, eine Reparatur oder eine Aktualisierung. Aufträge gehen nur an Geräte, die online sind, und höchstens 50 Aufträge der Verbindung zugleich. Ein Gerät, dessen Installation fehlschlug, wartet 1, 4, 12 und danach 24 Stunden bis zum nächsten Versuch. Ein Gerät, das den Agenten nicht annehmen kann (kein Paket für sein System, eine zu alte App, keine Fleet-Aufgaben, außerhalb des Gerätebereichs des Kontos, unter dem die Verteilung läuft), steht mit dem Grund in der Liste und bekommt keinen Auftrag.

Die Verteilung läuft unter dem Konto, das sie zuletzt geändert hat. Dieses Konto braucht **Organisationsgeräte verwalten**, und jeder Lauf prüft das zuerst: Ein Konto, das es nicht mehr gibt, das gesperrt ist oder das die Berechtigung verloren hat, hält die Verteilung an. Ändern dürfen sie Konten mit **Servereinstellungen ändern** und **Organisationsgeräte verwalten**.

**Probelauf** zeigt, was der nächste Lauf täte: wie viele Geräte einen Auftrag bekämen, wie viele warten und warum, und welche außerhalb des Bereichs liegen. Wenn du die Verteilung einschaltest, ihre Geräte erweiterst, ihre Version änderst oder das Entfernen mit dem Gerät einschaltest, fragt die Konsole vorher mit den Zahlen eines Probelaufs dieser Änderung. Antwortet Wazuh nicht, sagt sie, dass sie keine Zahlen hat, und fragt trotzdem.

### Wann die Verteilung anhält {#when-the-rollout-stops}

Die Verteilung hält von selbst an, wenn mehr als ein Zehntel der ersten Ergebnisse der letzten 50 Geräte fehlgeschlagen ist, sobald zehn Geräte ein Ergebnis haben (oder alle Geräte im Bereich, wenn es weniger sind). Jedes Gerät zählt einmal, mit seinem ersten beendeten Auftrag, seit die Verteilung eingeschaltet, fortgesetzt oder in Geräten, Version oder Gruppen geändert wurde. Weitere Versuche eines Geräts, das schon scheiterte, zählen nicht, ebenso wenig ein Gerät, das eingeschlafen ist, bevor es seinen Auftrag abgeholt hat: Es bekommt einen neuen, sobald es wieder online ist. Ein Halt nennt, wie viele fehlschlugen und den häufigsten Grund, löst einen NeoDesk-Alarm aus und schickt keinen Auftrag mehr, bis jemand die Ursache behebt und **Fortsetzen** wählt.

Der Grund `agents_sync_off` heißt, dass die Agenten-Synchronisierung der Verbindung aus ist: Dann lehnt NeoDesk jede Installation, Übernahme und Aktualisierung ab, von Hand und in der Verteilung, und der Tab **Sicherheit** verlinkt den Schalter. `registration_pending` ist kein Fehlschlag: NeoDesk war noch dabei, seine eigene frühere Registrierung des Geräts in Wazuh zu entfernen, und der nächste Lauf versucht es erneut. Dasselbe gilt für `busy`, einen anderen Agenten-Auftrag des Geräts, der noch offen war.

## Aktualisieren {#upgrade}

Die Verteilung aktualisiert die Agenten, die NeoDesk verwaltet und die älter sind als die gewünschte Version, nie über die des Managers hinaus. Sie fragt dafür Wazuhs eigenes Upgrade-Modul, in Paketen von bis zu 100 Agenten, und verfolgt die Aufgaben jede Minute. Ein Agent, den Wazuh nicht aktualisieren konnte, wird einen Lauf später noch einmal angefragt; danach installiert das Gerät das Paket darüber. **Agent aktualisieren** im Tab **Sicherheit** macht dasselbe für ein Gerät, dessen Agent verbunden und älter als die gewünschte Version ist. Der Agent startet neu.

## Entfernen {#remove}

**Agent entfernen** schickt dem Gerät einen Auftrag, der den Agenten mit seiner Konfiguration deinstalliert. Erst wenn das Gerät antwortet, dass der Agent weg ist, löscht NeoDesk ihn in Wazuh, und nur, wenn er noch mit diesem Gerät verknüpft ist und darüber verwaltet wird. Die Alarme des Agenten bleiben in Wazuh. Danach lässt die Verteilung das Gerät in Ruhe, bis jemand den Agenten wieder installiert.

## Einen fremd installierten Agenten übernehmen {#take-over-an-agent-someone-else-installed}

Einen Agenten, den NeoDesk nicht installiert hat, lässt die Verteilung in Ruhe. **Von NeoDesk verwalten lassen** im Tab **Sicherheit** übernimmt einen verknüpften Agenten, den das Gerät meldet. Das Gerät ergänzt die Konfiguration des Agenten um den Teil von NeoDesk und startet den Agenten neu:

- die Labels `neodesk.device_id`, `neodesk.url` und `neodesk.org`
- die Anmeldung über Port 1515 ausgeschaltet
- die [Audit-Datei des Geräts](/docs/operations/device-audit-file), die der Agent liest
- die [Richtlinie der Client-Prüfung](/docs/operations/wazuh/client-checks), wenn sie eingeschaltet ist

Unter Windows können danach nur SYSTEM und Administratoren den Schlüssel und die Konfiguration des Agenten lesen. Der Agent behält seinen Schlüssel, seine Registrierung und seinen Manager; NeoDesk installiert ihn nicht neu. NeoDesk nimmt die Übernahme nur an, wenn das Gerät beweist, dass es den Schlüssel hat, den Wazuh für diesen Agenten führt. Danach aktualisiert NeoDesk den Agenten und kann ihn entfernen, und eine Isolierung lässt die eigenen Manager des Agenten erreichbar.

## Gelöschte Geräte {#devices-that-are-deleted}

Löschst du ein Gerät in NeoDesk, enden seine Verknüpfungen, seine Vorschläge und die Daten des Agenten in NeoDesk. Der Agent und seine Alarme bleiben in Wazuh, außer wenn **Den Agenten eines Geräts aus Wazuh entfernen, wenn das Gerät in NeoDesk gelöscht wird** eingeschaltet ist, die Verteilung nicht aus ist, das Gerät in ihrem Bereich war und NeoDesk diesen Agenten verwaltet. Dann löscht NeoDesk den Agenten in Wazuh, nachdem es geprüft hat, dass Wazuh diese Registrierung noch führt. Ein Agent, den jemand anderes installiert und NeoDesk nie übernommen hat, bleibt immer.

## Grenzen {#limits}

- Für Linux-Geräte mit rpm-Paketen bietet NeoDesk den Agenten von Wazuh 4.10.5 nicht an: Das Paket auf Wazuhs Seite passt nicht zu der Prüfsumme, die Wazuh dafür veröffentlicht. Lege für diese Geräte eine andere Version fest.
- Ein Mac, der nicht verwaltet ist, und NeoDesk Desktop auf einem Mac bekommen keinen Agenten von NeoDesk. Installiere ihn dort selbst und verknüpfe ihn, oder lass einen Vorschlag ihn verknüpfen.
- Ein Agent, den ein Gerät installiert, den Wazuh aber nie verbunden sieht, bleibt bis zu einer Stunde **Installiert, wartet darauf, dass Wazuh ihn verbunden sieht** und zählt danach wieder als fehlend.
