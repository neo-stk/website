---
title: neodesk neopbx
description: 7 Befehle. Die Verbindung zu einer NeoPBX-Telefonanlage: Anrufer nachschlagen, Anrufen per Klick und eingehende Anrufe.
order: 39
quoted: true
---

Die Verbindung zu einer NeoPBX-Telefonanlage: Anrufer nachschlagen, Anrufen per Klick und eingehende Anrufe.

Die Befehle stehen hier auf Englisch, so wie die Kommandozeile sie mit `neodesk neopbx --help` zeigt. Die Flags, die jeder Befehl kennt, stehen in der [Befehlsreferenz](/docs/command-line/reference#flags-for-every-command).

## neodesk neopbx call

Call a number from your extension at NeoPBX: your phones ring first.

An API token needs full access.

```text quoted
neodesk neopbx call --number NUMBER [flags]
```

| Flag | What it is |
|---|---|
| `--number NUMBER` | the number to call, such as +49 30 23125700 (required) |

Needs a signed-in account; changes something: needs a token with read and write access. Calls `POST /api/integrations/neopbx/call`.

```bash quoted
neodesk neopbx call --number '+49 30 23125700'
```

## neodesk neopbx contacts

Find people by phone number or text, with their computers, as NeoPBX's lookup provider does.

Needs user.view too. The computers are those whose user is the account, as far as your account may see them.

```text quoted
neodesk neopbx contacts [flags]
```

| Flag | What it is |
|---|---|
| `--number NUMBER` | a phone number in E.164, such as +493023125700 |
| `--q Q` | 2 to 100 characters of a user name, name or e-mail address |

Needs device.view; only reads. Calls `GET /api/integrations/neopbx/contacts`.

```bash quoted
neodesk neopbx contacts --number +493023125700
neodesk neopbx contacts --q vogel
```

## neodesk neopbx incoming

List the calls that ring at your extension now, with the caller's people and computers.

```text quoted
neodesk neopbx incoming [flags]
```

Needs a signed-in account; only reads. Calls `GET /api/integrations/neopbx/incoming`.

## neodesk neopbx me

Show whether you can call through NeoPBX, and from which extension.

```text quoted
neodesk neopbx me [flags]
```

Needs a signed-in account; only reads. Calls `GET /api/integrations/neopbx/me`.

## neodesk neopbx set

Change the link to a NeoPBX phone system.

Flags left out keep their value. The token is write-only and bound to the address's host: an address on another host removes it. The link can be on only with an address and a token. Extensions by account id go in with --data. --match-email true lets accounts without one find their extension by e-mail address, which trusts everyone who may set addresses here and the identity provider.

```text quoted
neodesk neopbx set [flags]
```

| Flag | What it is |
|---|---|
| `--enabled` | true switches the link on, false off |
| `--address ADDRESS` | the NeoPBX console's address, such as https://pbx.example.com |
| `--pbx-token-stdin` | read the pbx token from standard input (its first line), so it stays out of the command line |
| `--pbx-token PBX_TOKEN` | an API token of NeoPBX with extension.view, account.view, call.view, device.view, queue.view and call.control |
| `--match-email` | true finds the extension of an account without one set by hand by its e-mail address; off by default |

Needs server.config; changes something: needs a token with read and write access; the answer holds secrets or private content. Calls `PUT /api/integrations/neopbx`.

```bash quoted
neodesk neopbx set --address https://pbx.example.com --pbx-token-stdin --enabled true
neodesk neopbx set --data '{"extensions":{"12":"201"}}'
```

## neodesk neopbx show

Show the link to a NeoPBX phone system, with the token only as set or not.

```text quoted
neodesk neopbx show [flags]
```

Needs server.config; only reads. Calls `GET /api/integrations/neopbx`.

## neodesk neopbx test

Ask NeoPBX with the stored address and token.

```text quoted
neodesk neopbx test [flags]
```

Needs server.config; changes something: needs a token with read and write access. Calls `POST /api/integrations/neopbx/test`.
