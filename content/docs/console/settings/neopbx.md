---
title: NeoPBX
description: Link NeoDesk to a NeoPBX phone system to call people from their page and see who is calling, with their computers.
order: 8
icon: cable
related: /docs/people/users-and-roles, /docs/command-line/reference/neopbx, /docs/console/settings/notification-channels
---

[NeoPBX](https://neopbx.org) is a self-hosted phone system. Linked to it,
NeoDesk calls people from your own phone, and shows who is calling while your
phone rings, with a **Connect** button for each of the caller's computers.
Neither product needs the other.

The link is under **Settings**, **Mail and notifications**, **Notification
channels**, in the section **NeoPBX**. It needs **Change server settings**.

## Set up the link

1. In NeoPBX, make an API token with these permissions, in the departments of
   the people who use the link:

   | Permission | What the link does with it |
   |---|---|
   | `extension.view`, `account.view` | Finds a person's extension |
   | `call.control` | Makes calls |
   | `call.view`, `device.view` | Shows incoming calls at the phones that ring |
   | `queue.view` | Shows the calls of a queue |

2. In NeoDesk, click **Change** in the section **NeoPBX**. Enter the
   **Address** of the NeoPBX console and the token, and turn on **The link is
   on**.
3. Under **Extensions**, choose an account in **Add an account** and enter its
   extension. Repeat this for everyone who uses the link.
4. Click **Save**, then **Test**.

To take an extension away, empty its field and save.

**Find extensions by e-mail address** gives an account without an extension the
one of the NeoPBX account with the same address. Anyone who can set an
account's address then decides whose extension it gets, and so can your
identity provider. Leave it off unless you trust all of them.

## Call someone

Open **People** and click the person. Their page shows the phone number, and
**Call** next to it. Your own phone rings first; pick it up and NeoPBX calls the
number.

**Call** is there when the link is on and you have an extension. To enter or
change a number, click **Edit profile** on the page.

## Incoming calls

While your phone rings, a notice in the console shows who is calling. It also
shows calls that reach you through a ring group, a voice menu, a call flow or a
queue. When the number belongs to someone with an account here, the notice
lists their computers. That needs the permissions to see accounts and devices.

## Show callers in NeoPBX

NeoPBX can look up callers here too. Make a read-only
[API token](/docs/command-line/api-tokens) for an account that may see accounts
and devices. In NeoPBX, open **Lookup providers**, add a provider from the
template NeoDesk, and enter this console's address and the token.
