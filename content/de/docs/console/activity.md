---
title: Aktivität und Audit-Protokoll
description: Das Audit-Protokoll, die Ereignisse des Servers, die Sicherheitsprüfungen, Berichte, App-Nutzung und Abrechnung, und wer sie sehen darf.
order: 8
---

Diese Seite behandelt, was die Konsole und der Server aufgezeichnet haben: wer was getan hat, was der Server selbst protokolliert hat, welche Sicherheitsprüfungen der Server besteht, Berichte, die du erstellen und aufbewahren kannst, welche Apps auf Geräten genutzt werden, und die Abrechnung. Im Menü liegen sie unter **Verwalten**: **Berichte und Protokoll** hat **Berichte**, **Audit-Protokoll** und **Server-Ereignisse**, **Überwachung** hat **Sicherheitsprüfungen** und **App-Nutzung**, und **Abrechnung** ist ein eigener Eintrag.

## Wer es sehen darf {#who-can-see-it}

**Audit-Protokoll**, **Sicherheitsprüfungen**, **Berichte** und **App-Nutzung** brauchen die Berechtigung, das Audit-Protokoll anzusehen. Standardmäßig haben sie Konten mit den Rollen Super-Admin, Serveradministrator, Globaler Administrator und Betrachter; Konten mit der Rolle Remote-Operator nicht. **Abrechnung** braucht die Berechtigung, die Abrechnung anzusehen, die Konten mit den Rollen Super-Admin und Globaler Administrator standardmäßig haben. Ein Administrator kann beides ändern und einem Konto ganze Bereiche ausblenden; siehe [Benutzer und Rollen](/docs/people/users-and-roles).

## Audit-Protokoll {#audit-log alias=security-and-audit,your-sessions}

Das Audit-Protokoll hat drei Tabs: **Audit-Protokoll** und **Server-Ereignisse** unter **Verwalten**, **Berichte und Protokoll**, und **Protokoll-Weiterleitung** unter **Einstellungen**, **Integrationen und E-Mail**. Jeder Tab lädt, wenn du ihn zum ersten Mal öffnest. Das Audit-Protokoll lädt alle 30 Sekunden neu, solange es auf dem Bildschirm ist, und **Aktualisieren** auf den ersten beiden Tabs lädt sie sofort.

![Das Audit-Protokoll, eingegrenzt auf Einstellungen und Server: neue SIEM-Ziele, die E-Mail-Einstellungen und die längere Aufbewahrung, jeweils mit Zeit](shot:security-audit)

### Tab Audit-Protokoll {#audit-log-tab}

Jede Aktion, die Personen in dieser Konsole ausgeführt haben: Anmeldungen, Sperren, Genehmigungen und Änderungen an Geräten, Personen und Einstellungen.

| Spalte | Zeigt |
|---|---|
| **Wann** | Datum und Uhrzeit, auf die Sekunde genau |
| **Wer** | Das Konto, das die Aktion ausgeführt hat |
| **Aktion** | Was getan wurde, zum Beispiel „Angemeldet“ oder „Gerätegruppen geändert“ |
| **Gerät** | Die ID des Geräts, wenn es bei der Aktion um ein Gerät ging |
| **Details** | Mehr zur Aktion. Lange Details werden nach zwei Zeilen abgeschnitten; **Alles anzeigen** zeigt sie ganz |
| **IP-Adresse** | Die Adresse, von der die Anfrage kam |

Tippe in **Nach Person, Aktion, Gerät oder Details suchen**, um Einträge zu finden, oder grenze die Liste mit **Anzeigen** ein:

- **Alle Aktionen**
- **Sperren und Entsperren**
- **Anmeldungen und Sitzungen**
- **Fehlgeschlagene Anmeldungen**
- **Geräte und Registrierung**
- **Personen und Rollen**
- **Einstellungen und Server**

Der Tab lädt die neuesten 2.000 Einträge und zeigt 50 pro Seite. Suche und Filter landen in der Adressleiste, sodass du eine gefilterte Ansicht teilen oder als Lesezeichen speichern kannst.

**CSV exportieren** lädt jeden Eintrag herunter, der zu Suche und Filter passt, nicht nur die 2.000, die der Tab lädt, als `audit-log-2026-12-02.csv`, benannt nach dem Tag in der Zeitzone des Servers. Die Datei hat die Spalten `id`, `time`, `username`, `name`, `action`, `details` und `ip_address`, mit Zeiten in UTC wie in der API (`2026-12-02T14:03:05.123Z`). Der Export ist selbst ein Eintrag im Audit-Protokoll, mit der Zahl der exportierten Einträge.

Die Konsole ersetzt Passwörter, Secrets, Tokens und Schlüssel in den Details durch drei Sternchen, bevor sie die Einträge speichert. Jeder Eintrag wird beim Schreiben in eine [Hash-Kette](#hash-chain) versiegelt, und Einträge, die älter als die [Aufbewahrung](#retention) sind, werden gelöscht, nach 90 Tagen, wenn du nichts änderst.

#### Was ein Konto sieht, das nur einen Teil der Geräte sieht

Ein Konto, das [nur einen Teil der Geräte sieht](/docs/people/users-and-roles#which-devices-a-user-sees), bekommt die Einträge zu seinen Geräten, seine eigenen Aktionen und die Einträge zu seinem Konto. Das gilt für das Audit-Protokoll, die Server-Ereignisse, den Export, die Berichte, die API und die Kommandozeile. Auch die Zahlen zählen nur diese Einträge.

- Wer sich mit einem seiner Geräte verbunden hat, steht vollständig da. Eine Sitzung von einem seiner Geräte zu einem anderen steht nur da, wenn das Konto sie selbst gestartet hat.
- Ein Eintrag zu mehreren Geräten auf einmal fehlt, ebenso die Einträge eines gelöschten Geräts, außer das Konto hat sie selbst ausgelöst.
- Einträge aus der Zeit vor dem Update auf 4.3.2 nennen ihr Gerät nur im Text. Sie sehen nur Konten, die alle Geräte sehen.

### Server-Ereignisse {#server-events}

Ereignisse, die der Server selbst aufzeichnet, 25 pro Seite. **Anzeigen** grenzt sie auf eine Art ein: **Fehlgeschlagene Anmeldungen**, **Anmeldungen**, **Gerät gesperrt**, **Gerät entsperrt**, **Adresse blockiert**, **Gerät freigegeben**, **Konfiguration geändert** oder **API-Schlüssel erstellt**. Die Spalten sind **Wann**, **Aktion**, **Auslöser**, **Ziel** und **Details**.

**Auslöser** nennt, wer gehandelt hat: bei einer Aktion in der Konsole das Konto, sonst das Konto oder den API-Schlüssel, mit dem der Server aufgerufen wurde, sonst die Adresse, von der die Anfrage kam, etwa bei einer Anmeldung oder einem Gerät.

Erlaubt ein Administrator eines Computers [deinem Server dort volle Rechte](/docs/console/fleet-tasks#who-allowed-the-server) oder nimmt er das zurück, meldet der Computer das, und es steht ebenfalls hier.

Der Server speichert diese Ereignisse in seiner Datenbank, sie bleiben also über Neustarts erhalten, und löscht sie nach derselben [Aufbewahrung](#retention) wie das Audit-Protokoll. Über der Tabelle zeigt ein Diagramm die Ereignisse pro Tag für die letzten 14 Tage, sobald die Ereignisse so weit zurückreichen; bis dahin sagt ein Satz, welchen Zeitraum sie abdecken.

Deine eigenen Anmeldungen an der Konsole stehen auf [Ihr Konto](/docs/people/your-account) unter **Angemeldete Geräte**.

### Weiterleitung {#forwarding}

Wie lange das Audit-Protokoll und die Server-Ereignisse aufbewahrt werden, die Prüfung der Hash-Kette des Audit-Protokolls, ab wann NeoDesk [ungewöhnliche Aktivitäten](#unusual-activity) meldet, und die SIEM-Ziele, die jeden Eintrag als Kopie bekommen. Das Menü zeigt sie als **Einstellungen**, **Integrationen und E-Mail**, **Protokoll-Weiterleitung** Konten, die das Audit-Protokoll ansehen und die Konfiguration des Servers ändern dürfen. **Aufbewahrung** und **Hash-Kette** sieht jeder, der das Audit-Protokoll ansehen darf und die Adresse der Seite öffnet; die Aufbewahrung ändern, **Ungewöhnliche Aktivitäten** und **SIEM-Ziele** brauchen die Berechtigung, die Konfiguration des Servers zu ändern, die Konten mit den Rollen Super-Admin und Serveradministrator standardmäßig haben.

![Der Tab Protokoll-Weiterleitung: das Audit-Protokoll 365 Tage aufbewahrt, eine vollständige Hash-Kette mit Nummer und Hash des letzten Eintrags und SIEM-Ziele über TLS, TCP und UDP](shot:audit-forwarding)

#### Aufbewahrung {#retention}

**Audit-Protokoll und Server-Ereignisse aufbewahren für** stellt eine Aufbewahrung für beide ein: 0 bis 3650 Tage, standardmäßig 90. Bei 0 bleiben sie, bis jemand sie löscht. Einmal pro Stunde löscht der Server, was älter ist. Er löscht nur die ältesten Einträge und behält Nummer und Hash des letzten gelöschten, sodass die Hash-Kette prüfbar bleibt. Eine Änderung schreibt den Audit-Eintrag „Aufbewahrung des Audit-Protokolls geändert“.

Die Aufbewahrung gilt nur für das Audit-Protokoll und die Server-Ereignisse. Verbindungseinträge, App-Nutzung und die übrigen Aufzeichnungen behalten ihre eigenen Fristen; siehe [Wie lange Einträge aufbewahrt werden](/docs/operations/monitoring#how-long-records-are-kept).

Mit der Kommandozeile:

```bash
neodesk audit retention
neodesk audit retention-set --days 365
```

`neodesk audit retention-set --days 0` behält alles.

#### Hash-Kette {#hash-chain}

Jeder Audit-Eintrag wird beim Schreiben versiegelt: Er bekommt die nächste Kettennummer, den Hash des Eintrags davor und seinen eigenen SHA-256-Hash über seinen Inhalt und diesen Hash. Ändert oder entfernt jemand einen Eintrag in der Datenbank, passen die Einträge nicht mehr zusammen, und die Prüfung findet den ersten, der nicht passt. Einträge, die auf anderem Weg in die Datenbank kamen, etwa aus einer älteren Sicherung, versiegelt der Server in der Reihenfolge ihrer ID, sobald er den nächsten Eintrag schreibt.

**Audit-Protokoll prüfen** braucht die Berechtigung **Hash-Kette des Audit-Protokolls prüfen**, die die Admin-Rollen haben. Die Prüfung geht die Kette vom ältesten Eintrag, den die Aufbewahrung übrig gelassen hat, bis zum neuesten durch. Passt jeder Eintrag, sagt die Prüfung, wie viele sie geprüft hat, und zeigt **Nummer des letzten Eintrags** und **Hash des letzten Eintrags**. Notiere beides außerhalb von NeoDesk: Kommt eine spätere Prüfung mit demselben Hash an derselben Nummer vorbei, ist belegt, dass die Einträge bis dahin nicht umgeschrieben wurden.

Passt ein Eintrag nicht, nennt **Die Hash-Kette ist unterbrochen** ihn mit seiner ID und Kettennummer und dem Grund:

| Grund | Bedeutung |
|---|---|
| Nach dem Versiegeln geändert | Der Inhalt des Eintrags passt nicht mehr zu seinem Hash |
| Der Eintrag davor fehlt oder wurde ersetzt | Ein Eintrag davor wurde entfernt, oder die Kettennummer überspringt eine |
| Nennt ein anderes Konto | Der Eintrag nennt ein anderes Konto als beim Schreiben. Ein inzwischen gelöschtes Konto zählt nicht |
| Die Kettennummer wiederholt sich oder springt zurück | Die Kettennummer des Eintrags liegt nicht hinter der davor |

Die Hashes nutzen keinen geheimen Schlüssel. Wer in die Datenbank schreiben kann, könnte also einen Eintrag und jeden Hash danach neu berechnen. Das fällt nur gegen eine Kopie außerhalb der Datenbank auf: die Nummer und den Hash, die du notiert hast, oder die Hashes, die ein SIEM mit jedem Eintrag bekommen hat. Siehe [Weiterleitung an ein SIEM](/docs/operations/siem-forwarding).

Jede Prüfung schreibt den Audit-Eintrag „Audit-Protokoll geprüft“ mit ihrem Ergebnis. Mit der Kommandozeile:

```bash
neodesk audit verify
```

Eine vollständige Kette:

```text quoted
anchor.hash:
anchor.seq: 0
checked: 102
first_seq: 1
head.hash: 335fac18e814b69a534e151f850712df2be729d9180b82b63084e50b33a057bf
head.seq: 102
last_seq: 102
ok: true
sealed: 0
```

`head` ist der neueste Eintrag und `anchor` der letzte, den die Aufbewahrung gelöscht hat, 0, solange sie keinen gelöscht hat. Nach einem [Restlos löschen](/docs/people/users-and-roles#export-or-erase-a-persons-data) eines Kontos behalten die Einträge, die es umgeschrieben hat, ihren Platz in der Kette und sind markiert: Die Prüfung zählt sie als `redacted` und prüft ihren Platz, nicht ihren Inhalt, sodass die Kette vollständig bleibt. Bei einer unterbrochenen Kette endet der Befehl mit dem Exit-Code 6 und dem Satz, der den Eintrag nennt, sodass eine geplante Prüfung Alarm schlagen kann.

#### Ungewöhnliche Aktivitäten {#unusual-activity}

NeoDesk sagt den Admins mit den [Sicherheitswarnungen](/docs/console/alerts-and-automation#security-alerts) Bescheid und schickt den Integrationen ein Sicherheitsereignis, wenn:

| Was passiert | Standard |
|---|---|
| Ein Konto nutzt eine Berechtigung, die es gerade erst durch eine höhere Rolle bekommen hat | Innerhalb von 15 Minuten nach der Änderung |
| Ein Konto öffnet Sitzungen zu vielen verschiedenen Geräten | 20 Geräte in 15 Minuten, einmal pro Stunde gemeldet, solange es weitergeht |
| Die erste geplante Aufgabe eines Kontos geht an viele Geräte | 25 Geräte |
| Die Hash-Kette des Audit-Protokolls ist unterbrochen, oder am Ende fehlen Einträge | Die Kette wird täglich geprüft, ihr Ende stündlich |

Ändere die Zahlen, wenn eure Arbeit anders aussieht, etwa wenn eine Person an einem Abend einen ganzen Standort aktualisiert. Mit 0 schaltest du eine Erkennung aus. Konten, die schon vor dem Update mit dieser Funktion eine geplante Aufgabe angelegt haben, zählen nicht als neu, und ein Lauf, den ein Zeitplan startet, zählt auch nicht. Die tägliche Prüfung liest das ganze Protokoll. Schalte sie aus, wenn du die Kette anderswo prüfst.

Mit der Kommandozeile:

```bash
neodesk audit detections
neodesk audit detections-set --sweep-device-count 40 --sweep-minutes 30
```

#### SIEM-Ziele {#siem-targets}

Syslog-Empfänger, die jeden Audit-Eintrag und jede Anmeldung bekommen, sobald sie passieren, über TLS, TCP oder UDP, als JSON oder CEF. Siehe [Weiterleitung an ein SIEM](/docs/operations/siem-forwarding).

## Sicherheitsprüfungen {#security-checks}

Die Seite hat zwei Tabs: **Sicherheitsprüfungen** und **Härtung**. Jeder lädt, wenn du ihn zum ersten Mal öffnest.

### Tab Sicherheitsprüfungen {#security-checks-tab}

Eine Liste von Prüfungen, jeweils **Bestanden** oder **Nicht bestanden**, und bei einer nicht bestandenen Prüfung, was zu tun ist:

| Prüfung | Bestanden, wenn |
|---|---|
| **Server-API nutzt TLS** | Die API des Servers verschlüsselt ist |
| **Kein API-Schlüssel ist älter als 90 Tage** | Jeder API-Schlüssel jünger als 90 Tage ist |
| **Weniger als 10 fehlgeschlagene Anmeldungen in 24 Stunden** | Der Server weniger als 10 gezählt hat |
| **Sperrliste des Servers ist leer** | Die Sperrliste des Servers keine Einträge hat |
| **Audit-Protokoll des Servers ist lesbar** | Die Konsole die Ereignisse des Servers lesen konnte |
| **Sperrliste des Servers ist lesbar** | Die Konsole die Sperrliste lesen konnte |

Unter den Prüfungen stehen die Zahlen, auf denen sie beruhen, und ob jede Serververbindung verschlüsselt ist. **Unbekannt** heißt, dass der Server es nicht meldet.

### Härtung {#hardening}

Die Härtungseinstellungen, mit denen dieser Server läuft, aus seiner Konfiguration gelesen, jeweils mit **An** oder **Aus**, Schweregrad und Bereich. Es gibt zwei:

- **Panel Idle and Absolute Session Timeout** ist immer an. Der Eintrag sagt, nach wie vielen Minuten ohne Anfrage und wie viele Minuten nach der Anmeldung eine Sitzung in der Konsole endet (`SESSION_IDLE_TIMEOUT`, `SESSION_MAX_AGE`).
- **Concurrent Panel Session Limit per Account** ist an, solange es eine Grenze für Sitzungen pro Konto gibt, und nennt sie. Die Grenze kommt aus `SESSION_MAX_PER_USER`, wenn das gesetzt ist, sonst aus **Eine Sitzung pro Konto** unter **Einstellungen**, **Anmeldung**. Eine neue Anmeldung beendet dann die Sitzungen des Kontos, die über die Grenze hinausgehen, und zwar die, die am längsten nicht genutzt wurden.

Wie du sie änderst, steht in [Konsole, Sitzungen und Logs](/docs/operations/configuration#console-sessions-and-logs).

## Berichte {#reports}

**Berichte** erstellt Zusammenfassungen zu Geräten, App-Nutzung, Sicherheit,
Tickets, Netzwerkprüfungen, Inventar und Alarmen für einen Zeitraum, bietet sie
als JSON oder CSV an und bewahrt gespeicherte Kopien auf. Unter den Berichten
folgen dieselben Diagramme unter **Verlauf** wie auf
[der Startseite](/docs/console/overview#trends). Siehe [Berichte](/docs/console/reports).

## App-Nutzung {#app-usage}

**App-Nutzung** zeigt, welche Apps auf jedem Gerät genutzt werden und wie lange. Die Daten kommen von Geräten, auf denen der NeoDesk-Agent mit eingeschalteter Aktivitätserfassung läuft; jedes Gerät meldet einmal am Tag.

![App-Nutzung mit Tagesberichten pro Gerät: aktive Zeit, inaktive Zeit und App-Sitzungen](shot:activity)

Berichte findest du mit **Nach Gerätename oder ID suchen**, mit einem Zeitraum über **Von** und **Bis** oder mit **Letzte 7 Tage**, **Letzte 30 Tage** und **Alle Daten**. Die Tabelle listet eine Zeile pro Tagesbericht, die neuesten zuerst, mit **Gerät**, **Berichtsdatum**, **Aktive Zeit**, **Leerlaufzeit** und **App-Sitzungen**. **Details** öffnet die Zeit pro App für das Gerät und seine letzten App-Sitzungen im gewählten Zeitraum.

Unter der Liste zählt die Seite die Berichte zusammen: **Aktive und inaktive Zeit** sagt, wie viel der aufgezeichneten Zeit aktiv war, und **Am meisten genutzte Apps** listet die Apps mit der meisten Zeit über alle Geräte.

Die Konsole löscht Daten zur App-Nutzung, die älter als 90 Tage sind.

## Abrechnung {#billing alias=billable-sessions}

**Abrechnung** erscheint nur für Konten, die die Abrechnung ansehen dürfen. Die
Seite hat drei Tabs: **Pakete** enthält die Supportpakete und die
Gerätegruppen, denen sie zugewiesen sind, **Sitzungen** listet jede
abgerechnete Remote-Sitzung, und **Berichte** zeigt die Sitzungen, die noch auf
einen Arbeitsbericht warten, und wie viel enthaltene Zeit jede Zuweisung in
diesem Monat verbraucht hat. Siehe [Abrechnung](/docs/console/billing).
