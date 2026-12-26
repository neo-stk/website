---
title: neodesk enrollment
description: 11 Befehle. Wer beitreten darf, und Geräte, die auf ihre Genehmigung warten.
order: 25
quoted: true
---

Wer beitreten darf, und Geräte, die auf ihre Genehmigung warten.

Die Befehle stehen hier auf Englisch, so wie die Kommandozeile sie mit `neodesk enrollment --help` zeigt. Die Flags, die jeder Befehl kennt, stehen in der [Befehlsreferenz](/docs/command-line/reference#flags-for-every-command).

## neodesk enrollment approve

Approve a waiting device.

```text quoted
neodesk enrollment approve <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

| Flag | What it is |
|---|---|
| `--name NAME` | its display name |
| `--folder-id N` | put it into this folder |
| `--tags TAGS` | its tags, separated by commas |
| `--service-key SERVICE_KEY` | the fingerprint of the key its background service waits with, to approve that as well |

Needs enrollment.approve; changes something: needs a token with read and write access. Calls `POST /api/enrollment/approve/{id}`.

## neodesk enrollment history

List approved and rejected devices.

```text quoted
neodesk enrollment history [flags]
```

Needs enrollment.approve; only reads. Calls `GET /api/enrollment/history`.

## neodesk enrollment mode

Show the enrollment mode: open, managed or locked.

```text quoted
neodesk enrollment mode [flags]
```

Needs enrollment.manage; only reads. Calls `GET /api/panel/enrollment/mode`.

## neodesk enrollment mode-set

Set the enrollment mode.

```text quoted
neodesk enrollment mode-set --mode open|managed|locked [flags]
```

| Flag | What it is |
|---|---|
| `--mode open\|managed\|locked` | open, managed or locked (required) |

Needs enrollment.manage; changes something: needs a token with read and write access. Calls `PUT /api/panel/enrollment/mode`.

## neodesk enrollment pending

List devices waiting for approval.

```text quoted
neodesk enrollment pending [flags]
```

Needs enrollment.approve; only reads. Calls `GET /api/enrollment/pending`.

## neodesk enrollment reject

Reject a waiting device.

```text quoted
neodesk enrollment reject <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

| Flag | What it is |
|---|---|
| `--ban` | also ban it |

Needs enrollment.approve; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `POST /api/enrollment/reject/{id}`.

## neodesk enrollment service-key-refuse

Refuse the key a Mac's background service waits with.

It stays refused until you approve it after all. Its tasks go on waiting.

```text quoted
neodesk enrollment service-key-refuse <id> --fingerprint FINGERPRINT [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device's ID |

| Flag | What it is |
|---|---|
| `--fingerprint FINGERPRINT` | the fingerprint that was shown (required) |

Needs enrollment.approve; changes something: needs a token with read and write access. Calls `POST /api/onboard/devices/{id}/service-key/refuse`.

## neodesk enrollment service-key-withdraw

Take back the approval of a Mac's background service.

It gets no more tasks with administrator rights. They go on waiting.

```text quoted
neodesk enrollment service-key-withdraw <id> --fingerprint FINGERPRINT [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device's ID |

| Flag | What it is |
|---|---|
| `--fingerprint FINGERPRINT` | the fingerprint that was shown (required) |

Needs enrollment.approve; changes something: needs a token with read and write access. Calls `POST /api/onboard/devices/{id}/service-key/withdraw`.

## neodesk enrollment service-keys

List the keys Macs' background services wait with.

A Mac runs tasks with administrator rights in its background service. They wait until you approve the service's key.

```text quoted
neodesk enrollment service-keys [flags]
```

Needs enrollment.approve; only reads. Calls `GET /api/onboard/service-keys`.

## neodesk enrollment service-keys-approve

Approve the keys of one or more Macs' background services.

A key that has changed since stays unapproved, and the answer says so.

```text quoted
neodesk enrollment service-keys-approve --keys A,B [flags]
```

| Flag | What it is |
|---|---|
| `--keys A,B` | device IDs with the fingerprints that were shown, comma separated, like 123456789=A1:B2:C3:D4:E5:F6:07:18 (required) |

Needs enrollment.approve; changes something: needs a token with read and write access. Calls `POST /api/onboard/service-keys/approve`.

```bash quoted
neodesk enrollment service-keys-approve --keys 123456789=A1:B2:C3:D4:E5:F6:07:18
```

## neodesk enrollment unreject

Let a rejected device ask again.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk enrollment unreject <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The device ID (see devices list) |

Needs enrollment.approve; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `POST /api/enrollment/clear-rejection/{id}`.
