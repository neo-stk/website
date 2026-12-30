---
title: Tickets
description: Track issues until they are solved, with status, priority, due time, assignee, comments and files, also tickets opened at a computer or by mail.
order: 7.7
related: /docs/console/tickets-by-email, /docs/console/ticket-sync, /docs/console/help-requests, /docs/console/chat, /docs/console/companion
icon: confirmation_number
---

A ticket tracks an issue until it is solved: a title and description, a
status, a priority with a due time, a category, who handles it, the device it
is about, comments and files. You find them under **Requests**, **Tickets**. Your team opens tickets in the console, and the people at
computers with [NeoDesk Companion](/docs/console/companion) open them under
**My tickets**. With [Tickets by email](/docs/console/tickets-by-email) set
up, a mail to your support address opens one too. With
[Ticket sync](/docs/console/ticket-sync), from NeoDesk Server 4.3.6 on,
tickets stay synchronized two-way with Zammad.

![The Tickets page with the search, the status filter, the source and priority pickers, the list of tickets, and the counts by status and priority and the overdue tickets on the right](shot:tickets)

## Who can use them

| Permission | What it allows | Roles that have it by default |
|---|---|---|
| **View devices** | Read tickets, their comments and their files | Super admin, Server admin, Global admin, Remote operator, Viewer, Guest link issuer |
| **Edit devices** | Open, edit and delete tickets, change their status and assignee, comment and attach files | Super admin, Global admin, Remote operator |

Three rules narrow what an account sees:

- A **Viewer** sees only the tickets assigned to them.
- An account whose [device access](/docs/people/users-and-roles) is limited
  sees the tickets of the devices it can see. **Tickets without a device are
  for everyone**, under **Settings**, **Device defaults**, **Joining rules**, decides about the
  ones that are about no device, such as those from mails or from
  [Ticket sync](/docs/console/ticket-sync): with it on, such an account sees
  all of them, with it off only the ones assigned to it or opened by it. New
  installs start with it off; a server installed with 4.3.5 or older keeps it
  on until you change it. The account can't put a ticket on another device.
- Internal notes are for accounts with **Edit devices**; the others don't see
  them.

You change the permissions of a role on the
[Permissions](/docs/people/permissions) page.

## The list

The list shows each ticket's number, title, status, priority, category,
assignee, device and when it was created; a narrow window shows the title and
status, with the priority and assignee under the title. **Overdue** under a
title means its due time has passed. Click a column heading to sort by it,
and a row to open the ticket. The **⋮** menu of a row has **Edit** and
**Delete**.

To narrow the list:

- **Search tickets** looks in the title and the description. "47" or "#47"
  also finds ticket 47.
- The status filter: **All**, **Open**, **In progress**, **Resolved**,
  **Closed**.
- **All tickets**, **From computers** or **By mail**: the second shows only
  the tickets people opened in the app at their computer, the third only the
  tickets a mail opened.
- **All priorities** or one priority.

Beside the list, **By status** counts the tickets of each status; click a
part to filter by it. **Open tickets by priority** counts the open and
in-progress tickets. **Overdue** lists the tickets past their due time, most
overdue first; click one to open it. The page loads the list again every
minute and after each change you make.

## Open a ticket

Click **New ticket**.

![The New ticket sheet with a title, a description, priority High, category Network and an empty Device field](shot:ticket-new)

| Field | What goes in |
|---|---|
| **Title** | A short summary others recognise in the list. Required, up to 200 characters. |
| **Description** | What is wrong, up to 5000 characters. |
| **Priority** | **Critical**, **High**, **Medium** (the default) or **Low**. |
| **Category** | **General** (the default), **Hardware**, **Software**, **Network**, **Access** or **Other**. |
| **Device** | The ID of the device the issue is about, if there is one. Optional. |

**Create ticket** saves it as **Open** and assigned to nobody, and opens it,
so you can attach files right away. The priority sets the due time: 4 hours
for **Critical**, 8 for **High**, 24 for **Medium** and 72 for **Low**, from
the moment the ticket is created. A later change of the priority doesn't move
the due time.

## Work on a ticket

A ticket opens in a sheet. Its top lists the status, priority, category,
assignee, device, who created it, when, and when it is due. The device's ID
opens the device's panel.

![An open ticket with its details, the buttons Mark in progress, Mark resolved, Close ticket and Assign to me, the description and the field for a new comment](shot:ticket)

### Status and assignee

The buttons under the details change the status and the assignee. Each shows
only where it fits:

| Button | Shows on | Result |
|---|---|---|
| **Reopen ticket** | Resolved and closed tickets | **Open** |
| **Mark in progress** | Open tickets | **In progress** |
| **Mark resolved** | Open and in-progress tickets | **Resolved** |
| **Close ticket** | Every ticket that isn't closed | **Closed** |
| **Assign to me** | Tickets assigned to someone else or to nobody | You handle it |
| **Unassign** | Assigned tickets | Nobody handles it |

![A resolved ticket with the buttons Reopen ticket, Close ticket, Assign to me and Unassign under its details](shot:ticket-reopen)

**Reopen ticket** opens a resolved or closed ticket again: its status is
**Open**, and the times it was resolved and closed are cleared. The
[audit log](/docs/console/activity) records who reopened it and what its
status was. On the command line it is
`neodesk tickets reopen <ticket-number>`.

The console has no button to assign a ticket to a colleague. The
[command line](/docs/command-line/reference/tickets) does it:

```bash
neodesk tickets update <ticket-number> --assigned-to <user-name>
```

Put the ticket's number in place of `<ticket-number>` and the colleague's
user name, for example `mara.jensen`, in place of `<user-name>`.

**Overdue** shows on a ticket that is past its due time and neither resolved
nor closed.

### Comments

![The attachments and comments of a ticket: a reply from the team, an internal note and the answer of the person at the computer](shot:ticket-comments)

Write in **New comment** at the bottom of the sheet and click **Add
comment**. A comment can have up to 2000 characters. Tick **Internal note**
to keep it among the accounts with **Edit devices**; it shows as "internal
note" in the ticket.

![The comments of a ticket: a staff answer marked edited with its menu open on Edit and Delete, an internal note and the sender's reply by mail](shot:ticket-comment-menu)

Your own comments have a **⋮** menu with **Edit** and **Delete…**. Only the
author can change a comment, admins included; comments from a computer or a
mail can't be changed.

- **Edit** opens the text in place; **Save** keeps the new text, **Cancel**
  the old one. The comment then shows "edited" next to its time, and pointing
  at the word shows when. Whether it is an internal note stays as it is.
- **Delete…** asks first, then removes the comment for everyone who can see
  the ticket.

The old text of an edited or deleted comment is not kept anywhere. The
[audit log](/docs/console/activity) records who edited or deleted which
comment of which ticket, without its text. An edit isn't mailed to the person
who wrote in by mail; the app of a computer shows the new text. On the
command line these are `neodesk tickets comment-edit` and
`neodesk tickets comment-delete`.

### Files

**Attach a file** adds one file of up to 25 MB. Everyone who can see the
ticket can download its files; click a file to download it. Each file shows
its size and who added it.

### Edit and delete

**Edit ticket** changes the title, the description, the priority, the
category and the device, or takes the device off. **Delete ticket** asks
first and then deletes the ticket with its comments and files. That can't be
undone.

Opening, changing and deleting a ticket are written to the
[audit log](/docs/console/activity). The ticket report under
[Reports](/docs/console/activity#reports) counts tickets by status, category
and priority.

## Tickets from computers

The person at a computer with the Companion opens a ticket under **My
tickets** with **Something isn't working**; see
[Using NeoDesk Companion](/docs/console/companion/using-the-app#my-tickets).
Such a ticket:

- says under its title who opened it, for example "Opened by Anna Weber at
  the computer 900100001", and **Created by** reads "Anna Weber, at the
  computer".
- is about that computer, **Medium** and **General**, and assigned to
  nobody. Without a title it takes the first line of the description.
- carries the picture of the screen and the files the person added, up to 10
  files and 25 MB together, plus `computer-info.json` with what the server
  knows about the computer.

Your public comments and status changes reach the app at once while it is
online and show the person a notification. Internal notes don't, and neither
do the files you attach in the console. The person's replies show in the
ticket as "Anna Weber, at the computer". The app shows only the tickets the
computer opened itself, not the ones your team opened about it.

The bell in the top bar tells you about each new ticket and each reply from
a computer, for the tickets you can see. A click opens the ticket.

## Tickets by email

With a support mailbox set up under [Tickets by email](/docs/console/tickets-by-email),
a mail to your support address opens a ticket and a reply becomes a comment.
Such a ticket:

- says under its title in the list who wrote in, for example "Opened by mail
  from Sofia Brandt (sofia.brandt@example.org)", and **Created by** reads
  "Sofia Brandt, by mail" and their address.
- takes the mail's subject as its title and its text as the description,
  with the priority and category the mailbox gives its tickets, and is
  assigned to nobody and about no device.
- carries the files of the mail, marked "by mail", and the replies show as
  "Sofia Brandt, by mail".

![A ticket opened by mail, with Sofia Brandt as its creator, the description from the mail and the hint above the comment field that public comments and status changes are mailed to her address](shot:ticket-by-mail)

**By mail** in the source picker shows only these tickets. Above the comment
field such a ticket says "Public comments and changes of status are mailed
to" and the address: the person gets a mail for each of your public comments
and each change of status, never your internal notes. Their reply to such a
mail lands on the ticket, and a reply to a resolved or closed ticket opens it
again.

The bell tells you about each ticket a mail opens and each reply by mail, as
"Sofia Brandt wrote in by mail" and "Sofia Brandt replied by mail". Apart from
these mails to the people who wrote in, the console sends no mail about
tickets.

## Tickets and chat

In a support conversation in [Chat](/docs/console/chat), **New ticket** in
the conversation's menu opens the **New ticket** sheet with the computer's
ID as the device and "Support for" and the computer's name as the title. The
conversation then links to the ticket, and its head shows "Ticket" and the
number.

Help requests have their own page; see [Help requests](/docs/console/help-requests).
