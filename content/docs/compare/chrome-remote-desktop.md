---
title: NeoDesk and Chrome Remote Desktop compared
description: Chrome Remote Desktop is Google's free remote access in Chrome. How it differs from NeoDesk in servers, accounts, teams and support, and how to move over.
order: 9
og: comparison
product: Chrome Remote Desktop
logo: chrome-remote-desktop.svg
---

Chrome Remote Desktop is a free service from Google: a host program runs on
each computer, you connect from Chrome or from Google's apps for Android and
iOS, and Google's servers set up the connection. NeoDesk is a server you run
yourself, open source under the AGPL-3.0, that the RustDesk client and
NeoDesk's own apps connect to. Every fact about Chrome Remote Desktop on
this page comes from Google's own pages, read on 29 November 2026 and listed
under [Sources](#sources).

## Who each one suits

**Chrome Remote Desktop** suits you when you reach a few computers of your own
or help someone now and then, when everyone involved has a Google Account and
Chrome, and when you don't want to run a server. It also suits you when your
organization already manages Chrome and ChromeOS devices in the Google Admin
console.

**NeoDesk** suits you when a team shares access to many computers, when the
server and the session data should stay on your own machine, or when you want
accounts, roles and an audit log for every device in one place.

## The facts side by side

| | NeoDesk | Chrome Remote Desktop |
|---|---|---|
| What it is | A server you run, and the RustDesk client or NeoDesk Desktop on each computer | A Google service: a host program on each computer, and Chrome or Google's apps to connect from |
| Who runs the servers | You | Google. Connections use WebRTC and Google's infrastructure, and Google's relay servers when a direct connection isn't possible. Google's pages describe no way to run the servers yourself |
| Accounts | Accounts in the console, with two-factor sign-in, LDAP and Active Directory, and OIDC | A Google Account. Each computer set up for remote access is registered to the Google Account that set it up |
| Computers it reaches | Devices with the RustDesk client, NeoDesk Desktop on Windows, macOS and Linux, the MeshAgent, and RDP and VNC hosts | Windows, Mac and Linux, on Linux as a 64-bit Debian package. ChromeOS devices through remote support, and for admins from the Google Admin console |
| Where you connect from | The RustDesk client, NeoDesk Desktop and NeoDesk Viewer, which runs in the browser. Phones control through the RustDesk app. The Viewer runs on tablets | Chrome on a computer, and the apps for Android and iOS, which control computers |
| Access when nobody is there | A permanent password on the device, which the server can hand to your team without showing it | Remote Access with a PIN, or with a paired client that skips the PIN. By default only the owner of the computer can connect |
| Help for the person at the screen | A quick support link and a small app that installs nothing | Remote Support: the person installs Chrome Remote Desktop and sends a code that works once. They confirm every 30 minutes that sharing goes on |
| Teams | A device list, users and roles, and shared address books for everyone on the server | Each person sees the computers set up under their account. Google's pages describe no shared device list for a team |
| Files and clipboard | File transfer, the clipboard and sound, which client features turn on or off per user and group | File transfer in Remote Access sessions, not in Remote Support. Clipboard sync in both. Admins can turn either off with a policy |
| Hiding the screen | Privacy mode, which client features can turn off | Curtain mode, set by policy, on Windows Professional, Ultimate, Enterprise and Server. Not on macOS Big Sur or later |
| Audit | The console's audit log and the server's events, with records of connections and file transfers | Admin sessions to ChromeOS devices appear in the Admin audit log. Google's pages describe no audit log for Windows, Mac or Linux hosts |
| Data sent elsewhere | None: the code sends no analytics, crash reports or usage data | Google collects anonymized data about network delays and how long sessions last |

## What Chrome Remote Desktop does better

- **Free and nothing to run.** Google runs the servers and the relays. You
  install the host, pick a PIN and connect. With NeoDesk you install, update
  and back up the server, and relayed sessions use your bandwidth.
- **Works from any Chrome.** On a computer you connect from the browser at
  remotedesktop.google.com without installing a client. NeoDesk Viewer
  runs in the console on your server.
- **Google keeps it up to date.** Google runs and updates the service and its
  servers. With NeoDesk, keeping the server up to date falls to whoever runs
  it; see [Updating](/docs/operations/updating).
- **Phones control from Google's own apps.** Chrome Remote Desktop has apps
  for Android and iOS. With NeoDesk, phones use the RustDesk app.
- **ChromeOS fleets.** Admins start shared or private sessions to managed
  ChromeOS devices, kiosks included, from the Google Admin console, and those
  sessions land in the Admin audit log. NeoDesk's docs don't cover ChromeOS
  devices as hosts.

## What NeoDesk does differently

- **Your server.** The ID server, the relay and the console run where you put
  them, and session traffic doesn't pass through a vendor.
  [Privacy](/docs/project/privacy) lists every host the server contacts.
- **Computers belong to the team.** The [device list](/docs/console/devices),
  [users and roles](/docs/people/users-and-roles) and
  [organizations](/docs/people/organizations) decide who sees and reaches
  which computer. In Chrome Remote Desktop a computer for remote access belongs
  to one Google Account, and by default only that account connects.
- **Sign-in from your directory.** [LDAP and Active Directory](/docs/people/ldap)
  and [OIDC](/docs/people/oidc) sign people in to the console and to the
  RustDesk client, so nobody needs a Google Account.
- **Help without an install.** A [quick support](/docs/console/quick-support)
  link works once for an hour, and the person runs a small app that installs
  nothing. In Chrome Remote Desktop the person who gets help installs the
  host first.
- **One audit log for every device.** The [audit log](/docs/console/activity)
  covers all computers, with records of connections and file transfers.
- **RDP and VNC.** [RDP and VNC hosts](/docs/console/remote-targets) open in
  the Viewer without an agent on them.

## License and cost

Chrome Remote Desktop is free. Google's listing in the Chrome Web Store
describes it as "Free Remote Support and Remote Access from your Chrome
browser", and Google's help and admin pages name no paid plan. In Google's
documentation for managed ChromeOS devices, Chrome Remote Desktop is an
Optional Service: Google's Terms of Service and Privacy Policy apply to it,
not data processor mode. Organizations with Google accounts turn it on or off
for their users in the Google Admin console.

NeoDesk costs nothing. You may use, change and run it, for commercial work
too. If you change it and offer it as a network service, you share your
changes with the people who use it. There is no paid version. Help is free on the
[NeoDesk Discord](https://discord.gg/nwERSawufr) and in the
[discussions on GitHub](https://github.com/neodeskapp/neodesk/discussions);
paid support and help with a setup are available on request at
[support@neode.sk](mailto:support@neode.sk). See
[Price and support](/docs/project/license#price-and-support).

## Move from Chrome Remote Desktop to NeoDesk

NeoDesk imports nothing from Chrome Remote Desktop, so you set the computers
up again:

1. Install the server with [Docker](/docs/getting-started/docker), on
   [Linux](/docs/getting-started/linux) or on [Windows](/docs/getting-started/windows),
   and put the console behind [TLS](/docs/operations/reverse-proxy-tls).
2. Roll out a client. [Set up many computers at once](/docs/getting-started/connect-a-client/many-computers)
   covers an invite link that installs NeoDesk Companion on many computers, and
   a Windows script that sets up the stock RustDesk client.
3. For access when nobody is at a computer, set a permanent password on it;
   see [Unattended access](/docs/console/unattended-access).
4. For one-off help, send a [quick support](/docs/console/quick-support) link.
5. Turn Chrome Remote Desktop off on each computer: choose **Disable remote
   connections** next to it at remotedesktop.google.com/access, then remove
   Chrome Remote Desktop under Programs in the Control Panel on Windows, or
   with the Chrome Remote Desktop Host Uninstaller on a Mac.

Google, Chrome and Chrome Remote Desktop are trademarks of Google LLC. NeoDesk
is not affiliated with Google.

## Sources

Every page below was read on 29 November 2026.

- [remotedesktop.google.com](https://remotedesktop.google.com/): WebRTC and
  Google's infrastructure, Access my computer and Share my screen, and
  connecting from a computer, Android or iOS.
- [support.google.com, access another computer with Chrome Remote Desktop](https://support.google.com/chrome/answer/1649523):
  the host platforms and the Linux package, Remote Access with a PIN, Remote
  Support with a one-time code and the 30-minute confirmation, the email
  address shown to the person sharing, the firewall ports, the anonymized
  data Google collects, and how to remove access.
- [support.google.com, the same page for Android](https://support.google.com/chrome/answer/1649523?co=GENIE.Platform%3DAndroid):
  the app for phones and tablets, which controls computers.
- [support.google.com, control use of Chrome Remote Desktop](https://support.google.com/chrome/a/answer/2799701):
  turning it on or off in the Google Admin console, limiting it to the local
  network or a VPN, blocking it, and curtain mode with its Windows editions
  and the end on macOS Big Sur.
- [support.google.com, remotely connect to ChromeOS devices](https://support.google.com/chrome/a/answer/9547497):
  shared and private sessions from the Admin console, file transfer on
  kiosks, and the Admin audit log.
- [support.google.com, Chrome Remote Desktop data processing](https://support.google.com/chrome/a/answer/13851771):
  remote support for ChromeOS devices, Chrome Remote Desktop as an Optional
  Service, and the data it processes.
- [chromeenterprise.google, policy list](https://chromeenterprise.google/policies/):
  the RemoteAccessHost policies, among them RemoteAccessHostClientDomainList
  (only the host owner connects for remote access by default),
  RemoteAccessHostAllowFileTransfer (no file transfer in remote assistance),
  RemoteAccessHostClipboardSizeBytes, RemoteAccessHostAllowRelayedConnection,
  RemoteAccessHostAllowClientPairing, RemoteAccessHostMatchUsername (the Google
  Account registered as host owner) and RemoteAccessHostRequireCurtain.
- [chromewebstore.google.com, Chrome Remote Desktop](https://chromewebstore.google.com/detail/chrome-remote-desktop/inomeogfingihgjfjlpeplalcfajhgai):
  "Free Remote Support and Remote Access from your Chrome browser".
