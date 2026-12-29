---
title: Monitoring
description: Health-Checks, Prometheus-Metriken von Server, Konsole und Relay-Knoten, Grafana-Dashboards, Alarmregeln, Audit-Einträge und Aufbewahrungsfristen.
order: 9
---

Diese Seite listet auf, was ein externes Monitoring den Server fragen kann, wer die Antworten lesen darf, wie du Prometheus und Grafana einrichtest und wo die Audit-Einträge landen. Für die Logs und schnelle Prüfungen von Hand siehe [Fehlersuche](/docs/operations/troubleshooting#where-the-logs-are). Die Konsole selbst zeigt die Last des Rechners der letzten Minuten unter [Serverstatus](/docs/operations/server-status), und der [Kapazitätstest](/docs/operations/capacity-test) misst, wie viele Verbindungen der Server verkraftet. Soll der Server andere Hosts und Ports beobachten, etwa den Router im Büro, nimm die [Netzwerküberwachung](/docs/console/network-monitoring).

## Health-Checks {#health-checks}

| Adresse | Port | Wer sie lesen darf | Antwort |
|---|---|---|---|
| `/health` | Der Port der Konsole: 3375 (5000 bei Installationen von vor 3.6.0-rc.5), oder 5443, wenn sie HTTPS ausliefert | Alle | `{"status":"ok","timestamp":"..."}` |
| `/api/health` | 21121 bei jeder Installationsart, außerdem die API des Servers auf 21114 unter Linux und Windows | Alle | `{"status":"ok","version":"..."}` |
| `/api/health/detail` | Die API des Servers: 21121 unter Docker, 21114 unter Linux und Windows | Wie bei `/metrics` des Servers, siehe [Wer die Metriken lesen darf](#who-may-read-the-metrics) | Geräte (registriert und online), Relay-Sitzungen, Laufzeit, ob die Uhr synchronisiert ist, und die Verbindungsstrategie |
| `/api/server/stats` | Die API des Servers | Wie bei `/metrics` des Servers | Version, Arbeitsspeicher, Laufzeit und Gerätezahlen |

Ein Check von `/health` über deinen Reverse Proxy testet Proxy und Konsole zusammen. ID-Server und Relay sprechen kein HTTP. Prüfe, ob ihre TCP-Ports Verbindungen annehmen, oder nutze `neodesk-server check`, wie unter [Fehlersuche](/docs/operations/troubleshooting#health-checks) gezeigt.

Unter Docker fragt der Health-Check des Containers die Konsole und die API ab, zuerst über HTTPS, wenn `HTTPS_ENABLED` oder `TLS_API` eingeschaltet ist, und `docker compose ps` zeigt das Ergebnis.

## Prometheus-Metriken {#prometheus-metrics}

NeoDesk liefert Metriken im Textformat von Prometheus an drei Arten von Zielen aus: dem Server, der Webkonsole und Relay-Knoten. Jede Gruppe von Metriken ist standardmäßig eingeschaltet. Die [Grafana-Dashboards und Alarmregeln](#grafana-dashboards) im Repository bauen darauf auf.

### Wo die Metriken antworten {#where-the-metrics-answer}

| Ziel | Adresse | Standard |
|---|---|---|
| Server | `/metrics` auf dem API-Port des Servers: 21121 unter Docker, 21114 unter Linux und Windows. Mit `METRICS_LISTEN` stattdessen auf diesem Port. | An |
| Konsole | `/metrics` auf dem Port der Konsole, 3375. Liefert die Konsole HTTPS aus, wie nach den Installern für Linux und Windows, auf dem HTTPS-Port 5443; 3375 leitet dann nur dorthin weiter. | An (`METRICS_CONSOLE`) |
| Relay-Knoten | `/metrics` auf `NODE_METRICS_PORT` des Knotens | Aus, bis der Port gesetzt ist |

Unter Linux und Windows ist 21121 der Client-API-Port der Konsole, und der liefert nie `/metrics` aus. `METRICS_LISTEN` verlegt nur `/metrics`: `/api/health/detail` und `/api/server/stats` bleiben auf dem API-Port. Der Port aus `METRICS_LISTEN` nutzt TLS, wenn die API es tut (`TLS_API`). `METRICS_ENABLED=off` schaltet jeden `/metrics`-Endpunkt ab.

### Wer die Metriken lesen darf {#who-may-read-the-metrics}

Jeder Metrik-Endpunkt antwortet:

- allen, mit `METRICS_PUBLIC=Y`,
- den Adressen und Adressbereichen in `METRICS_IP_ALLOWLIST`, kommagetrennt. Der Server prüft die Adresse, von der die Verbindung kommt, und hinter einem Reverse Proxy ist das die des Proxys. Die Konsole prüft die Adresse des Clients, wie sie sie sieht, und mit `TRUST_PROXY` ist das die weitergereichte,
- einer Anfrage mit `Authorization: Bearer <token>`, wobei der Token der Wert von `METRICS_TOKEN` ist,
- nur bei Server und Konsole einem Konto oder Schlüssel mit der Berechtigung **Metriken anzeigen**: beim Server ein API-Schlüssel oder ein Anmelde-Token der API, bei der Konsole eine angemeldete Sitzung oder ein [API-Token](/docs/command-line/api-tokens). Ein Relay-Knoten hat keine Konten und nimmt nur die drei Wege oben an.

Alle anderen bekommen 401, und wer angemeldet ist, aber **Metriken anzeigen** nicht hat, bekommt 403. Dieselben Regeln schützen `/api/health/detail` und `/api/server/stats`.

Gib einem Scraper `METRICS_TOKEN` oder trage ihn in `METRICS_IP_ALLOWLIST` ein. Der API-Schlüssel des Servers, den **Verwalten**, **Geräte hinzufügen**, **Manuelle Einrichtung** bei **Für Skripte** zeigt, kann den ganzen Server verwalten. Gib ihn deshalb nicht an Prometheus. Für einen Blick von Hand auf dem Server selbst, mit dem Token in `METRICS_TOKEN`:

```bash
curl -H "Authorization: Bearer $METRICS_TOKEN" http://127.0.0.1:21114/metrics
```

Unter Docker ist der Port 21121.

### Scraper auf anderen Rechnern {#scrapers-on-other-hosts}

Der API-Port des Servers gibt Aufrufern von anderen Rechnern nur die Client-API; siehe [Der API-Port](/docs/operations/ports#the-api-port-on-linux-and-windows). `/metrics`, `/api/health/detail` und `/api/server/stats` antworten einem Prometheus-Server auf einem anderen Rechner nur, wenn:

- seine Adresse in `METRICS_IP_ALLOWLIST` steht,
- er den Token aus `METRICS_TOKEN` mitschickt,
- `METRICS_PUBLIC=Y` gesetzt ist,
- oder seine Adresse in `API_ALLOW_FROM` steht und er einen API-Schlüssel oder ein Anmelde-Token mit **Metriken anzeigen** mitschickt.

Ein API-Schlüssel von einem Rechner, der nicht in `API_ALLOW_FROM` steht, bekommt dort 404. In Docker ist auch ein Prometheus-Container neben NeoDesk ein anderer Rechner. Der Port aus `METRICS_LISTEN` und der Port der Konsole wenden die Regeln aus dem Abschnitt davor unverändert an.

### Einstellungen {#settings}

Der Server liest sie beim Start, von derselben Stelle wie seine anderen Einstellungen (siehe [Konfiguration](/docs/operations/configuration)). Starte den Server nach einer Änderung neu. Schalter nehmen `Y` oder `N`, `1` oder `0`, `true` oder `false`, `yes` oder `no` und `on` oder `off` an.

| Variable | Standard | Was sie bewirkt |
|---|---|---|
| `METRICS_ENABLED` | an | Jeder `/metrics`-Endpunkt. Aus: Server, Konsole und Relay-Knoten liefern keinen aus. |
| `METRICS_RUNTIME` | an | Die Metriken der Go-Laufzeit und des Prozesses, `go_*` und `process_*`. |
| `METRICS_HTTP` | an | `neodesk_http_*` der API des Servers und der Konsole. |
| `METRICS_RENDEZVOUS` | an | `neodesk_rendezvous_*`: die Punch-Hole- und Relay-Anfragen an den ID-Server. |
| `METRICS_RELAY` | an | `neodesk_relay_bytes_total` und `neodesk_relay_session_duration_seconds`, auf dem Server und auf Relay-Knoten. |
| `METRICS_DB` | an | `neodesk_db_*`: Laufzeiten der Anweisungen und der Verbindungspool der Datenbank des Servers. |
| `METRICS_AUTH` | an | `neodesk_auth_*`: Anmeldungen und abgelehnte Codes des zweiten Faktors. |
| `METRICS_EVENTS` | an | `neodesk_events_*`: der Event-Bus des Servers. |
| `METRICS_JOBS` | an | `neodesk_job_*`: die Hintergrundjobs. |
| `METRICS_CONSOLE` | an | Das eigene `/metrics` der Konsole. |
| `METRICS_HTTP_BUCKETS` | `0.005,0.01,0.025,0.05,0.1,0.25,0.5,1,2.5,5,10` | Grenzen des Histogramms der HTTP-Dauer in Sekunden, kommagetrennt und aufsteigend. Eine ungültige Liste fällt auf den Standard zurück, und das Log sagt es. |
| `METRICS_LISTEN` | | Ein eigener Port für `/metrics` des Servers: ein Port, `:port` oder `host:port`, etwa `21130`. Leer: `/metrics` antwortet auf dem API-Port. |
| `METRICS_PUBLIC` | aus | Alle dürfen die Metriken lesen. Nur hinter einer Firewall verwenden. |
| `METRICS_IP_ALLOWLIST` | | IP-Adressen und CIDR-Bereiche, kommagetrennt, die die Metriken ohne Schlüssel lesen dürfen. |
| `METRICS_TOKEN` | | Ein Token, den jeder Metrik-Endpunkt als `Authorization: Bearer <token>` annimmt. Erzeuge einen mit `openssl rand -hex 32`. |
| `NODE_METRICS_PORT` | | Nur Relay-Knoten: der Port für `/metrics` des Knotens, etwa `21130`. Leer oder `0`: aus. |

### Die Metriken {#the-metrics}

Die Tabellen gruppieren die Metriken so, wie die Einstellungen oben sie schalten. Zähler zählen ab dem Start des Prozesses.

#### Immer da {#always-there}

Diese gibt es schon mit `METRICS_ENABLED` allein. Alle außer `neodesk_build_info` gab es schon vorher, mit denselben Namen, Typen und Labels. Dashboards und Alarme, die darauf aufbauen, funktionieren also weiter.

| Metrik | Typ | Was sie zeigt |
|---|---|---|
| `neodesk_build_info{version}` | gauge | Immer 1, mit der laufenden Version als Label. Neu, auf jedem Ziel. |
| `neodesk_uptime_seconds` | gauge | Zeit seit dem Start des Prozesses. Auf jedem Ziel. |
| `neodesk_peers_total` | gauge | Geräte, die der ID-Server gerade hält |
| `neodesk_peers_online`, `neodesk_peers_degraded`, `neodesk_peers_critical`, `neodesk_peers_offline` | gauge | Diese Geräte nach Zustand: beeinträchtigt nach 2 verpassten Heartbeats, kritisch nach 4 |
| `neodesk_peers_udp`, `neodesk_peers_tcp`, `neodesk_peers_ws` | gauge | Geräte, die über UDP, TCP und WebSocket verbunden sind |
| `neodesk_peers_banned` | gauge | Gesperrte Geräte. Der Server liest die Zahl höchstens alle 10 Sekunden aus der Datenbank. |
| `neodesk_registrations_total` | counter | Geräte, die sich beim ID-Server registriert haben |
| `neodesk_expired_total` | counter | Geräte, die der ID-Server entfernt hat, weil ihre Heartbeats ausblieben |
| `neodesk_relay_active_sessions` | gauge | Sitzungen, die gerade über das Relay laufen. Auch auf Relay-Knoten. |
| `neodesk_relay_sessions_total` | counter | Relay-Sitzungen. Auch auf Relay-Knoten. |
| `neodesk_bandwidth_throttle_hits_total` | counter | Wie oft das Gesamtlimit für die Bandbreite des Relays Daten zurückgehalten hat. Auch auf Relay-Knoten. |
| `neodesk_blocklist_entries` | gauge | Einträge in der Sperrliste |
| `neodesk_event_subscribers` | gauge | Offene Event-Streams der API |
| `neodesk_audit_events_total` | counter | Protokollierte Server-Ereignisse |
| `neodesk_billing_pending_relays` | gauge | Relay-Sitzungen der [Abrechnung](/docs/console/billing), die auf ihre Paarung warten |
| `neodesk_client_api_dropped_total{limit}` | counter | Heartbeats und Systeminfos von Clients, die die Client-API wegen einer Grenze abgelehnt hat, mit `limit` `device` oder `address` |
| `neodesk_goroutines`, `neodesk_memory_alloc_bytes`, `neodesk_memory_sys_bytes` | gauge | Der Serverprozess |

Außer `neodesk_build_info` und `neodesk_uptime_seconds` gibt es diese nur auf dem Server, die drei Relay-Metriken auch auf Relay-Knoten.

Die Client-API nimmt von einem Gerät bis zu 40 Heartbeats pro Minute an und von einer Adresse bis zu 6000 pro Minute. So passen auch viele Computer hinter einer Büroadresse. Die übrigen Aufrufe der Apps, die ihr Gerät nennen, zählen genauso, 60 pro Minute für jedes Gerät mit derselben Obergrenze von 6000 für die Adresse; Anmeldung und Beitritt zählen weiter pro Adresse. Eine IPv6-Adresse zählt als ihr /64. Ein Aufruf über einer Grenze bekommt 429 mit `Retry-After`, und das Log hat pro Adresse und Grenze eine Zeile pro Minute.

Relay-Knoten haben außerdem `neodesk_node_connected` (gauge). Der Wert ist 1, solange die Steuerverbindung des Knotens zum zentralen Server steht, und 0, solange sie fehlt.

#### Laufzeit (`METRICS_RUNTIME`) {#runtime}

Die Standardmetriken des Go-Clients von Prometheus, auf jedem Ziel: `go_goroutines`, `go_memstats_*`, `go_gc_duration_seconds`, `process_cpu_seconds_total`, `process_resident_memory_bytes`, `process_open_fds`, `process_max_fds`, `process_start_time_seconds` und der Rest dieses Satzes.

#### HTTP-Anfragen (`METRICS_HTTP`) {#http-requests}

Auf dem Server und auf der Konsole, jeweils für die eigenen Anfragen.

| Metrik | Typ | Was sie zeigt |
|---|---|---|
| `neodesk_http_requests_total{method, route, status}` | counter | HTTP-Anfragen |
| `neodesk_http_request_duration_seconds{method, route}` | histogram | Zeit bis zur Antwort, mit den Buckets aus `METRICS_HTTP_BUCKETS` |

- `method`: `GET`, `HEAD`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS` oder `other`.
- `route`: das Routenmuster, das geantwortet hat, nie der Pfad selbst. Eine Geräte-ID im Pfad erscheint als `{id}`, so landen keine IDs und Token in Labels. `unmatched`, wenn keine Route passte.
- `status`: die Klasse der Antwort, `1xx` bis `5xx`.

#### Rendezvous (`METRICS_RENDEZVOUS`) {#rendezvous}

Nur auf dem Server.

| Metrik | Typ | Was sie zeigt |
|---|---|---|
| `neodesk_rendezvous_requests_total{type, transport}` | counter | Punch-Hole- und Relay-Anfragen, die der ID-Server bekommen hat. `type` ist `punch_hole` oder `relay`, `transport` ist `udp`, `tcp` oder `ws`. |
| `neodesk_rendezvous_failures_total{type, reason}` | counter | Anfragen, die mit einem Fehler beantwortet wurden. Bei Punch-Hole-Anfragen ist `reason` `offline`, `id_not_exist`, `license_mismatch`, `license_overuse` oder `refused`. Bei Relay-Anfragen ist es `offline`, `not_authorized`, `protocol_mismatch`, `billing`, `ticket_rejected`, `relay_unavailable` oder `refused`. |
| `neodesk_rendezvous_request_duration_seconds{type}` | histogram | Zeit, die der ID-Server für eine Anfrage braucht, bis er sie beantwortet oder weiterleitet, von 0,5 ms bis 2,5 s |

#### Relay (`METRICS_RELAY`) {#relay}

Auf dem Server und auf Relay-Knoten.

| Metrik | Typ | Was sie zeigt |
|---|---|---|
| `neodesk_relay_bytes_total` | counter | Bytes, die das Relay übertragen hat, beide Richtungen zusammen, gezählt, während sie durchlaufen |
| `neodesk_relay_session_duration_seconds` | histogram | Wie lange Relay-Sitzungen gedauert haben, von der Paarung bis zum Ende, von 1 Sekunde bis 24 Stunden |

#### Datenbank (`METRICS_DB`) {#database}

Nur auf dem Server, für seine Datenbank, SQLite oder PostgreSQL.

| Metrik | Typ | Was sie zeigt |
|---|---|---|
| `neodesk_db_query_duration_seconds{driver, op}` | histogram | Laufzeit einer Anweisung. `driver` ist `sqlite` oder `postgres`, `op` ist `query` für Anweisungen, die Zeilen lesen, und `exec` für den Rest. |
| `neodesk_db_query_errors_total{driver}` | counter | Fehlgeschlagene Anweisungen |
| `neodesk_db_pool_connections{driver, state}` | gauge | Verbindungen des Pools, mit `state` `in_use` oder `idle` |
| `neodesk_db_pool_max_connections{driver}` | gauge | Höchstzahl der Verbindungen, die der Pool öffnet |

#### Anmeldungen (`METRICS_AUTH`) {#sign-ins}

Auf dem Server für Anmeldungen an seiner API von außerhalb des Prozesses. Auf der Konsole für Anmeldungen an der Konsole und von RustDesk-Clients über sie.

| Metrik | Typ | Was sie zeigt |
|---|---|---|
| `neodesk_auth_logins_total{result}` | counter | Anmeldungen nach `result`: `success`, `failure` (falsche Zugangsdaten oder falscher Code) oder `locked` (abgelehnt nach zu vielen Fehlversuchen) |
| `neodesk_auth_2fa_failures_total` | counter | Abgelehnte Codes des zweiten Faktors |

Eine Anmeldung mit richtigem Passwort, die noch ihren zweiten Faktor braucht, zählt einmal, wenn der Code geprüft wird.

#### Ereignisse (`METRICS_EVENTS`) {#events}

Nur auf dem Server.

| Metrik | Typ | Was sie zeigt |
|---|---|---|
| `neodesk_events_published_total` | counter | Ereignisse, die auf dem Event-Bus des Servers veröffentlicht wurden |
| `neodesk_events_dropped_total{reason}` | counter | Verworfene Ereignisse: `slow_subscriber` für einen Abonnenten, der zu langsam ist, `cluster_queue`, wenn die Warteschlange zu den anderen Instanzen voll war |

#### Hintergrundjobs (`METRICS_JOBS`) {#background-jobs}

Auf dem Server und auf der Konsole, jeweils für die eigenen Jobs.

| Metrik | Typ | Was sie zeigt |
|---|---|---|
| `neodesk_job_runs_total{name, result}` | counter | Läufe eines Jobs, mit `result` `success` oder `failure` |
| `neodesk_job_last_run_timestamp_seconds{name}` | gauge | Wann der Job zuletzt einen Lauf beendet hat, als Unix-Zeit |
| `neodesk_job_last_success_timestamp_seconds{name}` | gauge | Wann der Job zuletzt einen Lauf ohne Fehler beendet hat |
| `neodesk_job_last_run_success{name}` | gauge | 1, wenn der letzte Lauf geklappt hat, 0, wenn er fehlgeschlagen ist |

Das Label heißt `name`, weil Prometheus jedem Ziel sein eigenes Label `job` gibt. Die Konsole meldet `account_life_cycle`, `integration_housekeeping`, `online_status_sync`, `scheduled_backups` und `session_cleanup`, der Server `availability_history_cleanup` und `connection_session_cleanup`. Ein Job erscheint nach seinem ersten Lauf, und `scheduled_backups` zählt nur Läufe, in denen ein Backup fällig war.

### Was die Metriken nicht messen {#what-the-metrics-dont-measure}

- Die Rendezvous-Dauer ist die Zeit, die der Server für eine Anfrage braucht, nicht die Zeit, bis die beiden Computer verbunden sind.
- Anweisungen an SQLite werden gemessen, bis die erste Zeile bereitsteht; das Lesen der übrigen Zeilen zählt nicht. Anweisungen an PostgreSQL werden gemessen, bis das Ergebnis gelesen ist.
- Die eigene Datenbank der Konsole wird nicht gemessen. `neodesk_db_*` betrifft die Datenbank des Servers.
- Anfragen, die zu einem WebSocket wechseln, zählen mit Status `1xx` und haben keine Dauer, weil sie minutenlang offen bleiben.
- Abrufe auf dem Port aus `METRICS_LISTEN` zählen nicht in `neodesk_http_*`.
- Übertragene Bytes sind eine Zahl für das ganze Relay, nicht pro Sitzung oder Gerät.
- NeoDesk meldet keine Kapazität des Relays. Es gibt also keine Metrik dafür, wie nah das Relay an seiner Grenze ist.
- Relay-Knoten haben keine Metriken für HTTP, Datenbank, Anmeldungen, Ereignisse oder Jobs.

## Prometheus einrichten {#set-up-prometheus}

Prometheus muss jedes Ziel erreichen und an seinen Regeln vorbeikommen. Die Beispiele nutzen `METRICS_TOKEN`, das auf jedem Ziel und von jedem Rechner aus funktioniert. Erzeuge einen Token, trage ihn in die Einstellungen ein, starte neu und gib Prometheus denselben Token.

### Docker {#docker}

Trage den Token in die Datei `.env` neben der Compose-Datei ein, nach einer Installation mit dem Skript ist das `/opt/neodesk/docker/.env`. Setze für `<token>` deinen Token ein:

```ini
METRICS_TOKEN=<token>
```

Erstelle den Container danach im selben Ordner neu:

```bash
docker compose up -d
```

Ein Prometheus-Container im NeoDesk-Netzwerk ruft `neodesk:21121` für den Server und `neodesk:3375` für die Konsole ab. Von einem anderen Rechner aus nimmt er die veröffentlichten Ports, 21121 und 3375. Mit `METRICS_LISTEN` trägst du den Port außerdem bei `ports:` des Dienstes `neodesk` in der Compose-Datei ein, etwa `- "21130:21130"`.

Im Repository liegt ein [Compose-Beispiel](https://github.com/neo-stk/neodesk/tree/main/contrib/monitoring), das Prometheus und Grafana neben dem NeoDesk-Stack startet, sich in dessen Netzwerk hängt und die Dashboards und Alarmregeln lädt. Trage in seine `.env` denselben `METRICS_TOKEN` und ein Grafana-Passwort ein, prüfe `NEODESK_NETWORK` (der Stack des Installationsskripts nutzt `docker_neodesk-net`). Starte es dann in diesem Ordner:

```bash
docker compose up -d
```

Grafana ist dann unter `http://localhost:3000` erreichbar und Prometheus unter `http://localhost:9090`, beide nur auf 127.0.0.1, bis du `MONITORING_BIND=0.0.0.0` setzt. Die README im Ordner hat alle Schritte.

### Linux {#linux}

Trage den Token in die env-Datei ein und starte neu:

```bash
sudoedit /opt/NeoDeskConsole/.env
sudo systemctl restart neodesk-server
```

Die Metriken des Servers liegen auf `http://<server-address>:21114/metrics`, einem Port, den der Installer öffnet. Die der Konsole liegen auf `https://<server-address>:5443/metrics`, mit dem selbstsignierten Zertifikat des Installers, wenn du ihm kein eigenes gegeben hast. Mit `METRICS_LISTEN` öffnest du dessen Port in der Firewall nur für den Prometheus-Rechner; siehe [Firewall unter Linux](/docs/operations/ports#firewall-on-linux).

### Windows {#windows}

Trage den Token in `C:\NeoDeskConsole\.env` ein und starte den Dienst neu:

```powershell
Restart-Service NeoDeskServer
```

Die Ports sind dieselben wie unter Linux. Mit `METRICS_LISTEN` öffnest du dessen Port in der Windows-Firewall für den Prometheus-Rechner. Setze für `<prometheus-address>` seine Adresse ein:

```powershell
New-NetFirewallRule -DisplayName "NeoDesk metrics" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 21130 -RemoteAddress <prometheus-address>
```

### Relay-Knoten {#relay-nodes}

Setze `NODE_METRICS_PORT` und `METRICS_TOKEN` auf jedem Knoten und öffne den Port nur für Prometheus:

- Linux: Trage beide in `/etc/neodesk-relay-node/node.env` ein und starte mit `sudo systemctl restart neodesk-relay-node` neu.
- Docker: Trage beide in die `.env` neben `docker-compose.relay-node.yml` ein, ergänze den Port bei `ports:` des Dienstes `relay-node` und starte mit `docker compose -f docker-compose.relay-node.yml up -d` neu.
- Windows: Füge beide als Zeilen zum Wert `Environment` des Registry-Schlüssels `HKLM\SYSTEM\CurrentControlSet\Services\NeoDeskRelayNode` hinzu und starte mit `Restart-Service NeoDeskRelayNode` neu. Das Installationsskript schreibt diesen Wert bei einem Update neu, trage sie danach also wieder ein.

Auf einem Relay-Knoten geht der Token als normales HTTP über die Leitung. Rufe Knoten deshalb über ein privates Netz oder ein VPN ab, oder nimm auf dem Knoten stattdessen `METRICS_IP_ALLOWLIST`. Siehe [Standorte und Relay-Knoten](/docs/operations/sites-and-relay-nodes).

### Die Scrape-Konfiguration {#the-scrape-config}

Mit dem Token in einer Datei, die Prometheus liest, hier `/etc/prometheus/neodesk-token`. Setze für `<server-address>` die Adresse deines Servers ein und für `<relay-node-address>` die Adresse eines Relay-Knotens:

```yaml
scrape_configs:
  - job_name: neodesk-server
    authorization:
      type: Bearer
      credentials_file: /etc/prometheus/neodesk-token
    static_configs:
      - targets: ["<server-address>:21114"]

  - job_name: neodesk-console
    scheme: https
    tls_config:
      insecure_skip_verify: true   # for the installers' self-signed certificate
    authorization:
      type: Bearer
      credentials_file: /etc/prometheus/neodesk-token
    static_configs:
      - targets: ["<server-address>:5443"]

  - job_name: neodesk-relay
    authorization:
      type: Bearer
      credentials_file: /etc/prometheus/neodesk-token
    static_configs:
      - targets: ["<relay-node-address>:21130"]
```

Unter Docker ist das Ziel des Servers Port 21121 und das der Konsole 3375 mit `scheme: http`, außer `HTTPS_ENABLED` ist eingeschaltet. Mit `METRICS_LISTEN` ist das Ziel des Servers dieser Port. Lass die Job-Namen mit `neodesk-` beginnen, weil die Alarmregeln ihre Ziele daran erkennen. [prometheus.yml](https://github.com/neo-stk/neodesk/blob/main/contrib/monitoring/prometheus/prometheus.yml) im Repository ist ein vollständiges Beispiel.

Ohne Token trägst du die Adresse des Prometheus-Servers in `METRICS_IP_ALLOWLIST` ein und lässt die Blöcke `authorization` weg.

### Helm {#helm}

Die Werte unter `metrics` im Chart setzen alles oben. Ersetzt `helm upgrade` einen Pod mit SQLite oder ohne Valkey oder Redis, [skaliere zuerst auf null](/docs/getting-started/kubernetes#updating-from-400-rc1-or-older). Jeder Pod liefert `/metrics` des Servers auf 21121 aus und das der Konsole auf 3375.

| Wert | Standard | Was er bewirkt |
|---|---|---|
| `metrics.enabled` | `true` | `METRICS_ENABLED`. `false` lässt auch den Service, die Monitore und die Regeln unten weg. |
| `metrics.runtime`, `http`, `rendezvous`, `relay`, `db`, `auth`, `events`, `jobs`, `console` | `true` | Die Gruppen, `METRICS_RUNTIME` und die übrigen |
| `metrics.httpBuckets` | `[]` | `METRICS_HTTP_BUCKETS`, als Liste oder kommagetrennt |
| `metrics.public` | `false` | `METRICS_PUBLIC` |
| `metrics.ipAllowlist` | `[]` | `METRICS_IP_ALLOWLIST`, als Liste oder kommagetrennt |
| `metrics.token` | | `METRICS_TOKEN`, im Secret `<release>-metrics`. Leer, solange ein ServiceMonitor oder PodMonitor eingeschaltet ist: Dann erzeugt das Chart einen zufälligen Token, der über Upgrades gleich bleibt. |
| `metrics.existingSecret`, `metrics.existingSecretKey` | leer, `token` | Ein eigenes Secret mit dem Token, im Namespace des Releases |
| `metrics.port` | | `METRICS_LISTEN`, etwa `21130`. Der Port heißt `metrics` am Pod und am Service `<release>-metrics`. |
| `metrics.annotations.enabled` | `false` | `prometheus.io/scrape`, `port` und `path` an den Pods, für ein Prometheus, das Ziele über Annotationen findet. Dieses Prometheus schickt keinen Token, trage sein Pod-Netz also in `metrics.ipAllowlist` ein. |
| `metrics.serviceMonitor.enabled` | `false` | Ein ServiceMonitor, der `<release>-metrics` mit dem Token abruft. Dazu `labels`, `interval` (`30s`), `scrapeTimeout` (`10s`), `path`, `scheme`, `tlsConfig`, `relabelings` und `metricRelabelings`. |
| `metrics.podMonitor.enabled` | `false` | Stattdessen ein PodMonitor, mit denselben Einstellungen. Schalte einen der beiden ein, nicht beide. |
| `metrics.prometheusRule.enabled` | `false` | Die [Alarme](#alert-rules) als PrometheusRule. Dazu `labels`, `selector`, die Schwellen jedes Alarms und `additionalRules`. |

ServiceMonitor, PodMonitor und PrometheusRule brauchen die CRDs des Prometheus Operators (`monitoring.coreos.com/v1`). Mit kube-prometheus-stack:

```bash
helm upgrade neodesk neodesk/deploy/helm/neodesk -n neodesk --reuse-values \
  --set metrics.serviceMonitor.enabled=true \
  --set metrics.serviceMonitor.labels.release=kube-prometheus-stack \
  --set metrics.prometheusRule.enabled=true \
  --set metrics.prometheusRule.labels.release=kube-prometheus-stack
```

Setze die Labels auf die, nach denen dein Prometheus Monitore und Regeln auswählt. Zur Installation siehe [Kubernetes](/docs/getting-started/kubernetes).

### Kubernetes-Manifeste {#kubernetes-manifests}

Die Manifeste in `deploy/kubernetes` lesen `METRICS_TOKEN` aus dem Secret `neodesk-secrets`. So ergänzt du ihn in einem Secret, das ohne ihn angelegt wurde:

```bash
kubectl -n neodesk patch secret neodesk-secrets --type merge \
  -p "{\"stringData\":{\"METRICS_TOKEN\":\"$(openssl rand -hex 32)\"}}"
kubectl -n neodesk rollout restart deployment/neodesk
```

Mit dem Prometheus Operator fügt `kubectl -n neodesk apply -f monitoring.yaml` den Service `neodesk-metrics` hinzu, einen ServiceMonitor, der den Token mitschickt, und die Alarme als PrometheusRule. Ändere darin das Label `release: kube-prometheus-stack` auf das, das dein Prometheus nutzt. Weitere Metrik-Einstellungen kommen wie `METRICS_TOKEN` ins Secret.

## Grafana-Dashboards {#grafana-dashboards}

Das Repository hat vier Dashboards in [contrib/monitoring/grafana/dashboards](https://github.com/neo-stk/neodesk/tree/main/contrib/monitoring/grafana/dashboards):

| Dashboard | Was es zeigt |
|---|---|
| NeoDesk / Overview | Versionen und Laufzeit jedes Ziels, Geräte nach Zustand und Transport, Relay-Sitzungen, Registrierungen, Ereignisse, abgelehnte Anfragen an die Client-API und die Hintergrundjobs mit der Zeit seit ihrem letzten Erfolg |
| NeoDesk / API | Anfragen nach Status und Methode, der Anteil der Serverfehler, Latenz, die meistgenutzten und langsamsten Routen, Anmeldungen und Fehler beim zweiten Faktor |
| NeoDesk / Relay and rendezvous | Relay-Sitzungen, Datenmenge und Sitzungsdauer, Treffer des Bandbreitenlimits, Verbindungen der Relay-Knoten, Rendezvous-Anfragen, Fehler nach Grund und ihre Dauer |
| NeoDesk / Runtime and database | CPU, Arbeitsspeicher, Dateideskriptoren, Goroutinen, Heap, Garbage Collection, Latenz und Fehler der Abfragen und der Verbindungspool |

![Das NeoDesk-Übersichts-Dashboard in Grafana: Geräte nach Zustand, Relay-Sitzungen, Laufzeit und Version](https://img.rath.li/neodeskapp/website/docs-monitoring/grafana-overview-light-11ec0902.png "1520x1867")

Jedes Dashboard hat oben zwei Variablen, die Prometheus-Datenquelle und die NeoDesk-Instanz, und Links, die zwischen den Dashboards wechseln und beide behalten. Die Latenz-Panels lassen WebSocket-, Tunnel- und Stream-Routen weg, weil diese Anfragen minutenlang offen bleiben.

Zum Importieren öffnest du in Grafana **Dashboards**, **New**, **Import**, lädst eine JSON-Datei aus dem Ordner hoch, wählst einen Ordner und klickst auf **Import**. Wiederhole das für jede Datei.

Um sie aus Dateien bereitzustellen, kopierst du [neodesk.yml](https://github.com/neo-stk/neodesk/blob/main/contrib/monitoring/grafana/provisioning/dashboards/neodesk.yml) in den Ordner `provisioning/dashboards` von Grafana, setzt darin `path` auf einen Ordner mit den JSON-Dateien und startest Grafana neu. Die Dashboards erscheinen dann in einem Ordner NeoDesk. Das Compose-Beispiel macht das für dich.

## Alarmregeln {#alert-rules}

[neodesk-alerts.yml](https://github.com/neo-stk/neodesk/blob/main/contrib/monitoring/prometheus/neodesk-alerts.yml) enthält diese Alarme:

| Alarm | Löst aus, wenn | Schwere |
|---|---|---|
| NeoDeskTargetDown | Ein Ziel `neodesk-*` 5 Minuten lang nicht abgerufen werden kann | critical |
| NeoDeskDevicesDroppedOffline | Die Zahl der Geräte online gegenüber vor 15 Minuten um mehr als 25 % gefallen ist, von mindestens 10, 2 Minuten lang | critical |
| NeoDeskAPIErrorRate | Mehr als 5 % der HTTP-Anfragen 10 Minuten lang mit einem Status 5xx enden | warning |
| NeoDeskAPILatencyHigh | Das 95. Perzentil der Antwortzeiten 10 Minuten lang über 1 Sekunde liegt | warning |
| NeoDeskClientAPIRateLimited | Die Client-API 10 Minuten lang mehr als 1 Anfrage pro Sekunde an ihren Grenzen ablehnt | warning |
| NeoDeskRelaySaturated | Das Bandbreitenlimit 10 Minuten lang öfter als 1-mal pro Sekunde greift | warning |
| NeoDeskMemoryGrowth | Der belegte Arbeitsspeicher 30 Minuten lang über 1 GB und über 50 % höher als vor 6 Stunden liegt | warning |
| NeoDeskJobFailing | Der letzte Lauf eines Hintergrundjobs fehlgeschlagen ist, 30 Minuten lang | warning |

NeoDeskTargetDown und NeoDeskMemoryGrowth erfassen Jobs, deren Namen mit `neodesk` beginnen. Bei anderen Job-Namen änderst du `job=~"neodesk.*"` in diesen beiden Regeln. Die Datei hat außerdem eine auskommentierte Regel NeoDeskRelaySaturated für offene Relay-Sitzungen. Trage dort deine eigene Grenze ein, um sie zu nutzen.

Zum Laden kopierst du die Datei neben deine `prometheus.yml`, trägst sie unter `rule_files` ein und lädst Prometheus neu:

```yaml
rule_files:
  - neodesk-alerts.yml
```

Alarme gehen über den Alertmanager raus, den du unter `alerting` in der `prometheus.yml` einträgst. `promtool check rules neodesk-alerts.yml` prüft die Datei nach einer Änderung.

Mit dem Prometheus Operator kommen Regeln aus PrometheusRule-Ressourcen. Das Helm-Chart erzeugt eine mit `metrics.prometheusRule.enabled=true`, und die Manifeste haben sie in `monitoring.yaml`. Die Schwellen des Charts stehen unter `metrics.prometheusRule`. Sie entsprechen der Tabelle, nur wartet NeoDeskDevicesDroppedOffline dort 5 Minuten, und es gibt zwei Prüfungen, die der Datei fehlen: Mit gesetztem `relaySaturated.maxSessions` löst der Alarm aus, wenn die Relay-Sitzungen `relaySaturated.ratio` (0,9) dieser Zahl übersteigen, und mit gesetztem `memoryGrowth.limitBytes`, wenn der Trend des Arbeitsspeichers der letzten 6 Stunden diese Grenze innerhalb von 4 Stunden erreicht. Ohne das Chart packst du die `groups` der Datei in eine eigene PrometheusRule:

```yaml
apiVersion: monitoring.coreos.com/v1
kind: PrometheusRule
metadata:
  name: neodesk
  labels:
    release: prometheus   # the label your Prometheus picks rules by
spec:
  groups:
    # the groups list from neodesk-alerts.yml, as it is
```

## Log-Format {#log-format}

Jede Zeile des Logs beginnt mit ihrer Zeit in UTC, als RFC 3339 mit Millisekunden:

```text
2026-12-02T14:03:05.123Z Server time zone: Europe/Berlin
```

Mit `LOG_FORMAT=json` schreibt der Server ein JSON-Objekt pro Zeile, mit `timestamp` (derselben Zeit), `level`, `component` und `message`. Log-Sammler lesen das, ohne es parsen zu müssen. `LOG_LEVEL` legt fest, wie viel er schreibt; siehe [Konfiguration](/docs/operations/configuration#console-sessions-and-logs).

## Audit-Einträge {#audit-entries}

Konsole und Server führen getrennte Audit-Aufzeichnungen, beide in der Datenbank:

- Das Audit-Protokoll der Konsole: was Menschen in der Konsole getan haben, etwa Anmeldungen, Freigaben und Änderungen an Geräten, Personen und Einstellungen.
- Die Ereignisse des Servers: Anmeldungen an der API, fehlgeschlagene Anmeldungen, Sperren, blockierte Adressen, Konfigurationsänderungen und abgewiesene Verbindungen. Jedes davon geht außerdem als Zeile mit `[audit]` ins Log, wobei Passwörter, Geheimnisse, Token und Schlüssel in den Details verborgen sind.

Beide erscheinen unter **Verwalten**, **Berichte und Protokoll**, **Audit-Protokoll**; siehe [Aktivität und Audit-Protokoll](/docs/console/activity#audit-log). Skripte lesen die Ereignisse des Servers von `/api/audit/events` auf dem API-Port, mit `limit`, `offset` und `action` in der Query. Das Konto oder der API-Schlüssel, mit dem sie das tun, braucht die Berechtigung, Audit-Protokolle zu sehen. Wie das Audit-Protokoll und jede Anmeldung gleich beim Schreiben an ein SIEM gehen, steht in [Weiterleitung an ein SIEM](/docs/operations/siem-forwarding).

Mit `AUDIT_LOG_FILE` hängt der Server außerdem jedes seiner Ereignisse an diese Datei an, ein JSON-Objekt pro Zeile mit `timestamp` (UTC mit Millisekunden, `2026-12-02T14:03:05.123Z`), `action`, `actor`, `target` und `details`. Nur das Konto, unter dem der Server läuft, darf die Datei lesen. Der Server hält die Datei offen und kürzt sie nie. Rotiere sie deshalb mit einem Werkzeug, das die Datei an Ort und Stelle kürzt, etwa mit `copytruncate` von logrotate.

## Wie lange Einträge aufbewahrt werden {#how-long-records-are-kept}

Einmal pro Stunde löscht der Server, was älter ist als diese Grenzen:

| Einträge | Aufbewahrt für |
|---|---|
| Das Audit-Protokoll der Konsole | 90 Tage, oder was **Audit-Protokoll und Server-Ereignisse aufbewahren für** unter **Einstellungen**, **Integrationen und E-Mail**, **Protokoll-Weiterleitung** sagt |
| Die Ereignisse des Servers | So lange wie das Audit-Protokoll |
| Verbindungs-, Dateiübertragungs- und Alarmeinträge, die Clients senden | 90 Tage |
| Verbindungssitzungen | 90 Tage |
| Warnungsverlauf, Fernbefehle, App-Nutzung, Ereignisse der Data Loss Prevention und Netzwerkprüfungen | 90 Tage |
| Gerätemetriken (CPU, Arbeitsspeicher, Datenträger) | 7 Tage |
| Beitrittsanfragen, die niemand beantwortet hat | 30 Tage |
| Verfügbarkeitsverlauf, wenn er eingeschaltet ist | 30 Tage, oder was **Verlauf aufbewahren (Tage)** unter **Einstellungen**, **Gerätestandards**, **Beitrittsregeln**, **Verfügbarkeitsverlauf** sagt |

Nur die Aufbewahrung des Audit-Protokolls samt den Ereignissen des Servers und die des Verfügbarkeitsverlaufs lassen sich ändern; siehe [Aufbewahrung](/docs/console/activity#retention). Das Log und die Datei aus `AUDIT_LOG_FILE` räumt der Server nicht auf.
