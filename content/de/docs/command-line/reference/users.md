---
title: neodesk users
description: 46 Befehle. Konten der Konsole: anlegen, ändern, deaktivieren, löschen.
order: 69
quoted: true
---

Konten der Konsole: anlegen, ändern, deaktivieren, löschen.

Die Befehle stehen hier auf Englisch, so wie die Kommandozeile sie mit `neodesk users --help` zeigt. Die Flags, die jeder Befehl kennt, stehen in der [Befehlsreferenz](/docs/command-line/reference#flags-for-every-command).

## neodesk users activity

List the audit log entries by an account and about it.

What the account did and what others did to it, newest first.

```text quoted
neodesk users activity <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID (see users list) |

| Flag | What it is |
|---|---|
| `--limit N` | how many, at most 200 (default 50) |

Needs user.view and audit.view; only reads. Calls `GET /api/users/{id}/activity`.

## neodesk users api-tokens

List the API tokens an account made.

Names, hints, permissions and use; never the token itself.

```text quoted
neodesk users api-tokens <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID (see users list) |

Needs user.view; only reads. Calls `GET /api/users/{id}/api-tokens`.

## neodesk users avatar

Download an account's profile picture (use --output).

```text quoted
neodesk users avatar <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID |

Needs a signed-in account; only reads. Calls `GET /api/users/{id}/avatar`.

```bash quoted
neodesk users avatar 7 --output anna.png
```

## neodesk users avatars

List which accounts have a profile picture.

```text quoted
neodesk users avatars [flags]
```

Needs a signed-in account; only reads. Calls `GET /api/users/avatars`.

## neodesk users bulk-delete

Delete several accounts. Their history stays in the audit log.

The answer says for each ID what happened: changed, unchanged, refused with the reason, or failed. Your own account is always left out. Nothing is handed over: their API tokens are revoked and their organization memberships go. To hand them over, delete one account at a time with users delete --handover-to.

```text quoted
neodesk users bulk-delete --ids A,B [flags]
```

| Flag | What it is |
|---|---|
| `--ids A,B` | the account IDs, up to 500 (required) |
| `--dry-run` | only say what would happen to each account |

Needs user.delete; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `POST /api/users/bulk/delete`.

```bash quoted
neodesk users bulk-delete --ids 12,14 --dry-run true
neodesk users bulk-delete --ids 12,14 --yes
```

## neodesk users bulk-disable

Disable several accounts.

The answer says for each ID what happened: changed, unchanged, refused with the reason, or failed. Your own account is always left out. Their sessions and access tokens end. The last Super admin that can sign in stays enabled.

```text quoted
neodesk users bulk-disable --ids A,B [flags]
```

| Flag | What it is |
|---|---|
| `--ids A,B` | the account IDs, up to 500 (required) |
| `--dry-run` | only say what would happen to each account |

Needs user.edit; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `POST /api/users/bulk/disable`.

```bash quoted
neodesk users bulk-disable --ids 12,14 --yes
```

## neodesk users bulk-enable

Enable several disabled accounts.

The answer says for each ID what happened: changed, unchanged, refused with the reason, or failed. Your own account is always left out.

```text quoted
neodesk users bulk-enable --ids A,B [flags]
```

| Flag | What it is |
|---|---|
| `--ids A,B` | the account IDs, up to 500 (required) |
| `--dry-run` | only say what would happen to each account |

Needs user.edit; changes something: needs a token with read and write access. Calls `POST /api/users/bulk/enable`.

## neodesk users bulk-org-add

Add several accounts to an organization.

The answer says for each ID what happened: changed, unchanged, refused with the reason, or failed. Your own account is always left out.

```text quoted
neodesk users bulk-org-add --ids A,B --org-id ORG_ID [flags]
```

| Flag | What it is |
|---|---|
| `--ids A,B` | the account IDs, up to 500 (required) |
| `--org-id ORG_ID` | the organization's ID (see organizations list) (required) |
| `--dry-run` | only say what would happen to each account |

Needs org.manage_users; changes something: needs a token with read and write access. Calls `POST /api/users/bulk/organization-add`.

## neodesk users bulk-org-remove

Remove several accounts from an organization.

The answer says for each ID what happened: changed, unchanged, refused with the reason, or failed. Your own account is always left out.

```text quoted
neodesk users bulk-org-remove --ids A,B --org-id ORG_ID [flags]
```

| Flag | What it is |
|---|---|
| `--ids A,B` | the account IDs, up to 500 (required) |
| `--org-id ORG_ID` | the organization's ID (see organizations list) (required) |
| `--dry-run` | only say what would happen to each account |

Needs org.manage_users; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `POST /api/users/bulk/organization-remove`.

## neodesk users bulk-require-two-factor

Require two-factor sign-in of several accounts, or take that back.

The answer says for each ID what happened: changed, unchanged, refused with the reason, or failed. Your own account is always left out. Only for local accounts.

```text quoted
neodesk users bulk-require-two-factor --ids A,B --required  [flags]
```

| Flag | What it is |
|---|---|
| `--ids A,B` | the account IDs, up to 500 (required) |
| `--required` | true: they set it up at their next sign-in (required) |
| `--dry-run` | only say what would happen to each account |

Needs user.security; changes something: needs a token with read and write access. Calls `POST /api/users/bulk/two-factor-required`.

## neodesk users bulk-role

Give several accounts a role.

The answer says for each ID what happened: changed, unchanged, refused with the reason, or failed. Your own account is always left out. The same rules as users update --role: only roles you may give, LDAP accounts keep their directory's role, and the last Super admin keeps the role. Their sessions and access tokens end.

```text quoted
neodesk users bulk-role --ids A,B --role viewer|guest_issuer|operator|pro|global_admin|server_admin|super_admin|admin [flags]
```

| Flag | What it is |
|---|---|
| `--ids A,B` | the account IDs, up to 500 (required) |
| `--role viewer\|guest_issuer\|operator\|pro\|global_admin\|server_admin\|super_admin\|admin` | the role (required) |
| `--dry-run` | only say what would happen to each account |

Needs user.edit; changes something: needs a token with read and write access. Calls `POST /api/users/bulk/role`.

```bash quoted
neodesk users bulk-role --ids 12,14 --role operator --dry-run true
neodesk users bulk-role --ids 12,14 --role operator
```

## neodesk users bulk-send-reset-link

Mail several accounts a link to set a new password.

The answer says for each ID what happened: changed, unchanged, refused with the reason, or failed. Your own account is always left out. Each link works once, for 24 hours. Needs the email settings; LDAP and single sign-on accounts and accounts without an address are refused.

```text quoted
neodesk users bulk-send-reset-link --ids A,B [flags]
```

| Flag | What it is |
|---|---|
| `--ids A,B` | the account IDs, up to 500 (required) |
| `--dry-run` | only say what would happen to each account |

Needs user.edit; changes something: needs a token with read and write access. Calls `POST /api/users/bulk/password-reset-link`.

## neodesk users cancel-email-change

Cancel an account's email address change that waits for its confirmation.

The confirmation link stops working and the address stays as it is.

```text quoted
neodesk users cancel-email-change <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID |

Needs user.edit; changes something: needs a token with read and write access. Calls `DELETE /api/users/{id}/email-change`.

## neodesk users cancel-reset-link

Make the reset link an account was mailed stop working.

```text quoted
neodesk users cancel-reset-link <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID |

Needs user.edit; changes something: needs a token with read and write access. Calls `DELETE /api/users/{id}/password-reset-link`.

## neodesk users clear-signon-link

Clear the link between a single sign-on account and its person at the provider.

For a person the identity provider made anew and single sign-on has refused since. The next one the account's name or email address fits gets the account. The account's sessions end.

```text quoted
neodesk users clear-signon-link <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID |

Needs user.security; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `DELETE /api/users/{id}/signon-link`.

## neodesk users create

Create a console account with a role.

The password takes 8 to 128 characters; nothing else about it is checked. You can only give a role whose permissions you have yourself.

```text quoted
neodesk users create --username USERNAME (--password-stdin | --password PASSWORD) [flags]
```

| Flag | What it is |
|---|---|
| `--username USERNAME` | the sign-in name (required) |
| `--password-stdin` | read the password from standard input (its first line), so it stays out of the command line |
| `--password PASSWORD` | the first password; prefer --password-stdin (this or --password-stdin is required) |
| `--role super_admin\|admin\|global_admin\|server_admin\|operator\|viewer\|guest_issuer\|pro` | the role |
| `--email EMAIL` | email address |
| `--group-guids A,B` | user groups to put the account in |
| `--folder-ids A,B` | folders whose devices it may see (restricted scope) |
| `--peer-ids A,B` | devices it may see (restricted scope) |

Needs user.create; changes something: needs a token with read and write access. Calls `POST /api/users`.

```bash quoted
printf '%s\n' "$PASSWORD" | neodesk users create --username anna --role operator --password-stdin
neodesk users create --username bob --role viewer --email bob@example.com --password-stdin < pw.txt
```

## neodesk users delete

Delete an account. Its history stays in the audit log.

Without --handover-to the account's API tokens are revoked and its organization memberships go; open tickets become unassigned. A handed-over API token keeps only the permissions its new owner has. See users delete-preview for what goes and what stays.

```text quoted
neodesk users delete <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID |

| Flag | What it is |
|---|---|
| `--handover-to HANDOVER_TO` | an account ID that gets the account's API tokens, organization memberships, saved reports and open tickets first |

Needs user.delete; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `DELETE /api/users/{id}`.

```bash quoted
neodesk users delete 7 --yes
neodesk users delete 7 --handover-to 3 --yes
```

## neodesk users delete-preview

Show what deleting an account removes and what stays, as counts, and who it can hand over to.

```text quoted
neodesk users delete-preview <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID |

Needs user.delete; only reads. Calls `GET /api/users/{id}/delete-preview`.

## neodesk users erase

Erase an account and its personal data in the records that stay (needs the console).

The server refuses API tokens here: exporting and erasing personal data need a person in the console who confirms with their own password (and two-factor code), as Sign in as does. Run it to see that answer; do it in the console from the account's menu on Users.

```text quoted
neodesk users erase <id> --recordings delete|keep [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID (see users list) |

| Flag | What it is |
|---|---|
| `--recordings delete\|keep` | delete: the recordings of the sessions it ran go; keep: they stay without the name (required) |

Needs user.personal_data; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `POST /api/users/{id}/erase`.

```bash quoted
neodesk users erase 7 --recordings keep --yes
```

## neodesk users export-personal-data

Export everything the server stores about an account as a zip (needs the console).

The server refuses API tokens here: exporting and erasing personal data need a person in the console who confirms with their own password (and two-factor code), as Sign in as does. Run it to see that answer; do it in the console from the account's menu on Users.

```text quoted
neodesk users export-personal-data <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID (see users list) |

Needs user.personal_data; changes something: needs a token with read and write access. Calls `POST /api/users/{id}/personal-data/export`.

```bash quoted
neodesk users export-personal-data 7 --output anna.zip
```

## neodesk users import

Make accounts from a CSV file.

The lines with problems (see users import-preview) are refused, the others become accounts with the role rules of users create. With --mode temporary the answer holds each password, shown this once; they choose a new one at their first sign-in.

```text quoted
neodesk users import --csv CSV [flags]
```

| Flag | What it is |
|---|---|
| `--csv CSV` | the file's content (required) |
| `--mode invite\|temporary\|none` | invite: mail each an invite (default); temporary: a temporary password each, printed once; none: no password yet |
| `--lines JSON` | only these lines of the file, as a JSON list ([2,5]) |

Needs user.create; changes something: needs a token with read and write access; the answer holds secrets or private content. Calls `POST /api/users/import`.

```bash quoted
neodesk users import --csv "$(cat people.csv)" --mode temporary
```

## neodesk users import-preview

Check a CSV file of accounts before importing it. Nothing is written.

Columns: username (required), email (required for invites), first name, last name, role (default viewer), organization (name or ID), language. Commas or semicolons, up to 1000 accounts and 1 MB.

```text quoted
neodesk users import-preview --csv CSV [flags]
```

| Flag | What it is |
|---|---|
| `--csv CSV` | the file's content (required) |
| `--mode invite\|temporary\|none` | how the accounts get a password (default invite) |

Needs user.create; changes something: needs a token with read and write access. Calls `POST /api/users/import/preview`.

```bash quoted
neodesk users import-preview --csv "$(cat people.csv)"
```

## neodesk users invalidate-recovery-codes

Make an account's recovery codes stop working.

The person makes new codes on Your account with their authenticator app. The account's sessions end.

```text quoted
neodesk users invalidate-recovery-codes <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID |

Needs user.security; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `POST /api/users/{id}/recovery-codes/invalidate`.

## neodesk users invite

Create a console account and mail the person a link to choose their password.

The link works for 7 days and the console needs the email settings. You can only give a role whose permissions you have yourself.

```text quoted
neodesk users invite --email EMAIL [flags]
```

| Flag | What it is |
|---|---|
| `--username USERNAME` | the sign-in name; without it, the part of the email address before the @ |
| `--role super_admin\|admin\|global_admin\|server_admin\|operator\|viewer\|guest_issuer\|pro` | the role |
| `--email EMAIL` | the address the invite goes to (required) |
| `--group-guids A,B` | user groups to put the account in |
| `--folder-ids A,B` | folders whose devices it may see (restricted scope) |
| `--peer-ids A,B` | devices it may see (restricted scope) |

Needs user.create; changes something: needs a token with read and write access. Calls `POST /api/users/invite`.

```bash quoted
neodesk users invite --email anna@example.com --role operator
neodesk users invite --email bob@example.com --username bob --role viewer
```

## neodesk users invites

List invites that were not used yet, and whether the console can send mail.

An expired invite stays in the list for 30 days. Send a new one with users resend-invite.

```text quoted
neodesk users invites [flags]
```

Needs user.view; only reads. Calls `GET /api/users/invites`.

## neodesk users list

List console accounts with their role and status.

```text quoted
neodesk users list [flags]
```

Needs user.view; only reads. Calls `GET /api/users`.

```bash quoted
neodesk users list
neodesk users list --json
```

## neodesk users organization-add

Add an account to an organization.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk users organization-add <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID |

Needs org.manage_users; changes something: needs a token with read and write access. Calls `POST /api/users/{id}/organizations`.

## neodesk users organizations

List the organizations an account belongs to.

```text quoted
neodesk users organizations <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID |

Needs user.view; only reads. Calls `GET /api/users/{id}/organizations`.

## neodesk users passkeys

List an account's passkeys and security keys.

Names, when each was added and last used, and whether it is synced. users reset-two-factor removes them with the rest of the account's second factor.

```text quoted
neodesk users passkeys <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID (see users list) |

Needs user.view; only reads. Calls `GET /api/users/{id}/passkeys`.

## neodesk users personal-data

Show what exporting or erasing an account's personal data takes and what erasing removes.

The answer says whether the export and the erasure are allowed (and why not), what they ask of you, what erasing changes as counts, and the recordings under legal hold that stop the erasure.

```text quoted
neodesk users personal-data <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID (see users list) |

Needs user.personal_data; only reads. Calls `GET /api/users/{id}/personal-data`.

## neodesk users require-password-change

Make accounts choose a new password at their next sign-in.

The answer says for each ID what happened: changed, unchanged, or refused with the reason. Their sessions go on until then; NeoDesk Desktop and the API refuse them until they chose the new password in the web console.

```text quoted
neodesk users require-password-change --ids A,B [flags]
```

| Flag | What it is |
|---|---|
| `--ids A,B` | the account IDs (required) |
| `--required` | false takes the requirement back |

Needs user.security; changes something: needs a token with read and write access. Calls `POST /api/users/require-password-change`.

```bash quoted
neodesk users require-password-change --ids 12,14
```

## neodesk users require-two-factor

Require two-factor sign-in of one account, or take that back.

Only for local accounts. The server-wide switch is under settings.

```text quoted
neodesk users require-two-factor <id> --required  [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID |

| Flag | What it is |
|---|---|
| `--required` | true: it sets it up at its next sign-in (required) |

Needs user.security; changes something: needs a token with read and write access. Calls `PUT /api/users/{id}/two-factor-required`.

## neodesk users resend-email-change

Mail a new confirmation link for an account's pending email address.

The link sent before stops working. The link works once, for 24 hours. Change the address itself with users update --email.

```text quoted
neodesk users resend-email-change <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID |

Needs user.edit; changes something: needs a token with read and write access. Calls `POST /api/users/{id}/email-change/resend`.

## neodesk users resend-invite

Mail a new invite link to an account that has not signed in yet.

The link sent before stops working. The account needs an email address, and the console needs the email settings.

```text quoted
neodesk users resend-invite <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID |

Needs user.edit; changes something: needs a token with read and write access. Calls `POST /api/users/{id}/invite`.

## neodesk users reset-password

Set a new password for an account and end its sessions.

```text quoted
neodesk users reset-password <id> (--password-stdin | --password PASSWORD) [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID |

| Flag | What it is |
|---|---|
| `--password-stdin` | read the password from standard input (its first line), so it stays out of the command line |
| `--password PASSWORD` | the new password; prefer --password-stdin (this or --password-stdin is required) |

Needs user.edit; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `POST /api/users/{id}/reset-password`.

## neodesk users reset-two-factor

Clear an account's two-factor sign-in; where it is required, the person sets it up again at the next sign-in.

The secret, the recovery codes and the passkeys go and the account's sessions end. Where nothing requires two-factor sign-in, this turns it off.

```text quoted
neodesk users reset-two-factor <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID |

Needs user.security; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `POST /api/users/{id}/two-factor/reset`.

## neodesk users revoke-api-token

Revoke an API token of an account.

What the token made that is still open ends with it. Only for an account you may change.

```text quoted
neodesk users revoke-api-token <id> <token_id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID (see users list) |
| `<token_id>` | The token's ID (see users api-tokens) |

Needs user.security; changes something: needs a token with read and write access. Calls `DELETE /api/users/{id}/api-tokens/{token_id}`.

## neodesk users revoke-invite

Withdraw the invite of an account that never signed in, and delete the account.

The invite link stops working. The account never signed in, so nothing of its own is lost. An account that signed in already is refused: delete it with users delete.

```text quoted
neodesk users revoke-invite <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID |

Needs user.create; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `DELETE /api/users/{id}/invite`.

```bash quoted
neodesk users revoke-invite 12 --yes
```

## neodesk users scope

Show which devices an account may see.

```text quoted
neodesk users scope <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID |

Needs user.view; only reads. Calls `GET /api/users/{id}/effective-scope`.

## neodesk users security-events

List an account's recent sign-ins and security events.

The same list the account sees on Your account: sign-ins, password and two-factor changes, and each time an admin viewed NeoDesk as the account.

```text quoted
neodesk users security-events <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID (see users list) |

| Flag | What it is |
|---|---|
| `--limit N` | how many, at most 200 (default 50) |

Needs user.view; only reads. Calls `GET /api/users/{id}/security-events`.

## neodesk users send-reset-link

Mail an account a link to set a new password.

The link works once, for 24 hours; the password stays as it is until it is used. The account needs an email address, and the console needs the email settings.

```text quoted
neodesk users send-reset-link <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID |

Needs user.edit; changes something: needs a token with read and write access. Calls `POST /api/users/{id}/password-reset-link`.

## neodesk users set-profile

Set an account's first and last name, which make its display name, its phone number, time zone, Formats and Clock.

Give only what changes. For an LDAP or single sign-on account the directory or the identity provider sets the name again at its next sign-in.

```text quoted
neodesk users set-profile <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID (see users list) |

| Flag | What it is |
|---|---|
| `--first-name FIRST_NAME` | first name; "" takes it away |
| `--last-name LAST_NAME` | last name; "" takes it away |
| `--phone PHONE` | phone number such as "+49 30 23125700"; "" takes it away |
| `--time-zone TIME_ZONE` | an IANA time zone such as Europe/Berlin, "" for none; the console and mails give the person times in it |
| `--formats FORMATS` | auto, or a Formats locale such as en-GB or de-CH: date order, month names, digits and separators |
| `--clock CLOCK` | auto, 12h or 24h |

Needs user.edit; changes something: needs a token with read and write access. Calls `PUT /api/users/{id}/profile`.

```bash quoted
neodesk users set-profile 12 --first-name Ada --last-name Lovelace
neodesk users set-profile 12 --time-zone Europe/Berlin
neodesk users set-profile 12 --formats en-GB --clock 24h
```

## neodesk users show

Show one account: profile, sign-in state, role and what it allows.

The same account the users list has, with its display name, phone number, language, time zone, the invite that waits, the permissions its role holds in effect and whether it can use Team chat.

```text quoted
neodesk users show <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID (see users list) |

Needs user.view; only reads. Calls `GET /api/users/{id}`.

## neodesk users temporary-password

Give an account a temporary password; it chooses a new one at its next sign-in.

The answer holds the password, shown this once. The account's sessions and access tokens end, and a reset link sent before stops working. Not for your own account, nor for LDAP or single sign-on accounts.

```text quoted
neodesk users temporary-password <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID |

| Flag | What it is |
|---|---|
| `--password-stdin` | read the password from standard input (its first line), so it stays out of the command line |
| `--password PASSWORD` | the temporary password; without it one is made up and printed |

Needs user.security; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `POST /api/users/{id}/temporary-password`.

## neodesk users unlock

End the lock of an account after failed sign-ins.

```text quoted
neodesk users unlock <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID |

Needs user.security; changes something: needs a token with read and write access. Calls `POST /api/users/{id}/unlock`.

## neodesk users update

Change an account: name, role, email, groups, disabled. Give only what changes.

A new email address waits for its confirmation: see users resend-email-change and users cancel-email-change. Accounts from LDAP or SAML keep the address their provider gives. For an account OpenID Connect or SCIM made, give the address the person signs in with: whoever has it at the provider gets the account, also when somebody else signed in to it before. Giving the one it has confirms it.

```text quoted
neodesk users update <id> [flags]
```

| Argument | What it is |
|---|---|
| `<id>` | The account ID (see users list) |

| Flag | What it is |
|---|---|
| `--username USERNAME` | new sign-in name |
| `--role super_admin\|admin\|global_admin\|server_admin\|operator\|viewer\|guest_issuer\|pro` | new role |
| `--email EMAIL` | new email address; it gets a confirmation link and changes once that is used (at once when the console has no email settings) |
| `--password-stdin` | read the password from standard input (its first line), so it stays out of the command line |
| `--password PASSWORD` | new password; prefer --password-stdin |
| `--disabled` | true stops the account from signing in, false lets it again |
| `--expires-at EXPIRES_AT` | end date (2026-12-31 or an RFC 3339 time); the account is disabled then. An empty value removes it |
| `--inactive-exempt` | true keeps the account from the rule that disables accounts that don't sign in (for service accounts) |
| `--group-guids A,B` | the user groups, replacing the old list |

Needs user.edit; changes something: needs a token with read and write access. Calls `PATCH /api/users/{id}`.

```bash quoted
neodesk users update 7 --role viewer
neodesk users update 7 --disabled true
neodesk users update 7 --expires-at 2026-12-31
```
