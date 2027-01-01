---
title: Network tools
description: Ping a host, test a port, check a certificate or DNS, wake a computer and read the server's logs, all run from the NeoDesk server.
order: 19
icon: construction
related: /docs/console/network-monitoring, /docs/console/unattended-access
---

**Network tools**, under **Support**, **Sessions**, are checks and helpers
that run on the NeoDesk server, not on your computer. A ping or port check
shows what the server can reach, which helps when a computer can't connect
or a relay doesn't answer.

![The Network tools page on the Network tab, with the TCP port check open: port 443 of neode.sk is open](shot:network-tools)

The tools sit in four tabs: **Network**, **Passwords and hashes**,
**Encoding** and **Server**. Click a tool to open it, fill in its form and run
it; the result shows next to the form. The address keeps the tab, for example
`/toolkit#crypto`.

The tools that connect somewhere (ping, TCP port check, certificate check, HTTP
check, DNS lookup and DNS records) never reach loopback addresses such as
`localhost`, link-local addresses or cloud metadata services. Addresses in
your private network, such as `192.168.1.10`, they reach only for accounts
with **Change server settings**, which Super admin, Administrator and Server
admin accounts have. For every other account, operators and global admins
included, they refuse a private address and a name that resolves to one, so
the server can't be used to look into the network it stands in. Wake-on-LAN
has no such limit.

## The tools

| Tab | Tool | What it does | Needs |
|---|---|---|---|
| Network | **Ping** | Whether the server reaches a host, and how fast it answers | Connect to devices |
| Network | **TCP port check** | Whether a port on a host accepts connections from the server | Connect to devices |
| Network | **Certificate check** | Who issued a site's TLS certificate, which names it covers and when it expires | |
| Network | **HTTP check** | Whether a web address answers, with the status code and response time. Names with letters such as ü work here; for the other tools enter the `xn--` form | Connect to devices |
| Network | **DNS lookup** | The IP address a name resolves to on the server | Connect to devices |
| Network | **DNS records** | The A, AAAA, MX, TXT and NS records of a domain | |
| Network | **Speed test** | How fast your browser downloads 1 MB from the server | View metrics |
| Network | **Wake-on-LAN** | Sends a wake-up packet to a sleeping computer, from the relay node at its site or from the server | Connect to devices |
| Passwords and hashes | **Hash** | The MD5, SHA-1, SHA-256 or SHA-512 hash of a text | |
| Passwords and hashes | **Password generator** | A random password made on the server, not stored | |
| Passwords and hashes | **JWT decoder** | The header and payload of a JSON Web Token, without checking its signature | |
| Encoding | **Base64**, **URL encoding** | Turns text into that encoding or back | |
| Server | **Processes** | The 15 processes on the server that use the most CPU | Change server settings |
| Server | **Disk space** | How full each drive on the server is | View metrics |
| Server | **Database** | Database type, size, last backup and rows per table | Change server settings |
| Server | **Docker containers** | The containers on the server and whether they run | Change server settings |
| Server | **Logs** | The last lines of the web console's or the server's log | Change server settings |

A tool with nothing under **Needs** is open to every account that can open
the page. The page leaves out the tools your role can't run, and a tab with
none left. With read-only access to the page in your
[console access](/docs/people/permissions#console-access), only the tools that
just read stay: **Speed test** and the **Server** tab.

## Wake-on-LAN

Enter the computer's **MAC address**. **Broadcast address** can stay empty
for 255.255.255.255. When the address belongs to a device at a
[site](/docs/operations/sites-and-relay-nodes#wake-on-lan-at-a-site) with a
relay node online, the node sends the packet into the site's network.
Otherwise the server sends it, and it reaches only computers in the server's
own network. The result says which of the two happened and why. See
[Unattended access and Wake-on-LAN](/docs/console/unattended-access#wake-on-lan).
