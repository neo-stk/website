---
title: NeoDesk and Splashtop compared
description: A self-hosted alternative to Splashtop. How NeoDesk and Splashtop differ in hosting, plans, sign-in and platforms, and how to move over.
order: 8
seoTitle: Free self-hosted Splashtop alternative: NeoDesk compared
og: comparison
product: Splashtop
icon: desktop_windows
---

Splashtop is a remote access and remote support service: Splashtop runs the
servers, and you buy a yearly subscription. A separate product, Splashtop
On-Prem, puts a gateway on your own network. NeoDesk is a server you run
yourself, open source under the AGPL-3.0, that the RustDesk client and
NeoDesk's own apps connect to. Every fact about Splashtop on this page comes
from Splashtop's own pages, read on 29 November 2026 and listed under
[Sources](#sources).

## Who each one suits

**Splashtop** suits you when you don't want to run a server and want a low
price for a few users, when you need high frame rates and full color for
design or video work, when you control computers from Chromebooks, iPads or
Android devices, or when you need a vendor that is audited against ISO 27001
and SOC 2.

**NeoDesk** suits you when the server should run on your own machine or in
your own data center without buying a top plan first, when you want directory
sign-in on every install, or when you want no licensing per user, per
technician or per computer.

## The facts side by side

| | NeoDesk | Splashtop |
|---|---|---|
| Who runs the servers | You | Splashtop, on AWS, Google Cloud and Oracle Cloud. Separate infrastructures for the US, the EU (in Germany) and select customers in Oceania. Sessions run through Splashtop's relay servers, end-to-end encrypted between the two devices |
| Own servers | The whole server is yours | Splashtop On-Prem: a gateway you install in your DMZ or behind your firewall. Price on request |
| License | AGPL-3.0 | Paid subscriptions, and a free trial |
| Price | Free | Remote Access from $6 a month (Solo, billed annually at $72), as Splashtop's pricing page shows on 29 November 2026 |
| Billing | None | Yearly only, prepaid and not refundable. Subscriptions renew automatically. Orders made through Splashtop's sales staff need written notice at least 30 days before renewal |
| Users and computers | No limit set by a license | Per license. Solo: 1 user and 2 computers. Pro and Performance: 10 computers per user license. Remote Support SOS: 10 users per license, one of them in a session at a time |
| Two-factor sign-in | Yes | Yes, with an authenticator app. The team owner can require it for everyone |
| Directory and single sign-on | LDAP and Active Directory, and OIDC, on every install | Enterprise only: SAML 2.0 and OpenID Connect, with SCIM or just-in-time provisioning. On-Prem: SAML 2.0 with Entra ID, Okta, Ping or on-premises Active Directory, and SCIM |
| Audit | The console's audit log and the server's events, kept 90 days or as long as you set, and sent to a SIEM over syslog | Session and file transfer logs for 90 days, team management history for three years, CSV export of 12 months. SIEM export and an API on Enterprise |
| Help without setup | A quick support link and a small app that installs nothing | SOS: the person downloads and runs an app, nothing to install first. Screen sharing by web link |
| Recording sessions | In NeoDesk Viewer, which runs in the browser, as a WebM file | Pro and up, stored on the technician's computer. Enterprise adds cloud recording, kept 90 days |
| Remote desktop in the browser | The Viewer, on desktop and tablet browsers | Not listed. You connect with the Splashtop Business app |
| Phones and tablets | Phones control through the RustDesk app. The Viewer runs on tablets | The Business app on iOS and Android, on every plan. Attended sessions to iOS and Android devices on Remote Support. Unattended access to Android on Enterprise |
| Computers it reaches | Devices with the RustDesk client, NeoDesk Desktop on Windows, macOS and Linux, the MeshAgent, and RDP and VNC hosts | The Streamer runs on Windows, macOS, Linux, Chromebook and Android. RDP, VNC and SSH without an agent through Splashtop Connector, on Enterprise and On-Prem |

## What Splashtop does better

- **No server to run.** Splashtop runs the infrastructure, with relay servers
  on every continent. With NeoDesk you install, update and back up the
  server, and relayed sessions use your bandwidth.
- **Streaming quality.** Splashtop lists 4K at up to 60 frames per second on
  every plan, and on Performance 4:4:4 color, up to 240 frames per second,
  high-fidelity audio, USB redirection and Wacom pen support. NeoDesk's docs
  make no such claims.
- **Apps for every device you control from.** The Business app runs on
  Windows, macOS, Linux, Chromebook, iOS and Android. NeoDesk has no app for
  phones; phones use the RustDesk app, and RustDesk's docs say an iPhone or
  iPad can't be controlled remotely.
- **User provisioning.** Enterprise and On-Prem provision users through SCIM.
  NeoDesk signs people in through OIDC or LDAP and makes their account at the
  first sign-in, but has no SCIM.
- **Audits and compliance.** Splashtop says it undergoes annual ISO/IEC 27001
  and SOC 2 audits and holds SOC 2 Type 2 and SOC 3. With NeoDesk, those
  checks fall to whoever runs the server.

## What NeoDesk does differently

- **Your server.** The ID server, the relay and the console run where you put
  them. NeoDesk sends no analytics, crash reports or usage data;
  [Privacy](/docs/project/privacy) lists every host the server contacts.
- **No seats, technicians or computer counts.** Add as many accounts and
  devices as you need. [Users and roles](/docs/people/users-and-roles) decide
  what each person may do and which devices they see.
- **Sign-in from your directory on every install.**
  [LDAP and Active Directory](/docs/people/ldap) and [OIDC](/docs/people/oidc)
  sign people in to the console and to the RustDesk client. At Splashtop,
  single sign-on needs Enterprise or On-Prem.
- **Remote desktop in the browser.** The
  [Viewer](/docs/console/remote-in-browser) opens a session from the
  console, with no app on the operator's computer.
- **RDP and VNC on every install.** [RDP and VNC hosts](/docs/console/remote-targets)
  open in the Viewer without an agent on them.
- **The audit log in your SIEM on every install.** Every audit entry and
  sign-in goes to a SIEM over syslog, as JSON or CEF, and the audit log is
  kept as long as you set, up to ten years; see
  [Forwarding to a SIEM](/docs/operations/siem-forwarding). Splashtop sends
  logs to a SIEM on Enterprise.

## License and cost

Splashtop sells yearly subscriptions only, in US dollars. Every purchase is
prepaid and not refundable, also when you cancel early. Subscriptions renew
automatically until you turn off auto-renewal in your Splashtop account. If
you bought through Splashtop's sales staff, you send written notice to
sales@splashtop.com at least 30 days before renewal. The free trial is fully
functional and needs no credit card.

Remote Access, as Splashtop's pricing page shows on 29 November 2026:

| Plan | Price | Includes |
|---|---|---|
| Solo | $6 a month, billed annually at $72 | 1 user, 2 computers. Unattended access and file transfer |
| Pro | $8.25 a month per user, billed annually at $99 | 10 computers per user license. Adds role management, multi-monitor and session recording |
| Performance | $13 a month per user, billed annually at $149 | 10 computers per user license. Adds 4:4:4 color, up to 240 frames per second, high-fidelity audio and USB redirection |
| Enterprise | On request | Adds single sign-on, SIEM logging, cloud recording, an API and unattended access to Android |

Remote Support SOS starts at $22 a month per concurrent technician license,
billed annually at $259 or $399. Each license covers 10 users, unlimited
attended devices, and either 10 or 300 unattended computers; the page doesn't
say which price goes with which option. Remote Support Enterprise and
Splashtop On-Prem are priced on request.

NeoDesk costs nothing. You may use, change and run it, for commercial work
too. If you change it and offer it as a network service, you share your
changes with the people who use it. There is no paid version. Help is free on the
[NeoDesk Discord](https://discord.gg/nwERSawufr) and in the
[discussions on GitHub](https://github.com/neodeskapp/neodesk/discussions);
paid support and help with a setup are available on request at
[support@neode.sk](mailto:support@neode.sk). See
[Price and support](/docs/project/license#price-and-support).

## Move from Splashtop to NeoDesk

NeoDesk imports nothing from Splashtop, so you set the devices up again:

1. Install the server with [Docker](/docs/getting-started/docker), on
   [Linux](/docs/getting-started/linux) or on [Windows](/docs/getting-started/windows),
   and put the console behind [TLS](/docs/operations/reverse-proxy-tls).
2. Roll out a client. [Set up many computers at once](/docs/getting-started/connect-a-client/many-computers)
   covers an invite link that installs NeoDesk Companion on many computers, and
   a Windows script that sets up the stock RustDesk client.
3. For access when nobody is at a computer, set a permanent password on it;
   see [Unattended access](/docs/console/unattended-access).
4. For one-off help, send a [quick support](/docs/console/quick-support) link.
5. Turn off auto-renewal under Subscriptions in your Splashtop account before
   the term ends. If you bought through Splashtop's sales staff, send written
   notice at least 30 days before renewal.

Splashtop is a trademark of its owner. NeoDesk is not affiliated with
Splashtop.

## Sources

Every page below was read on 29 November 2026.

- [splashtop.com, Remote Access pricing](https://www.splashtop.com/pricing/remote-access):
  plans, prices, computers per license, the features of each plan, mobile
  apps, annual billing only and the free trial.
- [splashtop.com, Remote Support pricing](https://www.splashtop.com/pricing/remote-support):
  SOS prices, users and computers per license, the features of SOS and
  Enterprise, and yearly billing.
- [splashtop.com, Remote Access product page](https://www.splashtop.com/products/remote-access):
  4K at 60 frames per second on every plan, and what Performance adds.
- [splashtop.com, On-Prem](https://www.splashtop.com/products/on-prem): the
  gateway in your DMZ or private network, SAML 2.0, SCIM, central recordings
  and Splashtop Connector, with the price on request.
- [splashtop.com, Business downloads](https://www.splashtop.com/downloads/business):
  the platforms of the Business app and the Streamer.
- [splashtop.com, security](https://www.splashtop.com/security): TLS and
  256-bit AES, optional two-factor authentication, and the identity providers
  for single sign-on.
- [splashtop.com, Cloud Products Security Overview (PDF, updated 17 April 2026)](https://www.splashtop.com/api/assets/2WcfKvs6YRyWhNu6mxUVFl/Splashtop%20Cloud%20Security.pdf):
  the three infrastructures and where they are, the relay servers and the
  end-to-end tunnel, SSO with SAML 2.0 and OpenID Connect, SCIM and JIT,
  two-step verification, log retention, recording, SOS without
  pre-installation, and the ISO 27001 and SOC audits.
- [splashtop.com, terms of sale](https://www.splashtop.com/legal/terms-of-sale):
  automatic renewal, prepaid and nonrefundable purchases, and the 30 days'
  written notice for orders through sales staff.
- [rustdesk.com, client docs](https://rustdesk.com/docs/en/client/): iOS
  can't be controlled remotely.
