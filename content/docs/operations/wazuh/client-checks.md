---
title: NeoDesk client checks in Wazuh
description: Have the Wazuh agent check that the NeoDesk app on each device uses your servers and key, keeps unattended access off and is recent enough.
order: 3
icon: receipt_long
related: /docs/operations/wazuh/agents, /docs/operations/wazuh/device-data, /docs/operations/device-audit-file
---

NeoDesk can give the Wazuh agent on a device a configuration-check (SCA) policy of its own. Wazuh then checks the NeoDesk app on that device like any other setting, and the results show in the device's [configuration checks](/docs/operations/wazuh/device-data#the-security-tab), in Wazuh and in its score.

## Switch it on

Open the connection under **Settings**, **Mail and notifications**, **Notification channels**, section **Wazuh** and switch on **Check the NeoDesk client's settings with Wazuh** in **NeoDesk client check**. It is off by default. **Minimum client version** is optional: three numbers, such as `1.6.0`. Empty means no version check.

![The NeoDesk client check on a Wazuh connection: the switch, a minimum client version of 1.6.0, and the download of the policy for agents NeoDesk doesn't manage](https://img.rath.li/neodeskapp/website/docs-wazuh/client-check-light-e4f3eb83.png "1342x994")

The policy reaches a device with the agent task, when NeoDesk [installs or takes over](/docs/operations/wazuh/agents) the agent. It goes next to the agent's `ossec.conf` with a line in NeoDesk's part of the configuration. A changed policy, for example after you change the minimum version or switch the check off, reaches devices only through the connection's [agent rollout](/docs/operations/wazuh/agents#roll-the-agent-out) while it is on: the rollout sees from each device's report that the device has another policy than it should and sends the task again. Installing or taking over the agent on one device places the policy as it is at that moment.

## What it checks

Each policy is made for one system, app and access policy, and holds only the checks that apply there. The check IDs are in NeoDesk's own range 950000 to 950099.

| Check | ID | Where it applies |
|---|---|---|
| Uses this installation's ID server | 950001 | Every policy. NeoDesk Desktop is checked in its options file, the Companion and NeoDesk Headless in their install-time file. |
| Uses no relay of someone else's | 950002 | Every policy. No relay means the ID server's host. |
| Checks this installation's key | 950003 | Every policy. |
| Lets nobody in by its permanent password | 950004 | NeoDesk Desktop, when NeoDesk decides that the device has no unattended access: first by the organization's connection mode, then by the device's access policy. Without either, there is no check. |
| Is the minimum version or newer | 950005 | When a minimum is set. On Linux it asks the device's own package manager (`dpkg-query -W` or `rpm -q` with the package's name), the only commands in the policy. On Windows, with a server after 4.0.0, it reads the value `Version` of `HKEY_LOCAL_MACHINE\SOFTWARE\NeoDesk\<app-name>`. |

| Device | Policy |
|---|---|
| Windows, NeoDesk Desktop | ID server, relay, key, permanent password, version (with a server after 4.0.0) |
| Windows, NeoDesk Headless | ID server, relay, key, version (with a server after 4.0.0) |
| Windows, the Companion | ID server, relay, key, only for a Companion installed with the MSI and a server; one built by the console's generator gets no policy |
| Linux, NeoDesk Desktop | ID server, relay, key, permanent password, version |
| Linux, NeoDesk Headless | ID server, relay, key, version |
| macOS | none yet |

On Windows, NeoDesk Desktop and NeoDesk Headless write their version to that registry value when they are installed, updated or their service starts, whichever installer was used. A 4.0.0 server checks the version on Linux only. Clients released up to 1.6.0 don't write it and fail the version check until they are updated. Wazuh shows that check as failed, not as not applicable. The Companion's version counts on its own, so it gets no version check. A Linux system whose name doesn't say whether it uses deb or rpm packages gets no version check. NeoDesk Headless installed from the tar.gz has no package and fails the version check. On every system a pre-release of the minimum counts as older: with a minimum of 1.5.0, 1.5.0-rc.4 fails and 1.5.1-rc.1 passes.

When one of this installation's values doesn't fit a check, for example no public ID server is set, that check is left out and **Checks left out of the policy** names it.

The file is named `neodesk-client-<hash>.yml`, with eight hex digits of a hash of its text, so a changed policy is a new file.

## When the results show

After NeoDesk places or changes the policy, Wazuh often shows its results only after the agent's next scan, every 12 hours by default. To see them sooner, shorten the scan interval in the agent's own SCA settings; NeoDesk doesn't change it.

Until then the **Security** tab says that the policy is on the device and that Wazuh shows its results after the agent's next scan. Results Wazuh still lists from an earlier version of the policy are marked as such and left out of the device's score. Neither counts as a failure of the agent task or the rollout.

## Agents NeoDesk doesn't manage

For an agent you installed yourself, download the policy under **Policy for agents NeoDesk doesn't manage** on the connection page, with the device's system and app, or print it with the command line. Replace `<connection>` with the connection ID from `neodesk wazuh list`:

```bash
neodesk wazuh sca-policy <connection> --os linux --product neodesk-headless --format deb
```

Save it under the name in its `file:` line next to `ossec.conf` (`/var/ossec/etc/` on Linux, `C:\Program Files (x86)\ossec-agent\` on Windows) and name it in the agent's `ossec.conf` with its full path:

```xml
<sca>
  <policies>
    <policy>/var/ossec/etc/neodesk-client-1a2b3c4d.yml</policy>
  </policies>
</sca>
```

The downloaded policy has no permanent-password check, which needs a device's access policy. When NeoDesk makes a new policy, it has a new name: replace the file and the line, or the agent keeps the old one. On Linux Wazuh's own `wazuh` group can write `/var/ossec/etc`, so Wazuh's account could change the policy and the commands root runs for it, as it can already through `ossec.conf`.
