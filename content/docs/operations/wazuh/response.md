---
title: Response actions
description: End sessions, block, lock, message or isolate a device by hand or from rules and workflows, run Wazuh's active response, and ban addresses.
order: 4
icon: receipt_long
related: /docs/operations/wazuh/device-data, /docs/console/alerts-and-automation, /docs/console/fleet-tasks
---

NeoDesk can act on a device when something is wrong: end its sessions, refuse new ones, lock it, show its user a message or cut it off from the network. A person does it from the device panel, and alert rules and workflows can do it by themselves within limits you set. The actions work without Wazuh too; with Wazuh, a "Wazuh alert" rule or workflow can start them, and NeoDesk can run Wazuh's own active response on the device's agent.

## Permissions

| Permission | Allows |
|---|---|
| **End sessions, lock and message devices** (`device.respond`) | End sessions, block and allow new sessions, lock the screen, send a message |
| **Isolate devices from the network** (`device.isolate`) | Isolate and release, Wazuh's active response, switching on automatic isolation and the address ban |

Both act only on the devices the account may manage. Operators have neither by default.

## Act on a device by hand

The device panel's **Actions** tab has a **Response** section. Each action asks first and says what it does.

![The Response section of a device whose new sessions the server blocks: who blocked it and when, that only the server enforces the block, the actions, which ones the device's app can't take, and the recent actions](https://img.rath.li/neodeskapp/website/docs-wazuh/response-light-42511ecc.png "1022x656")

| Action | What happens |
|---|---|
| **End sessions** | Every incoming session on the device ends: remote control, file transfer, terminal. |
| **Block new sessions** | The server refuses every new session to the device: through the ID server and relays, CDAP and Mesh, and the console's screen, input, clipboard, terminal and file tools. Running sessions stay open. Service control, ending a process, fleet tasks, scripts and response actions still work, so the device can be repaired. RDP, VNC and SSH connections made by address aren't covered. **Allow new sessions** lifts it. |
| **Lock screen** | Every signed-in user's session is locked. Running sessions stay open. |
| **Send message** | A window with your IT's name in its title shows your title and text and stays on top on the device until its user confirms it. |
| **Isolate from the network** | The device reaches only the addresses the confirmation lists, then **Release isolation** opens it again. It can end by itself after 4, 8 or 24 hours. |

Where the device can, it enforces the block itself as well. Where it can't, only the server refuses sessions, and the section says so. A connection by IP address doesn't go through the server. An installed NeoDesk app refuses it anyway, blocked or not, because it [can't be encrypted](/docs/development/security-model#sessions-between-devices). RustDesk, and NeoDesk Desktop when it isn't installed, still take one.

### What isolation keeps open

An isolated device still reaches:

- this server's API, ID server and relays, and the servers set in the device's own app
- the managers of a Wazuh agent NeoDesk installed or took over, on the ports the agent uses
- name resolution to the resolvers the system is configured with, DHCP and loopback

Everything else is blocked both ways, and connections opened before are cut. While isolated, the device takes sessions through the relay only, and NeoDesk Desktop and the Companion show their user that the IT isolated it, with the organization's name and the end time.

The device must confirm the isolation: if it gets no answer from the server that carries the isolation within 10 minutes, it undoes it, and the section says it may have rolled back. Once confirmed, the isolation holds even when the server can't be reached. NeoDesk refuses to isolate when it doesn't know its own public address. A device that runs this NeoDesk server or a Wazuh manager is isolated only after you tick a box. Virtual machines on a plain bridge and macvlan or ipvlan containers on the device aren't isolated.

On Windows NeoDesk uses Windows Firewall rules in the group "NeoDesk isolation" and refuses when the firewall service doesn't run or a profile is off. On Linux it uses its own nftables table, loaded again at boot before the network starts. On a Mac it uses rules of its own in the system's packet filter (pf) and refuses when another product's rules come first; after a restart they are back once the Companion's service runs, a few seconds after the network.

When the firewall is switched off during an isolation, the section says that the isolation failed, and why. The device keeps trying and isolates itself again once the firewall is back on.

### The way out on the device

An administrator of the device can release a block and an isolation there, for example when the device has lost its way to the server:

```bash
neodesk --release-response            # Linux as root, Windows in an elevated prompt
sudo "/Applications/NeoDesk Companion.app/Contents/MacOS/NeoDesk Companion" --release-response   # macOS
```

The device writes this to the [device audit file](/docs/operations/device-audit-file) and reports it to the server, which shows "An administrator on the device released the isolation". While a block or an isolation is in force, the device's server settings and **Pause** can be changed only by an administrator of the device, and such a change releases both first. Uninstalling the app removes the rules too.

### Which device can do what

| Action | Windows | Linux, NeoDesk Headless | [Managed Mac](/docs/console/companion#manage-a-mac) | [Managed Linux desktop](/docs/console/fleet-tasks#manage-a-linux-desktop) | Other NeoDesk Desktops on Linux and macOS |
|---|---|---|---|---|---|
| End sessions | Yes | Yes | Yes | Yes | Yes |
| Block new sessions | On the device and the server | On the device and the server | The server only; every session comes through it | The server only | The server only |
| Lock screen | Yes | Yes | Yes | Yes | On Linux, for the person who runs NeoDesk |
| Send message | Yes | No | Yes | Yes, with zenity or kdialog | Yes, on Linux with zenity or kdialog |
| Isolate | Yes | Yes, with nftables | Yes | Yes, with nftables | No |

The app on the device needs a version that has the response actions. The section names the actions a device can't take.

The devices list marks blocked and isolated devices and has the filter **Isolated**.

## Rules and workflows

### Automatic isolation and its caps

**Alerts and automation**, under **Manage**, **Automation**, has the tab **Responses**. It holds the limits for everything rules and workflows do on devices by themselves, and their log. The tab is the whole server's: only an account of the whole server sees and changes it, also when an organization's admin has **Change server settings**.

![The Responses tab: automatic isolation with its caps, the other automatic actions, the ban after failed sign-ins, and the empty log](shot:responses-tab)

- **Rules and workflows may isolate devices** is off by default. Switching it on asks first and needs **Isolate devices from the network**; switching it off needs only **Change server settings**. A dry run of an isolation works while it is off.
- **Isolations an hour**: 50 for the installation, 10 per organization and 5 per rule or workflow by default. **Actions an hour**, for ending sessions, blocking, locking and messages: 300, 60 and 20. Devices in no organization count together. A cap per rule can't be above the one per organization, nor that above the installation's. Changing a cap needs **Isolate devices from the network**.
- At a cap, NeoDesk takes no more actions of that kind for the hour, writes an audit entry and raises one alert per rule or workflow and hour.
- An automatic isolation or block always ends: after 4 hours unless the rule or step says otherwise, after 24 at most. An automatic release ends only an isolation the same rule or workflow set.
- No automatic action ever isolates the host of this NeoDesk server or a Wazuh manager.

The log lists each automatic action with its device, rule or workflow, the account and the outcome: sent, dry run, refused, skipped, stopped by the cap, lifted or proposed. Every outcome is in the audit log too.

### Actions on a "Wazuh alert" rule

A [Wazuh alert rule](/docs/operations/wazuh/device-data#neodesk-alerts-from-wazuh-alerts) has a **Response actions** section with up to four actions: **End sessions**, **Block new sessions**, **Lock the screen** and **Isolate from the network**. Each has a **Dry run** switch, which records what would happen and sends nothing; a block and an isolation end after the hours you set. The actions go to the alert's device, once per alert, when the rule raises.

The actions run as the account that last saved the rule, with that account's permissions and device scope at the moment the rule raises. Changing what a rule with actions matches, its level, cooldown or filters, switching it on or resuming it needs the actions' permissions; renaming it or switching it off doesn't. The rule's cooldown and brake limit its actions before the caps do. A rule of an organization's Wazuh connection acts only on devices that are in that organization when the action runs; others are skipped and logged.

### Workflows

A workflow can start when an alert is raised about a device, and run on that device:

- **Alert raised**: one alert rule, or any rule from a lowest severity up.
- **Wazuh alert**: an alert raised from Wazuh, from a lowest Wazuh level, optionally only for some Wazuh rule numbers. Alerts of agents linked to no device start nothing.

Each trigger starts once per alert. **Runs per device and hour** is 3 unless you set 1 to 20, and **Runs an hour, all devices** is 30 unless you set 1 to 500; an alert beyond them starts no run and shows in the history as limited. Alerts NeoDesk raises about itself, such as a cap or a rule's brake, never start a workflow.

The response steps are **End sessions**, **Block new sessions**, **Lock the screen**, **Isolate from the network**, **End the isolation**, **Send message** and **Wazuh active response**. Each acts on the devices that reach it (in a run an alert started, the alert's device) or on the devices it names, and has a dry run. A step runs as the workflow's account, which needs the step's permission when the workflow is saved and at every run; for an API token its own permissions count too. A device that can't take the action is skipped. See [Fleet tasks](/docs/console/fleet-tasks#workflows) for the rest of the builder.

## Wazuh's active response

Accounts with **Isolate devices from the network** and **See security data of devices** find **Wazuh active response** in a device's **Security** tab, for an agent of a connection they may use: one of their organizations', or any for an account of the whole server. It lists the stock commands the agent's manager offers, the program each runs and the field it reads, and runs one after a confirmation that names the command and the agent:

| Command | Reads |
|---|---|
| `firewall-drop`, `host-deny`, `route-null`, `win_route-null`, `netsh` | An address |
| `disable-account` | An account name |
| `restart-wazuh` | Nothing |

Commands a site added to its manager aren't offered. The address is a single address. NeoDesk refuses loopback, multicast, link-local and broadcast addresses, and every address the device needs: this server's own, its API, ID server and relays, the relay nodes, the hosts of every Wazuh connection and the device's own addresses. It doesn't know the device's gateway and resolvers, so check those yourself. The account name is a plain name, and `root` is refused.

**Wazuh doesn't end a command NeoDesk sends.** A `firewall-drop`, route, host deny or disabled account stays until someone undoes it on the device; the dialog says so. That is why a workflow's **Wazuh active response** step runs only `restart-wazuh`, which leaves nothing behind. The step counts as an isolation: it needs automatic isolation switched on and counts against its caps.

The connection's Wazuh role needs `active-response:command`. A connection set up before the response actions lacks it: run **Create Wazuh users** on the connection again.

## Responses on the server

Two of the [correlation rules](/docs/operations/wazuh#correlation-rules) watch this server's own events, and NeoDesk can act on their alerts. Both need the [alert import](/docs/operations/wazuh/device-data#import-alerts) on, with a lowest level that reaches them, and the events sent in [file mode](/docs/operations/wazuh#file-mode). They act only on alerts that came from the file NeoDesk wrote, read by the agent on its own host, after the [arrival check](/docs/operations/wazuh#check-that-events-arrive) found its heartbeat there. Through the API or syslog anyone could send such an alert, so in those modes nothing acts and the switch says why.

### Ban an address after many failed sign-ins

Rule 117900 (level 10) raises when one address fails to sign in many times. With **Ban an address after many failed sign-ins** on, in the **Responses** tab, NeoDesk puts that address on the server's blocklist for 60 minutes, or what you set from 5 to 10080. Switching it on asks first and needs **Isolate devices from the network** and **Change server settings**.

A banned address keeps every device and NeoDesk Desktop behind it off the server. Console sign-ins are not affected. NeoDesk never bans:

- loopback, private, link-local and shared (CGNAT) addresses, also in their NAT64 or 6to4 form
- this server's own addresses and endpoints, and its relay nodes
- the trusted proxies of the API server and the console
- the Wazuh managers

For an address a device or a signed-in NeoDesk Desktop connected from in the last 24 hours, NeoDesk only proposes a ban in the log. A ban ends by itself; remove the address from the blocklist to end it sooner.

### Proposal to revoke an API token

Rule 117902 (level 7) raises when one account or API token deletes or bans many devices. When it was an API token, NeoDesk proposes revoking that token in the log. A person revokes it; NeoDesk never does.
