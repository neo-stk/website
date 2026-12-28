---
title: Ticket sync
description: Sync tickets, statuses, priorities, assignees, comments and files two-way between NeoDesk and Zammad.
order: 7.9
icon: cable
related: /docs/console/tickets, /docs/console/tickets-by-email, /docs/console/settings/webhooks, /docs/command-line/reference/ticket-sync
---

From NeoDesk Server 4.3.6 on.

Ticket sync connects NeoDesk [tickets](/docs/console/tickets) with an external
ticket system so changes flow both ways without copying updates by hand.
Zammad is supported today through Zammad's REST API v1 and HMAC-signed
webhooks.

You find it under **Settings**, **Integrations & mail**, **Notification
channels**, in the section **Ticket sync**. Managing connections needs
**Change server settings**, which Super admin and Server admin accounts have
by default.

![The Ticket sync section under Settings, Integrations showing an active Fernhill Zammad connection](shot:settings-integrations-ticketsync)

## What syncs

- **Tickets**: opening a ticket in NeoDesk creates a ticket in Zammad with a
  back-link (`NeoDesk ticket #<id>: <url>`), device info, reporter and
  category. With **Import new tickets from Zammad** on, new tickets in the
  configured Zammad group open in NeoDesk too.
- **Status, priority and title**: changes sync in both directions through your
  mapping. Reopening a closed ticket in Zammad reopens it in NeoDesk.
- **Assignees**: matched by email address when **Match assignees by email
  address** is on, or through your manual NeoDesk-to-Zammad map. Unassigning
  on one side unassigns on the other.
- **Comments**: new comments and replies sync in both directions. Comments
  that came from Zammad are marked **synced** and stay read-only in NeoDesk.
  Edits and deletions of existing comments are not pushed.
- **Internal notes**: choose **Keep internal**, **Share publicly** or **Do
  not sync**.
- **Attachments**: files up to 25 MB sync in both directions when **Sync
  attachments** is on.

A three-layer loop guard keeps updates from bouncing back: events written by
ticket sync carry `origin: sync:<connection-id>` and never echo to that
connection, comment and attachment link tables skip IDs already synced, and
field updates compare against the last synced remote state.

## What you need in Zammad

1. A Zammad user with agent access to the target group and a personal access
   token with the `ticket.agent` permission. Add `admin.user` if you want
   **Load from Zammad** to list agents automatically.
2. After saving the connection in NeoDesk, copy the **Webhook URL** and the
   one-time **Webhook signing secret**.
3. In Zammad, create a webhook pointing to that URL with the signing secret
   as the HMAC signature token.
4. Add triggers in Zammad for ticket create and update events that call the
   webhook.

Polling runs alongside webhooks as a safety net: set **Poll interval
(seconds)** between 60 and 86400, or `0` to rely on webhooks only. Because
Zammad webhooks only include the single article of that trigger event while
updating the ticket timestamp, NeoDesk advances its poll timestamp only after
a full poll so delayed or missed articles are picked up without creating
duplicates.

## Add a connection

Click **Add connection** and fill in the sheet:

![The Zammad connection sheet showing connection settings, group, poll interval, mapping and incoming webhook setup](shot:ticketsync-zammad-sheet)

| Field | What goes in |
|---|---|
| **Name** | Label shown in the list and on linked tickets, up to 100 characters. |
| **Zammad URL** | Base address of your Zammad server, for example `https://zammad.example.com`. Private LAN addresses work; loopback, link-local and cloud metadata addresses are refused. |
| **API token** | Stored encrypted and shown masked after saving. Leaving the mask keeps the stored token; changing the server origin or turning off TLS verification requires entering the token again. |
| **Verify TLS certificate** | On by default. Turn off only for self-signed certificates on a network you trust. |
| **Connection enabled** | Off stops outbound delivery, polling and webhook processing for this connection. |
| **Which devices** | **All devices**, **One organization** or **One device group**. With a scope, tickets without a device or organization are not pushed. |
| **Zammad group** | Group where synced tickets are created (and filtered when importing new tickets). |
| **Default customer email** | Used when a NeoDesk ticket has no requester email. |
| **Custom link field** | Optional Zammad ticket object attribute name to store the NeoDesk ticket URL. |
| **Poll interval (seconds)** | `0` for webhooks only, or 60 to 86400 seconds (default 300). |
| **Sync attachments** | On by default. Transfers ticket and comment attachments up to 25 MB. |
| **Import new tickets from Zammad** | Off by default. Imports new tickets created in the configured Zammad group (tickets containing `NeoDesk ticket #` are skipped). |

Click **Add connection** to save. NeoDesk generates a webhook signing secret
and displays it once. Paste it into your Zammad webhook configuration. If
you need a new secret later, use **New webhook secret** in the row menu or
sheet; the old secret stops working immediately.

## Field mapping

On a saved connection, click **Load from Zammad** to fetch groups, states,
priorities and (when permitted) agents for the field suggestions.

- **Status: NeoDesk to Zammad** maps NeoDesk's four statuses (`open`,
  `in_progress`, `resolved`, `closed`) to Zammad state names.
- **Status: Zammad to NeoDesk** maps Zammad state names (for example `new`,
  `pending reminder`, `pending close`, `merged`) back to NeoDesk statuses.
- **Priority: NeoDesk to Zammad** and **Priority: Zammad to NeoDesk** map
  ticket priorities in each direction.
- **Internal notes** controls whether internal notes stay internal, become
  public, or are skipped.
- **Manual assignee mapping** maps NeoDesk usernames to Zammad email
  addresses or logins when email matching is off or differs.

Save your changes before clicking **Test connection**, **Sync now** or **Load
from Zammad**.

## Linked tickets

Open any synced ticket in NeoDesk to see its **Linked tickets** row with a
direct link to the Zammad ticket. Only `http://` and `https://` URLs are
rendered as links.

![A NeoDesk ticket sheet showing a linked Fernhill Zammad ticket](shot:ticket-external-link)

## Activity log and automatic shutoff

Each connection's row menu includes **Sync log** with two tabs:

- **Activity** shows inbound and outbound sync events (time, source, action,
  ticket IDs, outcome and detail) for the last 30 days.
- **Outgoing deliveries** shows the integration queue attempts, HTTP statuses,
  response excerpts and **Redeliver** for failed deliveries.

If Zammad answers `410 Gone`, or deliveries keep failing for more than 6
hours (at least 20 failures), NeoDesk switches the connection off and shows a
banner at the top of the **Ticket sync** section. Fix the remote system, then
switch the connection back on.

On the command line, manage connections under
[`neodesk ticket-sync`](/docs/command-line/reference/ticket-sync).
