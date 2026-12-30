---
title: Settings
description: The sections and tabs under Settings in the console, who may open them, how changes are saved and where each one is described.
order: 30
icon: settings
---

**Settings**, the third area of the menu, holds the server-wide settings of the
console in seven sections, each with its tabs. The tabs below are pages of their
own, at `/settings?tab=` and the tab's name. This page lists them and says
where each one is described; the pages below it
cover Appearance, Branding, Email, Time, Recordings, notification channels,
webhooks and NeoPBX.

## The tabs

| Section, tab | What it holds | Described in |
|---|---|---|
| **Server**, **General** | The addresses clients use and how they connect | [Check the addresses clients get](/docs/operations/reverse-proxy-tls#check-the-addresses-clients-get) |
| **Sign-in**, **Sign-in** | How long RustDesk apps stay signed in, the sign-in rules for every console account, passkeys, the networks that may sign in, and the security mails | [Sign-in](/docs/operations/security#sign-in), [Allowed networks](/docs/operations/security#allowed-networks), [Two-factor sign-in](/docs/people/two-factor), [Passkeys](/docs/people/passkeys#settings) |
| **Sign-in**, **Directory** | Sign-in with a directory such as Active Directory | [LDAP and Active Directory](/docs/people/ldap) |
| **Sign-in**, **Single sign-on** | Sign-in through an OpenID Connect or SAML 2.0 provider, and turning password sign-in off | [Single sign-on with OIDC](/docs/people/oidc), [Single sign-on with SAML](/docs/people/saml) |
| **Device defaults**, **Joining rules** | How a new device gets onto the server, and what people see of devices by default | [Waiting to join](/docs/console/enrollment) |
| **Appearance**, **Appearance** | The theme and its colours, fonts and the background | [Appearance settings](/docs/console/settings/appearance) |
| **Appearance**, **Branding** | Your name and logo, the sign-in and download pages, and the client app | [Branding settings](/docs/console/settings/branding) |
| **Integrations & mail**, **Email** | The mail server, the sender and footer of the mails, and a preview of each mail | [Email settings](/docs/console/settings/email) |
| **Server**, **Time** | The billing time zone and the clock synchronisation | [Time settings](/docs/console/settings/time) |
| **Integrations & mail**, **MeshCentral** | MeshAgent devices: the state, the mesh groups and the .msh file | [MeshAgent devices](/docs/console/meshagent) |
| **Device defaults**, **Quick support form** | The feedback form after a quick support session | [Feedback after quick support](/docs/console/quick-support/feedback) |
| **Device defaults**, **Recording** | Who is recorded, the session watermark, and how long and where recordings are kept | [Recording settings](/docs/console/settings/recordings) |
| **Integrations & mail**, **Notification channels** | Webhooks, notification channels for Slack, Microsoft Teams, Discord, ntfy, Gotify and Pushover, ticket sync and the link to a NeoPBX phone system | [Webhooks](/docs/console/settings/webhooks), [Notification channels](/docs/console/settings/notification-channels), [Ticket sync](/docs/console/ticket-sync), [NeoPBX](/docs/console/settings/neopbx) |
| **Device defaults**, **Device fields** | The fields every device has, such as the customer or the contract end | [Device fields](/docs/console/device-fields) |

The other tabs under **Settings** are pages with an address of their own:
**Server**, **Status** and **Relay servers**; **Appearance**,
**Translations**; **Integrations & mail**, **Wazuh** and **Log forwarding**;
**Backups & updates**; **IoT**.
See for example [Backup and restore](/docs/operations/backup) and
[Updating](/docs/operations/updating).

## Who can open them

Most tabs need **Change server settings**, which Super admin and Server admin
accounts have by default. These differ:

- **General** opens for accounts with **Change server settings** and for the
  admin roles (Super admin, Administrator, Server admin and Global admin).
  Without the permission, it shows only the server's information.
- **Appearance** and **Branding** open with **Change server settings** or
  **Change appearance and branding**. Changing them needs **Change appearance
  and branding**, which Super admin and Global admin accounts have by default.
  Without it, both tabs show their settings without letting you change them.
- **Directory**, **Single sign-on** and **Email** open for Server admins to
  read; saving their settings (LDAP, OIDC, SAML and SMTP) takes a Super admin
  or Administrator.
- **Device fields** needs **Edit device fields** together with an admin role
  or **Change server settings**.

An account that may open none of the tabs under **Settings** gets no
**Settings** area in the menu.

## Saving changes

On most tabs a change waits until you save it. The row you changed says
"Changed, not saved" with **Undo change**, and a bar at the bottom counts the
unsaved changes and lists them, with **Discard** and **Save changes**. Leaving
the page with unsaved changes asks first. Actions that are no settings, such
as **Test connection** on **Email** or applying a built-in theme on
**Appearance**, run at once and say so.

Where it matters, a row says where its value comes from:

- "Built-in default": nobody set it.
- "Set here": saved in the console. **Reset to default** removes it.
- "Set in the environment file (`NAME`). Saving here replaces it.": the value
  comes from the server's env file until you save one here.
- "Set in the environment file (`NAME`), change it there": the env file locks
  the value, and the row can't be changed.

See [Configuration](/docs/operations/configuration) for the env file.

## Finding a setting

**Search settings…** at the top of each tab finds a setting on any tab, and
the search in the top bar finds settings too, with where the menu has them. Appearance and Branding also
have a filter for the tab's own rows and links to each of their sections.
