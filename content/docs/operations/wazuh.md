---
title: Wazuh integration
description: Connect NeoDesk to a Wazuh server to send NeoDesk's events, read agents, alerts and device data, install Wazuh agents and respond on devices.
order: 9.6
icon: receipt_long
related: /docs/operations/siem-forwarding, /docs/operations/device-audit-file, /docs/operations/monitoring
---

NeoDesk connects to a Wazuh server through the manager's API and, for reading data, its indexer. One connection does all of this:

| What | Where |
|---|---|
| Sends NeoDesk's events to Wazuh: remote sessions, sign-ins, audit entries, fleet tasks and security reports, with rules, a decoder and dashboards for them | This page |
| Reads the Wazuh agents, links them to devices, installs the agent on devices, upgrades, removes or takes over agents | [Agents and rollout](/docs/operations/wazuh/agents) |
| Shows a device's alerts, vulnerabilities, configuration checks and inventory from Wazuh, and raises NeoDesk alerts and tickets from Wazuh alerts | [Wazuh data on a device](/docs/operations/wazuh/device-data) |
| Has Wazuh check that the NeoDesk app on each device uses your servers and settings | [NeoDesk client checks](/docs/operations/wazuh/client-checks) |
| Ends sessions, blocks, locks, messages or isolates a device, by hand or from rules and workflows, runs Wazuh's active response and bans addresses after many failed sign-ins | [Response actions](/docs/operations/wazuh/response) |
| Lets the NeoDesk app on a device write its own events for the device's Wazuh agent | [Device audit file](/docs/operations/device-audit-file) |
| Serves one organization: its admin manages it with **Manage Wazuh connections**, and on a shared Wazuh it reads one agent group | [Connections of an organization](#connections-of-an-organization) |

A new connection sends and reads nothing until you switch its parts on. The events, the agent sync, the alert import, the agent rollout and the client check are each off at first, and device data is read only while the agent sync is on.

## What you need

- A Wazuh manager on version 4.10 or later in the 4.x series. NeoDesk is tested on 4.10.5 and 4.14.11. The connection test accepts 4.8 and 4.9 with a warning. The pack installer requires 4.10 or later. Wazuh 5 isn't supported yet: on a 5.x manager NeoDesk signs in, reads the version and makes no other call.
- An API user for the connection, with the [role below](#create-the-users-yourself). NeoDesk can create it.
- A read-only indexer user for everything NeoDesk reads from the indexer: the arrival check of the events, the alert import, vulnerabilities and inventory. The agents and the configuration checks come through the API.
- For file delivery, a Wazuh agent on each NeoDesk host that can write the event file.
- For the agent install, the response actions and the device audit file, the NeoDesk app on the device in a version that has them. Each page says what it needs.

## Connect

Open **Settings**, **Integrations & mail**, **Notification channels** and select **Add Wazuh connection** in the section **Wazuh**. The connection's settings, its test and every block on this and the following pages open from there. **Settings**, **Integrations & mail**, **Wazuh** holds the agents and the imported alerts. Choose the whole server or one organization as the scope. You set the scope when you add the connection. A connection of the whole server needs the `server.config` permission, an organization's connection `server.config` or `wazuh.manage` (see [Connections of an organization](#connections-of-an-organization)). An organization connection only sends its organization's events and audit entries, and excludes sign-ins and what concerns the whole server.

![Wazuh connections in the NeoDesk console, with a file target enabled](shot:wazuh-connections)

Enter the manager's HTTPS API address, usually on port 55000. To check arrival, enter the indexer's HTTPS address, usually on port 9200, and its login. The optional dashboard address is a link and also allows HTTP. NeoDesk requires HTTPS for the API and indexer and follows no redirects on its requests. If the API or indexer uses a private CA, paste the CA certificates in PEM format into **CA certificates**. Use names that match the certificates.

### Let NeoDesk create the users

Choose **Let NeoDesk create them**. Enter a Wazuh API administrator login and, if you entered an indexer address, an indexer administrator login. NeoDesk uses those credentials for this setup run and stores the passwords of the users it creates.

On the API, setup creates a user, a role and policies. On the indexer, it creates a read-only user, a role and a role mapping. Names start with `neodesk-` and a connection-specific random suffix. Setup records the objects so you can run it again to repair them. It removes extra policies or roles attached to its own role or user and stops if it finds an object with the same name that it did not create. Each API policy has an extra named resource so Wazuh accepts otherwise identical policies for different connections.

### Create the users yourself

Choose **I created them myself** and enter the logins for your service users. **Roles to create in Wazuh** in the form shows the permissions the connection test checks. In Wazuh, use an allow policy for each resource below, attach the policies to a role and assign the role to the API user. Remove any matching deny entries, including denies for a single resource within the wildcard.

| Resource | Actions |
|---|---|
| `agent:id:*` | `agent:read`, `agent:delete`, `agent:modify_group`, `agent:upgrade`, `active-response:command`, `sca:read` |
| `group:id:*` | `group:read`, `group:modify_assignments` |
| `rule:file:*` | `rules:read` |
| `rule:file:0011-neodesk_rules.xml`, `rule:file:0012-neodesk_correlation.xml`, `rule:file:1000-neodesk_endpoint.xml` | `rules:delete` |
| `decoder:file:0011-neodesk_decoders.xml`, `decoder:file:0005-neodesk_device_decoders.xml` | `decoders:read`, `decoders:delete` |
| `list:file:neodesk-critical-devices`, `list:file:neodesk-device-agents`, `list:file:neodesk-operators`, `list:file:neodesk-servers`, `list:file:neodesk-work-hours` | `lists:read` |
| `node:id:*` | `cluster:read` |
| `*:*:*` | `agent:create`, `group:create`, `rules:update`, `decoders:update`, `lists:update`, `logtest:run`, `event:ingest`, `manager:read`, `cluster:status` |
| `*:*:*` (Wazuh 4.13 and later) | `manager:restart` |

For the indexer user, add the cluster permissions `cluster_composite_ops_ro` and `cluster:monitor/health`. Grant `read` on these patterns and map the role to the user. The connection test skips patterns that do not apply to the Wazuh version.

| Index pattern | Checked on |
|---|---|
| `wazuh-alerts-*` | All supported versions |
| `wazuh-states-vulnerabilities-*` | 4.8 and later within 4.x |
| `wazuh-states-inventory-*` | 4.13 and later within 4.x |

### Test the connection

Open the saved connection and select **Test connection**. Open **Test stages** for the result of each check. A warning can accompany a passing test. A skipped stage either depends on an earlier stage or does not apply.

![A successful connection test for a Wazuh manager](shot:wazuh-connection-test)

| Stage | What to check |
|---|---|
| API or indexer address | Check DNS, the port and the route from the NeoDesk server. |
| API or indexer certificate | Check the CA, the certificate chain and the name in the address. |
| API or indexer sign-in | Check the credentials for that endpoint. |
| Wazuh version | Check that the address belongs to the Wazuh API. NeoDesk accepts only Wazuh 4.x from 4.8. |
| API permissions | Fix each missing action or narrower deny named in the test. Then run the test again. |
| Indexer health | Check cluster permissions if access is denied. Red means some data cannot be read. Yellow means all indices can be read but some replicas are missing. |
| Index access | Grant read access to the named pattern. A missing index gives a warning, for example before the first alerts arrive. An incomplete search can also warn about failed shards or a timeout. |

The connection budget defaults to 30 requests per minute and can be set from 1 to 300. API and indexer requests share it, and each NeoDesk process has its own budget. A Wazuh API rate limit is shared by all its users. On HTTP 429 NeoDesk pauses requests for the rest of Wazuh's rate-limit window.

### Remove a connection

If its organization goes missing, NeoDesk stops using the connection immediately. After 24 continuous hours it deletes the connection from NeoDesk. Remove any accounts and roles left in Wazuh yourself.

To remove a connection yourself, open it and select **Delete**. With the administrator logins, NeoDesk removes the recorded objects it created. If cleanup fails, the connection stays and the result lists what remains. Without the logins NeoDesk deletes the connection and lists the objects left in Wazuh. Manage users and roles you created yourself in Wazuh.

## Connections of an organization

A connection of an organization is seen and used only by accounts that reach that organization: the server-level roles and the organization's members. A connection of the whole server is seen only by server-level roles. An account that holds the permission but doesn't reach the connection gets "not found", as for a connection that doesn't exist. An account without `server.config` or `wazuh.manage` is refused.

An account whose device access is limited sees, for a connection it may use, the agents, suggestions and alerts of its devices and those linked to no device.

To let a role manage its organizations' connections without every server setting, give it **Manage Wazuh connections** (`wazuh.manage`). Its holders find their organizations' connections under **Settings**, **Integrations & mail**, **Notification channels**, which then shows only the section **Wazuh**, and the agents and imported alerts of those connections under **Settings**, **Integrations & mail**, **Wazuh**. A connection of the whole server still needs `server.config`.

### One agent group or the whole Wazuh

An organization's connection reads one Wazuh agent group, `neodesk-<organization-id>` by default. Use this when several organizations share one Wazuh: the connection lists, links and installs only agents of that group. Only an account of the whole server names another group.

When a Wazuh serves only this organization, an account of the whole server can choose **The whole Wazuh** instead. The connection then reads every agent with the full role, and no other connection may read that Wazuh.

On one Wazuh manager no two connections read the same group, a connection of the whole server and an organization's connection don't share the manager, and a whole Wazuh is no other connection's. When two connections clash, the newer one stops reading and says why, and the older one goes on. NeoDesk counts a connection on a manager only after it signed in there with its own login, and recognizes a manager under another address by the host name its API answers and its API certificate.

### The role of an organization's connection

On a shared Wazuh the connection's API role is limited to its group: the actions on `agent:id:*` act on `agent:group:<group>`, and those on `group:id:*` on `group:id:<group>`. The role has no rule, decoder or list actions, no `logtest:run`, `manager:restart`, `event:ingest`, `manager:read` or `cluster:read`. Setup creates this role, and **Roles to create in Wazuh** shows it for the open connection. NeoDesk shows no cluster name for such a connection.

Wazuh can't limit these actions to a group:

- `agent:create` and `group:create` stay on `*:*:*`: the role can register agents and create any group, also one named for another organization.
- `agent:modify_group` on `agent:group:default` and `group:modify_assignments` on `group:id:default` put an agent that is in the default group into the organization's group and take it out of `default`, so it is in that group only. A new agent is in no group until it first connects. Then Wazuh puts it into `default`, where the provider's own Wazuh users can see it. NeoDesk moves only an agent it registered for a device, after that agent's first connection, and checks that it is that agent before it takes it out of `default`. Until then the device shows the agent as being installed. NeoDesk stops waiting when the install failed or was replaced, the device left the organization, or 7 days passed, and lists the registration for removal.

Setup makes the login with this role for NeoDesk alone and shows it to nobody. If you hand an organization a Wazuh login with this role, it can take any agent that is still in the default group, also another organization's, and take a provider's agent that is in `default` and another group out of `default`.

On a shared Wazuh the content pack, the API event mode and the indexer login are for an account of the whole server. The indexer can't keep organizations apart, so its login stays with the provider. An organization's admin sends events in file mode.

A **Wazuh alert** rule of an organization's connection takes its automatic actions only on devices that are in that organization when the action runs; others are logged as skipped. Wazuh's active response on a device goes only through a connection the account may use. The **Responses** tab under **Alerts and automation** (the log of automatic responses, automatic isolation and the address ban) is the whole server's: only an account of the whole server sees and changes it.

### Moved devices

A device that moves to another organization loses the links, state, open suggestions, rollout place and install of the old organization's connections. A device that leaves one of several organizations loses only what that organization's connections held. A device in several organizations is served by the connection of each.

A move lifts nothing: a block of new sessions or an isolation in force stays when the device joins or leaves an organization. The admins of its new organization see that it was set before the device joined, not who set it, and lift it like any other.

## Install the rules and decoder

### Install from the console

Open the connection under **Settings**, **Integrations & mail**, **Notification channels**, section **Wazuh**, run **Test connection**, then select **Install pack** in **Wazuh content pack**. You need NeoDesk's `server.config` permission. The connection's Wazuh API user needs the [permissions above](#create-the-users-yourself). The setup in the console grants them for the manager version it detects. If you upgrade Wazuh to 4.13 or later, run setup again or add `manager:restart` to the API role you created.

![The Wazuh content pack in the NeoDesk console](shot:wazuh-pack)

NeoDesk writes its named rule and decoder files in `/var/ossec/etc/rules` and `/var/ossec/etc/decoders`. An update replaces those files and loses edits made inside them. Keep custom rules in their own file. If a file uses a pack name but lacks the pack header, NeoDesk stops and names the file. NeoDesk creates missing list files in `/var/ossec/etc/lists` and leaves existing lists and `ossec.conf` untouched. **Remove pack** deletes the pack's rule and decoder files and leaves the lists and their `<list>` declarations in place.

If Wazuh has undeclared lists that the rules need, NeoDesk skips those rule files or leaves existing copies as they are. In the console the pack shows as partly installed. Copy the displayed `<list>` lines into the manager's `<ruleset>` section in `/var/ossec/etc/ossec.conf`, reload the rules or restart the manager, then select **Install again**.

A connection set up before the pack had all its files lacks Wazuh permissions for the newer ones. The install then stops before writing anything and asks you to use **Create Wazuh users** on the connection again. When Wazuh leaves out one of the pack's rules because a Wazuh rule it hangs on isn't on the manager, the result names the rule and the Wazuh rule it needs. That happens to the [endpoint rules](/docs/operations/device-audit-file#endpoint-rules) on rulesets without Wazuh's rules for Windows or Linux.

NeoDesk validates the configuration and checks the rules with Wazuh logtest. From Wazuh 4.13 it reloads `analysisd` using `manager:restart`. On older managers the console asks you to restart the manager. Run the command it shows on the manager as an administrator. The console detects the restart automatically. NeoDesk never restarts the manager.

```bash
sudo systemctl restart wazuh-manager
```

On a Wazuh cluster NeoDesk writes the files to the master, waits until every connected worker has them and lists the nodes. Reload or restart each node yourself. NeoDesk sees by itself when a node has restarted or, from Wazuh 4.13, reloaded. A worker reloads a few seconds after Wazuh took the request. On a busy node the reload can be gone from its log before you open the page: then select **Every node has loaded it**. Each node has its own `ossec.conf`: if a worker lacks a `<list>` line the pack needs, the console names the worker and shows the lines to add there.

Before changing rules or decoders, NeoDesk saves their earlier state in an encrypted snapshot. On failure it tries to restore those files and validates the previous configuration. If it had already attempted to reload the new rules, it also reloads the restored rules. The console shows what was restored and any steps still needed on the manager. NeoDesk keeps the snapshot and tries again every minute while recovery is pending. You can start a new pack operation only after recovery finishes. List files created during the run stay on the manager.

The command line can start and follow the same operations. Replace `<connection>` with the connection ID from `neodesk wazuh list`.

```bash
neodesk wazuh pack-install <connection>
neodesk wazuh pack-uninstall <connection>
```

`neodesk wazuh pack-loaded <connection>` confirms that every node of a cluster has loaded the change.

### Install with the script

Get `contrib/wazuh` from the [NeoDesk server repository](https://github.com/neo-stk/neodesk/tree/main/contrib/wazuh). Use the files for your server build. The running server can export its own pack. Run the installer on the Wazuh manager from the folder containing `install.sh` and `neodesk_pack.py`.

```bash
neodesk-server wazuh pack export --out neodesk-wazuh-pack
sudo bash install.sh --pack neodesk-wazuh-pack
```

With the checked-in pack next to the script, run this instead.

```bash
sudo bash install.sh
```

The script verifies the pack and manager version, installs the files, adds its marked list declarations to `ossec.conf` and runs configuration and rule tests. Keep the marked block intact so the script can update or remove it. It reloads the rules on Wazuh 4.13 and later. On older versions it asks before restarting the manager. Use `--yes` for an unattended restart, `--no-reload` to apply the files yourself, or `--restart` to request a restart on newer versions too. If a check fails, the script restores the files and configuration it changed wherever they still match what it wrote.

### Install by hand

Copy the rules and decoder to the manager. Copy the lists once and keep any entries you already added. The following commands assume the pack is in `pack/` and that the list files do not exist yet.

```bash
sudo install -m 0660 -o wazuh -g wazuh pack/0011-neodesk_rules.xml pack/0012-neodesk_correlation.xml pack/1000-neodesk_endpoint.xml /var/ossec/etc/rules/
sudo install -m 0660 -o wazuh -g wazuh pack/0011-neodesk_decoders.xml pack/0005-neodesk_device_decoders.xml /var/ossec/etc/decoders/
sudo install -m 0660 -o wazuh -g wazuh pack/neodesk-* /var/ossec/etc/lists/
```

Add the list declarations shown below inside the existing `<ruleset>` section in `/var/ossec/etc/ossec.conf`. A second `<ruleset>` can replace the existing list declarations. Check for warnings even if the validation command exits successfully. After validation, reload or restart the manager.

```bash
sudo /var/ossec/bin/wazuh-analysisd -t
sudo systemctl restart wazuh-manager
```

### Lists and clusters

The script declares the lists on the manager where you run it. For a manual install, add these lines yourself.

In a Wazuh cluster, run the script on the master. Make sure you declare the required lists on every node. The master syncs the files to the workers, and each node has its own `ossec.conf`. A worker that lacks a required `<list>` declaration skips the rules that use it, even if cluster validation reports no errors.

Once the files have synced after an install, update, or removal, reload `analysisd` on each worker running Wazuh 4.13 or later. Restart each worker on older versions. A worker keeps running its previous rules until you reload or restart it.

```xml
<list>etc/lists/neodesk-servers</list>
<list>etc/lists/neodesk-critical-devices</list>
<list>etc/lists/neodesk-operators</list>
<list>etc/lists/neodesk-device-agents</list>
<list>etc/lists/neodesk-work-hours</list>
```

You fill the lists on the manager. The shipped correlation rules use `neodesk-critical-devices` and `neodesk-work-hours`. The other three lists ship with the pack and the current rules leave them unused. Each file starts with a placeholder that matches no device. For the device lists, add one NeoDesk device ID and name per line, separated by a colon. Use unique keys. Reload the rules or restart the manager after changes.

```text
123456789:Domain controller
```

### Check, update or remove the pack

On the manager, run logtest with a sample session event. With the default rule range, phase 3 should show rule 117063 at level 3. Use the script's vectors and sequences to check every shipped rule, including the correlation rules.

```bash
echo '{"integration":"neodesk","neodesk":{"schema":1,"event":{"type":"session.started","category":"session","action":"session_started"}}}' |
  sudo /var/ossec/bin/wazuh-logtest

sudo /var/ossec/framework/python/bin/python3 neodesk_pack.py logtest \
  --vectors pack/neodesk_vectors.jsonl --sequences pack/neodesk_sequences.jsonl
```

To update a script-installed pack, run the matching installer with the new pack. It keeps populated lists and refuses to replace files it cannot verify. To remove it, run the following command. Move or remove local rules that depend on the pack first. The installer keeps populated lists and Wazuh's compiled `.cdb` files. For a manual installation, undo the file copies and remove the five declarations yourself, then reload or restart the manager.

```bash
sudo bash install.sh --uninstall
```

On a Wazuh cluster, run the script on the master and follow the [steps for the workers](#lists-and-clusters) after updating or removing the pack.

### Rule IDs and local rules

The pack reserves 117000 to 117999. The root and category rules use offsets 0 to 49, event types 50 to 199, audit actions 200 to 899 and correlation rules 900 to 999. To avoid a collision, export with a different base. All 1,000 IDs must stay within Wazuh's custom rule range of 100000 to 120000. Remove a script-installed pack before changing its base.

```bash
neodesk-server wazuh pack export --base 101000 --out neodesk-wazuh-pack
sudo bash install.sh --pack neodesk-wazuh-pack
```

Keep your child rules and overrides in a file loaded after the pack, such as `local_rules.xml`. For example, raise a higher-level alert when a role changes outside office hours. Use the actual parent ID if you changed the base.

```xml
<group name="local,">
  <rule id="100100" level="12">
    <if_sid>117575</if_sid>
    <time>6 pm - 8 am</time>
    <description>NeoDesk role changed outside office hours</description>
  </rule>
</group>
```

## Send events

Open the connection's **Events to Wazuh** section, choose a mode, turn on **Send events to Wazuh** and save.

![The NeoDesk event settings with file mode, a file path and the agent configuration](shot:wazuh-event-settings)

| Mode | What it needs | What NeoDesk marks delivered | Where the acknowledgement stops |
|---|---|---|---|
| File | A host agent reading the NeoDesk file | NeoDesk appended the line and synced it to disk | Agent reading, manager processing and indexing happen separately. |
| API | A compatible manager, `event:ingest` and request budget | The Wazuh API confirmed that it passed the line to analysisd | Confirmation ends before rule matching and indexing. |
| Syslog | A manager listening on TCP or UDP and allowing the NeoDesk sender | A successful local socket write | There is no receiver acknowledgement. The transport is unencrypted. |

### File mode

Set `WAZUH_FILE_GID` on the NeoDesk server to a numeric group the Wazuh agent can read. The NeoDesk process must be able to assign this group. Give the agent access to the group and the parent directories. Copy **Agent configuration** from the console, put the block inside `ossec_config` on the Wazuh agent and restart the agent. Use the path the agent sees. Keep `only-future-events` set to `no` so it can read existing lines in the active file.

```xml
<localfile>
  <log_format>json</log_format>
  <location>/var/lib/neodesk/wazuh/neodesk.json</location>
  <only-future-events>no</only-future-events>
</localfile>
```

On a native install the file is at `wazuh/neodesk.json` under `DATA_DIR`. With Docker, bind mount the event directory so the agent can read it on the host. For example, mount `/var/lib/neodesk/wazuh` on the host at `/app/data/wazuh` in the container. Create the host directory with the NeoDesk process's UID and group. On an existing Docker installation use its current `PGID` as `WAZUH_FILE_GID`. Configure the agent on each NeoDesk host in a cluster. One node holds the lease to write the file at a time.

Only one connection can enable file mode. The agent sends the file to its enrolled manager, even if the connection's API points elsewhere. For the arrival check, use the indexer that receives alerts from that manager.

### API and syslog modes

Test the connection first for API mode. NeoDesk uses `POST /events` and sends up to 100 lines per request. It retries transient refusals and keeps confirmed lines out of subsequent attempts. Both API and syslog deliveries appear under the manager in Wazuh.

For syslog, configure the manager to receive traffic from the NeoDesk hosts. Enter a receiver address in the events settings. TCP sends one newline-terminated RFC 3164 message per event. UDP sends one message per datagram. The program tag is `neodesk`.

```text
tcp://manager.example.com:514
udp://manager.example.com:514
```

### Choose events and inspect deliveries

An empty event selection sends all eligible types. You can also choose specific types under **Events**. Organization connections receive only events and audit entries assigned to their organization. The list excludes sign-ins and what concerns the whole server for those connections.

Custom device fields and file names are off by default. If you enable custom fields, NeoDesk sends up to 50 fields by key for devices it knows, excluding restricted fields. An organization connection can send unrestricted server fields and its own organization's fields. Turning on file names can send a reported file name and path in a file-transfer event. File counts and sizes can be present without names.

Open **Delivery log** in the event settings to see the status, attempts and last error of deliveries. Pending deliveries survive a NeoDesk restart. NeoDesk keeps the order of pending deliveries and uses the current target settings for them. Turning delivery off pauses the backlog. Delivery is at least once up to the acknowledgement in the table. Use `data.neodesk.event.id` to recognize duplicate alerts from a resend.

## Check that events arrive

Select **Send a test event**. NeoDesk queues an `integration.heartbeat` for this target and, after delivery, looks for its unique nonce in `wazuh-alerts-*`. The enabled targets also get an hourly check. The heartbeat rule is 117093 at level 3 with the default rule base.

| Result | What to do |
|---|---|
| Waiting for the test event (`pending`) | Wait for the queue and indexer search to finish. A backlog can delay the heartbeat. |
| Arrival could not be checked (`not_checked`) | Add an indexer address and reader login. NeoDesk skips the heartbeat without them. |
| Test event could not be sent (`not_sent`) | Check that both the connection and event target are enabled. Open **Delivery log** for the most recent error. In file mode check disk space, the path and its permissions. In API mode check the version, role and budget. In syslog mode check the host, port and protocol. |
| Could not read from the indexer (`indexer_unreadable`) | The heartbeat reached the acknowledgement point. Test the indexer address, TLS and login, and check read access and shard health for `wazuh-alerts-*`. |
| Test event not found (`not_found`) | The search worked but found no heartbeat in time. In file mode check the agent's path and enrollment. In syslog mode check the manager's input and sender allowlist. In all modes check the rules, alert forwarding to the indexer, manager alert threshold and clocks. |
| Events arrive in Wazuh (`found`) | The heartbeat reached the alerts index. The displayed delay covers queueing, delivery and the search. |

If other NeoDesk alerts are present but the heartbeat is missing, check that the manager loaded the current heartbeat rule, `log_alert_level` is at most 3 and clocks differ by less than five minutes. Other recent NeoDesk alerts may come from another target.

## Install the dashboards

Import the dashboards once the arrival check shows **Events arrive in Wazuh**. Until NeoDesk's first event has reached Wazuh, the charts and tables built on the fields every event carries show "Could not locate that index-pattern-field" instead of **No results found**. The import script says so when it finds no NeoDesk field. The panels recover once an event has arrived and the Wazuh app has been opened.

In Wazuh, open **Dashboard Management › Saved objects › Import** and select `dashboards/neodesk-dashboards.ndjson`. Enable overwrite for an update. Or run the import script with a login that can write saved objects. Pass `--tenant <tenant>` for a named tenant and `--cacert` when the dashboard uses a private CA. Use the same command with `--remove` to remove the five dashboards and their panels.

Use `<dashboard-address>` for the dashboard's host and port, `<dashboard-user>` for the saved-objects user, and `<password-file>` for a file containing its password.

```bash
bash dashboards/import.sh --url 'https://<dashboard-address>' --user '<dashboard-user>' \
  --password-file '<password-file>'
```

Open the Wazuh home page in the target tenant to create its default index pattern. The dashboards reference the pattern with ID `wazuh-alerts-*`. After that, panels for events Wazuh hasn't received yet show **No results found** until the first such event arrives. The tables show console links as text. To make them clickable in Discover, use the import script's `--link-format` option or set `data.neodesk.link` to the **Url** format and **Link** type with `{{rawValue}}` as the URL template.

The lists of values and the "Latest" tables can't filter the dashboard by a clicked value, sort by a column or download as CSV. Their **Alert time** is in the browser's time zone, not the one in the dashboard's advanced settings. Discover has all of that for the same alerts.

## What arrives in Wazuh

NeoDesk Desktop, the Companion and NeoDesk Headless can also write their own events to a file that the device's Wazuh agent reads, with rules of their own: see [Device audit file](/docs/operations/device-audit-file).

Each event is one JSON object. The outer `integration` value selects the rules for NeoDesk events. Wazuh's JSON decoder handles file and API delivery. For syslog, the pack's decoder selects the `neodesk` program tag before parsing the JSON. The JSON line is under 60 kB before framing. NeoDesk can shorten text or omit fields to keep the event within that limit. In the example, `<console-address>` is the public hostname of the NeoDesk console.

```json
{
  "integration": "neodesk",
  "neodesk": {
    "schema": 1,
    "event": {
      "id": "0193a5b0-7e1c-7000-8000-000000000064",
      "type": "session.ended",
      "category": "session",
      "action": "session_ended",
      "outcome": "success",
      "severity": "info",
      "time": "2026-12-05T10:36:00.123Z",
      "origin": "server",
      "source": "neodesk",
      "subject": "Remote session ended"
    },
    "server": {
      "instance": "f209fa43-bdf4-4fa2-850a-dc118bf1790a",
      "url": "https://<console-address>"
    },
    "device": { "id": "123456789", "name": "Office PC" },
    "session": { "kind": "remote", "duration_s": 1260 }
  }
}
```

### Fields

The alert holds the decoded values under `data.neodesk`. Optional fields are present when NeoDesk knows the value and the target allows it. A wildcard in the event column stands for the types with that prefix. An event with a device or organization only carries the corresponding fields when the source provides them.

Wazuh 4.x decodes both strings and JSON numbers as text. The usual index mapping stores them as `keyword`. For example, Wazuh stores the integer 1260 as `"1260"`. A value above 2147483647 can have a decimal suffix, as in `"3221225477.000000"`. Use the stored string in exact queries. NeoDesk ships no index mapping for these fields.

<!-- wazuh-fields -->

### Rules, levels and tags

The IDs below use the default base. Level 0 rules route events to other rules. Level 3 covers routine events, and level 4 covers some failures and changes to monitoring. Levels 5 to 8 cover access and administrative changes. Levels 10 and 11 cover suspicious activity such as repeated failed sign-ins. With Wazuh's default threshold of 3, rules at or above that level create alerts.

The rules use the `neodesk` group and category or authentication groups for filtering. Compliance tags appear in fields such as `rule.pci_dss` and `rule.gdpr`. A tag identifies an event related to a control. Some rules also carry MITRE ATT&CK technique IDs.

The rules for `audit.entry` (117069) and the sign-in types (117070 to 117075) also match actions without a more specific rule. The table shows single-event matches, including the isolated test rules. A Webhook test goes to its own webhook, and the Wazuh test uses the heartbeat.

When a hash chain check finds a break in the audit log, `audit_chain_broken` raises a level 10 alert and records the failing sequence number. A check that finds the chain intact writes `audit_verified`. The backup scheduler writes `backup_created` for automatic and manual runs. Downloading a full backup or a settings snapshot writes `backup_downloaded` at level 5. Existing audit entries keep their original actions. Their details show the outcome of an earlier chain check or how the backup was made.

<details>
<summary>Show the event and audit rule table</summary>

<!-- wazuh-rules -->

</details>

### Correlation rules

These rules can take the place of the single-event alert. Wazuh tries the higher-level child rule first, and the first loaded rule breaks a tie. The manager keeps recent events in memory. It forgets them on restart and can process events in a burst out of order. Counting is per Wazuh agent and per NeoDesk installation. The count includes the current event. The timeframe is in seconds.

Use `neodesk_correlation` to select these alerts in your own Wazuh rules and dashboards, regardless of the pack's rule base. The shipped dashboards also match the original descriptions so that alerts indexed before the group was added still appear.

<!-- wazuh-correlation -->

To change a threshold, copy the rule from `0012-neodesk_correlation.xml` into a later local file, add `overwrite="yes"` to the rule and change `frequency`, `timeframe`, `time` or `weekday` as applicable. Keep the same ID. Wazuh retains the original rule's parent and counting selectors. For example, set `frequency="8" timeframe="600"` on rule 117900 for eight failures in ten minutes. To turn it off, overwrite it with an extra field condition that NeoDesk events cannot meet.

```xml
<field name="integration" type="pcre2">^off\z</field>
```

To switch off every correlation rule, put the following inside `<ruleset>` in `ossec.conf`. Reload or restart after changing rules.

```xml
<rule_exclude>0012-neodesk_correlation.xml</rule_exclude>
```

### Dashboards

Open these under **Dashboard Management › Dashboards**. The time picker uses Wazuh's alert timestamp. The dashboard labels are in English. If several NeoDesk installations share Wazuh, filter by an ID in **Alerts by installation** to narrow the overview. Session duration appears in seconds in the latest sessions table. The security panels count alert records. Some records summarize several occurrences or report how many events a rate cap left out.

| Dashboard | What it shows |
|---|---|
| NeoDesk overview | Event categories, alert levels highest first, correlation alerts by rule and time, recent correlation alerts with console links, alert counts by installation, top rules, devices and accounts, and recent events |
| NeoDesk remote sessions | Session starts, refusals, file transfers, alarms and recent activity |
| NeoDesk sign-ins and accounts | Successful and failed sign-ins, brute-force alerts, failures by address and account, lockouts, second factors, and account and role changes |
| NeoDesk administration and fleet | Audit activity, access changes, backups, recordings, fleet task starts and run status |
| NeoDesk security events | Security reports by type, reason and address, relay reports, refused device tokens, waiting join requests and suppression summaries |

![NeoDesk overview with sample events over time by category, alerts by level highest first, and alerts by installation ID](shot:wazuh-dashboard-overview)

![Successful and failed sign-ins, brute-force alerts over time, and recent alerts with rule descriptions and console links](shot:wazuh-dashboard-sign-ins-and-accounts)

![NeoDesk security panels with sample reports by time, type and reason](shot:wazuh-dashboard-security-events)

## Limits

- File delivery confirms the line was written and synced to disk. An agent that is down across a rotation misses unread lines in the rotated file. NeoDesk rotates at about 52 MB, keeps five rotated files and waits five minutes between rotations. It pauses writes at about 210 MB during that wait.
- Wazuh's syslog input uses plain TCP or UDP. The socket write gives no confirmation that the manager received the event.
- API delivery defaults to 20 event requests per minute and allows at most 30. The effective limit also reserves five requests per minute from the connection budget for other operations. With a connection budget of five or less, API delivery cannot send events.
- Counting rules compare `neodesk.server.instance`, the installation UUID stored in the NeoDesk database and shared by its cluster nodes. The ID stays the same on a restored clone. Send a parallel clone's events to a separate manager if you need separate counts.
- Rule 117907 also compares the public console URL. Set the same public console URL on all NeoDesk nodes so the field is present and the same everywhere.

## Metrics

NeoDesk exposes these metrics alongside the other [Prometheus metrics](/docs/operations/monitoring).

| Metric | What it measures |
|---|---|
| `neodesk_wazuh_events_total` | Delivery attempts by connection, mode and result. Results include delivered, retry, failed and skipped. |
| `neodesk_wazuh_event_lag_seconds` | Age of the last event at its transport acknowledgement, by connection and mode. |
| `neodesk_wazuh_events_waiting` | Number of pending deliveries per connection. |
| `neodesk_wazuh_oldest_waiting_seconds` | Age of the oldest queued delivery per connection, or zero when empty. |
| `neodesk_wazuh_encode_check_failures_total` | Lines the encoder produced that failed the field catalogue's checks. |
| `neodesk_wazuh_loopback_state` | Latest heartbeat result by connection and state. |
| `neodesk_wazuh_loopback_delay_seconds` | Elapsed time of the latest heartbeat that reached the index, per connection. |
| `neodesk_wazuh_requests_total` | Requests by connection, endpoint and result. |
| `neodesk_wazuh_rate_limited_total` | HTTP 429 responses per connection. |
| `neodesk_wazuh_budget_wait_seconds_total` | Total time requests waited for the connection budget. |
| `neodesk_wazuh_budget_waiting_requests` | Requests currently waiting for the connection budget. |
| `neodesk_wazuh_agents` | Agents NeoDesk keeps, by connection and state. |
| `neodesk_wazuh_agent_links` | Agents linked to a device, by connection and how they were linked. |
| `neodesk_wazuh_link_suggestions_open` | Link suggestions waiting for a person, per connection. |
| `neodesk_wazuh_agent_sync_duration_seconds`, `neodesk_wazuh_agent_sync_failures_total`, `neodesk_wazuh_agent_sync_last_success_timestamp_seconds` | How long the last agent sync took, how many failed, and when the last one ended without an error. |
| `neodesk_wazuh_alerts_imported_total` | Alerts NeoDesk read and kept, per connection. |
| `neodesk_wazuh_alerts_collapsed_total`, `neodesk_wazuh_alerts_late_total`, `neodesk_wazuh_alerts_about_neodesk_total` | Alerts that joined a repeated alert's row, that the reread found late, and that are about NeoDesk's own events. |
| `neodesk_wazuh_alerts_skipped_total` | Alerts passed by, by reason: unreadable, of an agent an organization's connection doesn't have, or timestamped in the future. |
| `neodesk_wazuh_alert_lag_seconds`, `neodesk_wazuh_alert_reread_lag_seconds` | Time since the alert import last read everything, and how long the current reread has run. |
| `neodesk_wazuh_alert_reader_state` | 1 for the state each connection's alert reader is in, such as up to date, behind or stopped, and 0 for the others. |
| `neodesk_wazuh_alert_poll_errors_total` | Alert reads that ended with an error. |
| `neodesk_wazuh_state_devices`, `neodesk_wazuh_state_lag_seconds`, `neodesk_wazuh_state_sync_errors_total` | Devices with device data, the age of the oldest, and the failed reads, by connection and kind. |
| `neodesk_wazuh_vulnerability_findings` | Vulnerability findings by connection and severity. |
| `neodesk_wazuh_pack_runs_total` | Runs of the pack installer by operation and result. |
