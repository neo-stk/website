---
title: neodesk audit
description: 11 Befehle. Das Audit-Protokoll und die Sicherheitsübersicht.
order: 6
quoted: true
---

Das Audit-Protokoll und die Sicherheitsübersicht.

Die Befehle stehen hier auf Englisch, so wie die Kommandozeile sie mit `neodesk audit --help` zeigt. Die Flags, die jeder Befehl kennt, stehen in der [Befehlsreferenz](/docs/command-line/reference#flags-for-every-command).

## neodesk audit detections

Show when NeoDesk tells of something unusual.

The thresholds of what NeoDesk detects itself: a raised role used at once, sessions to many devices in a short time, a first fleet task on many devices and a broken audit log.

```text quoted
neodesk audit detections [flags]
```

Needs audit.view; only reads. Calls `GET /api/settings/audit/detections`.

## neodesk audit detections-set

Set when NeoDesk tells of something unusual.

Thresholds that aren't given stay. 0 minutes or devices switches a detection off, except --sweep-minutes.

```text quoted
neodesk audit detections-set [flags]
```

| Flag | What it is |
|---|---|
| `--raised-role-minutes N` | minutes after a raised role in which its use is told, 0 to 1440 |
| `--sweep-device-count N` | different devices within --sweep-minutes that are a sweep, 0 to 10000 |
| `--sweep-minutes N` | minutes a sweep's devices are counted in, 1 to 1440 |
| `--first-fleet-task-device-count N` | devices from which an account's first fleet task is told, 0 to 10000 |
| `--audit-chain` | check the audit log's hash chain every day |

Needs server.config; changes something: needs a token with read and write access. Calls `PUT /api/settings/audit/detections`.

```bash quoted
neodesk audit detections-set --sweep-device-count 40 --sweep-minutes 30
neodesk audit detections-set --raised-role-minutes 0
```

## neodesk audit events

List security events: sign-ins, refusals, changes to access.

```text quoted
neodesk audit events [flags]
```

| Flag | What it is |
|---|---|
| `--limit N` | how many, 1 to 500 |
| `--offset N` | skip this many |

Needs audit.view; only reads. Calls `GET /api/panel/security-audit/events`.

## neodesk audit export

Export the audit log entries that match a search as CSV (use --output).

Every entry that matches, newest first: id, time (UTC), username, name, action, details and address. A text a spreadsheet would read as a formula gets a single quote in front.

```text quoted
neodesk audit export [flags]
```

| Flag | What it is |
|---|---|
| `--search SEARCH` | text in the username or name, the action, the details or the address, any case |
| `--type bans\|signins\|failed\|devices\|people\|settings` | only entries of this kind (left out: every kind) |
| `--from FROM` | the first day (2026-11-29, a UTC day) or time (RFC 3339) to include |
| `--to TO` | the last day (2026-11-30, a UTC day) or time (RFC 3339) to include |

Needs audit.view; only reads. Calls `GET /api/settings/audit/export`.

```bash quoted
neodesk audit export --output audit.csv
neodesk audit export --type signins --from 2026-11-01 --output sign-ins.csv
```

## neodesk audit hardening

Show the hardening checks of this server.

```text quoted
neodesk audit hardening [flags]
```

Needs audit.view; only reads. Calls `GET /api/panel/security-audit/hardening`.

## neodesk audit list

Show the audit log, newest first: who did what, when and from where.

The table cuts long details; --json shows them in full. Times are UTC.

```text quoted
neodesk audit list [flags]
```

| Flag | What it is |
|---|---|
| `--limit N` | how many entries, 1 to 500 (default 100) |

Needs audit.view; only reads. Calls `GET /api/settings/audit`.

```bash quoted
neodesk audit list
neodesk audit list --limit 20 --json
```

## neodesk audit overview

Show the security overview: failed sign-ins, lockouts, second factor use.

```text quoted
neodesk audit overview [flags]
```

Needs audit.view; only reads. Calls `GET /api/panel/security-audit/overview`.

## neodesk audit retention

Show how many days the audit log and the server events are kept.

0 days means they are kept until someone deletes them.

```text quoted
neodesk audit retention [flags]
```

Needs audit.view; only reads. Calls `GET /api/settings/audit/retention`.

## neodesk audit retention-set

Set how many days the audit log and the server events are kept.

A whole number from 0 to 3650; 0 keeps them until someone deletes them. The hourly clean-up deletes older entries and keeps the audit log's hash chain checkable.

```text quoted
neodesk audit retention-set --days N [flags]
```

| Flag | What it is |
|---|---|
| `--days N` | days to keep, 0 to keep everything (required) |

Needs server.config; changes something: needs a token with read and write access. Calls `PUT /api/settings/audit/retention`.

```bash quoted
neodesk audit retention-set --days 365
neodesk audit retention-set --days 0
```

## neodesk audit search

Search the whole audit log by text, kind and date range, newest first.

Searches every entry the log keeps, not only the newest. The answer says how many entries match (total) and how many the log holds (all). Times are UTC.

```text quoted
neodesk audit search [flags]
```

| Flag | What it is |
|---|---|
| `--search SEARCH` | text in the username or name, the action, the details or the address, any case |
| `--type bans\|signins\|failed\|devices\|people\|settings` | only entries of this kind (left out: every kind) |
| `--from FROM` | the first day (2026-11-29, a UTC day) or time (RFC 3339) to include |
| `--to TO` | the last day (2026-11-30, a UTC day) or time (RFC 3339) to include |
| `--limit N` | how many entries, 1 to 500 (default 50) |
| `--offset N` | skip this many |

Needs audit.view; only reads. Calls `GET /api/settings/audit/search`.

```bash quoted
neodesk audit search --search anna --from 2026-11-01 --to 2026-11-30
neodesk audit search --type failed --limit 500 --json
```

## neodesk audit verify

Check the audit log's hash chain and name the first entry that doesn't fit.

Every audit entry stores a hash over its content and the hash of the entry before it. The check walks the chain from the oldest entry retention left; it ends with an error naming the first entry that was changed, or that follows a removed one. Each check writes an audit entry.

```text quoted
neodesk audit verify [flags]
```

Needs audit.view and audit.verify; changes something: needs a token with read and write access. Calls `POST /api/settings/audit/verify`.

```bash quoted
neodesk audit verify
neodesk audit verify --json
```
