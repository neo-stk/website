---
title: Scheduled tasks
description: Run scripts, installs and updates on many computers, hand out printers and drives, chain steps into workflows and scan computers for security gaps.
order: 16
icon: deployed_code
related: /docs/console/alerts-and-automation, /docs/console/inventory, /docs/people/organizations
---

**Scheduled tasks**, under **Manage**, **Automation**, does work on many computers at once. It has four tabs: **Resources**, **Tasks**,
**Workflows** and **Compliance**.

The page needs **Manage organization devices**, which Super admin, Administrator
and Global admin have by default.

## How the work reaches a computer

The server sends each job in its answer to the computer's next heartbeat.
A task waits up to seven days for an offline computer. A resource list or scan
waits one day.

A managed [NeoDesk Companion](/docs/console/companion) takes fleet work like
NeoDesk Desktop. Generic incoming-only builds and Quick Support sessions
cannot take fleet tasks. The server skips those devices when a group,
organization or other selection includes them. If a managed Companion is
refused because its app is older, update it and wait for its next heartbeat.
If a Windows Companion still waits for an administrator on the computer to
choose **Allow**, the console refuses tasks for it with a notice saying so;
after **Allow**, it takes a few seconds before tasks run.

When the server has no fleet functions, a notice at the top says so. The
forms still open, so you can see what can be set, and a workflow can still be
laid out and exported.

## Let a server manage a computer {#let-a-server-manage-a-windows-computer}

Tasks run with full rights, so an administrator of the computer has to allow
its server first: on an installed Windows computer from version 1.7.1 of the
apps, on Linux, macOS and with NeoDesk that isn't installed from 1.7.2. An
install or a server setup with administrator rights does that by itself. Without
HTTPS a join first shows the server and its key and asks an administrator, see
[Join from the command line](/docs/getting-started/connect-a-client#join-from-the-command-line).
When a person without those rights sets the server in the app, sessions work, and
tasks fail with "This device can't run tasks that need administrator rights."

To allow the server afterwards, open **Settings**, **Server** in the app and
click **Allow** (in a Companion installed from an invite, **Allow** is under
**Get help**). An administrator confirms, sees the server's address and key,
and clicks **Yes**. In an elevated PowerShell this does the same, for Desktop
or for Companion:

```powershell
& "$env:ProgramFiles\NeoDesk Desktop\neodesk.exe" --allow-server
& "$env:ProgramFiles\NeoDesk Companion\neodesk.exe" --allow-server
```

On Linux the Server page shows the command to run instead of the button:

```bash
sudo neodesk --allow-server
```

- The permission belongs to the server's key. A new address of the same
  server keeps it, another server needs it again. Once a server is allowed,
  changing its key or API address needs **Unlock** on the Server page.
- The window says so when the server didn't prove that the key is its own. It
  can prove it only over https with a certificate the computer trusts. On a
  network without https, compare the key with the one your console gives you.
- Until it is allowed, the server changes none of the settings that a person
  has to unlock on that computer, and it leaves the update channel to the
  computer. NeoDesk Desktop also still asks before staff connect, whatever the
  organization's policy says about
  [staff who may connect without asking](/docs/console/unattended-access#session-approval-from-the-policy).
- On an installed Linux computer or Mac, a server set before version 1.7.1
  counts as allowed. The [USB and drive rules](/docs/console/usb-and-drive-access)
  need the same permission.
- Where NeoDesk runs without its service (portable, Flatpak, AppImage, a Mac
  without the background service), staff ask for each session from version
  1.7.2 on, and the server can't set a new device password.
- NeoDesk Headless has the same command and no window. Until it is allowed,
  the server gets no terminal and no files there either.
- A server set with a rollout token (`--enroll`) or by an installer with its
  server built in is always allowed, because only an administrator can set it
  that way.
- After you remove NeoDesk from a Linux computer and install it again, the
  computer is still joined, and an administrator has to allow the server again.
  An update doesn't need that.

### Who allowed the server {#who-allowed-the-server}

From version 27.1 of the apps on, the computer tells the server when an
administrator allows it or takes that back. The entry is under **Manage**,
**Reports and log**, **Server events**, as "Server allowed full rights on the
computer" or "Server no longer allowed full rights on the computer". Its details
give:

- how it was done: on the Server page, on the command line or by the installer
- the time on the computer
- the administrator's account on the computer, when the app knows it
- the accounts that were connected to the computer at that moment

The entry is the computer's own report, and the details say so. The server can't
check it. While the computer can't reach the server, the report waits for up to
seven days. A server that was set before an update isn't reported, because nobody
decided anything then.

### Manage a Linux desktop

From NeoDesk Desktop 1.8.0 on, your server can manage a Linux desktop as it
manages a [Mac](/docs/console/companion#manage-a-mac). Join the computer with an
invite link that starts with `https://`, with your console's address for
`<server-address>` and the link's code for `<invite-code>`:

```bash
sudo neodesk --join "https://<server-address>/join/<invite-code>"
```

The one-line install command from
[Add a computer](/docs/console/add-a-computer#on-linux) does this too when your
console has HTTPS. A link that starts with `http://`, or the code alone, joins
the computer without letting the server manage it. If the computer is already
managed by a server, an `http://` link or a bare code is refused until you
leave that server first.

Then approve the computer's background service in the console: open the device
and click **Approve** under **Background service**. The command prints the
fingerprint of the service's key. Approve only when the console shows the same
one. Until then, tasks with administrator rights wait. When you move a managed
Linux desktop to another server, the service creates a new key after it
restarts; read its fingerprint before approving:

```bash
sudo neodesk --service-key
```

From then on:

- Tasks that need administrator rights run, also while nobody is signed in.
  Scripts run as the person who is signed in.
- It takes a [Wazuh agent](/docs/operations/wazuh/agents).
- You can [isolate the computer and lock its screen](/docs/operations/wazuh/response).

To end it while the `neodesk` service is running, run this on the computer:

```bash
sudo neodesk --leave-server
```

The computer stays with its server, but the service takes no more work and the
server needs an administrator's approval again for full rights.

After you remove NeoDesk and install it again, join the computer with its https
link again. An update doesn't need that.

## Resources

A resource is a printer, a network drive, DNS servers, a VPN or a proxy that
the computers of one organization get. Pick the **Organization**, then click
**Add resource**:

- **Name** and **Type**.
- **Address or path**: for example `\\server\printer` for a printer,
  `\\server\share` for a network drive, `8.8.8.8, 1.1.1.1` for DNS servers.
- **Devices that receive it**: the whole **Organization**, a **Group** or a
  **Device**, with the group's name or the device ID in **Name or ID**.

The list is the whole state the computers should have. Each computer checks
it every five minutes with its heartbeat and sets up what is new. What a
later list no longer has, the app takes away again. **Status** in the table
says on how many devices a resource is applied, and with **Not supported** on
how many it can't be. A resource that waits for somebody to sign in on the
computer is sent again every 15 minutes. After a reinstall the computer gets its
resources again. Deleting a resource removes it from the computers.
What a computer can't remove is listed on its
[device page](/docs/console/device-details#overview), under **Still on the
computer**.

From version 27.1 of the apps, on a [managed Linux desktop](#manage-a-linux-desktop)
and a [managed Mac](/docs/console/companion#manage-a-mac) the background service
sets up the DNS servers and the proxy itself, so they apply even when nobody is
signed in. Approve the service's key first under **Background service** on the
device. On a Mac, switching the service off also removes the DNS servers and the
proxy, because that ends the server's management.

## Tasks

A task runs one job on the computers you name, right away or on a schedule.

![The Tasks tab with three tasks: a script once at a set time, updates every week and an install right away, each waiting for its devices](shot:fleet-tasks)

Click **Create task**:

- **Task** name and **Type**.
- **Devices**: device IDs or group names, separated by commas. `org:` with an
  organization's ID, `group:` and `tag:` with a name pick all their devices.
  `field:` with a key, an operator and a value picks the devices whose
  [device field](/docs/console/device-fields) has that value, for example
  `field:customer:eq:Kestrel Freight` or `field:contract_end:max:2027-03-31`.
  The operators are `eq`, `contains`, `min` and `max`, and
  `field:<key>:empty` and `field:<key>:notempty` need no value. Like every
  other entry, several `field:` entries add up. A
  [field group](/docs/console/devices#field-groups) is named like any group.
  A task can name up to 500 entries.
- When it runs: **Right away**, **Once, at a set time**, or **Repeating
  (cron)** with a cron expression such as `*/5 * * * *`. The server reads the
  times in its own time zone.
- **Hold alerts for these devices while the task runs**, for update, install,
  restart and script tasks: every run of the task, whether it runs right away,
  once, on its schedule or through **Run now**, opens a
  [maintenance window](/docs/console/maintenance-windows) for the devices of
  that run, from its start until its last device reports, plus 15 minutes. A
  run while the window is still open adds its devices to it. A device that
  hasn't come back by then still raises its alert. The task keeps the option,
  and you can change it when you edit the task. It's ticked by default for
  update and restart tasks.
- **Script or command**: what the type needs, see the table.
- **Retries**, 0 to 3, and **Time limit in seconds**, 30 to 3600. A run that
  takes longer is stopped and counts as timed out.

| Type | What runs on the computer | Script or command |
|---|---|---|
| **Script** | The script, in PowerShell on Windows and a shell on Linux and macOS | The script |
| **Install** | The package from winget on Windows, Homebrew on macOS, or apt-get, dnf, zypper or yum on Linux; or an installer downloaded over https | A package name, or an https address with the installer's arguments after it |
| **Update** | The system's updates | Nothing |
| **Restart** | A restart of the computer one minute later, with a notice | Nothing |
| **Copy file** | A download to a path on the computer | **Source path or address** (an https address), **Destination path** (such as `C:\Tools\file.exe`) and, to check the file, **SHA-256 (optional)** |
| **Change registry** | An import of the text as a .reg file, on Windows only | The registry entries |

Install, update, restart, copy file and registry tasks need administrator
rights. A run fails with a reason if the device cannot run it with those
rights.

- On Windows, the installed Companion service runs tasks as LocalSystem.
  Registry tasks are available only on Windows.
- On a [managed Mac](/docs/console/companion#manage-a-mac), the Companion's
  background service runs install, update, restart and copy file tasks as
  root. A Homebrew package installs as the account Homebrew belongs to.
  Scripts and compliance scans run as the signed-in user.
- On a [managed Linux desktop](#manage-a-linux-desktop), the background service of
  NeoDesk Desktop runs the tasks that need administrator rights as root, and
  scripts run as the signed-in user. NeoDesk Headless runs as root and takes
  administrator tasks as well. NeoDesk Companion for Linux takes no tasks.

A `field:` entry can only name a field you can see. To accounts that don't see
the field, such as a restricted one, the task shows the entry as
`field:(hidden)`, and only an account that sees the field may change the
task. A scheduled run picks the devices by their values at that moment.

![The Create task sheet for an update of tag:server right away, with Hold alerts for these devices while the task runs ticked](shot:fleet-tasks-hold-alerts)

Click a task to see its last run computer by computer: the state, the exit
code, the attempt and when it finished, and below that what the computers
printed. A failed run goes again while the task has retries left. **Retry**
starts a failed task again. A computer that hasn't finished an earlier run of
the task is skipped, so a schedule doesn't pile up runs for an offline
computer.

## Workflows

A workflow chains steps. Add steps from the list on the left by clicking or
dragging them onto the canvas, then connect the dot on the right of one step
to the dot on the left of the next, or use **Connect to** in the step
settings on the right. The toolbar has the list of saved workflows, **New
workflow**, **Export** to save it as a JSON file, **Dry run**, **Run…** and
**Save**, which asks for a name.

| Group | Steps | What they do in a run |
|---|---|---|
| Start | **Manual trigger**, **Schedule**, **Alert raised**, **Wazuh alert** | **Manual trigger** and **Schedule** name the **Devices** they run on; **Schedule** starts the workflow on a cron expression. **Alert raised** and **Wazuh alert** start the workflow on the device an alert is about, see [Workflows from alerts](/docs/operations/wazuh/response#workflows). A manual run doesn't start their branch. |
| Conditions | **Operating system check**, **Threshold**, **Time window** | Keep only the computers with that system, or with CPU, memory or disk use past a value at their last report, or go on only inside the hours and days you set, in the server's time. |
| Actions | **Run script**, **Install software**, **Restart service**, **Copy file**, **Send message**, **End sessions**, **Block new sessions**, **Lock the screen**, **Isolate from the network**, **End the isolation**, **Wazuh active response** | The first four become a task on the computers that got this far. **Send message** posts its **Message** to notification channels and shows it on the computers that can show it. The others are [response actions](/docs/operations/wazuh/response#workflows) on those computers, within the limits of automatic responses. |
| Results | **Log output**, **Send alert**, **Start another workflow** | The output stays with each task. **Send alert** posts an alert with its **Severity** to notification channels. Up to three workflows can start each other in a chain. |
| Change data | **Read JSON**, **Filter**, **Delay** | **Delay** starts the steps after it up to a day later. **Read JSON** and **Filter** don't run yet. |

**Dry run** walks the workflow and shows what each step would do, with
nothing changed on the computers. Use it before **Run…**, which asks first and
then makes the tasks.

### Send alert and Send message

These two steps post to the
[notification channels](/docs/console/settings/notification-channels) when a
run starts, once per step and run, not once per computer.

![The workflow builder with a manual trigger connected to Alert on-call and Tell technicians, and the settings of the Send alert step on the right: Message, Severity and the ticked channels](shot:fleet-workflow-alert)

- **Message**: the text, at most 2000 characters. **Send message** needs one;
  an alert without one says the step's name.
- **Severity** (only **Send alert**): **Info**, **Warning** or **Critical**,
  **Warning** at first.
- **Channels**: the channels the step posts to. Without a pick, an alert goes
  to every channel that subscribes to **Workflow alert**, and a message to
  every channel that subscribes to **Workflow message**. A channel that is
  picked and subscribes gets it once. A channel limited to an organization or a
  device group gets only the computers inside its limit, and nothing when none
  of them is. Which channels you can pick is under
  [Channels as recipients](/docs/console/settings/notification-channels#channels-as-recipients).
  When the account a workflow runs as can't reach a saved channel, or the
  channel's limit doesn't fit the step, the run leaves it out and says so.

The post names the workflow and the computers that reached the step, and
links to the workflow builder. A step that no computer reaches, for example behind a **Threshold** that
none passes, sends nothing. A **Delay** before the step delays the tasks but
not the message. Webhooks that subscribe to **Workflow alert** or **Workflow
message** get the same events; see [Webhooks](/docs/console/settings/webhooks#events).

## Compliance

**Compliance** shows how each computer of your organizations does in a
security scan: firewall, disk encryption, system updates, antivirus and
screen lock, as far as the system can answer them. The **Score** is the share
of checks it passed. A summary above the table counts the computers that meet
the rules, those with warnings and the critical ones.

The server scans every computer in an organization once a day. **Scan** in a
row, or **Scan all devices**, asks for a new scan, which waits for the
computer's next heartbeat. The row menu has **Checks and software**, with each
check, what the computer reported and its installed software, and **Fix
automatically**. That asks the computer to repair what it can, such as a
firewall that is off or missing updates, and can restart services. A click on
the row opens the device panel.
