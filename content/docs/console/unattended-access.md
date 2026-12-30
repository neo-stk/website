---
title: Unattended access and Wake-on-LAN
description: Reach a device when nobody is at it, with a permanent password in NeoDesk Desktop or in RustDesk, and wake a sleeping computer.
order: 10
seoTitle: Unattended access with RustDesk and NeoDesk - NeoDesk docs
related: /docs/console/add-a-computer, /docs/console/device-details
icon: power_settings_new
---

Unattended access means connecting to a device when nobody is there to accept the connection. It works with a permanent password that is set on the device itself, in NeoDesk Desktop or in stock RustDesk. Computers with [NeoDesk Companion](/docs/console/companion#unattended-access) need no password, because the server confirms who connects. This page covers where to set that password, how the console helps you share it, and how to wake a computer that is asleep.

## Set the permanent password

The console sets the permanent password of a current NeoDesk Desktop or NeoDesk Companion, typed or generated, for one computer or many: see [Device passwords](/docs/console/device-passwords). It can't set it in stock RustDesk or an older NeoDesk Desktop; set it on those devices in one of the ways below. How the device accepts a session is set on the device, except where the organization's policy decides it for an enrolled NeoDesk Desktop, see [Session approval from the policy](#session-approval-from-the-policy). An invite from [Add a computer](/docs/console/add-a-computer) sets the server, key and device token of NeoDesk Desktop, not its password. Strategies, the settings the server pushes to clients, carry only session permissions such as file transfer and the clipboard.

### In NeoDesk Desktop {alias=in-the-neodesk-client}

Desktop has to be installed: a Desktop that isn't installed takes connections only while its window is open. An invite installs it when the page is switched to NeoDesk Desktop.

When you install Desktop on Linux or a Mac for the first time, it takes over what the person who installs it had set. The permanent password, two-factor authentication and other locked settings come only from an administrator. A proxy comes over from anybody when the server's API address starts with `https://` or no server is set yet; otherwise it is left out and an administrator enters it under **Settings**, **Server**. The home page says when some were left out, and an administrator sets them again in the settings. Settings that only restrict access, such as allowed addresses or **Accept sessions via click**, come from everybody, so change them on the computer itself if you can't get in from afar. An update keeps everything.

On Linux, administrators are root and the members of `sudo` or `wheel`. An account that is only named in sudoers doesn't count.

1. In NeoDesk Desktop, open **Settings**, then **Security**. On an installed Desktop the page is locked at first: click **Unlock** and confirm with administrator rights, or with your PIN when one is set.
2. In the **Password** section, pick how a session gets accepted. **Accept sessions via both**, the default, takes the password or a click on **Allow** at the computer. **Accept sessions via password** takes only the password. **Accept sessions via click** takes no password at all, so someone has to be at the computer.
3. Pick which password works: **Use permanent password**, or **Use both passwords**, the default, which keeps the one-time password as well.
4. Click **Set permanent password** and type the password twice. It needs at least 8 characters, with a digit, an upper-case and a lower-case letter.

Desktop doesn't show the permanent password again.

An administrator can also set the password on the command line of an installed Desktop, for example from a deployment tool. On Windows, in PowerShell as Administrator, with Desktop in its default folder and the password in place of `<permanent-password>`:

```powershell
Start-Process -FilePath "$env:ProgramFiles\NeoDesk Desktop\neodesk.exe" -ArgumentList @('--password', '<permanent-password>') -Wait -NoNewWindow
```

On Linux, again with the password in place of `<permanent-password>`:

```bash
sudo neodesk --password '<permanent-password>'
```

The same program sets the other two choices with `--option`: `--option approve-mode password` is **Accept sessions via password**, and `--option verification-method use-permanent-password` is **Use permanent password**.

The console's **Windows install script (Intune)** doesn't reach NeoDesk Desktop: it runs `rustdesk.exe` from the RustDesk folder, for stock RustDesk.

### In stock RustDesk

Set the password in RustDesk on the device, or set it during the rollout with the Windows install script. On **Home**, under **Client setup**, open **More** and choose **Windows install script (Intune)**. The script ends with two lines that are commented out:

```powershell quoted
# Optional unattended password:
# Start-Process -FilePath $RustDesk -ArgumentList @('--password', 'YourPermanentPassword') -Wait -NoNewWindow
```

Remove the `#` at the start of the second line and put the password in place of `YourPermanentPassword`. Every computer the script runs on then gets that password. Anyone who can read the script can read the password, so keep it where only administrators see it. [Set up many computers at once](/docs/getting-started/connect-a-client/many-computers) explains the rest of the script.

## Session approval from the policy

NeoDesk Desktop follows **Session approval** and **Staff who may connect without asking** in the [policies](/docs/console/policies) of its organization, when it is enrolled and the console is on HTTPS. It reads them every five minutes. Stock RustDesk doesn't.

| Session approval | What NeoDesk Desktop does |
|---|---|
| **Always ask** | Every session needs someone at the computer to click **Allow**. The app refuses a login with a password, the permanent password included, and tells the caller to connect without one and wait. |
| **Unattended: connect without asking**, or **Attended** with **Enable unattended access** in the device's access policy | Staff the server confirms get in without asking and without a password, within the access policy's schedule and the lists of staff, as described for [NeoDesk Companion](/docs/console/companion#what-you-set). Everyone else goes through the app's own settings. |
| **Attended: the person at the device must accept** without unattended access, or not set | The app's own settings decide, as before. |

When the server switches unattended access off for a computer (**Always ask**, or an access policy without **Enable unattended access**), NeoDesk Desktop also ends the sessions its permanent password let in, at its next heartbeat. In a current NeoDesk app the caller sees "This session ended: the IT of this computer switched unattended access off"; stock RustDesk and older NeoDesk apps show "Session ended: unattended access to this computer is not allowed any more." and don't reconnect on their own. A TCP or RDP tunnel just closes. The [device audit file](/docs/operations/device-audit-file) writes the end with the reason `policy`. Sessions let in by the one-time password or accepted at the computer stay.

While **Always ask** or the confirmed path applies, the app's **Settings**, **Security** page says at the top of the **Password** section: "Your organization's policy decides how sessions to this computer are accepted." The person's own settings stay as they are and count again once the policy no longer decides.

## Share the password with your team

People who sign in to the RustDesk client with their account can get a device's password from the server, so they don't have to type it. Add the device as a contact to an organization's shared address book and choose **Set password** on the contact. The password must match the one set on the device. [The shared address book](/docs/people/organizations#the-shared-address-book) explains who receives it.

**Connect** in NeoDesk Viewer, which runs in the browser, uses that password too, for members of the organization, also when the device isn't assigned to it. The server answers the device's password question itself, so the browser never gets the password. If the device refuses it, the Viewer says so and asks for the password, once. The console, the command line and MCP don't show the stored password: its `devices connect-password` command says only whether one is stored. The server keeps these passwords encrypted with the key file described in [Saved sign-in](/docs/console/saved-sign-in#where-the-details-are-kept).

## Sign in at the lock screen

The device password gets you to the computer's screen, which may be a locked Windows desktop. [Saved sign-in](/docs/console/saved-sign-in) keeps a Windows account's name and password for a device, and the Viewer signs in with them at the lock screen.

Apart from the organization's policy, whether a connection needs the password or someone at the device to accept it is decided by the client on the device, NeoDesk or RustDesk. Stock RustDesk doesn't check a device's access policy, its schedule and allowed operators. NeoDesk Desktop and [NeoDesk Companion](/docs/console/companion#unattended-access) check it for staff the server confirms.

## Terminal on Linux

A terminal session on a Linux computer runs as the account signed in at the computer's screen. While the computer shows the login screen, NeoDesk Desktop opens no terminal at all, whatever account the login screen runs as, and the session ends with "Remote terminal access requires an active desktop session". A root terminal opens only while root itself is signed in at the computer's own screen. [NeoDesk Headless](/docs/console/servers-without-a-desktop) runs its terminals as its shell account.

## Wake-on-LAN

The console can wake a sleeping computer with a Wake-on-LAN packet. The packet is a broadcast, so it only reaches computers in the network it is sent into. For a computer at a [site](/docs/operations/sites-and-relay-nodes#wake-on-lan-at-a-site) with a relay node online, the node sends it into the site's network. For every other computer the server sends it, into the server's own network.

1. Open **Support**, then [Network tools](/docs/console/network-tools).
2. On the **Network** tab, open **Wake-on-LAN**.
3. Enter the computer's **MAC address**, for example `AA:BB:CC:DD:EE:FF`.
4. Leave **Broadcast address** empty to send the packet to `255.255.255.255`, or enter the IPv4 broadcast address of the computer's network, such as `192.168.1.255`.
5. Click **Send wake-up packet**.

![Network tools with Wake-on-LAN open and a MAC address filled in](shot:wake-on-lan)

The console then says where the packet left from:

- The relay node of the computer's site sent it. This happens when a device you may see reported the MAC address in its inventory, and that device is at a site with a relay node online. The **Broadcast address** isn't used then: the node sends into every network it is in.
- The server sent it to UDP port 9 of the broadcast address. The console gives the reason: no computer at a site has this address, the computer belongs to no site, the site has no relay node, or its node is offline or needs an update.

The tool needs the permission **Connect to devices**, which Super admin, Global admin and Remote operator accounts have by default. Every packet is in **Manage**, **Reports and log**, **Audit log** with the address, the device, your account and the node that sent it.

A device that connects through a MeshAgent has **Wake** in its **Actions** tab. While the agent is offline, a Wake-on-LAN packet goes out when the server knows the device's MAC address: from the relay node of the device's site, or from the server when the device has no site or the node can't send it. The console says which. **Wake** needs the permission **Power actions on MeshCentral agents**, and each one is in **Server events** with the device, your account and the node.
