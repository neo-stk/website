---
title: Permissions
description: Change what a role may do, make your own roles, narrow console sections with Console access and limit what people may do in remote sessions.
order: 2
icon: admin_panel_settings
---

A role is a set of permissions that every account with that role has. Two places change what people may do: the **Roles** page changes a role for everyone who has it, and **Console access** on the People page narrows single parts of the console, and the client features of remote sessions, for one person or one user group.

## Roles {#roles-and-permissions}

Only Super admin and Administrator accounts see this page. Open **Manage**, **People**, **Roles**.

![The Roles page with the Server admin role selected](shot:permissions)

Pick a role under **Role to change**. Next to it you see what the role can do and a line such as "Allowed: 10 of 61 permissions. Changed from the default: 0." The permissions are grouped: Devices, RDP and VNC targets, Users, Organizations, Enrollment, Chat, Audit and monitoring, Server, Appearance, Billing, IoT devices (CDAP), MeshCentral agents and NeoDesk agents. Each row shows the permission's name and, under it, its code name, such as `device.view`.

### Change a permission

1. Pick the role.
2. Turn the permissions on or off. The bar at the bottom of the page lists your changes.
3. Click **Save changes**. A changed row says **Changed (default: allowed)** or **Changed (default: not allowed)** and has a **Reset** button that puts it back.

To put every permission of the role back to its default, click **Reset all changes…** under **Reset** and confirm. The table of defaults is on [Users and roles](/docs/people/users-and-roles#what-each-role-can-do).

Changes to a built-in role apply from the next page people with that role open. They do not sign anyone out. Changes to a [custom role](#custom-roles) sign out its accounts.

### What you cannot change

- Super admin and Administrator always have every permission. Picking one of them shows "This role always has every permission. It cannot be changed."
- Pro license never gets a device, RDP and VNC target or **Manage organization devices** permission. For Pro license these rows are off and locked, with the note "No effect: a Pro license account never gets device permissions."
- Who may give which role is fixed by the role itself (see [who can give which role](/docs/people/users-and-roles#who-can-give-which-role)). A permission you add to a role also counts there: a role that has more than the Global admin role can no longer be given by a Global admin. A role that may give no role cannot add or delete accounts, so for Server admin, Remote operator, Viewer, Guest link issuer and Pro license, **Create users** and **Delete users** are off and locked with the note "No effect: this role can give no role, so it cannot create or delete accounts."

A change saved for a locked row before it was locked still shows as changed and can be put back with **Reset**.

## Custom roles

Next to the eight built-in roles you can make your own, for example a Helpdesk role that connects to devices and answers chat but changes nothing. Only Super admin and Administrator accounts can make, change and delete roles, and a server can have up to 50 of them.

### Make a role

1. On **Roles**, click **New role…** under the list of roles.
2. Enter a **Name** and, if you like, a **Description**. The description shows next to the role here and on the People page.
3. Under **Start from**, choose **No permissions**, or **A copy of a role** and pick the role in **Role to copy**. The new role gets the permissions that role has now. Later changes to one of them leave the other as it is.
4. Click **Create role**. The page selects the new role, and you turn its permissions on as for any role.

![The New role dialog: the name Helpdesk, a description, and a copy of Remote operator as the start](shot:permissions-new-role)

Every role you give needs only permissions your own account has. A Super admin has them all, so in practice this matters when a Global admin gives the role to someone (see [who can give which role](/docs/people/users-and-roles#who-can-give-which-role)).

### Change, copy and delete a role

Pick the custom role under **Role to change**. Next to it you see its description, its name in role maps and the API (such as `custom_helpdesk`), and **Rename…** and **Copy…**.

![The Roles page with the custom role Helpdesk selected](shot:permissions-custom-role)

- **Rename…** changes the name and the description. The name in role maps and the API stays, so role maps, API keys and scripts keep working.
- Turning permissions on and off works as for the built-in roles, but a custom role has no defaults, so there is no **Reset**. Saving signs out every account with the role, as giving an account a new role does. They sign in again with the new permissions.
- **Copy…** makes a new role with the same permissions. It works for the built-in roles too, as a starting point for your own.
- **Delete role…** at the end of the page deletes the role. A role that accounts, API keys or the LDAP, single sign-on, SAML and SCIM or passkey settings still use can't be deleted; the console says what still uses it, such as "2 accounts, 1 API key, and the LDAP settings". Give those accounts another role and change the settings first.

The built-in roles can't be renamed or deleted.

### What a custom role can't do

- A custom role gives no role. Accounts with it can't create or delete accounts, so **Create users** and **Delete users** are off and locked for it.
- Accounts with a custom role see the devices they are given, like Remote operator and Viewer (see [which devices a user sees](/docs/people/users-and-roles#which-devices-a-user-sees)). Only the admin roles see every device.
- In a group to role map, a custom role ranks with Viewer: when a person's groups map to a custom role and to Remote operator, they get Remote operator. Between a custom role and Viewer, the line that comes first in the map wins.

Making, changing and deleting a role each writes an entry to the [audit log](/docs/console/activity). With the command line, `neodesk roles create`, `update`, `delete` and `uses` do the same (see [neodesk roles](/docs/command-line/reference/roles)).

## Console access {#console-access alias=panel-access}

Console access narrows what one person or one user group may do in each part of the console. It never gives more than the person's role allows.

Open **Manage**, **People**. In the row menu of a person, or of a group under **User groups**, choose **Console access…**. The sheet lists the console's sections in groups (Core, Administration, Operations, Commercialization, Security and System) with a level for each:

| Level | Effect |
| --- | --- |
| **None** | The section shows that the person has no access, and the server refuses its requests. |
| **Read** | The person can open and read the section but not change anything in it. |
| **Full** | Reading and changing, as far as the role allows. |
| **Default** | No setting for this person. The choice names what applies then, such as "Default: Read, from the role". For a group it is called **Not set**. |

The row **All sections in this group** sets every section of a group at once. Click **Save** to store the sheet. Reading it needs the **View users** permission. Saving it needs **Edit users** and a role that may change the person, or every member of the group (see [who can give which role](/docs/people/users-and-roles#who-can-give-which-role)). For your own account, or a group you are in, a save may keep or lower what you have but never raise it; the server answers "You cannot widen your own panel access".

When a user group is deleted, each member keeps the section levels and client features the group lowered for them, as their own settings. A limit set on the group stays a limit.

### Which setting wins

For each section the first of these that exists decides, and the result is then capped at what the role allows:

1. The person's own setting for the section.
2. The person's own setting for the section's group.
3. The highest setting among the person's user groups.
4. The role.

Under every row the sheet says what applies now and where it comes from, for example "Now: Read, from the role". When a setting is higher than the role allows, the sheet says "The role allows Read here; that limit still applies."

Section settings do not apply to Super admin and Administrator accounts: they always have full access everywhere, so they can repair anyone's access.

The server refuses a save that would take away your own write access to **Users**, for your account or through one of your user groups, with "You can't take away your own write access to People: you could no longer change panel access."

## Client features

The **Client features** part of the same sheet limits what a person may do in remote sessions. Each feature has **Default**, **On** or **Off**:

| Feature | When it is off |
| --- | --- |
| **Remote control** | The session shows the screen, without mouse and keyboard. On a NeoDesk agent, the device panel's screen, keyboard and mouse, starting and stopping services and ending processes are off. |
| **File transfer** | No file transfer. From a device with RustDesk's own Windows app, also no printing to the printer of the person who connects. On a NeoDesk agent, the device panel's files are off. |
| **Clipboard** | No shared clipboard, also not with a NeoDesk agent. |
| **Audio** | No sound from the device. |
| **Tunnels and port forwarding** | No TCP tunnels, which includes RDP through RustDesk. |
| **Terminal** | No terminal session, and no terminal on a NeoDesk agent. |
| **Remote reboot** | The device cannot be restarted from the session. |
| **Privacy mode** | No privacy mode. |

The person's own setting decides. Without one, their user groups decide: the feature is on if any group has it on, and off if every group that sets it has it off. With no setting anywhere, it is on. Unlike the section settings, client features apply to Super admin and Administrator accounts too.

They apply to sessions the person starts while signed in: from the RustDesk app signed in to their account, and from [NeoDesk Viewer](/docs/console/remote-in-browser), which runs in the browser. In the Viewer they also cover CDAP, MeshCentral and RDP or VNC sessions, and in the device panel the tools of the NeoDesk agent: a tool whose feature is off answers, for example, "The terminal is turned off for your account" before anything reaches the device. A RustDesk device follows them when it runs NeoDesk Desktop or RustDesk 1.4.5 or later, not on Android; **Privacy mode** needs NeoDesk Desktop or RustDesk 1.4.7 or later. A file transfer, terminal or tunnel session the person may not open is refused when it starts. Sessions opened through a [guest access link](/docs/console/device-details#guest-access-links) follow the client features of the account that made the link.

A RustDesk app that is not signed in starts sessions without these limits. To close that gap, turn on **Only signed-in RustDesk apps can start sessions** under **Settings**, **Server**, **General**.
