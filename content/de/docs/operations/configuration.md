---
title: Konfiguration
description: Wie der Server seine Einstellungen liest, wo du sie für Docker, Linux und Windows setzt, und die Einstellungen, die Betreiber am häufigsten ändern.
order: 1
---

Der Server und die Web-Konsole laufen in einem Prozess, und beide lesen ihre Einstellungen aus Umgebungsvariablen. Diese Seite zeigt, wo du sie für jede Installationsart setzt, und listet die auf, die du am ehesten änderst.

## Wie der Server seine Einstellungen liest {#how-the-server-reads-its-settings}

- Umgebungsvariablen: Jede Einstellung auf dieser Seite ist eine. Sofern nicht anders angegeben, akzeptieren Ein/Aus-Einstellungen in der Umgebung `1` oder `0`, `true` oder `false`, `yes` oder `no`, `y` oder `n` und `on` oder `off`, in beliebiger Groß- und Kleinschreibung.
- Kommandozeilen-Flags: Manche Einstellungen haben zusätzlich ein Flag, das in den Tabellen unten steht, und `neodesk-server -h` gibt alle aus. Wird eine Einstellung auf beiden Wegen gesetzt, gewinnt die Umgebungsvariable.
- Eine env-Datei: Wenn `NEODESK_ENV_FILE` eine Datei nennt, liest der Server sie einmal beim Start. Jede Zeile hat die Form `KEY=value`, und Zeilen, die mit `#` beginnen, sind Kommentare. Werte dürfen in Anführungszeichen stehen, und ` #` nach einem Wert beginnt einen Kommentar, wie in anderen `.env`-Dateien. Die Datei füllt nur Variablen, die in der Umgebung leer sind, und für jede Variable zählt die erste Zeile mit einem Wert. Bei jedem Start ergänzt der Server außerdem die Einstellungen seines Releases, die in der Datei fehlen, mit ihren Standardwerten.
- In der Konsole gespeicherte Einstellungen: Sobald du sie speicherst, liegen manche Einstellungen in der Datenbank und gewinnen gegen die Umgebung, die dann nur noch den ersten Standardwert liefert. Das sind die Verbindungsstrategie, die Einstellungen zur Zeitsynchronisation, die Sitzungsdauern der RustDesk-Clients und der Beitrittsmodus. **Öffentliche Client-Endpunkte** liegen in `public-endpoints.env` im Datenordner und gewinnen gegen `PUBLIC_SERVER_ID`, `PUBLIC_RELAY_SERVER` und `PUBLIC_API_URL`; speicherst du eine Adresse leer, zählt ihre Variable wieder. Zwei Schalter lassen stattdessen die Umgebung gewinnen: `ENROLLMENT_MODE_ENV_OVERRIDE` für den Beitrittsmodus und `PUBLIC_ENDPOINTS_ENV_OVERRIDE` für die öffentlichen Client-Endpunkte.

Starte den Server neu, nachdem du eine Variable geändert hast. Er liest seine Umgebung und die env-Datei nur beim Start.

## Docker {#docker}

Die Compose-Datei gibt jede Zeile der Datei `.env` daneben an den Container weiter (Docker Compose 2.24 oder neuer), deshalb gehören deine Einstellungen dorthin. Nach einer Installation mit dem Skript ist das `/opt/neodesk/docker/.env`. Ein Beispiel; setze für `<public-address>` die Adresse ein, unter der die Clients den Server erreichen:

```ini
RELAY_SERVERS=<public-address>
TRUST_PROXY=Y
LOGIN_RATE_LIMIT_MAX=10
```

Erstelle den Container danach im selben Ordner neu:

```bash
docker compose up -d
```

[Einstellungen in .env](/docs/getting-started/docker#settings-in-env) listet die Einstellungen der Compose-Datei selbst auf, etwa den Image-Tag.

Die Liste `environment:` in der Compose-Datei gewinnt gegen `.env`. Die meisten Einträge haben die Form `NAME=${NAME:-default}` und nehmen ihren Wert ohnehin aus `.env`, manche sind aber fest, darunter `HOST=0.0.0.0`, `CONSOLE_PORT=3375`, `API_ENABLED=false`, `DATA_DIR=/app/data` und die Pfade in den Volumes. Um die Konsole auf einem anderen Host-Port oder nur auf einer Adresse des Hosts zu veröffentlichen, setze `NEODESK_CONSOLE_PORT`, `NEODESK_CONSOLE_HTTPS_PORT` und `NEODESK_CONSOLE_BIND` in `.env`; siehe [Einen Port ändern](/docs/operations/ports#changing-a-port).

`ADMIN_USERNAME` und `ADMIN_PASSWORD` zählen nur vor dem ersten Start; die Compose-Datei gibt sie als erstes Admin-Konto weiter.

## Linux {#linux}

Der Installer betreibt den Server als systemd-Dienst `neodesk-server`, definiert in `/etc/systemd/system/neodesk-server.service`. Die Unit setzt `NEODESK_ENV_FILE` auf die env-Datei der Konsole, standardmäßig `/opt/NeoDeskConsole/.env`, und diese Datei enthält die meisten Einstellungen. Die Konsole kann sie unter **Einstellungen**, **Sicherungen und Updates**, **Konfigurationsdateien** ebenfalls bearbeiten; siehe [Konfigurationsdateien](/docs/operations/config-files).

Die Unit setzt außerdem selbst ein paar Variablen, und die gewinnen gegen die env-Datei: `GO_API_PORT=21114`, `MESH_ENABLED=Y` und die bei der Installation gewählte Verbindungsstrategie (`P2P_FIRST`, `ALWAYS_USE_RELAY`, `P2P_FALLBACK_MS` und `SAME_NAT_RELAY`). Ihre Kommandozeile übergibt die Relay-Adresse, die Schlüsseldatei, den API-Port, das Ratenlimit für Registrierungen und, wenn der Installer Zertifikate erzeugt hat, die TLS-Flags. Eine Variable in der env-Datei überschreibt das passende Flag, zum Beispiel überschreibt `RELAY_SERVERS` das Flag `-relay-servers`. Der Installer schreibt die Unit bei jedem Update und jeder Reparatur neu, mit den Argumenten und zusätzlichen Einstellungen, die sie vorher hatte.

Bearbeite die env-Datei und starte danach neu:

```bash
sudoedit /opt/NeoDeskConsole/.env
sudo systemctl restart neodesk-server
```

Der Installer kann auch Einstellungen ändern, die seine eingebaute Vorlage kennt, und startet den Dienst danach neu:

```bash
sudo neodesk-setup --set-config TRUST_PROXY=Y --set-config LOG_LEVEL=info
```

## Windows {#windows}

Der Installer registriert den Windows-Dienst `NeoDeskServer`. Seine env-Datei ist `C:\NeoDeskConsole\.env`. Der Dienst setzt ein paar Variablen selbst, im Wert `Environment` seines Registry-Schlüssels `HKLM\SYSTEM\CurrentControlSet\Services\NeoDeskServer`, und die gehen der env-Datei vor: `NEODESK_ENV_FILE`, `NEODESK_SUPERVISOR`, `GO_API_PORT=21114`, `MESH_ENABLED=Y` und die Verbindungsstrategie aus der Installation. Bearbeite die env-Datei und starte den Dienst danach neu:

```powershell
Restart-Service NeoDeskServer
```

In PowerShell als Administrator ändert dieser Befehl Einstellungen der Vorlage, wie `--set-config` unter Linux:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\NeoDesk\neodesk.ps1 -SetConfig KEY=VALUE
```

Baut der Server selbst Clients, nimmt er Werkzeuge aus `C:\tools` und `C:\vcpkg` nur, wenn kein anderes Konto diese Ordner ändern darf. Sonst nenne sie:

| Variable | Was sie nennt |
| --- | --- |
| `NEODESK_CLIENT_TOOLCHAIN_ROOT` | Den Ordner mit den Werkzeugen zum Bauen, etwa Flutter |
| `NEODESK_CLIENT_LLVM_ROOT` | Den Ordner von LLVM |
| `VCPKG_ROOT` | Den Ordner von vcpkg |

## Adressen und Ports {#addresses-and-ports}

| Variable | Standard | Flag | Was sie bewirkt |
|---|---|---|---|
| `SIGNAL_PORT` | `21116` | `-port` | Port des ID-Servers, TCP und UDP. Die Ausweich-API liegt zwei Ports darunter, der NAT-Test einen darunter und der WebSocket-ID-Server zwei darüber. Der Server liest `PORT` nicht. |
| `RELAY_PORT` | `21117` | `-relay-port` | Port des Relays. Das WebSocket-Relay liegt zwei darüber. |
| `GO_API_PORT` | `21114` | `-api-port` | Port der API des Servers. Ohne diese Variable nimmt der Server `API_PORT`, den auch die Client-API der Konsole nutzt, und bricht deshalb beim Start ab, solange diese Client-API eingeschaltet ist. Docker startet den Server mit `-api-port 21121`. |
| `RELAY_SERVERS` | erkannt | `-relay-servers` | Relay-Adresse, die der Server den Geräten gibt, als Host oder Host:Port, wenn in der Konsole kein **Öffentlicher Relay-Server** gespeichert ist. Ohne beides nutzt der Server seine erkannte öffentliche Adresse, danach seine LAN-Adresse. Unter Docker ermittelt der Entrypoint die öffentliche Adresse bei jedem Start. |
| `NODE_CONTROL_PORT` | `21123` | | Der Port, mit dem sich Relay-Knoten verbinden, siehe [Standorte und Relay-Knoten](/docs/operations/sites-and-relay-nodes). `0` schaltet Relay-Knoten aus. |
| `CONSOLE_PORT` | `3375` | | Port der Web-Konsole (bis 3.6.0-rc.4 5000; ältere Installationen behalten ihn, siehe [Ports und Firewall](/docs/operations/ports#the-consoles-port-before-360-rc5)). `0` schaltet die Konsole aus. Setze das bei einem Server ohne Konsole: Sonst antwortet die API auf 21114 anderen Rechnern erst vollständig, wenn die Konsole gestartet ist. |
| `HOST` | `127.0.0.1` | | Adresse, auf der die Konsole lauscht. Docker und die Installer setzen `0.0.0.0`. |
| `API_ENABLED`, `API_PORT`, `API_HOST` | `true`, `21121`, `0.0.0.0` | | Unter Linux und Windows beantwortet die Konsole auch die Client-API von RustDesk auf `API_PORT`, reicht sie an die API des Servers weiter und gibt den Clients diesen Port in ihrer API-Server-Adresse. Docker setzt `API_ENABLED=false`, weil die API des Servers dort auf 21121 liegt. |
| `GO_API_HOST` | alle Schnittstellen | | Adresse, auf der die Server-API lauscht. `API_HOST` gilt nur für die Client-API der Konsole. |
| `NEODESK_API_URL`, `HBBS_API_URL` | lokale Server-API | | Interne API-Adresse für Aufrufe der Konsole. Der erste nicht leere Wert gilt. |
| `RUSTDESK_API_PROXY` | an | | Leitet Anfragen an die Client-API von der Konsole an den Server weiter. |
| `WS_HBBS_HOST`, `WS_HBBR_HOST` | `localhost` | | Hosts, über die die Konsole ID-Server und Relay erreicht. |
| `WS_HBBS_PORT`, `WS_HBBR_PORT` | Signal- und Relay-Port | | Überschreiben die Signal- und Relay-Ports, die die Konsole für den Browser-Viewer und Statusprüfungen nutzt. Prüfe beide nach einer Portänderung. Der Kapazitätstest nutzt die WebSocket-Ports zwei darüber. |
| `RUSTDESK_API_TLS` | `auto` | | In der Umgebung wählen `http` und alle Aus-Werte unverschlüsseltes HTTP. Sonst nutzt der Port HTTPS, wenn die Konsole ihr Zertifikat laden kann. Der Installer akzeptiert nur `auto`, `true` und `false`. Die Installer setzen `false`, wenn sie ihr selbst signiertes Zertifikat erzeugen. |
| `PUBLIC_SERVER_ID`, `PUBLIC_RELAY_SERVER`, `PUBLIC_API_URL` | | | Die Adressen, die Clients bekommen, dieselben wie **Öffentliche Client-Endpunkte** unter **Einstellungen**, **Server**, **Allgemein**. Ein dort gespeicherter Wert gewinnt, außer `PUBLIC_ENDPOINTS_ENV_OVERRIDE` ist eingeschaltet. |
| `PANEL_PUBLIC_HOST` | | | Hostname der Konsole. Die Konsole nutzt ihn für die Client-Einrichtung, wenn nichts Genaueres gesetzt ist, und als Ziel ihrer HTTPS-Weiterleitung. Die Installer setzen ihn auf die Adresse, die die Clients nutzen, außer die env-Datei enthält schon einen. |
| `PANEL_PUBLIC_URL` | | | Adresse der Konsole in E-Mails. |

Belegen zwei erforderliche Dienste denselben Port, bricht der Start ab. Das Log nennt beide Einstellungen. Den zusätzlichen Port zwei unter `SIGNAL_PORT` lässt NeoDesk aus, wenn er belegt ist. Trage dann in RustDesk den **API-Server** ausdrücklich ein.

## Datenbank {#database}

| Variable | Standard | Flag | Was sie bewirkt |
|---|---|---|---|
| `DATABASE_URL` | | | Die Datenbank: ein Pfad zu einer SQLite-Datei oder eine `postgres://`-URL. Den Typ entnimmt der Server dem Schema. |
| `DB_URL`, `DB_TYPE` | `./db_v2.sqlite3` | `-db` | Werden weiterhin gelesen: `DB_URL` nennt die Datenbank, wenn `DATABASE_URL` leer ist. Ein `DB_TYPE`, der dem Schema von `DATABASE_URL` widerspricht, gewinnt, und das Log sagt das. Ein relativer Pfad beginnt im Arbeitsordner. |

Für eine ältere SQLite-Datei `auth.db` hat `AUTH_DB_PATH` Vorrang. Sonst sucht der Server zuerst im üblichen Linux-Datenordner der Konsole, dann nach `auth.db` in `CONSOLE_DATA_DIR` und `DATA_DIR`. Danach prüft er die Datei aus `NEODESK_AUTH_DB_PATH` und zuletzt Pfade relativ zur SQLite-Datenbank. Er nimmt die erste gefundene Datei.

Siehe [PostgreSQL](/docs/operations/postgresql).

## Verbindungen {#connections}

Die ersten sechs liefern die Anfangswerte für **Verbindungsstrategie** unter **Einstellungen**, **Server**, **Allgemein**. Sobald du diesen Abschnitt speicherst, gewinnen die gespeicherten Werte.

| Variable | Standard | Flag | Was sie bewirkt |
|---|---|---|---|
| `P2P_FIRST` | an | `-p2p-first` | Direkte Verbindungen zuerst. Aus schickt jede Sitzung über das Relay, ebenso `ALWAYS_USE_RELAY` (`-always-relay`). |
| `P2P_FALLBACK_MS` | `2000` | `-p2p-fallback-ms` | Wie lange ein Client eine direkte Verbindung versucht, bevor er das Relay nutzt, in Millisekunden. |
| `SAME_NAT_RELAY` | an | `-same-nat-relay` | Das Relay nutzen, wenn beide Computer dieselbe öffentliche IP-Adresse haben. |
| `ALLOW_SHARED_NAT_INITIATOR` | aus | `-allow-shared-nat-initiator` | Geräte, die sich eine öffentliche IP-Adresse teilen, Sitzungen ohne Anmeldung starten lassen. Siehe [Härtung](/docs/operations/security#limit-who-can-start-sessions). |
| `LOGGED_IN_ONLY_INITIATOR` | aus | `-logged-in-only-initiator` | Nur angemeldete RustDesk-Apps können Sitzungen starten. |
| `OPERATOR_ONLY_OUTBOUND` | aus | `-operator-only-outbound` | Nur Konten, die sich mit Geräten verbinden dürfen, können Sitzungen starten. |
| `ALLOW_LEGACY_OUTBOUND` | aus | | Lässt eine RustDesk-App, die sich nie als Gerät registriert hat, Sitzungen starten, immer über das Relay. Nur im Beitrittsmodus `open`. |
| `MASK` | | `-mask` | Der Adressbereich deines LANs, zum Beispiel `192.168.0.0/16`. Daran erkennt der Server, dass zwei Geräte im selben Netz sind. Ohne ihn gelten Adressen im selben /24 als ein Netz. |
| `PANEL_SIGNAL_PROXY_CIDRS` | `127.0.0.0/8,::1/128` | | Adressen, von denen aus die Brücke der Konsole für Remote Desktop im Browser den ID-Server erreicht. Ändere sie nur, wenn `WS_HBBS_HOST` eine andere Adresse dieses Servers nennt. |

## Geräte-Agents {#device-agents}

| Variable | Standard | Flag | Was sie bewirkt |
|---|---|---|---|
| `CDAP_ENABLED`, `CDAP_PORT` | an, `21122` | `-cdap`, `-cdap-port` | Das CDAP-Gateway für Geräte-Agents. Sobald **Gateway einschalten** oder **Gateway ausschalten** auf der Seite IoT-Geräte benutzt wurde, gewinnt diese Wahl gegen `CDAP_ENABLED`. |
| `CDAP_TLS`, `CDAP_TLS_REQUIRED` | aus | `-tls-cdap` | TLS auf dem CDAP-Port, mit `TLS_CERT` und `TLS_KEY`. `CDAP_TLS_REQUIRED` schaltet TLS ein und lehnt unverschlüsselte Verbindungen ab. Verwende für `CDAP_TLS` mit `--set-config` oder `-SetConfig` genau `Y`, `N`, `y`, `n`, `true`, `false`, `1` oder `0`. |
| `MESH_ENABLED` | an | | Unterstützung für MeshAgent-Geräte. |
| `CDAP_RATE_LIMIT`, `MESH_RATE_LIMIT` | je `30` | | Neue Verbindungen pro IP-Adresse und Minute. Jedes Gateway zählt separat. Nur positive ganze Zahlen ändern die Limits. |
| `MESH_ASSETS_DIR` | | | Ordner mit deiner Kopie von `neocore.js`. |
| `MESH_CORE_VERSION` | `1.2.0` | | Versionsangabe für den Agentenkern. |
| `MESH_AGENT_CERT_FILE` | `mesh_agent_server.pem` | | Das Zertifikat, an dem Mesh-Agents den Server erkennen. Einen bloßen Dateinamen sucht der Server neben seiner Schlüsseldatei. Fehlt die Datei beim Start, erzeugt der Server eine neue; siehe [Backup und Wiederherstellung](/docs/operations/backup#why-the-key-file-matters). |
| `MESH_WEB_CERT_FILE` | | | Das TLS-Zertifikat, das Mesh-Agents beim Verbinden sehen, wenn ein Reverse Proxy es hält. Ohne diese Variable nimmt der Server `TLS_CERT`. Siehe [Reverse Proxy und TLS](/docs/operations/reverse-proxy-tls#mesh-agents-behind-a-proxy). |

## Konsole, Sitzungen und Logs {#console-sessions-and-logs}

| Variable | Standard | Was sie bewirkt |
|---|---|---|
| `CONSOLE_DIR` | Installationsordner der Konsole | Hier sucht der Editor die `.env`. Übertragungen und temporäre Dateien bleiben unter diesem Ordner in `data/transfers` und `data/tmp`, auch wenn du `DATA_DIR` änderst. |
| `KEY_FILE` | `id_ed25519` | Pfad des Serverschlüssels ohne die Endung `.pub` des öffentlichen Schlüssels (Flag `-key-file`). |
| `KEYS_PATH` | Schlüsselordner der Plattform | Die Konsole prüft nacheinander `KEYS_PATH`, `RUSTDESK_DIR` und `RUSTDESK_PATH`. Ohne Vorgabe nutzt sie den Standardordner der Plattform. |
| `PUB_KEY_PATH`, `API_KEY_PATH` | `id_ed25519.pub`, `.api_key` im Schlüsselordner | Überschreiben die Pfade der Konsole zum öffentlichen Schlüssel und zum API-Schlüssel. |
| `NEODESK_CONSOLE_PATH`, `NEODESK_PATH` | Konsolen- und Serverordner | Legen die Basisordner der verwalteten Konfiguration fest. |
| `DATA_DIR` | `/app/data` unter Docker, sonst `data` im Ordner der Konsole | Wo die Konsole ihre Dateien ablegt: Sitzungsgeheimnis, Uploads, Schriften und Backups. |
| `SESSION_SECRET` | erzeugt und in `DATA_DIR/.session_secret` gespeichert | Signiert das Sitzungs-Cookie. Änderst du es, werden alle abgemeldet. |
| `SESSION_IDLE_TIMEOUT` | `1800000` | Millisekunden ohne Aktivität, nach denen eine Sitzung der Konsole endet (1 Minute bis 24 Stunden). Der Server speichert Aktivität höchstens einmal pro Minute (unter 4 Minuten nach jedem Viertel der Zeit), darum kann eine Sitzung bis zu so viel früher enden, nie später. |
| `SESSION_MAX_AGE` | `86400000` | Millisekunden nach der Anmeldung, nach denen eine Sitzung in jedem Fall endet (5 Minuten bis 7 Tage). |
| `SESSION_IDLE_WARN_MS` | `60000` | Wie lange vor dem Ende durch Inaktivität die Konsole warnt. |
| `SESSION_REMEMBER_MAX_AGE` | `2592000000` | Millisekunden, die eine Anmeldung mit **Angemeldet bleiben** hält: Ihr Cookie überdauert den Browser, und die Sitzung endet so lange nach der Anmeldung, ohne Ende durch Inaktivität. Mindestens `SESSION_MAX_AGE`, höchstens 90 Tage; `0` blendet **Angemeldet bleiben** aus. |
| `SESSION_MAX_PER_USER` | nicht gesetzt | Sitzungen, die ein Konto gleichzeitig haben darf. Solange der Wert nicht gesetzt ist, entscheidet **Eine Sitzung pro Konto** unter **Einstellungen**, **Anmeldung**: 1, wenn es eingeschaltet ist, sonst 10. Ein Wert hier entscheidet stattdessen und sperrt diesen Schalter. Eine weitere Anmeldung über die Grenze hinaus beendet die Sitzung, die am längsten nicht aktiv war; `0` erlaubt beliebig viele. Siehe [Dein Konto](/docs/people/your-account). |
| `CLIENT_SESSION_EXPIRY_DAYS`, `CLIENT_SESSION_SLIDING`, `CLIENT_SESSION_MAX_DAYS` | `7`, an, `30` | Anmeldesitzungen der Apps, auch von Apps, die die Adresse der Konsole als API-Server nutzen. Werte, die unter **Einstellungen**, **Anmeldung** gespeichert sind, gewinnen. |
| `STATUS_SYNC_INTERVAL` | `15` | Sekunden zwischen den Prüfungen des Onlinestatus. Außerhalb von 1 bis 86400 gilt der Standardwert. |
| `HEARTBEAT_STALE_THRESHOLD` | `90` | Liegt der letzte Kontakt länger als diese Anzahl Sekunden zurück, setzt die Prüfung das Gerät auf offline. Außerhalb von 1 bis 2592000 gilt der Standardwert. |
| `NEODESK_COMPANION_AUTO_IMPORT` | an | `off` hält die Konsole davon ab, alle 6 Stunden neue Releases von NeoDesk Companion zu importieren; siehe [Companion-Updates](/docs/console/companion#updates). |
| `NEODESK_CLIENT_RELEASE_DIR` | | Lokaler Ordner, aus dem ein Server ohne Zugriff auf GitHub die Release-Dateien der Clients und des Companions liest (der Server bietet jeweils die neueste Version im Ordner an). Für NeoDesk Headless braucht der Ordner die signierte Liste des Releases und nur die Pakete, die deine Geräte brauchen. Nur der eigene Benutzer des Servers oder ein Administrator darf dort schreiben, und die Dateien müssen direkt darin liegen: symbolischen Links folgt der Server nicht. |
| `DEFAULT_LANGUAGE` | `en` | Sprache für einen Browser, der keine verlangt. |
| `LOG_LEVEL` | `info` | `error`, `warn`, `info` oder `debug`, für den ganzen Prozess. Die env-Datei der Installer setzt `info`. |
| `LOG_FORMAT` | `text` | `text` oder `json`. |

## Sicherheit {#security}

| Variable | Standard | Flag | Was sie bewirkt |
|---|---|---|---|
| `ENROLLMENT_MODE` | `managed` | | `open`, `managed` oder `locked`, der Modus beim ersten Start. Ohne die Variable startet eine neue Installation in `managed`; eine Installation, die vor dem Update schon Konten, Geräte oder ein Schlüsselpaar hatte, bleibt `open`. Danach gewinnt der in der Konsole gewählte Modus, außer `ENROLLMENT_MODE_ENV_OVERRIDE` ist eingeschaltet. Siehe [Warten auf Beitritt](/docs/console/enrollment). |
| `TRUST_PROXY`, `TRUSTED_PROXIES` | aus | `-trust-proxy`, `-trusted-proxies` | Den weitergeleiteten Headern eines Reverse Proxys vertrauen. `TRUSTED_PROXIES` nennt die Adressen oder Netze der Proxys. Die Ports für die Apps nehmen weitergeleitete Header nur von diesen; ohne die Variable ignorieren sie sie, und der Server sagt das beim Start. Die Konsole nimmt sie von jedem, der ihren Port erreicht, solange `TRUSTED_PROXIES` nicht gesetzt ist, und danach nur noch von diesen Adressen. Siehe [Reverse Proxy und TLS](/docs/operations/reverse-proxy-tls#trusting-the-proxy). |
| `HTTPS_ENABLED`, `HTTPS_PORT`, `SSL_CERT_PATH`, `SSL_KEY_PATH` | aus, `5443` | | HTTPS, das die Konsole selbst ausliefert. Siehe [HTTPS ohne Proxy](/docs/operations/reverse-proxy-tls#https-without-a-proxy). |
| `TLS_CERT`, `TLS_KEY`, `TLS_SIGNAL`, `TLS_RELAY`, `TLS_API` | aus | `-tls-cert`, `-tls-key`, `-tls-signal`, `-tls-relay`, `-tls-api` | TLS auf den eigenen Ports des Servers. Signal und Relay nehmen dann unverschlüsselte und TLS-Verbindungen auf demselben Port an, ihre WebSocket-Ports nur noch TLS; `TLS_API` lässt auf dem API-Port nur noch HTTPS zu. |
| `JWT_SECRET` | erzeugt und in der Datenbank gespeichert | `-jwt-secret` | Signiert API-Token. |
| `PANEL_TRUST_SECRET`, `PANEL_TRUST_ALLOWED_HOSTS` | aus | | Ein gemeinsames Geheimnis mit mindestens 32 Zeichen. Damit erreichen die Änderungen der Konsole an Gerätegruppen die API als das angemeldete Konto statt als der API-Schlüssel der Konsole. Außerdem nimmt der API-Port dann Anfragen, die mit diesem Geheimnis signiert sind, vom selben Rechner oder von den Adressen in `PANEL_TRUST_ALLOWED_HOSTS` an, als das Konto, das sie nennen. Lass die Variable ungesetzt, außer ein Programm von dir signiert Anfragen auf diese Weise. |
| `REMOTE_TARGET_VAULT_KEY` | | | Verschlüsselt gespeicherte RDP- und VNC-Zugangsdaten. Ohne diese Variable ist dieser Speicher aus. Die Installer schreiben einen Schlüssel in die env-Datei; Docker erzeugt beim ersten Start einen und legt ihn im Datenvolume als `.remote_target_vault_key` ab. |
| `WS_ALLOWED_ORIGINS`, `API_WS_ALLOWED_ORIGINS` | | | Kommagetrennte Origins von Browserseiten, die WebSockets auf den Ports des Servers öffnen dürfen: `WS_ALLOWED_ORIGINS` für ID-Server und Relay, `API_WS_ALLOWED_ORIGINS` für den Event-Stream der API. Ist die Variable leer, nehmen ID-Server und Relay nur Seiten von localhost an und der Event-Stream nur Seiten von seinem eigenen Host. RustDesk-Clients senden keinen Origin und sind nicht betroffen. |
| `API_ALLOW_FROM` | | | IP-Adressen und CIDR-Bereiche durch Kommas getrennt, etwa `192.0.2.10,198.51.100.0/24`, die auf dem API-Port des Servers (21114, in Docker 21121) neben diesem Rechner die ganze API bekommen. Andere Rechner bekommen dort nur die Client-API. Für Skripte, SDK-Clients und Monitoring auf anderen Rechnern. Siehe [Der API-Port](/docs/operations/ports#the-api-port-on-linux-and-windows). |
| `CONSOLE_ALLOW_FROM` | | | IP-Adressen und CIDR-Bereiche durch Kommas getrennt, etwa `192.0.2.0/24,2001:db8::/32`, die sich an der Konsole anmelden und eine Konsolensitzung behalten dürfen. Hier gesetzt, entscheidet es über **Erlaubte Netzwerke** unter **Einstellungen**, **Anmeldung** und sperrt dieses Feld. Es zählt die Adresse, die `TRUST_PROXY` ergibt. API-Tokens, NeoDesk Desktop und die Geräte sind nicht betroffen. Siehe [Erlaubte Netzwerke](/docs/operations/security#allowed-networks). |
| `METRICS_IP_ALLOWLIST`, `METRICS_PUBLIC`, `METRICS_TOKEN` | | | Wer `/metrics`, `/api/health/detail` und `/api/server/stats` ohne API-Schlüssel lesen darf. Siehe [Metriken](#metrics). |
| `BLOCKLIST_FILE` | `blocklist.txt` neben der Schlüsseldatei | `-blocklist` | Datei mit IP-Adressen, Adressbereichen und Geräte-IDs, die abgewiesen werden. Siehe [Härtung](/docs/operations/security#block-addresses-and-devices). |
| `AUDIT_LOG_FILE` | | `-audit-log` | Schreibt die Audit-Ereignisse des Servers als JSON-Zeilen in diese Datei. Siehe [Monitoring](/docs/operations/monitoring#audit-entries). |

## Anmeldung und Ratenlimits {#sign-in-and-rate-limits}

Die meisten Limits zählen Anfragen pro Client-Adresse, einige pro Konto. Hinter einem Reverse Proxy setzt du `TRUST_PROXY` und `TRUSTED_PROXIES`, sonst zählt jede Anfrage so, als käme sie vom Proxy.

| Variable | Standard | Was sie bewirkt |
|---|---|---|
| `LOGIN_RATE_LIMIT_MAX` | `5` | Anmeldeversuche und Codes für den zweiten Faktor pro Adresse und Zeitfenster. |
| `RATE_LIMIT_WINDOW_MS` | `60000` | Zeitfenster für Anmeldeversuche, `RATE_LIMIT_MAX` und `PANEL_READ_RATE_LIMIT_MAX`. |
| `RATE_LIMIT_MAX` | `100` | Allgemeines Limit der Konsolen-API pro Adresse und Zeitfenster. Das Speichern des Layouts und lesende Anfragen angemeldeter Benutzer zählen hier nicht. |
| `PANEL_READ_RATE_LIMIT_MAX` | `600` | Lesende Anfragen eines angemeldeten Kontos pro Zeitfenster. Sie zählen nicht zu `RATE_LIMIT_MAX`. |
| `API_MAX_FAILED_ATTEMPTS` | `10` | Fehlgeschlagene Anmeldungen eines Kontos von einer Adresse innerhalb des Versuchsfensters, nach denen das Konto für diese Adresse gesperrt wird. |
| `API_LOCKOUT_MINUTES` | `15` | Wie lange diese Sperre nach dem letzten Fehlversuch dauert. |
| `API_ATTEMPT_WINDOW` | `15` | Das Versuchsfenster in Minuten. |
| `API_IP_RATE_LIMIT` | `30` | Fehlgeschlagene Anmeldungen von einer Adresse, für beliebige Konten, innerhalb des Fensters, bevor die Adresse abgewiesen wird. |
| `SIGNAL_RATE_LIMIT_PER_IP` | `20` | Pro Adresse und Minute: neue Geräteregistrierungen und Verbindungen zum ID-Server von einer unbekannten Adresse (Flag `-signal-rate-limit-per-ip`). Eine Adresse, die in der letzten Stunde eine Sitzung hatte, bekommt 60-mal so viele Verbindungen. Erhöhe den Wert, wenn du viele Geräte hinter einer öffentlichen Adresse einrichtest; `0` schaltet das Limit aus. |
| `RELAY_MAX_CONNS_PER_IP` | `20` | Offene Relay-Verbindungen pro Adresse ohne genehmigte Sitzung (Flag `-relay-max-conns-ip`). Eine Adresse kann 25-mal so viele genehmigte Sitzungen haben, also 500. `0` heißt kein Limit. |

### Eigene Limits pro Minute {#separate-limits-per-minute}

Diese Zähler nutzen auch bei geändertem `RATE_LIMIT_WINDOW_MS` eine Minute. Sie zählen pro Adresse, soweit nicht anders angegeben. IPv6-Adressen im selben /64 teilen sich einen Zähler.

| Variable | Standard | Was sie zählt |
|---|---|---|
| `PANEL_PREFERENCE_RATE_LIMIT_MAX` | `30` | Speichervorgänge für das Layout pro angemeldetem Benutzer, sonst pro Adresse. |
| `WIDGET_RATE_LIMIT_MAX` | `600` | Widget-Anfragen außer lesenden Anfragen angemeldeter Benutzer. |
| `VIEWER_PAGE_RATE_LIMIT_MAX` | `120` | Aufrufe von Viewer-Seiten. Ohne Vorgabe gilt `RDCLIENT_PAGE_RATE_LIMIT_MAX`. |
| `UPLOAD_RATE_LIMIT_MAX` | `30` | Upload-Anfragen. |
| `FILE_ACCESS_RATE_LIMIT_MAX` | `120` | Dateizugriffe. |
| `ND_REGISTER_RATE_LIMIT_MAX` | `20` | Registrierungen über die Konsolen-API. Der ID-Server zählt seine Registrierungen separat. |

## Metriken {#metrics}

Die Prometheus-Metriken von Server, Konsole und Relay-Knoten. Jede Gruppe ist standardmäßig eingeschaltet. Was jede Gruppe enthält, wer die Metriken lesen darf und wie du Prometheus einrichtest, steht unter [Monitoring](/docs/operations/monitoring#prometheus-metrics).

| Variable | Standard | Was sie bewirkt |
|---|---|---|
| `METRICS_ENABLED` | an | Jeder `/metrics`-Endpunkt. Aus: keiner antwortet. |
| `METRICS_RUNTIME` | an | Die Metriken der Go-Laufzeit und des Prozesses, `go_*` und `process_*`. |
| `METRICS_HTTP` | an | Anzahl und Dauer der Anfragen an die API des Servers und an die Konsole, `neodesk_http_*`. |
| `METRICS_RENDEZVOUS` | an | Die Punch-Hole- und Relay-Anfragen an den ID-Server, `neodesk_rendezvous_*`. |
| `METRICS_RELAY` | an | Übertragene Bytes und Sitzungsdauer, auf dem Server und auf Relay-Knoten. |
| `METRICS_DB` | an | Laufzeiten der Anweisungen und der Verbindungspool der Datenbank des Servers, `neodesk_db_*`. |
| `METRICS_AUTH` | an | Anmeldungen und abgelehnte Codes des zweiten Faktors, `neodesk_auth_*`. |
| `METRICS_EVENTS` | an | Veröffentlichte und verworfene Ereignisse des Event-Bus des Servers, `neodesk_events_*`. |
| `METRICS_JOBS` | an | Läufe der Hintergrundjobs, `neodesk_job_*`. |
| `METRICS_CONSOLE` | an | Das eigene `/metrics` der Konsole, auf ihrem Port. |
| `METRICS_HTTP_BUCKETS` | `0.005,0.01,0.025,0.05,0.1,0.25,0.5,1,2.5,5,10` | Grenzen des Histogramms der HTTP-Dauer in Sekunden, kommagetrennt und aufsteigend. |
| `METRICS_LISTEN` | | Ein eigener Port für `/metrics` des Servers, als Port, `:port` oder `host:port`, etwa `21130`. Der API-Port liefert `/metrics` dann nicht mehr aus. |
| `METRICS_PUBLIC` | aus | Alle dürfen die Metriken lesen. Nur hinter einer Firewall. |
| `METRICS_IP_ALLOWLIST` | | IP-Adressen und CIDR-Bereiche, kommagetrennt, die die Metriken ohne Schlüssel lesen dürfen. |
| `METRICS_TOKEN` | | Ein Token, den jeder Metrik-Endpunkt als `Authorization: Bearer <token>` annimmt. |
| `NODE_METRICS_PORT` | | Nur Relay-Knoten: der Port für `/metrics` des Knotens. Leer oder `0`: aus. |

## E-Mail {#mail}

Die Konsole nutzt diese Variablen nur, solange unter **Einstellungen**, **Integrationen und E-Mail**, **E-Mail** kein Mailserver gespeichert ist (siehe [E-Mail-Einstellungen](/docs/console/settings/email)). Sie liest sie bei jedem Versand.

| Variable | Standard | Was sie bewirkt |
|---|---|---|
| `SMTP_HOST` | | Mailserver. Ohne ihn ist der Mailversand aus. |
| `SMTP_PORT` | `587` | Port des Mailservers. |
| `SMTP_SECURE` | `false` | `true` für TLS ab dem ersten Byte, meist Port 465. |
| `SMTP_USER`, `SMTP_PASS` | | Zugangsdaten. |
| `SMTP_FROM` | `neodesk@localhost` | Absenderadresse. |
| `SMTP_ALERT_EMAIL` | | Wohin Warnungen gehen. |
| `SMTP_TLS_VERIFY` | `true` | `false` überspringt die Prüfung des Zertifikats des Mailservers. |
| `SMTP_REQUIRE_TLS` | `true` | `false` erlaubt die Anmeldung ohne TLS, für einen Mailserver in einem vertrauenswürdigen Netz. |

## Abrechnung und Zeit {#billing-and-time}

Was die [Abrechnung](/docs/console/billing) zählt, und die Serveruhr, auf die
sie sich verlässt. Die Einstellungen der Uhr und die Zeitzone lassen sich auch
unter **Einstellungen**, **Server**, **Zeit** setzen; siehe
[Zeiteinstellungen](/docs/console/settings/time).

| Variable | Standard | Was sie bewirkt |
|---|---|---|
| `BILLING_REQUIRE_WORK_REPORT` | bei den Installern für Linux und Windows an, ohne Vorgabe aus | Der erste Wert von **Arbeitsbericht erforderlich** unter Abrechnung, **Abrechnungseinstellungen**. An: Eine beendete abgerechnete Sitzung wartet auf einen Arbeitsbericht. Sobald die Einstellung in der Konsole gespeichert ist, gilt der Wert der Konsole. |
| `BILLING_ROUNDING_MINUTES` | `1` | Der erste Wert von **Rundung neuer Pakete** unter Abrechnung, **Abrechnungseinstellungen**: der Schritt, mit dem ein neues Paket startet. Sobald die Einstellung in der Konsole gespeichert ist, gilt der Wert der Konsole. |
| `SERVER_TIMEZONE` | `UTC` | Die Zeitzone des Servers, ein IANA-Name wie `Europe/Berlin`: Abrechnungsmonate, Wartungsfenster, geplante Berichte und Sicherungen, Alarm-Mails und Flottenpläne zählen in ihr. Ein unbekannter Name hält den Server beim Start an. Eine unter **Einstellungen**, **Server**, **Zeit** gespeicherte Zone hat Vorrang. |
| `NTP_SERVERS` | `pool.ntp.org,time.google.com,time.cloudflare.com` | Die Zeitserver, mit denen der Server seine Uhr vergleicht, durch Kommas getrennt. |
| `BILLING_REQUIRE_SYNCED_CLOCK` | an | Sitzungen zu Geräten mit Supportpaket ablehnen, solange die Uhr nicht synchronisiert ist. |
| `BILLING_MAX_CLOCK_SKEW_MS` | `2000` | Wie weit die Uhr abweichen darf, in Millisekunden, bevor sie als nicht synchronisiert gilt. |
| `BILLING_TRUST_OS_NTP` | bei beiden nativen Installern an, ohne Vorgabe nur unter Linux an | Antwortet kein Zeitserver, kann Linux den Abgleichstatus von `timedatectl` nutzen. Unter Windows gibt es diesen Rückgriff nicht. |
