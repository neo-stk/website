---
title: Audit-Datei des Geräts
description: NeoDesk-Apps schreiben ihre Ereignisse in eine Datei, die der Wazuh-Agent des Geräts liest, mit Regeln für Sitzungen und Änderungen danach.
order: 9.7
related: /docs/operations/wazuh, /docs/operations/siem-forwarding
---

NeoDesk Desktop, der Companion und NeoDesk Headless können aufschreiben, was auf dem Computer passiert: in eine lokale Datei, ein JSON-Ereignis pro Zeile. Ein Wazuh-Agent auf demselben Computer liest sie. So erscheinen Sitzungen beim Agenten dieses Computers, auch wenn sie nie über deinen NeoDesk-Server gelaufen sind: eine direkte Verbindung zum Port des Computers oder eine Sitzung über einen anderen ID-Server.

Die Zeilen haben dieselbe Form wie die Ereignisse, die NeoDesk Server an Wazuh sendet, mit `neodesk.event.origin` gleich `device` und Ereignistypen, die mit `client.` beginnen. Die Regeln und Decoder dafür gehören zu den Regeln für NeoDesk-Ereignisse, siehe [Wazuh-Integration](/docs/operations/wazuh#install-the-rules-and-decoder).

## Einschalten {#switch-it-on}

Die Datei ist standardmäßig aus. Zwei Einstellungen schalten sie ein:

| Einstellung | Was sie tut |
|---|---|
| `nd-audit-file` | `Y` schreibt die Datei. |
| `nd-audit-file-names` | `Y` fügt Dateiübertragungen den Ordner und den Namen der größten Datei hinzu. Ohne sie hat eine Übertragung ihre Richtung, die Anzahl der Dateien und ihre Größe. Dateinamen sind personenbezogene Daten, deshalb ist diese Einstellung standardmäßig aus. |

In der Konsole gibt es zwei Wege, sie zu schalten, beide standardmäßig aus:

- Eine Zugriffsregel (**Zugriffsregeln** unter der Geräteliste) hat **Audit-Datei des Geräts für den Wazuh-Agenten** und **Dateinamen in der Audit-Datei des Geräts**. Geräte, auf die die Regel passt, bekommen die Einstellungen vom Server. **Dateinamen in der Audit-Datei des Geräts** zu ändern braucht zusätzlich die Berechtigung **Servereinstellungen ändern**, weil es entscheidet, welche personenbezogenen Daten die Geräte schreiben.
- Eine Wazuh-Verbindung (**Einstellungen**, **Integrationen und E-Mail**, **Benachrichtigungskanäle**, Abschnitt **Wazuh**) hat **Audit-Datei auf Geräten mit einem Agenten, den NeoDesk verwaltet**. Das schaltet die Datei auf jedem Gerät ein, dessen Wazuh-Agenten NeoDesk über diese Verbindung [installiert](/docs/operations/wazuh/agents#install-the-agent-on-a-device) oder mit **Von NeoDesk verwalten lassen** [übernommen](/docs/operations/wazuh/agents#take-over-an-agent-someone-else-installed) hat. Dateinamen schaltet er nie ein. Installiert oder übernimmt NeoDesk den Agenten, trägt es die Datei selbst in dessen Konfiguration ein.

Eine Zugriffsregel geht dem Schalter der Verbindung vor: Eine Regel, die die Datei ausschaltet, hält sie auf ihren Geräten aus. Solange der Server keins von beiden sendet, behält das Gerät seine eigene Einstellung. macOS-Geräte und Linux-Geräte außer NeoDesk Headless bekommen die beiden Einstellungen noch nicht vom Server; die Konsole sagt das neben beiden Schaltern.

Auf einem Windows-Gerät oder auf NeoDesk Headless kann ein Administrator sie auch auf dem Gerät setzen. Unter Windows in PowerShell als Administrator, mit Desktop im Standardordner:

```powershell
Start-Process -FilePath "$env:ProgramFiles\NeoDesk Desktop\neodesk.exe" -ArgumentList @('--option', 'nd-audit-file', 'Y') -Wait -NoNewWindow
```

Auf NeoDesk Headless:

```sh
sudo neodesk --option nd-audit-file Y
```

Eine Änderung gilt ab dem nächsten Ereignis; nichts startet neu. Das Einschalten ist die erste Zeile der Datei, das Ausschalten ihre letzte.

## Was geschrieben wird {#what-is-written}

| Ereignis | Wann |
|---|---|
| `client.session.started` | Eine eingehende Sitzung wurde zugelassen: ID, Name und Adresse des Anrufers, die Art der Sitzung (Fernsteuerung, nur Ansicht, Dateien, Terminal, Portweiterleitung, Kamera), ob sie über ein Relay, Peer-to-Peer oder direkt zum Computer kam, über welchen ID- und Relay-Server, und wie sie zugelassen wurde (dauerhaftes oder einmaliges Passwort, ein Klick, unbeaufsichtigter Zugriff, Headless). |
| `client.session.ended` | Die Sitzung endete, mit ihrer Dauer und dem Grund. |
| `client.session.refused` | Eine Verbindung wurde abgelehnt: falsches Passwort, zu viele Versuche, falscher zweiter Faktor, Adresse oder ID nicht erlaubt, durch eine Einstellung oder die Richtlinie der Organisation abgelehnt, die Person am Computer hat abgelehnt, niemand hat geantwortet. |
| `client.file_transfer` | Eine Dateiübertragung endete: fertig, fehlgeschlagen oder abgebrochen, mit den Dateien und Bytes, die der Computer selbst gelesen oder geschrieben hat. |
| `client.terminal.opened`, `client.terminal.closed` | Ein Terminal wurde geöffnet oder geschlossen. |
| `client.elevation` | Der Anrufer hat verlangt, die App mit Administratorrechten auszuführen. |
| `client.unattended_changed` | Das dauerhafte Passwort wurde gesetzt, geändert oder entfernt (nie das Passwort selbst), oder es hat sich geändert, wie der Computer Sitzungen annimmt. Auch wenn ein Administrator die Entscheidung des Servers zum Zugriff ohne Nachfrage mit `neodesk --clear-unattended-access` aufhebt, steht das hier, als `server_decision` entfernt. |
| `client.server_changed` | Der ID-, Relay- oder API-Server des Computers hat sich geändert, mit dem alten und dem neuen Server. |
| `client.audit_changed` | Eine der beiden Einstellungen oben hat sich geändert. |
| `client.service.started`, `client.service.stopped` | Der NeoDesk-Dienst wurde gestartet oder beendet, mit der Version der App. |
| `client.response.released` | Ein Administrator des Computers hat eine Sperre neuer Sitzungen oder eine Isolation aufgehoben, die NeoDesk gesetzt hatte. |
| `client.audit.dropped` | Ereignisse, die die App nicht schreiben konnte (zum Beispiel bei voller Festplatte), mit ihrer Anzahl, sobald das Schreiben wieder klappt. |

ID und Name des Anrufers sind das, was der Anrufer über sich sagt, so geschrieben, wie er sie gesendet hat. Die Adresse ist die der Verbindung: bei einer Sitzung über ein Relay die des Relays. Server werden nur als Name oder Adresse mit Port geschrieben, nie mit anderem, was eine Einstellung enthalten kann. Jede Zeile sagt in `neodesk.event.observed_by`, ob der NeoDesk-Dienst das Ereignis selbst gesehen oder von der App in der Sitzung der angemeldeten Person übernommen hat.

Keine Zeile enthält ein Passwort, einen Schlüssel, ein Token, einen Einmalcode, Inhalte der Zwischenablage, Ein- oder Ausgaben eines Terminals oder Dateiinhalte.

## Wo die Datei liegt {#where-the-file-is}

| System | Pfad |
|---|---|
| Windows | `C:\Program Files\NeoDesk Audit\device-audit.json` |
| macOS | `/Library/Logs/NeoDesk Audit/device-audit.json` |
| Linux | `/var/lib/neodesk-audit/device-audit.json` |

Der Ordner liegt an einer Stelle, an der nur Administratoren etwas anlegen können, und NeoDesk legt ihn selbst an. Unter Windows können nur SYSTEM und Administratoren ihn öffnen. Unter macOS und Linux gehören Ordner und Datei root und der Gruppe root, der Ordner mit 0750 und die Datei mit 0640: root und Mitglieder der Gruppe der Datei können sie lesen. Der Wazuh-Agent läuft als SYSTEM oder root und kann sie lesen; andere Personen am Computer können sie weder lesen noch ändern oder löschen.

Liegt an diesem Pfad schon etwas anderes, zum Beispiel ein Ordner, den jemand mit anderen Rechten angelegt hat, nutzt NeoDesk ihn nicht und ändert ihn nicht. Es schreibt nichts, vermerkt „audit file unavailable“ mit dem Grund in seinem Log und prüft jede Minute erneut. Entferne, was dort liegt, und die Datei beginnt.

Die Datei wird bei 10 MB rotiert und behält zwei ältere Dateien (`device-audit.json.1`, `.2`).

## Den Wazuh-Agenten die Datei lesen lassen {#let-the-wazuh-agent-read-it}

Ein Agent, den NeoDesk installiert oder übernommen hat, liest die Datei schon: NeoDesks Block in seiner Konfiguration nennt sie. Für einen Agenten, den du selbst installiert hast, trage die Datei in die Konfiguration des Agenten oder in die `agent.conf` der Agentengruppe ein, mit dem Pfad für das System des Computers:

```xml
<localfile>
  <log_format>json</log_format>
  <location>/var/lib/neodesk-audit/device-audit.json</location>
  <only-future-events>no</only-future-events>
</localfile>
```

Auf dem Manager nimmt der Decoder `neodesk-device` in `0005-neodesk_device_decoders.xml` diese Zeilen vor Wazuhs eigenem JSON-Decoder an. Er dekodiert die Zeile und fügt den Host des ID-Servers und des Relays der Sitzung hinzu, als `neodesk_hosts.rendezvous` und `neodesk_hosts.relay`, für die Regeln unten: ohne Schema wie `https://`, Port und abschließenden Punkt. Jedes Ereignis löst seine eigene Regel aus, 117094 bis 117107 bei der Standardbasis; die Regeltabelle steht unter [Wazuh-Integration](/docs/operations/wazuh#rules-levels-and-tags). Diese Regeln nehmen eine Zeile nur an, wenn der Agent sie aus der Audit-Datei an einem der Pfade oben gelesen hat: Dieselbe Zeile aus einer anderen Datei oder in einem Syslog-Rahmen löst keine davon aus. Unter Windows darf der Pfad in der Konfiguration des Agenten jeden Laufwerksbuchstaben, jede Groß- und Kleinschreibung und `\` oder `/` verwenden.

## Regeln für Endgeräte {#endpoint-rules}

Diese Regeln stehen in der Datei `1000-neodesk_endpoint.xml`. Sie wird nach Wazuhs eigenen Regeldateien geladen, weil einige der Regeln an Wazuhs Regeln für Windows und Linux hängen.

| Regel | Stufe | Alert, wenn |
|---|---|---|
| 117908 | 12 | Ein Computer hat eine Sitzung zugelassen, die über einen ID-Server kam, der nicht in `neodesk-servers` steht |
| 117909 | 12 | Ein Computer hat eine Sitzung über ein Relay zugelassen, das nicht in `neodesk-servers` steht |
| 117916 | 5 | Ein Computer hat eine direkte Sitzung zu seinem eigenen Port zugelassen, ohne ID-Server oder Relay |
| 117917 | 10 | Ein Computer hat eine direkte Sitzung zugelassen, während `neodesk-servers` gepflegt wird: Die Sitzung kam an allen Servern der Liste vorbei |
| 117910 | 13 | Ein Mitglied wurde in die lokale Gruppe Administratoren eines Windows-Computers aufgenommen (Ereignis 4732, Wazuhs Regel 60154), innerhalb von 30 Minuten, nachdem der Computer eine Sitzung zugelassen hat |
| 117911 | 13 | usermod hat einen Benutzer in die Gruppe sudo, wheel oder admin eines Linux-Computers aufgenommen (Wazuhs Regel 2946), innerhalb von 30 Minuten nach einer Sitzung; ab Wazuh 4.14 |
| 117912 | 13 | Ein Windows-Ereignisprotokoll wurde gelöscht (Wazuhs Regeln 63103 und 63104), innerhalb von 30 Minuten nach einer Sitzung |
| 117913 | 13 | Der Schutz von Defender wurde abgeschaltet (Wazuhs Regeln 62152, 62157 und 62159), innerhalb von 30 Minuten nach einer Sitzung |
| 117914 | 13 | Die Windows-Firewall wurde abgeschaltet (Wazuhs Regel 67005), innerhalb von 30 Minuten nach einer Sitzung |
| 117915 | 13 | gpasswd hat einen Benutzer in die Gruppe sudo, wheel oder admin eines Linux-Computers aufgenommen (Wazuhs Regel 2960), innerhalb von 30 Minuten nach einer Sitzung |

„Nach einer Sitzung“ zählt jede Sitzung, die der Computer zugelassen hat: über deine Server, über einen unbekannten ID-Server oder ein unbekanntes Relay, oder direkt. Wazuh zählt pro Agent: Eine Sitzung auf einem Computer und eine Änderung auf einem anderen gehören nie zusammen. Das Entfernen aus der Gruppe Administratoren (Ereignis 4733) löst keine davon aus. Die Regeln 117910 bis 117915 brauchen die Wazuh-Regeln, an denen sie hängen, und diese brauchen einen Agenten, der die passenden Protokolle liest: den Windows-Kanal Security mit überwachter Gruppenverwaltung, den Kanal System, die Kanäle von Defender und der Firewall und unter Linux das Authentifizierungsprotokoll. Lässt dein Regelsatz eine dieser Wazuh-Regeln weg, verwirft Wazuh die Regel für Endgeräte, die daran hängt, mit einer Warnung und lädt die übrigen. Für ein gelöschtes Protokoll oder abgeschalteten Schutz unter Linux und macOS und für einen neuen Administrator unter macOS hat Wazuh keine Regeln, deshalb decken diese Regeln das nicht ab.

Mit eingeschaltetem [Alarm-Import](/docs/operations/wazuh/device-data#import-alerts) können diese Alarme wie jeder Wazuh-Alarm NeoDesk-Alarme auslösen: Die Regel **Wazuh-Alarm ab Stufe 12**, die NeoDesk anlegt, nimmt die ab Stufe 12, und eine Regel vom Typ Wazuh-Alarm kann am Gerät [Reaktionen](/docs/operations/wazuh/response#actions-on-a-wazuh-alert-rule) auslösen.

### Die Liste deiner Server {#the-list-of-your-servers}

Die Regeln 117908 und 117909 vergleichen die Server der Sitzung mit der Liste `neodesk-servers` auf dem Wazuh-Manager. Die Liste wird mit einer Platzhalterzeile ausgeliefert. Solange sie nur den Platzhalter oder Hosts ohne die Zeile `neodesk:maintained` enthält, sähe jede Sitzung wie eine über einen unbekannten Server aus, deshalb bleiben die beiden Regeln still. Trage jeden ID-Server und jedes Relay ein, das deine Computer nutzen, so wie die Computer sie eingestellt haben, ohne Port und kleingeschrieben, IPv6-Adressen in ihrer Kurzform (`2001:db8::7`), in doppelten Anführungszeichen und ohne eckige Klammern:

```text
neodesk:maintained
desk.example.com:server
relay-fra.example.com:relay
"2001:db8::7":relay
```

Lass Wazuh die Liste danach neu einlesen, zum Beispiel mit einem Neuladen von analysisd ab Wazuh 4.13 oder einem Neustart des Managers. Eine direkte Sitzung zum Port des Computers nennt keinen Server und löst keine der beiden Regeln aus: Sie löst Regel 117916 aus, und Regel 117917, sobald die Liste die Zeile `neodesk:maintained` hat.

NeoDesk schreibt seine eigenen Hosts kleingeschrieben, halte die Liste also kleingeschrieben. Der Decoder entfernt einen abschließenden Punkt, ein Schema und den Port, bevor die Regeln vergleichen. Ein Eintrag mit einem Großbuchstaben oder eine IPv6-Adresse, die nicht in ihrer Kurzform steht, passt nie: Die Installation des Pakets, aus der Konsole oder mit `install.sh`, nennt jeden solchen Eintrag mit der Form, die du schreiben solltest, und installiert das Paket trotzdem.

## Grenzen {#limits}

- Nur eine installierte App schreibt die Datei. Eine App, die ohne Installation läuft, schreibt nichts, auch wenn sie als Administrator läuft.
- Unter macOS und Linux bearbeitet ein Prozess der angemeldeten Person eingehende Sitzungen. Er übergibt jedes Ereignis dem NeoDesk-Dienst, der es schreibt und als von diesem Prozess gemeldet kennzeichnet. Die Person kann diesen Prozess beenden (der Dienst startet ihn neu): Seine offenen Sitzungen werden dann als beendet geschrieben, aber Ereignisse, die er noch nicht übergeben hatte, gehen verloren.
- Ausgehende Sitzungen des Computers werden nicht geschrieben.
- Die Regeln trauen nur Zeilen vom eigenen Pfad der Datei, aber jeder mit Administratorrechten auf dem Computer kann Zeilen in die Datei schreiben. Die Regeln können eine solche Zeile nicht von einer unterscheiden, die NeoDesk geschrieben hat.
- Zeilen, die Wazuh in einem Syslog-Rahmen oder aus einer anderen Datei erreichen, lösen keine der Regeln für die Datei aus.
