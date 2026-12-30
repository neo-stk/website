---
title: neodesk wazuh
description: 44 Befehle. Verbindungen zu Wazuh-Servern: ihr Test, die Einrichtung der NeoDesk-Benutzer und die Rollen, die sie brauchen.
order: 70
quoted: true
---

Verbindungen zu Wazuh-Servern: ihr Test, die Einrichtung der NeoDesk-Benutzer und die Rollen, die sie brauchen.

Die Befehle stehen hier auf Englisch, so wie die Kommandozeile sie mit `neodesk wazuh --help` zeigt. Die Flags, die jeder Befehl kennt, stehen in der [Befehlsreferenz](/docs/command-line/reference#flags-for-every-command).

## neodesk wazuh agent

Show one Wazuh agent of a connection and its link.

```text quoted
neodesk wazuh agent <id> <agent> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |
| `<agent>` | The agent's ID in Wazuh, like 001 (see wazuh agents) |

Needs server.config or wazuh.manage; only reads. Calls `GET /api/integrations/wazuh/connections/{id}/agents/{agent}`.

## neodesk wazuh agents

List a connection's Wazuh agents with their state, version and the device each is linked to.

The agents as the last sync read them from Wazuh, every 5 minutes. Values Wazuh sent that are not of the expected form are left empty and counted in hidden_count. outdated is true for an agent older than the manager. An agent missed by two complete syncs in a row is gone (gone_at), loses its link, and is removed after 7 days. Only two proofs link without a person: the device's own report and NeoDesk's registration of the agent; everything else, the agent's label included, is a suggestion.

```text quoted
neodesk wazuh agents <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

| Flag | What it is |
|---|---|
| `--status STATUS` | keep these states, comma separated: active, disconnected, pending, never_connected |
| `--linked LINKED` | yes: only linked agents, no: only agents without a device |
| `--link-kind LINK_KIND` | how they were linked: reported, registered, confirmed or manual |
| `--org-id ORG_ID` | the rows of one organization, none for rows of no organization |
| `--outdated OUTDATED` | yes: only agents older than the manager |
| `--gone GONE` | no (default), yes: only agents Wazuh no longer lists, all |
| `--search SEARCH` | part of the agent's ID, name or address, or of the device's ID |
| `--offset N` | skip this many |
| `--limit N` | how many, at most 500 (default 50) |

Needs server.config or wazuh.manage; only reads. Calls `GET /api/integrations/wazuh/connections/{id}/agents`.

## neodesk wazuh alert-import

Show a connection's alert import: its settings and how the poller is doing.

state is off, no_indexer, no_agents, no_group, no_manager (test the connection), waiting_agents, waiting, ok, behind, rereading (with reread_lag_seconds), raising, stalled (with stalled_since_at) or failing. lag_seconds is the time since the reader last read everything up to now; read_up_to_at is the time of the last alert read; the counts are since the feed began (the switch-on or the last change of address or group). The reader reads only its own manager's alerts; it misses an alert that reaches the indexer later than reach_minutes after its own time.

```text quoted
neodesk wazuh alert-import <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

Needs server.config or wazuh.manage; only reads. Calls `GET /api/integrations/wazuh/connections/{id}/alert-import`.

## neodesk wazuh alert-import-poll

Read a connection's new alerts now instead of waiting for the next poll.

Answers what the poll did: new rows, alerts that joined a storm's row, alerts read before, alerts found late, alerts about NeoDesk's events, hits skipped (unreadable, another organization's agent, in the future), rows handed to the alert rules and the alerts they raised, the requests it sent, and whether it caught up, stopped at its share of the request budget, waited for the rules or can't follow the feed.

```text quoted
neodesk wazuh alert-import-poll <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

Needs server.config or wazuh.manage; changes something: needs a token with read and write access. Calls `POST /api/integrations/wazuh/connections/{id}/alert-import/poll`.

## neodesk wazuh alert-import-update

Switch a connection's alert import on or off and change its settings.

Give the fields to change with -f key=value, -F key=json or --data JSON: enabled (reads alerts from the indexer every 15 seconds; needs the indexer's address, user and password, and on an organization's connection the agent sync and an agent group), min_level (the lowest level read, 0 to 16, 7 by default), keep_days (how long imported alerts are kept, 1 to 365, 30 by default), backfill_hours (how far back a switch-on reads, 0 to 24) and reach_minutes (how far back the sweeps reread, 1 to 1440, 60 by default; an alert that reaches the indexer later than that after its own time is missed). Switching on starts from that moment, or backfill_hours before it; alerts read back are kept but raise no NeoDesk alert. An organization's connection imports only its own agents' alerts. Writes wazuh_alert_import_changed to the audit log.

```text quoted
neodesk wazuh alert-import-update <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

Needs server.config or wazuh.manage; changes something: needs a token with read and write access. Calls `PATCH /api/integrations/wazuh/connections/{id}/alert-import`.

```text quoted
neodesk wazuh alert-import-update <id> -F enabled=true -F backfill_hours=24
```

## neodesk wazuh alert-levels

Count the imported alerts of the devices you may see by level band, for the last 24 hours and 7 days.

```text quoted
neodesk wazuh alert-levels [flags]
```

Needs device.security_view; only reads. Calls `GET /api/integrations/wazuh/alert-levels`.

## neodesk wazuh alerts

List the alerts NeoDesk imported from Wazuh, newest first.

One row holds a storm: the alerts of one Wazuh rule on one agent and device that came at most a minute apart, for at most ten minutes (alert_count, first_at, last_at); backfilled and live alerts never share a row. device_id is the device the agent was linked to when the alert was read; it follows the device's id, and a deleted device's alerts go. about_neodesk marks alerts about events NeoDesk sent to Wazuh; own_event those this installation sent, which never raise a NeoDesk alert. A connection of an organization hides the alerts of a device that left the organization.

```text quoted
neodesk wazuh alerts [flags]
```

| Flag | What it is |
|---|---|
| `--connection-id CONNECTION_ID` | the alerts of one connection (see wazuh list) |
| `--device-id DEVICE_ID` | the alerts of one device |
| `--rule-id RULE_ID` | the alerts of one Wazuh rule |
| `--group GROUP` | the alerts of one Wazuh rule group |
| `--linked LINKED` | yes: only alerts of agents linked to a device, no: only of agents without one |
| `--min-level N` | only alerts of this level or higher |
| `--from FROM` | only rows whose last alert is at or after this time (RFC 3339) |
| `--to TO` | only rows whose first alert is at or before this time (RFC 3339) |
| `--about-neodesk ABOUT_NEODESK` | yes: only alerts about NeoDesk's own events, no: only the others |
| `--offset N` | skip this many |
| `--limit N` | how many, at most 200 (default 50) |

Needs server.config or wazuh.manage; only reads. Calls `GET /api/integrations/wazuh/alerts`.

## neodesk wazuh confirm

Confirm suggested links: each pair's agent is linked to its device.

Give the pairs with --data '{"pairs":[{"agent_id":"001","device_id":"123456789"}]}', at most 500. Each pair is done on its own; outcomes says confirmed, conflict (the device or the agent is linked meanwhile), not_found (no open suggestion of that pair), gone or not_visible for each. Pass agent_version and suggestion_version from the list with each pair to guard against changes. A stale review answers 409 with all outcomes.

```text quoted
neodesk wazuh confirm <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

Needs server.config or wazuh.manage; changes something: needs a token with read and write access. Calls `POST /api/integrations/wazuh/connections/{id}/suggestions/confirm`.

```text quoted
neodesk wazuh confirm <id> --data '{"pairs":[{"agent_id":"001","device_id":"123456789"}]}'
```

## neodesk wazuh coverage

Count devices without an agent, agents without a device, disconnected, outdated and never-connected agents.

For the connection and for each organization (org_id empty: agents a connection of the server has not linked yet). oldest_disconnected_at is the oldest last contact of a disconnected agent.

```text quoted
neodesk wazuh coverage <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

Needs server.config or wazuh.manage; only reads. Calls `GET /api/integrations/wazuh/connections/{id}/coverage`.

## neodesk wazuh create

Connect a Wazuh server: its API, its indexer and the CA certificates both are checked against.

Give the request body with -f key=value (text), -F key=json (numbers, true or false) or --data JSON (or --data @file.json). The answer to a wrong body names the field. Fields: name, scope (server or organization) and org_id, enabled, api_url (https://host:55000), api_user and api_password, indexer_url (https://host:9200), indexer_user and indexer_password, ca_certs (PEM, Wazuh's root-ca.pem), dashboard_url, min_level (the lowest alert level read, 7), request_budget_count (requests a minute, 30) sync (agents, alerts, vulnerabilities, sca, inventory) agent_group (a Wazuh group: the agent sync reads only its agents; for an organization's connection on a shared manager), audit_file (true: devices whose agent NeoDesk installed write the device audit file; off by default), sca_policy (true: the agent job places NeoDesk's policy for the NeoDesk client) and client_min_version (X.Y.Z: the policy's version check; empty for none). Scope and organization are set when the connection is made and can't change. Leave the users empty to have wazuh setup create them.

```text quoted
neodesk wazuh create [flags]
```

Needs server.config or wazuh.manage; changes something: needs a token with read and write access. Calls `POST /api/integrations/wazuh/connections`.

```bash quoted
neodesk wazuh create -f name=Wazuh -f api_url=https://wazuh.example.com:55000 -f indexer_url=https://wazuh.example.com:9200 -f ca_certs="$(cat root-ca.pem)"
```

## neodesk wazuh delete

Delete a connection; with an admin login, first remove the users and roles its setup made in Wazuh.

Without an admin login the objects the setup made stay in Wazuh, and the answer names them (left_in_wazuh). With one, exactly those objects are removed first; when that fails the connection stays. Give each admin with its password, or neither.

```text quoted
neodesk wazuh delete <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

| Flag | What it is |
|---|---|
| `--api-admin API_ADMIN` | a Wazuh API admin, like wazuh-wui |
| `--api-admin-password-stdin` | read the api admin password from standard input (its first line), so it stays out of the command line |
| `--api-admin-password API_ADMIN_PASSWORD` | that admin's password |
| `--indexer-admin INDEXER_ADMIN` | an indexer admin, like admin |
| `--indexer-admin-password-stdin` | read the indexer admin password from standard input (its first line), so it stays out of the command line |
| `--indexer-admin-password INDEXER_ADMIN_PASSWORD` | that admin's password |

Needs server.config or wazuh.manage; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `DELETE /api/integrations/wazuh/connections/{id}`.

```text quoted
neodesk wazuh delete <id> --api-admin wazuh-wui --api-admin-password-stdin < api-admin.txt
```

## neodesk wazuh device-coverage

Count the devices you may see with a Wazuh agent, without one, and with a disconnected or outdated one.

```text quoted
neodesk wazuh device-coverage [flags]
```

Needs device.security_view; only reads. Calls `GET /api/integrations/wazuh/coverage`.

## neodesk wazuh devices-without-agent

List the devices of a connection that no agent is linked to.

```text quoted
neodesk wazuh devices-without-agent <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

| Flag | What it is |
|---|---|
| `--search SEARCH` | only devices whose ID or name contains this |
| `--offset N` | skip this many |
| `--limit N` | how many, at most 500 (default 50) |

Needs server.config or wazuh.manage, and device.view; only reads. Calls `GET /api/integrations/wazuh/connections/{id}/devices-without-agent`.

## neodesk wazuh events-deliveries

List deliveries to the Wazuh event target.

Lists the newest deliveries, including attempts that are waiting, succeeded, skipped or failed.

```text quoted
neodesk wazuh events-deliveries <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

| Flag | What it is |
|---|---|
| `--limit N` | Maximum number of rows (default 50) |

Needs server.config or wazuh.manage; only reads. Calls `GET /api/integrations/wazuh/connections/{id}/events/deliveries`.

## neodesk wazuh events-delivery

Show a Wazuh delivery and its event.

The delivery record and the event that was queued for it.

```text quoted
neodesk wazuh events-delivery <id> <delivery_id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |
| `<delivery_id>` | The delivery's ID (see wazuh events-deliveries) |

Needs server.config or wazuh.manage; only reads. Calls `GET /api/integrations/wazuh/connections/{id}/events/deliveries/{delivery_id}`.

## neodesk wazuh events-show

Show the event target of a Wazuh connection.

Includes the target settings, readiness and which event types the connection can subscribe to.

```text quoted
neodesk wazuh events-show <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

Needs server.config or wazuh.manage; only reads. Calls `GET /api/integrations/wazuh/connections/{id}/events`.

## neodesk wazuh events-test

Check that events reach Wazuh.

Schedules a heartbeat and returns the pending state. Run wazuh events-show to read the result in last_loopback. Writes wazuh_events_tested to the audit log.

```text quoted
neodesk wazuh events-test <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

Needs server.config or wazuh.manage; changes something: needs a token with read and write access. Calls `POST /api/integrations/wazuh/connections/{id}/events/test`.

## neodesk wazuh events-update

Change the event target of a Wazuh connection.

Pass the fields to change with -f key=value, -F key=json or --data JSON. Pending deliveries keep their place when the mode changes. One connection can reserve the server's event file. Organization targets receive only events from their organization and exclude audit entries and sign-ins. Writes wazuh_events_changed to the audit log.

```text quoted
neodesk wazuh events-update <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

| Flag | What it is |
|---|---|
| `--include-file-names` | Include transferred file names and paths |

Needs server.config or wazuh.manage; changes something: needs a token with read and write access. Calls `PATCH /api/integrations/wazuh/connections/{id}/events`.

## neodesk wazuh fields

Show the device fields a connection keeps.

```text quoted
neodesk wazuh fields <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

Needs server.config or wazuh.manage; only reads. Calls `GET /api/integrations/wazuh/connections/{id}/fields`.

## neodesk wazuh fields-keep

Take up selected device fields and keep their values in sync with Wazuh.

The selected fields are taken up together. The agent, vulnerability, configuration assessment and inventory syncs keep their respective fields current.

```text quoted
neodesk wazuh fields-keep <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

| Flag | What it is |
|---|---|
| `--keys JSON` | a JSON array of field keys to keep, or omit to keep the agent's state, version and whether it is outdated |

Needs server.config or wazuh.manage; changes something: needs a token with read and write access. Calls `POST /api/integrations/wazuh/connections/{id}/fields`.

## neodesk wazuh fields-release

Stop keeping the device fields: their values are cleared, the definitions stay and people may change or delete them.

```text quoted
neodesk wazuh fields-release <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

Needs server.config or wazuh.manage; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `DELETE /api/integrations/wazuh/connections/{id}/fields`.

## neodesk wazuh link

Link a Wazuh agent to a device by hand.

Only a device the connection may see: any device for a connection of the server, the organization's devices for a connection of an organization. A device another agent of the connection is linked to, or an agent that is linked already, is a conflict (409): unlink first. When the agent's label names another device, that label is no longer applied.

```text quoted
neodesk wazuh link <id> <agent> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |
| `<agent>` | The agent's ID in Wazuh, like 001 (see wazuh agents) |

| Flag | What it is |
|---|---|
| `--device DEVICE` | the device ID |
| `--agent-version AGENT_VERSION` | refuse if the reviewed agent version has changed |

Needs server.config or wazuh.manage; changes something: needs a token with read and write access. Calls `PUT /api/integrations/wazuh/connections/{id}/agents/{agent}/link`.

```text quoted
neodesk wazuh link <id> 001 --device 123456789
```

## neodesk wazuh list

List the connections to Wazuh servers, with the passwords masked and what the last test found.

Includes event delivery state and the last loopback result for each connection, and the available organization names and IDs.

```text quoted
neodesk wazuh list [flags]
```

Needs server.config or wazuh.manage; only reads. Calls `GET /api/integrations/wazuh/connections`.

## neodesk wazuh most-vulnerable

Rank visible devices by critical and high vulnerability counts.

```text quoted
neodesk wazuh most-vulnerable [flags]
```

| Flag | What it is |
|---|---|
| `--limit N` | the maximum number of devices from 1 to 50 |

Needs device.security_view; only reads. Calls `GET /api/integrations/wazuh/most-vulnerable`.

## neodesk wazuh pack

Show the content pack of a connection: the version this server ships, the one the connection's Wazuh runs, an update, the run in work or the last one with its stages, and a change that waits for the admin's restart.

```text quoted
neodesk wazuh pack <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

| Flag | What it is |
|---|---|
| `--live` | also read the files under the pack's names from Wazuh and say whose they are (neodesk: the pack's header; other: someone else's file; admin: a list) |

Needs server.config or wazuh.manage; only reads. Calls `GET /api/integrations/wazuh/connections/{id}/pack`.

## neodesk wazuh pack-install

Install or update the content pack on the connection's Wazuh and wait for the run to end (at most 3 minutes; it goes on in the server).

The rule and decoder files under the pack's names are NeoDesk's: an update replaces them and edits in them are lost; a file of such a name without the pack's header stops the run. A list is created only where the manager has none, and never changed or removed. A rule file that uses a list the manager doesn't declare is left out and the run ends partial with the &lt;list> lines to add to ossec.conf; install again after adding them. Before anything changes NeoDesk keeps the files it replaces; it uploads, reads the files back, validates, runs a spot check through logtest and only then reloads analysisd. A failure puts the files of before back. Wazuh before 4.13 loads changed rules only when the admin restarts the manager: the run then ends restart_needed with the command, and NeoDesk never restarts a manager. On a cluster the files go to the master and the run ends restart_needed: reload or restart every node. When NeoDesk doesn't see a reload by itself, confirm it with wazuh pack-loaded. The command exits with a failure when the run ends failed or refused, or stops half way. The rule ids start at the connection's pack_base_rule_id (wazuh update &lt;id> -F pack_base_rule_id=101000).

```text quoted
neodesk wazuh pack-install <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

Needs server.config or wazuh.manage; changes something: needs a token with read and write access. Calls `POST /api/integrations/wazuh/connections/{id}/pack/install`.

## neodesk wazuh pack-loaded

Confirm that every node of a Wazuh cluster loaded the content pack's change after you reloaded them.

NeoDesk sees a node's restart by itself, and from Wazuh 4.13 a reload too, as long as the node's log still shows it. This takes your word for the rest.

```text quoted
neodesk wazuh pack-loaded <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

Needs server.config or wazuh.manage; changes something: needs a token with read and write access. Calls `POST /api/integrations/wazuh/connections/{id}/pack/loaded`.

## neodesk wazuh pack-uninstall

Remove the content pack's rule and decoder files and wait for the run to end; lists stay. Refused while a rule of the site hangs on one of the pack's.

```text quoted
neodesk wazuh pack-uninstall <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

Needs server.config or wazuh.manage; changes something: needs a token with read and write access. Calls `POST /api/integrations/wazuh/connections/{id}/pack/uninstall`.

## neodesk wazuh reject

Reject suggested links; a rejected suggestion is not offered again.

Give the pairs with --data '{"pairs":[{"agent_id":"001","device_id":"123456789"}]}', at most 500. outcomes says rejected or not_found for each. Pass agent_version and suggestion_version from the list with each pair to guard against changes. A stale review answers 409 with all outcomes.

```text quoted
neodesk wazuh reject <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

Needs server.config or wazuh.manage; changes something: needs a token with read and write access. Calls `POST /api/integrations/wazuh/connections/{id}/suggestions/reject`.

## neodesk wazuh roles

Show the API role and the indexer role NeoDesk's Wazuh users need, to create them by hand.

```text quoted
neodesk wazuh roles [flags]
```

| Flag | What it is |
|---|---|
| `--connection_id CONNECTION_ID` | the role of this connection: an organization's is narrowed to its agent group |

Needs server.config or wazuh.manage; only reads. Calls `GET /api/integrations/wazuh/roles`.

## neodesk wazuh rollout

Show a connection's agent rollout: its settings, its state, why it stopped and its devices counted by state.

state is off, running or stopped. counts are the devices the rollout selects, by state as its last run saw them: missing, installing, installed, connected, disconnected, outdated, failed, unmanaged and not_in_scope. stop says how many of the last finished installs failed and the commonest reason.

```text quoted
neodesk wazuh rollout <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

Needs server.config or wazuh.manage; only reads. Calls `GET /api/integrations/wazuh/connections/{id}/rollout`.

## neodesk wazuh rollout-devices

List the devices of a connection's agent rollout with their state, as its last run saw them.

```text quoted
neodesk wazuh rollout-devices <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

| Flag | What it is |
|---|---|
| `--state STATE` | only devices in this state: missing, installing, installed, connected, disconnected, outdated, failed, unmanaged or not_in_scope |
| `--offset N` | skip this many |
| `--limit N` | how many, at most 500 (default 50) |

Needs server.config or wazuh.manage; only reads. Calls `GET /api/integrations/wazuh/connections/{id}/rollout/devices`.

## neodesk wazuh rollout-dry-run

Show what the rollout's next run would do now, without queueing anything.

queue lists the devices that would get a job; waiting those that differ but wait (offline, backoff, no free slot); queue_count, waiting_count, action_counts, wait_counts and reason_counts count them all. error says why nothing would be queued at all. With flags it judges the rollout as changed, run as you.

```text quoted
neodesk wazuh rollout-dry-run <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

| Flag | What it is |
|---|---|
| `--scope SCOPE` | as changed: which devices: all (every device the connection serves), organization or group |
| `--org-id ORG_ID` | as changed: the organization, with --scope organization |
| `--group-id N` | as changed: the device group's ID, with --scope group |
| `--agent-version AGENT_VERSION` | as changed: the agent version, X.Y.Z, never above the manager's; empty for the manager's own |
| `--org-groups` | as changed: put each agent into the Wazuh group neodesk-&lt;organization ID>, made when missing |
| `--groups A,B` | as changed: further Wazuh groups for new agents, comma separated; they must exist |
| `--remove-on-delete` | as changed: remove a device's agent from Wazuh when the device is deleted in NeoDesk |
| `--manager-address MANAGER_ADDRESS` | as changed: where agents connect; the host of the connection's API address when empty |
| `--manager-port N` | as changed: the manager's agent port, 0 for 1514 |

Needs server.config or wazuh.manage; changes something: needs a token with read and write access. Calls `POST /api/integrations/wazuh/connections/{id}/rollout/dry-run`.

## neodesk wazuh rollout-resume

Start a stopped agent rollout again.

Clears the stop; the next run, within a minute, judges its installs afresh and tries the devices that waited after a failure. Writes wazuh_rollout_resumed to the audit log.

```text quoted
neodesk wazuh rollout-resume <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

Needs server.config or wazuh.manage, and org.manage_devices; changes something: needs a token with read and write access; runs something on a device or the server. Calls `POST /api/integrations/wazuh/connections/{id}/rollout/resume`.

## neodesk wazuh rollout-set

Change a connection's agent rollout, or switch it on or off.

A rollout needs the connection's agent sync. Every 15 minutes it queues the agent job for the devices in scope that differ, at most 50 at a time and only for devices that are online; it stops when more than a tenth of the devices' first installs failed, or when the account it runs as can no longer manage devices. Writes wazuh_rollout_changed to the audit log.

```text quoted
neodesk wazuh rollout-set <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

| Flag | What it is |
|---|---|
| `--enabled` | switch the rollout on or off; any change makes you the account its jobs run as |
| `--scope SCOPE` | which devices: all (every device the connection serves), organization or group |
| `--org-id ORG_ID` | the organization, with --scope organization |
| `--group-id N` | the device group's ID, with --scope group |
| `--agent-version AGENT_VERSION` | the agent version, X.Y.Z, never above the manager's; empty for the manager's own |
| `--org-groups` | put each agent into the Wazuh group neodesk-&lt;organization ID>, made when missing |
| `--groups A,B` | further Wazuh groups for new agents, comma separated; they must exist |
| `--remove-on-delete` | remove a device's agent from Wazuh when the device is deleted in NeoDesk: only an agent NeoDesk manages, while the rollout is on and had the device in scope |
| `--manager-address MANAGER_ADDRESS` | where agents connect; the host of the connection's API address when empty |
| `--manager-port N` | the manager's agent port, 0 for 1514 |

Needs server.config or wazuh.manage, and org.manage_devices; changes something: needs a token with read and write access; runs something on a device or the server. Calls `PATCH /api/integrations/wazuh/connections/{id}/rollout`.

```bash quoted
neodesk wazuh rollout-set wzc_0f6c… --enabled --scope organization --org-id acme
```

## neodesk wazuh sca-policy

Print the NeoDesk client's configuration-check policy of a connection, for a Wazuh agent NeoDesk doesn't manage.

The YAML file the agent job places when the connection's sca_policy is on, without the unattended-access check (it needs a device's access policy). Save it with --output next to the agent's ossec.conf and name it in an &lt;sca>&lt;policies>&lt;policy> element (contrib/wazuh/README.md).

```text quoted
neodesk wazuh sca-policy <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

| Flag | What it is |
|---|---|
| `--os OS` | windows (default) or linux |
| `--product PRODUCT` | neodesk-desktop (default), neodesk-companion (Windows only) or neodesk-headless |
| `--format FORMAT` | deb or rpm: the package manager of a Linux policy's version check (none without it) |

Needs server.config or wazuh.manage; only reads. Calls `GET /api/integrations/wazuh/connections/{id}/sca-policy`.

```bash quoted
neodesk wazuh sca-policy wzc_0f6c… --os linux --product neodesk-headless --format deb
```

## neodesk wazuh sca-read

Read the linked agents' configuration checks (SCA) from Wazuh again now, instead of waiting for the next daily read.

Reads the first five agents at once; the reader takes the rest in the order of their age at its pace, within its share of the connection's request budget. agent_count counts the agents read now, waiting_agent_count those still due; error carries what Wazuh answered in error. While the reader holds the connection's configuration checks the request answers 409, and the reader reads the agents itself. Writes wazuh_sca_read to the audit log.

```text quoted
neodesk wazuh sca-read <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

Needs server.config or wazuh.manage; changes something: needs a token with read and write access. Calls `POST /api/integrations/wazuh/connections/{id}/sca/read`.

## neodesk wazuh setup

Create NeoDesk's API user and indexer user on the Wazuh server with an admin login that is used once and not stored.

On the API it creates or repairs the policies, the role and the user, on the indexer the role, the user and its mapping, all named neodesk-&lt;suffix> with a random suffix of the connection's own (see wazuh roles). Each user gets a new random password that only the connection keeps. On the API NeoDesk owns an object by name and id; on the indexer, which has no ids, it treats the objects of its random name as its own. A repeated setup takes policies and roles off its own role and user that it didn't put there. An object of those names the connection didn't make stops the setup before any change (collision). Give the API admin, the indexer admin or both, each with its password; run wazuh test afterwards.

```text quoted
neodesk wazuh setup <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

| Flag | What it is |
|---|---|
| `--api-admin API_ADMIN` | a Wazuh API admin, like wazuh-wui |
| `--api-admin-password-stdin` | read the api admin password from standard input (its first line), so it stays out of the command line |
| `--api-admin-password API_ADMIN_PASSWORD` | that admin's password |
| `--indexer-admin INDEXER_ADMIN` | an indexer admin, like admin |
| `--indexer-admin-password-stdin` | read the indexer admin password from standard input (its first line), so it stays out of the command line |
| `--indexer-admin-password INDEXER_ADMIN_PASSWORD` | that admin's password |

Needs server.config or wazuh.manage; changes something: needs a token with read and write access. Calls `POST /api/integrations/wazuh/connections/{id}/setup`.

```text quoted
neodesk wazuh setup <id> --api-admin wazuh-wui --api-admin-password-stdin < api-admin.txt
```

## neodesk wazuh show

Show one connection with the result of its last test, the passwords masked.

```text quoted
neodesk wazuh show <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

Needs server.config or wazuh.manage; only reads. Calls `GET /api/integrations/wazuh/connections/{id}`.

## neodesk wazuh suggestions

List the devices suggested for agents without a link, best first.

A suggestion comes from the agent's label neodesk.device_id (label 100: the agent says it is this device, nothing proves it), or from a host name in common (neodesk_name 60: the agent is named &lt;host name>-&lt;device id>; host_name 50; short_name 40: the first part of the name), plus 30 for an address in common. It never links by itself, and never names a device outside the connection's scope. candidate_count above 1 means the agent has several candidates.

```text quoted
neodesk wazuh suggestions <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

| Flag | What it is |
|---|---|
| `--state STATE` | open (default), rejected or all |
| `--offset N` | skip this many |
| `--limit N` | how many, at most 500 (default 50) |
| `--device DEVICE` | only suggestions naming this device |

Needs server.config or wazuh.manage; only reads. Calls `GET /api/integrations/wazuh/connections/{id}/suggestions`.

## neodesk wazuh sync

Read a connection's agents from Wazuh now and link them, instead of waiting for the next sync.

The answer counts what the sync did and the HTTP requests it sent (request_count, sign-ins included); notes name a link a proof replaced. complete is false when only part of the list could be read (capped when there are more than 50,000 agents); then no agent counts as missed. A sync that is running answers 409.

```text quoted
neodesk wazuh sync <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

Needs server.config or wazuh.manage; changes something: needs a token with read and write access. Calls `POST /api/integrations/wazuh/connections/{id}/sync`.

## neodesk wazuh test

Test a connection stage by stage: address, certificate, sign-in, version, each permission of the API user and each index the indexer user reads.

The answer lists every stage with ok, failed, warning or skipped, and names each missing or partly denied permission (missing_permissions) and each index pattern the indexer user can't read (unreadable_indices). It also says what this Wazuh version can do (capabilities) and why not where it can't. stored is false when the connection changed while the test ran.

```text quoted
neodesk wazuh test <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

Needs server.config or wazuh.manage; changes something: needs a token with read and write access. Calls `POST /api/integrations/wazuh/connections/{id}/test`.

## neodesk wazuh unlink

Remove a Wazuh agent's link to its device.

Removes the link and suppresses that pair’s suggestion. The same proof from the device or NeoDesk is refused until the proof changes.

```text quoted
neodesk wazuh unlink <id> <agent> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |
| `<agent>` | The agent's ID in Wazuh, like 001 (see wazuh agents) |

| Flag | What it is |
|---|---|
| `--agent-version AGENT_VERSION` | refuse if the reviewed agent version has changed |

Needs server.config or wazuh.manage; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `DELETE /api/integrations/wazuh/connections/{id}/agents/{agent}/link`.

## neodesk wazuh update

Change a connection. Give the fields to change; a password sent as ******** stays as it is.

Give the request body with -f key=value (text), -F key=json (numbers, true or false) or --data JSON (or --data @file.json). The answer to a wrong body names the field. Fields: name, scope (server or organization) and org_id, enabled, api_url (https://host:55000), api_user and api_password, indexer_url (https://host:9200), indexer_user and indexer_password, ca_certs (PEM, Wazuh's root-ca.pem), dashboard_url, min_level (the lowest alert level read, 7), request_budget_count (requests a minute, 30), pack_base_rule_id (the rule id the content pack starts at, 117000; 100000 to 119001), sync (agents, alerts, vulnerabilities, sca, inventory) agent_group (a Wazuh group: the agent sync reads only its agents; for an organization's connection on a shared manager), audit_file (true: devices whose agent NeoDesk installed write the device audit file; off by default), sca_policy (true: the agent job places NeoDesk's policy for the NeoDesk client) and client_min_version (X.Y.Z: the policy's version check; empty for none). Scope and organization are set when the connection is made and can't change. Leave the users empty to have wazuh setup create them.

```text quoted
neodesk wazuh update <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection's ID (see wazuh list) |

Needs server.config or wazuh.manage; changes something: needs a token with read and write access. Calls `PATCH /api/integrations/wazuh/connections/{id}`.

```text quoted
neodesk wazuh update <id> -F min_level=10
```
