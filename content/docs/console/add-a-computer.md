---
title: Add a computer
description: Download NeoDesk Companion for a computer or send its invite link. The computer joins your server approved, and you set it up as it joins.
order: 3
related: /docs/console/unattended-access, /docs/console/enrollment, /docs/getting-started/connect-a-client
icon: add_to_queue
---

**Add a computer** opens with a download that already knows your server, and an
invite link for the same download. Install NeoDesk Companion on the computer in
front of you, or send the link to the person at another one. The computer shows
up under **Devices**, already approved, under its own name and in the folder you
picked. Nobody types a server address or a key. While the sheet is open, it
walks you through the computer's first steps as soon as it joins.

You need the **Approve join requests** permission. For a stock RustDesk client,
use the values under **Manage**, **Add devices**, **Manual setup** instead;
see [Connect a RustDesk client](/docs/getting-started/connect-a-client).

## Make an invite

Open **Add a computer** from one of these places:

- **Devices**, then **All devices**: the **Add a computer** button above the
  list.
- **Manage**, **Add devices**, tab **Quick setup**: the **Add a computer**
  button.
- The search in the top bar (Ctrl+K): type "add computer" and pick the action
  **Add a computer**.
- The setup guide on **Home** of a new install: the step
  **Add your first computer**.

![The device list with the Add a computer button marked](shot:add-computer-start)

**Add devices** gathers every way a computer gets onto the server, each as a
tab for the accounts that may use it: **Quick setup**, **Tokens & codes**,
**Companion**, **Servers** and **Manual setup**. **Silent Windows rollout** on
**Quick setup** installs NeoDesk Companion, the app for the person at the
computer, silently on many Windows computers; see
[NeoDesk Companion](/docs/console/companion).

The sheet makes its invite as it opens. The invite works for 7 days on any
number of computers, and they join approved. The sheet shows:

- **Download NeoDesk Companion**, for the system you are on, with the file name
  below it. On Linux you get the install command instead.
- **Invite link**, with **Copy**, for a computer somewhere else.
- **Folder**, when you have folders: the folder the computers join.
  **Unassigned** puts them in none.

To add the computer you are on, download the file and open it. Leave the file
name as it is, because it carries the invite.

When your server has no release of NeoDesk Companion yet, the sheet says so and
links to the **Companion** tab, where you
[import one](/docs/console/companion).

These sections are folded below:

| Section | What is in it |
|---|---|
| Other systems | The downloads for the other systems. |
| One-line install command | A command to paste, for **Windows (PowerShell)** or for **macOS & Linux**. |
| Options | How long and how often the invite works, and **Send by email**. |
| Open invites | The invites that still work, with **Revoke**; see [Open invites](#open-invites). |

Under **Options** you can change:

| Field | What it does |
|---|---|
| Works for | 1 day, 7 days (the default) or 30 days. |
| Can be used | **Once**, **5 times**, **25 times** or **Until it expires** (the default). |
| Send by email | An email address that gets the link. Shown only when email is set up under **Settings**, **Integrations & mail**, **Email** (see [Email settings](/docs/console/settings/email)). |

Changing **Folder**, **Works for** or **Can be used** makes a new invite, with a
new download and a new link. The old invite is revoked if no computer joined
with it, so make your choices before you send the link.

Opening the sheet again in the same browser tab shows the same invite while it
still works.

## Send the link

![The Add a computer sheet with the invite link](shot:add-computer)

Copy the **Invite link** and send it to the person at the computer, or enter
their address under **Options**, **Send by email**, and click **Send**.

The link uses the console's public address (`PANEL_PUBLIC_URL` or
`PANEL_PUBLIC_HOST`, see [Configuration](/docs/operations/configuration)), or
the address you opened the console under. When that address is plain HTTP, the
invite warns that the computer cannot check it talks to your server. Use such a
link only on a network you trust, or put the console behind
[a reverse proxy with TLS](/docs/operations/reverse-proxy-tls).

The sheet says it is waiting, for example "Still waiting for the computer. The
link works until 2 Dec 2026, 15:00." Leave the sheet open to set the computer up
as it joins, or close it with **Done**. When the invite's last use is taken,
**Add another computer** makes the next one.

## The welcome mail

With **Send by email**, the server mails the link. The mail
says who invited the person and to which server, for example "Sam invited
you to Acme IT", and has:

- The server's logo at the top, in the server's accent colour. The logo shows
  when **Settings**, **Appearance**, **Branding** ([Branding settings](/docs/console/settings/branding#name-and-logo)) has an image logo that is a PNG, JPEG or GIF
  and the mail can load it over HTTPS. Otherwise the mail shows the server's
  name.
- One button, **Set up NeoDesk Companion**, in the accent colour.
- Three steps: download NeoDesk Companion, open it and click Install, done.
- The link written out for when the button doesn't work, until when it works,
  and the code for a Companion that is installed already.

The mail has a plain text part with the same content, and the link is the only
thing in it that opens anything. It is written in the language the console
shows to the person who sends it.

## What the person sees

The link opens a page that says who invited the person and offers the download
for their system: an installer for Windows, a disk image for Mac, and a command
to paste on Linux. On Windows and Mac the page shows the mail's three steps
above the download. **Other systems** lists the downloads for the other
systems. The page also shows the code with the server address. On a
phone it asks them to open the link on the computer instead. The page works
without JavaScript too: the browser then gets the steps, the download for its
system, the other systems and the code.

When NeoDesk is installed on the computer already, the page offers
**Open NeoDesk Companion** first, with **Download again** next to it. It finds
the app by a small font that NeoDesk puts on the computer; see
[The marker font](/docs/getting-started/connect-a-client/marker-font).

On Windows the page says what Windows asks before the setup installs. For the
installer (`.exe`), the prompt names Windows Command Processor, by Microsoft
Windows, and the page says that this is the NeoDesk Companion setup installing itself.
For the MSI, the prompt names NeoDesk Companion, and the page asks the person to check
the publisher it names. Before the setup installs the Companion, it names your
server and says what still needs an administrator of the computer; see
[Install it from an invite](/docs/console/companion#install-it-from-an-invite).
On a Mac the page adds the Mac's own steps: drag
NeoDesk Companion into Applications, open it, come back and click **Open NeoDesk
Companion**, and allow Screen Recording and Accessibility.

The downloads are the official releases of NeoDesk Companion, and of NeoDesk
Desktop for Linux. Under **Other systems**, **Need the technician app? Download
NeoDesk Desktop** switches the page and its texts to NeoDesk Desktop. A system
without a Companion package gets NeoDesk Desktop too, and the button and the
list name it. Your server fetches the releases from GitHub, checks their
signature, and serves them itself. When it has no release yet, the page says
there is no download right now.

### On Linux

The command installs NeoDesk Desktop from its package, with the system's package
manager, and then joins the computer to your server. It needs apt-get, dnf, yum
or zypper; openSUSE gets a package of its own. On any other system, an existing
NeoDesk at `/usr/share/neodesk/neodesk` stays as it is and joins the server;
otherwise the command says so and installs nothing.

- The package manager installs the build your server offers even when it counts
  as a downgrade, for example after a release candidate, and installs it again
  when the same version is there already.
- NeoDesk Desktop runs as its own service, `neodesk.service`, and its program is
  `/usr/bin/neodesk`. It installs next to a stock RustDesk and leaves it in
  place.
- When NeoDesk Headless is on the computer, it stays, and the computer joins
  with it.
- Up to server 4.3.5 the command unpacked NeoDesk Companion instead. Run it
  again on such a computer to get the package: the computer keeps its ID and
  its settings.

When the console's address starts with `http://`, the command names the server's
key with `--key`, and the API address with `--api` when it is on another host.
The commands for Windows servers and Macs do the same. With an `https://`
address they name neither, and your server can
[manage the Linux desktop](/docs/console/fleet-tasks#manage-a-linux-desktop) once
somebody approved its background service in the console.

If the computer has not shown up after the install, have the person open
NeoDesk Companion and type the code and the server address from the page. In
NeoDesk Desktop, that is under **Settings**, **Server**, **Join a server**.

## Set up the computer as it joins

While the sheet is open, it checks every few seconds whether a computer joined.
When one does, the sheet turns into "Anna's laptop joined" with four short
steps:

1. **Name**: it starts with the computer's own name. This is the name it shows in Devices and in NeoDesk Viewer, the remote desktop in the browser.
2. **Folder**: who can see and reach the computer follows its folder.
3. **How you reach it**: the two ways to connect. Without a password, the
   person at the computer sees who wants to connect and clicks Accept. With its
   password, someone at the computer sets a permanent password in NeoDesk,
   under Settings, Security, and you type it when you connect.
4. **Test session**: **Start test session** opens a session to the computer,
   and NeoDesk there asks the person to accept. While the computer is offline,
   the step says so and offers no button.

**Next** saves the step, **Back** goes one step back, and **Skip** keeps the
computer as it joined. Changing the name and the folder needs the
**Edit devices** permission; without it the sheet shows them and says that your
role can't change them. An invite for several computers keeps its link in the
sheet after the first one, and walks through each computer that joins.

## A server without a desktop

A Linux or Windows server without a desktop gets NeoDesk Headless instead
of the app. The **Servers** tab shows its install commands for both, makes an invite link for one
server and the `--enroll` command for a rollout token. See
[Servers without a desktop](/docs/console/servers-without-a-desktop).

## Open invites

**Open invites**, folded at the bottom of the sheet, lists the invites that still work,
with how many uses are left and until when. **Revoke** ends an invite at once.
An invite ends by itself when its time is up or its last use is taken.

A computer that joins with an invite is approved in every
[join mode](/docs/console/enrollment#enrollment-modes) and gets its device
token at once.

On the command line, `neodesk invites list` lists the open invites, and
`neodesk invites show <id>` shows one invite with the computers that joined
with it, with their name, folder and when they joined, also once the invite is
used up. See [invites](/docs/command-line/reference/invites).

## A computer that joins again

The ID of a computer is no secret, so the server checks who joins under an ID
it knows already. NeoDesk Desktop from 1.5.0 on proves with the computer's key
that it is that computer, and joins again as before. A new computer, which the
server doesn't know yet, joins with any client version.

An older client can't prove it. When it opens an invite under an ID the server
knows, the server refuses the join and the client shows:

```text
This computer's ID is already enrolled on this server. Update NeoDesk on this computer and open the invite again, or ask your administrator to delete the device in the console.
```

Update NeoDesk on the computer and open the invite again, or delete the device
for good (see below). The refused join uses up nothing of the invite. It shows
under **Manage**, **Reports and log**, **Audit log** as "Join refused: no proof of the computer's
key", with the device and the address. A computer that keeps trying gets one
entry a minute, which counts the refusals since the last one.

## A computer that comes from another server {alias=from-another-server}

A computer can move from one NeoDesk server to another with a new invite. The app asks first whether to leave the old server. An installed Companion on Windows that opens the new server's setup file also needs an administrator to confirm. What the old server set up on the computer then goes different ways.

**Ends with the move**

- The device password the old server's console set. It is removed once the new server has approved the computer and answered it. When the new server has a password for the computer, the app takes that one first, so there is no gap. Without one, nobody gets in with a permanent password until you set one, in the console or at the computer under **Settings**, **Security**. The question before the move and the app's home page say so. A password somebody set at the computer stays.
- The settings the old server managed, such as updates, the oldest key exchange, and the connection mode of a build that a server controls. The new server's own apply.

**Can be taken over**

- The Wazuh agent. It keeps reporting to its old manager until you decide. The device's **Security** tab says that a former server manages it and offers **Take over agent** and **Remove agent**. A rollout that covers the device takes it over by itself. NeoDesk installs nothing over an agent somebody installed without NeoDesk, also when the old server managed it. **Remove agent** then only takes NeoDesk's own settings out of the agent, which keeps running.

**Stays as it is**

- Printers, network drives, DNS, VPN and proxy settings from a fleet task. Remove what you don't want with a task of the new server, or by hand.
- Unattended access that the old server switched off. A NeoDesk server decides about it anew. On a computer without one, an administrator runs `neodesk --clear-unattended-access`.
- Other settings from the old server's policies, such as the clipboard switched off. They are ordinary settings now, which anyone who may change the settings can change.

A computer that goes back to its first server is treated the same way. Its old password doesn't come back by itself, the console sets it again.

## A reinstalled or reset computer

After NeoDesk is installed again or the computer is reset, the computer can come
back with the same ID and a new key. The server knows the device with its old
key and refuses the join. The client shows the server's answer:

```text
This computer's ID is already enrolled with another key. Ask your administrator to approve the new key or to delete the device in the console.
```

Until its new key is approved, the device shows offline, also after the server
restarts, and the server stores none of the system information it sends.

A new invite doesn't help, and the refused attempt uses up nothing of the
invite. When the invite's sheet is still open, it says "This computer was here
before with another key." and offers **Approve new key**. The device's panel
shows a **New key** notice on its **Overview** tab, with the computer's name,
its address, the time and the fingerprint of the new key. When another key
waited before this one, it says from which address and when that one came:
approve only if you know which one is the computer's. Then either:

- Click **Approve new key**, in the sheet or on the device's panel. The console
  asks first: the new key becomes the device's key, and its old device tokens
  and sessions end. Sign-in details saved for the device are deleted and have to
  be entered again. Click **Approve new key** in the question to go on. Then
  open the invite on the computer again; it joins with the same invite. This
  needs the **Approve join requests** permission.
- Or delete the device with **Permanently delete (release ID)** (see
  [Deleted devices](/docs/console/devices#deleted-devices)). The computer then
  joins as a new device. A delete without that option keeps the ID reserved,
  and the server refuses the computer.

A computer with a new key that comes back without an invite, for example set
up by hand, shows as offline, and its **Overview** tab says that the server
doesn't accept its new key. Send it an invite and approve the new key, or
delete the device for good.

On the command line, `neodesk invites show <id>` names the last computer the
invite turned away and the `key_hash` of its new key under `refused.new_key`;
`neodesk devices show <id>` has it under `key_request`. Compare the address and
the time with the computer, then approve that key, with the device's ID in place
of `<device-id>` and the `key_hash` in place of `<key-hash>`:

```bash
neodesk invites approve-key <device-id> --key <key-hash>
```

If another key waits by then, the command refuses.
