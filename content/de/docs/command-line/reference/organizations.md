---
title: neodesk organizations
description: 27 Befehle. Organisationen mit ihren Benutzern, Geräten und Einstellungen.
order: 41
quoted: true
---

Organisationen mit ihren Benutzern, Geräten und Einstellungen.

Die Befehle stehen hier auf Englisch, so wie die Kommandozeile sie mit `neodesk organizations --help` zeigt. Die Flags, die jeder Befehl kennt, stehen in der [Befehlsreferenz](/docs/command-line/reference#flags-for-every-command).

## neodesk organizations address-book

Show an organization's address book.

```text quoted
neodesk organizations address-book <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |

Needs user.view; only reads. Calls `GET /api/panel/org/{id}/address-book`.

## neodesk organizations address-book-set

Replace an organization's address book.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk organizations address-book-set <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |

Needs org.edit; changes something: needs a token with read and write access. Calls `PUT /api/panel/org/{id}/address-book`.

## neodesk organizations available-users

List accounts that can join an organization.

```text quoted
neodesk organizations available-users <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |

Needs org.manage_users; only reads. Calls `GET /api/panel/org/{id}/available-users`.

## neodesk organizations create

Make an organization.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk organizations create [flags]
```

Needs org.create; changes something: needs a token with read and write access. Calls `POST /api/panel/org`.

## neodesk organizations credential-delete

Delete the saved sign-in of a device in an organization.

```text quoted
neodesk organizations credential-delete <id> <peer_id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |
| `<peer_id>` | The peer id |

Needs org.edit; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `DELETE /api/panel/org/{id}/peer-credentials/{peer_id}`.

## neodesk organizations credential-set

Save the sign-in of a device in an organization.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk organizations credential-set <id> <peer_id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |
| `<peer_id>` | The peer id |

Needs org.edit; changes something: needs a token with read and write access. Calls `PUT /api/panel/org/{id}/peer-credentials/{peer_id}`.

## neodesk organizations credentials

List the saved device sign-ins of an organization.

```text quoted
neodesk organizations credentials <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |

Needs org.manage_devices; only reads; the answer holds secrets or private content. Calls `GET /api/panel/org/{id}/peer-credentials`.

## neodesk organizations delete

Delete an organization. Its devices and device groups stay.

```text quoted
neodesk organizations delete <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |

Needs org.delete; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `DELETE /api/panel/org/{id}`.

## neodesk organizations device-add

Add a device to an organization.

```text quoted
neodesk organizations device-add <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |

| Flag | What it is |
|---|---|
| `--device-id DEVICE_ID` | ID of the device to add; the server must know it |

Needs org.manage_devices; changes something: needs a token with read and write access. Calls `POST /api/panel/org/{id}/devices`.

## neodesk organizations device-groups

List an organization's device groups.

```text quoted
neodesk organizations device-groups <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |

Needs user.view; only reads. Calls `GET /api/panel/org/{id}/device-groups`.

## neodesk organizations device-remove

Take a device out of an organization.

```text quoted
neodesk organizations device-remove <id> <did> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |
| `<did>` | The did |

Needs org.manage_devices; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `DELETE /api/panel/org/{id}/devices/{did}`.

## neodesk organizations devices

List an organization's devices.

```text quoted
neodesk organizations devices <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |

Needs user.view; only reads. Calls `GET /api/panel/org/{id}/devices`.

## neodesk organizations get

Show one organization.

```text quoted
neodesk organizations get <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |

Needs user.view; only reads. Calls `GET /api/panel/org/{id}`.

## neodesk organizations invitation-delete

Withdraw an invitation to an organization.

```text quoted
neodesk organizations invitation-delete <id> <inv_id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |
| `<inv_id>` | The inv id |

Needs org.manage_users; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `DELETE /api/panel/org/{id}/invitations/{inv_id}`.

## neodesk organizations invitations

List an organization's open invitations.

```text quoted
neodesk organizations invitations <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |

Needs org.manage_users; only reads. Calls `GET /api/panel/org/{id}/invitations`.

## neodesk organizations invite

Invite someone to an organization (the code is shown once).

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk organizations invite <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |

Needs org.manage_users; changes something: needs a token with read and write access. Calls `POST /api/panel/org/{id}/invite`.

## neodesk organizations list

List organizations.

```text quoted
neodesk organizations list [flags]
```

Needs user.view; only reads. Calls `GET /api/panel/org`.

## neodesk organizations member-add

Add a console account to an organization.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk organizations member-add <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |

Needs org.manage_users; changes something: needs a token with read and write access. Calls `POST /api/panel/org/{id}/members`.

## neodesk organizations member-remove

Take a console account out of an organization.

```text quoted
neodesk organizations member-remove <id> <user_id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |
| `<user_id>` | The user id |

Needs org.manage_users; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `DELETE /api/panel/org/{id}/members/{user_id}`.

## neodesk organizations member-role

Make a member of an organization its admin, or a plain member again.

Only for members that are console accounts. An organization's admin defines its device fields and reads its invitations through the server API.

```text quoted
neodesk organizations member-role <id> <user_id> --role admin|user [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |
| `<user_id>` | The user id |

| Flag | What it is |
|---|---|
| `--role admin\|user` | admin, or user for a plain member (required) |

Needs org.manage_users; changes something: needs a token with read and write access. Calls `PUT /api/panel/org/{id}/members/{user_id}/role`.

```bash quoted
neodesk organizations member-role 7b0c2f4e-1d7a-4c55-9a51-0c4f5a1a2b3c 5 --role admin
```

## neodesk organizations settings

Show an organization's settings.

```text quoted
neodesk organizations settings <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |

Needs user.view; only reads. Calls `GET /api/panel/org/{id}/settings`.

## neodesk organizations settings-set

Change an organization's settings.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk organizations settings-set <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |

Needs org.edit; changes something: needs a token with read and write access. Calls `PUT /api/panel/org/{id}/settings`.

## neodesk organizations update

Change an organization.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk organizations update <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |

Needs org.edit; changes something: needs a token with read and write access. Calls `PUT /api/panel/org/{id}`.

## neodesk organizations user-create

Make a user of an organization (NeoDesk Desktop sign-in).

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk organizations user-create <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |

Needs org.manage_users; changes something: needs a token with read and write access. Calls `POST /api/panel/org/{id}/users`.

## neodesk organizations user-delete

Delete a user of an organization.

```text quoted
neodesk organizations user-delete <id> <uid> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |
| `<uid>` | The uid |

Needs org.manage_users; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `DELETE /api/panel/org/{id}/users/{uid}`.

## neodesk organizations user-set

Change a user of an organization.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk organizations user-set <id> <uid> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |
| `<uid>` | The uid |

Needs org.manage_users; changes something: needs a token with read and write access. Calls `PUT /api/panel/org/{id}/users/{uid}`.

## neodesk organizations users

List an organization's users.

```text quoted
neodesk organizations users <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |

Needs org.manage_users and user.view; only reads. Calls `GET /api/panel/org/{id}/users`.
