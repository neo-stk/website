---
title: neodesk ticket-sync
description: 13 Befehle. Zwei-Wege-Synchronisation von Tickets mit externen Ticketsystemen wie Zammad.
order: 63
quoted: true
---

Zwei-Wege-Synchronisation von Tickets mit externen Ticketsystemen wie Zammad.

Die Befehle stehen hier auf Englisch, so wie die Kommandozeile sie mit `neodesk ticket-sync --help` zeigt. Die Flags, die jeder Befehl kennt, stehen in der [Befehlsreferenz](/docs/command-line/reference#flags-for-every-command).

## neodesk ticket-sync connections

List configured ticket sync connections, with secrets masked.

```text quoted
neodesk ticket-sync connections [flags]
```

Needs server.config; only reads. Calls `GET /api/integrations/ticket-sync/connections`.

## neodesk ticket-sync connectors

List supported external ticket sync connectors and their default mappings.

```text quoted
neodesk ticket-sync connectors [flags]
```

Needs server.config; only reads. Calls `GET /api/integrations/ticket-sync/connectors`.

## neodesk ticket-sync create

Create a ticket sync connection. The answer includes the webhook signing secret once.

Give the request body with -f key=value (text), -F key=json (objects, numbers, true or false) or --data JSON. Fields: kind (zammad), name, url, scope_type (empty, organization or device_group), scope_id, settings (group, default_customer, link_field, sync_attachments, import_new, poll_interval_seconds, tls_verify), mapping (status_to_remote, status_from_remote, priority_to_remote, priority_from_remote, assignee_map, match_assignee_by_email, internal_notes), secrets (api_token, optional webhook_secret) and enabled.

```text quoted
neodesk ticket-sync create [flags]
```

Needs server.config; changes something: needs a token with read and write access. Calls `POST /api/integrations/ticket-sync/connections`.

```bash quoted
neodesk ticket-sync create -f kind=zammad -f name=Zammad -f url=https://zammad.example.com -F 'settings={"group":"Users"}' -F 'secrets={"api_token":"..."}'
```

## neodesk ticket-sync delete

Delete a ticket sync connection and its link records. Tickets on both sides stay.

```text quoted
neodesk ticket-sync delete <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection ID (see ticket-sync connections) |

Needs server.config; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `DELETE /api/integrations/ticket-sync/connections/{id}`.

## neodesk ticket-sync deliveries

List outgoing delivery attempts for a ticket sync connection.

```text quoted
neodesk ticket-sync deliveries <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection ID (see ticket-sync connections) |

| Flag | What it is |
|---|---|
| `--limit N` | how many, at most 200 (default 50) |

Needs server.config; only reads. Calls `GET /api/integrations/ticket-sync/connections/{id}/deliveries`.

## neodesk ticket-sync discover

Load groups, states, priorities and agents from the connected ticket system.

```text quoted
neodesk ticket-sync discover <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection ID (see ticket-sync connections) |

Needs server.config; changes something: needs a token with read and write access. Calls `POST /api/integrations/ticket-sync/connections/{id}/discover`.

## neodesk ticket-sync log

List incoming, outgoing and skipped sync log entries for a connection.

```text quoted
neodesk ticket-sync log <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection ID (see ticket-sync connections) |

| Flag | What it is |
|---|---|
| `--limit N` | how many, at most 500 (default 100) |

Needs server.config; only reads. Calls `GET /api/integrations/ticket-sync/connections/{id}/log`.

## neodesk ticket-sync push

Create or push one NeoDesk ticket to a ticket sync connection now.

```text quoted
neodesk ticket-sync push <id> <ticketId> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection ID (see ticket-sync connections) |
| `<ticketId>` | The NeoDesk ticket number |

Needs server.config; changes something: needs a token with read and write access. Calls `POST /api/integrations/ticket-sync/connections/{id}/sync-ticket/{ticketId}`.

## neodesk ticket-sync rotate-secret

Generate a new incoming webhook signing secret for a connection, shown once.

```text quoted
neodesk ticket-sync rotate-secret <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection ID (see ticket-sync connections) |

Needs server.config; changes something: needs a token with read and write access. Calls `POST /api/integrations/ticket-sync/connections/{id}/webhook-secret`.

## neodesk ticket-sync run

Poll a ticket sync connection for external changes right now.

```text quoted
neodesk ticket-sync run <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection ID (see ticket-sync connections) |

Needs server.config; changes something: needs a token with read and write access. Calls `POST /api/integrations/ticket-sync/connections/{id}/run`.

## neodesk ticket-sync show

Show one ticket sync connection, with secrets masked.

```text quoted
neodesk ticket-sync show <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection ID (see ticket-sync connections) |

Needs server.config; only reads. Calls `GET /api/integrations/ticket-sync/connections/{id}`.

## neodesk ticket-sync test

Test a ticket sync connection's credentials and target group.

```text quoted
neodesk ticket-sync test <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection ID (see ticket-sync connections) |

Needs server.config; changes something: needs a token with read and write access. Calls `POST /api/integrations/ticket-sync/connections/{id}/test`.

## neodesk ticket-sync update

Change a ticket sync connection. A secret sent as ******** stays as it is.

Give the request body with -f key=value (text), -F key=json (objects, numbers, true or false) or --data JSON. Changing url origin or turning off tls_verify requires entering api_token again.

```text quoted
neodesk ticket-sync update <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The connection ID (see ticket-sync connections) |

Needs server.config; changes something: needs a token with read and write access. Calls `PATCH /api/integrations/ticket-sync/connections/{id}`.

```text quoted
neodesk ticket-sync update <id> -F enabled=false
```
