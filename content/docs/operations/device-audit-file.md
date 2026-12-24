---
title: Device audit file
description: NeoDesk apps write their own events to a local file the Wazuh agent on the device reads, with rules that alert on sessions and the changes after them.
order: 9.7
icon: fact_check
related: /docs/operations/wazuh, /docs/operations/siem-forwarding
---

NeoDesk Desktop, the Companion and NeoDesk Headless can write what happens on the computer to a local file, one JSON event per line. A Wazuh agent on the same computer reads it, so sessions show up on that computer's agent even when they never went through your NeoDesk server: a direct connection to the computer's port, or a session through another ID server.

The lines have the same form as the events NeoDesk Server sends to Wazuh, with `neodesk.event.origin` set to `device` and event types that start with `client.`. The rules and decoders for them come with the rules for NeoDesk's events, see [Wazuh integration](/docs/operations/wazuh#install-the-rules-and-decoder).

## Switch it on

The file is off by default. Two settings turn it on:

| Setting | What it does |
|---|---|
| `nd-audit-file` | `Y` writes the file. |
| `nd-audit-file-names` | `Y` adds the folder and the largest file's name to file transfers. Without it a transfer has its direction, the number of files and their size. File names are personal data, so this is off by default. |

From the console there are two ways to switch them, both off by default:

- An access rule (**Access rules** under the device list) has **Device audit file for the Wazuh agent** and **File names in the device audit file**. Devices that match the rule get the settings from the server. Changing **File names in the device audit file** also needs the permission **Change server settings**, because it decides which personal data the devices write.
- A Wazuh connection (**Settings**, **Integrations & mail**, **Notification channels**, section **Wazuh**) has **Device audit file on devices with an agent NeoDesk manages**. It switches the file on for every device whose Wazuh agent NeoDesk [installed](/docs/operations/wazuh/agents#install-the-agent-on-a-device) through that connection, or [took over](/docs/operations/wazuh/agents#take-over-an-agent-someone-else-installed) with **Let NeoDesk manage it**. It never switches on file names. When NeoDesk installs or takes over the agent, it adds the file to the agent's configuration itself.

An access rule wins over the connection's switch: a rule that switches the file off keeps it off on its devices. While the server sends neither, the device keeps its own setting. macOS devices and Linux devices other than NeoDesk Headless don't get the two settings from the server yet; the console says so next to both switches.

On a Windows device or NeoDesk Headless, an administrator can also set them on the device. On Windows, in PowerShell as Administrator, with Desktop in its default folder:

```powershell
Start-Process -FilePath "$env:ProgramFiles\NeoDesk Desktop\neodesk.exe" -ArgumentList @('--option', 'nd-audit-file', 'Y') -Wait -NoNewWindow
```

On NeoDesk Headless:

```sh
sudo neodesk --option nd-audit-file Y
```

A change applies to the next event; nothing restarts. Switching the file on is its first line, switching it off its last.

## What is written

| Event | When |
|---|---|
| `client.session.started` | An incoming session was let in: the caller's ID, name and address, the kind of session (remote control, view only, files, terminal, port forward, camera), whether it came through a relay, peer to peer or straight to the computer, through which ID and relay server, and how it was let in (permanent or one-time password, a click, unattended access, Headless). |
| `client.session.ended` | The session ended, with its duration and why. |
| `client.session.refused` | A connection was refused: wrong password, too many tries, second factor wrong, address or ID not allowed, refused by a setting or the organization's policy, the person at the computer said no, nobody answered. |
| `client.file_transfer` | A file transfer ended: done, failed or cancelled, with the files and bytes the computer itself read or wrote. |
| `client.terminal.opened`, `client.terminal.closed` | A terminal was opened or closed. |
| `client.elevation` | The caller asked to run the app with administrator rights. |
| `client.unattended_changed` | The permanent password was set, changed or removed (never the password itself), or how the computer accepts sessions changed. An administrator clearing the server's unattended access decision with `neodesk --clear-unattended-access` is written here too, as `server_decision` removed. |
| `client.server_changed` | The ID, relay or API server the computer uses changed, with the old and the new server. |
| `client.audit_changed` | One of the two settings above changed. |
| `client.service.started`, `client.service.stopped` | The NeoDesk service started or stopped, with the app's version. |
| `client.response.released` | An administrator of the computer released a block of new sessions or an isolation that NeoDesk had put on it. |
| `client.audit.dropped` | Events the app couldn't write (a full disk, for example), with their number, as soon as writing works again. |

The caller's ID and name are what the caller says about itself, written as it sent them. The address is the connection's: for a relayed session it is the relay's. Servers are written only as a name or address with a port, never with anything else a setting may contain. Each line says in `neodesk.event.observed_by` whether the NeoDesk service saw the event itself or took it from the app in the signed-in person's session.

No line contains a password, key, token, one-time code, clipboard content, terminal input or output, or file content.

## Where the file is

| System | Path |
|---|---|
| Windows | `C:\Program Files\NeoDesk Audit\device-audit.json` |
| macOS | `/Library/Logs/NeoDesk Audit/device-audit.json` |
| Linux | `/var/lib/neodesk-audit/device-audit.json` |

The folder is in a place where only administrators can create anything, and NeoDesk makes it itself. On Windows only SYSTEM and Administrators can open it. On macOS and Linux the folder and the file belong to root and the group root, the folder with 0750 and the file with 0640, so root and members of the file's group can read it. The Wazuh agent runs as SYSTEM or root and can read it; other people on the computer can't read, change or delete it.

If something else is already at that path, for example a folder someone created with other rights, NeoDesk doesn't use it and doesn't change it. It writes nothing, notes "audit file unavailable" with the reason in its log, and checks again every minute. Remove what is there and the file starts.

The file is rotated at 10 MB and keeps two older files (`device-audit.json.1`, `.2`).

## Let the Wazuh agent read it

An agent NeoDesk installed or took over reads the file already: NeoDesk's block in its configuration names it. For an agent you installed yourself, add the file to the agent's configuration, or to the agent group's `agent.conf`, with the path of the computer's system:

```xml
<localfile>
  <log_format>json</log_format>
  <location>/var/lib/neodesk-audit/device-audit.json</location>
  <only-future-events>no</only-future-events>
</localfile>
```

On the manager, the decoder `neodesk-device` in `0005-neodesk_device_decoders.xml` takes these lines before Wazuh's own JSON decoder. It decodes the line and adds the host of the session's ID server and relay, as `neodesk_hosts.rendezvous` and `neodesk_hosts.relay`, for the rules below: without a scheme such as `https://`, port or trailing dot. Each event raises its own rule, 117094 to 117107 at the default base; the rule table is on [Wazuh integration](/docs/operations/wazuh#rules-levels-and-tags). These rules take a line only when the agent read it from the device audit file at one of the paths above: the same line from another file or in a syslog frame raises none of them. On Windows the path in the agent's configuration may use any drive letter, any case and `\` or `/`.

## Endpoint rules

These rules come in the file `1000-neodesk_endpoint.xml`. It loads after Wazuh's own rule files, because some of the rules hang on Wazuh's rules for Windows and Linux.

| Rule | Level | Alerts when |
|---|---|---|
| 117908 | 12 | A computer let in a session that came through an ID server not in `neodesk-servers` |
| 117909 | 12 | A computer let in a relayed session whose relay isn't in `neodesk-servers` |
| 117916 | 5 | A computer let in a direct session to its own port, through no ID server or relay |
| 117917 | 10 | A computer let in a direct session while `neodesk-servers` is kept: the session came past every server in the list |
| 117910 | 13 | A member was added to the local Administrators group of a Windows computer (event 4732, Wazuh's rule 60154) within 30 minutes after the computer let in a session |
| 117911 | 13 | usermod added a user to the sudo, wheel or admin group of a Linux computer (Wazuh's rule 2946) within 30 minutes after a session; Wazuh 4.14 and later |
| 117912 | 13 | A Windows event log was cleared (Wazuh's rules 63103 and 63104) within 30 minutes after a session |
| 117913 | 13 | Defender's protection was switched off (Wazuh's rules 62152, 62157 and 62159) within 30 minutes after a session |
| 117914 | 13 | The Windows firewall was switched off (Wazuh's rule 67005) within 30 minutes after a session |
| 117915 | 13 | gpasswd added a user to the sudo, wheel or admin group of a Linux computer (Wazuh's rule 2960) within 30 minutes after a session |

"After a session" counts every session the computer let in: through your servers, through an unknown ID server or relay, or direct. Wazuh counts per agent: a session on one computer and a change on another never add up. A removal from the Administrators group (event 4733) raises none of them. Rules 117910 to 117915 need the Wazuh rules they hang on, and those need the agent to read the right logs: the Windows Security channel with group management audited, the System channel, Defender's and the firewall's channels, and the authentication log on Linux. When your ruleset leaves out one of those Wazuh rules, Wazuh drops the endpoint rule that hangs on it with a warning and loads the others. Wazuh has no rules for a cleared log or switched-off protection on Linux and macOS, nor for a new administrator on macOS, so these rules don't cover them.

With the [alert import](/docs/operations/wazuh/device-data#import-alerts) on, these alerts can raise NeoDesk alerts like any Wazuh alert: the rule **Wazuh alert of level 12 or higher** that NeoDesk makes takes those of level 12 and up, and a "Wazuh alert" rule can take [response actions](/docs/operations/wazuh/response#actions-on-a-wazuh-alert-rule) on the device.

### The list of your servers

Rules 117908 and 117909 compare the session's servers with the list `neodesk-servers` on the Wazuh manager. The list ships with one placeholder line. While the list holds only its placeholder, or hosts without the line `neodesk:maintained`, every session would look like one through an unknown server, so the two rules stay quiet. Fill it with every ID server and relay your computers use, the way the computers have them set, without port and in lower case, with IPv6 addresses in their short form (`2001:db8::7`), in double quotes and without brackets:

```text
neodesk:maintained
desk.example.com:server
relay-fra.example.com:relay
"2001:db8::7":relay
```

Then let Wazuh read the list again, for example with a reload of analysisd on Wazuh 4.13 and later or a restart of the manager. A direct session to the computer's own port names no server and raises neither rule: it raises rule 117916, and rule 117917 once the list has the line `neodesk:maintained`.

NeoDesk's own hosts are written in lower case, so keep the list in lower case. The decoder drops a trailing dot, a scheme and the port before the rules compare. An entry with an upper-case letter, or an IPv6 address not in its short form, never matches: the pack's install, from the console or with `install.sh`, names each such entry with the form to write and installs the pack anyway.

## Limits

- The file is written only by an installed app. An app that runs without being installed writes nothing, also when it runs as an administrator.
- On macOS and Linux, incoming sessions are handled by a process of the signed-in person. It hands every event to the NeoDesk service, which writes it and marks it as reported by that process. A person can end that process (the service starts it again): its open sessions are then written as ended, but events it hadn't handed over yet are lost.
- Outgoing sessions from the computer are not written.
- The rules trust only lines from the file's own path, but anyone with administrator rights on the computer can write lines into the file. The rules can't tell such a line from one NeoDesk wrote.
- Lines that reach Wazuh in a syslog frame or from another file raise none of the rules for the file.
