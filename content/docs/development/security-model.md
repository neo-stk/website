---
title: Security model
description: What the server trusts and how the code protects each boundary: device identity, encryption, accounts, tokens, stored secrets and the gaps that remain.
order: 11
icon: policy
---

This page describes the security design as the code implements it, for people who review or change it. The settings an operator turns on are on [Hardening](/docs/operations/security), and the place to report a vulnerability is the project's [security policy](https://github.com/neo-stk/.github/blob/main/SECURITY.md).

## Trust boundaries

| Boundary | Who crosses it | What protects it |
|---|---|---|
| Internet to the ID server and relay (21115 to 21119) | RustDesk clients | Device identity, the key exchange on TCP, optional TLS, enrollment, the check of who may start a session, rate limits |
| Internet to the client API (21121, and 21114 for clients without an API server setting), and scripts to the API (21114, in Docker 21121) | RustDesk clients, scripts | Sign-in tokens, API keys in a header, device tokens, rate limits. The API port gives other hosts only the client API; the whole API is for this machine and the addresses in `API_ALLOW_FROM` |
| Browser to the console (3375 or 5443) | People | The session cookie, the CSRF token, roles and permissions, TLS from the console or a reverse proxy |
| Invite and quick support links on the console | Anyone with a link, NeoDesk Desktop or NeoDesk Companion | A code that works for a limited time and number of uses, a rate limit per address, see [Join and support codes](#join-and-support-codes) |
| Console to the API server | The console | Nothing crosses a network: the console calls the API server's handler in the same process, as the console's API key |
| Console to the ID server and relay | The browser's remote desktop | A proof only this process can make, see [The browser's bridge](#the-browsers-bridge) |
| Client to client | The remote session | Encrypted end to end by the two clients; the relay only copies bytes |
| Devices to the CDAP gateway (21122) | CDAP agents and bridges | An account's password, an API key or a device token, optional TLS, see [CDAP devices](/docs/console/cdap#how-a-device-signs-in) |
| Agents to the MeshCentral layer | MeshAgent | The agent certificate and the check of the web certificate, see [MeshAgent devices](/docs/console/meshagent#certificates) |

## Device identity

At its first start the server makes an Ed25519 key pair: `id_ed25519` holds the private key in base64 and is written with mode 0600, `id_ed25519.pub` the public key. Clients get the public key as the **Key** value and use it to check that they talk to this server.

- When a client asks to connect to a device, the server signs the pair of that device's ID and public key (the `IdPk` message) with its key. The client checks the signature with the server's public key, and so knows the device's key came from this server.
- A device ID is bound to the UUID and the public key it first registered with, in memory and in the database. A registration with another UUID is refused with `UUID_MISMATCH`, one with another key with `NOT_SUPPORT`, so an ID can't be taken over by another installation.
- The join mode decides whether a new ID is admitted at all; see [Waiting to join](/docs/console/enrollment#enrollment-modes). A banned or deleted device can't register, and neither they nor a device that waits for approval can start a session.

## The ID server connection

On TCP, the ID server begins with a key exchange that RustDesk clients from 1.2 on understand:

1. The server makes a Curve25519 key for this connection only and sends it signed with its long-term Ed25519 key (96 bytes: the signature and the key).
2. The client checks the signature, encrypts a fresh symmetric key with NaCl box to the server's key, and sends it with its own public key.
3. From then on every message is encrypted with NaCl secretbox (XSalsa20 and Poly1305). The nonce is a counter that goes up by one per message.

With key exchange version 1, which the server offers and NeoDesk Desktop from 1.6.0-rc.4, NeoDesk Companion from 0.0.18 and RustDesk clients from 1.5.0 pick, each direction has a key of its own, derived from the symmetric key and both connection keys with keyed BLAKE2b, so no key and nonce pair is used both ways. The server signs the version it offers, so nobody in between can talk a client down to the old scheme. A client that picks version 0 gets one key for both directions, as before. **Oldest key exchange** under **Settings**, **Device defaults**, **Joining rules** refuses clients below a version; see [Waiting to join](/docs/console/enrollment).

Key exchange version 2 combines X25519 with ML-KEM-768 (FIPS 203) as in X-Wing, so a recorded connection stays closed unless both are broken. The server puts an ML-KEM key made for this connection into the parameters it signs; a client that knows it answers with a ciphertext and nothing of version 1. The signatures are still Ed25519: they protect a connection while it is set up, and a quantum computer that comes later can't change that. NeoDesk's own apps and the browser have version 2, RustDesk doesn't. The exact bytes are in [`docs/hybrid-encryption.md`](https://github.com/neo-stk/neodesk/blob/main/docs/hybrid-encryption.md).

Because the Curve25519 key belongs to the connection, a leaked `id_ed25519` doesn't open recorded connections. A client that sends anything other than the key exchange first is served without encryption. Messages over UDP are never encrypted.

### TLS

With `TLS_SIGNAL=Y` and `TLS_RELAY=Y`, and a certificate in `TLS_CERT` and `TLS_KEY`, the TCP ports take TLS as well. A TLS connection starts with the byte `0x16`, which no RustDesk message does, so one port serves both kinds; the WebSocket ports then take TLS only. Every TLS listener in the server and the console requires TLS 1.2 or newer. Over TLS 1.2 the console's HTTPS and client API listeners offer only the ECDHE suites (AES-GCM, ChaCha20-Poly1305 and AES-CBC with SHA-1), no RSA key exchange and no CBC-SHA256 suites, so very old clients such as old Java or Windows XP can't connect.

### WebSocket origins

The ID server's and the relay's WebSockets accept the origins in `WS_ALLOWED_ORIGINS`. Without that setting they accept a browser only from `localhost`, `127.0.0.1` or `::1`, and any client that sends no `Origin`, as native RustDesk clients do.

## Sessions between devices

- **Who may start one.** For each connection request the ID server works out which registered device is asking, or refuses. See [Who may start a session](/docs/development/rustdesk-compatibility#who-may-start-a-session) for the order of the checks.
- **The relay.** The ID server records the UUID of each relay session it authorizes, with the two devices, before either reaches the relay. The relay pairs only those UUIDs, once each; a UUID that was used can't be authorized again until it expires. These tickets live only in the process's memory, which is why the ID server and the relay can't run apart. After pairing the relay copies bytes between the two ends without reading them, and closes a pair that is silent for 30 seconds.
- **The session.** The two clients encrypt the session between themselves; the relay has no key for it. With key exchange version 1 or 2 on both sides, each direction has its own key, as on the ID server connection. Two NeoDesk apps, or the browser and a NeoDesk app, run version 2.
- **The device's identity.** The controlling app checks the device's ID and key that the server signed. When a server key is set and that check fails, NeoDesk Desktop ends the connection instead of going on without encryption. A stock RustDesk device whose new key its server hasn't taken yet gets one refused attempt: it registers its key again, and the next attempt is encrypted.
- **No unencrypted sessions.** An installed NeoDesk app (NeoDesk Desktop from 1.6.0-rc.4, NeoDesk Companion from 0.0.18) refuses every connection that can't be encrypted and tells the controller why. That includes direct IP access, which is never encrypted, so it doesn't reach an installed app. A NeoDesk app that runs without being installed still takes such a connection after NeoDesk Desktop asked the operator.
- **NeoDesk Viewer**, which runs in the browser. It never presses Ctrl+C on the device by itself, and files come from the device only when the operator copies them there.

### The browser's bridge

Remote desktop in the browser reaches the ID server through the console, which opens a TCP connection to the ID server inside the same process. Its first frame is a proof: a 32-byte secret the server makes at start and keeps only in memory, plus the ID of the signed-in account. A connection that starts with the proof and comes from an address in `PANEL_SIGNAL_PROXY_CIDRS` (loopback by default) may start sessions without a registered device, because the console checked the account or the guest link when the browser opened the WebSocket, and checks every device it asks for. A connection from a loopback address without the proof is treated as any other client.

## Accounts and sign-in

### Passwords

New password hashes are PBKDF2 with HMAC-SHA256, 600,000 iterations, a 16-byte random salt and a 32-byte result, stored as `pbkdf2-sha256$<iterations>$<salt>$<hash>`. The API server and the console make them the same way, and so does the `reset-password` command. bcrypt hashes and an older PBKDF2 form from earlier versions still verify. A sign-in through the API server replaces such a hash with a new one; the console checks every form and replaces none. A new password must have 8 to 128 characters, checked by the server on every path that sets one.

The passwords of a device's unattended access policy are bcrypt hashes.

### Two-factor codes

Codes follow RFC 6238: HMAC-SHA1, 6 digits, 30-second steps, with a 20-byte secret. The console accepts only the code of the current step, and refuses a code from a step that already signed the account in. The API server, which RustDesk clients sign in through, also accepts the codes of the step before and after. The 8 recovery codes are shown once and stored as bcrypt hashes, and each works once.

### Trusted devices {#trusted-devices}

On a connection that asks for a two-factor code, the caller can tick **Trust this computer**. The computer keeps a key for that caller and lets a later connection from it skip the code: the caller signs this session with the key, and the signature covers the one session, so a recorded login is worth nothing on another. The feature is off until **Trusted computers** is turned on, and both the controlling and the controlled app need 1.7.1 or newer. A trust set up with an earlier version does not carry over, so it has to be set up once more after updating.

A trust belongs to the person who gave it. On Linux and macOS the signed-in person keeps their own list, so two people on one computer are each asked for the code the first time they connect, and a trust one gives does not count in the other's session; at the login window, with no one signed in, the code is always asked. Removing the computer under **Manage trusted computers**, or forgetting it on the other side, ends the trust, and so does changing the permanent password, which ends every trust at once.

NeoDesk Headless has no signed-in person, so it offers and counts a trust like Windows; changing the permanent password there ends them all.

### Passkeys {#passkeys}

Passkeys and security keys are WebAuthn credentials, checked with the [go-webauthn](https://github.com/go-webauthn/webauthn) library. The console keeps each credential's public key, sign counter and flags; the private key never leaves the authenticator. Every ceremony is two requests: the console hands out a challenge of 32 random bytes and keeps it in the session with what it is for (adding a passkey, signing in, the second step, confirming an action), the account and the page's address; the browser's answer is checked once against that and the challenge is dropped, whatever the outcome. A ceremony expires after five minutes.

- **Replay.** An answer signs the challenge of its own ceremony. A captured answer sent again finds no challenge, or another one, and is refused. A sign counter that goes back says the credential was copied, and the answer is refused. Synced passkeys keep the counter at 0, so the check applies to security keys and other authenticators that count.
- **Origin and relying party.** The browser puts the page's origin into what the authenticator signs, and the console accepts only the origin of the page that asked, at the host name passkeys are bound to: the console's address when one is set (**Console address**, `PANEL_PUBLIC_URL`, `PUBLIC_URL`), else the page's host. The hash of that host name must match in the authenticator's data, and each stored credential remembers the host name it was made for. A phishing site at another address can't get an answer for this console from the browser, and an answer made for another site doesn't verify here. An answer from the console framed inside another site is refused. Passkeys need HTTPS and a host name; the console offers none at an IP address or over plain HTTP outside `localhost`.
- **User verification.** Signing in without a password requires the authenticator to verify the person (PIN, fingerprint, face). As a second factor after the password a touch is enough.
- **Accounts.** A sign-in without a username finds the account by a random 32-byte user handle the console gave it, never by its database ID, and the credential must belong to that account. A second step or a confirmation accepts only the account's own credentials. A passkey sign-in is refused for a disabled account, an account past its end date, and during a lockout, as a password sign-in is.
- **Confirmations.** Where a signed-in person confirms an action with a second factor, a passkey answer yields a proof of 32 random bytes that the cluster's key-value store keeps for two minutes, bound to the account. It goes where the authenticator app's code goes and is taken on first use.
- **Adding one.** Adding a passkey asks for the account's password, or for an account without one, a sign-in in the last ten minutes, so a stolen session cookie alone can't add a lasting way in. The person gets a mail when a passkey is added or removed. The desktop app's password sign-in and the API refuse an account whose second factor is a passkey, since they can't ask for one; the desktop app signs in through the browser instead.

### SAML {#saml}

SAML answers are checked with the [crewjam/saml](https://github.com/crewjam/saml) library and its XML signature code, [goxmldsig](https://github.com/russellhaering/goxmldsig). The console takes the identity provider's signing certificates from the metadata an administrator imported, and nothing else.

- **Signatures.** The assertion itself must carry a valid signature by one of those certificates. A response signed around an unsigned assertion is refused, and so is an assertion signed with another key or changed after signing. The console signs its own requests with an RSA key of its own (SHA-256), made on first use and kept in the database.
- **Assertion wrapping.** The person is read from the assertion the signature covers. A response that carries a second, unsigned assertion for someone else next to the signed one does not sign that person in.
- **Replay.** Every sign-in starts at the console with a request ID, kept in the cluster's key-value store under a random value in a cookie of the browser that started it, and taken on first use. An answer must name that request ID and arrive within 10 minutes. The assertion's ID goes into a replay list in the same store, so a captured answer sent again, to any instance, is refused. Answers the identity provider starts by itself are refused.
- **Origin and audience.** The answer must be addressed to this console's ACS address and name its entity ID as the audience, so an answer made for another service doesn't sign anyone in here. The cookie that ties an answer to its request is `Secure` and `SameSite=None`, scoped to `/api/auth/saml`, because the answer arrives as a form post from the provider's site; that is why SAML needs HTTPS. The ACS address is the one route that takes a form from another site, and only because the answer is checked as above.
- **Accounts.** SAML never takes over an account of another kind with the same name, and a disabled account stays disabled. Without **Make an account at the first sign-in**, only existing SAML accounts sign in.
- **Metadata.** The console fetches metadata only from the address an administrator saved, never from the server itself or a cloud metadata address, without redirects, at most 1 MB. It does not refresh it on its own, so a provider's new certificate takes effect only when an administrator saves again.
- **Password sign-in off.** Only a super admin can turn password sign-in off, and only after single sign-on worked in their own session, so a typo can't lock everyone out. The way back is the server's command, which needs a shell on the server; it writes an audit entry and mails the super admins, so a quiet change by someone with server access still shows. There is no account that keeps a password while it is off.

### SCIM tokens {#scim}

A SCIM token is an API token of the scope SCIM. It reaches `/scim/v2` and nothing else, no other token reaches `/scim/v2`, and it acts as the account that made it, with the People page's rule for which accounts that account may change.

What someone who stole a SCIM token can do, until it is revoked or expires:

- Make single sign-on accounts. They have no password, so nobody signs in to them without the identity provider vouching for the same user name. Their role is the SAML default role, or Viewer.
- Change the address, name and external ID of single sign-on accounts, deactivate them (which ends their sessions and revokes their API tokens) and delete them, within the token's account's say. A Super admin's SCIM token reaches every single sign-on account but the last Super admin that can sign in.
- Make, rename and delete user groups SCIM made, and put single sign-on accounts into them. A group that an administrator gave panel access rules or device group access then gives that access to whoever the token puts in. This is the way a stolen token can raise someone's access, so it needs an account at the identity provider as well.

What it can't do: sign in, set or change a role, touch password or directory accounts or groups an administrator made, read or change anything outside `/scim/v2`, or make tokens. Every change is in the audit log under the token's account, with the address it came from.

To limit the damage: make the token from the account with the lowest role that covers the accounts it should manage, list the identity provider's addresses under **Allowed addresses** when it has fixed ones, keep the expiry short, and give access rules to groups an administrator made rather than to groups SCIM made when the access matters.

### Tokens

- **API tokens.** The API server signs its tokens with HMAC-SHA256 (JWT). The secret is `JWT_SECRET`, or one the server made at its first start (32 random bytes) and keeps in the database. A token lasts `JWT_EXPIRY_HOURS`, 24 hours by default.
- **Client sign-in tokens.** A RustDesk client that signs in gets a token of 32 random bytes in hex. The server keeps only its SHA-256 hash. The token lasts `CLIENT_SESSION_EXPIRY_DAYS` (7), each use extends it, and it ends `CLIENT_SESSION_MAX_DAYS` (30) after the sign-in at the latest. It belongs to the account and never proves a device.
- **Device tokens.** The server gives a device a token of 32 random bytes in hex when it admits it: an approved registration, a join through an invite, an agent template, or a registration signed with the device's own key. The token is bound to the device ID and kept as a SHA-256 hash with its first 8 characters, on behalf of no account, so deleting an account ends none. It doesn't expire by time; deleting or banning the device, changing its ID or issuing a new token ends it. A signed registration is good for five minutes either side of the server's clock, so a device whose clock is off by more is refused until its clock is right.
- **API keys.** Scripts send a key in the `X-API-Key` header; the server takes it nowhere else, so it doesn't end up in logs and proxies through the URL. The server's own key is 32 random bytes in hex, written to `.api_key` with mode 0600 at the first start when none exists. The database holds API keys as SHA-256 hashes, and also keeps the server's own key itself in `server_config`.

### Client addresses behind a proxy

Rate limits, lockouts and the logs use the client's address. The API and the console read it from `X-Forwarded-For` only when the connection comes from a proxy they trust (`TRUST_PROXY`, and `TRUSTED_PROXIES` for the API), and then take the rightmost entry that is not a trusted proxy. Entries further left are what the client wrote itself and never count.

### The console session

The cookie is `nd.sid`, or `neodesk.sid` when the console is set up for HTTPS. Its value is a random 24-byte ID with an HMAC-SHA256 over it, keyed with the session secret. The session itself is a row in `panel_sessions`; the cookie holds nothing else. The cookie is `HttpOnly` and `SameSite=Lax`. It is `Secure` when the console serves HTTPS, and also when a request came over HTTPS through a reverse proxy the console trusts (`TRUST_PROXY`), which reports it in `X-Forwarded-Proto`. A session ends when it was idle too long or when its absolute lifetime is over; the defaults are on [Hardening](/docs/operations/security#sign-in).

Writes to the console's API, apart from the client and device API, need a CSRF token: 64 random bytes, sent back in the `X-CSRF-Token` header and checked against a cookie that holds the token and the SHA-256 of the token followed by the session secret.

The session secret is `SESSION_SECRET`, or else the file `.session_secret` in the console's data folder. When neither exists the console makes 32 random bytes and saves them there with mode 0600.

## Join and support codes

[Add a computer](/docs/console/add-a-computer) and [Quick support](/docs/console/quick-support) hand out links that carry a code.

- A code is 8 symbols from an alphabet without 0, 1, I, L, O and U, about 39 bits. The server keeps only its SHA-256 hash, in `server_config`, with its kind, expiry and uses left.
- Every route that takes a code (the page data, the package download, the Linux scripts and the redeem) counts against one limit of 20 requests a minute per address. Wrong, expired, used and revoked codes all get the same answer.
- A join code works for 7 days unless its maker chose another lifetime (at most 30 days), for the number of uses it was made with. Its redeem approves the device whatever the join mode and gives the client the server's addresses, its key and a device token.
- A support code works for one hour and once. Its redeem gives NeoDesk Companion a session token, kept as a hash, that opens only that session's routes. The person at the computer has to allow the session on their screen. The app then hands its session password to the server, which keeps it in memory only and gives it once to the account that made the session. The session ends when the app closes, the supporter ends it, or the app stops calling in for 3 minutes.
- The pages and the client warn when the console runs on plain HTTP.

## Secrets the server stores

| Secret | Where | How |
|---|---|---|
| The server's private key | `id_ed25519` | Base64, file mode 0600 |
| The server's API key | `.api_key` and `server_config` | As it is, file mode 0600 |
| The first admin password, when the server made one up | `.admin_credentials` | As it is, file mode 0600 |
| The session secret | `SESSION_SECRET` or `.session_secret` | As it is, file mode 0600 |
| The secret that signs API tokens | `JWT_SECRET` or `server_config` | As it is |
| Client sign-in tokens, device tokens, quick support session tokens | Database | SHA-256 hashes |
| Join, support and pairing codes | `server_config` | SHA-256 hashes |
| Quick support session passwords | Memory only | Given once to the supporter, then forgotten |
| The telemetry keys | Database, table `server_private`, in no backup but the Docker manager's on SQLite | X25519 private keys, AES-256-GCM with the key in `.device_vault_key`. A new one every 7 days, the replaced one is dropped after 14 more; see [The envelope](/docs/development/architecture#the-envelope) |
| The key of the device secrets | `.device_vault_key`, next to `id_ed25519` | 32 random bytes in hex, file mode 0600; made at the first start, in no backup but the Docker manager's |
| Device passwords an organization stores | Database | AES-256-GCM with the key in `.device_vault_key`, sealed for the organization and the device. Rows from before 3.6.0-rc.5, sealed with a key from `ORG_PEER_VAULT_KEY` or else from the secret that signs API tokens, move to the new key at the next start |
| Saved sign-in details (account name and password) | Database | AES-256-GCM with the key in `.device_vault_key`, sealed for the device and the field; see [Saved sign-in](/docs/console/saved-sign-in) |
| Passwords of RDP and VNC targets | Database | AES-256-GCM, with a key from `REMOTE_TARGET_VAULT_KEY`; without that key the server stores none |
| Two-factor secrets | Database | As they are |
| The LDAP bind password and the OIDC client secret | `server_config` | As they are; the API answers with a mask instead |

The database itself is not encrypted. Treat it, the env file and every backup as secrets; see [Backup and restore](/docs/operations/backup).

## Audit trail

The server's events (sign-ins, refused registrations, sessions allowed and denied, changes to devices, accounts and settings) and the console's own audit log are kept in the database for 90 days, or as long as the retention under **Settings**, **Integrations & mail**, **Log forwarding** says. Each audit log entry is sealed into a hash chain that `neodesk audit verify` checks, and can go to a SIEM as it is written; see [Activity and audit log](/docs/console/activity#hash-chain) and [Forwarding to a SIEM](/docs/operations/siem-forwarding). Each server event names the account or API key that acted, or the client's address where no account acted, as for a sign-in or a device. `AUDIT_LOG_FILE` also appends the server's events to a file.

## Releases

Each release has a manifest of its binaries and their SHA-256 sums, signed with an Ed25519 key whose public half is compiled into the server. The updater and the installers refuse a release without a valid signature and check each binary's SHA-256 (the installers skip both only with `--skip-verify` or `-SkipVerify`), and `neodesk-server verify-release` checks a downloaded binary by hand. The same key signs the client's releases: the release cache uses one only when its `SHA256SUMS` carries a valid signature, and checks each package against it. See [What a release holds](/docs/development/releasing#what-a-release-holds).

## Gaps that remain

- The audit trail can be changed by whoever can write to the database; nothing chains or signs the entries.
- Two-factor secrets, the LDAP bind password and the OIDC client secret are stored unencrypted.
- Messages to the ID server over UDP are never encrypted, and neither are TCP messages from clients that skip the key exchange while TLS is off.
- The console speaks plain HTTP on its port, 3375 by default, unless it serves HTTPS itself or sits behind a reverse proxy with TLS.
