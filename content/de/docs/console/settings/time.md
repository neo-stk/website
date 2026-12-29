---
title: Zeiteinstellungen
description: Die Zeitzone des Servers für Abrechnung, Wartungsfenster, Berichte und Sicherungen festlegen, und die Zeitserver, die seine Uhr richtig halten.
order: 4
---

**Einstellungen**, **Server**, **Zeit** enthält die Zeitzone des Servers und wie der
Server seine Uhr richtig hält. Der Tab braucht **Servereinstellungen ändern**,
das Konten mit den Rollen Super-Admin und Serveradministrator standardmäßig
haben.

![Der Tab Zeit mit der Zeitzone des Servers, den Zeitservern und daneben dem aktuellen Abrechnungszeitraum und der Serveruhr](shot:settings-time)

Auf einem unter Linux oder Windows installierten Server liegen die Werte in der
env-Datei des Servers, die die Konsole beim Speichern schreibt. In Docker
bewahrt der Server sie in seiner Datenbank auf. Jede Zeile sagt, woher ihr Wert
kommt, und hat **Auf Standard zurücksetzen**, sobald er hier gesetzt ist.

## Zeitzone des Servers {#billing-time-zone}

**Zeitzone des Servers** ist die Zone von allem, was der Server plant oder nach
Tagen zählt: Abrechnungszeiträume, Wartungsfenster, geplante Berichte und
Sicherungen, Alarm- und Zusammenfassungs-Mails, Flottenpläne, Zeiten in
Workflows, Fälligkeiten von Tickets und die Daten in den Namen exportierter
Dateien. Ein Wartungsfenster, ein Benachrichtigungskanal oder eine Person mit
eigener Zeitzone behält diese.

Um Mitternacht in dieser Zone beginnt ein neuer Tag, um Mitternacht am 1. ein
neuer Abrechnungszeitraum. Sitzungen, die dann offen sind, werden nicht
unterbrochen, und ihre Zeit wird auf beide Monate aufgeteilt. Die Zeile zeigt
die Abweichung der Zone und die Uhrzeit dort.

- **Zeitzone des Betriebssystems verwenden** trägt die Zone ein, die das
  Betriebssystem des Servers meldet.
- **Meine Zeitzone steht nicht in der Liste** nimmt einen Namen wie
  `Europe/Berlin` oder `America/New_York`, der die Auswahl in der Liste ersetzt.

Ohne Auswahl nimmt der Server UTC. Die Zeitzone seines Prozesses liest er
nicht, `TZ` und `/etc/localtime` ändern sie also nicht. In der env-Datei heißt
die Einstellung `SERVER_TIMEZONE`; ein unbekannter Name dort hält den Server
beim Start mit einer Meldung an, die die Variable nennt. Ein von 3.6.0 oder
3.7.0-rc.1 aktualisierter Server behält seine bisherige Zeitzone der
Abrechnung, aus seiner env-Datei oder von diesem Tab: Das Update schreibt sie
einmal in `SERVER_TIMEZONE`, und die env-Datei sagt das. Eine Installation,
deren env-Datei die Zeitzone der Abrechnung setzte und die auf 4.0.0-rc.1
aktualisiert wurde, hat dort `SERVER_TIMEZONE=UTC` bekommen und bleibt bei
UTC: Wähl ihre Zone hier.
Siehe [Aktualisieren](/docs/operations/updating#update-from-360-or-370-rc1).

**Abrechnungszeitraum** neben dem Formular zeigt den aktuellen Zeitraum und
wann der nächste beginnt, in der Zone aus dem Formular, auch vor dem Speichern.
**Abrechnungspakete** führt zur [Abrechnung](/docs/console/billing).

## Uhrzeitabgleich {#clock-synchronisation}

Abgerechnete Sitzungszeiten sind nur so gut wie die Uhr des Servers. Alle 60
Sekunden fragt der Server die Zeitserver nach der Zeit und vergleicht sie mit
seiner eigenen Uhr.

| Einstellung | Standard | Was sie bewirkt |
|---|---|---|
| **Zeitserver** | pool.ntp.org, time.google.com, time.cloudflare.com | Ein Hostname oder eine IP-Adresse pro Zeile, ohne Port. **Zeitserver hinzufügen** legt eine Zeile an. (`NTP_SERVERS`) |
| **Synchronisierte Uhr für abrechenbare Sitzungen erforderlich** | An | Solange die Serveruhr nicht synchronisiert ist, lehnt der Server Remote-Sitzungen zu Geräten mit Supportpaket ab. Andere Geräte betrifft das nicht. (`BILLING_REQUIRE_SYNCED_CLOCK`) |
| **Erlaubte Abweichung (Millisekunden)** | 2000 | Wie weit die Serveruhr abweichen darf, bevor sie als nicht synchronisiert gilt, von 1 bis 600000. Unter **Erweitert**. (`BILLING_MAX_CLOCK_SKEW_MS`) |
| **Dem Uhrzeitabgleich des Betriebssystems vertrauen** | Bei beiden nativen Installern an, ohne Vorgabe nur unter Linux an | Antwortet kein Zeitserver, kann Linux den Abgleichstatus von `timedatectl` nutzen. Windows braucht weiterhin einen erreichbaren Zeitserver. Unter **Erweitert**. (`BILLING_TRUST_OS_NTP`) |

**Zeiteinstellungen speichern** legt den Tab ab. In Docker übernimmt der Server
ihn sofort. Ein unter Linux oder Windows installierter Server liest die
env-Datei nur beim Start, deshalb bittet die Konsole um einen Neustart, der
offene Sitzungen kurz unterbrechen kann.

**Serveruhr** neben dem Formular sagt, ob die Uhr für die Abrechnung
synchronisiert ist, mit **Abweichung**, **NTP-Quelle**, ob die Uhr des
Betriebssystems synchronisiert ist, und **Letzter Fehler**. **Jetzt prüfen**
fragt die Zeitserver sofort.

Die Zeitserver bekommen nur NTP-Abfragen auf UDP-Port 123. Damit sie in deinem
Netz bleiben, setz deinen eigenen Zeitserver auf die Liste; siehe
[Datenschutz](/docs/project/privacy).
