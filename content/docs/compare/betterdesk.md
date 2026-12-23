---
title: NeoDesk and BetterDesk compared
description: NeoDesk started as a fork of BetterDesk. What the two share, where they differ, what BetterDesk does better, and what moving over involves.
order: 7
og: comparison
product: BetterDesk
logo: betterdesk.webp
---

BetterDesk is a self-hosted server for the RustDesk client by UNITRONIX, with
a Go server and a Node.js web console. NeoDesk started as a fork of BetterDesk
and has been an independent project since 23 November 2026. Most of what
NeoDesk is today began as BetterDesk's work, and UNITRONIX still holds the
copyright NeoDesk's NOTICE.md names. So the two share a lot: one Go binary in
place of hbbs and hbbr, the client API for the stock RustDesk client, LDAP and
OIDC, organizations, NeoDesk Viewer in the browser, MeshAgent devices, RDP and VNC hosts
and CDAP. This page lists where they differ. Every fact about BetterDesk comes
from its own repository, wiki pages, changelog and releases, read on
29 November 2026 and listed under [Sources](#sources).

## Who each one suits

**BetterDesk** suits you when you want the original project and its
maintainer, a shell on the server and file editing inside the console, the
Commercial Grant that lets sponsors keep their own patches private, or a server
on FreeBSD, which it lists as experimental.

**NeoDesk** suits you when you want one Go binary with the console built in and
no Node.js on the server, updates that only install signed releases, HTTPS
from the Linux and Windows installers, Kubernetes, and support links that install nothing on the
other person's computer. It also suits you when a stolen admin session must not
give anyone a shell or write access to files on the server.

## The facts side by side

| | NeoDesk | BetterDesk |
|---|---|---|
| License | AGPL-3.0. Older BetterDesk tags in the repository keep the license they were published under | AGPL-3.0 from v3.4.0. v3.3.x and earlier stay under Apache 2.0 |
| Copyright | UNITRONIX, as NOTICE.md names it | UNITRONIX (Krzysztof Nienartowicz) |
| Price | Free | Free. Funded through GitHub Sponsors and Buy Me a Coffee |
| Commercial grant | None | For GitHub Sponsors at $50 a month or more, and Honorary Supporters |
| Newest stable release | 3.6.0, 29 November 2026 | v3.6.0, 29 November 2026 |
| Server | One Go binary: ID server, relay, client API and web console in one process | One Go binary for ID server and relay, plus a Node.js web console (Node.js 22) |
| Web console | A Svelte app built into the binary. Port 3375; the Linux and Windows installers add HTTPS on 5443 | Node.js, on port 5000, plain HTTP unless you set up TLS. Its docs say not to expose 5000 to the internet |
| Install | Docker, Linux with systemd (x86-64, arm64, armv7), 64-bit Windows, Kubernetes with a Helm chart or manifests. The installers download a release | Docker (one all-in-one container, or the older two-container layout), a script from a git clone on Linux, a PowerShell script on Windows. FreeBSD as experimental, built by hand |
| Release signatures | The server's updater and the Linux installer refuse a release without a valid signature | The console's updater requires a signed manifest only when a key is set or `UPDATE_REQUIRE_SIGNED_MANIFEST=true` |
| Database | SQLite or PostgreSQL | SQLite by default, or PostgreSQL |
| Sign-in | Password with authenticator codes, LDAP or Active Directory, OIDC. Directory and OIDC accounts also sign in to the stock RustDesk client | Password with authenticator codes, an optional code by e-mail, LDAP or Active Directory, OIDC. LDAP and OIDC also work in the stock RustDesk client |
| Own desktop client | NeoDesk Desktop for Windows, macOS and Linux, a fork of the RustDesk client. NeoDesk Companion for the computers you support joins your server from an invite link | BetterDesk Client 1.5.0 for Windows, macOS and Linux, a fork of the RustDesk client. Its Tauri management and agent apps are alpha |
| Help without setup | Quick support: a link that works once for one hour. The person runs NeoDesk Companion and clicks **Allow**; nothing gets installed | The Support Agent, an incoming-only app the person runs, which an operator pairs with a one-time code |
| What connects | The stock RustDesk client, NeoDesk Desktop and NeoDesk Companion, the unmodified MeshAgent, RDP and VNC hosts, CDAP devices | The stock RustDesk client, BetterDesk's client and Support Agent, MeshAgent, RDP and VNC hosts, CDAP devices |
| Remote desktop in the browser | Yes, with file transfer both ways and recording to a WebM file | Yes, with recording to a WebM file. Its changelog lists file transfer in the browser |
| Shell on the server in the console | No | Yes: a Terminal tab under Server Management, for the super admin and server admin roles |
| Files on the server in the console | Read only: browse and view | Browse, read, write, create folders, rename and delete |
| Languages | 26 | 26 |
| Support | Free help on Discord and GitHub; paid support on request at support@neode.sk | Discord, GitHub Issues and Discussions |

## What BetterDesk does better

- **It is the original.** UNITRONIX started BetterDesk in 2025, holds the
  copyright, and has the longer release history. NeoDesk builds on that work.
- **A shell and file editing in the console.** BetterDesk's Server Management
  page has a Terminal tab with a shell on the server, and its file browser can
  write, rename and delete files. NeoDesk removed the Terminal and made its
  Files tab read-only; see [Server status](/docs/operations/server-status#files).
  If you run your server from the console, BetterDesk does more there.
- **The Commercial Grant.** Sponsors at $50 a month or more can keep private
  patches unpublished, which the AGPL alone doesn't allow for a network
  service. NeoDesk offers no such grant: only UNITRONIX can grant one, for code
  it holds the rights to.
- **A sign-in code by e-mail.** BetterDesk 3.6.0 added an optional code sent by
  e-mail after the password, on top of authenticator codes. NeoDesk's docs
  don't describe one.
- **FreeBSD.** BetterDesk has an experimental FreeBSD path with an example
  rc.d script. NeoDesk runs on Linux, Windows, Docker and Kubernetes.

## What NeoDesk does differently

- **No Node.js.** The console is a Svelte app built into the same Go binary as
  the ID server and relay, so a running server needs no Node.js and runs as
  one process; see [Introduction](/docs/getting-started/introduction#what-it-is-made-of).
- **Signed releases only.** The server's updater checks each release's
  signature against a key built into the server and refuses one without it,
  and so does the Linux installer; see [Updating](/docs/operations/updating).
  The client downloads the console serves are checked too.
- **HTTPS and a one-line install.** The Linux and Windows installers download
  a release and give the console HTTPS on 5443 with their own certificate. In
  Docker, `--domain` gets a certificate from Let's Encrypt; see
  [Install with Docker](/docs/getting-started/docker#https-with-lets-encrypt).
  There is also a Helm chart for [Kubernetes](/docs/getting-started/kubernetes).
- **A smaller attack surface in the console.** There is no shell on the server,
  and the server's files can only be read. A stolen admin session can't open a
  shell or change files on the server through the console.
- **Its own apps and joining by link.** [Add a computer](/docs/console/add-a-computer)
  makes an invite link that installs NeoDesk Companion and joins the computer,
  already approved. [Quick support](/docs/console/quick-support) makes a link
  that works once for one hour: the person downloads NeoDesk Companion, clicks
  **Allow**, and nothing gets installed. The stock RustDesk client keeps
  working as before; [RustDesk compatibility](/docs/development/rustdesk-compatibility#what-needs-neodesks-apps)
  lists what needs NeoDesk's apps.
- **Docs on the website.** NeoDesk's documentation lives at docs.neode.sk, in
  English and German, with screenshots of the console.

NeoDesk is the younger project, and its first stable release is 3.6.0. Since the split, features that land in BetterDesk don't come to
NeoDesk by themselves, and the other way round.

## License and cost

Both are free and under the AGPL-3.0: you may use, change and run them, for
commercial work too, and if you change them and offer them as a network
service, you share your changes with the people who use it. BetterDesk is
funded through GitHub Sponsors and Buy Me a Coffee. Its sponsors at $50 a month
or more, and its Honorary Supporters, can get the Commercial Grant: it allows
private deployment patches and modified builds for internal or client use, but
not reselling BetterDesk as a standalone product. NeoDesk sponsors BetterDesk
and is listed in BetterDesk's README as a Bronze Sponsor.

NeoDesk has no paid version and no grant of its own. Help is free on the
[NeoDesk Discord](https://discord.gg/nwERSawufr) and in the
[discussions on GitHub](https://github.com/neodeskapp/neodesk/discussions);
paid support and help with a setup are available on request at
[support@neode.sk](mailto:support@neode.sk). See
[License](/docs/project/license) for the license history the two share.

## Move from BetterDesk to NeoDesk

NeoDesk's docs have no guide for moving a BetterDesk install, and NeoDesk has
no tool that imports BetterDesk's database or settings. When BetterDesk became
NeoDesk, the project made a clean break with no migration of old installs.
Plan for a fresh install and keep these points in mind:

- **The key.** BetterDesk keeps its key pair in `id_ed25519` and
  `id_ed25519.pub`, the same files RustDesk's server uses. NeoDesk reads
  RustDesk's key files as they are, and the
  [move guide for a RustDesk server](/docs/getting-started/migrate-from-rustdesk)
  shows where to put them. The docs don't cover a BetterDesk key, so try it
  with one test client before you move everyone. Without the old key, every
  client needs the new one; see [why the key file matters](/docs/operations/backup#why-the-key-file-matters).
- **The address and ports.** NeoDesk needs the same ports for clients, so stop
  BetterDesk first. The console moves from port 5000 to 3375, and 5443 for
  HTTPS on Linux and Windows. Check the four values on the console's home
  page (ID server, relay server, API server and key) against what your
  clients have.
- **Everything else starts empty.** Set up users, roles, organizations,
  address books, policies and sign-in again in the console. BetterDesk's
  audit log and history stay with BetterDesk.
- **Devices join again.** Each client joins as a new device. In the Managed
  mode it waits for approval, or you switch to Open while the clients come
  back; see [Let the clients back in](/docs/getting-started/migrate-from-rustdesk#let-the-clients-back-in).
- **BetterDesk's own apps.** NeoDesk's docs describe the stock RustDesk client
  and NeoDesk's apps, not BetterDesk's client or Support Agent. Give those
  computers NeoDesk Companion with [Add a computer](/docs/console/add-a-computer),
  or the stock RustDesk client.

BetterDesk is a project of UNITRONIX. NeoDesk is a separate project and is not run or
endorsed by UNITRONIX.

## Sources

Every page below was read on 29 November 2026.

- [BetterDesk README](https://github.com/UNITRONIX/BetterDesk): a Go server
  plus a Node.js web console, the console on port 5000 over plain HTTP, the
  install commands, the all-in-one Docker container as the recommended setup,
  the Tauri apps as alpha, AGPL-3.0 with the optional Commercial Grant,
  GitHub Sponsors and Buy Me a Coffee, NeoDesk as Bronze Sponsor, and the
  support channels.
- [BetterDesk v3.6.0 release](https://github.com/UNITRONIX/BetterDesk/releases/tag/v3.6.0):
  the release date, the optional sign-in code by e-mail, Let's Encrypt for
  Docker, and the server binaries for Linux and Windows.
- [BetterDesk LICENSE](https://github.com/UNITRONIX/BetterDesk/blob/main/LICENSE):
  the copyright holder, AGPL-3.0 from v3.4.0 and Apache 2.0 for v3.3.x and
  earlier.
- [BetterDesk wiki source, Licensing](https://github.com/UNITRONIX/BetterDesk/blob/main/docs/wiki/Licensing.md):
  who gets the Commercial Grant and what it allows.
- [BetterDesk wiki source, Home](https://github.com/UNITRONIX/BetterDesk/blob/main/docs/wiki/Home.md):
  the stock RustDesk client and the Support Agent for production, the Tauri
  apps as alpha, and the ports.
- [BetterDesk wiki source, Installation](https://github.com/UNITRONIX/BetterDesk/blob/main/docs/wiki/Installation.md):
  the install platforms, Node.js 22, FreeBSD as experimental, PostgreSQL, and
  keeping port 5000 off the internet.
- [BetterDesk wiki source, Docker](https://github.com/UNITRONIX/BetterDesk/blob/main/docs/wiki/Docker.md):
  the image layouts, and `id_ed25519` and `id_ed25519.pub` as the server's key
  files.
- [BetterDesk wiki source, Web Console](https://github.com/UNITRONIX/BetterDesk/blob/main/docs/wiki/Web-Console.md):
  26 languages and the console's pages.
- [BetterDesk wiki source, Web Remote](https://github.com/UNITRONIX/BetterDesk/blob/main/docs/wiki/Web-Remote.md):
  recording to WebM in the Viewer.
- [BetterDesk changelog](https://github.com/UNITRONIX/BetterDesk/blob/main/CHANGELOG.md):
  file transfer in the Viewer.
- [BetterDesk wiki source, OIDC SSO](https://github.com/UNITRONIX/BetterDesk/blob/main/docs/wiki/OIDC-SSO.md)
  and [LDAP / Active Directory](https://github.com/UNITRONIX/BetterDesk/blob/main/docs/wiki/LDAP-AD.md):
  sign-in for the console and the stock RustDesk client.
- [BetterDesk wiki source, BetterDesk Agents](https://github.com/UNITRONIX/BetterDesk/blob/main/docs/wiki/Client-Generator.md):
  the incoming-only Support Agent and pairing with a one-time code.
- [BetterDesk wiki source, MeshAgent](https://github.com/UNITRONIX/BetterDesk/blob/main/docs/wiki/MeshAgent.md),
  [RDP and VNC targets](https://github.com/UNITRONIX/BetterDesk/blob/main/docs/features/RDP_VNC_REMOTE_TARGETS.md)
  and [CDAP](https://github.com/UNITRONIX/BetterDesk/blob/main/docs/wiki/CDAP.md):
  the other kinds of device.
- [BetterDesk server management routes](https://github.com/UNITRONIX/BetterDesk/blob/main/web-nodejs/routes/server-management.routes.js)
  and [terminal proxy](https://github.com/UNITRONIX/BetterDesk/blob/main/web-nodejs/services/serverTerminalProxy.js):
  the Terminal tab, who may open it, and the file write, rename and delete
  actions.
- [BetterDesk update signature check](https://github.com/UNITRONIX/BetterDesk/blob/main/web-nodejs/lib/updateManifestSignature.js):
  when the console's updater requires a signed manifest.
- [BetterDesk-Client releases](https://github.com/UNITRONIX/BetterDesk-Client/releases):
  BetterDesk Client 1.5.0 of 8 November 2026 for Windows, macOS and Linux, a
  fork of the RustDesk client under the AGPL-3.0.
