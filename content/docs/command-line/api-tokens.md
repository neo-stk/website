---
title: API tokens
description: Make a token for a script, the neodesk command line or an AI agent, pick its permissions, use it with neodesk or curl, and revoke it.
order: 2
related: /docs/command-line/neodesk, /docs/command-line/mcp
icon: token
---

An API token lets a script, the `neodesk` command line or an AI agent use the
console as your account, without a browser. A token with full access can do
whatever your account can, also what your account may do later. Any other token
can do only what you picked for it, and never more than your account can.

## Who can make tokens

Accounts with the role Super admin, Administrator, Global admin or Server admin
find **API tokens** on [Your account](/docs/people/your-account), which the
account menu at the bottom of the menu rail opens. The account menu also has an
**API tokens** entry that leads there. Other accounts don't have this part.

Tokens are made in the console only, in a browser session. A token can't make
another token. An account can have at most 50 active tokens.

## Make a token

1. Open the account menu at the bottom of the menu rail and choose **API tokens**.
   This opens **Your account** at its **API tokens** part.
2. Choose **New token**.
3. Under **Name**, say what the token is for, like "Backup script". The name
   can be 80 characters long.
4. Under **Access**, choose **Read only** or **Read and write**. A read-only
   token can look at things but not change them.
5. Under **Permissions**, choose **Chosen permissions** or **Full access**
   (see [Full access](#full-access)). With **Chosen permissions**, tick what
   the token may do. The list holds only the permissions your account has.
   **Select all** ticks them all, **Clear** none. Pick at least one. With
   every permission ticked, the token gets full access, and the form says so.
6. Under **Expires**, choose **In 7 days**, **In 30 days**, **In 90 days**,
   **In 365 days** or **On a date**. A token lasts at most a year; a date means
   the end of that day in UTC.
7. Under **Allowed addresses**, list the addresses or networks the token may be
   used from, one per line, like `192.0.2.10` or `198.51.100.0/24`. Leave it
   empty to allow any address. The list takes 32 entries.
8. Choose **Make token**.

**Token made** shows the token once, with the warning "Copy the token now. It
is not shown again." Copy it there. Below it, the console shows the command
that signs the command line in with the token, with this console's address
filled in.

A token starts with `ndt_`, then 12 letters and digits that are its ID, an
underscore, and 40 more characters. The console keeps only a hash of it, so a
lost token can't be shown again: revoke it and make a new one.

**Used for** at the top of the form chooses **Scripts and the command line**, the token this page is about, or **SCIM provisioning**, a token for an identity provider such as Entra ID or Okta that works only at `/scim/v2`. See [Provisioning with SCIM](/docs/people/scim).

![The New token dialog: the name, what the token is for, its access and the permissions to pick](shot:api-tokens)

## The permissions

These are the permissions the form offers, under the console's names and in
its order. The command reference names them by their short name, for example "Needs
device.ban".

| Permission | Short name |
|---|---|
| View devices | `device.view` |
| Connect to devices | `device.connect` |
| Create guest access links | `guest.create` |
| Edit devices | `device.edit` |
| Delete devices | `device.delete` |
| Ban and unban devices | `device.ban` |
| Change device ID | `device.change_id` |
| Change device connection mode | `device.connection_mode` |
| Edit device fields | `device.fields_edit` |
| See restricted device fields | `device.fields_restricted` |
| See security data of devices | `device.security_view` |
| End sessions, lock and message devices | `device.respond` |
| Isolate devices from the network | `device.isolate` |
| Use saved sign-in | `device.signin_use` |
| Manage saved sign-in | `device.signin_manage` |
| Set device passwords | `device.password_set` |
| Use device passwords | `device.password_use` |
| Show device passwords | `device.password_view` |
| View RDP and VNC targets | `remote_target.view` |
| Connect to RDP and VNC targets | `remote_target.connect` |
| Add and edit RDP and VNC targets | `remote_target.edit` |
| Delete RDP and VNC targets | `remote_target.delete` |
| Test RDP and VNC targets | `remote_target.test` |
| View users | `user.view` |
| Create users | `user.create` |
| Edit users | `user.edit` |
| Delete users | `user.delete` |
| Manage sign-in security of users | `user.security` |
| View the console as another user | `user.impersonate` |
| Export and erase personal data | `user.personal_data` |
| Create organizations | `org.create` |
| Edit organizations | `org.edit` |
| Delete organizations | `org.delete` |
| Manage organization users | `org.manage_users` |
| Manage organization devices | `org.manage_devices` |
| Manage joining | `enrollment.manage` |
| Approve join requests | `enrollment.approve` |
| Answer support chat | `chat.support` |
| Use team chat | `chat.team` |
| Assign conversations | `chat.assign` |
| Manage canned replies | `chat.canned_manage` |
| Manage teams | `chat.teams_manage` |
| View the audit log | `audit.view` |
| Check the audit log's hash chain | `audit.verify` |
| View metrics | `metrics.view` |
| Edit blocklist | `blocklist.edit` |
| Change server settings | `server.config` |
| Manage server API keys | `server.keys` |
| Run capacity tests | `server.attestation` |
| Manage Wazuh connections | `wazuh.manage` |
| Change appearance and branding | `branding.edit` |
| View billing | `billing.view` |
| Manage billing packages and contracts | `billing.manage` |
| Write work reports | `billing.reports` |
| Export billing data | `billing.export` |
| Watch recordings | `recording.view` |
| Download recordings | `recording.download` |
| Delete recordings | `recording.delete` |
| Set recording rules | `recording.manage` |
| Put recordings on legal hold | `recording.hold` |
| View CDAP devices | `cdap.view` |
| Send commands to CDAP devices | `cdap.command` |
| Terminal on CDAP devices | `cdap.terminal` |
| Files on CDAP devices | `cdap.files` |
| Terminal on MeshCentral agents | `mesh.terminal` |
| Files on MeshCentral agents | `mesh.files` |
| Power actions on MeshCentral agents | `mesh.power` |
| Terminal on NeoDesk agents | `agent.terminal` |
| Files on NeoDesk agents | `agent.files` |
| Open a shell on devices | `device.shell` |

**Change server settings** reaches the server's files and secrets, so only a
token with full access gets it. The form refuses it in a token with fewer
permissions: "A token gets server.config only as a full token, with all of your
permissions".

## Full access

A token with full access, also called a full token, is one made with every
permission your account has at that moment, by choosing **Full access** or by
ticking every permission. It keeps that mark:

- It follows your account. It can do whatever your account can do, and when
  your account gets a new permission, for example because an admin adds one to
  your role or an update brings new permissions, the token has it too. When
  your account loses a permission, the token loses it.
- A token made with **Chosen permissions** never gets a permission it wasn't
  made with, also not when your account does.
- Only a full token passes checks by role, changes accounts and sign-in
  settings, has **Change server settings** and reaches the server's secrets
  (see [What a token can do](#what-a-token-can-do)).

Tokens made before the server kept this mark are marked once, when the server
starts after the update: a token that has every permission its account has,
apart from the permissions added since 3.6.0, becomes a full token. SCIM tokens
are never full. Give a script a full token only when it needs to change
accounts or server settings; for anything else, pick its permissions.

## What a token can do

A token acts as the account that made it, with less:

- A full token has whatever its account has. Any other token holds only the
  permissions picked for it. Either way, a permission counts only while the
  account still has it: when the account loses a permission, is disabled or is
  deleted, its tokens lose it at once.
- A read-only token only reads. Any request that would change something gets
  "This API token is read-only: it can only read".
- No token signs in or out, changes a password or a second factor, signs out
  its own account's browsers, changes its own account or profile, shows the console's API key in full, or
  makes another token.
- No token uses a [saved sign-in](/docs/console/saved-sign-in), even with
  **Use saved sign-in**. With **Manage saved sign-in** it can save, change and
  clear one, but never read the password back.
- Some things need a [full token](#full-access): checks that go by the
  account's role, changes to accounts, roles, user groups, panel access,
  organization and tenant members, and the sign-in settings (LDAP, OIDC,
  two-factor sign-in, enrollment). A token that is not full also loses
  **Change server settings** and gets "Server settings need a full API token"
  when it asks for it.
- The server's secrets need a full token with read and write access, even to
  read them: the full backup and restore, the server's files, the advanced
  settings files and where scheduled backups go.
- With an address list, a request from any other address is refused. The list
  checks the address the console sees. Behind a reverse proxy, set
  `TRUST_PROXY` to the proxy's address and keep the console's port closed to
  everyone else, see
  [Trusting the proxy](/docs/operations/reverse-proxy-tls#trusting-the-proxy).

One token may make 1,200 requests a minute. An address that sends 20 tokens
the console refuses within one of its 5-minute windows gets no token through
until that window ends. Both limits answer 429 with a `Retry-After` header.

The audit log records when a token is made and revoked, every change a token
makes, with its route and answer, and, once a minute per token, what the
console refused it.

## Use it with the command line

The command line saves the console's address and the token once:

```bash
neodesk login --url https://<console-address>
```

Put your console's address in place of `<console-address>`, the one you open
in the browser. `neodesk login` asks for the token and doesn't show it as you
paste it. [The neodesk command line](/docs/command-line/neodesk) explains where
the command is, certificates and the first commands, and the
[command reference](/docs/command-line/reference) lists them all.

## Use it with curl

Send the token in the `Authorization` header to the console's address. With
the token in the variable `NEODESK_TOKEN` and your console's address in place
of `<console-address>`:

```bash
curl -H "Authorization: Bearer $NEODESK_TOKEN" https://<console-address>/api/panel/api-tokens/current
```

This answers with the token, the account it acts as, the permissions it has now
and `full`, which says whether it is a full token. The token list in the API
has `full` for each token too.
Every route the command line calls takes the token the same way; each command
in the [command reference](/docs/command-line/reference) names its route. The
[API reference](/docs/development/api-reference) lists each of these routes
with its parameters, request body and answer, and `neodesk api-tokens spec`
prints them as an OpenAPI description for code generators and API clients.

This lists the devices the token's account may see, which needs **View
devices**. Again with your console's address in place of `<console-address>`:

```bash
curl -H "Authorization: Bearer $NEODESK_TOKEN" https://<console-address>/api/devices
```

The answer is JSON with the devices in `data.devices` and how many there are in
`data.total`. Add `?status=online` to the address for only the devices that
are online.

The console reads a token only from that header. A token in the address, a
cookie or a form field is ignored, and the client API port, 21121, doesn't take
tokens. A request with a token signs in with it alone: the console ignores its
cookies.

When the console refuses a token, the answer is JSON with `error` and `code`:

| Status | `code` | Why |
|---|---|---|
| 401 | `token_invalid` | The token is unknown, expired or revoked, its account is disabled, or this address may not use it |
| 403 | `token_read_only` | A read-only token asked to change something |
| 403 | `token_not_allowed` | No token may do this, such as signing in or changing its own account |
| 403 | `token_not_full` | This needs a full token, such as changing accounts, server settings or the server's secrets |
| 429 | `token_rate_limited` | Too many requests, or too many refused tokens from this address |

### A self-signed certificate

The Linux and Windows installers give the console a self-signed certificate on
port 5443, and curl refuses it until you name it with `--cacert`. On the Linux
server only root and the service can read the file, so copy it first:

```bash
sudo cat /opt/neodesk/ssl/neodesk.crt > neodesk.crt
```

Then list the devices with your server's address in place of
`<server-address>`:

```bash
curl --cacert neodesk.crt -H "Authorization: Bearer $NEODESK_TOKEN" https://<server-address>:5443/api/devices
```

On Windows the file is `C:\NeoDesk\ssl\neodesk.crt`. To run curl on another
computer, copy the file there. Behind a reverse proxy with a certificate
browsers trust, use the proxy's address and leave `--cacert` out.

## See and revoke tokens

**API tokens** lists **Your tokens**: each token's name with its start,
`ndt_` and its ID, its access and allowed addresses, **Full access** or how
many permissions it has, when it expires, when and from where it was last used, and its status:
**Active**, **Expired** or **Revoked**. The list shows the active tokens; choose
**All** for the others. Super admins can tick **Every account's tokens** to see
the tokens of every account.

To revoke a token, open the menu at the end of its row and choose **Revoke**.
The console names the token and asks once more: "Scripts that use it stop
working right away. This can't be undone." Super admins can revoke any
account's token, everyone else only their own.

### What ends with a token

Revoking a token also ends what the token made: guest links, device tokens,
quick support sessions with their codes, invites, pairing codes, guest desktop
links and organization invitations that weren't used yet. The same happens
when a token expires or is deleted. The revoke dialog and the token list name
what ended, and the audit log has one entry that counts it.

Computers let in with a token stay when the token is revoked: those that joined
through its invites or pairing codes, and those approved with it. The revoke
dialog lists them, "Computers let in with it stay", so you can check them on
the Devices page. Only computers let in from 3.6.0-rc.5 on are listed.

Accounts a token made stay too, and so do the enrollment tokens of agent
templates, which can't be revoked yet.

The command line revokes a token by its ID, the 12 characters after `ndt_`, as
`neodesk api-tokens revoke <id>`; `neodesk logout --revoke` revokes the token it
uses itself. See [neodesk api-tokens](/docs/command-line/reference/api-tokens).
