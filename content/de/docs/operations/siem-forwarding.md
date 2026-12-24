---
title: Weiterleitung an ein SIEM
description: Audit-Protokoll und Anmeldungen über syslog mit TLS, TCP oder UDP als JSON oder CEF an ein SIEM senden, mit rsyslog als Beispiel.
order: 9.5
---

NeoDesk sendet jeden Eintrag des Audit-Protokolls der Konsole und jede
Anmeldung als syslog-Nachricht an ein SIEM oder einen Log-Server, über TLS,
TCP oder UDP. Jede Nachricht trägt den Platz des Eintrags in der
[Hash-Kette](/docs/console/activity#hash-chain) des Audit-Protokolls: seine
Kettennummer, seinen eigenen Hash und den Hash des Eintrags davor. Die Kopie
im SIEM liegt außerhalb der Reichweite von allen, die die Datenbank von
NeoDesk ändern können. Sie ist deshalb der Zeuge, wenn ein Eintrag in NeoDesk
umgeschrieben wurde.

Eingerichtet wird das unter **Einstellungen**, **Integrationen und E-Mail**, **Protokoll-Weiterleitung** oder
mit der Kommandozeile `neodesk`. Beides braucht die Berechtigung, die
Konfiguration des Servers zu ändern, die Konten mit den Rollen Super-Admin und
Serveradministrator standardmäßig haben.

Wenn dein Empfänger Wazuh ist, nutze die [Wazuh-Integration](/docs/operations/wazuh): Sie sendet dieselben Ereignisse mit NeoDesks Regeln, Zustellung per Datei oder API und Ankunftsprüfung und liest die Alarme und Agenten von Wazuh zurück. Für TLS oder CEF richtest du ein Syslog-Ziel wie auf dieser Seite beschrieben ein.

## Was gesendet wird {#what-goes-out}

Jeder Audit-Eintrag wird zu einem Ereignis, in der Reihenfolge des
Audit-Protokolls. Schritte einer Anmeldung werden zu `signin.*`-Ereignissen,
jeder andere Eintrag zu einem `audit.entry`:

| Ereignis | Wann |
|---|---|
| `audit.entry` | Jeder Audit-Eintrag, der kein Schritt einer Anmeldung ist: Änderungen an Geräten, Personen und Einstellungen, Freigaben, Sperren, Sitzungen und der Rest |
| `signin.succeeded` | Jemand hat sich angemeldet |
| `signin.failed` | Eine Anmeldung ist fehlgeschlagen: falscher Name oder falsches Passwort, oder ein gesperrtes Gerät |
| `signin.blocked` | Eine Anmeldung wurde abgewiesen, weil das Konto oder die Adresse gesperrt ist |
| `signin.locked_out` | Die fehlgeschlagene Anmeldung, die die Grenze erreicht und die Sperre ausgelöst hat |
| `signin.second_factor_required` | Das Passwort war richtig, und der zweite Faktor wird verlangt |
| `signin.second_factor_failed` | Der zweite Faktor war falsch oder ließ sich nicht prüfen |

Der ID-Server, das Relay und der API-Server protokollieren selbst, was sie tun
und ablehnen, etwa `connection_allowed`. Auch diese Ereignisse gehen als
`audit.entry` hinaus, mit `server_events` in `data.audit.log`. Sie gehören nicht
zum Audit-Protokoll der Konsole und haben deshalb weder Kettennummer noch Hash.
Was jemand in der Konsole tut, kann doppelt ankommen, einmal aus jedem
Protokoll und unter zwei Aktionsnamen.

Die Anmeldungen sind die an der Konsole mit Passwort, LDAP, OIDC, SAML oder
Passkey, die Kontoanmeldung im RustDesk-Client und in NeoDesk Desktop und die
Operator-Anmeldung von NeoDesk Desktop.

Der Eintrag geht so hinaus, wie das Audit-Protokoll ihn speichert: Passwörter,
Secrets, Tokens und Schlüssel in den Details sind schon drei Sternchen, und der
Name einer fehlgeschlagenen Anmeldung ist auf den ersten und letzten Buchstaben
gekürzt, aus `jane.doe` wird `j***e`.

Ein Ziel bekommt die Einträge, die nach dem Hinzufügen geschrieben werden.
Ältere Einträge bleiben in NeoDesk. Ziele, die auf eine Organisation oder eine
Gerätegruppe beschränkt sind, bekommen keine Audit-Einträge und keine
Anmeldungen, weil diese zum ganzen Server gehören. Laufen mehrere
NeoDesk-Server auf einer Datenbank, sendet einer von ihnen die Einträge, und
jeder Eintrag geht einmal hinaus.

Ein Eintrag über ein Gerät oder eine Organisation, etwa eine gestartete
Aufzeichnung oder ein freigegebenes Gerät, trägt sie mit: `device` und
`organization_id` des Ereignisses sowie `data.audit.device_id` und
`data.audit.org_id`. Die Organisation ist die, die der Eintrag beim
Versiegeln genannt hat, nicht die spätere Organisation des Geräts. Er geht
trotzdem nur an Ziele ohne Beschränkung, und das wird bei jeder Zustellung
neu geprüft: Ein Ziel, das später eine Beschränkung bekommt, erhält keine der
Einträge, die noch auf es warten, und auch keine erneut gesendeten. Eine
Geräte-ID, die eine Anfrage nur genannt hat, etwa die ID einer Aufnahme mit
dem Token einer Vorlage, ist nicht das Gerät des Eintrags.

Die anderen Ereignisse von NeoDesk, etwa `alert.raised` oder `device.offline`,
können ebenfalls an ein syslog-Ziel gehen, darunter die Ereignisse zu
Fernsitzungen, Flottenaufgaben und Sicherheit, die auf der
[Webhook-Seite](/docs/console/settings/webhooks#sessions-fleet-tasks-and-security)
beschrieben sind. `neodesk integrations events`
listet sie alle. Webhooks können die Audit- und Anmelde-Ereignisse abonnieren
wie jedes andere Ereignis; siehe
[neodesk integrations](/docs/command-line/reference/integrations).

## Das syslog-Ziel {#the-syslog-target}

Ein syslog-Ziel ist die Adresse eines Empfängers, das Format der Nachrichten
und die Ereignisse, die er bekommt. Die Adresse legt die Übertragung fest:

| Adresse | Übertragung |
|---|---|
| `tls://<host>:6514` | TCP mit TLS. Ohne Port: 6514 |
| `tcp://<host>:514` | Einfaches TCP. Ohne Port: 514 |
| `udp://<host>:514` | UDP, eine Nachricht pro Datagramm (RFC 5426). Ohne Port: 514 |

Nimm TLS, wenn die Nachrichten durch ein Netz gehen, das du nicht
kontrollierst. NeoDesk prüft das Zertifikat des Empfängers gegen die
Zertifikate des Systems, oder gegen **CA-Zertifikate**, wenn du welche angibst,
und verlangt TLS 1.2 oder neuer. Ein eigenes Client-Zertifikat sendet es
nicht.

Bei UDP gilt eine Nachricht als zugestellt, sobald NeoDesk das Datagramm
gesendet hat. Ob sie angekommen ist, prüfst du am Empfänger.

Der Host ist ein Name oder eine IP-Adresse. Adressen aus privaten Bereichen
gehen. Loopback-, Link-Local-, Multicast- und Cloud-Metadaten-Adressen werden
abgewiesen. Ein Empfänger auf dem NeoDesk-Server selbst braucht deshalb die
Netzwerkadresse der Maschine, nicht `127.0.0.1` oder `localhost`.

### Einstellungen {#settings}

| Einstellung | Schlüssel | Standard | Was sie tut |
|---|---|---|---|
| **Format** | `format` | `json` | `json` oder `cef`, siehe unten |
| **Nachrichtenbegrenzung** | `framing` | `octet` | `octet` stellt jeder Nachricht über TCP oder TLS ihre Länge in Byte und ein Leerzeichen voran. Wähle `newline` für Empfänger, die eine Nachricht pro Zeile lesen, etwa einen Wazuh-4.x-Manager. UDP sendet eine Nachricht pro Datagramm und ignoriert diese Einstellung. |
| **Syslog-Header** | `header` | `rfc5424` | Wähle `rfc5424`, wenn dein Empfänger es unterstützt. Wähle `rfc3164` für einen BSD-Syslog-Header mit Zeitstempel in UTC und dem Programmnamen `neodesk`. |
| **Facility** | `facility` | `13` (log audit) | Die syslog-Facility, 0 bis 23 |
| **App-Name** | `app_name` | `neodesk` | Das Feld APP-NAME im RFC-5424-Header, höchstens 48 Zeichen ohne Leerzeichen |
| **Hostname** | `hostname` | der Name der Konsole (Branding) | Das Feld HOSTNAME, höchstens 255 Zeichen; Leerzeichen werden zu `_` |
| **Dateinamen senden** | `include_file_names` | aus | Dateiübertragungen nennen die Datei und ihren Ordner; siehe [Dateiübertragungen](/docs/console/settings/webhooks#file-transfers) |
| **CA-Zertifikate** | `ca_pem` | Die Zertifikate des Systems | PEM-Zertifikate, auf die das Zertifikat des Empfängers zurückgehen muss. Nur TLS |
| **Zertifikatsname** | `tls_server_name` | Der Host der Adresse | Der Name, den das Zertifikat des Empfängers tragen muss. Nur TLS |

### Die Nachricht {#the-message}

Mit **RFC 5424** enthält der Header den Zeitpunkt des Ereignisses in UTC
mit sechs Nachkommastellen und den Ereignistyp als Message-ID.

```text quoted
<PRI>1 <time> <host-name> <app-name> - <event-type> - <message>
```

Mit **RFC 3164** steht der Zeitstempel in UTC. Der Programmname lautet
immer `neodesk`. Der Header enthält keine Zeitzone. Liest dein Empfänger
diesen Zeitstempel normalerweise als Ortszeit, etwa bei rsyslog, stell ihn
für diese Nachrichten auf UTC ein.

```text quoted
<109>Nov 29 22:18:31 NeoDesk neodesk: <message>
```

Die Priorität ist die Facility mal 8 plus der syslog-Schweregrad. Mit der
Standard-Facility hat eine fehlgeschlagene Anmeldung die Priorität `<109>`.

| Schweregrad | Syslog | CEF | Ereignisse |
|---|---|---|---|
| Kritisch | 2 | 10 | Ereignisse mit kritischem Schweregrad |
| Warnung | 4 | 7 | Ereignisse mit Schweregrad Warnung, `signin.locked_out`, `signin.blocked`, `session.alarm`, `security.key_mismatch`, `security.device_token_refused` und `alert.raised` ohne Schweregrad |
| Hinweis | 5 | 5 | `signin.failed`, `signin.second_factor_failed`, `session.refused`, `security.address_blocked`, `security.banned_device`, `security.rate_limited` und `security.relay_refused` ohne Schweregrad |
| Information | 6 | 3 | Ereignisse mit Schweregrad Info und weitere Ereignisse ohne Schweregrad |

`alert.raised` und `workflow.alert` verwenden den eigenen Schweregrad.
`alert.summary` übernimmt den höchsten Schweregrad der enthaltenen Alarme.
`alert.acknowledged` ist informativ und enthält den ursprünglichen
Schweregrad in `event.data.severity` in JSON und `cs6` (`alertSeverity`) in
CEF.

## JSON {#json}

Mit **Format** JSON ist die Nachricht dasselbe JSON-Objekt, das ein Webhook
bekommt: `version`, `delivery_id`, `event` und `server`. In `data.audit` des
Ereignisses steht der Eintrag; bei Anmeldungen sagt `data.signin`, wie sie
abgelaufen ist:

| Feld | Inhalt |
|---|---|
| `data.audit.id` | Die ID des Eintrags in seinem Protokoll |
| `data.audit.log` | `server_events` bei einem Ereignis des ID-Servers, des Relays oder des API-Servers; fehlt bei einem Eintrag des Audit-Protokolls |
| `data.audit.seq` | Seine Kettennummer, nur bei Einträgen des Audit-Protokolls |
| `data.audit.hash` | Sein Hash, nur bei Einträgen des Audit-Protokolls |
| `data.audit.prev_hash` | Der Hash des Eintrags davor, leer bei einem Ereignis des ID-Servers, des Relays oder des API-Servers |
| `data.audit.action` | Die Aktion, etwa `login_failed` oder `user_created` |
| `data.audit.details` | Die Details, maskiert wie gespeichert |
| `data.audit.ip_address` | Die Adresse, von der die Anfrage kam |
| `data.audit.created_at` | Wann der Eintrag geschrieben wurde, in UTC mit Mikrosekunden, wie die Hash-Kette ihn hält |
| `data.audit.user_id`, `username` | Das Konto, das gehandelt hat, wenn es eines gibt |
| `data.audit.target_user_id`, `target_username` | Das Konto, um das es ging, wenn es eines gibt |
| `data.audit.device_id`, `org_id` | Das Gerät und die Organisation, um die es im Eintrag geht, leer, wenn er keine nennt |
| `data.signin.method` | `password`, `ldap`, `oidc`, `saml` oder `passkey` |
| `data.signin.second_factor` | `totp`, `recovery` oder `passkey`, wenn ein zweiter Faktor angegeben wurde oder fehlschlug |
| `data.signin.channel` | `console`, `client` (die Kontoanmeldung im RustDesk-Client und in NeoDesk Desktop) oder `operator` (die Operator-Anmeldung von NeoDesk Desktop) |

`event.id` ist für jedes Ziel dieselbe, `delivery_id` hat jedes Ziel für sich.
Eine fehlgeschlagene Anmeldung, wie sie beim Empfänger ankam, alles in einer
Zeile:

```text quoted
<109>1 2026-11-29T22:18:31.000000Z NeoDesk neodesk - signin.failed - {"version":1,"delivery_id":"dlv_01a22963-6ea6-7986-903f-8a42c90726ef","event":{"id":"evt_01a22963-6e77-713d-8bc1-27497d559046","type":"signin.failed","occurred_at":"2026-11-29T22:18:31.000Z","subject":"Sign-in failed","link":"https://desk.example.com/security-audit","data":{"audit":{"action":"login_failed","created_at":"2026-11-29T22:18:31.000000Z","details":"Username: j***e; ip=172.24.0.11; ua=Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:145.0) Gecko/20100101 Firefox/145.0","hash":"13a0eb83bce78bf019c9e6a1c919b821843359011050ad554433eb5bd033e22f","id":119,"ip_address":"172.24.0.11","prev_hash":"dfc4cc410b035ce0a0b6c41ccca77659c8f55dbdd930c94f9d1893e5a8221823","seq":119,"target_user_id":null,"user_id":null},"signin":{"channel":"console","method":"password"}}},"server":{"name":"NeoDesk","url":"https://desk.example.com"}}
```

## CEF {#cef}

Mit **Format** CEF ist die Nachricht eine Zeile im Common Event Format, das
ArcSight, QRadar und andere SIEMs lesen:

```text quoted
CEF:0|NeoDesk|NeoDesk Server|<version>|<event-type>|<subject>|<severity>|<extension>
```

Die Erweiterung hat diese Schlüssel, jeden nur, wenn er einen Wert hat:

| Schlüssel | Inhalt |
|---|---|
| `rt` | Wann das Ereignis passiert ist, in Millisekunden seit 1970 |
| `externalId` | Die ID des Ereignisses |
| `act` | Die Aktion im Audit-Protokoll |
| `suser`, `suid` | Das Konto, das gehandelt hat, Name und ID |
| `duser`, `duid` | Das Konto, um das es ging, Name und ID |
| `src` | Die Adresse, von der die Anfrage kam |
| `msg` | Die Details, maskiert wie gespeichert |
| `cn1` (`chainSeq`) | Die Kettennummer |
| `cs1` (`entryHash`) | Der Hash des Eintrags |
| `cs2` (`prevHash`) | Der Hash des Eintrags davor |
| `cs3` (`signInMethod`) | Wie sich jemand angemeldet hat, bei Anmeldungen |
| `cs5` (`secondFactor`) | Der zweite Faktor, bei Anmeldungen mit einem |
| `cs6` (`channel`) | `console`, `client` oder `operator`, bei Anmeldungen |
| `outcome` | `success` oder `failure`, bei Anmeldungen |
| `request` | Die Seite der Konsole, zu der das Ereignis führt |
| `cs4` (`deviceId`), `dhost` | Das Gerät, bei Geräte-Ereignissen |

Jedes eigene Feld kommt mit seiner Beschriftung, etwa `cn1Label=chainSeq`.
Andere Ereignisse enthalten eigene Felder.

| Ereignis | Weitere Felder |
|---|---|
| Alarme | `msg` für die Alarmmeldung oder Zusammenfassung, `cs1` (`ruleId`), `cs2` (`alertId` oder `alerts`), `cs3` (`metric`), `cs5` (`reading`), `cs6` (`alertSeverity`) bei Bestätigungen, `start` für den Zeitpunkt der Auslösung, `suser` für die Person, die bestätigt hat, und `cnt` für die Anzahl in der Zusammenfassung |
| Tickets | `msg` für die Beschreibung oder den Kommentar, `suser` für die Person, die das Ticket oder den Kommentar erstellt hat, `duser` für die zugewiesene Person, `cs1` (`ticketId`), `cs2` (`status`), `cs3` (`priority`), `cs5` (`category`) und `cs6` (`ticketDetails`) für Angaben zur Änderung und zum Kommentar |
| Sitzungen | `suser` für den Benutzernamen, `shost` für den Namen des Quellgeräts, `src` für die Adresse des Operators, `cs1` (`sessionId`), `cs2` (`sourceDeviceId`), `cs3` (`transport`), `cs5` (`sessionKind`), `cs6` (`relay`), `flexString1` (`recordingId`), `flexString2` (`unattended`) und beim Ende `cn1` (`durationSeconds`) und `reason` |
| Dateiübertragungen | `src`, `shost`, `cs2` (`sourceDeviceId`), `cs3` (`direction`), `filePath` und `fname` mit **Dateinamen senden**, `fsize`, `cn2` (`fileCount`), `cs5` (`reportedBy`) |
| Alarme von Geräten | `src`, `cs2` (`sourceDeviceId`), `act` für den Alarm, `msg` für seine Details, `cs5` (`reportedBy`) |
| Abgelehnte Sitzungen | `src`, `cs2` (`sourceDeviceId`), `reason`, `cs3` (`feature`), `cn2` (`suppressed`), `outcome=failure` |
| Flottenaufgaben | `cs1` (`taskId`), `cs2` (`taskType`), `cs3` (`runId`), `cs5` (`task`), `fileHash` für den SHA-256 des Skripts, `suser` für die Person, die sie gestartet hat, `cn2` (`deviceCount`), `cn3` (`exitCode`), `cs6` (`status`) und `outcome` bei einem beendeten Durchgang |
| Sicherheit | `src`, `reason`, `cs2` (`claimedDeviceId`), `cs3` (`relayNode`), `cs5` (`reportedBy`), `cs6` (`summary`, `yes` bei einer Zusammenfassung), `cn1` (`count`), `cn2` (`suppressed`), `cn3` (`waitingSeconds`) und `outcome=failure` bei jedem Typ außer `security.new_device` und `security.join_request_waiting` |

In CEF-Feldern werden Zeilenumbrüche und Steuerzeichen durch Leerzeichen
ersetzt. Tabulatoren bleiben erhalten. Nach dem Maskieren sind für `msg`
höchstens 1023 Byte und für jedes Feld von `cs1` bis `cs6` höchstens 4000
Byte vorgesehen. Ein gekürzter Wert endet innerhalb dieser Grenze mit `…`.
Wähle JSON für vollständige Ereignisdaten. Die Größenbegrenzung der
Übertragung gilt weiter.

Ein neues Konto, wie es beim Empfänger ankam:

```text quoted
<110>1 2026-11-29T22:18:50.000000Z NeoDesk neodesk - audit.entry - CEF:0|NeoDesk|NeoDesk Server|{{VERSION}}|audit.entry|user_created|3|rt=1795990730000 externalId=evt_01a22963-b811-7b62-ba2f-9342641ed97f act=user_created suser=admin suid=1 duser=jane.doe duid=13 src=127.0.0.1 msg=Created user: jane.doe (operator) cn1Label=chainSeq cn1=122 cs1Label=entryHash cs1=57e05afcc0a89ab7029f7808ae5c2d38c91a63109fad710d395d0125e44c817d cs2Label=prevHash cs2=3e46be4e4b00115a24cb8f4acecf2c70f88bd42a2183339ba40b02fd1ac19474 request=https://desk.example.com/security-audit
```

## Reihenfolge und Nachholen {#order-and-catch-up}

Jedes Ziel bekommt seine Ereignisse nacheinander, in der Reihenfolge, in der
sie passiert sind. NeoDesk versucht nur das älteste Ereignis, das ein Ziel noch
nicht angenommen hat; die danach warten. Ist der Empfänger nicht erreichbar,
versucht NeoDesk es erneut und wartet jedes Mal länger, bis zu 5 Minuten.
Sobald der Empfänger wieder da ist, bekommt er alles Verpasste, in der
richtigen Reihenfolge. Ein Ereignis, das sich 30 Tage lang nicht zustellen
ließ, wird aufgegeben, und das nächste geht.

Ein syslog-Ziel wird nicht ausgeschaltet, wenn Zustellungen fehlschlagen. Sein
Zustand auf dem Tab **Protokoll-Weiterleitung** sagt, seit wann es Störungen hat, und das
Zustellprotokoll listet jede Nachricht mit ihrem Ergebnis. Bei
Zeilenumbruch beendet NeoDesk jede Nachricht mit LF. Eine Nachricht mit
mehr als 65.000 Byte einschließlich Header und ohne das abschließende LF
wird als endgültig fehlgeschlagen eingetragen. Bei UDP gilt dieselbe
Grenze. Nach einem solchen Fehler wird die nächste Nachricht gesendet.

Über TCP und TLS gilt eine Nachricht als zugestellt, sobald NeoDesk sie in die
Verbindung geschrieben hat. Hat der Empfänger die Verbindung geschlossen,
merkt NeoDesk das vor der nächsten Nachricht und sendet sie über eine neue
Verbindung erneut.

## In der Konsole {#in-the-console}

Öffne **Einstellungen**, **Integrationen und E-Mail**, **Protokoll-Weiterleitung**. Er
hat vier Teile: **Aufbewahrung**, **Hash-Kette** und **Ungewöhnliche
Aktivitäten**, die die
[Seite Aktivität](/docs/console/activity#forwarding) erklärt, und
**SIEM-Ziele**.

![Der Tab Protokoll-Weiterleitung: das Audit-Protokoll 365 Tage aufbewahrt, eine vollständige Hash-Kette mit Nummer und Hash des letzten Eintrags und SIEM-Ziele über TLS, TCP und UDP](shot:audit-forwarding)

**SIEM-Ziele** listet jedes Ziel mit **Name**, **Adresse**, **Format** und
**Zustand**. **Ziel hinzufügen** öffnet das Formular:

- **Name**: steht in der Liste.
- **Adresse**: **Übertragung** (**TLS (verschlüsselt)**, **TCP** oder
  **UDP**), **Host** und **Port**. Eine ganze Adresse wie
  `tls://siem.example.com:6514`, in **Host** eingefügt, wird aufgeteilt.
- **Format**: **JSON (das ganze Ereignis)** oder
  **CEF (Common Event Format)**.
- **Nachrichtenbegrenzung** legt die Trennung der Nachrichten über TCP
  und TLS fest. **Syslog-Header** legt das Headerformat für alle
  Übertragungsarten fest.
- **Ereignisse**: **Audit-Protokoll**, **Anmeldungen** und
  **Weitere Ereignisse**. Bei einem neuen Ziel sind das Audit-Protokoll und
  alle Anmeldungen angehakt.
- **Mehr**: **Facility**, **App-Name**, **Hostname** und bei TLS
  **CA-Zertifikate** und **Zertifikatsname**.

Das Menü jedes Ziels hat **Testen**, das sofort eine Testnachricht sendet,
Bearbeiten, **Ausschalten** oder **Einschalten**, **Zustellprotokoll** mit den
letzten 50 Nachrichten und Löschen. Über UDP kann der Test nur sagen, dass die
Nachricht gesendet wurde; ob sie angekommen ist, prüfst du am Empfänger.

## Mit der Kommandozeile {#with-the-command-line}

```bash
neodesk integrations create -f kind=syslog -f name=SIEM -f url=tls://<receiver-host>:6514 -F 'events=["audit.entry","signin.succeeded","signin.failed","signin.blocked","signin.locked_out","signin.second_factor_required","signin.second_factor_failed"]' -F 'settings={"format":"cef"}'
```

Setze den Hostnamen des Empfängers für `<receiver-host>` ein. Die Antwort
zeigt das Ziel mit seiner `id`. Damit:

```bash
neodesk integrations test <id>
neodesk integrations deliveries <id> --limit 20
neodesk integrations update <id> -F 'settings={"format":"json"}'
neodesk integrations update <id> -F enabled=false
```

Setze die ID des Ziels für `<id>` ein. `neodesk integrations list` listet die
Ziele. Ein CA-Zertifikat gibst du am einfachsten aus einer Datei an, wie im
Beispiel unten.

## Beispiel: rsyslog über TLS {#example-rsyslog-over-tls}

rsyslog empfängt die Ereignisse über TLS und schreibt jedes als eine Zeile JSON
nach `/var/log/neodesk/events.jsonl`. Das lief auf Debian 12 mit rsyslog
8.2302. Für `<receiver-host>` setzt du unten den Hostnamen des Empfängers ein;
der NeoDesk-Server muss ihn auf Port 6514 erreichen.

### Auf dem Empfänger {#on-the-receiver}

Installiere rsyslog mit seinem TLS-Treiber:

```bash
sudo apt install rsyslog rsyslog-gnutls
```

Erstelle ein Zertifikat für den Empfänger. Hat er schon eines von einer
Zertifizierungsstelle, der der NeoDesk-Server vertraut, nimm das und lass
**CA-Zertifikate** später leer. Sonst erstelle eine eigene kleine
Zertifizierungsstelle und signiere das Zertifikat des Empfängers damit:

```bash
sudo mkdir -p /etc/rsyslog.d/tls
cd /etc/rsyslog.d/tls
sudo openssl req -x509 -newkey rsa:3072 -nodes -days 3650 -subj "/CN=SIEM CA" -keyout ca-key.pem -out ca.pem
sudo openssl req -newkey rsa:3072 -nodes -subj "/CN=<receiver-host>" -keyout siem-key.pem -out siem.csr
printf 'subjectAltName = DNS:%s\n' '<receiver-host>' | sudo tee siem.ext
sudo openssl x509 -req -in siem.csr -CA ca.pem -CAkey ca-key.pem -CAcreateserial -days 825 -extfile siem.ext -out siem.pem
```

Setze den Hostnamen des Empfängers für `<receiver-host>` ein, beide Male.
NeoDesk prüft den Namen in den alternativen Namen des Zertifikats, die die
letzten beiden Zeilen hinzufügen. Bewahre `ca-key.pem` sicher auf oder nimm
den Schlüssel von der Maschine: Wer ihn hat, kann Zertifikate erstellen, denen
NeoDesk vertraut.

Speichere das als `/etc/rsyslog.d/neodesk.conf`:

```conf
# Receive NeoDesk's events over TLS on port 6514
global(
  DefaultNetstreamDriver="gtls"
  DefaultNetstreamDriverCAFile="/etc/rsyslog.d/tls/ca.pem"
  DefaultNetstreamDriverCertFile="/etc/rsyslog.d/tls/siem.pem"
  DefaultNetstreamDriverKeyFile="/etc/rsyslog.d/tls/siem-key.pem"
  maxMessageSize="64k"
)

module(load="imtcp" StreamDriver.Name="gtls" StreamDriver.Mode="1" StreamDriver.AuthMode="anon")
input(type="imtcp" port="6514" ruleset="neodesk")

# One JSON payload per line
template(name="neodesk-json" type="string" string="%msg%\n")

ruleset(name="neodesk") {
  action(type="omfile" file="/var/log/neodesk/events.jsonl" template="neodesk-json")
}
```

`StreamDriver.Mode="1"` lässt auf dem Port nur TLS zu, und `AuthMode="anon"`
lässt Clients ohne eigenes Zertifikat herein, denn NeoDesk sendet keines. Gib
Port 6514 in der Firewall des Empfängers nur für die Adresse des
NeoDesk-Servers frei. Das Ruleset hält die Nachrichten von NeoDesk aus den
eigenen Logs der Maschine heraus, und `maxMessageSize` lässt Platz für
Einträge mit langen Details. Prüfe die Konfiguration und starte rsyslog neu:

```bash
sudo mkdir -p /var/log/neodesk
sudo rsyslogd -N1
sudo systemctl restart rsyslog
```

### In NeoDesk {#in-neodesk}

Auf dem Tab **Protokoll-Weiterleitung** **Ziel hinzufügen**: **TLS (verschlüsselt)**,
der Hostname des Empfängers, Port 6514, **JSON (das ganze Ereignis)**, und
unter **Mehr** der Inhalt von `ca.pem` in **CA-Zertifikate**. Dann **Testen**.

Mit der Kommandozeile schreibst du das Ziel zuerst in eine Datei. `jq` setzt
das Zertifikat ins JSON:

```bash
jq -n --rawfile ca ca.pem '{kind: "syslog", name: "SIEM", url: "tls://<receiver-host>:6514", events: ["audit.entry", "signin.succeeded", "signin.failed", "signin.blocked", "signin.locked_out", "signin.second_factor_required", "signin.second_factor_failed"], settings: {format: "json", ca_pem: $ca}}' > siem-target.json
neodesk integrations create --data @siem-target.json
neodesk integrations test <id>
```

Setze den Hostnamen des Empfängers für `<receiver-host>` ein und die `id` aus
der Antwort des create-Befehls für `<id>`. Der Test antwortet mit der
Zustellung:

```text quoted
attempts: 1
created_at: 29 Nov 2026, 23:27 CET
duration_ms: 0 secs
event_id: evt_01a2296c-0bc3-7094-81a9-7ceea2272d47
event_type: webhook.test
id: dlv_01a2296c-0bf6-7b95-b5a8-9450a23c352a
last_error:
last_status: 0
next_attempt_at: -
response_excerpt:
sink: endpoints
status: succeeded
target_id: db59dab7-1f37-4e4b-b76b-9ec0b0ef5b30
updated_at: 29 Nov 2026, 23:27 CET
```

`status: succeeded` heißt, dass der Empfänger die Nachricht über TLS
angenommen hat.

### Prüfen, ob es ankommt {#check-that-it-arrived}

Liste auf dem Empfänger die neuesten Ereignisse:

```bash
sudo jq -r '[.event.occurred_at, .event.type, (.event.data.audit.username // "-"), .event.subject] | @tsv' /var/log/neodesk/events.jsonl | tail -n 5
```

Nach dem Test und einer Anmeldung:

```text quoted
2026-11-29T22:25:08.233Z	webhook.test	-	Test from NeoDesk
2026-11-29T22:25:08.000Z	audit.entry	admin	integration_tested
2026-11-29T22:25:08.000Z	audit.entry	admin	api_token_write
2026-11-29T22:25:11.000Z	signin.succeeded	admin	Signed in
2026-11-29T22:25:11.000Z	audit.entry	admin	session_replaced
```

Ein ganzes Ereignis, eine fehlgeschlagene Anmeldung:

```bash
sudo tail -n 1 /var/log/neodesk/events.jsonl | jq .
```

```json quoted
{
  "version": 1,
  "delivery_id": "dlv_01a22963-6e9c-72b0-8482-630ff3efd804",
  "event": {
    "id": "evt_01a22963-6e77-713d-8bc1-27497d559046",
    "type": "signin.failed",
    "occurred_at": "2026-11-29T22:18:31.000Z",
    "subject": "Sign-in failed",
    "link": "https://desk.example.com/security-audit",
    "data": {
      "audit": {
        "action": "login_failed",
        "created_at": "2026-11-29T22:18:31.000000Z",
        "details": "Username: j***e; ip=172.24.0.11; ua=Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:145.0) Gecko/20100101 Firefox/145.0",
        "hash": "13a0eb83bce78bf019c9e6a1c919b821843359011050ad554433eb5bd033e22f",
        "id": 119,
        "ip_address": "172.24.0.11",
        "prev_hash": "dfc4cc410b035ce0a0b6c41ccca77659c8f55dbdd930c94f9d1893e5a8221823",
        "seq": 119,
        "target_user_id": null,
        "user_id": null
      },
      "signin": {
        "channel": "console",
        "method": "password"
      }
    }
  },
  "server": {
    "name": "NeoDesk",
    "url": "https://desk.example.com"
  }
}
```

Die Kettennummern in der Datei folgen ohne Lücke aufeinander. Als rsyslog im
selben Lauf gestoppt war, hielt NeoDesk die Ereignisse, die in der Zeit kamen,
zurück und sendete sie in der richtigen Reihenfolge, keine 20 Sekunden
nachdem rsyslog wieder lief.

Kommt nichts an, zeigt das Zustellprotokoll auf dem Tab **Protokoll-Weiterleitung** oder
`neodesk integrations deliveries <id>` den Fehler des letzten Versuchs, etwa
eine abgewiesene Verbindung oder ein Zertifikat, dem NeoDesk nicht vertraut.
