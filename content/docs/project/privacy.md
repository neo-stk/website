---
title: Privacy
description: What NeoDesk keeps on your server, and every host the server, the console and the installers contact, and when.
order: 2
icon: privacy_tip
---

NeoDesk runs on a machine you control. The project runs no service that receives your devices, accounts or sessions, and the code sends no analytics, crash reports or usage data to anyone. This page lists what the server keeps and every host it contacts. It describes the code of NeoDesk {{VERSION}} from [neo-stk/neodesk](https://github.com/neo-stk/neodesk); other builds may differ.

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

At every start the server asks `https://checkip.amazonaws.com`, then `https://api.ipify.org`, then `https://ifconfig.me/ip` for its public IPv4 address, and tries the same hosts over plain HTTP when HTTPS fails. Clients get that address as the relay address unless `RELAY_SERVERS` or the console's settings name a relay. The lookup runs at start even when one is named. When the server finds no public address and no relay is named, it asks again every 60 seconds until it finds one.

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
| The Docker image, at each start while `RELAY_SERVERS` is empty | checkip.amazonaws.com, api.ipify.org, ifconfig.me |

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
