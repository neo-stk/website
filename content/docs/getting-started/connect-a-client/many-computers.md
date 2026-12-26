---
title: Set up many computers at once
description: Join a batch of computers with one invite link, or hand the stock RustDesk client its server settings from an install script.
order: 1
icon: devices_other
---

There are two ways to set up many computers. An invite from **Add a computer**
installs NeoDesk Companion on any number of computers and joins each one
approved. For the stock RustDesk client, the console gives you the four values
as one config string, and a PowerShell script that applies it on Windows. This
page covers both, and what happens when many new devices join at once.

To put NeoDesk Companion, the app for the person at the computer, on many
Windows computers with Intune, group policy or an RMM tool, use its MSI with
one rollout token; see [Install it silently](/docs/console/companion#install-it-silently).

## With one invite

1. Open **Devices**, then **All devices**, and choose **Add a computer**.
2. Choose a **Folder** for the computers.
3. The invite works for 7 days on any number of computers, up to 1000. To change
   that, open **Options**: **Works for** takes 1, 7 or 30 days, and
   **Can be used** takes **Once**, **5 times**, **25 times** or
   **Until it expires**.
4. Copy the **Invite link** and send it to the people at the computers. Do this
   last, because every change above makes a new link.

Each computer that opens the link gets NeoDesk Companion: a download on
Windows and macOS, one command to paste on Linux. To run a command on Windows
and macOS too, take it from **One-line install command** in the sheet. Each
computer joins approved, under its own name and in the folder you chose, without a stop under **Waiting to join**. **Open invites**
in the same sheet shows how many uses are left, and **Revoke** ends an invite
early. [Add a computer](/docs/console/add-a-computer) explains the invite in
detail.

## With the stock RustDesk client

### Check the address first

The config string and the script are built from the address clients use. Set it
before you copy anything, under **Settings**, **Server**, **General**,
**Public client endpoints**, see
[Set the address clients use](/docs/getting-started/first-sign-in#set-the-address-clients-use).
A computer set up with the wrong address has to be set up again.

If you typed another address into **Client server address** on **Home**,
the string and the script use that address as long as the browser tab stays
open.

### The config string

The config string holds the ID server, relay server, API server and key in one
line. Copy it from either place:

- **Support**, **Home**: under **Client setup**, open **More** and choose
  **Copy deploy string**.
- **Manage**, **Add devices**, **Manual setup**: the **Config string**
  field, with its **Copy** button.

Both give the same string. On a single computer, import it in the RustDesk
network settings with Import server config. In an install script, hand it to
RustDesk with the `--config` option.

To build the string in your own script, for example with different values, start
from the four values as JSON with the keys `host`, `relay`, `api` and `key`.
Encode that in base64, drop the `=` signs at the end, and reverse the result.
The Windows install script below does exactly this in PowerShell.

### Windows: firewall rules for the Desktop installer

NeoDesk Desktop creates Windows firewall rules by default. To skip them, pass
`FIREWALLRULES=0` to `msiexec /i neodesk-1.6.0-windows-x86_64.msi /qn` or to
`neodesk-1.6.0-windows-x86_64.exe --silent-install`. Pass `FIREWALLRULES=1` to
create the rules. Leaving the option out on an update keeps the existing choice.

### Windows: the install script

On **Home**, under **Client setup**, open **More** and choose
**Windows install script (Intune)**. A side sheet shows a PowerShell script,
`install-rustdesk-config.ps1`, with this server's values filled in. The code
block has a copy button.

1. Roll out the RustDesk MSI as you normally do, for example as an Intune Win32
   app or with PSADT.
2. Run the script as administrator after the installer has finished, as a
   post-install step.

The script builds the config string and runs `rustdesk.exe --config` with it,
from the RustDesk folder under `%ProgramFiles%`.

It sets the same relay server as the config string, with its port: the
**Public relay server** when one is set, otherwise the ID server.

The last line of the script is commented out. It sets a permanent password for
unattended access, see
[Set the permanent password](/docs/console/unattended-access#set-the-permanent-password).

### Other systems

The console has an install script for Windows only. On other systems, pass the
config string to RustDesk's `--config` option in your own script, or have
people import it in the RustDesk network settings. On Linux the option needs
root. Put the config string in place of `<config-string>`:

```bash
sudo rustdesk --config '<config-string>'
```

For scripts that read the server's key from a file, **Devices**,
**Manage**, **Add devices**, **Manual setup** has **Download key file** under
**Downloads**. It saves the key as `id_ed25519.pub`.

## When the new devices join

Computers that join with an invite are approved already. A stock RustDesk
client registers with the server once it runs with the new settings, and what
happens then depends on the join mode:

- **Open**: every computer joins at once and shows up under **Devices**, then
  **All devices**. While the mode is Open, any RustDesk client that reaches
  your server can join.
- **Managed**: every computer waits under **Devices**, then
  **Waiting to join**, until someone approves it. Approving sets its name,
  folder, tags and groups. At most 1000 RustDesk clients can wait at a time;
  while the list is that full, new ones don't get into it until there is room
  again.
- **Locked**: new RustDesk clients are turned away, unless they join with a
  device token from **Manage**, **Add devices**, **Tokens & codes**, **Device tokens**.

A stock RustDesk client, 1.5 or newer, joins a **Managed** or **Locked** server
without waiting when the rollout script runs
`rustdesk --deploy --token <device-token>` after the settings, with one token
per computer (**Create several** makes them). See
[Join by script with a device token](/docs/console/enrollment#join-by-script-with-a-device-token).

A new install starts in **Managed**. For a large rollout of stock clients you
can switch to **Open** while the computers join and back to **Managed** when
they are all there: a device the server already knows can register again in
every mode. A computer that was already waiting when you switch is approved
the next time it registers. See
[Changing the mode](/docs/console/enrollment#changing-the-mode) and
[Approving a device](/docs/console/enrollment#approving-a-device).

Computers in one office often reach the server through one public address.
While several of them are online, a session started from one of them to
another device can fail with "ID does not exist". See
[Troubleshooting](/docs/operations/troubleshooting#clients-show-not-ready-or-cannot-connect)
for the setting that allows it.
