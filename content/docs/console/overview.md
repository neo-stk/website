---
title: The home page
description: What the first page after sign-in shows, how to arrange its widgets, keep several dashboards and share them with other accounts.
order: 1
icon: dashboard
---

**Home** is the first page you see after you sign in. It shows what needs your attention, how your devices are doing, the last two weeks of remote sessions and help requests, and the values a RustDesk client needs to connect. To come back to it, open **Support**, **Home**.

![The home page with Needs attention, Devices, Trends and Client setup](shot:overview)

The page loads its numbers again every 30 seconds while the browser tab is visible. Some parts only show for accounts that may use them; each section below says which.

The sections below are the widgets the overview comes with. You can arrange them, add more and keep several dashboards, see [Customize the overview](#customize-the-overview).

## Customize the overview

Every account can change its overview. The console saves the layout on the server for that account, so it looks the same in every browser you sign in from.

### Arrange the widgets

1. Click **Customize** above the widgets. Each widget gets a bar with its name and its controls.
2. Move a widget with **Move earlier** and **Move later**, or drag it by its bar with the mouse.
3. Open the menu on the bar to set the width (**A third**, **Half**, **Two thirds** or **Full width**), to open **Settings**, or to **Remove** the widget.
4. Click **Add widget** to add one. The list has the widgets **From Home** and **Your own** ones.
5. Click **Done** to save. **Cancel** asks before it throws your changes away.

In **Settings**, **Title** replaces the widget's name; leave it empty to keep the name. Some widgets have more settings, see below. **Trends** is two thirds or the whole row wide, since its charts need the space. On a phone the widgets sit in one column, whatever their width.

### Widgets

Each widget from the overview can be on a dashboard once: **Needs attention**, **Devices**, **Trends**, **Client setup** and **Server status**. They work as described in the sections below. These can be added as often as you like:

- **Single number**: one count in large type, which links to the matching page. **Number to show** is **Devices online**, **Devices offline**, **Devices in total**, **Banned devices**, **Join requests** or **Help requests**.
- **Note**: your own text, such as instructions, contacts or a checklist. It is plain text; line breaks are kept.
- **Links**: shortcuts, each with a **Name** and an **Address**. An address is a console page starting with `/`, such as `/devices?status=offline`, or an `http://` or `https://` address.
- **Dashboards**: shortcuts to your other dashboards. Under **Dashboards to list** you pick which; with none ticked it lists every other dashboard.

A widget is offered only to accounts that may see what it shows, and **Add widget** leaves out the ones that are already on the dashboard and can be there once. On a shared dashboard, each account sees only the widgets it may see.

### Several dashboards

The menu next to **Customize** (**Dashboard options**) holds:

- **New dashboard**: an empty dashboard with a name you choose.
- **Rename dashboard**
- **Make a copy**: a dashboard of your own with the same widgets, also from a shared one.
- **Delete dashboard**
- **Hide for me**: takes a shared dashboard out of your tabs. **Show hidden dashboards** brings them back.
- **Reset my dashboards**: deletes your own dashboards and brings back the overview as it came, with every shared dashboard shown.

With more than one dashboard, tabs above the widgets switch between them. The console opens the one you looked at last.

### Share a dashboard with others

Accounts with the **Change server settings** permission can publish dashboards for other accounts, see [Users and roles](/docs/people/users-and-roles).

1. Open your dashboard and choose **Share with others** in **Dashboard options**.
2. Under **Who sees it**, pick **Every account** or **Accounts with these roles** and tick the roles.
3. Tick **Open it first** to make it the first tab, which opens on sign-in unless someone picked another dashboard. Only one shared dashboard opens first; ticking it on another one moves it there.
4. Tick **People can't hide it** to keep it in everyone's tabs. They can still make their own copy and change that.
5. Click **Share**.

The console shares a copy, so your own dashboard stays as it is. To change a shared dashboard, open it and click **Customize**; everyone who sees it gets the changes when you click **Done**. **Sharing settings** in **Dashboard options** changes the name and who sees it. **Stop sharing** takes it away from everyone; copies people made stay. Each change is in the [audit log](/docs/console/activity) as "Shared dashboards published".

Other accounts can't change a shared dashboard. They can hide it, unless it can't be hidden, or make a copy of their own.

## Needs attention

This list shows what needs someone right now. Each line appears only while there is something to do, and a click on it opens the page where you deal with it.

- **Server status**: the ID server or the relay server is not running. The line says which one and what fails because of it, for example "The relay server is not running. Connections that need the relay will fail." It also shows "Unknown" when the console could not ask the server. The click opens **Settings**, **Server**, **Status**, for accounts that may change server settings.
- **Join requests**: how many devices wait for approval. It opens [Waiting to join](/docs/console/enrollment). Only accounts that may approve devices see this line.
- **Help requests**: how many help requests are open. It opens [Help requests](/docs/console/help-requests) under **Requests**. It needs the permissions to see devices and to use chat.
- **Banned devices**: how many devices are banned. It opens the device list with the **Banned** filter on.
- **Accounts without a mail address**: how many accounts need one before they can sign in with single sign-on. It appears only when the identity provider sends no user name, once the first person has tried to sign in, and only for accounts that may edit people. See [Which account a person gets](/docs/people/oidc#which-account-a-person-gets).

When nothing is waiting, the list says "Nothing needs attention. The ID and relay servers are running."

## Devices

This section shows how many devices the server knows, for example "30 devices in total.", and a bar that splits them into **online**, **offline** and **banned**. A banned device is counted as banned only, so the three numbers add up to the total.

Each number is a link to the device list with the matching status filter. **Open the device list** opens [the device list](/docs/console/devices) without a filter.

On a server without devices the section says "No devices yet." instead of the bar. Accounts that may approve devices get **Add a computer** and **Approve new computers under Devices, Waiting to join** below it.

Accounts that may not see devices don't get this section.

## Trends

Two charts cover the last 14 days. They are the same charts as at the bottom of [Reports](/docs/console/reports#trends) under **Manage**, **Reports and log**.

- **Remote sessions per day**: the remote sessions the server recorded per day. The sentence above the chart gives the total, the busiest day and the average length of a session.
- **Help requests opened and resolved**: how many help requests were opened and how many were resolved each day, and how many are still open. A help request counts as resolved on the day it was last changed.

Under each chart, **Show the numbers** opens the same data as a table.

The server counts the sessions of at most 500 devices. On a larger server the sentence says how many devices it covered, for example "This covers the first 500 of 800 devices." The server keeps the counted result for five minutes, so a session that ended a moment ago can take that long to appear.

Trends show for accounts with the permission **View the audit log**. See [Activity and audit log](/docs/console/activity).

## Client setup

The side column holds the four values a RustDesk client needs: **ID server**, **Relay server**, **API server** and **Key**. Each has a **Copy** button. The key stays hidden until you click **Show**.

**Client server address** is the address the values are built from. Type another address and click **Show values** to get the values for that address, for example when clients reach the server under a different name. This changes only what the page shows; the server's own setting is in **Settings**, **Server**, **General**, **Public client endpoints**. Without a setting there, the values use the address the installer saved in `RELAY_SERVERS` before the address you opened the console with, see [Set the address clients use](/docs/getting-started/first-sign-in#set-the-address-clients-use). When **Public ID server** is set, the field is locked and the hint says "The ID server is set in Settings, Public client endpoints."; **Public relay server** or **Public API URL** alone leave the field open.

If the values point at this computer only (localhost), a warning says that other computers and phones can't reach them.

Accounts that may approve devices find **Add a computer** at the top of the list under the values. It opens [Add a computer](/docs/console/add-a-computer) on the overview, for an invite link that installs NeoDesk and joins the computer to this server.

The buttons under the values:

- **Pair with code** creates a one-time code for NeoDesk Companion. The code works for 10 minutes. Only accounts that may approve devices see this button.
- **Copy all** copies the four values, one per line, each with its name.
- **Show QR** shows a QR code that the RustDesk app on a phone can scan to fill in the server settings.
- **More** has **Copy deploy string** and **Windows install script (Intune)**.

Below the buttons are links to **Download RustDesk**, the official release page on GitHub, to **NeoDesk Companion** for the admin roles, and to **Server key and QR code**. The last two open their tabs under **Manage**, **Add devices**, see [Add a computer](/docs/console/add-a-computer).

How to put these values into a client is explained in [Connect a RustDesk client](/docs/getting-started/connect-a-client).

## Server status

The last section shows whether the parts of the server run:

| Row | What it shows |
|---|---|
| **ID server** | **Running**, **Stopped** or **Unknown** |
| **Relay server** | **Running**, **Stopped** or **Unknown** |
| **Web console** | Always **Running**, since you are looking at it |
| **Web console running for** | How long the web console has been running since it started |

**Ports** is folded. Open it to see the ports the server listens on: **Signal (TCP/UDP)**, **NAT test (TCP)**, **WebSocket signal**, **REST API (HTTP)**, **Relay (TCP)**, **WebSocket relay**, **Console (HTTP)** and **Client API (HTTP)**. What each port is for is explained in [Ports](/docs/operations/ports).

Accounts that may change server settings also get **Open Settings, Server, Status**, which opens [Server status](/docs/operations/server-status) under **Settings**, **Server**.
