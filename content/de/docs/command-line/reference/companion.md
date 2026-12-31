---
title: neodesk companion
description: 16 Befehle. NeoDesk Companion: Releases, Vorlagen, Installationsdateien und die stille Installation.
order: 15
quoted: true
---

NeoDesk Companion: Releases, Vorlagen, Installationsdateien und die stille Installation.

Die Befehle stehen hier auf Englisch, so wie die Kommandozeile sie mit `neodesk companion --help` zeigt. Die Flags, die jeder Befehl kennt, stehen in der [Befehlsreferenz](/docs/command-line/reference#flags-for-every-command).

## neodesk companion auto-import

Show whether new NeoDesk Companion releases are imported automatically, and which versions Companions run.

```text quoted
neodesk companion auto-import [flags]
```

Needs enrollment.manage; only reads. Calls `GET /api/companion-releases/auto-import`.

## neodesk companion auto-import-set

Pause or resume the automatic import of NeoDesk Companion releases, or choose how many stay (keep_releases, 0 for all).

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk companion auto-import-set [flags]
```

Needs enrollment.manage; changes something: needs a token with read and write access. Calls `PUT /api/companion-releases/auto-import`.

## neodesk companion available

List the NeoDesk Companion releases the import source offers, newest first.

The releases the configured source offers (GitHub, an import folder, or an HTTPS mirror), each marked whether it is imported already.

```text quoted
neodesk companion available [flags]
```

Needs enrollment.manage; only reads. Calls `GET /api/companion-releases/available`.

## neodesk companion import-source

Show where NeoDesk Companion releases are imported from.

Requires an administrator. The raw mirror URL is never shown, only whether one is set and its host.

```text quoted
neodesk companion import-source [flags]
```

Needs enrollment.manage; only reads. Calls `GET /api/companion-releases/source`.

## neodesk companion import-source-set

Set where NeoDesk Companion releases are imported from: github, an import folder, or an https mirror.

Requires an administrator. Give the request body with -f key=value (text) or --data JSON. source is github, folder, or https; url is the https mirror base. A folder import reads from NEODESK_COMPANION_RELEASE_DIR, or the data folder's companion-import, so there is nothing more to set here. A mirror URL must be https and pass the outgoing-address guard.

```text quoted
neodesk companion import-source-set [flags]
```

Needs enrollment.manage; changes something: needs a token with read and write access. Calls `PUT /api/companion-releases/source`.

## neodesk companion installers

List the NeoDesk Companion installer files this server serves.

```text quoted
neodesk companion installers [flags]
```

Needs a signed-in account; only reads. Calls `GET /api/portal/installers`.

## neodesk companion release-signing

Show whether NeoDesk Companion releases are signed and checked.

```text quoted
neodesk companion release-signing [flags]
```

Needs enrollment.manage; only reads. Calls `GET /api/companion-releases/signing-status`.

## neodesk companion releases

List the NeoDesk Companion releases this server keeps.

```text quoted
neodesk companion releases [flags]
```

Needs enrollment.manage; only reads. Calls `GET /api/companion-releases`.

## neodesk companion releases-sync

Import a NeoDesk Companion release from the configured source; the command line waits until it is imported (at most 30 minutes; it goes on in the server).

Imports from the configured source (GitHub, an import folder, or an https mirror). With no body it takes the newest release; an optional tag in the body (-f tag=companion-v... or --data '{"tag":"companion-v..."}') imports that release instead, which may be older than the cache. The server checks the tag at once: a release it has already is refused right away, and so is an import while another one runs. Then it downloads and checks the release's files after its answer, which takes minutes on a slow line; the command waits for the end in companion auto-import and exits with a failure when the import failed. Through MCP the tool answers at once with running: true; companion auto-import shows importing while it runs and last_result, last_import and last_error after.

```text quoted
neodesk companion releases-sync [flags]
```

Needs enrollment.manage; changes something: needs a token with read and write access. Calls `POST /api/companion-releases/sync`.

## neodesk companion rollout

Show Companion update groups, signed release pins, and device results.

```text quoted
neodesk companion rollout [flags]
```

Needs enrollment.manage; only reads. Calls `GET /api/companion-releases/rollout`.

## neodesk companion rollout-set

Assign a Companion, pin a signed release, promote Pilot, authorize a rollback, or require approval before updates.

Requires an administrator. Supply the action and its parameters as a JSON body. The approval action takes on (true or false): turning it on makes ungrouped Companions follow the Production pin and pins Production to the newest imported release when it has none yet.

```text quoted
neodesk companion rollout-set [flags]
```

Needs enrollment.manage; changes something: needs a token with read and write access. Calls `PUT /api/companion-releases/rollout`.

## neodesk companion silent-installer

Download the NeoDesk Companion MSI with an install.cmd for this server as a zip (use --output).

```text quoted
neodesk companion silent-installer (--enrollment-token-stdin | --enrollment-token ENROLLMENT_TOKEN) [flags]
```

| Flag | What it is |
|---|---|
| `--enrollment-token-stdin` | read the enrollment token from standard input (its first line), so it stays out of the command line |
| `--enrollment-token ENROLLMENT_TOKEN` | the enrollment token the computer joins with (this or --enrollment-token-stdin is required) |
| `--group N` | the folder id the computer goes into; the token's own folder wins |
| `--arch ARCH` | x86_64 (the default) or aarch64 |

Needs enrollment.manage; changes something: needs a token with read and write access; the answer holds secrets or private content. Calls `POST /api/panel/companion/installer`.

```bash quoted
neodesk companion silent-installer --enrollment-token-stdin --group 12 --output neodesk-companion.zip
```

## neodesk companion silent-setup

Show the values of a silent install of NeoDesk Companion and the MSI it uses.

```text quoted
neodesk companion silent-setup [flags]
```

Needs enrollment.manage; only reads. Calls `GET /api/panel/companion/setup`.

## neodesk companion template-create

Make a Companion template: settings new Companions start with.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk companion template-create [flags]
```

Needs enrollment.manage; changes something: needs a token with read and write access. Calls `POST /api/companion-templates`.

## neodesk companion template-delete

Delete a Companion template; its enrollment token stops working.

```text quoted
neodesk companion template-delete <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The ID |

Needs enrollment.manage; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `DELETE /api/companion-templates/{id}`.

## neodesk companion templates

List Companion templates.

```text quoted
neodesk companion templates [flags]
```

Needs enrollment.manage; only reads. Calls `GET /api/companion-templates`.
