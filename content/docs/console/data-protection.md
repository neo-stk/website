---
title: Data protection
description: Block or log file transfers by file type and direction, choose the computers a policy covers, and see which ones apply it.
order: 14.6
icon: encrypted
related: /docs/console/usb-and-drive-access, /docs/console/policies, /docs/command-line/reference/dataguard
---

**Data protection**, under **Manage**, **Policies & security**, decides which
files may go to and from your computers in a NeoDesk session. A policy blocks
or logs a transfer, and the computer itself applies it. Without a policy, every
file goes through as before.

Opening the page and changing policies needs the permission to change server
settings. The **Events** tab also needs permission to view the audit log.

## Make a policy

Click **Create policy** and choose:

- **Transfer type**: **File transfer** or **File types**. The apps treat both the
  same way; what counts are the rules below. No app applies **USB drives**,
  **Clipboard** and **Screen sharing** yet, and the page says so. To block USB
  drives, use [USB and drives](/docs/console/usb-and-drive-access).
- **Applies to**: **All devices**, or **Only these devices** with their IDs.
- **Action**: **Block** or **Log only**.
- **Put file names in events**: off unless you turn it on. Without it, events
  only count the files. With it, they also name up to 20 files of a transfer,
  for everyone who can read the events.
- **Enabled**: computers only get enabled policies.

![A policy that blocks programs and scripts on their way out of the computer: its type, the rules under Advanced options and the action Block](shot:data-protection-sheet)

Without rules, a policy covers every file in both directions. To narrow it,
open **Advanced options** and give a list under **Rules**. This one covers
programs and scripts that leave the computer:

```json
[
  { "key": "file_ext", "value": ".exe, .bat, .ps1" },
  { "key": "direction", "value": "outgoing" }
]
```

- `file_ext`: the endings, separated by commas. Upper and lower case don't
  matter, and `*` means every file.
- `direction`: `outgoing` for files that leave the computer the policy covers,
  `incoming` for files that arrive on it. Leave it out for both.

When several policies fit a file, **Block** wins over **Log only**. For an
exception, narrow the policy that blocks: with **Only these devices**, or with the
endings in its rules. Older policies can still show **Allow (no effect)** in the
list. They never did anything; delete them or choose another action.

## What happens in a transfer

- **In both roles.** The policy holds when somebody connects to the computer and
  when the person at the computer connects to another one.
- **A single blocked file** doesn't go through. The person reads "This file is
  blocked by your organization's data protection policy."
- **In a folder**, only the blocked files stay behind and the rest goes through.
  The browser viewer and NeoDesk Desktop name the files they left out.
- **Renaming** a file in the session counts too, so a blocked ending can't be
  renamed away.
- **An archive** is judged by its own ending. Nobody looks inside.

A computer fetches its policies every five minutes. While it can't reach the
server, and after a restart, it keeps the ones it has. Its events wait on the
computer and are sent later.

## What a policy doesn't cover

A policy is about files in a file transfer. These go through without it:

- files copied and pasted through the clipboard; turn that off with **Allow copy
  and paste between the computers** in the organization's
  [policy](/docs/console/policies#features-and-allowed-ip-ranges)
- files an administrator rolls out with
  [Fleet tasks](/docs/console/fleet-tasks)
- what somebody sends with other programs, such as a browser or a mail program

To allow no file transfer at all, turn off **Allow file transfer** in the
organization's policy.

## Which computers apply the policies

NeoDesk apps from version 27.1 on apply file policies. The **Devices** tab lists
each computer under **Applies**:

| Applies | What it means |
|---|---|
| **Applies all** | The computer applies every policy it got. |
| **Applies part** | It leaves something out. **What it leaves out** gives the reason. |
| **Doesn't apply them** | The app is too old or hasn't reported yet, or the computer was added with [MeshAgent](/docs/console/meshagent), which doesn't know these policies. |

The usual reasons for **Applies part**:

- **Not supported yet**: a policy for USB drives, the clipboard or screen sharing.
- **A setting from a newer server**: the app doesn't know a rule of the policy.
  Update the app, and check the spelling of the rule.
- **Kept in the person's own folder**: NeoDesk isn't installed there, so somebody
  at the computer could remove the policies. Where NeoDesk is installed, changing
  them takes administrator rights.

## Events

**Events** lists what computers blocked or logged, newest first, with the time,
the computer, the policy, the direction and the number of files. Each transfer
makes one event, also a folder with many files. Files that were simply allowed
make none.

Events are deleted after 90 days. Deleting a policy keeps its events.
