---
title: Help requests
description: Take the help requests your devices send, connect to the device or write to it, and mark each one resolved.
order: 7.6
related: /docs/console/chat, /docs/console/tickets, /docs/console/quick-support
icon: help
---

A help request is a device telling you that someone there needs help, with a
short message. You find them under **Requests**, **Help requests**. You accept a request so colleagues know you have it, connect to the
device or write to it, and mark the request resolved when you are done.

![The Help requests page with three open requests, each with Accept, Connect, Chat and Mark resolved, and the requests by status and per day on the right](shot:help-requests)

## Where help requests come from

A device sends a help request to the server with its own credentials:

- A [CDAP device](/docs/console/cdap) or gateway sends a `help_request`
  message. The server keeps the first 2048 characters of the message. See
  [the CDAP protocol](/docs/development/cdap-protocol#from-the-device).
- An agent you run yourself sends one with its device token, to
  `POST /api/devices/self/help-request` on the API port or
  `POST /api/nd/help-request` on the console. The console's route keeps the
  first 500 characters.

A computer can send at most 5 help requests a minute across all of these paths
together; further requests in that minute get 429 and are not stored.

NeoDesk Desktop and [NeoDesk Companion](/docs/console/companion) don't send
help requests. The person at such a computer writes to you under
**Messages**, which lands in [Chat](/docs/console/chat), or reports a problem
under **My tickets**, which lands in [Tickets](/docs/console/tickets).
**Get help** in the Companion and a [quick support](/docs/console/quick-support)
link start a remote session; they make no help request either.

## The list

The list shows the message, the device's host name and ID, when it asked and
the status. On a narrow window the device and the time move under the
message. Click a row to open the device's panel.

- The filters above the list are **Open** (waiting and accepted requests),
  **Waiting**, **Accepted**, **Resolved** and **All**. **Open** is the one the
  page starts with.
- **Oldest first** or **Newest first** sorts the list. The console remembers
  your choice.
- The line under the filters says when the oldest waiting request came in.

The page shows the newest 200 requests. It asks the server every 5 seconds
while the tab is visible and at once when a device sends a new request; a
short tone plays when someone new is waiting.

Beside the list, **By status** counts the requests of each status; click a
part to filter the list by it. **Opened and resolved per day, last 14 days**
counts new and resolved requests per day. A request counts as resolved on the
day it was last changed.

### Statuses

| Status | What it means |
|---|---|
| **Waiting** | Nobody has taken the request yet. |
| **Accepted** | Someone clicked **Accept**. The list names who, for example "by mara.jensen". |
| **Resolved** | Someone marked it resolved. The list names who. |

A resolved request stays resolved. When the device needs help again, it sends
a new request. The console can't delete a request.

## Work on a request

Each row has the buttons for the next steps:

- **Accept** marks a waiting request as yours. It doesn't connect.
- **Connect** opens a menu: **In the browser** opens the
  [NeoDesk Viewer](/docs/console/remote-in-browser), which runs in the browser, in a new tab, **In NeoDesk Desktop**
  and **In RustDesk** open NeoDesk Desktop or RustDesk on your computer, which
  has to be installed there.
- **Chat** opens the device's conversation in the chat panel, where you can
  write to the person there.
- **Mark resolved** closes the request, from **Waiting** or **Accepted**.
  You don't have to accept it first.

![The Connect menu of a help request with In the browser, In NeoDesk and In RustDesk](shot:help-requests-connect)

A resolved request keeps only **Chat**. Every accept and resolve is written to
the [audit log](/docs/console/activity) with the account that did it.

The chat and the help requests know of each other. When a device with an
open help request writes in the chat, its conversation links to the request.
Closing that conversation can resolve the request in the same step; see
[Closing a conversation](/docs/console/chat#closing-a-conversation).

## Your quick support sessions

The top of the page has **Quick support**, which makes a
[quick support](/docs/console/quick-support) link, and **Feedback**, which
lists the [answers people gave after a session](/docs/console/quick-support/feedback).
Both need the permission **Connect to devices**.

When you have quick support sessions open, **Your quick support sessions**
above the list shows each one with the person, where it stands, **Open** to
go back to its dialog and **End session**. The list holds your own sessions
only and is gone when you have none.

## Notifications and mail

The bell in the top bar lists new help requests for accounts with **Answer
support chat**, and a click on one opens **Help requests**. The [home page](/docs/console/overview) can count the
open ones in a widget.

The console also sends a mail for each new help request. It goes to the
accounts that are allowed on the device's folder or device groups, by name or
through a user group, when they have an email address. When nobody fits, it
goes to the **Alert email** addresses under **Settings**, **Integrations & mail**, **Email**. Each
address gets one mail per request. The mail names the device, its ID, its
folder and the message, and has a button that opens **Help requests**. Its
footer has a link that turns these mails off for that address.

You set these mails under **Manage**, [Billing](/docs/console/billing#billing-settings), in the closed section
**Billing settings**, group **Email notifications**:

| Setting | Default | What it does |
|---|---|---|
| **Send email for new help requests** | On | Off sends no help request mail at all. The other three show while it is on. |
| **Notify operators assigned to the device folder or group** | On | Mails the accounts allowed on the device's folder or groups. |
| **Use alert email when no operator address is available** | On | Mails the alert addresses when no account above gets the mail. |
| **Include folder name in the email subject** | On | Puts the folder in brackets in front of the subject, so mails can be sorted by it. |

Seeing the section needs **View billing**, changing it **Manage billing
packages and contracts**. No mail goes out until a mail server is set up
under **Settings**, **Integrations & mail**, **Email**; see [Email settings](/docs/console/settings/email).

The same section has **Notification channels**, for accounts with **Change
server settings**. Each ticked channel gets a message in Slack, Teams or
another service for every new help request, whether the help request mails
are on or off and without a mail server. Ticking a channel here is the same as
ticking **Help request opened** in the channel itself; see
[Notification channels](/docs/console/settings/notification-channels).

## Who can use it

| Permission | What it allows | Roles that have it by default |
|---|---|---|
| **Answer support chat** | See the help requests, accept and resolve them, and open the chat | Super admin, Global admin, Remote operator, Viewer |
| **View devices** | See **Help requests** in the menu and open a device's panel from a row | Super admin, Server admin, Global admin, Remote operator, Viewer, Guest link issuer |
| **Connect to devices** | **Connect**, **Quick support**, **Feedback** and **Your quick support sessions** | Super admin, Global admin, Remote operator |

Without **Answer support chat** the page says "Help requests are shown to
roles with chat access." instead of the list. An account sees, accepts and
resolves only the help requests of the devices it can see, by the same
[device access](/docs/people/users-and-roles) as the device list; the bell
follows the same rule. You change the permissions of a role on the
[Permissions](/docs/people/permissions) page.

The command line has the same three steps:
[neodesk help-requests](/docs/command-line/reference/help-requests).
