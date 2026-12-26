---
title: neodesk device-tokens
description: 7 Befehle. Tokens, mit denen ein neues Gerät ohne Genehmigung beitritt.
order: 23
quoted: true
---

Tokens, mit denen ein neues Gerät ohne Genehmigung beitritt.

Die Befehle stehen hier auf Englisch, so wie die Kommandozeile sie mit `neodesk device-tokens --help` zeigt. Die Flags, die jeder Befehl kennt, stehen in der [Befehlsreferenz](/docs/command-line/reference#flags-for-every-command).

## neodesk device-tokens bind

Tie a device token to one device.

```text quoted
neodesk device-tokens bind <id> --device DEVICE [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device token ID (see device-tokens list) |

| Flag | What it is |
|---|---|
| `--device DEVICE` | the device ID (required) |

Needs enrollment.manage; changes something: needs a token with read and write access. Calls `POST /api/panel/tokens/{id}/bind`.

## neodesk device-tokens create

Make a device token (shown once).

Field presets fill device fields that have no value on the computer yet; a field of an organization only on a token of that organization.

```text quoted
neodesk device-tokens create --name NAME [flags]
```

| Flag | What it is |
|---|---|
| `--name NAME` | what it is for (required) |
| `--kind device\|rollout` | device: works only for the first device that joins with it (the default); rollout: for many computers, needs --max-uses and --expires-in |
| `--max-uses N` | how often the one device may join with it, for example again after a reinstall (0: no limit); with --kind rollout how many computers may join |
| `--expires-in N` | seconds it lasts (0: no end); a rollout token needs one |
| `--note NOTE` | a note |
| `--field-presets JSON` | device field values every computer that joins with it gets, by key: {"customer":"Acme","tier":"Gold"}; null takes a preset away (needs device.fields_edit) |

Needs enrollment.manage; changes something: needs a token with read and write access; the answer holds secrets or private content. Calls `POST /api/panel/tokens`.

```bash quoted
neodesk device-tokens create --name "Lab rollout" --kind rollout --max-uses 50 --expires-in 604800
```

## neodesk device-tokens create-many

Make several device tokens at once.

```text quoted
neodesk device-tokens create-many --count N [flags]
```

| Flag | What it is |
|---|---|
| `--count N` | how many (required) |
| `--name-prefix NAME_PREFIX` | their names start with this |
| `--max-uses N` | how often the one device of each token may join |
| `--expires-in N` | seconds each lasts |

Needs enrollment.manage; changes something: needs a token with read and write access; the answer holds secrets or private content. Calls `POST /api/panel/tokens/generate-bulk`.

## neodesk device-tokens field-presets

Show the device field values a device token presets.

Only presets of fields you see are shown.

```text quoted
neodesk device-tokens field-presets <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device token ID (see device-tokens list) |

Needs enrollment.manage; only reads. Calls `GET /api/panel/tokens/{id}/field-presets`.

## neodesk device-tokens list

List device tokens.

```text quoted
neodesk device-tokens list [flags]
```

| Flag | What it is |
|---|---|
| `--include-revoked` | list revoked tokens too |

Needs enrollment.manage; only reads. Calls `GET /api/panel/tokens`.

## neodesk device-tokens revoke

Revoke a device token.

```text quoted
neodesk device-tokens revoke <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device token ID (see device-tokens list) |

Needs enrollment.manage; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `DELETE /api/panel/tokens/{id}`.

## neodesk device-tokens update

Change a device token.

Field presets fill device fields that have no value on the computer yet; a field of an organization only on a token of that organization.

```text quoted
neodesk device-tokens update <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device token ID (see device-tokens list) |

| Flag | What it is |
|---|---|
| `--name NAME` | new name |
| `--max-uses N` | how often its device may join; for a rollout token how many computers |
| `--note NOTE` | note |
| `--field-presets JSON` | device field values every computer that joins with it gets, by key: {"customer":"Acme","tier":"Gold"}; null takes a preset away (needs device.fields_edit) |

Needs enrollment.manage; changes something: needs a token with read and write access. Calls `PUT /api/panel/tokens/{id}`.
