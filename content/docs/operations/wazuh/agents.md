---
title: Wazuh agents and rollout
description: Link Wazuh agents to NeoDesk devices, install the agent on Linux and Windows devices, roll it out to many devices, upgrade, remove or take over agents.
order: 1
icon: receipt_long
related: /docs/operations/wazuh, /docs/operations/wazuh/device-data, /docs/console/fleet-tasks
---

NeoDesk reads the agents of a [Wazuh connection](/docs/operations/wazuh) and links each one to the device it runs on. Through the same connection it can install the agent on a device, keep it installed on many devices, upgrade it and remove it again.

## Read the agents

Open the connection under **Settings**, **Integrations & mail**, **Notification channels**, section **Wazuh** and switch on **Sync agents from Wazuh** in the **Wazuh agents** block. It is off on a new connection. The sync reads the manager's agents every 5 minutes, or from one agent group when you enter it under **Wazuh agent group**. An agent that two complete syncs no longer found is marked removed and kept for 7 days with its link. The manager's own agent (000) is never linked to a device.

Seeing a device's agent, in its **Security** tab, needs the permission **See security data of devices**. Super admin, Administrator, Server admin and Global admin have it by default, operators don't.

## Links between agents and devices

NeoDesk links an agent to a device by itself only on a proof:

- **Registered by NeoDesk**: NeoDesk registered the agent for that device when it installed it, and Wazuh still has the agent under that ID with that registration time.
- **Reported by the device**: the device's signed report names the agent and the fingerprint of its key, and both are those NeoDesk issued for that device.

Everything else is a suggestion that a person confirms or rejects under **Settings**, **Integrations & mail**, **Wazuh**, **Link suggestions**, one by one or several at once. Each suggestion lists every reason that matched, strongest first:

| Reason | What matched |
|---|---|
| The device reports that it runs this agent | The device names the agent, but NeoDesk didn't register it, so the report alone proves nothing |
| The agent's own label names this device | The label `neodesk.device_id` on the agent. Whoever administers that computer can set it |
| The agent name includes the NeoDesk device ID | An agent name of the form `<host>-<device-id>` |
| The host names match, or their first parts | The device's host name |
| They share an IP address or a MAC address | Addresses from the agent and the device; a MAC address only from Wazuh 4.13, and never a locally administered or shared one |

A suggestion never links across organizations. **Unlink** ends a link: NeoDesk stops suggesting that pair and refuses the same proof until the proof changes. When a device is deleted, renamed or moved to another organization, its links follow in the same step: a deleted device's links end, a new ID keeps them, and a move ends those of the organizations the device leaves.

On the same page, **Wazuh agents** lists every agent with its link, and **Devices without an agent** lists the devices of the connection's scope that no agent is linked to.

## Device fields the connection keeps

Under **Device fields kept by this connection**, tick what the connection writes as [device fields](/docs/console/device-fields) and select **Save**. **Wazuh agent status and version** makes the fields **Wazuh agent** (with **No agent** as a value), **Wazuh agent version** and **Wazuh agent outdated**, which is on when the agent is older than the manager. **Critical vulnerabilities**, **High vulnerabilities**, **Configuration check score** and **Serial number** come from the [device data](/docs/operations/wazuh/device-data). Before it saves them, the console asks, because everyone who can see a device then sees these values on it.

Nobody can edit or delete a kept field while the connection keeps it. Device groups, list columns, alert rules and webhook payloads use them like any field, and the devices list gets the presets **No Wazuh agent**, **Wazuh agent disconnected**, **Wazuh agent outdated** and **Critical vulnerabilities**. Switching the agent sync off clears the values and keeps the fields. Unticking a field and saving, or deleting the connection, clears its values and turns it into an ordinary field. Device groups and alert rules that use it stay and see an empty field from then on.

## Install the agent on a device

A device gets an agent from NeoDesk when:

- it runs Windows, [NeoDesk Headless](/docs/console/servers-without-a-desktop) on Linux, a [managed Linux desktop](/docs/console/fleet-tasks#manage-a-linux-desktop) or a [managed Mac](/docs/console/companion#manage-a-mac),
- its installed NeoDesk app runs with full rights (the Windows service as SYSTEM, root on Linux via Headless or Desktop's background service, the Companion's background service on a Mac) and is recent enough to say it takes the agent job, and
- the connection's agent sync is on.

Open the device's **Security** tab and choose **Install agent**. You need **See security data of devices** and **Manage organization devices**. On an organization's connection to a Wazuh several organizations share, the agent joins the organization's group after its first connection, and the tab says it waits until then ([Connections of an organization](/docs/operations/wazuh#connections-of-an-organization)). NeoDesk registers the agent in Wazuh through the connection, then sends the device a task. The device downloads Wazuh's package from packages.wazuh.com, checks it against the SHA-512 the server read from Wazuh, installs it, writes the agent's key, which reaches only that device in its sealed heartbeat answer, and reports back once the agent runs. The device takes the task within a day. The tab then shows the agent's state, why an install failed or why the device waits.

A server that can't reach packages.wazuh.com names its packages itself in `<data-dir>/wazuh/agent-packages.json`, a list of `{"os", "arch", "format", "version", "url", "sha512", "size"}` with HTTPS addresses of your own mirror. While the file exists the server reads nothing from Wazuh's site.

## Roll the agent out

The **Agent rollout** block on the connection page keeps an agent on every device that should have one. It is off until you switch it on.

![The agent rollout block of a Wazuh connection: on, its last run, the devices not in the rollout, and the settings for devices, version, groups and the manager address](https://img.rath.li/neodeskapp/website/docs-wazuh/rollout-light-76719bb7.png "1342x1532")

| Setting | What it does |
|---|---|
| **Devices** | **All devices of the server**, **One organization** or **One device group**. An organization's connection takes only its own devices. |
| **Agent version** | Empty: the manager's version. A pinned version can't be newer than the manager's. |
| **Wazuh groups** | Groups new agents join, separated by commas. Each must exist in Wazuh. |
| Put each agent into **neodesk-<organization ID>** | Makes that group in Wazuh when it is missing. |
| **Remove a device's agent from Wazuh when the device is deleted in NeoDesk** | Off by default. See [Devices that are deleted](#devices-that-are-deleted). |
| **Manager address for agents**, **Manager port for agents** | Where the agents connect. Empty: the host of the API address and port 1514. On a cluster, enter the address of the worker or load balancer the agents should use. |

Every 15 minutes a run compares each device in scope with its link, its last task and its last report, and sends a task to the devices that differ: an install, a repair or an upgrade. It sends tasks only to devices that are online, at most 50 of the connection's tasks at a time. A device whose install failed waits 1, 4, 12 and then 24 hours before the next try. A device that can't take the agent (no package for its system, an app too old, no fleet tasks, outside the device scope of the account the rollout runs as) is listed with the reason and gets no task.

The rollout runs as the account that last changed it. That account needs **Manage organization devices**, and each run checks it first: an account that is gone, disabled or no longer allowed stops the rollout. Changing the rollout needs **Change server settings** and **Manage organization devices**.

**Dry run** shows what the next run would do: how many devices get a task, how many wait and why, and which are out of scope. Switching the rollout on, widening its devices, changing its version and switching on removal with the device each ask first with the numbers of a dry run of that change. When Wazuh doesn't answer, the console says that it has no numbers and asks all the same.

### When the rollout stops

The rollout stops by itself when more than a tenth of the last 50 devices' first results failed, once ten devices have a result (or every device in scope, when there are fewer). Each device counts once, by its first finished task since the rollout was switched on, resumed or changed in its devices, version or groups. Retries of a device that was already failing don't count, and neither does a device that went to sleep before it picked its task up: that one gets a new task when it is back online. A stop names how many failed and the commonest reason, raises a NeoDesk alert and sends no task until someone fixes the cause and selects **Resume**.

The `agents_sync_off` reason means the connection's agent sync is off: NeoDesk refuses every install, takeover and upgrade then, by hand and in the rollout, and the **Security** tab links to the switch. `registration_pending` is no failure: NeoDesk's earlier registration of the device in Wazuh wasn't finished or removed yet, and the next run tries again. The same goes for `busy`, another agent task of the device that was still open.

## Upgrade

The rollout upgrades the agents NeoDesk manages that are older than the version it wants, never above the manager's. It asks Wazuh's own upgrade module, in batches of up to 100, and follows the tasks every minute. An agent Wazuh couldn't upgrade is asked once more a run later; after that the device installs the package over it. **Upgrade agent** in the **Security** tab does the same for one device whose agent is connected and older than the version wanted. The agent restarts.

## Remove

**Remove agent** sends the device a task that uninstalls the agent with its configuration. Only when the device answers that the agent is gone does NeoDesk delete the agent in Wazuh, and only if it is still linked to that device and managed through it. The agent's alerts stay in Wazuh. The rollout leaves the device alone afterwards until someone installs the agent again.

## Take over an agent someone else installed

The rollout leaves an agent alone that NeoDesk didn't install. **Let NeoDesk manage it** in the **Security** tab takes over a linked agent that the device reports. The device adds NeoDesk's part to the agent's configuration and restarts the agent:

- the labels `neodesk.device_id`, `neodesk.url` and `neodesk.org`
- enrolment through port 1515 switched off
- the [device audit file](/docs/operations/device-audit-file), read by the agent
- the [client check's policy](/docs/operations/wazuh/client-checks), when it is on

On Windows the agent's key and configuration files are then readable by SYSTEM and Administrators only. The agent keeps its key, its registration and its manager; NeoDesk doesn't reinstall it. NeoDesk accepts the takeover only when the device proves it holds the key Wazuh has for that agent. From then on NeoDesk upgrades the agent and can remove it, and an isolation keeps the agent's own managers reachable.

## Devices that are deleted

Deleting a device in NeoDesk ends its links, its suggestions and the agent's data in NeoDesk. The agent and its alerts stay in Wazuh, unless **Remove a device's agent from Wazuh when the device is deleted in NeoDesk** is on, the rollout isn't off, the device was in its scope, and NeoDesk manages that agent. Then NeoDesk deletes the agent in Wazuh after checking that Wazuh still has that registration. An agent someone else installed and NeoDesk never took over always stays.

## Limits

- NeoDesk doesn't offer Wazuh 4.10.5's agent for Linux devices with rpm packages: the package on Wazuh's site doesn't match the checksum Wazuh publishes for it. Pin another version for those devices.
- A Mac that isn't managed, and NeoDesk Desktop on a Mac, get no agent from NeoDesk. Install the agent there yourself and link it, or let a suggestion link it.
- An agent that a device installs but Wazuh never shows connected stays **Installed, waiting for Wazuh to see it connected** for up to an hour, then counts as missing again.
