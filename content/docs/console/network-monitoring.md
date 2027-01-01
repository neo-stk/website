---
title: Network monitoring
description: Have the server ping hosts, test ports and request web addresses on a schedule, and see when they stopped answering.
order: 18
icon: network_check
related: /docs/console/network-tools, /docs/console/alerts-and-automation
---

Network monitoring, **Network** under **Manage**, **Monitoring**, watches
hosts and ports you add, such as the office
router, a file server or a website. The server runs the checks, so a target
must be reachable from the server, not from your computer.

![Monitoring, Network with four targets that are up, down or paused, and beside them the automatic checks and the response times of one target](shot:network-monitoring)

Who can do what:

- **View metrics**: open the page, see the targets, their history and whether
  monitoring runs.
- **Connect to devices**, together with **View metrics**: **Check now**.
- **Change server settings**: add, edit and delete targets, and start and
  stop monitoring.

## Add a target

Click **Add target** and fill in:

- **Name**: how it shows in the list, for example Office router.
- **Host**: a name or IP address, without `http://` or a path. Addresses in
  your private network work. The server refuses loopback addresses such as
  `localhost` and `127.0.0.1`, link-local addresses and cloud metadata
  services.
- **What to check**: **Ping: does the host answer**, **TCP port: does the
  port accept connections**, **HTTP: does the web server answer** or
  **HTTPS: does the web server answer over TLS**.
- **Port**: for a TCP check the port the service listens on, for example 22
  or 3389. For HTTP and HTTPS leave it empty for 80 or 443.
- **How often**: every 30 seconds, 1, 5 or 10 minutes.
- **Check this target while monitoring is on**: turn it off to keep the
  target and its history without checking it. The list then shows it as
  **Paused**.

For an HTTP or HTTPS check the name can have letters such as ü, for example
`bücher.example`. For ping and TCP checks enter its `xn--` form, here
`xn--bcher-kva.example`.

An HTTPS check fails on a certificate the server doesn't trust, such as a
self-signed one, unless the server runs with the setting
`ALLOW_SELF_SIGNED_CERTS=true`.

## Automatic checks

The server checks the targets on its own only while monitoring is on.
**Automatic checks** beside the table says whether it is, and **Start
monitoring** or **Stop monitoring** switches it. The setting survives a
restart of the server. While monitoring is off, a target is checked only when
someone clicks **Check now** in its row.

## The list and the history

The table shows each target's **Status** (**Up**, **Down**, **Paused** or
**Not checked yet**), its **Response time** and the **Last check**, and a line
above it counts the targets that are down. The search finds targets by name
or host.

Click a row, or **Check history** in its menu, for the target's last 100
checks with the time, the result, the response time and the error or HTTP
status. **Response time** beside the table draws the answers of one target
as a chart. The server keeps the newest 10,000 checks of each target, about a
week at a check every minute.

The [Reports](/docs/console/activity#reports) page includes these network
checks. For a one-off check of a host or port, use
[Network tools](/docs/console/network-tools).
