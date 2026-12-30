---
title: Users and roles
description: Add, change, disable and delete console accounts, choose a role for each, and decide which devices people who are not administrators see.
order: 1
icon: group
---

Everyone who signs in to the web console has an account on the **People** page, under **Manage**, **People**. The account's role decides what the person can do. Its device access decides which devices they see.

![The People page with each account's role, devices, organizations and two-factor sign-in](shot:users)

## Add a user

You need a role that may create accounts: Super admin, Administrator or Global admin, unless the defaults were changed on the [Permissions](/docs/people/permissions) page.

1. Open **Manage**, **People**, and click **Add user**.
2. Choose how the person gets a password:
   - **Send an invite by email**: the person gets a link and chooses their own password. The link works for 7 days. Enter the **Email** the invite goes to. The **Username** is optional; left empty, it is the part of the address before the @. The sheet starts with this choice when the console can send email. Without a mail server under **Settings**, **Integrations & mail**, **Email** (see [Email settings](/docs/console/settings/email)) it can't be chosen.
   - **Set a password now**: enter a **Username** of 3 to 64 characters (letters, digits, dot, underscore, at sign or hyphen) and a **Password** that meets the [password rules](#password-rules), and pass the password on yourself. Optionally enter an **Email**.

   A username that differs from another account's only in letter case, such as `Anna` next to `anna`, is refused, also when LDAP, OIDC, SAML or SCIM make or rename the account. Pairs that exist from before keep working, and the server names them in its log at every start so you can rename one.
3. Pick a **Role**. The list only offers roles you may give (see [who can give which role](#who-can-give-which-role)).
4. Under **Device access**, choose what the person may see (see [which devices a user sees](#which-devices-a-user-sees)).
5. Click **Send invite** or **Create user**.

The console sends help request notifications to the email address when the person is given device folders or groups. An invited account shows as invited in the list until the person has signed in. If the invite mail didn't go out, the console says so; fix the email settings and use **Resend invite** in the row menu.

Accounts added here sign in with a password. Accounts for [LDAP](/docs/people/ldap) and [single sign-on](/docs/people/oidc) are made by their first sign-in, unless **Auto-create users** is off in those settings, and carry an **LDAP/AD** or **SSO** tag next to the role.

## Change a user

A click on the row opens the person's page, with their profile, sign-in, devices and organizations, and activity, and the same actions as the row menu. **Edit profile** there sets the person's **First name**, **Last name**, **Phone**, **Time zone**, **Formats** and **Clock**. The last three decide how the console shows them times and numbers; see [Formats, clock and time zone](/docs/people/your-account#formats-clock-and-time-zone). The name of a single sign-on account comes from its provider. To change the account, choose **Edit…** in the row menu. The sheet shows the username and how the account signs in. Change the **Email**, **Role** or **Device access** and click **Save**. To set a new password for a password account, type it in **New password**, or leave the field empty to keep the current one. Your own email address and password don't change here: change them under [Your account](/docs/people/your-account), which asks for your password. For other people's accounts the sheet also has:

![The dialog Edit the profile of mara.jensen with first and last name, Time zone, Formats and Clock](shot:users-edit-profile)

- **End date**: on this date the account is disabled, for example when a contract ends. Sessions that are still open in the browser end with the next request. Admins who may change the account get a notice a week before. Leave it empty for no end date.
- **Keep this account even when it isn't used**: for service accounts, so the rule that disables accounts that don't sign in leaves it alone.

Directory accounts get their role from the directory, so the role choices are locked. Directory and single sign-on accounts have no password field. A new role or a new password signs the person out of the console. When you change your own password, your current session stays.

## The row menu

The row menu of an account groups what you can do with it. It shows only the entries your permissions and the account allow.

- **Account**: **Open user page**, **Edit…**, **Resend invite** (an invited account that hasn't signed in yet), **Enable account** (a disabled account), **Send a message** in team chat (on the user page), **Copy sign-in link**, which copies the console's sign-in address with the username filled in, and **Export personal data…** (see [Export or erase a person's data](#export-or-erase-a-persons-data)).
- **Access**: **Organizations…**, **Console access…** (see [Console access](/docs/people/permissions#console-access)) and **Sign in as…**, which shows the console read-only as that person sees it. Sign in as needs **View the console as another user**, which only Super admin and Administrator have by default, and works only for accounts with fewer rights than yours.
- **Sign-in security**:
  - **Reset password…** for a password account: send a reset link by email (it works for 24 hours), set a temporary password the person replaces at the next sign-in, or set a new password now.
  - **Ask for a new password at next sign-in**, or **Don't ask for a new password** once it is set.
  - **Unlock**, for an account locked by failed sign-ins (see [Sessions and failed sign-ins](#sessions-and-failed-sign-ins)).
  - **Require two-factor sign-in** or **Don't require two-factor sign-in** for a password account.
  - **Turn off two-factor sign-in…** or **Reset two-factor sign-in…**, and **Make recovery codes unusable…**, for an account with two-factor sign-in on (see [Two-factor sign-in](/docs/people/two-factor#when-someone-has-lost-the-phone)).
  - **Clear single sign-on link…**, for an account linked to an OpenID Connect or SAML identity, so another identity can link at the next sign-in; ends all sessions of the account (see [When a link has to go](/docs/people/oidc#clear-a-link)).
  - **Signed-in devices…** lists the browsers the person is signed in on, with **Sign out** for each and **Sign out everywhere** (see [Your account](/docs/people/your-account#for-administrators)).
- **Disable or delete**: **Withdraw invite…** (deletes an invited account that never signed in), **Disable account…**, **Delete…** and **Erase account…**.

Everything in **Sign-in security** except **Reset password…** and **Signed-in devices…** needs **Manage sign-in security of users**, and none of it is offered for your own account. Editing, resetting a password and disabling need **Edit users**. All of them also need a role that may change the account (see [who can give which role](#who-can-give-which-role)).

## Disable an account

To stop someone from signing in and keep their account, choose **Disable account…** in the row menu and confirm. The person can no longer sign in to the console or to the RustDesk client, and their console sessions and client sign-ins end. The account, its settings and its history stay, and the list shows **Disabled** under the name. A disabled directory or single sign-on account stays disabled when the person signs in again; no new account is made for them.

**Enable account** in the same menu lets the person sign in again. Disabling needs **Edit users** and a role that may change the account (see [who can give which role](#who-can-give-which-role)). Nobody can disable their own account.

Someone whose account is disabled sees "This account is disabled. Ask an administrator." on the sign-in page once the password is right.

### Accounts nobody uses

**Disable accounts that don't sign in** under **Settings**, **Sign-in**, disables an account after the number of **Days without a sign-in** you set, from 14 to 3650. The rule is off at first. The days count from the last sign-in. For an account that never signed in they count from when it was made, and after **Enable account** from that moment.

The person gets an email 7 days before. An account without an email address, or on a server that can't send mail, gets no notice.

The rule leaves these accounts alone:

- accounts with **Keep this account even when it isn't used** (see [Change a user](#change-a-user))
- accounts whose invite is still open
- Pro license accounts, which sign in through NeoDesk Desktop only
- the last Super admin who can sign in

## Delete a user

Choose **Delete…** in the row menu and confirm. The deletion cannot be undone. A password account can no longer sign in. For a directory or single sign-on account, the next sign-in makes a new account while **Auto-create users** is on, so disable such an account instead. You cannot delete your own account or the last account with the Super admin or Administrator role. That last account also cannot be given another role.

## Export or erase a person's data

For a request under data protection law, the console can export everything the server stores about one account, and erase the account with the person's data in the records that stay. Both are in the row menu and on the user's page: **Export personal data…** under **Account** and **Erase account…** under **Disable or delete**. They need **Export and erase personal data**, which only Super admin and Administrator have unless a role is given it on the [Permissions](/docs/people/permissions) page, and a role that may change the account. Erasing also needs write access to **Users** in [Console access](/docs/people/permissions#console-access).

Both ask for your own password again, and for the code from your authenticator app or your passkey when you have two-factor sign-in. A wrong password counts as a failed sign-in of your account. If your account signs in through a directory or single sign-on, it has no console password, so turn on [two-factor sign-in](/docs/people/two-factor) first. API tokens and the command line can't export or erase: the server refuses them and says to use the console. Each export and each erasure writes an entry to the audit log.

### What the export holds

The export is one ZIP file with a JSON file per part and a README.txt that says what each file is:

| File | What it holds |
| --- | --- |
| `account.json` | The account: username, name, email address, role, language, time zone, formats and clock, end date, sign-in rules, preferences and dashboards. |
| `memberships.json` | Organizations, user groups, device groups, devices given one by one, console access and the devices it owns. |
| `sign-in.json` | Whether it has a password, its two-factor sign-in, passkeys with names and dates, a linked directory, single sign-on or SCIM identity, API tokens with names and dates, client sign-ins, known browsers and recent sign-in attempts. |
| `audit-log.json` | Audit log entries the person made and entries about the account. |
| `sessions.json` | Console sessions and the remote connection sessions the person ran. |
| `recordings.json` | The recordings of sessions the person ran: device, times, length, size and legal hold. Not the recordings themselves. |
| `tickets.json` | Tickets the person opened, was assigned or commented on, with their comments and attached files. |
| `chat.json` | Chat conversations the person is part of with their messages, the messages they wrote elsewhere, reactions and canned replies. |
| `device-fields.json` | Values the account entered in [device fields](/docs/console/device-fields) marked as personal data: the field, the device, the value and when it was set. |
| `other-records.json` | How many other records name the person as the one who made or changed them, such as saved reports and alert rules. |

The export never holds passwords, password or token hashes, the authenticator app's secret, recovery codes, passkey credentials or session IDs. The profile picture, if there is one, is in the ZIP as a picture file. You can also export your own data.

### What erasing does

The dialog lists what will be deleted and what stays without the name, with counts. The account goes as with **Delete…**, and then:

- Its sign-in methods go: password, two-factor sign-in, recovery codes, passkeys, API tokens, client sign-ins and the link to a directory, single sign-on or SCIM identity. So do its picture, preferences, dashboards and memberships. Its running sessions end.
- Audit log entries stay with their event, time and target, but lose the person: the account no longer shows as who acted or as who the entry is about, entries the person made lose their IP address, and the person's username, name and email address in the details become "Erased account".
- Tickets, ticket comments and chat messages keep their text. Their author shows as "Erased account" in each viewer's language. The person's own direct conversations in Team chat are deleted with their messages and files. Support conversations stay.
- Console sessions and remote connection sessions stay without the name, user ID and address.
- Values the person set in [device fields](/docs/console/device-fields) stay on the devices without naming who set them.
- Other records that name the person as the one who made or changed them, such as saved reports, alert rules and device passwords, name "Erased account" instead.
- The audit entry of the erasure names who erased and the account's ID, not its name.

The dialog asks what becomes of the recordings of sessions the person ran, and there is no default: **Delete the recordings** deletes them with their media, **Keep them without the name** keeps them and removes the operator's name and user ID. If any of those recordings is under [legal hold](/docs/console/recordings#legal-hold), the account can't be erased, whichever you choose. The dialog lists the held recordings with device, date and reason, so you can lift the holds on the Recordings page or wait until they end.

You can't erase your own account or the last account with the Super admin or Administrator role. An account from [LDAP](/docs/people/ldap), [single sign-on](/docs/people/oidc) or [SCIM](/docs/people/scim) can be erased, but the directory or identity provider makes it again at the next sign-in or sync. Remove the person there too.

## Roles

| Role | Name in role maps | For |
| --- | --- | --- |
| Super admin | `super_admin` | Everything, including adding users and changing server settings. |
| Administrator | `admin` | The older name of Super admin, with the same permissions. |
| Server admin | `server_admin` | Server settings, the blocklist and enrollment tokens; lists and deletes API keys. Sees users and devices, cannot connect to devices or change users. Reads the settings for LDAP, single sign-on, the mail server and the environment but cannot save them. Cannot see the whole server API key, go back to an earlier version, or download, restore or schedule full backups. |
| Global admin | `global_admin` | Users, organizations and devices, including bans, billing and the terminal and files of NeoDesk agents. No server settings. |
| Remote operator | `operator` | Connecting to devices, editing device details, creating guest links, chat and work reports. Sees the support pages only: no users, billing, logs or monitoring. No terminal or files on NeoDesk agents. |
| Viewer | `viewer` | Seeing devices, activity logs and metrics, and chat. Cannot connect or change anything. |
| Guest link issuer | `guest_issuer` | Seeing devices and creating guest links to them. Cannot connect to devices or change anything. |
| Pro license (client API only) | `pro` | Activating RustDesk Pro features in the RustDesk client. Cannot sign in to the console. |

The name in role maps is how the group to role maps of [LDAP](/docs/people/ldap#roles-from-directory-groups) and [single sign-on](/docs/people/oidc#roles-from-groups) store a role, and what the API takes. In the console you pick the role by its name.

A Super admin can add [custom roles](/docs/people/permissions#custom-roles) with their own set of permissions, such as a Helpdesk role. They show in every role list after the built-in roles, by the name you gave them: on this page, for API keys, in the role maps and default roles of LDAP, single sign-on, SAML and SCIM, and in the passkey settings. Each one also has a name in role maps that starts with `custom_`, such as `custom_helpdesk`, which the Permissions page shows. It stays the same when the role is renamed.

### What each role can do

These are the default permissions. Super admin and Administrator have all of them. Guest link issuer has only **View devices** and **Create guest access links**. Pro license has none and can never get a device, RDP and VNC target or organization device permission. A super admin can change the defaults on the [Permissions](/docs/people/permissions) page. With the defaults, a Remote operator sees only the **Support** area of the menu, and a Viewer sees **Support** and, read-only, **Manage**, **Monitoring** and **Reports and log**.

| Permission | Server admin | Global admin | Remote operator | Viewer |
| --- | --- | --- | --- | --- |
| View devices | Yes | Yes | Yes | Yes |
| Connect to devices | No | Yes | Yes | No |
| Create guest access links | No | Yes | Yes | No |
| Edit devices | No | Yes | Yes | No |
| Delete devices | No | Yes | No | No |
| Ban and unban devices | No | Yes | No | No |
| Change device ID | No | Yes | No | No |
| Change device connection mode | No | Yes | Yes | No |
| Edit device fields | No | Yes | Yes | No |
| See restricted device fields | No | Yes | No | No |
| See security data of devices | Yes | Yes | No | No |
| End sessions, lock and message devices | No | Yes | No | No |
| Isolate devices from the network | No | Yes | No | No |
| Use saved sign-in | No | No | No | No |
| Manage saved sign-in | No | No | No | No |
| Set device passwords | No | No | No | No |
| Use device passwords | No | No | No | No |
| Show device passwords | No | No | No | No |
| View RDP and VNC targets | Yes | Yes | Yes | Yes |
| Connect to RDP and VNC targets | No | Yes | Yes | No |
| Add and edit RDP and VNC targets | No | Yes | No | No |
| Delete RDP and VNC targets | No | Yes | No | No |
| Test RDP and VNC targets | No | Yes | Yes | No |
| View users | Yes | Yes | No | No |
| Create users, Edit users, Delete users | No | Yes | No | No |
| Manage sign-in security of users | No | Yes | No | No |
| View the console as another user | No | No | No | No |
| Export and erase personal data | No | No | No | No |
| Create organizations, Edit organizations, Delete organizations | No | Yes | No | No |
| Manage organization users | No | Yes | No | No |
| Manage organization devices | No | Yes | No | No |
| Manage joining | Yes | Yes | No | No |
| Approve join requests | No | Yes | No | No |
| Answer support chat, Use team chat | No | Yes | Yes | Yes |
| Assign conversations | No | Yes | Yes | No |
| Manage canned replies, Manage teams | No | Yes | No | No |
| View the audit log, View metrics | Yes | Yes | No | Yes |
| Check the audit log's hash chain | Yes | Yes | No | No |
| Edit blocklist | Yes | No | No | No |
| Change server settings | Yes | No | No | No |
| Manage server API keys | Yes | No | No | No |
| Run capacity tests | Yes | No | No | No |
| Manage Wazuh connections | No | No | No | No |
| Change appearance and branding | No | Yes | No | No |
| View billing | No | Yes | No | No |
| Write work reports | No | Yes | Yes | No |
| Manage billing packages and contracts, Export billing data | No | Yes | No | No |
| Watch recordings, Download recordings, Delete recordings, Set recording rules | No | Yes | No | No |
| Put recordings on legal hold | No | No | No | No |
| View CDAP devices | No | Yes | No | No |
| Send commands to CDAP devices | No | Yes | No | No |
| Terminal on CDAP devices, Files on CDAP devices | No | Yes | No | No |
| Power actions on MeshCentral agents | No | Yes | Yes | No |
| Terminal on MeshCentral agents, Files on MeshCentral agents | No | Yes | No | No |
| Terminal on NeoDesk agents, Files on NeoDesk agents | No | Yes | No | No |
| Open a shell on devices ([servers without a desktop](/docs/console/servers-without-a-desktop)) | No | Yes | No | No |

**Change server settings** is a right for the whole server: whoever has it sees and changes all notification channels and other integrations, also those of organizations the account isn't in.

**Write work reports** lets an account file the work report of a session it opened itself. Filing one for another account's session also needs **Edit users**. Testing an RDP or VNC target needs both **Test RDP and VNC targets** and **Add and edit RDP and VNC targets**, so a Remote operator cannot test targets unless given both.

On a device with the NeoDesk agent, the tools in the device panel need these permissions:

- The terminal: **Terminal on NeoDesk agents**.
- The files: **Files on NeoDesk agents**.
- The screen, keyboard, mouse and clipboard, starting and stopping services, and ending processes: **Connect to devices**.
- The lists of services, processes, events and activity: **View devices**.
- Asking the agent for fresh data: **Edit devices**, which opens none of the other tools.

The person's [client features](/docs/people/permissions#client-features) apply to these tools as well.

### Who can give which role

- Super admin and Administrator may give every role and change every account.
- Global admin may give Viewer, Guest link issuer, Remote operator, Pro license and the custom roles, and change accounts that have one of those roles.
- Every other role gives no roles, custom roles included. Changing a role's permissions does not change this.
- Nobody gives more than they have. A role can be given only when every permission it has, with the changes on the [Permissions](/docs/people/permissions) page, is one the giver's role has too. When a super admin gives Remote operator a permission that Global admin lacks, a Global admin can no longer give Remote operator or change Remote operator accounts. The same goes for a custom role with a permission Global admin lacks, such as **Change server settings**. The rule holds in the console, on the API port and for the role of a new API key.
- Everyone with a password account may change their own password under [Your account](/docs/people/your-account). A super admin cannot take the super admin role away from their own account.
- An account with **Edit users** may change its own password and email on the People page. Only an account that may give its own role, in practice Super admin and Administrator, can change its own **Direct devices**, **Folder access** and **User groups**. Anyone else gets "You cannot change your own device access".

## Which devices a user sees

Super admin, Administrator, Server admin and Global admin always see every device. For everyone else, three things in the **Device access** part of the user sheet decide:

- **User groups**: groups the person belongs to. A device group's access settings can allow a user group (see [Devices](/docs/console/devices)).
- **Folder access**: folders whose devices the person sees. A folder chosen for anyone is hidden from other operators and viewers who are not given it.
- **Direct devices**: devices the person sees whatever their folders and groups, one device ID per row; **Add a device** adds a row.

The **Device visibility default** under **Settings**, **Device defaults**, **Joining rules** sets what happens around that. With **Open**, people see every device except those in a folder or device group whose access list leaves them out. With **Restricted**, they see only the devices they were given, and someone given nothing sees an empty device list. Under Open, giving a person a folder hides that folder from others but does not narrow the person's own view, so use Restricted to limit people to certain devices. The **Devices** column on the People page shows the result for each account.

To make a user group, click **Create group** in the **User groups** section of the People page, then add people to it when you edit them. Deleting a group takes away the device access its members had through it. It needs a role that may change every member of the group, and the [console access](/docs/people/permissions#console-access) limits the group put on its members stay with them as their own settings.

## Example: an operator for some devices

Someone who should connect to a few devices and see nothing else gets the Remote operator role and a folder:

1. Under **Devices**, put the devices in a folder (see [Folders](/docs/console/devices#folders)).
2. On the People page, add the person with the role **Remote operator**. Under **Device access**, choose the folder in **Folder access**. For a team, make a user group instead, choose it in the folder's **Allowed user groups**, and put the people in the group.
3. Under **Settings**, **Device defaults**, **Joining rules**, set **Device visibility default** to **Restricted**. Under **Open** the person would also see every device that is in no folder or group with an access list.

The person can then connect from [NeoDesk Viewer](/docs/console/remote-in-browser), which runs in the browser, or from the RustDesk app and change their own password under **Your account**. Device access decides only which devices they see: when they connect, the device still asks for its RustDesk password or for approval on its screen. To hide parts of the console from them as well, use [console access](/docs/people/permissions#console-access).

For someone who needs a device for a short time and no account, a [guest access link](/docs/console/device-details#guest-access-links) is enough.

## Password rules

A new password needs 8 to 128 characters, and nothing else about it is checked. The same rule applies on the People page, when people change their own password under **Your account**, **Password**, to the accounts of an [organization](/docs/people/organizations), and to the reset command below. The strength line under the password field is only a hint. Saving your own new password ends your other console sessions.

If nobody can sign in as an administrator any more, run the server's reset command on the server, as the user and with the environment the service runs with, so it opens the same database. It reads the new password from standard input and makes an Administrator account of that name if none exists:

```bash
read -rs NEW_PASSWORD
printf '%s\n' "$NEW_PASSWORD" | neodesk-server reset-password admin
```

The commands for Docker, and the **Reset admin password** entry of the installers' menus, are in [Troubleshooting](/docs/operations/troubleshooting#forgot-the-admin-password). The reset leaves two-factor sign-in as it is unless you add `--reset-two-factor`, which also turns it off for the account. To turn it off for someone in the console, see [Two-factor sign-in](/docs/people/two-factor#when-someone-has-lost-the-phone). When the only administrator is locked out by two-factor sign-in, see [If the only admin is locked out](/docs/people/two-factor#if-the-only-admin-is-locked-out).

## Sessions and failed sign-ins

An account can be signed in on up to 10 browsers and devices at once, and a sign-in beyond that signs out the one used longest ago. **One session per account** under **Settings**, **Sign-in** allows one instead. Everyone sees and signs out their own browsers under **Signed-in devices**; see [Your account](/docs/people/your-account#how-many-sessions-an-account-may-have). A session also ends after 30 minutes without activity, and 24 hours after sign-in at most. These environment variables change that (see [Configuration](/docs/operations/configuration)):

| Variable | Default | Meaning |
| --- | --- | --- |
| `SESSION_MAX_PER_USER` | not set | Console sessions per account, 1 to 1000, or `0` for any number. When set, it decides instead of **One session per account**. |
| `SESSION_IDLE_TIMEOUT` | `1800000` | Milliseconds without activity before the session ends, 1 minute to 24 hours. The server stores activity at most once a minute (every quarter of the timeout below 4 minutes), so a session can end up to that much earlier, never later. |
| `SESSION_MAX_AGE` | `86400000` | Milliseconds after sign-in when the session ends, 5 minutes to 7 days. |
| `API_MAX_FAILED_ATTEMPTS` | `10` | Failed sign-ins of one account from one address that lock it there. |
| `API_LOCKOUT_MINUTES` | `15` | How long that lock lasts after the last failed attempt. |
| `API_IP_RATE_LIMIT` | `30` | Failed sign-ins from one address that block the address. |
| `API_ATTEMPT_WINDOW` | `15` | Minutes in which the failed sign-ins are counted. |

How long the RustDesk client stays signed in is set separately under **Settings**, **Sign-in**, **RustDesk client sessions**: 7 days by default, renewed while the client is in use (**Extend session on activity**), for 30 days at most (**Maximum session lifetime**). This holds whether the app talks to the API port or uses the console's address as its API server.
