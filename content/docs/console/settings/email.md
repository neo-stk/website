---
title: Email settings
description: Set up the mail server the console sends through, test it, set the sender and footer of the mails, and see every mail the console sends and when.
order: 3
icon: mail
related: /docs/operations/configuration, /docs/console/settings/branding, /docs/console/billing, /docs/console/tickets-by-email
---

**Settings**, **Integrations & mail**, **Email** sets up the mail server the console sends its mail
through: invites, password links, security notices, alerts, help requests and
the answers to tickets by email.
Without one the console sends no mail, and the options that need mail, such as
**Send by email** for invites, don't show. The tab needs **Change server
settings**, which Super admin and Server admin accounts have by default. Server admins
can read the settings and send a test mail; saving takes a Super admin or
Administrator.

![The Email tab with the mail server form, the current state Set up, and what sends email beside it](shot:settings-email)

## Mail server

| Setting | What it does |
|---|---|
| **Mail server address (SMTP)** | Host name or IP address of the mail server, without a port, for example `smtp.example.com`. |
| **Port** | Usually 587 with STARTTLS, or 465 with TLS. 587 at first. |
| **Encrypted connection from the start (TLS)** | Turn on for port 465. Leave off for port 587; the console uses STARTTLS when the server offers it. |
| **The mail server needs a sign-in** | Shows **Username** and **Password**. The username is often the full email address. A saved password shows as dots; type a new one to change it. |
| **From address** | The sender people see, as `neodesk@example.com` or `NeoDesk <neodesk@example.com>`. Many mail servers only accept their own addresses here. Empty uses `neodesk@localhost`. |
| **Alert email** | Who gets system warnings, and alerts when no operator address is known. **Add an address** adds a row for each one. |

**Save changes** applies right away to the next mail. A value saved here wins
over the `SMTP_` variables of the env file, which the console uses only while
no mail server is saved here; see [Mail](/docs/operations/configuration#mail).

**Current state** beside the form says **Set up** or "Not set up. The console
sends no email." **Test connection** connects to the saved mail server and
signs in, without sending a mail, so save your changes first. To see a real
mail arrive, use **Send me this mail** under [Mails](#mails).

**What sends email** links to the two places that decide about mail on their
own: alert rules under [Alerts and automation](/docs/console/alerts-and-automation), and the help request mails in
the [billing settings](/docs/console/billing#billing-settings).

## Tickets by email

**Tickets by email**, below the mail server, lists the support mailboxes the
server reads over IMAP: a mail to such a mailbox opens a ticket, and a reply
becomes a comment. The people who write in get their confirmation and the
answers through the mail server above, with the sender and footer below.
These mails don't show under [Mails](#mails). How to add a mailbox and what
happens to its mails is on [Tickets by email](/docs/console/tickets-by-email).

## Sender and footer

These fields set how the mails name the sender and who runs the server. Empty
fields use the company name, email and website of the
[client app branding](/docs/console/settings/branding#client-app).

- **Sender name**: the name in the inbox. Empty uses NeoDesk, or your name and
  "via NeoDesk", such as "Fernhill IT via NeoDesk", when the server has a name
  of its own.
- **Organisation**: who runs this server; the footer says so.
- **Support address**: where people get help. Replies to the mails go here,
  except for invites, whose replies go to the person who sent them.
- **Support page**: a web page where people get help, starting with `https://`.

**Save sender and footer** saves them; this part has its own button.

## Mails

**Mails** shows every mail the console sends, with the current name, logo and
colours. Pick one under **Mail**, a **Language** and **Light** or **Dark**.
**Send me this mail** sends the sample to the address of your own account.
Without one, the console asks you to add an address under **Your account**.

![The Mails section with the Computer invite mail in English, its subject and the rendered mail](shot:settings-email-mails)

A mail to an account goes out in the account's language, or else in the
console's default language. These are the mails, and when the console sends
them:

| Mail | Sent when |
|---|---|
| **Computer invite** | Someone sends an invite by mail from [Add a computer](/docs/console/add-a-computer). |
| **Quick support link** | Someone sends a [quick support](/docs/console/quick-support) link with **Send by email**. |
| **Console account invite** | An admin adds a user with **Send an invite by email**; see [Users and roles](/docs/people/users-and-roles). |
| **Password link from an admin** | An admin sends a person a link to set a new password. |
| **Forgotten password** | Someone asks for a new password on the sign-in page. The link works for one hour. |
| **Confirm a new email address** | An account's address changes. The mail goes to the new address, whose link confirms it within 24 hours. |
| **Email address is changing** | The same change; this notice goes to the old address. |
| **Account ends soon** | An account reaches a week before its end date. The mail goes to the admins who may change the account. |
| **Scheduled report** | The [schedule of a saved report](/docs/console/reports#mail-a-report-on-a-schedule) is due, or someone clicks **Send now** there. The report is attached as a CSV file. |
| **Account unused** | An account will be disabled for not signing in, under the rule for inactive accounts on **Sign-in**. The mail goes to the account. |
| **Sign-in from a new browser** | An account signs in from a browser it hasn't used before. |
| **Password changed** | An account's password changes. |
| **Two-factor sign-in changed** | Two-factor sign-in is turned on, off or reset, or recovery codes are used up or renewed. |
| **Email address changed** | An account's address was changed or removed. The mail goes to the old address. |
| **Admin viewed the console as someone** | An admin uses **Sign in as…** on an account. The mail says who looked, when and why. |
| **Someone waits in the chat** | A person at a computer waits for an answer in the [chat](/docs/console/chat#mail-when-someone-waits). |
| **Alert** | An alert rule that sends mail fires. |
| **Help request** | A device [asks for help](/docs/console/help-requests), under the [billing settings](/docs/console/billing#billing-settings). |
| **Test mail** | Only from **Send me this mail** here. |

The security notices (new browser, password, two-factor sign-in, email
address) and the mail about **Sign in as…** each have a switch under
**Settings**, **Sign-in**; all of them are on at first. An account without an
email address gets none of these mails.

## Turned off by the reader

The chat, alert and help request mails have a link that turns that kind of mail
off for the address. **Turned off by the reader** lists the addresses that used
it; they get no mail of that kind until you click **Turn on again**.
