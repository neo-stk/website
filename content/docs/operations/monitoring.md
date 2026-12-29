---
title: Monitoring
description: Health checks, Prometheus metrics of the server, console and relay nodes, Grafana dashboards, alert rules, audit entries and how long records are kept.
order: 9
icon: monitoring
---

This page lists what an outside monitor can ask the server, who may read it, how to set up Prometheus and Grafana, and where the audit entries end up. For the logs and quick checks by hand, see [Troubleshooting](/docs/operations/troubleshooting#where-the-logs-are). The console itself shows the machine's load of the last minutes under [Server status](/docs/operations/server-status), and the [capacity test](/docs/operations/capacity-test) measures how many connections the server handles. To have the server watch other hosts and ports, such as the office router, use [Network monitoring](/docs/console/network-monitoring).

## Health checks

| Address | Port | Who may read it | Answer |
|---|---|---|---|
| `/health` | The console's: 3375 (5000 on installs from before 3.6.0-rc.5), or 5443 when it serves HTTPS | Anyone | `{"status":"ok","timestamp":"..."}` |
| `/api/health` | 21121 on every install type, and the server's API on 21114 on Linux and Windows | Anyone | `{"status":"ok","version":"..."}` |
| `/api/health/detail` | The server's API: 21121 in Docker, 21114 on Linux and Windows | As for the server's `/metrics`, see [Who may read the metrics](#who-may-read-the-metrics) | Devices registered and online, relay sessions, uptime, whether the clock is synced, and the connection strategy |
| `/api/server/stats` | The server's API | As for the server's `/metrics` | Version, memory, uptime and device counts |

A check of `/health` through your reverse proxy tests the proxy and the console together. The ID server and the relay speak no HTTP; check that their TCP ports accept connections, or run `neodesk-server check` as shown in [Troubleshooting](/docs/operations/troubleshooting#health-checks).

In Docker the container's own health check asks the console and the API, over HTTPS first when `HTTPS_ENABLED` or `TLS_API` is on, and `docker compose ps` shows the result.

## Prometheus metrics

NeoDesk serves metrics in the Prometheus text format from three kinds of targets: the server, the web console and relay nodes. Every group of metrics is on by default. The [Grafana dashboards and alert rules](#grafana-dashboards) in the repository build on them.

### Where the metrics answer

| Target | Address | Default |
|---|---|---|
| Server | `/metrics` on the server's API port: 21121 in Docker, 21114 on Linux and Windows. With `METRICS_LISTEN` set, on that port instead. | On |
| Console | `/metrics` on the console's port, 3375. When the console serves HTTPS, as after the Linux and Windows installers, on the HTTPS port, 5443; 3375 then only redirects there. | On (`METRICS_CONSOLE`) |
| Relay node | `/metrics` on `NODE_METRICS_PORT` of the node | Off until the port is set |

On Linux and Windows, 21121 is the console's client API port, and it never serves `/metrics`. `METRICS_LISTEN` moves only `/metrics`: `/api/health/detail` and `/api/server/stats` stay on the API port. The `METRICS_LISTEN` port uses TLS when the API does (`TLS_API`). `METRICS_ENABLED=off` turns every `/metrics` endpoint off.

### Who may read the metrics

Every metrics endpoint answers:

- everyone, with `METRICS_PUBLIC=Y`,
- the addresses and ranges in `METRICS_IP_ALLOWLIST`, comma-separated. The server checks the address the connection comes from, which behind a reverse proxy is the proxy's. The console checks the client's address as it sees it, which with `TRUST_PROXY` is the forwarded one,
- a request with `Authorization: Bearer <token>`, where the token is the value of `METRICS_TOKEN`,
- on the server and the console only, an account or key with the **View metrics** permission: on the server an API key or a sign-in token of the API, on the console a signed-in session or an [API token](/docs/command-line/api-tokens). A relay node has no accounts and takes only the three ways above.

Everyone else gets 401, and a signed-in caller without **View metrics** gets 403. The same rules guard `/api/health/detail` and `/api/server/stats`.

For a scraper, use `METRICS_TOKEN` or `METRICS_IP_ALLOWLIST`. The server API key that **Manage**, **Add devices**, **Manual setup** shows under **For scripts** can manage the whole server, so don't give it to Prometheus. For a look by hand from the server itself, with the token in `METRICS_TOKEN`:

```bash
curl -H "Authorization: Bearer $METRICS_TOKEN" http://127.0.0.1:21114/metrics
```

In Docker the port is 21121.

### Scrapers on other hosts

The server's API port gives callers from other hosts only the client API; see [The API port](/docs/operations/ports#the-api-port-on-linux-and-windows). `/metrics`, `/api/health/detail` and `/api/server/stats` answer a Prometheus server on another host only when:

- its address is in `METRICS_IP_ALLOWLIST`,
- it sends the `METRICS_TOKEN` bearer token,
- `METRICS_PUBLIC=Y` is set,
- or its address is in `API_ALLOW_FROM` and it sends an API key or sign-in token with **View metrics**.

An API key from a host that is not in `API_ALLOW_FROM` gets 404 there. In Docker, a Prometheus container next to NeoDesk is another host too. The `METRICS_LISTEN` port and the console's port apply the rules of the previous section as they are.

### Settings

The server reads these at start, from the same place as its other settings (see [Configuration](/docs/operations/configuration)). Restart the server after a change. On/off settings take `Y` or `N`, `1` or `0`, `true` or `false`, `yes` or `no`, and `on` or `off`.

| Variable | Default | What it does |
|---|---|---|
| `METRICS_ENABLED` | on | Every `/metrics` endpoint. Off: the server, the console and relay nodes serve none. |
| `METRICS_RUNTIME` | on | The Go runtime and process metrics, `go_*` and `process_*`. |
| `METRICS_HTTP` | on | `neodesk_http_*` of the server's API and of the console. |
| `METRICS_RENDEZVOUS` | on | `neodesk_rendezvous_*`: the ID server's punch-hole and relay requests. |
| `METRICS_RELAY` | on | `neodesk_relay_bytes_total` and `neodesk_relay_session_duration_seconds`, on the server and on relay nodes. |
| `METRICS_DB` | on | `neodesk_db_*`: statement times and the connection pool of the server's database. |
| `METRICS_AUTH` | on | `neodesk_auth_*`: sign-ins and refused second-factor codes. |
| `METRICS_EVENTS` | on | `neodesk_events_*`: the server's event bus. |
| `METRICS_JOBS` | on | `neodesk_job_*`: the background jobs. |
| `METRICS_CONSOLE` | on | The console's own `/metrics`. |
| `METRICS_HTTP_BUCKETS` | `0.005,0.01,0.025,0.05,0.1,0.25,0.5,1,2.5,5,10` | Bounds of the HTTP duration histogram, in seconds, comma-separated and ascending. A list that isn't valid falls back to the default, and the log says so. |
| `METRICS_LISTEN` | | A port of its own for the server's `/metrics`: a port, `:port` or `host:port`, such as `21130`. Empty: `/metrics` answers on the API port. |
| `METRICS_PUBLIC` | off | Everyone may read the metrics. Use it only behind a firewall. |
| `METRICS_IP_ALLOWLIST` | | IP addresses and CIDR ranges, comma-separated, that may read the metrics without a key. |
| `METRICS_TOKEN` | | A token that every metrics endpoint accepts as `Authorization: Bearer <token>`. Make one with `openssl rand -hex 32`. |
| `NODE_METRICS_PORT` | | Relay nodes only: the port of the node's `/metrics`, such as `21130`. Empty or `0`: off. |

### The metrics

The tables group the metrics as the settings above switch them. Counters count from the start of the process.

#### Always there

These come with `METRICS_ENABLED` alone. All of them except `neodesk_build_info` existed before and keep their names, types and labels, so dashboards and alerts built on them keep working.

| Metric | Type | What it shows |
|---|---|---|
| `neodesk_build_info{version}` | gauge | Always 1, with the running version as its label. New, on every target. |
| `neodesk_uptime_seconds` | gauge | Time since the process started. On every target. |
| `neodesk_peers_total` | gauge | Devices the ID server holds right now |
| `neodesk_peers_online`, `neodesk_peers_degraded`, `neodesk_peers_critical`, `neodesk_peers_offline` | gauge | Those devices by state: degraded after 2 missed heartbeats, critical after 4 |
| `neodesk_peers_udp`, `neodesk_peers_tcp`, `neodesk_peers_ws` | gauge | Devices connected over UDP, TCP and WebSocket |
| `neodesk_peers_banned` | gauge | Banned devices. The server reads the count from the database at most every 10 seconds. |
| `neodesk_registrations_total` | counter | Devices that registered with the ID server |
| `neodesk_expired_total` | counter | Devices the ID server dropped because their heartbeats stopped |
| `neodesk_relay_active_sessions` | gauge | Sessions going through the relay now. Also on relay nodes. |
| `neodesk_relay_sessions_total` | counter | Relay sessions. Also on relay nodes. |
| `neodesk_bandwidth_throttle_hits_total` | counter | How often the relay's overall bandwidth limit held data back. Also on relay nodes. |
| `neodesk_blocklist_entries` | gauge | Entries in the blocklist |
| `neodesk_event_subscribers` | gauge | Open event streams of the API |
| `neodesk_audit_events_total` | counter | Server events logged |
| `neodesk_billing_pending_relays` | gauge | Relay sessions of [Billing](/docs/console/billing) that wait for their pairing |
| `neodesk_client_api_dropped_total{limit}` | counter | Heartbeat and system information calls of clients that the client API refused because of a limit, with `limit` `device` or `address` |
| `neodesk_goroutines`, `neodesk_memory_alloc_bytes`, `neodesk_memory_sys_bytes` | gauge | The server process |

Apart from `neodesk_build_info` and `neodesk_uptime_seconds`, these are on the server only, and the three relay metrics on relay nodes too.

The client API takes up to 40 heartbeats a minute from one device, and up to 6000 a minute from one address, so many computers behind one office address fit. The other calls of the apps that name their device count the same way, 60 a minute for each device with the same ceiling of 6000 for the address; sign-in and enrollment still count per address. An IPv6 address counts as its /64. A call over a limit gets 429 with `Retry-After`, and the log has one line per address and limit a minute.

Relay nodes also have `neodesk_node_connected` (gauge), which is 1 while the node's control connection to the central server is up and 0 while it is down.

#### Runtime (`METRICS_RUNTIME`) {#runtime}

The standard metrics of the Prometheus Go client, on every target: `go_goroutines`, `go_memstats_*`, `go_gc_duration_seconds`, `process_cpu_seconds_total`, `process_resident_memory_bytes`, `process_open_fds`, `process_max_fds`, `process_start_time_seconds` and the rest of that set.

#### HTTP requests (`METRICS_HTTP`) {#http-requests}

On the server and on the console, each for its own requests.

| Metric | Type | What it shows |
|---|---|---|
| `neodesk_http_requests_total{method, route, status}` | counter | HTTP requests |
| `neodesk_http_request_duration_seconds{method, route}` | histogram | Time to answer a request, with the buckets of `METRICS_HTTP_BUCKETS` |

- `method`: `GET`, `HEAD`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS`, or `other`.
- `route`: the route pattern that answered, never the path itself, so a device ID in a path shows as `{id}` and IDs and tokens don't end up in labels. `unmatched` when no route matched.
- `status`: the class of the answer, `1xx` to `5xx`.

#### Rendezvous (`METRICS_RENDEZVOUS`) {#rendezvous}

On the server only.

| Metric | Type | What it shows |
|---|---|---|
| `neodesk_rendezvous_requests_total{type, transport}` | counter | Punch-hole and relay requests the ID server received. `type` is `punch_hole` or `relay`, `transport` is `udp`, `tcp` or `ws`. |
| `neodesk_rendezvous_failures_total{type, reason}` | counter | Requests answered with a failure. For punch-hole requests `reason` is `offline`, `id_not_exist`, `license_mismatch`, `license_overuse` or `refused`. For relay requests it is `offline`, `not_authorized`, `protocol_mismatch`, `billing`, `ticket_rejected`, `relay_unavailable` or `refused`. |
| `neodesk_rendezvous_request_duration_seconds{type}` | histogram | Time the ID server spends on a request until it answers or forwards it, from 0.5 ms to 2.5 s |

#### Relay (`METRICS_RELAY`) {#relay}

On the server and on relay nodes.

| Metric | Type | What it shows |
|---|---|---|
| `neodesk_relay_bytes_total` | counter | Bytes the relay carried, both directions together, counted as they pass |
| `neodesk_relay_session_duration_seconds` | histogram | How long relay sessions lasted, from pairing to the end, from 1 second to 24 hours |

#### Database (`METRICS_DB`) {#database}

On the server only, for its database, SQLite or PostgreSQL.

| Metric | Type | What it shows |
|---|---|---|
| `neodesk_db_query_duration_seconds{driver, op}` | histogram | Time of a statement. `driver` is `sqlite` or `postgres`, `op` is `query` for statements that read rows and `exec` for the rest. |
| `neodesk_db_query_errors_total{driver}` | counter | Statements that failed |
| `neodesk_db_pool_connections{driver, state}` | gauge | Connections of the pool, with `state` `in_use` or `idle` |
| `neodesk_db_pool_max_connections{driver}` | gauge | Most connections the pool opens |

#### Sign-ins (`METRICS_AUTH`) {#sign-ins}

On the server, for sign-ins to its API from outside the process. On the console, for sign-ins to the console and of RustDesk clients through it.

| Metric | Type | What it shows |
|---|---|---|
| `neodesk_auth_logins_total{result}` | counter | Sign-ins by `result`: `success`, `failure` (wrong credentials or code) or `locked` (refused after too many failures) |
| `neodesk_auth_2fa_failures_total` | counter | Second-factor codes that were refused |

A sign-in with the right password that still needs its second factor counts once, when the code is checked.

#### Events (`METRICS_EVENTS`) {#events}

On the server only.

| Metric | Type | What it shows |
|---|---|---|
| `neodesk_events_published_total` | counter | Events published on the server's event bus |
| `neodesk_events_dropped_total{reason}` | counter | Events dropped: `slow_subscriber` for a subscriber too slow to take them, `cluster_queue` when the queue to the other instances was full |

#### Background jobs (`METRICS_JOBS`) {#background-jobs}

On the server and on the console, each for its own jobs.

| Metric | Type | What it shows |
|---|---|---|
| `neodesk_job_runs_total{name, result}` | counter | Runs of a job, with `result` `success` or `failure` |
| `neodesk_job_last_run_timestamp_seconds{name}` | gauge | When the job last finished a run, as Unix time |
| `neodesk_job_last_success_timestamp_seconds{name}` | gauge | When the job last finished a run without an error |
| `neodesk_job_last_run_success{name}` | gauge | 1 when the last run succeeded, 0 when it failed |

The label is `name`, because Prometheus puts its own `job` label on every target. The console reports `account_life_cycle`, `integration_housekeeping`, `online_status_sync`, `scheduled_backups` and `session_cleanup`; the server reports `availability_history_cleanup` and `connection_session_cleanup`. A job shows up after its first run, and `scheduled_backups` only counts runs in which a backup was due.

### What the metrics don't measure

- The rendezvous duration is the time the server spends on a request, not the time until the two computers are connected.
- SQLite statements are timed until the first row is ready; reading the rest of the rows isn't counted. PostgreSQL statements are timed until the result has been read.
- The console's own database isn't timed. `neodesk_db_*` covers the server's database.
- Requests that switch to a WebSocket count with status `1xx` and have no duration, because they stay open for minutes.
- Scrapes on the `METRICS_LISTEN` port aren't counted in `neodesk_http_*`.
- Relayed bytes are one number for the whole relay, not per session or device.
- NeoDesk exports no relay capacity, so there is no metric for how close the relay is to its limit.
- Relay nodes have no HTTP, database, sign-in, event or job metrics.

## Set up Prometheus

Prometheus needs to reach each target and get past its rules. The examples use `METRICS_TOKEN`, which works on every target and from any host. Make a token, add it to the settings, restart, and give Prometheus the same token.

### Docker

Add the token to the `.env` next to the compose file, `/opt/neodesk/docker/.env` after an install with the script, with your token in place of `<token>`:

```ini
METRICS_TOKEN=<token>
```

Then recreate the container, in the same folder:

```bash
docker compose up -d
```

A Prometheus container on the NeoDesk network scrapes `neodesk:21121` for the server and `neodesk:3375` for the console. From another host it uses the published ports, 21121 and 3375. With `METRICS_LISTEN`, also add the port to the `ports:` of the `neodesk` service in the compose file, such as `- "21130:21130"`.

The repository has a [compose example](https://github.com/neo-stk/neodesk/tree/main/contrib/monitoring) that runs Prometheus and Grafana next to the NeoDesk stack, joins its network and loads the dashboards and alert rules. Put the same `METRICS_TOKEN` and a Grafana password in its `.env`, and check `NEODESK_NETWORK` (the install script's stack uses `docker_neodesk-net`). Then start it, in that folder:

```bash
docker compose up -d
```

Grafana is then at `http://localhost:3000` and Prometheus at `http://localhost:9090`, both on 127.0.0.1 only until `MONITORING_BIND=0.0.0.0` is set. The folder's README has the steps in full.

### Linux

Add the token to the env file and restart:

```bash
sudoedit /opt/NeoDeskConsole/.env
sudo systemctl restart neodesk-server
```

The server's metrics are on `http://<server-address>:21114/metrics`, a port the installer opens. The console's are on `https://<server-address>:5443/metrics`, with the installer's self-signed certificate unless you gave it your own. With `METRICS_LISTEN`, open its port in the firewall for the Prometheus host only; see [Firewall on Linux](/docs/operations/ports#firewall-on-linux).

### Windows

Add the token to `C:\NeoDeskConsole\.env`, then restart the service:

```powershell
Restart-Service NeoDeskServer
```

The ports are the same as on Linux. With `METRICS_LISTEN`, open its port in Windows Firewall for the Prometheus host, with its address in place of `<prometheus-address>`:

```powershell
New-NetFirewallRule -DisplayName "NeoDesk metrics" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 21130 -RemoteAddress <prometheus-address>
```

### Relay nodes

Set `NODE_METRICS_PORT` and `METRICS_TOKEN` on each node, and open that port to Prometheus only:

- Linux: add both to `/etc/neodesk-relay-node/node.env`, then `sudo systemctl restart neodesk-relay-node`.
- Docker: add both to the `.env` next to `docker-compose.relay-node.yml`, add the port to the `ports:` of the `relay-node` service, then `docker compose -f docker-compose.relay-node.yml up -d`.
- Windows: add both as lines to the value `Environment` of the registry key `HKLM\SYSTEM\CurrentControlSet\Services\NeoDeskRelayNode`, then `Restart-Service NeoDeskRelayNode`. Running the install script again for an update writes that value anew, so add them again afterwards.

The token travels in plain HTTP on a relay node, so scrape nodes over a private network or a VPN, or use `METRICS_IP_ALLOWLIST` on the node instead. See [Sites and relay nodes](/docs/operations/sites-and-relay-nodes).

### The scrape config

With the token in a file Prometheus reads, here `/etc/prometheus/neodesk-token`, your server's address in place of `<server-address>` and a relay node's address in place of `<relay-node-address>`:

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

In Docker the server's target is port 21121 and the console's is 3375 with `scheme: http`, unless `HTTPS_ENABLED` is on. With `METRICS_LISTEN`, the server's target is that port. Keep the job names starting with `neodesk-`, because the alert rules pick their targets by them. [prometheus.yml](https://github.com/neo-stk/neodesk/blob/main/contrib/monitoring/prometheus/prometheus.yml) in the repository is a full example.

Without a token, put the Prometheus server's address in `METRICS_IP_ALLOWLIST` and leave out the `authorization` blocks.

### Helm

The chart's `metrics` values set everything above. If `helm upgrade` replaces a pod on SQLite or without Valkey or Redis, [scale to zero first](/docs/getting-started/kubernetes#updating-from-400-rc1-or-older). Each pod serves the server's `/metrics` on 21121 and the console's on 3375.

| Value | Default | What it does |
|---|---|---|
| `metrics.enabled` | `true` | `METRICS_ENABLED`. `false` also leaves out the Service, monitors and rules below. |
| `metrics.runtime`, `http`, `rendezvous`, `relay`, `db`, `auth`, `events`, `jobs`, `console` | `true` | The groups, `METRICS_RUNTIME` and the rest |
| `metrics.httpBuckets` | `[]` | `METRICS_HTTP_BUCKETS`, as a list or comma-separated |
| `metrics.public` | `false` | `METRICS_PUBLIC` |
| `metrics.ipAllowlist` | `[]` | `METRICS_IP_ALLOWLIST`, as a list or comma-separated |
| `metrics.token` | | `METRICS_TOKEN`, kept in the Secret `<release>-metrics`. Empty while a ServiceMonitor or PodMonitor is on: the chart makes a random one that stays the same across upgrades. |
| `metrics.existingSecret`, `metrics.existingSecretKey` | empty, `token` | A Secret of your own with the token, in the release's namespace |
| `metrics.port` | | `METRICS_LISTEN`, such as `21130`. The port is named `metrics` on the pod and on the Service `<release>-metrics`. |
| `metrics.annotations.enabled` | `false` | `prometheus.io/scrape`, `port` and `path` on the pods, for a Prometheus that finds targets by annotations. That Prometheus sends no token, so put its pod network in `metrics.ipAllowlist`. |
| `metrics.serviceMonitor.enabled` | `false` | A ServiceMonitor that scrapes `<release>-metrics` with the token. Also `labels`, `interval` (`30s`), `scrapeTimeout` (`10s`), `path`, `scheme`, `tlsConfig`, `relabelings` and `metricRelabelings`. |
| `metrics.podMonitor.enabled` | `false` | A PodMonitor instead, with the same settings. Turn on one of the two, not both. |
| `metrics.prometheusRule.enabled` | `false` | The [alerts](#alert-rules) as a PrometheusRule. Also `labels`, `selector`, the thresholds of each alert and `additionalRules`. |

The ServiceMonitor, PodMonitor and PrometheusRule need the Prometheus Operator's CRDs (`monitoring.coreos.com/v1`). With kube-prometheus-stack:

```bash
helm upgrade neodesk neodesk/deploy/helm/neodesk -n neodesk --reuse-values \
  --set metrics.serviceMonitor.enabled=true \
  --set metrics.serviceMonitor.labels.release=kube-prometheus-stack \
  --set metrics.prometheusRule.enabled=true \
  --set metrics.prometheusRule.labels.release=kube-prometheus-stack
```

Set the labels to the ones your Prometheus picks monitors and rules by. See [Kubernetes](/docs/getting-started/kubernetes) for the install.

### Kubernetes manifests

The plain manifests in `deploy/kubernetes` read `METRICS_TOKEN` from the Secret `neodesk-secrets`. To add it to a Secret made without it:

```bash
kubectl -n neodesk patch secret neodesk-secrets --type merge \
  -p "{\"stringData\":{\"METRICS_TOKEN\":\"$(openssl rand -hex 32)\"}}"
kubectl -n neodesk rollout restart deployment/neodesk
```

With the Prometheus Operator, `kubectl -n neodesk apply -f monitoring.yaml` adds the Service `neodesk-metrics`, a ServiceMonitor that sends the token, and the alerts as a PrometheusRule. Change the label `release: kube-prometheus-stack` in it to the one your Prometheus uses. Other metrics settings go into the Secret like `METRICS_TOKEN`.

## Grafana dashboards

The repository has four dashboards in [contrib/monitoring/grafana/dashboards](https://github.com/neo-stk/neodesk/tree/main/contrib/monitoring/grafana/dashboards):

| Dashboard | What it shows |
|---|---|
| NeoDesk / Overview | Versions and uptime of every target, devices by state and transport, relay sessions, registrations, events, dropped client API requests, and the background jobs with the time since their last success |
| NeoDesk / API | Requests by status and method, the share of server errors, latency, the busiest and slowest routes, sign-ins and second-factor failures |
| NeoDesk / Relay and rendezvous | Relay sessions, traffic and session length, bandwidth throttle hits, relay node connections, rendezvous requests, failures by reason and their duration |
| NeoDesk / Runtime and database | CPU, memory, file descriptors, goroutines, heap, garbage collection, query latency and errors, and the connection pool |

![The NeoDesk overview dashboard in Grafana: devices by state, relay sessions, uptime and version](https://img.rath.li/neodeskapp/website/docs-monitoring/grafana-overview-light-11ec0902.png "1520x1867")

Each dashboard has two variables at the top, the Prometheus data source and the NeoDesk instance, and links that switch between the dashboards and keep both. The latency panels leave out WebSocket, tunnel and stream routes, because those requests stay open for minutes.

To import them in Grafana, open **Dashboards**, **New**, **Import**, upload a JSON file from the folder, pick a folder and click **Import**. Repeat for each file.

To provision them from files, copy [neodesk.yml](https://github.com/neo-stk/neodesk/blob/main/contrib/monitoring/grafana/provisioning/dashboards/neodesk.yml) into Grafana's `provisioning/dashboards` folder, set its `path` to a folder with the JSON files, and restart Grafana. The dashboards then appear in a NeoDesk folder. The compose example does this for you.

## Alert rules

[neodesk-alerts.yml](https://github.com/neo-stk/neodesk/blob/main/contrib/monitoring/prometheus/neodesk-alerts.yml) has these alerts:

| Alert | Fires when | Severity |
|---|---|---|
| NeoDeskTargetDown | A `neodesk-*` target can't be scraped for 5 minutes | critical |
| NeoDeskDevicesDroppedOffline | Online devices fell by more than 25% against 15 minutes ago, from at least 10, for 2 minutes | critical |
| NeoDeskAPIErrorRate | More than 5% of HTTP requests end with a 5xx status, for 10 minutes | warning |
| NeoDeskAPILatencyHigh | The 95th percentile of request times is above 1 second, for 10 minutes | warning |
| NeoDeskClientAPIRateLimited | The client API drops more than 1 request per second at its limits, for 10 minutes | warning |
| NeoDeskRelaySaturated | Bandwidth throttle hits are above 1 per second, for 10 minutes | warning |
| NeoDeskMemoryGrowth | Resident memory is above 1 GB and over 50% higher than 6 hours ago, for 30 minutes | warning |
| NeoDeskJobFailing | A background job's last run failed, for 30 minutes | warning |

NeoDeskTargetDown and NeoDeskMemoryGrowth match jobs whose names start with `neodesk`. With other job names, change `job=~"neodesk.*"` in those two rules. The file also has a commented-out NeoDeskRelaySaturated rule on open relay sessions; set your own limit in it to use it.

To load the rules, copy the file next to your `prometheus.yml`, list it under `rule_files`, and reload Prometheus:

```yaml
rule_files:
  - neodesk-alerts.yml
```

Alerts go out through Alertmanager, set under `alerting` in `prometheus.yml`. `promtool check rules neodesk-alerts.yml` checks the file after a change.

With the Prometheus Operator, rules come from PrometheusRule resources. The Helm chart makes one with `metrics.prometheusRule.enabled=true`, and the plain manifests have it in `monitoring.yaml`. The chart's thresholds are under `metrics.prometheusRule`. They match the table, except that its NeoDeskDevicesDroppedOffline waits 5 minutes, and it has two checks the file lacks: with `relaySaturated.maxSessions` set, it fires when relay sessions pass `relaySaturated.ratio` (0.9) of that number, and with `memoryGrowth.limitBytes` set, it fires when the memory trend of the last 6 hours reaches that limit within 4 hours. Without the chart, put the `groups` of the file into a PrometheusRule of your own:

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

## Log format

Each line of the log starts with its time in UTC, as RFC 3339 with milliseconds:

```text
2026-12-02T14:03:05.123Z Server time zone: Europe/Berlin
```

`LOG_FORMAT=json` makes the server write one JSON object per line, with `timestamp` (the same time), `level`, `component` and `message`, which log collectors read without parsing. `LOG_LEVEL` sets how much it writes; see [Configuration](/docs/operations/configuration#console-sessions-and-logs).

## Audit entries

The console and the server keep separate audit records, both in the database:

- The console's audit log: what people did in the console, such as sign-ins, approvals and changes to devices, people and settings.
- The server's events: sign-ins to the API, failed sign-ins, bans, blocked addresses, configuration changes and refused connections. Each one also goes to the log as a line with `[audit]`, with passwords, secrets, tokens and keys in its details hidden.

Both show under **Manage**, **Reports and log**, **Audit log**; see [Activity and audit log](/docs/console/activity#audit-log). Scripts read the server's events from `/api/audit/events` on the API port, with `limit`, `offset` and `action` in the query, as an account or API key that may view audit logs. To send the audit log and every sign-in to a SIEM as they happen, see [Forwarding to a SIEM](/docs/operations/siem-forwarding).

With `AUDIT_LOG_FILE`, the server also appends each of its events to that file, one JSON object per line with `timestamp` (UTC with milliseconds, `2026-12-02T14:03:05.123Z`), `action`, `actor`, `target` and `details`. Only the server's own account may read the file. The server keeps the file open and never shortens it, so rotate it with a tool that truncates in place, such as logrotate's `copytruncate`.

## How long records are kept

Once an hour the server deletes what is older than these limits:

| Record | Kept for |
|---|---|
| The console's audit log | 90 days, or what **Keep the audit log and server events for** under **Settings**, **Integrations & mail**, **Log forwarding** says |
| The server's events | The same as the audit log |
| Connection, file transfer and alarm records that clients send | 90 days |
| Connection sessions | 90 days |
| Alert history, remote commands, app usage, data loss prevention events and network checks | 90 days |
| Device metrics (CPU, memory, disk) | 7 days |
| Join requests nobody answered | 30 days |
| Availability history, when it is on | 30 days, or what **Keep history for (days)** under **Settings**, **Device defaults**, **Joining rules**, **Availability history** says |

Only the audit log with the server's events and the availability history can be changed; see [Retention](/docs/console/activity#retention). The log and the `AUDIT_LOG_FILE` file are not pruned by the server.
