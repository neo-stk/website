---
title: neodesk settings
description: 57 Befehle. Einstellungen des Servers: Mail, Anmeldung, Adressen, Registrierung, Sitzungen.
order: 56
quoted: true
---

Einstellungen des Servers: Mail, Anmeldung, Adressen, Registrierung, Sitzungen.

Die Befehle stehen hier auf Englisch, so wie die Kommandozeile sie mit `neodesk settings --help` zeigt. Die Flags, die jeder Befehl kennt, stehen in der [Befehlsreferenz](/docs/command-line/reference#flags-for-every-command).

## neodesk settings addresses

Show the public addresses clients are given.

```text quoted
neodesk settings addresses [flags]
```

Needs server.config; only reads. Calls `GET /api/settings/public-endpoints`.

## neodesk settings addresses-set

Set the public addresses clients are given.

```text quoted
neodesk settings addresses-set [flags]
```

| Flag | What it is |
|---|---|
| `--id-server ID_SERVER` | the ID server, like desk.example.com |
| `--relay RELAY` | the relay server |
| `--api-url API_URL` | the API address |

Needs server.config; changes something: needs a token with read and write access. Calls `PUT /api/settings/public-endpoints`.

## neodesk settings availability-history

Show whether online history is kept and for how long.

```text quoted
neodesk settings availability-history [flags]
```

Needs server.config; only reads. Calls `GET /api/settings/availability-history`.

## neodesk settings availability-history-set

Set whether online history is kept and for how long.

Every call sets both values: without --enabled the history is switched off, and without --days it is kept 30 days.

```text quoted
neodesk settings availability-history-set [flags]
```

| Flag | What it is |
|---|---|
| `--enabled` | keep it (leave out to switch it off) |
| `--days N` | how many days, 1 to 3650 (default 30) |

Needs server.config; changes something: needs a token with read and write access. Calls `POST /api/settings/availability-history`.

```bash quoted
neodesk settings availability-history-set --enabled --days 90
```

## neodesk settings capabilities

Show what this install lets the console change.

```text quoted
neodesk settings capabilities [flags]
```

Needs server.config; only reads. Calls `GET /api/settings/management/capabilities`.

## neodesk settings client-sessions

Show how long client sign-ins last.

```text quoted
neodesk settings client-sessions [flags]
```

Needs server.config; only reads. Calls `GET /api/settings/client-sessions`.

## neodesk settings client-sessions-set

Set how long client sign-ins last.

```text quoted
neodesk settings client-sessions-set [flags]
```

| Flag | What it is |
|---|---|
| `--expiry-days N` | days a sign-in lasts |
| `--sliding` | each use extends it |
| `--max-days N` | longest in any case |

Needs server.config; changes something: needs a token with read and write access. Calls `PUT /api/settings/client-sessions`.

## neodesk settings connection-mode

Show how clients connect: peer to peer or through the relay.

```text quoted
neodesk settings connection-mode [flags]
```

Needs server.config; only reads. Calls `GET /api/settings/connection-mode`.

## neodesk settings connection-mode-restart

Restart to apply a new connection mode.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk settings connection-mode-restart [flags]
```

Needs server.config; changes something: needs a token with read and write access. Calls `POST /api/settings/connection-mode/restart`.

## neodesk settings connection-mode-set

Set how clients connect (may need a restart).

A setting you leave out stays as it is.

```text quoted
neodesk settings connection-mode-set [flags]
```

| Flag | What it is |
|---|---|
| `--mode p2p_first\|relay_only` | p2p_first tries a direct connection first, relay_only always uses the relay |
| `--p2p-fallback-ms N` | milliseconds until a client takes the relay, 0 to 30000 |
| `--same-nat-relay` | use the relay when both computers have the same public address |
| `--allow-shared-nat-initiator` | let devices that share a public address start sessions without signing in |
| `--logged-in-only-initiator` | only apps signed in to an account can start sessions |
| `--operator-only-outbound` | only accounts that may connect to devices can start sessions |

Needs server.config; changes something: needs a token with read and write access. Calls `PUT /api/settings/connection-mode`.

## neodesk settings console-allow-from

Show the networks that may sign in to the console.

allow_from is the list in force, empty for every network; source says what decides it: setting (Settings, Sign-in), env (CONSOLE_ALLOW_FROM in the server's environment, env_value) or none. saved is the list saved in the settings, your_address the address the server sees you at.

```text quoted
neodesk settings console-allow-from [flags]
```

Needs server.config; only reads. Calls `GET /api/settings/console-allow-from`.

## neodesk settings console-allow-from-set

Set the networks that may sign in to the console.

IPv4 and IPv6 addresses and CIDR ranges, separated by commas; an empty list lets every network sign in again. It applies at once: console sessions from outside the list end. A list without your own address is refused, and so is a save while CONSOLE_ALLOW_FROM sets the list. API tokens are not affected. Needs a full token. Locked out: run neodesk local console-allow-from clear on the server.

```text quoted
neodesk settings console-allow-from-set --allow-from ALLOW_FROM [flags]
```

| Flag | What it is |
|---|---|
| `--allow-from ALLOW_FROM` | addresses and ranges, comma-separated; empty for every network (required) |

Needs server.config; changes something: needs a token with read and write access. Calls `PUT /api/settings/console-allow-from`.

```bash quoted
neodesk settings console-allow-from-set --allow-from 192.0.2.0/24,2001:db8::/32
```

## neodesk settings console-sessions

Show whether an account may be signed in on several browsers at once.

single_session is the switch One session per account; source says what decides the limit: the switch, the default, or SESSION_MAX_PER_USER (env_value) in the server's environment.

```text quoted
neodesk settings console-sessions [flags]
```

Needs server.config; only reads. Calls `GET /api/settings/console-sessions`.

## neodesk settings console-sessions-set

Turn One session per account on or off.

On: a new sign-in signs out the account's other browser. Off (the default): up to 10 at once. It applies from the next sign-in. SESSION_MAX_PER_USER, when set in the server's environment, decides instead.

```text quoted
neodesk settings console-sessions-set --single-session  [flags]
```

| Flag | What it is |
|---|---|
| `--single-session` | one session per account (required) |

Needs server.config; changes something: needs a token with read and write access. Calls `PUT /api/settings/console-sessions`.

## neodesk settings device-scope

Show whether new accounts see every device or only those given to them.

```text quoted
neodesk settings device-scope [flags]
```

Needs server.config; only reads. Calls `GET /api/settings/device-scope`.

## neodesk settings device-scope-set

Set whether new accounts see every device.

```text quoted
neodesk settings device-scope-set [flags]
```

| Flag | What it is |
|---|---|
| `--mode open\|restricted` | open (every device) or restricted (only given ones) |
| `--tickets-without-device all\|own` | who reads tickets that name no device: all, or of the accounts limited to some devices only the assignee and who opened it (own) |

Needs server.config; changes something: needs a token with read and write access. Calls `POST /api/settings/device-scope`.

## neodesk settings enrollment

Show how new devices join: open, managed or locked.

```text quoted
neodesk settings enrollment [flags]
```

Needs server.config; only reads. Calls `GET /api/settings/enrollment`.

## neodesk settings enrollment-set

Set how new devices join.

```text quoted
neodesk settings enrollment-set [flags]
```

| Flag | What it is |
|---|---|
| `--mode open\|managed\|locked` | open, managed or locked |
| `--require-approval` | true sets managed, false open; --mode locked stays locked |
| `--rich-approve` | full approval form with name, folder, groups and tags |
| `--tag-picker` | pick tags from the list when a device is approved |

Needs server.config and enrollment.manage; changes something: needs a token with read and write access. Calls `PUT /api/settings/enrollment`.

## neodesk settings file

Show an advanced settings file.

```text quoted
neodesk settings file <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The file (see settings files) |

Needs server.config; only reads; the answer holds secrets or private content. Calls `GET /api/settings/advanced/files/{id}`.

## neodesk settings file-set

Replace an advanced settings file (may need a restart).

```text quoted
neodesk settings file-set <id> --content CONTENT [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The file |

| Flag | What it is |
|---|---|
| `--content CONTENT` | the new content (required) |

Needs server.config; changes something: needs a token with read and write access; runs something on a device or the server. Calls `PUT /api/settings/advanced/files/{id}`.

## neodesk settings files

List the advanced settings files.

```text quoted
neodesk settings files [flags]
```

Needs server.config; only reads. Calls `GET /api/settings/advanced/files`.

## neodesk settings impersonation

Show whether people get a mail when an admin views NeoDesk as them.

notice_mail is the switch in Settings, Sign-in. It is on unless it was turned off.

```text quoted
neodesk settings impersonation [flags]
```

Needs server.config; only reads. Calls `GET /api/settings/impersonation`.

## neodesk settings impersonation-set

Turn the mail about Sign in as on or off.

On (the default): a person gets a mail with who viewed NeoDesk as them, when and why. Their recent sign-ins show it either way.

```text quoted
neodesk settings impersonation-set --notice-mail  [flags]
```

| Flag | What it is |
|---|---|
| `--notice-mail` | mail the person viewed (required) |

Needs server.config; changes something: needs a token with read and write access. Calls `PUT /api/settings/impersonation`.

## neodesk settings inactive-accounts

Show the rule that disables accounts that don't sign in.

days is 0 while the rule is off.

```text quoted
neodesk settings inactive-accounts [flags]
```

Needs server.config; only reads. Calls `GET /api/settings/inactive-accounts`.

## neodesk settings inactive-accounts-set

Disable accounts that haven't signed in for a number of days, or turn that off with 0.

The person gets an email a week before the account is disabled. Accounts with the exception (users update --inactive-exempt true), open invites, pro accounts and the last Super admin are left alone.

```text quoted
neodesk settings inactive-accounts-set --days N [flags]
```

| Flag | What it is |
|---|---|
| `--days N` | days without a sign-in, 14 to 3650; 0 turns the rule off (required) |

Needs server.config; changes something: needs a token with read and write access. Calls `PUT /api/settings/inactive-accounts`.

```bash quoted
neodesk settings inactive-accounts-set --days 90
neodesk settings inactive-accounts-set --days 0
```

## neodesk settings key-exchange

Show the oldest key exchange version the server accepts.

old_devices lists the devices that last ran or reported an older version than newest_version, so you see who a higher minimum would shut out. unseen_devices_count counts the devices the server has not seen run or report one yet.

```text quoted
neodesk settings key-exchange [flags]
```

Needs server.config; only reads. Calls `GET /api/settings/key-exchange`.

## neodesk settings key-exchange-set

Set the oldest key exchange version the server accepts.

```text quoted
neodesk settings key-exchange-set --min-version N [flags]
```

| Flag | What it is |
|---|---|
| `--min-version N` | 0 accepts every app; 1 refuses apps that know only the original scheme; 2 also refuses RustDesk apps and NeoDesk apps without the quantum-safe exchange, once released apps have it (at most newest_version) (required) |

Needs server.config; changes something: needs a token with read and write access. Calls `PUT /api/settings/key-exchange`.

```bash quoted
neodesk settings key-exchange-set --min-version 1
```

## neodesk settings ldap

Show the LDAP sign-in settings.

```text quoted
neodesk settings ldap [flags]
```

Needs server.config; only reads. Calls `GET /api/settings/ldap`.

## neodesk settings ldap-set

Set the LDAP sign-in settings (give them as --data JSON).

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing. Only a super admin may save these settings.

```text quoted
neodesk settings ldap-set [flags]
```

Needs server.config; changes something: needs a token with read and write access. Calls `PUT /api/settings/ldap`.

```bash quoted
neodesk settings ldap-set --data @ldap.json
```

## neodesk settings ldap-test

Test the LDAP settings.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk settings ldap-test [flags]
```

Needs server.config; changes something: needs a token with read and write access. Calls `POST /api/settings/ldap/test`.

## neodesk settings mail-identity

Show the sender name and the footer details of the console's mails.

```text quoted
neodesk settings mail-identity [flags]
```

Needs server.config; only reads. Calls `GET /api/settings/email/identity`.

## neodesk settings mail-identity-set

Set the sender name and who runs this server, for the mails' footer.

```text quoted
neodesk settings mail-identity-set [flags]
```

| Flag | What it is |
|---|---|
| `--from-name FROM_NAME` | the sender's display name |
| `--organisation ORGANISATION` | who runs this server |
| `--support-email SUPPORT_EMAIL` | where people get help; replies go there |
| `--support-url SUPPORT_URL` | a page where people get help |

Needs server.config; changes something: needs a token with read and write access. Calls `PUT /api/settings/email/identity`.

```bash quoted
neodesk settings mail-identity-set --organisation "Acme IT" --support-email it@example.com
```

## neodesk settings mail-resubscribe

Send a kind of notification mail to an address again.

```text quoted
neodesk settings mail-resubscribe --kind KIND --address ADDRESS [flags]
```

| Flag | What it is |
|---|---|
| `--kind KIND` | chat, alert or help (required) |
| `--address ADDRESS` | the address (required) |

Needs server.config; changes something: needs a token with read and write access. Calls `POST /api/settings/email/unsubscribed/resubscribe`.

## neodesk settings mail-send-me

Send one of the console's mails to your own address, with made-up facts.

```text quoted
neodesk settings mail-send-me <kind> [flags]
```

| Argument | What it is |
|---|---|
| `<kind>` | The mail (see settings mails) |

| Flag | What it is |
|---|---|
| `--lang LANG` | its language, like de |

Needs server.config; changes something: needs a token with read and write access. Calls `POST /api/settings/email/previews/{kind}/send`.

## neodesk settings mail-unsubscribed

List the addresses that turned a notification mail off.

```text quoted
neodesk settings mail-unsubscribed [flags]
```

Needs server.config; only reads. Calls `GET /api/settings/email/unsubscribed`.

## neodesk settings mails

List the mails the console sends, for previews.

```text quoted
neodesk settings mails [flags]
```

Needs server.config; only reads. Calls `GET /api/settings/email/previews`.

## neodesk settings metrics

Show the Prometheus metrics settings the server started with and where /metrics answers.

```text quoted
neodesk settings metrics [flags]
```

Needs server.config; only reads. Calls `GET /api/settings/metrics`.

## neodesk settings oidc

Show the single sign-on (OIDC) settings.

```text quoted
neodesk settings oidc [flags]
```

Needs server.config; only reads. Calls `GET /api/settings/oidc`.

## neodesk settings oidc-set

Set the single sign-on (OIDC) settings (give them as --data JSON).

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing. Only a super admin may save these settings.

```text quoted
neodesk settings oidc-set [flags]
```

Needs server.config; changes something: needs a token with read and write access. Calls `PUT /api/settings/oidc`.

## neodesk settings oidc-test

Test the single sign-on provider's address.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk settings oidc-test [flags]
```

Needs server.config; changes something: needs a token with read and write access. Calls `POST /api/settings/oidc/test`.

## neodesk settings passkeys

Show whether passkeys sign in without a password, and which roles must use one.

signin is Sign in with a passkey alone (on by default); required_roles lists the roles whose accounts must sign in with a passkey or security key.

```text quoted
neodesk settings passkeys [flags]
```

Needs server.config; only reads. Calls `GET /api/settings/passkeys`.

## neodesk settings passkeys-set

Turn sign-in with a passkey alone on or off, or set the roles that must use a passkey.

Off: passkeys stay a second factor after the password. A role in the list must sign in with a passkey or security key; its accounts without one add one at their next sign-in, and the authenticator app's code no longer counts for them once they have one. Needs a full token.

```text quoted
neodesk settings passkeys-set [flags]
```

| Flag | What it is |
|---|---|
| `--signin` | a passkey may sign in without the password |
| `--required-roles A,B` | roles that must use a passkey, comma separated: super_admin, server_admin, global_admin, operator, viewer, guest_issuer (empty: none) |

Needs server.config; changes something: needs a token with read and write access. Calls `PUT /api/settings/passkeys`.

```bash quoted
neodesk settings passkeys-set --required-roles super_admin,server_admin
```

## neodesk settings password-signin

Show whether password sign-in is on, and whether you may turn it off.

why says what is missing when may_turn_off is false: role (only a super admin), no_sso (SAML or OIDC is off) or no_test (no single sign-on worked in your session in the last 30 minutes).

```text quoted
neodesk settings password-signin [flags]
```

Needs server.config; only reads. Calls `GET /api/settings/password-signin`.

## neodesk settings password-signin-set

Turn password sign-in back on, or off for everyone.

Turning it off needs a super admin with SAML or OIDC on and a single sign-on that worked in their own session, so with an API token it is refused. If the identity provider is down while it is off, run neodesk-server password-sign-in on on the server. Needs a full token.

```text quoted
neodesk settings password-signin-set [flags]
```

| Flag | What it is |
|---|---|
| `--off` | true turns password sign-in off for everyone, false turns it back on |

Needs server.config; changes something: needs a token with read and write access. Calls `PUT /api/settings/password-signin`.

```bash quoted
neodesk settings password-signin-set --off false
```

## neodesk settings saml

Show the SAML single sign-on settings, the identity provider and the console's addresses for it.

console holds the entity ID, the ACS address and the metadata address to give the identity provider; idp is what the imported metadata names, with its signing certificates; https says whether the console's address is HTTPS, which SAML needs.

```text quoted
neodesk settings saml [flags]
```

Needs server.config; only reads. Calls `GET /api/settings/saml`.

## neodesk settings saml-set

Set the SAML single sign-on settings and import the identity provider's metadata.

--metadata-url fetches the metadata now; for a metadata file, give --data '{"metadata_xml": "..."}' or --data @body.json. Assertions must be signed by the identity provider. Groups map to roles as for OIDC: Group=role|Group=role. Needs a full token. Only a super admin may save these settings.

```text quoted
neodesk settings saml-set [flags]
```

| Flag | What it is |
|---|---|
| `--enabled` | sign in with SAML (needs metadata) |
| `--display-name DISPLAY_NAME` | the name on the sign-in button |
| `--metadata-url METADATA_URL` | the identity provider's metadata address, fetched now |
| `--attr-username ATTR_USERNAME` | attribute with the username (empty: the NameID) |
| `--attr-email ATTR_EMAIL` | attribute with the email address |
| `--attr-name ATTR_NAME` | attribute with the name |
| `--attr-groups ATTR_GROUPS` | attribute with the groups |
| `--default-role DEFAULT_ROLE` | role without a matching group: super_admin, server_admin, global_admin, operator, viewer, guest_issuer |
| `--group-role-map GROUP_ROLE_MAP` | groups to roles, as Group=role\|Group=role |
| `--allow-signup` | make an account at a person's first sign-in |

Needs server.config; changes something: needs a token with read and write access. Calls `PUT /api/settings/saml`.

```bash quoted
neodesk settings saml-set --metadata-url https://idp.example.com/metadata --enabled true --display-name Example
```

## neodesk settings saml-test

Show your last SAML test sign-in: whether it passed, and the attributes the identity provider sent.

The test itself runs in the browser: Test sign-in in Settings, Single sign-on, SAML.

```text quoted
neodesk settings saml-test [flags]
```

Needs server.config; only reads. Calls `GET /api/settings/saml/test`.

## neodesk settings security-notices

Show which security notices people get by mail.

```text quoted
neodesk settings security-notices [flags]
```

Needs server.config; only reads. Calls `GET /api/settings/security-notices`.

## neodesk settings security-notices-set

Turn security notices by mail on or off.

```text quoted
neodesk settings security-notices-set [flags]
```

| Flag | What it is |
|---|---|
| `--new-signin` | a sign-in from a new browser |
| `--password-changed` | a new password |
| `--two-factor-changed` | two-factor sign-in and recovery codes |
| `--email-changed` | a new email address (to the old one) |

Needs server.config; changes something: needs a token with read and write access. Calls `PUT /api/settings/security-notices`.

## neodesk settings server-config

Show the server settings the console may change.

```text quoted
neodesk settings server-config [flags]
```

Needs server.config; only reads. Calls `GET /api/settings/management/config`.

## neodesk settings server-config-set

Change server settings from the allowed list (some need a restart).

Only a super admin may save these settings.

```text quoted
neodesk settings server-config-set --changes JSON [flags]
```

| Flag | What it is |
|---|---|
| `--changes JSON` | setting to value, like {"LOG_LEVEL":"debug"} (required) |
| `--dry-run` | only check, change nothing |

Needs server.config; changes something: needs a token with read and write access. Calls `PUT /api/settings/management/config`.

## neodesk settings server-key-check

Show whether devices need the server's key to connect.

While enforced is false, devices_without_key counts the devices that connected without the key since counting_since.

```text quoted
neodesk settings server-key-check [flags]
```

Needs server.config; only reads. Calls `GET /api/settings/server-key-check`.

## neodesk settings server-key-check-set

Require the server's key from connecting devices, or stop requiring it.

```text quoted
neodesk settings server-key-check-set --enforced  [flags]
```

| Flag | What it is |
|---|---|
| `--enforced` | refuse devices that connect without the server's key (required) |

Needs server.config; changes something: needs a token with read and write access. Calls `PUT /api/settings/server-key-check`.

```bash quoted
neodesk settings server-key-check-set --enforced true
```

## neodesk settings smtp

Show the mail server settings (the password is masked).

```text quoted
neodesk settings smtp [flags]
```

Needs server.config; only reads. Calls `GET /api/settings/email/smtp`.

## neodesk settings smtp-set

Set the mail server the console sends mail with.

Only a super admin may save these settings.

```text quoted
neodesk settings smtp-set --host HOST [flags]
```

| Flag | What it is |
|---|---|
| `--host HOST` | the mail server (required) |
| `--port N` | its port, like 587 |
| `--secure` | TLS from the start (port 465) |
| `--user USER` | the user name |
| `--password-stdin` | read the password from standard input (its first line), so it stays out of the command line |
| `--password PASSWORD` | the password; prefer --password-stdin |
| `--from FROM` | the sender address |
| `--alert-email ALERT_EMAIL` | where alerts go |
| `--verify-tls` | check the server's certificate |

Needs server.config; changes something: needs a token with read and write access. Calls `PUT /api/settings/email/smtp`.

```text quoted
neodesk settings smtp-set --host mail.example.com --port 587 --user desk@example.com --from desk@example.com --password-stdin < pw.txt
```

## neodesk settings smtp-test

Send a test mail with the saved settings.

```text quoted
neodesk settings smtp-test [flags]
```

| Flag | What it is |
|---|---|
| `--to TO` | who gets it |

Needs server.config; changes something: needs a token with read and write access. Calls `POST /api/settings/email/smtp/test`.

## neodesk settings sources

Show where each server setting's value comes from: saved, the environment or the built-in default.

```text quoted
neodesk settings sources [flags]
```

Needs server.config; only reads. Calls `GET /api/panel/settings/sources`.
