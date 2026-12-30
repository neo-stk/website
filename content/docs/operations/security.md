---
title: Hardening
description: The settings and steps that make a NeoDesk server on the internet safer, from TLS for the console to who may start sessions, and what each one changes.
order: 8
icon: shield
---

This page goes through the settings that make a server on the internet safer and says what each one changes. Some of them stop devices that worked before, so check each against how your devices connect before you turn it on.

## Keep the console behind TLS

The console speaks plain HTTP on port 3375 (5000 on Linux and Windows installs from before 3.6.0-rc.5). The Linux and Windows installers add HTTPS on 5443 with a self-signed certificate, which browsers warn about. Put a reverse proxy with a certificate in front of it and let only the proxy reach the port; see [Keep the console local](/docs/operations/reverse-proxy-tls#keep-the-console-local).

Set `TRUST_PROXY` together with `TRUSTED_PROXIES` so the console and the server's API both trust forwarded headers only from your proxy's address. Without `TRUSTED_PROXIES`, whoever reaches the console directly can claim any client address, and the sign-in limits count that address. See [Trusting the proxy](/docs/operations/reverse-proxy-tls#trusting-the-proxy).

The console sends `Strict-Transport-Security` only when it serves HTTPS itself, and Traefik sends it on Docker with `--domain`. Behind a proxy of your own, add the header there, as the [nginx](/docs/operations/reverse-proxy-tls#nginx) and [Caddy](/docs/operations/reverse-proxy-tls#caddy) examples do. In nginx:

```nginx
add_header Strict-Transport-Security "max-age=31536000" always;
```

## Admit new devices only with approval

In the `managed` join mode a new device waits under **Waiting to join** until someone approves it; `locked` admits only devices with a valid token. The installers and a new Docker volume start in `managed`. See [Join modes](/docs/console/enrollment#enrollment-modes).

The mode chosen in the console wins over `ENROLLMENT_MODE` after the first start. To have the variable win at every start, so that a change in the console lasts only until the next restart, set `ENROLLMENT_MODE_ENV_OVERRIDE=Y` with it.

When the mode is `open` and the ID server or the relay runs without TLS, the server logs an error line at every start that says so.

Leave `ALLOW_LEGACY_OUTBOUND` off. In the `open` mode it lets a RustDesk app that never registered as a device start sessions.

## Limit who can start sessions

By default any registered device can start a session to another one; the remote device still asks for its password or approval. Two switches under **Settings**, **Server**, **General**, **Connection strategy**, **Advanced options** narrow that down:

- **Only signed-in RustDesk apps can start sessions**: the RustDesk app has to be signed in to a NeoDesk account. Without a valid sign-in the server refuses the session and logs `Rejected outbound from ...` with `reason=initiator_login_required`. Sessions from the browser are not affected.
- **Only accounts that may connect to devices can start sessions**: the account the app is signed in to also needs the permission to connect to devices. The server reads the account's role for every new session, so a changed role counts at once.

Click **Save changes** after changing them. They are also the variables `LOGGED_IN_ONLY_INITIATOR` and `OPERATOR_ONLY_OUTBOUND`; see [Connections](/docs/operations/configuration#connections).

Leave **Let devices that share a public IP address start sessions without signing in** off. Without it, when several devices share one public address and the app can't show which of them it is, the server refuses the session (`reason=initiator_ambiguous_same_nat`) instead of picking one.

## Encrypt the ID server and relay

`TLS_SIGNAL=Y` and `TLS_RELAY=Y`, with `TLS_CERT` and `TLS_KEY`, add TLS to the ID server, the NAT test and the relay. Clients without TLS still connect on those ports, because the server tells TLS from plain connections by the first byte. The WebSocket ports 21118 and 21119 then take TLS only. The Linux and Windows installers turn this on with their self-signed certificate; the Linux installer's **External reverse proxy** mode turns it off again.

For CDAP device agents, `CDAP_TLS_REQUIRED=Y` with `TLS_CERT` and `TLS_KEY` turns on TLS on port 21122 and refuses plain connections there.

## Sign-in

- **Settings**, **Sign-in**, **Require two-factor sign-in** makes a local account without two-factor sign-in set it up right after its next password sign-in. Directory and single sign-on accounts are left to their provider. Accounts with the [role](/docs/people/users-and-roles#roles) Pro license are not held to it, because they can't sign in to the console, where the set-up happens. See [Two-factor sign-in](/docs/people/two-factor).
- **Settings**, **Sign-in**, **Roles that must use a passkey** makes the accounts of those roles sign in with a passkey or security key, which a phishing site can't use. **Sign in with a passkey alone** decides whether a passkey signs in without the password. See [Passkeys and security keys](/docs/people/passkeys).
- An account can be signed in on up to 10 browsers at once; a sign-in beyond that signs out the one used longest ago. To allow one session per account, turn on **One session per account** under **Settings**, **Sign-in**. Everyone checks their own browsers under **Signed-in devices** and signs out the ones they don't know; see [Your account](/docs/people/your-account). A session ends after 30 minutes without activity and 24 hours after sign-in; one signed in with **Remember me** lasts 30 days. `SESSION_MAX_PER_USER`, `SESSION_IDLE_TIMEOUT`, `SESSION_MAX_AGE` and `SESSION_REMEMBER_MAX_AGE` change that; see [Configuration](/docs/operations/configuration#console-sessions-and-logs). The **Hardening** tab under **Manage**, **Monitoring**, **Security checks** shows the values the server runs with.
- The sign-in limits and lockouts are in [Sign-in and rate limits](/docs/operations/configuration#sign-in-and-rate-limits). Behind a proxy they need `TRUST_PROXY` and `TRUSTED_PROXIES`.

## Allowed networks

**Settings**, **Sign-in**, **Allowed networks** keeps the console to the networks you name: IPv4 and IPv6 addresses and CIDR ranges, one per line, such as `192.0.2.10` or `198.51.100.0/24`. Leave it empty and every network may sign in, which is the default.

![Settings, Sign-in, Allowed networks: the list of addresses and ranges, with the address the console sees you at under the field](shot:settings-allow-from)

- A sign-in from any other address is refused before the password is checked: password, directory (LDAP), the second factor, passkeys, OIDC and SAML. The sign-in page says `You can't sign in to this console from your network.`, the same for every account, and the audit log gets **Sign-in refused: network not allowed**.
- It applies at once. A browser that is signed in from outside the list is signed out at its next request, and the sign-in page says why.
- The address is the one the [sign-in limits](/docs/operations/configuration#sign-in-and-rate-limits) count. Behind a reverse proxy, set `TRUST_PROXY` and `TRUSTED_PROXIES`, or every request comes from the proxy's address.
- API tokens, NeoDesk Desktop and the devices are not affected. For scripts on the API port, `API_ALLOW_FROM` does the same; see [Configuration](/docs/operations/configuration#security).
- The row shows the address the console sees you at. A list that leaves it out is not saved, so you can't lock yourself out from the console. Saving writes **Allowed networks changed** to the audit log, with the old and the new list.
- `CONSOLE_ALLOW_FROM` in the env file, with commas between the entries, decides over the list in the console. The field then shows it and can't be changed there. An entry that is not an address or range lets only the server itself sign in, and the field says why.

### When the list locks you out

When nobody can reach the console from inside the list any more, someone with a shell on the server empties the saved list, and every network may sign in again within a few seconds. The command writes an audit entry.

Docker, in the folder with the compose file (`/opt/neodesk/docker` for the script):

```bash
cd /opt/neodesk/docker
sudo docker compose exec -e DB_TYPE= -u neodesk neodesk neodesk-server console-allow-from clear
```

Linux:

```bash
sudo -u neodesk env NEODESK_ENV_FILE=/opt/NeoDeskConsole/.env /opt/neodesk/neodesk-server console-allow-from clear
```

Windows, in PowerShell as Administrator:

```powershell
$env:NEODESK_ENV_FILE = 'C:\NeoDeskConsole\.env'
& C:\NeoDesk\neodesk-server.exe console-allow-from clear
```

Kubernetes:

```bash
kubectl -n neodesk exec deploy/neodesk -- neodesk-server console-allow-from clear
```

On a machine with the `neodesk` command line, `neodesk local console-allow-from clear` runs the same command. `console-allow-from status` prints the list in force. When `CONSOLE_ALLOW_FROM` sets the list, the command changes nothing and says so: edit the env file and restart the server instead.

With the command line and a full API token, where `<networks>` is the list with commas between the entries, including the address you work from:

```bash
neodesk settings console-allow-from
neodesk settings console-allow-from-set --allow-from <networks>
```

## Close what you don't use

- Open only the ports in [Ports and firewall](/docs/operations/ports), and 21118 and 21119 only for clients that use WebSocket.
- Without CDAP device agents, turn the gateway off, see [The gateway](/docs/console/cdap#the-gateway), and keep 21122 closed in the firewall. The Linux and Windows installers leave it closed only with `CDAP_ENABLED=N` in the env file, and the one-line Docker install opens it either way.
- Keep `/metrics` and `/api/health/detail` to the addresses in `METRICS_IP_ALLOWLIST`, and leave `METRICS_PUBLIC` off. See [Monitoring](/docs/operations/monitoring#prometheus-metrics).
- Leave `ADMIN_PORT` unset unless you need the management interface. It listens on 127.0.0.1 only and starts only with `ADMIN_PASSWORD` set.

## Block addresses and devices

Bans and blocks you make in the console are kept in the database. For a list you keep yourself, the server reads a file with one entry per line: an IP address, a range, or `id:` and a device ID, each with an optional reason after a comma. It is `blocklist.txt` next to the server's key file (`/opt/neodesk/data/blocklist.txt` in Docker), or the file `BLOCKLIST_FILE` names. **Settings**, **Backups & updates**, **Configuration files** edits that same file as **Server blocklist (blocklist.txt)**; see [Configuration files](/docs/operations/config-files).

```text
# Lines starting with # are comments
203.0.113.7
198.51.100.0/24, scanner
id:123456789, stolen laptop
```

The server reads the file at start. On Linux it reads it again when it gets `SIGHUP`:

```bash
sudo systemctl kill -s HUP neodesk-server
```

## Protect the secrets

- The key pair, `.api_key`, `mesh_agent_server.pem` and the env file, with `SESSION_SECRET`, `REMOTE_TARGET_VAULT_KEY` and the database password, are secrets, and so are the console's backups, which hold them. Store them like passwords; see [Backup and restore](/docs/operations/backup). The installers keep them from other users of the machine: the Linux installer's backups in `/opt/neodesk-backups` are readable by root only, and the Windows installer limits `C:\NeoDesk`, `C:\NeoDeskConsole` and `C:\NeoDesk-Backups` to Administrators, SYSTEM and the service account `NT SERVICE\NeoDeskServer`. An older Windows install gets these permissions when its update runs with the installer. Because of them, run the `neodesk` command line on Windows in a window opened as Administrator.
- The **Server API key** under **Manage**, **Add devices**, **Manual setup**, **For scripts** can do nearly everything on the server. It can't change accounts, role permissions, API keys or second factors, and only Super admin and Administrator accounts see it whole. Give it only to scripts that need it; see [API keys](/docs/development/api#api-keys).
- A full backup holds every secret, so only Super admin and Administrator accounts download, restore or schedule one. See [The Backups page in the console](/docs/operations/backup#the-backup-page-in-the-console).
- Some settings are set on the server's host only: the release keys and signing switches (`UPDATE_MANIFEST_PUBLIC_KEY`, `UPDATE_REQUIRE_SIGNED_MANIFEST`, `NEODESK_COMPANION_RELEASE_PUBLIC_KEY`), the signing seed and build command of custom clients (`NEODESK_CUSTOM_CLIENT_SIGNING_SEED`, `NEODESK_CLIENT_BUILD_COMMAND`), the source and tools of the client builder (such as `NEODESK_CLIENT_REPO` and `NEODESK_CLIENT_REF`), the folders `AGENT_ARTIFACT_DIR` and `WEB_UI_DIR`, and the secrets `SESSION_SECRET`, `PANEL_TRUST_SECRET`, `ORG_PEER_VAULT_KEY`, `REMOTE_TARGET_VAULT_KEY`, `UPDATE_GITHUB_TOKEN` and `NEODESK_GITHUB_TOKEN`. The console doesn't write them: **Settings**, **Backups & updates**, **Configuration files** refuses to save an env file that adds, changes or removes one, and so does the settings API. A stolen admin session can't make the updater trust its own release key that way. Change them in the env file on the server and restart it.
- Keep `SMTP_TLS_VERIFY` on, so the console checks the mail server's certificate.
