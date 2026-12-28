---
title: Webhooks
description: Send the server's events as signed JSON to an address of yours, check the signature, and see each delivery in the log.
order: 7
icon: cable
related: /docs/console/settings/notification-channels, /docs/console/ticket-sync, /docs/console/alerts-and-automation, /docs/command-line/reference/integrations
---

A webhook sends the events you pick to an address of yours, as a JSON POST
signed with a secret only the server and your receiver know. A script, a
ticket system or an automation tool can then act on an alert, a new device or
a help request. For two-way ticket sync with Zammad, from
NeoDesk Server 4.3.6 on, use
[Ticket sync](/docs/console/ticket-sync). Webhooks are under **Settings**, **Integrations & mail**,
**Notification channels**, in the section **Webhooks**, above the
[notification channels](/docs/console/settings/notification-channels). The tab
needs **Change server settings**, which Super admin and Server admin accounts
have by default.

![Notification channels with three webhooks, one of them switched off by the server, and six notification channels](shot:settings-integrations)

## Add a webhook

Click **Add webhook** and fill in:

- **Name**: what the webhook is for, at most 80 characters.
- **Address**: where the events go, starting with `https://` or `http://`.
  Addresses in your own network work; see
  [Addresses the server refuses](#addresses-the-server-refuses).
- **Events**: the events this webhook gets, ticked one by one or a group at a
  time; see [Events](#events).
- **Which devices**: **All devices**, **One organization** or **One device
  group**; see [Scope](#scope).
- **Custom headers**: sent with every delivery; see
  [Custom headers](#custom-headers).
- **Send file names**: file transfers then name the file and its folder; see
  [File transfers](#file-transfers).
- **On**: off, the server sends nothing and drops the events meant for the
  webhook.

Click **Add webhook**. The server makes the signing secret and shows it once,
under **Webhook added: copy its signing secret**. Copy it into your receiver
now; the console can't show it again.

The row's menu has **Change**, **Send a test**, **Delivery log**, **New
secret**, **Switch off** or **Switch on**, and **Delete**. Changes apply to
the next event.

## What a delivery looks like

Each event is one POST with this JSON body:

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

| Field | What it holds |
|---|---|
| `version` | The version of this format, 1 today. New fields come without a new version; a field that is removed or renamed raises it. |
| `delivery_id` | The delivery. Every attempt of one delivery has the same ID; **Redeliver** makes a new one. |
| `event.id` | The event. It stays the same when a delivery is redelivered, so use it to drop duplicates. |
| `event.type` | One of the [event types](#events). |
| `event.occurred_at` | When it happened: RFC 3339 in UTC with milliseconds, as every time in the API. |
| `event.organization_id`, `event.device` | The organization and device it belongs to, when there is one. |
| `event.device.fields` | The device's values of its [device fields](/docs/console/device-fields), by key, when it has any. Restricted fields are left out, and a webhook of an organization gets only the server's fields and its own organization's. The values are read when the delivery goes out. Syslog targets with **Format** JSON get them too; chat messages and CEF lines don't. |
| `event.subject` | What it is about in a few words: the rule's name, the ticket's title. |
| `event.link` | The alert, device, ticket or page in the console. It is there only when the server knows the console's public address, the one its mails link to (`PANEL_PUBLIC_URL`, see [Addresses and ports](/docs/operations/configuration#addresses-and-ports)). |
| `event.data` | The details of that type of event. |
| `server` | The server's name, as **Settings**, **Appearance**, **Branding** sets it, and its address. |

The request carries these headers:

| Header | Value |
|---|---|
| `Content-Type` | `application/json` |
| `User-Agent` | `NeoDesk-Webhooks/1` |
| `X-NeoDesk-Event` | The event type, such as `alert.raised` |
| `X-NeoDesk-Delivery` | The delivery ID |
| `X-NeoDesk-Timestamp` | When the request was signed, in Unix seconds |
| `X-NeoDesk-Signature` | `sha256=` and the signature in hex |

Answer with any 2xx status to confirm the delivery. The server waits 15
seconds for the answer and keeps its first 1 kB for the delivery log.

## Check the signature

The signature is an HMAC-SHA256, keyed with the webhook's signing secret, over
the timestamp header, a dot and the raw body. Compute it the same way, compare
in constant time, and refuse a timestamp more than a few minutes away, so an
old request can't be sent again. In Python:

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

Check the body before you parse it: JSON parsed and written out again may
differ in a byte and fail the check.

### A new secret

**New secret** in the row's menu, or in **Change** under **Signing and
state**, makes a new signing secret and shows it once. The old one stops
working at once, and the deliveries from then on are signed with the new one,
so put it into your receiver right away. Make a new one when the secret got
lost or may have leaked.

## Events

To forward these event types to Wazuh with NeoDesk's rules and decoder, see [Wazuh integration](/docs/operations/wazuh).

| Group | Event | Type |
|---|---|---|
| Alerts | **Alert raised** | `alert.raised` |
| | **Alert acknowledged** | `alert.acknowledged` |
| | **Quiet hours summary** | `alert.summary` |
| Devices | **Device online** | `device.online` |
| | **Device offline** | `device.offline` |
| | **Device deleted** | `device.deleted` |
| | **Device ID changed** | `device.id_changed` |
| | **Device asks to join** | `device.join_requested` |
| Help requests | **Help request opened** | `help_request.opened` |
| | **Help request closed** | `help_request.closed` |
| Tickets | **Ticket created** | `ticket.created` |
| | **Ticket changed** | `ticket.changed` |
| | **Ticket commented** | `ticket.commented` |
| | **Ticket closed** | `ticket.closed` |
| Remote sessions | **Remote session started** | `session.started` |
| | **Remote session ended** | `session.ended` |
| | **File transfer** | `session.file_transfer` |
| | **Security alarm from a device** | `session.alarm` |
| | **Remote session refused** | `session.refused` |
| Fleet tasks | **Task started** | `fleet.task_started` |
| | **Task finished on a device** | `fleet.run_finished` |
| Security | **Blocked device or address** | `security.address_blocked` |
| | **Banned device tried to register** | `security.banned_device` |
| | **Device key doesn't match** | `security.key_mismatch` |
| | **Registrations rate-limited** | `security.rate_limited` |
| | **Relay refused a connection** | `security.relay_refused` |
| | **New device** | `security.new_device` |
| | **Join request waiting** | `security.join_request_waiting` |
| | **Device tokens refused repeatedly** | `security.device_token_refused` |
| | **Newly raised role used** | `security.raised_role_used` |
| | **Sessions to many devices in a short time** | `security.session_sweep` |
| | **First task on many devices** | `security.first_fleet_task` |
| | **The audit log's hash chain is broken** | `security.audit_chain_broken` |
| Quick support | **Quick support feedback** | `quick_support.feedback` |
| Chat | **Person waiting in chat** | `chat.waiting` |
| Workflows | **Workflow alert** | `workflow.alert` |
| | **Workflow message** | `workflow.message` |
| Maintenance | **Maintenance window started** | `maintenance.started` |
| | **Maintenance window ended** | `maintenance.ended` |

**Send a test** sends `webhook.test`, which no webhook can subscribe to.
**Quiet hours summary** comes when a rule's
[quiet hours](/docs/console/alerts-and-automation#quiet-hours) end and lists
the alerts they recorded; it also goes to the rule's channels.
**Maintenance window started** and **ended** come with each run of a
[maintenance window](/docs/console/maintenance-windows). The end's
`held_alerts` counts the alerts the run held; alerts held in the grace time
after it aren't in it. The **Held alerts** column on the **Maintenance** tab
counts both, so it can be higher.
**Workflow alert** and **Workflow message** come from the steps **Send alert**
and **Send message** of a [fleet workflow](/docs/console/fleet-tasks#workflows).
**Person waiting in chat** comes at the same time as the
[mail when someone waits](/docs/console/chat#mail-when-someone-waits), so
only while that mail is on.

The data of the session, fleet and security events is under
[Sessions, fleet tasks and security](#sessions-fleet-tasks-and-security).
`neodesk integrations events` lists the types the server knows.

## Sessions, fleet tasks and security

In the `data` of these events, text fields are always there and empty when
the server doesn't know them; a number the server doesn't know is left out,
never sent as 0. Addresses are IPv4 or IPv6 as text.

### Remote sessions

`session.started` comes once per connection, about ten seconds after the
attempt, a few seconds more when the server is busy, or sooner when the
session ends. `session.ended` comes when the connection ends. A second
connection between the same two computers is its own session.

Sessions the server recorded before an update to this version send nothing,
except one that was still open: it sends its `session.ended` without a
`session.started` when it ends.

| Field | What it holds |
|---|---|
| `session_id` | The session |
| `from_id`, `from_name` | The operator's device and its name; for the console's web client `from_id` is empty and `from_name` is Web Remote |
| `from_ip` | The operator's address. For the console's web client it is the browser's address as the console saw it, never the server's own |
| `username` | The account the operator signed in with; for the console's web client the console account that opened it |
| `transport` | `punch_hole` (direct first) or `request_relay` |
| `kind` | `remote`, `file`, `terminal`, `port_forward` or `camera` |
| `relay` | How the server relayed the session: `central` or `lan` (its own relay), `node:<id>` or `nodes:<a>,<b>` (relay nodes). Empty when it handed out no relay; the server doesn't see a direct connection, so there is no value for one |
| `unattended` | What the device reported about how it let the session in: `yes` for the permanent password, `no` for a person's click or a switch of sides. `yes` also when the server vouched for the caller itself (a shell session or unattended access it confirmed). `unknown` when neither says |
| `recording_id` | The session's recording, empty for none |
| `target` | Where a TCP or Remote Desktop tunnel leads as the device sees it, such as `127.0.0.1:3389`. Empty for other sessions, and when the device didn't say it: it needs an app that reports it and a server that receives the device's reports encrypted |
| `duration_seconds` | `session.ended` only: how long it lasted, in seconds |
| `connections` | Only `session.ended` of a tunnel: how many connections it carried. Left out when the device didn't say it |
| `reason` | `session.ended` only: `closed`, `relay_closed`, `host_offline` or `superseded` (the operator's next attempt replaced one the device never confirmed) |

On `session.ended`, `transport` and `relay` say how the session ended up, for
example after a direct attempt fell back to the relay.

### File transfers

`session.file_transfer` comes when the device reports files sent or received
in a session.

| Field | What it holds |
|---|---|
| `from_id`, `from_name`, `from_ip` | The operator's device, as the device reported it |
| `direction` | `download` (from the device) or `upload` (to the device) |
| `path`, `file_name` | The folder and the largest file the report names. Empty unless the webhook has **Send file names** on |
| `file_count` | How many files the transfer had, when the report says so |
| `size_bytes` | The bytes of all files together, only when the report gives the count, lists every file with its size and the sum is exact; the client lists ten files at most |
| `reported_by` | Always `device` |

File names are personal data, so **Send file names** is off by default.
Notification channels never get them, and the delivery log shows them only
for a webhook that has the switch on. The queue keeps them until the event
is deleted, so a full backup of the database holds them.

### Alarms from devices

`session.alarm` comes when a device reports something it refused or noticed.
`alarm` is one of `ip_not_allowed`, `id_not_allowed`, `too_many_attempts`,
`attempts_in_a_minute`, `too_many_login_attempts`,
`login_attempts_in_a_minute`, `login_attempts_in_an_hour`,
`ipv6_prefix_attempts`, `terminal_login_backoff`,
`terminal_login_concurrency` or `session_scope_violation`. `details` is what
the device added, `from_id` and `from_ip` the operator's device as the device
reported it.

`reported_by` is `device` on file transfers and alarms: the device said so.
The server checked the device's ID and uuid, not a signature, so the content
is the device's word. `from_ip` is the address the device named, never the
address its report came from.

### Refused sessions

`session.refused` comes when the server refuses a session request: the
operator isn't allowed, a policy switched the feature off (`feature` names
it), or the relay wasn't granted. A device that is offline or refuses the
session itself isn't one. `reason` is one of the reasons of the audit action
**Connection denied**, or `billing_suspended`, `billing_blocked`,
`relay_ticket_rejected`, `relay_unavailable` and `relay_refused`. For the
console's web client, `from_id` is empty and `from_ip` is the browser's
address. One address gets one event per reason a minute from each server
process; `suppressed` counts the refusals left out since the last one.

### Fleet tasks

`fleet.task_started` comes when a run of a [scheduled task](/docs/console/fleet-tasks)
starts, before any of its devices can answer.

| Field | What it holds |
|---|---|
| `task_id`, `task` | The task and its name |
| `type` | `script`, `restart`, `update`, `install`, `file_deploy` or `registry` |
| `batch` | The number of the task's run |
| `started_by` | The account that started it, or the schedule or workflow |
| `script_sha256` | The SHA-256 of the script the run sends, empty for a task without one |
| `device_count` | The devices the run started on, one run each; a run whose command can't be queued ends at once as `failed` |
| `skipped_count` | The devices left out: when the targets were resolved, busy with an earlier run, or outside the scope of who started it |

`fleet.run_finished` comes once per device and attempt, with the device as
`event.device`. It has `task_id`, `task` (the name when the run ended),
`type` and `script_sha256` (what this attempt sent, also when the task
changed since), `batch`, `run_id` (the run on this device), `attempt` (1 for
the first), `status` (`success`, `failed`, `timeout`, `unsupported` or
`cancelled`) and `exit_code` when the device gave one, also 0.

The fleet events travel inside the server before they reach the queue, so a
server that stops in the same moment can lose one.

### Security

- `security.address_blocked`: an address or device ID on the blocklist tried to register. `reason` is `ip_blocked` or `id_blocked`.
- `security.banned_device`: a banned device tried to register, over any of its connections. `reason` is `banned`.
- `security.key_mismatch`: a device's key or uuid didn't match the one it registered with. `reason` is `key_mismatch`, `uuid_mismatch` or `id_change_key_mismatch`.
- `security.rate_limited`: an address went past the registration limit. `reason` is `registration`.
- `security.relay_refused`: the relay refused a connection. `reason` is `no_server_key`, `connection_limit` or `unknown_session` for the server's relay, with `reported_by` `server`. A relay node reports a client connection it refused with the same reasons and the client's address, and with `node_id`, `count` and `reported_by` `node`. The connections from other nodes it refused come without an address, and `reason` is `node_no_ticket`, `node_wrong_key`, `node_rate_limited`, `node_handshake` or `node_bad_frame`. The node's identity is proven by its key; its counts are its own report.
- `security.new_device`: a device got in without an admin's click. `reason` is `new_device`.
- `security.join_request_waiting`: a join request has waited an hour and still waits; `waiting_seconds` says how long. `reason` is `join_request`.
- `security.device_token_refused`: an address had device tokens refused again and again; `count` says how many. `reason` is `limit_reached`, or `limit_reached_many_addresses` when so many addresses did that they are counted together.
- `security.raised_role_used`: an account used a permission its role was raised to have minutes before. `from_role` and `to_role` name the roles, `reason` the permission.
- `security.session_sweep`: an account opened sessions to `device_count` different devices within `minutes`. `reason` is `many_devices`.
- `security.first_fleet_task`: an account's first scheduled task went to `device_count` devices; `task_id` and `task` name it. `reason` is `first_task`.
- `security.audit_chain_broken`: the audit log's hash chain is broken at chain number `seq`. `reason` is `went_back` when entries at the end are gone, otherwise what the [check](/docs/console/activity#hash-chain) found: `changed`, `missing_before`, `out_of_order` or `account_changed`.

NeoDesk notices the last four itself, with the thresholds under
[Unusual activity](/docs/console/activity#unusual-activity). The first three of
them name the account in `user_id` and `username`.

Every other security event has `from_ip`, `reason` and `claimed_id`. `claimed_id` is
a device ID the request named but nobody proved, so `event.device` and the
organization stay empty for it. Only `security.new_device` has a device.

A refusal can come as fast as someone sends requests, so each server process
sends one event per type, reason and address a minute, an IPv6 address
counting with its /64 and a relay node with its ID, and at most 600 a minute
in all. A cluster of three servers can send three times as many. The next
event of the same kind says in `suppressed` how many were left out. A kind
with left-out events and nothing after them sends a summary: an event of the
same type with `"summary": "yes"`, the count in `suppressed`, the reason, and
only the address (when it is one address) or relay node it was counted for;
ordinary events have no `summary`. When a server stops, it sends the
summaries the budget still allows and logs how many it couldn't; those are
lost. New devices and waiting join requests are one event each and not
limited.

## Scope

**Which devices** sends the events of all devices, or only those of **One
organization** or **One device group**. With a scope, events that belong to no
device or organization, such as a new ticket without a device, are not sent.
A device group scope also needs a device, so workflow alerts and messages,
which belong to an organization but to no single device, don't reach it.
Audit entries and sign-ins go only to webhooks with **All devices**.

A device can be in several organizations. Its events then reach the webhooks of
each, and `event.organization_id` names the webhook's own organization.

## Custom headers

**Add a header** adds a name and a value that go with every delivery, for a
receiver that wants a token such as `Authorization`. A webhook takes up to 20.
The values are secrets: they are stored encrypted and show as `********` in
**Change**; leave them as they are to keep them. Headers that NeoDesk or the
connection sets, such as `Content-Type`, `User-Agent`, `Host` and the
`X-NeoDesk-` headers, can't be custom headers.

## Test and delivery log

**Send a test** sends a `webhook.test` event at once, also to a webhook that is
switched off, and shows what the receiver answered. A test is tried once and
doesn't count towards switching the webhook off.

**Delivery log** lists the newest 50 deliveries with their status, event,
attempts, HTTP status, time and duration, kept for 30 days. A click on a row
shows the body as sent, the receiver's answer, the error and the next attempt,
and **Redeliver** sends it again within a few seconds.

![The delivery log of a webhook with six deliveries of Ticket created and Ticket commented waiting for the next attempt, and two failed tests](shot:settings-integrations-log)

## Retries and switching off

A delivery that fails is tried again, up to 12 times in all, after 30
seconds, then twice as long each time, up to 6 hours between attempts. A
`Retry-After` header in the answer can ask for a longer wait, up to 6 hours.
Deliveries that keep failing end after about 15 hours.

The server switches a webhook off after 20 failed attempts in a row that span
at least 6 hours, or at once when the receiver answers `410 Gone`. A notice at
the top of the tab names it, the deliveries still waiting are cancelled, and
the audit log has an entry. Fix the receiver and click **Switch on** in the
row's menu. [When deliveries fail](/docs/console/settings/notification-channels#when-deliveries-fail)
on the channels page has the details; webhooks and channels share them.

## Addresses the server refuses

The server refuses loopback addresses, link-local addresses, multicast and the
cloud metadata addresses such as `169.254.169.254`, and checks the address it
connects to, so a redirect or a name that resolves to one of them is refused
too. Private addresses, such as a receiver at `10.0.0.20`, work.

## From the command line

`neodesk integrations` has the same actions: `create`, `list`, `show`,
`update`, `delete`, `test`, `deliveries`, `delivery`, `redeliver` and
`rotate-secret`. For example, a webhook for alerts and devices going offline:

```bash
neodesk integrations create -f kind=webhook -f name=Ops -f url=<address> -F 'events=["alert.raised","device.offline"]'
```

Put your receiver's address in place of `<address>`. The answer holds the
signing secret, the only time it is shown. See the
[command reference](/docs/command-line/reference/integrations).
