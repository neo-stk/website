---
title: neodesk devices
description: 55 Befehle. Geräte: Liste, Details, Notizen, Tags, Sperren, Verbindungseinstellungen.
order: 24
quoted: true
---

Geräte: Liste, Details, Notizen, Tags, Sperren, Verbindungseinstellungen.

Die Befehle stehen hier auf Englisch, so wie die Kommandozeile sie mit `neodesk devices --help` zeigt. Die Flags, die jeder Befehl kennt, stehen in der [Befehlsreferenz](/docs/command-line/reference#flags-for-every-command).

## neodesk devices access-policy

Show who may connect to a device and how.

```text quoted
neodesk devices access-policy <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

Needs device.view; only reads. Calls `GET /api/devices/{id}/access-policy`.

## neodesk devices access-policy-delete

Remove a device's own access policy.

```text quoted
neodesk devices access-policy-delete <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

Needs org.edit; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `DELETE /api/devices/{id}/access-policy`.

## neodesk devices access-policy-set

Set who may connect to a device and how.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk devices access-policy-set <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

Needs org.edit; changes something: needs a token with read and write access. Calls `PUT /api/devices/{id}/access-policy`.

## neodesk devices activity

Show what a device reported about its use (NeoDesk agent).

```text quoted
neodesk devices activity <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

Needs a signed-in account; only reads. Calls `GET /api/devices/{id}/activity`.

## neodesk devices availability

Show when a device was online over a day.

```text quoted
neodesk devices availability <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

| Flag | What it is |
|---|---|
| `--day DAY` | the day, like 2026-11-23 (default today) |

Needs device.view; only reads. Calls `GET /api/devices/{id}/availability`.

## neodesk devices ban

Ban a device: it can no longer connect.

```text quoted
neodesk devices ban <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

| Flag | What it is |
|---|---|
| `--reason REASON` | why, for the audit log |

Needs device.ban; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `POST /api/devices/{id}/ban`.

## neodesk devices bulk-delete

Delete several devices at once.

```text quoted
neodesk devices bulk-delete --ids A,B [flags]
```

| Flag | What it is |
|---|---|
| `--ids A,B` | the device IDs (required) |

Needs device.delete; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `POST /api/devices/bulk-delete`.

```bash quoted
neodesk devices bulk-delete --ids 111111111,222222222 --yes
```

## neodesk devices change-id

Give a device a new ID (6 to 16 letters, digits, - and _).

```text quoted
neodesk devices change-id <id> --new-id NEW_ID [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

| Flag | What it is |
|---|---|
| `--new-id NEW_ID` | the new ID (required) |

Needs device.change_id; changes something: needs a token with read and write access. Calls `POST /api/devices/{id}/change-id`.

## neodesk devices connect-password

Show whether the device's organisation stored a device password (never the password).

```text quoted
neodesk devices connect-password <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

Needs device.connect; only reads. Calls `GET /api/devices/{id}/connect-password`.

## neodesk devices connection-mode

Let a device accept only incoming connections, or both ways again.

```text quoted
neodesk devices connection-mode <id> --mode normal|incoming-only [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

| Flag | What it is |
|---|---|
| `--mode normal\|incoming-only` | normal or incoming-only (required) |
| `--reason REASON` | why, for the audit log |

Needs device.connection_mode; changes something: needs a token with read and write access. Calls `POST /api/devices/{id}/connection-mode`.

## neodesk devices delete

Delete a device and revoke its tokens. devices restore brings it back.

```text quoted
neodesk devices delete <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

Needs device.delete; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `DELETE /api/devices/{id}`.

## neodesk devices device-token

Issue a new device token for a device (shown once).

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk devices device-token <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

Needs device.edit; changes something: needs a token with read and write access; the answer holds secrets or private content. Calls `POST /api/devices/{id}/device-token`.

## neodesk devices events

Show the newest system events of a device (NeoDesk agent).

```text quoted
neodesk devices events <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

| Flag | What it is |
|---|---|
| `--limit N` | how many |

Needs a signed-in account; only reads. Calls `GET /api/devices/{id}/events`.

## neodesk devices get

Show one device with all its details.

```text quoted
neodesk devices get <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

Needs device.view; only reads. Calls `GET /api/devices/{id}`.

```bash quoted
neodesk devices get 123456789
```

## neodesk devices groups

List the device groups a device is in.

```text quoted
neodesk devices groups <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

Needs device.view; only reads. Calls `GET /api/devices/{id}/groups`.

## neodesk devices groups-set

Replace the manual device groups of a device.

```text quoted
neodesk devices groups-set <id> --group-guids A,B [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

| Flag | What it is |
|---|---|
| `--group-guids A,B` | the device groups (required) |

Needs device.edit; changes something: needs a token with read and write access. Calls `PUT /api/devices/{id}/groups`.

## neodesk devices list

List devices with their status, folder and groups.

Each device carries the values of the device fields you see under fields. A filter or sort by a field you don't see is refused or ignored like one by a key that doesn't exist.

```text quoted
neodesk devices list [flags]
```

| Flag | What it is |
|---|---|
| `--search SEARCH` | only devices whose ID, name, user, note or a text field value you see contains this |
| `--status online\|offline` | only online or offline devices |
| `--sort-by SORT_BY` | order by last_online, id, hostname, created_at, os, version, username or note, or by a device field: field.&lt;key> |
| `--order asc\|desc` | asc or desc |
| `--include-deleted` | list deleted devices too |
| `--filter FILTER` | a device field condition, key:operator:value with eq, contains, min, max, or key:empty and key:notempty; repeat to combine |

Needs device.view; only reads. Calls `GET /api/devices`.

```bash quoted
neodesk devices list
neodesk devices list --status online --search office
neodesk devices list --json
neodesk devices list --filter customer:eq:Acme --filter warranty:max:2027-01-31 --sort-by field.warranty --json
```

## neodesk devices password

Show whether the console set a device's password, whether the device took it, who set it and when (never the password).

```text quoted
neodesk devices password <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

Needs device.password_set; only reads. Calls `GET /api/devices/{id}/password`.

## neodesk devices password-bulk

Set the device passwords of every device in a group, folder or organization: a generated one for each, or the same for all.

```text quoted
neodesk devices password-bulk --target-type device|group|folder|org --target-id TARGET_ID --mode generate|same [flags]
```

| Flag | What it is |
|---|---|
| `--target-type device\|group\|folder\|org` | what the devices belong to, or device for one device (required) |
| `--target-id TARGET_ID` | the group's guid, the folder's number or the organization's ID (required) |
| `--mode generate\|same` | generate: each device its own password; same: --password for all (required) |
| `--password-stdin` | read the password from standard input (its first line), so it stays out of the command line |
| `--password PASSWORD` | the password for mode same; prefer --password-stdin |

Needs device.password_set; changes something: needs a token with read and write access. Calls `POST /api/device-passwords/bulk`.

## neodesk devices password-policies

List the device password policies: generate a password per device, change it every few days, change it after each session.

```text quoted
neodesk devices password-policies [flags]
```

Needs device.password_set; only reads. Calls `GET /api/device-password-policies`.

## neodesk devices password-policy-set

Set how the server keeps the device passwords of a device, group, folder or organization; all off removes the policy.

```text quoted
neodesk devices password-policy-set --target-type device|group|folder|org --target-id TARGET_ID [flags]
```

| Flag | What it is |
|---|---|
| `--target-type device\|group\|folder\|org` | what the policy is for (required) |
| `--target-id TARGET_ID` | the device ID, the group's guid, the folder's number or the organization's ID (required) |
| `--generate` | give each device that can take one its own generated password |
| `--rotate-days N` | change the password every this many days, 0 for never |
| `--rotate-after-session` | change the password after each session to the device |

Needs device.password_set; changes something: needs a token with read and write access. Calls `PUT /api/device-password-policies`.

## neodesk devices password-remove

Remove the device password the console set; the device is asked to remove it too.

```text quoted
neodesk devices password-remove <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

| Flag | What it is |
|---|---|
| `--forget` | only forget the server's copy; the device keeps the password |

Needs device.password_set; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `DELETE /api/devices/{id}/password`.

## neodesk devices password-set

Set a device's permanent password from the console, typed or generated by the server; the device gets only an encrypted check value.

```text quoted
neodesk devices password-set <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

| Flag | What it is |
|---|---|
| `--password-stdin` | read the password from standard input (its first line), so it stays out of the command line |
| `--password PASSWORD` | the password, at least 8 characters; prefer --password-stdin |
| `--generate` | let the server generate a password instead |

Needs device.password_set; changes something: needs a token with read and write access. Calls `PUT /api/devices/{id}/password`.

## neodesk devices processes

List the processes on a device (NeoDesk agent).

```text quoted
neodesk devices processes <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

Needs a signed-in account; only reads. Calls `GET /api/devices/{id}/processes`.

## neodesk devices reach

Say why a session to a device can or cannot start: online, offline, unknown, revoked, blocked, banned, deleted or a changed key.

```text quoted
neodesk devices reach <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

Needs device.view; only reads. Calls `GET /api/devices/{id}/reach`.

## neodesk devices rename

Set a device's display name.

```text quoted
neodesk devices rename <id> --name NAME [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

| Flag | What it is |
|---|---|
| `--name NAME` | the display name (required) |

Needs device.edit; changes something: needs a token with read and write access. Calls `POST /api/devices/{id}/rename`.

## neodesk devices response

Show what response actions a device takes, its block and isolation, and its recent actions.

```text quoted
neodesk devices response <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

Needs device.view; only reads. Calls `GET /api/devices/{id}/response`.

## neodesk devices response-cancel

Withdraw a response action that waits for its device.

```text quoted
neodesk devices response-cancel <id> <action_id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |
| `<action_id>` | The action's id (see devices response) |

Needs device.view, and device.respond or device.isolate for the action; changes something: needs a token with read and write access. Calls `POST /api/devices/{id}/response/{action_id}/cancel`.

## neodesk devices response-take

End a device's sessions, block or allow new ones, lock it, message its user, isolate or release it.

```text quoted
neodesk devices response-take <id> --action end_sessions|lock_screen|message|block_sessions|allow_sessions|isolate|release [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

| Flag | What it is |
|---|---|
| `--action end_sessions\|lock_screen\|message\|block_sessions\|allow_sessions\|isolate\|release` | what to do (required) |
| `--title TITLE` | message: the window's title, up to 80 characters |
| `--text TEXT` | message: the text, up to 2000 characters |
| `--wait-seconds N` | message: how long the window waits for the user, 60 to 86400 |
| `--duration-minutes N` | isolate: end the isolation by itself after this many minutes |
| `--override-protected` | isolate: isolate a protected host (NeoDesk's own or a Wazuh manager's) on purpose |

Needs device.view, and device.respond or device.isolate for the action; changes something: needs a token with read and write access. Calls `POST /api/devices/{id}/response`.

## neodesk devices restore

Bring back a deleted device.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk devices restore <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

Needs device.delete; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `POST /api/devices/{id}/restore`.

## neodesk devices services

List the services on a device (NeoDesk agent).

```text quoted
neodesk devices services <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

Needs a signed-in account; only reads. Calls `GET /api/devices/{id}/services`.

## neodesk devices sessions

List the remote sessions to a device, newest first.

```text quoted
neodesk devices sessions <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

| Flag | What it is |
|---|---|
| `--limit N` | how many, 1 to 200 (default 50) |

Needs device.view; only reads. Calls `GET /api/devices/{id}/connection-sessions`.

## neodesk devices shell

Show who a device without a desktop, or a managed Mac nobody is signed in on, runs its shell as.

```text quoted
neodesk devices shell <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

Needs device.view; only reads. Calls `GET /api/devices/{id}/shell`.

## neodesk devices shell-user

Set the account a device without a desktop runs its shell as; an empty name goes back to the one it was joined with.

```text quoted
neodesk devices shell-user <id> --shell-user SHELL_USER [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

| Flag | What it is |
|---|---|
| `--shell-user SHELL_USER` | the account, such as ops; root only on a device joined with --shell-user root (required) |

Needs device.edit and device.shell; changes something: needs a token with read and write access. Calls `PUT /api/devices/{id}/shell-user`.

## neodesk devices signin

Show whether sign-in details are saved for a device, for which account, and who saved them (never the password).

```text quoted
neodesk devices signin <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

Needs device.signin_manage; only reads. Calls `GET /api/devices/{id}/signin`.

## neodesk devices signin-auto

Turn automatic sign-in at the device's lock screen on or off, or set what its sign-in screen asks for.

```text quoted
neodesk devices signin-auto <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

| Flag | What it is |
|---|---|
| `--auto` | sign in by itself when a session opens on the lock screen |
| `--form password\|name_password` | password: the screen shows the account and asks for its password; name_password: it asks for both |

Needs device.signin_manage; changes something: needs a token with read and write access. Calls `PATCH /api/devices/{id}/signin`.

## neodesk devices signin-clear

Delete the sign-in details saved for a device.

```text quoted
neodesk devices signin-clear <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

Needs device.signin_manage; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `DELETE /api/devices/{id}/signin`.

## neodesk devices signin-set

Save or replace the account name and password the browser viewer types at a device's lock screen (stored encrypted, never shown again).

```text quoted
neodesk devices signin-set <id> --username USERNAME (--password-stdin | --password PASSWORD) [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

| Flag | What it is |
|---|---|
| `--username USERNAME` | the account: name, DOMAIN\name or name@domain (required) |
| `--password-stdin` | read the password from standard input (its first line), so it stays out of the command line |
| `--password PASSWORD` | the account's password; prefer --password-stdin (this or --password-stdin is required) |
| `--form password\|name_password` | what the sign-in screen asks for (default password) |

Needs device.signin_manage; changes something: needs a token with read and write access. Calls `PUT /api/devices/{id}/signin`.

## neodesk devices tags-set

Replace a device's tags.

```text quoted
neodesk devices tags-set <id> --tags A,B [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

| Flag | What it is |
|---|---|
| `--tags A,B` | the tags (required) |

Needs device.edit; changes something: needs a token with read and write access. Calls `PUT /api/devices/{id}/tags`.

```bash quoted
neodesk devices tags-set 123456789 --tags office,printer
```

## neodesk devices telemetry-command

Queue an allowed command for a device's next heartbeat.

```text quoted
neodesk devices telemetry-command <id> --command COMMAND [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

| Flag | What it is |
|---|---|
| `--command COMMAND` | the command (required) |
| `--args JSON` | its arguments |

Needs device.edit; changes something: needs a token with read and write access; runs something on a device or the server. Calls `POST /api/devices/{id}/telemetry/command`.

## neodesk devices telemetry-refresh

Ask a device's agent for fresh system details.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk devices telemetry-refresh <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

Needs device.edit; changes something: needs a token with read and write access. Calls `POST /api/devices/{id}/telemetry/refresh`.

## neodesk devices unban

Lift the ban of a device.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk devices unban <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

Needs device.ban; changes something: needs a token with read and write access. Calls `POST /api/devices/{id}/unban`.

## neodesk devices unblock

Take a revoked or blocked device ID off the server's blocklist, so the computer can register and join again.

```text quoted
neodesk devices unblock <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

Needs device.delete; changes something: needs a token with read and write access. Calls `POST /api/devices/{id}/unblock`.

## neodesk devices update

Change a device's note, display name or user. Give only what changes.

```text quoted
neodesk devices update <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

| Flag | What it is |
|---|---|
| `--note NOTE` | the note |
| `--display-name DISPLAY_NAME` | the name shown in the console |
| `--user USER` | the user name |

Needs device.edit; changes something: needs a token with read and write access. Calls `PATCH /api/devices/{id}`.

```bash quoted
neodesk devices update 123456789 --note "Front desk"
```

## neodesk devices wazuh

Show linked Wazuh agents, the agent's install state per connection, and the device security and inventory summaries.

```text quoted
neodesk devices wazuh <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

Needs device.security_view; only reads. Calls `GET /api/devices/{id}/wazuh`.

## neodesk devices wazuh-active-response

List the stock Wazuh active response commands a device's agent can run.

```text quoted
neodesk devices wazuh-active-response <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

| Flag | What it is |
|---|---|
| `--connection-id CONNECTION_ID` | the connection ID when the device has multiple linked agents |

Needs device.security_view; only reads. Calls `GET /api/devices/{id}/wazuh/active-response`.

## neodesk devices wazuh-active-response-run

Run a stock Wazuh active response command on a device's agent.

```text quoted
neodesk devices wazuh-active-response-run <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

| Flag | What it is |
|---|---|
| `--command COMMAND` | a command the device's agent offers (devices wazuh-active-response) |
| `--fields JSON` | the fields the command reads: {"srcip":"198.51.100.7"} or {"dstuser":"jdoe"} |
| `--connection-id CONNECTION_ID` | the connection ID when the device has multiple linked agents |
| `--confirm` | needed: the command runs on the device at once |

Needs device.isolate and device.security_view; changes something: needs a token with read and write access; runs something on a device or the server. Calls `POST /api/devices/{id}/wazuh/active-response`.

```bash quoted
neodesk devices wazuh-active-response-run 123456789 --command firewall-drop --fields '{"srcip":"198.51.100.7"}' --confirm
```

## neodesk devices wazuh-alerts

List the Wazuh alerts of a device, newest first.

```text quoted
neodesk devices wazuh-alerts <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

| Flag | What it is |
|---|---|
| `--connection-id CONNECTION_ID` | the alerts read through one connection (see wazuh list) |
| `--min-level N` | only alerts of this level or higher |
| `--from FROM` | only rows whose last alert is at or after this time (RFC 3339) |
| `--to TO` | only rows whose first alert is at or before this time (RFC 3339) |
| `--about-neodesk ABOUT_NEODESK` | yes: only alerts about NeoDesk's own events, no: only the others |
| `--offset N` | skip this many |
| `--limit N` | how many, at most 200 (default 50) |

Needs device.security_view; only reads. Calls `GET /api/devices/{id}/wazuh/alerts`.

## neodesk devices wazuh-install

Install the Wazuh agent on a device through a connection: NeoDesk registers the agent and sends the device a task.

The device needs a NeoDesk client that lists wazuh_agent_v1, runs on Linux or Windows with full rights and takes fleet tasks, and the connection's agents sync must be on (agents_sync_off otherwise). With the connection's sca_policy on, the task carries NeoDesk's policy for the NeoDesk client. The task waits a day for the device; devices wazuh shows its state under agent_states.

```text quoted
neodesk devices wazuh-install <id> --connection CONNECTION [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

| Flag | What it is |
|---|---|
| `--connection CONNECTION` | the Wazuh connection the agent connects to (see wazuh list) (required) |
| `--manager-address MANAGER_ADDRESS` | where the agent connects; the host of the connection's API address when left out |
| `--manager-port N` | the manager's agent port, 1514 when left out |

Needs device.security_view and org.manage_devices; changes something: needs a token with read and write access; runs something on a device or the server. Calls `POST /api/devices/{id}/wazuh/agent`.

```bash quoted
neodesk devices wazuh-install 123456789 --connection wzc_0f6c…
```

## neodesk devices wazuh-inventory

Read a page of inventory from Wazuh.

```text quoted
neodesk devices wazuh-inventory <id> <kind> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |
| `<kind>` | The inventory kind |

| Flag | What it is |
|---|---|
| `--connection-id CONNECTION_ID` | the connection ID when the device has multiple linked agents |
| `--offset N` | the zero-based row offset |
| `--limit N` | the page size from 1 to 50 |
| `--search SEARCH` | a case-insensitive item name prefix |

Needs device.security_view; only reads. Calls `GET /api/devices/{id}/wazuh/inventory/{kind}`.

## neodesk devices wazuh-manage

Have NeoDesk manage the Wazuh agent someone else installed on a device, without reinstalling or enrolling it again.

The agent must be linked to the device and the device must report it. The device adds NeoDesk's block (the labels neodesk.device_id, neodesk.url and neodesk.org, enrolment through port 1515 off, the device audit file) to the agent's configuration and restarts it; its key and registration stay. Upgrades and removal then apply to it.

```text quoted
neodesk devices wazuh-manage <id> --connection CONNECTION [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

| Flag | What it is |
|---|---|
| `--connection CONNECTION` | the Wazuh connection of the agent (see wazuh list) (required) |

Needs device.security_view and org.manage_devices; changes something: needs a token with read and write access; runs something on a device or the server. Calls `POST /api/devices/{id}/wazuh/agent/manage`.

## neodesk devices wazuh-remove

Have the device uninstall the Wazuh agent NeoDesk manages; NeoDesk deletes it in Wazuh once the device confirmed.

Only for an agent NeoDesk installed, registered or manages, on a device whose NeoDesk client lists wazuh_agent_v2. The agent rollout leaves the device alone afterwards until someone installs the agent again.

```text quoted
neodesk devices wazuh-remove <id> --connection CONNECTION [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

| Flag | What it is |
|---|---|
| `--connection CONNECTION` | the Wazuh connection of the agent (see wazuh list) (required) |

Needs device.security_view and org.manage_devices; changes something: needs a token with read and write access; runs something on a device or the server. Calls `POST /api/devices/{id}/wazuh/agent/remove`.

## neodesk devices wazuh-sca-checks

Read the checks of a Wazuh configuration policy.

```text quoted
neodesk devices wazuh-sca-checks <id> <policy> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |
| `<policy>` | The policy ID from devices wazuh |

| Flag | What it is |
|---|---|
| `--connection-id CONNECTION_ID` | the connection ID when the device has multiple linked agents |
| `--offset N` | the zero-based row offset |
| `--limit N` | the page size from 1 to 50 |
| `--search SEARCH` | text to look for in the checks |

Needs device.security_view; only reads. Calls `GET /api/devices/{id}/wazuh/sca/{policy}/checks`.

## neodesk devices wazuh-upgrade

Have Wazuh upgrade the agent NeoDesk manages on a device, to the rollout's version or the manager's.

Wazuh's upgrade module sends the agent its package; the agent must be connected and NeoDesk must manage it. devices wazuh shows the upgrade under agent_states.

```text quoted
neodesk devices wazuh-upgrade <id> --connection CONNECTION [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

| Flag | What it is |
|---|---|
| `--connection CONNECTION` | the Wazuh connection of the agent (see wazuh list) (required) |

Needs device.security_view and org.manage_devices; changes something: needs a token with read and write access; runs something on a device or the server. Calls `POST /api/devices/{id}/wazuh/agent/upgrade`.

## neodesk devices wazuh-vulnerabilities

Read a page of a device’s vulnerability findings from Wazuh.

```text quoted
neodesk devices wazuh-vulnerabilities <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

| Flag | What it is |
|---|---|
| `--connection-id CONNECTION_ID` | the connection ID when the device has multiple linked agents |
| `--offset N` | the zero-based row offset |
| `--limit N` | the page size from 1 to 50 |
| `--severity SEVERITY` | one of critical, high, medium or low |
| `--search SEARCH` | a case-insensitive CVE prefix |

Needs device.security_view; only reads. Calls `GET /api/devices/{id}/wazuh/vulnerabilities`.
