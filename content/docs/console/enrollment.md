---
title: Waiting to join
description: Decide which new devices may join the server, and approve or reject the ones that ask.
order: 5
icon: how_to_reg
---

The join mode decides whether a new device can join the server by itself or has to wait for someone to approve it. Devices that wait show up under **Devices**, **Waiting to join**, where you approve or reject them. The number next to **Waiting to join** and **Devices** in the menu is how many are waiting.

![Waiting to join with ten devices waiting, each with Approve and Reject](shot:registrations)

## Join modes {#enrollment-modes}

| Mode | What happens when a new RustDesk client registers |
|---|---|
| **Open** | Any device can join. Nobody has to approve it. |
| **Managed** | A new device needs a token, or it waits under **Waiting to join** until someone approves it. |
| **Locked** | Only devices with a valid token can join. Others are turned away and don't show up as requests. |

Under the list, **Waiting to join** shows which mode is on. A mode saved in the console stays across restarts. While none is saved, the server takes the `ENROLLMENT_MODE` environment variable at its start and saves it as the mode. Without the variable, a new install starts in **Managed** and saves that. An install that already had accounts, devices or a key pair before it was upgraded stays **Open** until someone picks a mode.

The mode only decides about new devices. A device the server already knows can always register again, in every mode. Tokens are created under **Manage**, **Add devices**, **Tokens & codes**, **Device tokens**. A device that sends a valid token when it registers joins in **Managed** and **Locked** mode without waiting. NeoDesk Desktop and NeoDesk Companion send it when they register; a stock RustDesk client, 1.5 or newer, sends it with a command, see [Join by script with a device token](#join-by-script-with-a-device-token).

### Server key {#server-key}

A RustDesk server can ask every client for its key before it brokers a connection, and NeoDesk does the same. A new install asks for the key from its first start. A request with another key or none is refused, and the client shows "Key mismatch". Devices set up with an invite link or **Client setup** have the key, so they need nothing.

An install upgraded from a version without this check keeps accepting devices that have no key, so none of them drops off. **Settings**, **Device defaults**, **Joining rules** then shows under **Server key** how many devices connected without the key, with **Require the key** to switch the check on. **Require the server key** in the same place switches it off again.

### Oldest key exchange {#oldest-key-exchange}

Every session and every app's connection to the server starts with a key exchange, which sets up the encryption. In the original scheme (version 0) both directions of a session use the same key. Version 1 gives each direction its own key. NeoDesk Desktop from 1.6.0-rc.4, NeoDesk Companion from 0.0.18 and RustDesk from 1.5.0 use version 1 with the server and with each other; older apps, such as NeoDesk Desktop 1.6.0-rc.3 and NeoDesk Companion 0.0.17, know only version 0.

Version 2 also protects sessions that someone records today to open them with a quantum computer later. Current NeoDesk apps and the browser use it with each other and with the server by themselves, whatever this setting says. RustDesk doesn't have it.

**Settings**, **Device defaults**, **Joining rules**, **Oldest key exchange** sets the oldest version the server still accepts. **Version 0, every app** is the default and changes nothing. With **Version 1**:

- the server refuses older apps when they ask it for a session, and they show "This server needs a newer app, older ones are not allowed. Update the app and try again.";
- the browser refuses a session with a computer whose app knows only version 0, and says that NeoDesk on that computer is too old for this server;
- NeoDesk apps get the setting from the server and refuse sessions with older apps in both directions, as the controlling and as the controlled computer;
- NeoDesk apps refuse whatever has no encryption: direct access by IP address or name, and TCP and RDP tunnels to or from RustDesk and older NeoDesk apps, which take a tunnel out of the encryption once it is open.

With **Version 2** the same goes for every app that lacks it, so RustDesk can no longer be used with this server. The refusals then say that a current NeoDesk app is needed. The choice names the oldest NeoDesk Desktop and NeoDesk Companion that have version 2, and it's there once both are released.

::: warning
Before you go back to an older server version, set this to **Version 1** and wait until your computers have checked in. A computer that still asks for version 2 refuses every session over a server that doesn't know it.

Computers with a current app can stop sending reports for up to a day after the step back. Sessions to them work.
:::

The setting applies to the next connection; sessions that are open stay.

Before you raise it, look at the list under the choice. It shows the devices that last connected with an older version than the one chosen, with their app version and when the server saw them. Stock RustDesk clients are listed too. Below it, a line counts the devices the server hasn't seen connect with a version yet: older apps that only check in and never start a session through this server stay unseen, so check their app version under **Devices** first.

The setting is about the encryption of the app's channel to the server. An app that has no server key in its settings talks to the server without that channel, so the server doesn't refuse it for its version, and two such RustDesk apps can still connect to each other. A NeoDesk app from those versions on refuses it as the controlled computer, and [Server key](#server-key) refuses clients without the key at the server.

### One computer or many {#token-kinds}

**Create token** asks what the token is for:

- **For one computer**: it works only for the first computer that joins with it.
- **For many computers**: a rollout token, for example for [NeoDesk Companion's silent install](/docs/console/companion#install-it-silently). Computers join with it until it expires or **Computers allowed** is reached. Both are required; the dialog starts at 100 computers and 30 days. Each computer gets its own access, so the rollout token never signs in as any of them.

Both kinds can name a **Folder** and **Policies**: a computer that joins with the token goes into that folder and gets the [policies](/docs/console/policies) of that organization. On **Device tokens**, a rollout token shows how many computers joined and how many places are left, for example "12 joined, 88 left". You can raise its limit later but not its expiry. Revoking it stops new computers from joining; computers that already joined keep working.

In **Open** mode an expired, revoked or used-up token doesn't turn the computer away: it joins as any computer would there, without the token's folder and policies.

### Device fields on a token {#token-field-presets}

The token form has a **Device fields** section with an input for each [device field](/docs/console/device-fields) you can see. Every computer that joins with the token gets these values, for example the customer and the location of a rollout. **No preset** leaves a field alone.

![The Create token form scrolled to Device fields: Customer Pineapple Dental Clinic, Location Main building and Managed backup Yes, the other fields empty](shot:enrollment-token-presets)

- A preset fills only fields that have no value on the computer yet. A computer that joins again keeps what someone set by hand since.
- A field of an organization can only be preset on a token of that organization, the one chosen under **Policies**. A token that moves to another organization loses the presets of the old organization's fields.
- Setting presets needs **Edit device fields**. Presets of fields you can't see, such as restricted ones, stay as they are when you change the token.
- When a field's type or list changes, presets that fit are converted and the others are dropped.

The audit log records each change of a token's presets, and each value a computer gets from them.

The mode applies to RustDesk clients. New mesh agents wait for approval in the same list, whatever the mode; see [MeshAgent devices](/docs/console/meshagent#install-the-agent-on-a-device).

### Changing the mode

Change it under **Manage**, **Add devices**, **Tokens & codes**, **Device tokens**, under **Join mode**. The mode is saved as soon as you pick it. **Device tokens** needs the permission **Manage joining**: Super admin, Administrator, Server admin and Global admin accounts have it by default.

The change applies right away to devices that join from then on. Devices already on the server keep working.

For accounts with that permission, **Waiting to join** has **Change the join mode** under the current mode. For accounts that may change server settings, **Settings**, **Device defaults**, **Joining rules** shows the current mode under **Join mode** with **Change it under Add devices, Tokens & codes**. Both links open **Device tokens**. Other accounts that open **Waiting to join** see "An administrator can change this under Add devices, Tokens & codes." in the side column while RustDesk clients wait in the **Open** or **Locked** mode.

::: note
`ENROLLMENT_MODE_ENV_OVERRIDE=Y` in the server's environment makes the server apply `ENROLLMENT_MODE` at every start, over the mode saved in the console. A change made in the console then lasts only until the next restart. See [Configuration](/docs/operations/configuration#security).
:::

If you switch to **Open** while RustDesk clients are waiting, each of those devices is approved the next time it registers: its request moves to **Approved**, and the activity log records the approval with "joined in open mode" as the reason. Approve them yourself instead when you want to set their name and folder. If you switch to **Locked**, the waiting ones stay blocked until you approve them. The side column says so while it applies.

## Join by script with a device token {#join-by-script-with-a-device-token}

A stock RustDesk client, 1.5 or newer, can join a **Managed** or **Locked** server without waiting, with a device token. Create the token under **Manage**, **Add devices**, **Tokens & codes**, **Device tokens**: **Create token** for one, **Create several** for one per computer. Then, on the computer, with the RustDesk client installed and set up for this server, run it with the token in place of `<device-token>`. On Linux and macOS:

```bash
sudo rustdesk --deploy --token <device-token>
```

On Windows, in a Command Prompt run as administrator, in the RustDesk folder:

```bat
rustdesk.exe --deploy --token <device-token>
```

A client that isn't installed answers "Installation and administrative privileges required!". The command works in a rollout script too, after the client's settings.

The computer is then approved, as if someone had chosen **Approve** under **Waiting to join**, and the server binds its key to its ID. `--id <new-id>` deploys it under another ID instead, and the client takes that ID.

The token is not the computer's credential afterwards:

- A token for one computer deploys one computer: the first ID it is used for. The **Device** column on **Device tokens** then shows `deploy:<id>`. The token can deploy that computer again, within its uses and its expiry, but nothing else, and it never signs in as that device.
- A rollout token deploys one computer per place, until it expires or its places run out, and is never bound to any of them.
- A computer the server already knows with the same key gets "Device deployed." again, and nothing changes.
- Removed, banned and rejected devices stay out.

What the client prints, and what to do:

| The client says | Meaning |
|---|---|
| "Device deployed." | Done. |
| "Server does not require deployment." | The server is in **Open** mode; the computer joins without a token. |
| "Id `<id>` is already used by another machine on the server." | Another computer has this ID, or waits under it, or the device was renamed. Deploy under another ID with `--id`, or remove the old device. |
| `{"error":"The device token is invalid, expired, revoked or used up"}` | Make a new token. For a rollout token whose places ran out, you can also raise **Computers allowed** on **Device tokens**. |
| `{"error":"This device token belongs to another device"}` | The token deployed another computer already. Make a new one. |

The client sends the request to its **API server**, or to port 21114 on the ID server's host when that field is empty, so that address has to answer from the computer, as for its other API calls. Each address may send 20 such requests a minute, counted together with device registrations; more block the address for five minutes. The activity log records each deploy as **Device enrolled**, and each refused one as **Device registration rejected** with the reason, such as `id_taken` or `deploy_token_rejected`.

## The list

The buttons above the list pick what it shows: **Waiting**, **Approved**, **Rejected** or **All**. The search field finds requests by name, ID or address. The line under it says how many devices wait and how long the oldest has waited, for example "10 waiting, oldest 6d ago."

| Column | Shows |
|---|---|
| **Device** | The name the device sent, or **No name sent**, and its ID. A stock RustDesk client sends its name, system and version to its API server while it waits, when that address answers. Until then, compare the ID with the one in the RustDesk window on the computer. |
| **Platform** | The operating system and the client version |
| **IP address** | The address the request came from |
| **Came in via** | **RustDesk client**, **Local network** or **Mesh agent** |
| **Asked** | When the device asked |
| **Status** | **Waiting**, **Approved** or **Rejected**, with who decided and when, and "device banned" if it was banned at the same time |

On most screens **IP address** and **Came in via** are hidden; click a row to see every detail of a request in a side sheet. The list updates by itself when a request arrives or someone decides one elsewhere.

**Local network** means a client that found this server through discovery on the local network and asked for its settings. **RustDesk client** means a RustDesk client that registered with the server while approval was required.

Each row also has a menu with **Copy ID**. For a decided **Local network** request it has **Delete record**, which removes the request from the list and changes nothing on the device; that needs **Manage joining**, the same permission **Device tokens** needs.

## Approving a device

Click **Approve** on a waiting request. A side sheet opens with the request's details and a short form:

- **Device name**: filled in with the name the device sent. It is shown in the device list.
- **Folder**: where the device goes, or **No folder**.
- **Tags**: tick tags that other devices use, or type a new one and click **Add**. When **Pick tags from existing device tags** is off in **Settings**, **Device defaults**, **Joining rules**, this is one text field with the tags separated by commas.
- **Device groups**: tick the groups the device should be in. A group decides who can see the device and which access rules apply to it. Only groups you fill by hand are listed; dynamic groups follow the device's tags.
- **Status reports**: how often the device reports usage, disks and installed software: **Standard**, **Light** or **Frequent**. This field is missing for **Local network** requests, and it only matters for clients that send these reports.

Click **Approve** at the bottom of the sheet. The device gets the server settings the next time it contacts the server. Name, folder, tags and groups can be changed later in the [device panel](/docs/console/device-details#editing-a-device).

An approved request shows **Open device**, which opens the device's panel on the same page.

## Rejecting a device

Click **Reject** on the row or in the sheet. What the dialog offers depends on where the request came from:

- For a RustDesk client or a mesh agent, the device can't connect to this server while the rejection stands. Tick **Ban this device** to also ban it, so it can't ask again. A banned device then shows under the **Banned** filter in [the device list](/docs/console/devices#banned-devices).
- For a **Local network** request, you can give a reason, which the device receives. The device doesn't get this server's settings, and the record stays in the list.

A rejected RustDesk client or mesh agent isn't put back into the queue when it asks again. To give it another chance, open the **Rejected** filter and click **Allow again** on its row: the device can ask to join again, and if it was banned when you rejected it, the ban is lifted.

## What a waiting device can do

In **Managed** mode, a device that waits for approval can't be reached by anyone and can't start a connection to another device. Nothing changes for it until you approve or reject it.

- New unknown RustDesk clients are turned away without a request while 1000 devices wait. New mesh agents are not put into the list while 500 wait.
- A **Local network** request that nobody decides is deleted after 30 days. The device shows up again when it asks again.

## Who can approve

Approving and rejecting needs the permission **Approve join requests**. By default Super admin, Administrator and Global admin accounts have it; Remote operator, Viewer and Server admin accounts don't. Accounts without it don't see **Waiting to join** in the menu. An administrator can change the defaults, see [Users and roles](/docs/people/users-and-roles).
