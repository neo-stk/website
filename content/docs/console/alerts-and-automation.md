---
title: Alerts and automation
description: Get an alert when a device crosses a limit, look through and acknowledge the alerts, and run a script on a device or restart it.
order: 15
icon: notifications_active
related: /docs/console/fleet-tasks, /docs/console/network-monitoring
---

**Alerts and automation**, under **Manage**, **Automation**, has five tabs:
**Alert rules**, **Alert history**, **Remote commands**, **Maintenance**
(see [Maintenance windows](/docs/console/maintenance-windows)) and
**Responses** (see [Response actions](/docs/operations/wazuh/response#rules-and-workflows)). A rule watches a
value that devices report and raises an alert when it crosses the limit you
set.

![The Alert rules tab with three rules: their condition, threshold, severity, which devices they watch and whether they are enabled](shot:automation)

The page needs **Change server settings**, which only Super admin,
Administrator and Server admin have by default. Creating and changing rules,
acknowledging alerts and sending commands also need write access to the page
in a person's [console access](/docs/people/permissions#console-access). The **Remote commands** tab also needs **Connect to devices**, so a Server admin
sees the other four tabs without it.

## Alert rules

Click **Create rule** and fill in:

- **Rule name**, and a **Description** that shows under the name in the list.
- **Condition**: what the rule watches. The hint under it says when the
  server checks it.
- **Comparison** and **Threshold**: for example **Greater than** 90 for
  90 %. Usage is in percent, durations in seconds.
- **Applies to**: **All devices**, or **One device** and its **Device ID**.
- **Severity**: **Info**, **Warning** or **Critical**. It is a label that
  makes urgent alerts stand out and changes nothing else.
- **Enabled**: a disabled rule stays in the list but raises no alerts.
- **Recipients**: the **Mail addresses** and **Channels** the rule's alerts
  go to; see [Alert mail and channels](#alert-mail).

| Condition | Checked |
|---|---|
| **Time offline (seconds)** | Once a minute, for every device. Online, banned and deleted devices and RDP and VNC targets are left out. |
| **CPU use (%)**, **Memory use (%)** | With each usage report a device sends, every few minutes while it is on |
| **Disk use (%)** | With each usage report; the fullest disk counts, without removable disks and network drives |
| **Time idle (seconds)** | With each usage report from a device that [shares its idle time](/docs/project/privacy#idle-time) |
| **Date field** | Once a day, and right after the rule is saved. See [Date fields](#date-fields). |
| **Custom** | Never. A custom rule has no value the server can measure, so it raises no alerts by itself. |
| **Wazuh alert** | Each time NeoDesk reads alerts from Wazuh. See [NeoDesk alerts from Wazuh alerts](/docs/operations/wazuh/device-data#neodesk-alerts-from-wazuh-alerts). |

NeoDesk Desktop, Companion and Headless send the value of their fullest disk from
version 1.8.0 on. For older versions, disk rules with **Greater than** and
**Greater or equal** use the value of all disks together, and the alert says **Disk
use, all disks together (%)**. It comes later than one for the fullest disk would, and USB
disks count too, on Linux also SMB and sshfs mounts. Disk rules with another
comparison don't fire for these versions.

Rules for **Time idle** need the switch **Share idle time with the server**,
which is off at first and comes with version 1.8.0 of the apps. Turn
it on for an organization with the
[policy](/docs/console/policies#idle-time) of the same name, or on one computer
in NeoDesk Desktop under **Settings**, **Security**, **Permissions**. These rules take **Greater than** and at least
600 seconds (10 minutes) only, so that nobody can tell from the alerts when
someone starts and stops work. An older rule with another comparison or a
shorter time stays in the list and says **Doesn't run for NeoDesk's apps**.
NeoDesk Headless doesn't send idle time. On Linux with
Wayland, only GNOME tells the app how long nobody used the computer.

A usage report whose time is more than ten minutes off the
server's clock isn't checked, so a device with a wrong clock raises no usage
alerts.

A device that stays over a limit raises one alert per rule, however long it
stays there. When it has been back within the limit and goes over it again, the
next alert comes, at most one every five minutes per rule and device. While a
[maintenance window](/docs/console/maintenance-windows) holds a device, its
alerts are written but not sent. An offline
device raises one alert per rule for each time it goes offline, however long
it stays away.

### Date fields {#date-fields}

**Date field** warns before a date in a [device field](/docs/console/device-fields) comes, such as a contract end or a warranty date. Instead of **Comparison** and **Threshold**, the form asks for:

- **Date field**: the field, picked from the date fields you can see.
- **Days ahead**: how many days before the date the alert comes, from 0, which alerts on the day itself, to 3650.

Each device alerts once per date: when its date is that many days away or less. A date that has already passed alerts once at the first check. When someone sets a new date, the device alerts again once the new date comes within the days. A device without a value of its own counts with the field's default; deleted devices are left out. The server checks once a day, in its own time zone, and right after you save the rule. The rule list shows the field's key under the condition.

Only an account that sees the field may create or change a rule about it. The alerts of a restricted field say that the date is near and leave the date out, in the alert history, the mail and what integrations get. A field of an organization counts only on that organization's devices.

**Edit** and a click on the row open the rule again. The row menu has
**Enable** or **Disable**, **Pause**, and **Delete**, which also removes the
alerts the rule raised.

### Pause a rule {#pause}

Instead of turning a rule off while you work on something, pause it. **Pause**
in the row menu offers **For 1 hour**, **For 4 hours**, **Until tomorrow
08:00** and **Until a date you pick**. A paused rule raises no alerts, shows
**Paused until** the time and who paused it, and turns itself back on at that
time, also when the server was restarted in between. **Resume now** ends the
pause early.

**Disable**, and unticking **Enabled** in the rule form, first ask **Pause it
for a while instead?** with the same choices. **Pause** pauses the rule for
the time you picked; **Turn off for good** still turns it off.

![The question Pause it for a while instead? after Disable on the rule Memory nearly full, with For 1 hour picked and the buttons Turn off for good, Cancel and Pause](shot:automation-pause-question)

To silence one device only, open the alert's menu in **Alert history** and
pick **Mute this rule for this device**, with the same choices. The rule keeps
alerting for every other device; the rules list says for how many devices it
is muted, and **Unmute** under **Muted for one device** below the list ends
a mute early.

![The Alert rules tab with Lab server offline paused until 08:00 tomorrow and CPU running hot with quiet hours from Monday to Friday, 22:00 to 07:00](shot:automation-snooze)

Rules that have been off for more than 30 days are listed in a hint above the
rules, so a rule someone turned off during an update doesn't stay off
unnoticed.

Every pause, mute, resume and the automatic resume at the end are in the audit
log. From the command line:

```sh
neodesk automation rule-pause 7 --minutes 240
neodesk automation rule-resume 7
neodesk automation rule-mute 7 --device 123456789 --minutes 60
neodesk automation snoozes
```

### Quiet hours {#quiet-hours}

In a rule's quiet hours its alerts are recorded in **Alert history** but not
sent. Tick **Use quiet hours** in the rule form and set:

- **Days**, **From** and **To**: an end at or before the start is on the next
  day, so 22:00 to 07:00 is one night.
- **Time zone**: the server's unless you pick another.
- **When quiet hours end**: **Send one summary** mails the rule's recipients
  one mail listing what happened and posts one message to its channels;
  **Drop them** sends nothing.
- **Send at once anyway for**: **Critical**, **Warning and above** or
  **Never**. Alerts of that severity go out right away, quiet hours or not.

![The Quiet hours section of the rule CPU running hot: Monday to Friday from 22:00 to 07:00 in the server's time zone, Send one summary picked and Critical alerts sent at once](shot:automation-quiet-hours)

The rules list shows the quiet hours in the rule's status, for example
**Quiet Mon–Fri 22:00–07:00**, and quiet alerts carry a **Quiet hours** tag
in **Alert history**. Webhooks and channels can subscribe to **Quiet hours
summary**.

### Alert mail and channels {#alert-mail}

A rule's alerts go to the recipients under **Recipients** in the rule form.

![The rule form scrolled to Recipients, with two mail addresses and the channels Office Gotify and Server room on Discord ticked](shot:automation-recipients)

- **Mail addresses**: one or more addresses, separated by commas or line
  breaks. Each alert of the rule goes to each of them by mail, through the
  mail server under **Settings**, **Integrations & mail**, **Email** (see
  [Email settings](/docs/console/settings/email)), in the language and time
  zone of the recipient's account. Without a mail server, no mail goes out;
  **Open email settings** under the field leads there.
- **Channels**: the [notification channels](/docs/console/settings/notification-channels)
  that get a message for each alert of the rule. A channel that subscribes to
  **Alert raised** gets every alert anyway, so it needs no tick here; a
  channel that is ticked and subscribes gets the alert once. A channel limited
  to an organization or a device group still gets only the alerts of its own
  devices here; see
  [Events and quick picks](/docs/console/settings/notification-channels#events-and-quick-picks).

When a rule goes off for many devices at once, the first ten alerts within five
minutes go out one by one. The ones after them come in one mail, and in one
message per channel, about five minutes later. A mail lists 50 of them and a
message 20, then how many more there are. When 500 mails are waiting already,
further alerts go into the collected mail too. Webhooks, forwarding and workflows
still get every alert by itself, and **Wazuh alert** rules aren't collected.

A rule without recipients still raises alerts in **Alert history** and sends
them to the channels and [webhooks](/docs/console/settings/webhooks) that take
**Alert raised**. Picking channels needs **Change server settings**. From the
command line, `neodesk automation rule-update` sets `notify_emails` and
`neodesk integrations rule-channels-set` the channels; see the
[command reference](/docs/command-line/reference/integrations).

### Security alerts {#security-alerts}

Four alerts need no rule and are always on:

- **New devices**: a device registered without an admin approving it, for example in **Open** mode or with a token. Quick support's temporary devices and devices approved under **Waiting to join** are left out.
- **Join requests**: a device is waiting under **Waiting to join**.
- **Repeated failed sign-ins**: an account reached 10 failed sign-ins, or one address 30, within 15 minutes.
- **Unusual activity**: an account did something out of the ordinary, or the audit log is broken. [When it counts as unusual](/docs/console/activity#unusual-activity) is a setting.

They appear in **Alert history** and go by mail to every admin account that has an address, or to the alert address of the mail settings when none has one. Mails are collected: the first goes out two minutes after the first event and lists everything since, and while events keep coming the next ones follow after 1, 3, 6 and 12 hours. A rollout of 50 devices on one day sends a handful of mails, each listing its devices. The link in the mail that turns off alert mails covers these too.

## Alert history

**Alert history** lists the alerts, newest first, with the time, the rule,
the device, the measured value and the severity. The buttons above the table
filter by severity, and a bar shows how many alerts are still not
acknowledged. Click **Acknowledge** once someone has looked at an alert; the
row then says who acknowledged it.

Alerts a [maintenance window](/docs/console/maintenance-windows) held are left
out. Tick **Show held alerts** to see them, each tagged **Held by** its
window.

## Remote commands

A remote command runs a script on one device, or restarts it. Click **Send
command**, enter the **Device ID** and pick the **Command type**:

- **Shell**: write the script in **Command or script**. It runs in
  PowerShell on Windows and in sh on macOS and Linux.
- **Restart the device**: the device restarts 60 seconds after its app takes
  the command.

The command goes to the device as a task under
[Scheduled tasks](/docs/console/fleet-tasks#tasks) and runs when the device's
NeoDesk Desktop or Companion next checks in. You can't take it back here; a
task that hasn't run yet can be cancelled under **Scheduled tasks**. A device
whose app takes no fleet work, such as an older Companion, is refused with the
reason.

The table shows **Pending** until the device takes the command, then
**Running**, **Completed** or **Failed**. **View result** shows what the
device printed or why the command failed. Other states:

- **This device's app can't run this**: the app on the device doesn't
  support the command.
- **Timed out**: the device didn't take the command within seven days, or it
  ran longer than the task's time limit.
- **Not run**: the task left the device out, for example because it is no
  longer in your device scope. **View result** says why.
- **Cancelled**: someone cancelled the task under **Scheduled tasks**.
- **Not delivered**: the command can't finish any more. Its task was deleted,
  its device was deleted for good, or it was sent more than eight days ago.
  Commands sent before this version, which no app fetched, show it too.

Sending and reading commands also needs what scheduled tasks need: **Manage
organization devices** and access to **Scheduled tasks** in a person's
[console access](/docs/people/permissions#console-access) (read to see the
commands, write to send one). Without them the tab says so and **Send
command** is off.
