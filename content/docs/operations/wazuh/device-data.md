---
title: Wazuh data on a device
description: A device's Wazuh alerts, vulnerabilities, configuration checks and inventory in NeoDesk, and NeoDesk alerts and tickets from Wazuh alerts.
order: 2
icon: receipt_long
related: /docs/operations/wazuh, /docs/operations/wazuh/agents, /docs/console/alerts-and-automation
---

Once a Wazuh agent is [linked to a device](/docs/operations/wazuh/agents#links-between-agents-and-devices), NeoDesk shows what Wazuh knows about that device in the device panel's **Security** tab. The tab is there while a connection's agent sync is on, for accounts with **See security data of devices**.

## The Security tab

![The Security tab of a device: the agent through its connection, installed by someone else and left as it is, the linked agent's details and Wazuh active response, alerts by level, vulnerabilities, the configuration check score with the note that the NeoDesk client check's results follow at the agent's next scan, and the inventory](https://img.rath.li/neodeskapp/website/docs-wazuh/security-light-b0c555b8.png "1120x3120")

For each linked agent the tab shows:

- **The agent**: its ID, state, version (marked when it is older than the manager), agent groups, last contact, how and by whom it was linked, and the connection. **Open in Wazuh** opens the dashboard when the connection has a dashboard address. The agent's [install, upgrade, removal and takeover](/docs/operations/wazuh/agents#install-the-agent-on-a-device) are here too.
- **Alerts**: the alerts NeoDesk imported for the device, counted by level for the last 24 hours and 7 days, and the list. Low is levels 0 to 6, medium 7 to 11, high 12 to 14 and critical 15 and up. A row counts repeated alerts ("3 times") and says whether a NeoDesk alert rule raised something from it.
- **Vulnerabilities**: counts by severity, the worst finding and the last detection, and the list, highest severity first. Needs Wazuh 4.8 or later and the indexer login.
- **Configuration checks**: the score, which is the lowest score of the agent's policies, the last scan, and each policy's checks with their result, rationale and remediation. The [NeoDesk client check](/docs/operations/wazuh/client-checks) shows here as one of these policies.
- **Inventory**: the serial number, network cards with their MAC addresses and installed packages, and Windows hotfixes, from Wazuh 4.13. Users, services and browser extensions need Wazuh 4.14.

An alert's details have **Open in Wazuh**, which opens that alert in the dashboard's Discover when the connection has a dashboard address.

The lists load when you open them and are never polled. NeoDesk reads only the agent's own manager's data, also when several managers share an indexer.

### Where the data comes from

The **Device data from Wazuh** block on the connection page has a switch each for vulnerabilities, configuration checks and inventory. They are on, and read only while the agent sync is on. Vulnerabilities and inventory come from the indexer every 30 minutes. Configuration checks come from the API once a day per agent. An agent Wazuh has no scan result for yet is asked again after an hour, then less often up to once a day. **Read now** in that block reads the waiting agents at once, within the connection's request budget.

The widgets **Most vulnerable devices**, **Wazuh alerts by level** and **Wazuh coverage** put the same data on the dashboard. **Wazuh coverage** counts the devices of the connection picked in the widget's settings. For accounts with **See security data of devices** but without **Change server settings** it counts the devices they may see over all connections, each device once.

## Import alerts

Alerts come from Wazuh's indexer. Open the connection under **Settings**, **Integrations & mail**, **Notification channels**, section **Wazuh**, enter the indexer address and login, and switch on **Import alerts** in **Alerts from Wazuh**. It is off on a new connection.

| Setting | Default | What it does |
|---|---|---|
| **Lowest level** | 7 | Alerts below this Wazuh level are not read. 0 to 16. |
| **Days kept** | 30 | Older imported alerts are deleted, and the oldest once a connection holds 200,000. 1 to 365 days. |
| **Hours read back at switch-on** | 0 | Alerts from up to 24 hours before the switch-on are read too. They are kept and never raise a NeoDesk alert. |
| **Reread window** | 60 | How many minutes back the reader looks again for alerts the indexer took in late. 1 to 1440. |

The reader runs every 15 seconds and reads only the connection's own manager. An alert that reaches the indexer later than the reread window after its own time is missed. Repeated alerts of one Wazuh rule on one agent, at most 60 seconds apart, become one row for up to ten minutes; only the first one can raise a NeoDesk alert.

The block says in one sentence what the reader does: off, no indexer, waiting for the agent sync, up to date, behind (the connection's request budget is too small for the alerts coming in), rereading late, or stopped with the reason. **Read now** reads at once. **Show imported alerts** opens **Settings**, **Integrations & mail**, **Wazuh**, **Imported Wazuh alerts**: every alert NeoDesk read from Wazuh, also those of agents linked to no device, with filters. That page needs **Change server settings**.

A connection of one organization imports only its own agents' alerts. It needs the agent sync and its agent group (or **The whole Wazuh**, see [Connections of an organization](/docs/operations/wazuh#connections-of-an-organization)), and reads nothing until one agent sync has finished.

### Alerts about NeoDesk's own events

When NeoDesk also [sends its events to Wazuh](/docs/operations/wazuh#send-events), some Wazuh alerts are about them. NeoDesk keeps those and marks them **About NeoDesk events**. An alert about an event of this server never raises a NeoDesk alert, whatever a rule says, so nothing can loop through Wazuh. Everything NeoDesk raises from a Wazuh alert, and what follows from it (the ticket, its audit entries), isn't sent to Wazuh.

That covers the events of a Wazuh connection. A [syslog target](/docs/operations/siem-forwarding) you point at a Wazuh manager yourself is an ordinary target: it gets these alerts too, so leave **Alert raised** out of its events.

## NeoDesk alerts from Wazuh alerts

Under **Alerts and automation**, **Alert rules**, create a rule with the condition **Wazuh alert**. It matches the imported alerts by:

- **Lowest Wazuh level**
- **Rule groups**, **Wazuh rule IDs** and **MITRE ATT&CK IDs**, each a list separated by commas; empty matches all. A MITRE technique also matches its sub-techniques.
- the devices, like any rule

Three switches widen it:

- **Also alerts of agents linked to no device**: such an alert has no device, so no maintenance window holds it and its cooldown counts per Wazuh agent.
- **Also alerts about other NeoDesk servers' events**: off by default.
- **Open a ticket**: each alert the rule sends opens a ticket on its device, once per alert and rule. An alert without a device opens none.

A matching alert goes through the rule's recipients like any alert: mail, and [notification channels](/docs/console/settings/notification-channels) within the alert's organization. After an alert the rule raises nothing for the same device (or agent) and the same Wazuh rule until its cooldown ends; an alert of another Wazuh rule still raises one. A row the cooldown held back says so. For an alert the reread found late, the cooldown counts from when the alert happened, so it doesn't hold back one that has just arrived.

**Most alerts an hour** is the rule's brake, 60 by default: a rule that raises more within an hour pauses and raises one alert about it. It pauses only for the Wazuh connection and the organization the alerts come from; alerts from others still raise. The pause lasts until someone resumes the rule.

The first time a connection imports alerts, NeoDesk makes the rule **Wazuh alert of level 12 or higher**: critical, for every device and for agents linked to no device, a cooldown of 15 minutes, and no recipients. Add recipients or change it as you like; deleted, it doesn't come back.

A "Wazuh alert" rule can also take [response actions](/docs/operations/wazuh/response#rules-and-workflows) on the alert's device, and a workflow can start from a Wazuh alert.

## Limits

- Alerts that reach the indexer later than the reread window are not read. Wazuh's alert documents carry no indexing time, so NeoDesk can't find them afterwards.
- The list of all imported alerts needs **Change server settings**. Accounts with only **See security data of devices** see the alerts of the devices they may see.
