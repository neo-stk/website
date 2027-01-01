---
title: Privacy
description: What NeoDesk keeps on your server and what NeoDesk Desktop keeps on your computer, what the app sends, and every host they contact, and when.
order: 2
icon: privacy_tip
---

NeoDesk runs on a machine you control. The project runs no service that receives your devices, accounts or sessions, and the code sends no analytics, crash reports or usage data to anyone. This page covers the server first and then [NeoDesk Desktop](#desktop), the app on your computer: what each keeps, what it sends, and every host it contacts. The part about the server describes the code of NeoDesk {{VERSION}} from [neo-stk/neodesk](https://github.com/neo-stk/neodesk); other builds may differ.

## What stays on your server

The database, a SQLite file or PostgreSQL, holds:

- devices: the ID, IP address, host name, operating system, client version, when the device was last online, and its notes and tags
- accounts: user name, email address, display name, password hash, role, two-factor secret and last sign-in
- the address books that RustDesk clients sync
- device metrics (CPU, memory and disk use), the console's audit log, the server's events, and records of connections and file transfers
- the messages sent in **Chat**

The server stores chat messages as they were written. They are not end-to-end encrypted, so anyone who can read the database can read them, and the hourly clean-up doesn't delete them.

The console also keeps files in its data folder, such as uploaded pictures and fonts, chat files and its own backups. [Backup and restore](/docs/operations/backup#what-to-back-up) lists every file for each install type, and [Monitoring](/docs/operations/monitoring#how-long-records-are-kept) says how long the server keeps each kind of record.

### Idle time {#idle-time}

The apps can tell your server how long nobody used a computer, for [alert rules](/docs/console/alerts-and-automation#alert-rules) on **Time idle**. They don't until **Share idle time with the server** is turned on.

- **What is sent:** the whole minutes since the keyboard or mouse was last used, with the usage report every one to two minutes. What was typed, which programs ran and who used the computer is not in it. The app sends the value only to a server that says it doesn't store it. The report also says whether the sharing is on, off or not possible on this system, also while it is off.
- **What it is for:** the server compares the value with the alert rules as it comes in. The rules take only "longer than", from 10 minutes on, so that the alerts don't show when someone starts and stops work.
- **Who sees it:** nobody, unless a rule raises an alert. The alert names the time. It goes to the rule's recipients by mail and to its channels, to other integrations that take alerts, such as webhooks and syslog, and accounts that may see the device read it in the alert history.
- **How long it is kept:** the value itself not at all. The server notes since when a rule holds for a device and forgets that as soon as someone uses the computer or the sharing ends. When the computer goes offline before that, the note stays until it is back or until the computer or the rule is deleted. Alerts stay in the history for 90 days (see [Monitoring](/docs/operations/monitoring#how-long-records-are-kept)), and in mails and channels for as long as those keep them. They are also in the server's log and in its backups.
- **How to turn it off:** in the app under **Settings**, **Security**, **Permissions**, behind **Unlock**. That takes administrator rights on the computer or the app's unlock PIN; if you have neither, ask your admin. When a [policy](/docs/console/policies#idle-time) sets it, an admin turns it off there. Only a server that an administrator allowed to manage the computer can turn it on by a policy. Alerts that were raised already stay. When the computer moves to another server, or its server gets a new key, the person's own choice ends and the switch is off. The settings then say why.

One switch counts for everyone who uses the computer, also for accounts that never saw it. The settings show it; NeoDesk Companion, which has no settings page, says so in a line under **Get help**. **Share app activity with the server** is a separate switch and doesn't turn this on.

This is about people at work. Tell them before you turn it on. Depending on the country you need their consent, or a works council has a say.

## What the server contacts on its own

These connections happen without anyone doing anything.

### The public IP address

At every start the server asks `https://checkip.amazonaws.com`, then `https://api.ipify.org`, then `https://ifconfig.me/ip` for its public IPv4 address, and tries the same hosts over plain HTTP when HTTPS fails. Clients get that address as the relay address unless `RELAY_SERVERS` or the console's settings name a relay. The lookup runs at start even when one is named. When the server finds no public address and no relay is named, it asks again every 60 seconds until it finds one. It keeps the last answer in its own database and uses it at the next start until a new one comes.

To learn its address on the local network, the server asks the operating system which address it would use to reach 8.8.8.8. That sends no packet.

### Time servers

Every 60 seconds the server asks each time server on its list for the time over NTP (UDP port 123) and compares it with its own clock. The list is pool.ntp.org, time.google.com and time.cloudflare.com. Change it under **Settings**, **Server**, **Time**, **Time servers** (see [Time settings](/docs/console/settings/time)), or with `NTP_SERVERS` in the env file. With your own time server on the list, these queries stay in your network.

### The local network

The console answers discovery probes on UDP port 21119 (`DISCOVERY_PORT`), so that apps on the same network can find it. It answers only senders on a local network: loopback, the private and link-local ranges, carrier-grade NAT, and the networks of the server's own interfaces. The answer holds the machine's name, the NeoDesk version, the ports, the server's public key, the server's IPv4 addresses and the console's address. The console sends nothing until a probe arrives.

With `PANEL_MDNS` set to on, the console also announces itself over mDNS (UDP port 5353) as `_neodesk._tcp`, with its port, address and version. Without that setting there is no announcement.

## What the server contacts when someone uses a feature

### Updates

When someone opens **Settings**, **Backups & updates**, **Updates**, and when they click **Check for updates**, the console asks GitHub's API (api.github.com) for the releases of neo-stk/neodesk, or of the repository that `UPDATE_GITHUB_OWNER` and `UPDATE_GITHUB_REPO` name. It keeps the answers for two minutes. **Install** downloads the release from github.com and GitHub's file hosts.

The requests carry the user agent `NeoDesk-Console/<version>` and no ID of your install. GitHub sees the server's IP address, as with any download. A token in `UPDATE_GITHUB_TOKEN` or `GITHUB_TOKEN` goes to api.github.com only. See [Updating](/docs/operations/updating#the-updates-page-in-the-console).

### Client downloads for invites

An invite link from **Add a computer** or **Quick support** opens a page with the app to download, NeoDesk Companion. A system without a Companion package gets NeoDesk Desktop, and the page of an invite can switch to it. To fill it, the server looks up the newest release of neo-stk/neodesk-client on GitHub at most every six hours. It downloads a package the first time someone asks for it, checks it against the release's signed checksums and keeps it in its data folder. `NEODESK_CLIENT_REPO` names another repository. With `NEODESK_CLIENT_RELEASE_DIR` the server takes the packages from that folder and doesn't ask GitHub.

### NeoDesk Companion releases {alias=support-agents}

The server looks for a new signed release of the Companion on neo-stk/neodesk-client on GitHub every six hours and imports it, or from the repository `NEODESK_COMPANION_RELEASE_REPO` names. An admin can turn this off with **Import new releases automatically** on the **Companion** tab of **Manage**, **Add devices**; **Import latest release** there imports right away, also then. Installed Companions download their updates from your server only, never from GitHub, and tell it which version they run.

### Mail

The console sends mail only through the mail server set under **Settings**, **Integrations & mail**, **Email** or in `SMTP_HOST` (see [Email settings](/docs/console/settings/email) and [Configuration](/docs/operations/configuration#mail)). It mails alerts, help requests from devices, and invite and quick support links that someone chooses to send by mail. The connection test signs in to the mail server without sending a mail. Without a mail server the console sends no mail.

### Fonts

Picking a font from **Google Fonts** under **Settings**, **Appearance**, **Appearance** (see [Appearance settings](/docs/console/settings/appearance#fonts)) makes the server download it from fonts.googleapis.com and fonts.gstatic.com. From then on the console serves the font itself.

### Sign-in providers

With single sign-on, the server talks to the provider's addresses when someone signs in and when someone clicks **Test discovery**. With **Auto-discovery** on, it also fetches the provider's discovery document when it starts, and every two minutes until it gets one. When the provider sends a picture address with the sign-in, the console downloads the picture and stores it as the account's picture. See [Single sign-on with OIDC](/docs/people/oidc).

With LDAP or Active Directory, the server connects to the directory server when someone signs in with a directory account or tests the settings. See [LDAP and Active Directory](/docs/people/ldap).

### Hosts an administrator names

These reach only the addresses someone enters in the console:

- [Network monitoring](/docs/console/network-monitoring) pings the targets, opens their ports or requests their URLs.
- [Network tools](/docs/console/network-tools) checks certificates and looks up DNS records of the names you enter.
- [Remote targets](/docs/console/remote-targets) connect to the RDP and VNC hosts you add, through guacd.
- Wake-on-LAN sends a broadcast on the server's own network.

## What the browser loads

The console's pages carry a Content-Security-Policy that lets the browser load scripts, styles, fonts and images from the console only, and connect to nothing else. The console's links to GitHub, such as the project and RustDesk's releases, are plain links: nothing is sent until someone clicks one.

## Installers and Docker

The install scripts download NeoDesk from GitHub, and the Docker compose files pull the image `ghcr.io/neo-stk/neodesk`. When Docker is missing, `neodesk-docker.sh` downloads Docker's install script from get.docker.com. A build from source downloads Go from go.dev, Go modules from proxy.golang.org and the web app's npm packages.

With [HTTPS with Let's Encrypt](/docs/getting-started/docker#https-with-lets-encrypt), the compose file also pulls the image `traefik` from Docker Hub. Traefik asks Let's Encrypt (acme-v02.api.letsencrypt.org, or its staging server with `--letsencrypt-staging`) for the certificate and each renewal, and gives it the email address from `--email` as the contact. Traefik's own update check and usage statistics are turned off.

The installers look up the server's public IP address too:

| Where | Hosts it asks, in order |
|---|---|
| `neodesk.sh` on Linux | ifconfig.me, icanhazip.com |
| `neodesk.ps1` on Windows | ipv4.icanhazip.com, ifconfig.me, icanhazip.com |
| `neodesk-docker.sh` | checkip.amazonaws.com, api.ipify.org; with `--domain` also api64.ipify.org for the IPv6 address |

## NeoDesk Desktop {#desktop}

This part is about the app on your computer. It describes NeoDesk Desktop 1.8.1 from [neo-stk/neodesk-client](https://github.com/neo-stk/neodesk-client). The app has no server of ours behind it: your devices, accounts and sessions go through the NeoDesk server that you, or whoever runs it for you, set up. That operator decides what happens to the data on it, so ask them for their own privacy notice. Until a server is set, the app registers nowhere.

### What the app keeps on your computer {#desktop-storage}

- **Identity:** the computer's ID and its key pair.
- **Passwords for this computer:** the permanent password as a salted hash, the unlock PIN and the two-factor secret encrypted. The one-time password is never written to disk.
- **Computers you connected to:** ID, name, system, view settings and tunnels. A password is kept only when you tick **Remember password**, and then encrypted.
- **Sign-in to your server:** the sign-in token, your name and picture, the device's own token, and an encrypted copy of your address book.
- **Computers found on the network:** ID, name, signed-in user, system, IP and MAC address.
- **Logs:** one file a day, up to 90 files for each part of the app. They hold IDs and IP addresses of computers that connected, and can hold the paths of transferred files.
- **Recordings,** when you record a session or a recording rule asks for it. Automatic recording is off unless you or your server's rule turns it on.
- **Records your server hasn't received yet:** encrypted, for up to 7 days.

What is encrypted here is tied to this computer. It protects a copied file, not against someone who can use this computer with your account. The sign-in token and the device's token are not encrypted.

| System | Settings | Logs |
|---|---|---|
| Windows, your account | `%APPDATA%\NeoDesk Desktop\config` | `%APPDATA%\NeoDesk Desktop\log` |
| Windows, the background service | `%ProgramData%\NeoDesk Desktop\config` | `%ProgramData%\NeoDesk Desktop\log` |
| Linux | `~/.config/neodeskdesktop` | `~/.local/share/logs/NeoDesk Desktop` |
| macOS | `~/Library/Preferences` | `~/Library/Logs/NeoDesk Desktop` |

Recordings of your own sessions are in the folder `NeoDesk Desktop` under your videos. Recordings of sessions to this computer are in `C:\ProgramData\NeoDesk Desktop\recording` on Windows. The settings show both folders.

### What the app sends to your server {#desktop-server}

- **To be found:** ID, machine ID, public key, host name, system and app version. The server sees the computer's IP address.
- **About the computer:** processor, memory, architecture, operating system, host name, domain and signed-in user, and every one to two minutes the use of processor, memory, disk and network.
- **About sessions to this computer:** who connected, with ID, name, IP address and way of signing in, when the session began and ended, and pauses in it. For a file transfer the folder, the number of files, and names and sizes of the ten largest. Not what is in the files. Failed and blocked attempts are reported too.
- **Blocked and logged files**, only where a [data protection policy](/docs/console/data-protection) covers the computer: the policy, the direction and the number of files. The names of up to 20 files only when the policy asks for them.
- **When an administrator allows the server to manage this computer** or takes that back: the time, how it was done, the administrator's account on the computer if the app knows it, and the sessions open at that moment.
- **When you sign in:** your user name and password or the sign-in of your provider, then your address book.
- **Support chat:** the messages and files you send there.
- **App activity:** the names of programs in use and for how long, never window titles. Off until **Share app activity with the server** is turned on. [Idle time](#idle-time) has its own switch and is off too.
- **Recordings** of sessions to this computer, only when the server's recording rule asks for them.

When an administrator of this computer allows the server to manage it, the people who run the server can also run scripts on it, open its files, read its system log, change its settings and set a password for unattended access. Lists of running programs and services are available to them without that.

Use a server with HTTPS. Over plain HTTP, sign-ins and the data about the computer can be read on the way.

How long the server keeps these records is under [Monitoring](/docs/operations/monitoring#how-long-records-are-kept).

### What happens to the data of a session {#desktop-sessions}

In a session between two apps, screen, sound, keyboard and mouse, clipboard, files and the chat of the session go straight from one computer to the other. When there is no direct way, they go through the relay, which is part of your server or one that its operator named.

The session is encrypted between the two computers, so the server and the relay pass it on without being able to read it. They see which computers are connected, their addresses, when, and how much data flows. Your server vouches for the other computer's key, so you trust its operator with that. The server keeps nothing of the screen, the input, the clipboard or the files, apart from the records above and recordings that its rule asks for.

An installed app refuses sessions to this computer that aren't encrypted. When you connect to another computer and the connection can't be encrypted, for example by its IP address, the app asks you first.

The computer you connect to gets your ID, your name, your system and your picture.

### Who can connect, and what you can turn off {#desktop-control}

- Someone gets in when you allow it on the screen, or with the one-time password or a permanent password. A new installation has no permanent password. An organization's policy can ask for your consent every time, or let its own staff in without it.
- During a session a bar on the screen says who is connected and whether the session is recorded. **Stop session** ends it at once.
- Under **Settings**, **Security** you can turn off keyboard and mouse, clipboard, file transfer, sound, camera, terminal, tunnels, restart and recording, each on its own. They are on by default.
- With **Allow connections to this computer** turned off, nobody can connect.
- On a local network an installed app answers other NeoDesk apps that look for computers, with its ID, name, signed-in user, system and MAC address. **Hide from the local network** turns that off.

### Other hosts the app contacts {#desktop-hosts}

| Host | When | What it gets |
|---|---|---|
| github.com, api.github.com and GitHub's file hosts | To look for updates and download them, when the app starts and, on an installed app, in the background | Your IP address and the app's name, no ID |
| stun.l.google.com, stun.cloudflare.com, stun.nextcloud.com | To learn the computer's public IPv6 address when the app's service starts and before some connections; for IPv4 only when **Direct connections** is on | Your IP address |
| api.telegram.org | Only if you set up Telegram for two-factor codes | The code and your bot's token |
| Addresses your server names for its logo or for a person's picture | When the app shows them | Your IP address |

To stop the requests to GitHub, turn off both **Check for updates when NeoDesk starts** and **Install updates automatically**. With a proxy or WebSocket set, the app doesn't ask the STUN servers. Links to our website, the docs and GitHub open in your browser when you click them.

The app has no advertising, no analytics and no crash reports.

### Delete the data {#desktop-delete}

- **Delete** in the menu of a computer removes it with its remembered password. **Forget saved password** removes only the password.
- Signing out removes the sign-in token and your name.
- Recordings and logs stay until you delete the files in the folders above. For logs, the oldest file goes when there are more than 90.
- Uninstalling removes the program and its service, but leaves settings, keys, logs and recordings, so that a new installation keeps its ID. Delete the folders above afterwards to remove them. On Debian and Ubuntu, `apt purge` removes the service's settings.
- What the server has about the computer, its operator deletes in the console.

## Report a connection this page misses

If you find NeoDesk contacting a host that this page doesn't list, report it the way [SECURITY.md](https://github.com/neo-stk/.github/blob/main/SECURITY.md) describes, not in a public issue.

## This website

neode.sk counts its visits with [Umami](https://umami.is), an open-source analytics tool that we run ourselves on our server in Germany, at stats.neode.sk. No data goes to anyone else.

- No cookies and nothing in your browser's storage.
- For each page view we store the page and its title, the page you came from, your browser, operating system, device type, screen size and language, and the country, region and city that your IP address points to.
- Your IP address is not stored. The stats server keeps no access log. Umami uses the address only while it handles the page view: together with your browser's user agent and a value that changes every day, it turns it into a visitor ID. So we can count visitors per day but can't follow anyone from one day to the next.
- The address in the browser is recorded without the part after `?` or `#`.
- If your browser sends Do Not Track or Global Privacy Control, nothing is recorded.
- beta.neode.sk records nothing.

The web server of neode.sk itself logs every request with the visitor's IP address, like most web servers, and deletes these logs after 90 days; copies in our encrypted nightly backup are kept for up to four months.
