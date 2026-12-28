---
title: Webhooks
description: Die Ereignisse des Servers als signiertes JSON an eine Adresse von dir senden, die Signatur prüfen und jede Zustellung im Protokoll sehen.
order: 7
---

Ein Webhook sendet die Ereignisse, die du wählst, an eine Adresse von dir, als
JSON POST, signiert mit einem Geheimnis, das nur der Server und dein Empfänger
kennen. Ein Skript, ein Ticketsystem oder ein Automatisierungswerkzeug kann
dann auf einen Alarm, ein neues Gerät oder eine Hilfeanfrage reagieren. Für
Zwei-Wege-Ticket-Sync mit Zammad nutze ab
NeoDesk Server 4.3.6
[Ticket-Sync](/docs/console/ticket-sync). Webhooks findest du unter **Einstellungen**, **Integrationen und E-Mail**,
**Benachrichtigungskanäle**, im Abschnitt **Webhooks** über den
[Benachrichtigungskanälen](/docs/console/settings/notification-channels). Der
Tab braucht **Servereinstellungen ändern**, das Konten mit den Rollen
Super-Admin und Serveradministrator standardmäßig haben.

![Benachrichtigungskanäle mit drei Webhooks, von denen der Server einen ausgeschaltet hat, und sechs Benachrichtigungskanälen](shot:settings-integrations)

## Einen Webhook hinzufügen {#add-a-webhook}

Klicke auf **Webhook hinzufügen** und fülle aus:

- **Name**: wofür der Webhook ist, höchstens 80 Zeichen.
- **Adresse**: wohin die Ereignisse gehen, beginnend mit `https://` oder
  `http://`. Adressen in deinem eigenen Netzwerk funktionieren; siehe
  [Adressen, die der Server ablehnt](#addresses-the-server-refuses).
- **Ereignisse**: die Ereignisse, die dieser Webhook bekommt, einzeln oder
  gruppenweise angehakt; siehe [Ereignisse](#events).
- **Welche Geräte**: **Alle Geräte**, **Eine Organisation** oder **Eine
  Gerätegruppe**; siehe [Einschränkung](#scope).
- **Eigene Header**: gehen mit jeder Zustellung mit; siehe
  [Eigene Header](#custom-headers).
- **Dateinamen senden**: Dateiübertragungen nennen dann die Datei und ihren
  Ordner; siehe [Dateiübertragungen](#file-transfers).
- **Ein**: Wenn aus, sendet der Server nichts und verwirft die Ereignisse für
  den Webhook.

Klicke auf **Webhook hinzufügen**. Der Server erstellt das
Signaturgeheimnis und zeigt es einmal an, unter **Webhook hinzugefügt: Kopiere
sein Signaturgeheimnis**. Trag es jetzt in deinen Empfänger ein; die Konsole
kann es nicht noch einmal zeigen.

Das Menü der Zeile hat **Ändern**, **Test senden**, **Zustellprotokoll**,
**Neues Geheimnis**, **Ausschalten** oder **Einschalten** und **Löschen**.
Änderungen gelten ab dem nächsten Ereignis.

## So sieht eine Zustellung aus {#what-a-delivery-looks-like}

Jedes Ereignis ist ein POST mit diesem JSON als Body:

```json quoted
{
  "version": 1,
  "delivery_id": "dlv_efc1643f-2847-4b68-a339-b94fbe5f629d",
  "event": {
    "id": "evt_9628bdb3-3e38-4255-8b0e-932f3bd1734d",
    "type": "alert.raised",
    "occurred_at": "2026-11-30T01:02:12.082Z",
    "organization_id": "5ece1b8c-7d7d-4698-a791-8dd054c20b27",
    "device": { "id": "900100031", "name": "reception-03" },
    "subject": "Computer offline",
    "link": "https://desk.example.com/devices?open=900100031",
    "data": {
      "message": "Computer offline: offline_duration = 763560 (gt 600)",
      "metric": "offline_duration",
      "rule_id": "3",
      "rule_name": "Computer offline",
      "severity": "critical",
      "triggered_at": "2026-11-30T01:02:11.928Z",
      "value": 763560
    }
  },
  "server": { "name": "Fernhill IT", "url": "https://desk.example.com" }
}
```

| Feld | Was es enthält |
|---|---|
| `version` | Die Version dieses Formats, heute 1. Neue Felder kommen ohne neue Version; ein Feld, das wegfällt oder umbenannt wird, erhöht sie. |
| `delivery_id` | Die Zustellung. Jeder Versuch derselben Zustellung hat dieselbe ID; **Erneut zustellen** erzeugt eine neue. |
| `event.id` | Das Ereignis. Es bleibt gleich, wenn eine Zustellung erneut zugestellt wird, nimm es also, um Doppelte zu verwerfen. |
| `event.type` | Einer der [Ereignistypen](#events). |
| `event.occurred_at` | Wann es passiert ist: RFC 3339 in UTC mit Millisekunden, wie jede Zeit in der API. |
| `event.organization_id`, `event.device` | Die Organisation und das Gerät, zu denen es gehört, wenn es eines gibt. |
| `event.device.fields` | Die Werte der [Gerätefelder](/docs/console/device-fields) des Geräts, nach Schlüssel, wenn es welche hat. Eingeschränkte Felder fehlen, und ein Webhook einer Organisation bekommt nur die Felder des Servers und seiner eigenen Organisation. Die Werte werden gelesen, wenn die Zustellung rausgeht. Syslog-Ziele mit **Format** JSON bekommen sie auch, Chat-Nachrichten und CEF-Zeilen nicht. |
| `event.subject` | Worum es geht, in wenigen Worten: der Name der Regel, der Titel des Tickets. |
| `event.link` | Der Alarm, das Gerät, das Ticket oder die Seite in der Konsole. Er ist nur dabei, wenn der Server die öffentliche Adresse der Konsole kennt, dieselbe, auf die ihre Mails verlinken (`PANEL_PUBLIC_URL`, siehe [Adressen und Ports](/docs/operations/configuration#addresses-and-ports)). |
| `event.data` | Die Einzelheiten dieser Art von Ereignis. |
| `server` | Der Name des Servers, wie **Einstellungen**, **Erscheinungsbild**, **Branding** ihn setzt, und seine Adresse. |

Die Anfrage trägt diese Header:

| Header | Wert |
|---|---|
| `Content-Type` | `application/json` |
| `User-Agent` | `NeoDesk-Webhooks/1` |
| `X-NeoDesk-Event` | Der Ereignistyp, etwa `alert.raised` |
| `X-NeoDesk-Delivery` | Die ID der Zustellung |
| `X-NeoDesk-Timestamp` | Wann die Anfrage signiert wurde, in Unix-Sekunden |
| `X-NeoDesk-Signature` | `sha256=` und die Signatur in Hex |

Antworte mit einem beliebigen 2xx-Status, um die Zustellung zu bestätigen. Der
Server wartet 15 Sekunden auf die Antwort und behält ihr erstes 1 kB für das
Zustellprotokoll.

## Die Signatur prüfen {#check-the-signature}

Die Signatur ist ein HMAC-SHA256 mit dem Signaturgeheimnis des Webhooks als
Schlüssel, gebildet aus dem Zeitstempel-Header, einem Punkt und dem rohen
Body. Berechne sie genauso, vergleiche in konstanter Zeit und lehne einen
Zeitstempel ab, der mehr als ein paar Minuten abweicht, damit niemand eine
alte Anfrage noch einmal senden kann. In Python:

```python
import hashlib
import hmac
import time


def is_from_neodesk(secret: str, timestamp: str, signature: str, body: bytes) -> bool:
    """timestamp and signature are the X-NeoDesk-Timestamp and X-NeoDesk-Signature headers,
    body the request body exactly as it arrived."""
    if not timestamp.isdigit() or abs(time.time() - int(timestamp)) > 300:
        return False
    mac = hmac.new(secret.encode(), timestamp.encode() + b"." + body, hashlib.sha256)
    return hmac.compare_digest(signature, "sha256=" + mac.hexdigest())
```

Prüfe den Body, bevor du ihn parst: JSON, das geparst und wieder geschrieben
wird, kann in einem Byte abweichen und die Prüfung nicht bestehen.

### Ein neues Geheimnis {#a-new-secret}

**Neues Geheimnis** im Menü der Zeile, oder unter **Ändern** bei **Signatur
und Status**, erstellt ein neues Signaturgeheimnis und zeigt es einmal an.
Das alte funktioniert sofort nicht mehr, und die Zustellungen ab dann sind mit
dem neuen signiert, trag es also gleich in deinen Empfänger ein. Erstelle ein
neues, wenn das Geheimnis verloren gegangen ist oder nach außen gelangt sein
kann.

## Ereignisse {#events}

Wie du diese Ereignistypen mit den NeoDesk-Regeln und dem Decoder an Wazuh weiterleitest, steht unter [Wazuh-Integration](/docs/operations/wazuh).

| Gruppe | Ereignis | Typ |
|---|---|---|
| Alarme | **Alarm ausgelöst** | `alert.raised` |
| | **Alarm bestätigt** | `alert.acknowledged` |
| | **Zusammenfassung der Ruhezeiten** | `alert.summary` |
| Geräte | **Gerät online** | `device.online` |
| | **Gerät offline** | `device.offline` |
| | **Gerät gelöscht** | `device.deleted` |
| | **Geräte-ID geändert** | `device.id_changed` |
| | **Gerät will beitreten** | `device.join_requested` |
| Hilfeanfragen | **Hilfeanfrage geöffnet** | `help_request.opened` |
| | **Hilfeanfrage geschlossen** | `help_request.closed` |
| Tickets | **Ticket erstellt** | `ticket.created` |
| | **Ticket geändert** | `ticket.changed` |
| | **Ticket kommentiert** | `ticket.commented` |
| | **Ticket geschlossen** | `ticket.closed` |
| Fernsitzungen | **Fernsitzung gestartet** | `session.started` |
| | **Fernsitzung beendet** | `session.ended` |
| | **Dateiübertragung** | `session.file_transfer` |
| | **Sicherheitsalarm eines Geräts** | `session.alarm` |
| | **Fernsitzung abgelehnt** | `session.refused` |
| Flottenaufgaben | **Aufgabe gestartet** | `fleet.task_started` |
| | **Aufgabe auf einem Gerät beendet** | `fleet.run_finished` |
| Sicherheit | **Gesperrtes Gerät oder gesperrte Adresse** | `security.address_blocked` |
| | **Gebanntes Gerät wollte sich registrieren** | `security.banned_device` |
| | **Geräteschlüssel passt nicht** | `security.key_mismatch` |
| | **Registrierungen begrenzt** | `security.rate_limited` |
| | **Relay hat eine Verbindung abgelehnt** | `security.relay_refused` |
| | **Neues Gerät** | `security.new_device` |
| | **Beitrittsanfrage wartet** | `security.join_request_waiting` |
| | **Gerätetokens wiederholt abgelehnt** | `security.device_token_refused` |
| | **Höhere Rolle gleich genutzt** | `security.raised_role_used` |
| | **Sitzungen zu vielen Geräten in kurzer Zeit** | `security.session_sweep` |
| | **Erste Aufgabe auf vielen Geräten** | `security.first_fleet_task` |
| | **Die Hash-Kette des Audit-Protokolls ist unterbrochen** | `security.audit_chain_broken` |
| Schnellhilfe | **Rückmeldung zur Schnellhilfe** | `quick_support.feedback` |
| Chat | **Person wartet im Chat** | `chat.waiting` |
| Workflows | **Workflow-Alarm** | `workflow.alert` |
| | **Workflow-Nachricht** | `workflow.message` |
| Wartung | **Wartungsfenster begonnen** | `maintenance.started` |
| | **Wartungsfenster beendet** | `maintenance.ended` |

**Test senden** schickt `webhook.test`, das kein Webhook abonnieren kann.
**Zusammenfassung der Ruhezeiten** kommt, wenn die
[Ruhezeiten](/docs/console/alerts-and-automation#quiet-hours) einer Regel
enden, und listet die Alarme, die sie erfasst haben; sie geht auch an die
Kanäle der Regel. **Wartungsfenster begonnen** und **beendet** kommen mit
jedem Durchgang eines [Wartungsfensters](/docs/console/maintenance-windows);
`held_alerts` im Ende zählt die Alarme, die der Durchgang zurückgehalten hat;
Alarme, die in der Karenzzeit danach zurückgehalten wurden, sind nicht darin.
Die Spalte **Zurückgehaltene Alarme** im Tab **Wartung** zählt beide und kann
deshalb höher sein.
**Workflow-Alarm** und **Workflow-Nachricht** kommen von den Schritten
**Warnung senden** und **Nachricht senden** eines
[Workflows](/docs/console/fleet-tasks#workflows). **Person wartet im Chat**
kommt zur selben Zeit wie die
[Mail, wenn jemand wartet](/docs/console/chat#mail-when-someone-waits), also
nur, solange diese Mail eingeschaltet ist.

Die Daten der Sitzungs-, Flotten- und Sicherheitsereignisse stehen unter
[Sitzungen, Flottenaufgaben und Sicherheit](#sessions-fleet-tasks-and-security).
`neodesk integrations events` listet die Typen, die der Server kennt.

## Sitzungen, Flottenaufgaben und Sicherheit {#sessions-fleet-tasks-and-security}

In `data` dieser Ereignisse sind Textfelder immer da und leer, wenn der Server
sie nicht kennt; eine Zahl, die der Server nicht kennt, fehlt und wird nie
als 0 gesendet. Adressen sind IPv4 oder IPv6 als Text.

### Fernsitzungen {#remote-sessions}

`session.started` kommt einmal pro Verbindung, etwa zehn Sekunden nach dem
Versuch, ein paar Sekunden später, wenn der Server viel zu tun hat, oder
früher, wenn die Sitzung endet. `session.ended` kommt, wenn die Verbindung
endet. Eine zweite Verbindung zwischen denselben zwei Computern ist eine
eigene Sitzung.

Sitzungen, die der Server vor dem Update auf diese Version erfasst hat,
senden nichts, außer einer, die noch offen war: Sie sendet ihr
`session.ended` ohne `session.started`, wenn sie endet.

| Feld | Was es enthält |
|---|---|
| `session_id` | Die Sitzung |
| `from_id`, `from_name` | Das Gerät des Operators und sein Name; beim Web-Client der Konsole ist `from_id` leer und `from_name` Web Remote |
| `from_ip` | Die Adresse des Operators. Beim Web-Client der Konsole ist es die Adresse des Browsers, wie die Konsole sie gesehen hat, nie die des Servers selbst |
| `username` | Das Konto, mit dem sich der Operator angemeldet hat; beim Web-Client der Konsole das Konsolenkonto, das ihn geöffnet hat |
| `transport` | `punch_hole` (erst direkt) oder `request_relay` |
| `kind` | `remote`, `file`, `terminal`, `port_forward` oder `camera` |
| `relay` | Wie der Server die Sitzung weitergeleitet hat: `central` oder `lan` (sein eigenes Relay), `node:<id>` oder `nodes:<a>,<b>` (Relay-Knoten). Leer, wenn er kein Relay vergeben hat; eine direkte Verbindung sieht der Server nicht, deshalb gibt es dafür keinen Wert |
| `unattended` | Was das Gerät gemeldet hat, wie es die Sitzung hereingelassen hat: `yes` beim festen Passwort, `no` bei einem Klick einer Person oder einem Seitenwechsel. `yes` auch, wenn der Server selbst für den Aufrufer bürgt (eine Shell-Sitzung oder ein unbeaufsichtigter Zugriff, den er bestätigt hat). `unknown`, wenn keins davon etwas sagt |
| `recording_id` | Die Aufzeichnung der Sitzung, leer, wenn es keine gibt |
| `target` | Wohin ein TCP- oder Remotedesktop-Tunnel aus Sicht des Geräts führt, zum Beispiel `127.0.0.1:3389`. Leer bei anderen Sitzungen und wenn das Gerät es nicht gemeldet hat: Dafür braucht es eine App, die es meldet, und einen Server, der die Meldungen des Geräts verschlüsselt bekommt |
| `duration_seconds` | Nur `session.ended`: wie lange sie gedauert hat, in Sekunden |
| `connections` | Nur `session.ended` eines Tunnels: wie viele Verbindungen er getragen hat. Fehlt, wenn das Gerät es nicht gemeldet hat |
| `reason` | Nur `session.ended`: `closed`, `relay_closed`, `host_offline` oder `superseded` (der nächste Versuch des Operators hat einen ersetzt, den das Gerät nie bestätigt hat) |

Bei `session.ended` sagen `transport` und `relay`, wie die Sitzung am Ende
lief, etwa wenn ein direkter Versuch auf das Relay ausgewichen ist.

### Dateiübertragungen {#file-transfers}

`session.file_transfer` kommt, wenn das Gerät Dateien meldet, die in einer
Sitzung gesendet oder empfangen wurden.

| Feld | Was es enthält |
|---|---|
| `from_id`, `from_name`, `from_ip` | Das Gerät des Operators, wie das Gerät es gemeldet hat |
| `direction` | `download` (vom Gerät) oder `upload` (zum Gerät) |
| `path`, `file_name` | Der Ordner und die größte Datei, die die Meldung nennt. Leer, außer der Webhook hat **Dateinamen senden** eingeschaltet |
| `file_count` | Wie viele Dateien die Übertragung hatte, wenn die Meldung es sagt |
| `size_bytes` | Die Bytes aller Dateien zusammen, nur wenn die Meldung die Anzahl nennt, jede Datei mit ihrer Größe aufzählt und die Summe genau ist; der Client zählt höchstens zehn Dateien auf |
| `reported_by` | Immer `device` |

Dateinamen sind personenbezogene Daten, deshalb ist **Dateinamen senden**
anfangs aus. Benachrichtigungskanäle bekommen sie nie, und das
Zustellprotokoll zeigt sie nur bei einem Webhook, der den Schalter
eingeschaltet hat. Die Warteschlange behält sie, bis das Ereignis gelöscht
wird, eine vollständige Sicherung der Datenbank enthält sie also.

### Alarme von Geräten {#alarms-from-devices}

`session.alarm` kommt, wenn ein Gerät etwas meldet, das es abgelehnt oder
bemerkt hat. `alarm` ist eines von `ip_not_allowed`, `id_not_allowed`,
`too_many_attempts`, `attempts_in_a_minute`, `too_many_login_attempts`,
`login_attempts_in_a_minute`, `login_attempts_in_an_hour`,
`ipv6_prefix_attempts`, `terminal_login_backoff`,
`terminal_login_concurrency` oder `session_scope_violation`. `details` ist,
was das Gerät dazugeschrieben hat, `from_id` und `from_ip` das Gerät des
Operators, wie das Gerät es gemeldet hat.

`reported_by` ist bei Dateiübertragungen und Alarmen `device`: Das Gerät hat
es gesagt. Der Server hat die ID und die uuid des Geräts geprüft, keine
Signatur, der Inhalt ist also die Aussage des Geräts. `from_ip` ist die
Adresse, die das Gerät genannt hat, nie die Adresse, von der seine Meldung
kam.

### Abgelehnte Sitzungen {#refused-sessions}

`session.refused` kommt, wenn der Server eine Sitzungsanfrage ablehnt: Der
Operator darf nicht, eine Richtlinie hat die Funktion ausgeschaltet
(`feature` nennt sie), oder das Relay wurde nicht gewährt. Ein Gerät, das
offline ist oder die Sitzung selbst ablehnt, zählt nicht dazu. `reason` ist
einer der Gründe der Audit-Aktion **Verbindung abgelehnt** oder
`billing_suspended`, `billing_blocked`, `relay_ticket_rejected`,
`relay_unavailable` und `relay_refused`. Beim Web-Client der Konsole ist
`from_id` leer und `from_ip` die Adresse des Browsers. Eine Adresse bekommt
von jedem Serverprozess pro Grund ein Ereignis in der Minute; `suppressed`
zählt die Ablehnungen, die seit dem letzten ausgelassen wurden.

### Flottenaufgaben {#fleet-tasks}

`fleet.task_started` kommt, wenn ein Durchgang einer
[geplanten Aufgabe](/docs/console/fleet-tasks) beginnt, bevor eines ihrer Geräte
antworten kann.

| Feld | Was es enthält |
|---|---|
| `task_id`, `task` | Die Aufgabe und ihr Name |
| `type` | `script`, `restart`, `update`, `install`, `file_deploy` oder `registry` |
| `batch` | Die Nummer des Durchgangs |
| `started_by` | Das Konto, das ihn gestartet hat, oder der Zeitplan oder Workflow |
| `script_sha256` | Der SHA-256 des Skripts, das der Durchgang sendet, leer bei einer Aufgabe ohne Skript |
| `device_count` | Die Geräte, auf denen der Durchgang begonnen hat, je ein Lauf; ein Lauf, dessen Befehl nicht in die Warteschlange kommt, endet sofort mit `failed` |
| `skipped_count` | Die ausgelassenen Geräte: beim Auflösen der Ziele, noch mit einem früheren Durchgang beschäftigt oder außerhalb des Bereichs der Person, die ihn gestartet hat |

`fleet.run_finished` kommt einmal pro Gerät und Versuch, mit dem Gerät als
`event.device`. Es hat `task_id`, `task` (den Namen beim Ende des Laufs),
`type` und `script_sha256` (was dieser Versuch gesendet hat, auch wenn sich
die Aufgabe seitdem geändert hat), `batch`, `run_id` (den Lauf auf diesem
Gerät), `attempt` (1 beim ersten), `status` (`success`, `failed`, `timeout`,
`unsupported` oder `cancelled`) und `exit_code`, wenn das Gerät einen
geliefert hat, auch 0.

Die Flottenereignisse laufen im Server, bevor sie in die Warteschlange
kommen, ein Server, der im selben Moment anhält, kann also eines verlieren.

### Sicherheit {#security}

- `security.address_blocked`: eine Adresse oder Geräte-ID auf der Sperrliste wollte sich registrieren. `reason` ist `ip_blocked` oder `id_blocked`.
- `security.banned_device`: ein gebanntes Gerät wollte sich registrieren, über irgendeine seiner Verbindungen. `reason` ist `banned`.
- `security.key_mismatch`: der Schlüssel oder die uuid eines Geräts passte nicht zu dem, mit dem es sich registriert hat. `reason` ist `key_mismatch`, `uuid_mismatch` oder `id_change_key_mismatch`.
- `security.rate_limited`: eine Adresse hat die Grenze für Registrierungen überschritten. `reason` ist `registration`.
- `security.relay_refused`: das Relay hat eine Verbindung abgelehnt. `reason` ist `no_server_key`, `connection_limit` oder `unknown_session` beim Relay des Servers, mit `reported_by` `server`. Ein Relay-Knoten meldet die Verbindung eines Clients, die er abgelehnt hat, mit denselben Gründen und der Adresse des Clients, dazu `node_id`, `count` und `reported_by` `node`. Abgelehnte Verbindungen von anderen Knoten kommen ohne Adresse, und `reason` ist `node_no_ticket`, `node_wrong_key`, `node_rate_limited`, `node_handshake` oder `node_bad_frame`. Die Identität des Knotens ist durch seinen Schlüssel bewiesen; seine Zahlen sind seine eigene Meldung.
- `security.new_device`: ein Gerät ist ohne Klick eines Admins hereingekommen. `reason` ist `new_device`.
- `security.join_request_waiting`: eine Beitrittsanfrage wartet seit einer Stunde und wartet noch; `waiting_seconds` sagt, wie lange. `reason` ist `join_request`.
- `security.device_token_refused`: eine Adresse hat immer wieder abgelehnte Gerätetokens geschickt; `count` sagt, wie viele. `reason` ist `limit_reached` oder `limit_reached_many_addresses`, wenn es so viele Adressen waren, dass sie zusammen gezählt werden.
- `security.raised_role_used`: ein Konto hat eine Berechtigung genutzt, die es Minuten vorher durch eine höhere Rolle bekommen hat. `from_role` und `to_role` nennen die Rollen, `reason` die Berechtigung.
- `security.session_sweep`: ein Konto hat innerhalb von `minutes` Minuten Sitzungen zu `device_count` verschiedenen Geräten geöffnet. `reason` ist `many_devices`.
- `security.first_fleet_task`: die erste geplante Aufgabe eines Kontos ging an `device_count` Geräte; `task_id` und `task` nennen sie. `reason` ist `first_task`.
- `security.audit_chain_broken`: die Hash-Kette des Audit-Protokolls ist bei der Kettennummer `seq` unterbrochen. `reason` ist `went_back`, wenn am Ende Einträge fehlen, sonst das, was die [Prüfung](/docs/console/activity#hash-chain) gefunden hat: `changed`, `missing_before`, `out_of_order` oder `account_changed`.

Die letzten vier bemerkt NeoDesk selbst, mit den Schwellenwerten unter
[Ungewöhnliche Aktivitäten](/docs/console/activity#unusual-activity). Die
ersten drei davon nennen das Konto in `user_id` und `username`.

Jedes andere Sicherheitsereignis hat `from_ip`, `reason` und `claimed_id`.
`claimed_id` ist eine Geräte-ID, die die Anfrage genannt, aber niemand
bewiesen hat, deshalb bleiben `event.device` und die Organisation dafür leer.
Nur `security.new_device` hat ein Gerät.

Ablehnungen können so schnell kommen, wie jemand Anfragen schickt, deshalb
sendet jeder Serverprozess pro Typ, Grund und Adresse ein Ereignis in der
Minute, eine IPv6-Adresse zählt mit ihrem /64 und ein Relay-Knoten mit seiner
ID, und insgesamt höchstens 600 in der Minute. Ein Verbund aus drei Servern
kann dreimal so viele senden. Das nächste Ereignis derselben Art sagt in
`suppressed`, wie viele ausgelassen wurden. Eine Art mit ausgelassenen
Ereignissen und nichts danach schickt eine Zusammenfassung: ein Ereignis
desselben Typs mit `"summary": "yes"`, der Zahl in `suppressed`, dem Grund
und nur der Adresse (wenn es eine Adresse ist) oder dem Relay-Knoten, für die
gezählt wurde; normale Ereignisse haben kein `summary`. Hält ein Server an,
sendet er die Zusammenfassungen, die das Budget noch zulässt, und schreibt
ins Log, wie viele er nicht senden konnte; die sind verloren. Neue Geräte und
wartende Beitrittsanfragen sind je ein Ereignis und nicht begrenzt.

## Einschränkung {#scope}

**Welche Geräte** sendet die Ereignisse aller Geräte oder nur die von **Eine
Organisation** oder **Eine Gerätegruppe**. Mit einer Einschränkung werden
Ereignisse ohne Gerät oder Organisation, etwa ein neues Ticket ohne Gerät,
nicht gesendet. Eine Gerätegruppe braucht außerdem ein Gerät, deshalb
erreichen Workflow-Alarme und -Nachrichten, die zu einer Organisation, aber zu
keinem einzelnen Gerät gehören, sie nicht. Audit-Einträge und Anmeldungen
gehen nur an Webhooks mit **Alle Geräte**.

Ein Gerät kann in mehreren Organisationen sein. Seine Ereignisse erreichen dann
die Webhooks jeder davon, und `event.organization_id` nennt die eigene
Organisation des Webhooks.

## Eigene Header {#custom-headers}

**Header hinzufügen** fügt einen Namen und einen Wert hinzu, die mit jeder
Zustellung mitgehen, für einen Empfänger, der ein Token wie `Authorization`
verlangt. Ein Webhook nimmt bis zu 20. Die Werte sind Geheimnisse: Sie werden
verschlüsselt gespeichert und erscheinen unter **Ändern** als `********`; lass
sie so, um sie zu behalten. Header, die NeoDesk oder die Verbindung selbst
setzt, etwa `Content-Type`, `User-Agent`, `Host` und die `X-NeoDesk-`-Header,
können keine eigenen Header sein.

## Test und Zustellprotokoll {#test-and-delivery-log}

**Test senden** schickt sofort ein Ereignis `webhook.test`, auch an einen
ausgeschalteten Webhook, und zeigt, was der Empfänger geantwortet hat. Ein
Test wird einmal versucht und zählt nicht für das Ausschalten des Webhooks.

**Zustellprotokoll** listet die neuesten 50 Zustellungen mit Status,
Ereignis, Versuchen, HTTP-Status, Zeit und Dauer, 30 Tage lang. Ein Klick auf
eine Zeile zeigt den gesendeten Inhalt, die Antwort des Empfängers, den Fehler
und den nächsten Versuch, und **Erneut zustellen** schickt die Zustellung in
wenigen Sekunden noch einmal.

![Das Zustellprotokoll eines Webhooks mit sechs Zustellungen von Ticket erstellt und Ticket kommentiert, die auf den nächsten Versuch warten, und zwei fehlgeschlagenen Tests](shot:settings-integrations-log)

## Wiederholungen und Ausschalten {#retries-and-switching-off}

Eine Zustellung, die fehlschlägt, wird erneut versucht, bis zu 12-mal
insgesamt, nach 30 Sekunden und dann jedes Mal doppelt so lange, bis
höchstens 6 Stunden zwischen zwei Versuchen. Ein Header `Retry-After` in der
Antwort kann eine längere Pause verlangen, bis höchstens 6 Stunden.
Zustellungen, die immer wieder fehlschlagen, enden nach etwa 15 Stunden.

Der Server schaltet einen Webhook nach 20 fehlgeschlagenen Versuchen in Folge
aus, die mindestens 6 Stunden umfassen, oder sofort, wenn der Empfänger mit
`410 Gone` antwortet. Ein Hinweis oben im Tab nennt ihn, die Zustellungen, die
noch warten, werden abgebrochen, und das Audit-Protokoll hat einen Eintrag.
Bring den Empfänger in Ordnung und klicke im Menü der Zeile auf
**Einschalten**.
[Wenn Zustellungen fehlschlagen](/docs/console/settings/notification-channels#when-deliveries-fail)
auf der Seite über Kanäle hat die Einzelheiten; Webhooks und Kanäle teilen sie.

## Adressen, die der Server ablehnt {#addresses-the-server-refuses}

Der Server lehnt Loopback-Adressen ab, Link-Local-Adressen, Multicast und die
Cloud-Metadaten-Adressen wie `169.254.169.254`, und prüft die Adresse, mit der
er sich verbindet, eine Weiterleitung oder ein Name, der auf eine davon zeigt,
wird also auch abgelehnt. Private Adressen, etwa ein Empfänger unter
`10.0.0.20`, funktionieren.

## Auf der Kommandozeile {#from-the-command-line}

`neodesk integrations` hat dieselben Aktionen: `create`, `list`, `show`,
`update`, `delete`, `test`, `deliveries`, `delivery`, `redeliver` und
`rotate-secret`. Zum Beispiel ein Webhook für Alarme und Geräte, die offline
gehen:

```bash
neodesk integrations create -f kind=webhook -f name=Ops -f url=<address> -F 'events=["alert.raised","device.offline"]'
```

Setze die Adresse deines Empfängers für `<address>` ein. Die Antwort enthält
das Signaturgeheimnis, das einzige Mal, dass es gezeigt wird. Siehe die
[Befehlsreferenz](/docs/command-line/reference/integrations).
