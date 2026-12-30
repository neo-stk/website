---
title: neodesk automation
description: 23 Befehle. Alarmregeln, Alarme, wartende Gerätebefehle und Alarm-Mails.
order: 7
quoted: true
---

Alarmregeln, Alarme, wartende Gerätebefehle und Alarm-Mails.

Die Befehle stehen hier auf Englisch, so wie die Kommandozeile sie mit `neodesk automation --help` zeigt. Die Flags, die jeder Befehl kennt, stehen in der [Befehlsreferenz](/docs/command-line/reference#flags-for-every-command).

## neodesk automation alert-ack

Acknowledge an alert.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk automation alert-ack <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The alert ID |

Needs server.config; changes something: needs a token with read and write access. Calls `POST /api/automation/alerts/{id}/ack`.

## neodesk automation alerts

List alerts. Filter with -q, like -q severity=critical. Alerts a maintenance window held are left out; -q held=include lists them too, -q held=only alone.

```text quoted
neodesk automation alerts [flags]
```

Needs server.config; only reads. Calls `GET /api/automation/alerts`.

## neodesk automation command

Show one command sent to a device, with its state and output.

```text quoted
neodesk automation command <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |

Needs device.connect and org.manage_devices and server.config; only reads. Calls `GET /api/automation/commands/{id}`.

## neodesk automation command-create

Send a command to a device as a fleet task: a script in its shell (PowerShell on Windows, sh elsewhere) or a restart.

```text quoted
neodesk automation command-create --device DEVICE --type TYPE [flags]
```

| Flag | What it is |
|---|---|
| `--device DEVICE` | the device ID (required) |
| `--type TYPE` | shell or reboot (required) |
| `--payload PAYLOAD` | the script of a shell command |

Needs device.connect and org.manage_devices and server.config; changes something: needs a token with read and write access; runs something on a device or the server. Calls `POST /api/automation/commands`.

## neodesk automation commands

List the commands sent to devices, with their state.

```text quoted
neodesk automation commands [flags]
```

Needs device.connect and org.manage_devices and server.config; only reads. Calls `GET /api/automation/commands`.

## neodesk automation response-fence

Switch automatic isolation by rules and workflows on or off, and set the caps of automatic actions per hour.

Switching automatic isolation or the ban on, or changing any cap or the ban's length, needs device.isolate as well; switching either on needs --confirm.

```text quoted
neodesk automation response-fence [flags]
```

| Flag | What it is |
|---|---|
| `--on` | rules and workflows may isolate devices by themselves |
| `--per-hour N` | automatic isolations of the installation an hour, 1 to 1000 |
| `--per-source-hour N` | automatic isolations of one rule or workflow an hour |
| `--actions-per-hour N` | other automatic actions (end sessions, block, lock, message) of the installation an hour, 1 to 1000 |
| `--actions-per-source-hour N` | other automatic actions of one rule or workflow an hour |
| `--ban-failed-signins` | ban an address after Wazuh's alert of many failed sign-ins from it |
| `--ban-minutes N` | how long such a ban lasts, 5 to 10080 minutes |
| `--confirm` | needed to switch automatic isolation or the ban on: devices may then be cut off the network, or off NeoDesk behind a banned address, without a person |

Needs server.config; changes something: needs a token with read and write access. Calls `PUT /api/automation/response/fence`.

```bash quoted
neodesk automation response-fence --on --confirm --per-hour 5
neodesk automation response-fence --on=false
```

## neodesk automation responses

Show the fence of automatic isolation and what rules and workflows did on devices by themselves.

```text quoted
neodesk automation responses [flags]
```

| Flag | What it is |
|---|---|
| `--source SOURCE` | only one rule or workflow: rule:&lt;id> or workflow:&lt;id> |
| `--outcome OUTCOME` | only issued, dry_run, refused, skipped, capped, lifted or proposed |
| `--limit N` | at most this many entries, 1 to 500 |

Needs server.config; only reads. Calls `GET /api/automation/response`.

```bash quoted
neodesk automation responses --outcome dry_run
```

## neodesk automation rule

Show one alert rule.

```text quoted
neodesk automation rule <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |

Needs server.config; only reads. Calls `GET /api/automation/rules/{id}`.

## neodesk automation rule-create

Create an alert rule. Give it as --data JSON, shaped like the rules automation rules lists. notify_emails takes the mail addresses its alerts go to, separated by commas. A rule with condition_type date_field_within takes the key of a date field as condition_field and the days ahead (0 to 3650) as condition_value.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk automation rule-create [flags]
```

Needs server.config; changes something: needs a token with read and write access. Calls `POST /api/automation/rules`.

```bash quoted
neodesk automation rule-create --data @rule.json
neodesk automation rule-create -f name=Warranty -f condition_type=date_field_within -f condition_field=warranty_end -F condition_value=30
```

## neodesk automation rule-delete

Delete an alert rule and its alerts.

```text quoted
neodesk automation rule-delete <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |

Needs server.config; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `DELETE /api/automation/rules/{id}`.

## neodesk automation rule-mute

Mute an alert rule for one device until a time.

```text quoted
neodesk automation rule-mute <id> --device DEVICE [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The rule ID |

| Flag | What it is |
|---|---|
| `--device DEVICE` | the device ID (required) |
| `--minutes N` | how long, in minutes from now |
| `--until UNTIL` | until when, an RFC 3339 time with its offset (2026-12-03T18:00:00Z) |

Needs server.config; changes something: needs a token with read and write access. Calls `POST /api/automation/rules/{id}/mute`.

```bash quoted
neodesk automation rule-mute 7 --device 123456789 --minutes 60
```

## neodesk automation rule-pause

Pause an alert rule until a time. It turns itself back on then, with an audit entry.

```text quoted
neodesk automation rule-pause <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The rule ID |

| Flag | What it is |
|---|---|
| `--minutes N` | how long, in minutes from now |
| `--until UNTIL` | until when, an RFC 3339 time with its offset (2026-12-03T18:00:00Z) |

Needs server.config; changes something: needs a token with read and write access. Calls `POST /api/automation/rules/{id}/pause`.

```bash quoted
neodesk automation rule-pause 7 --minutes 240
```

## neodesk automation rule-quiet-hours

Show the quiet hours of an alert rule.

```text quoted
neodesk automation rule-quiet-hours <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The rule ID |

Needs server.config; only reads. Calls `GET /api/automation/rules/{id}/quiet-hours`.

## neodesk automation rule-quiet-hours-remove

Remove the quiet hours of an alert rule.

```text quoted
neodesk automation rule-quiet-hours-remove <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The rule ID |

Needs server.config; changes something: needs a token with read and write access. Calls `DELETE /api/automation/rules/{id}/quiet-hours`.

## neodesk automation rule-quiet-hours-set

Set the quiet hours of an alert rule: its alerts are recorded but not sent, and one summary goes out when they end.

days are the weekdays the quiet hours start on; an end_time at or before start_time is on the next day. summary is send (the default) or drop. Alerts of bypass_severity (info, warning or critical) and above are sent at once all the same. Times are read in the server's time zone unless time_zone is set.

```text quoted
neodesk automation rule-quiet-hours-set <id> --days A,B --start START --end END [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The rule ID |

| Flag | What it is |
|---|---|
| `--days A,B` | weekdays, like mon,tue (required) |
| `--start START` | start time, HH:MM (required) |
| `--end END` | end time, HH:MM (required) |
| `--summary SUMMARY` | send or drop |
| `--bypass BYPASS` | lowest severity sent at once |
| `--time-zone TIME_ZONE` | a time zone such as Europe/Berlin |

Needs server.config; changes something: needs a token with read and write access. Calls `PUT /api/automation/rules/{id}/quiet-hours`.

```bash quoted
neodesk automation rule-quiet-hours-set 7 --days mon,tue,wed,thu,fri --start 20:00 --end 07:00 --bypass critical
```

## neodesk automation rule-resume

End the pause of an alert rule now.

```text quoted
neodesk automation rule-resume <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The rule ID |

Needs server.config; changes something: needs a token with read and write access. Calls `DELETE /api/automation/rules/{id}/pause`.

## neodesk automation rule-unmute

End the mute of an alert rule for one device now.

```text quoted
neodesk automation rule-unmute <id> --device DEVICE [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The rule ID |

| Flag | What it is |
|---|---|
| `--device DEVICE` | the device ID (required) |

Needs server.config; changes something: needs a token with read and write access. Calls `DELETE /api/automation/rules/{id}/mute`.

## neodesk automation rule-update

Change an alert rule. Give the fields to change.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk automation rule-update <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |

Needs server.config; changes something: needs a token with read and write access. Calls `PATCH /api/automation/rules/{id}`.

## neodesk automation rules

List alert rules.

```text quoted
neodesk automation rules [flags]
```

Needs server.config; only reads. Calls `GET /api/automation/rules`.

## neodesk automation smtp

Show the mail settings for alerts.

```text quoted
neodesk automation smtp [flags]
```

Needs server.config; only reads. Calls `GET /api/automation/smtp`.

## neodesk automation smtp-set

Set the mail settings for alerts.

Only a super admin may save these settings.

```text quoted
neodesk automation smtp-set --host HOST [flags]
```

| Flag | What it is |
|---|---|
| `--host HOST` | the mail server (required) |
| `--port N` | its port |
| `--user USER` | user name |
| `--password-stdin` | read the password from standard input (its first line), so it stays out of the command line |
| `--password PASSWORD` | password; prefer --password-stdin |
| `--from FROM` | sender |
| `--alert-email ALERT_EMAIL` | where alerts go |

Needs server.config; changes something: needs a token with read and write access. Calls `PUT /api/automation/smtp`.

## neodesk automation smtp-test

Send a test alert mail.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk automation smtp-test [flags]
```

Needs server.config; changes something: needs a token with read and write access. Calls `POST /api/automation/smtp/test`.

## neodesk automation snoozes

List the alert rules that are paused or muted for a device, and until when.

```text quoted
neodesk automation snoozes [flags]
```

Needs server.config; only reads. Calls `GET /api/automation/snoozes`.
