---
title: First sign-in
description: Sign in as admin, secure the account, set the address clients use, and find your way around the console.
order: 5
related: /docs/console/add-a-computer, /docs/getting-started/connect-a-client, /docs/people/two-factor
howto: open-the-console, sign-in, change-the-admin-password, turn-on-two-factor-sign-in, set-the-address-clients-use
icon: login
---

After the install, sign in to the web console as `admin`. This page covers the
first things to do there: change the password, turn on two-factor sign-in and
check the address that RustDesk clients get.

## Open the console

The address depends on how you installed NeoDesk:

| Install | Console address |
|---------|-----------------|
| Docker | `http://<server-address>:3375` |
| Linux script | `https://<server-address>:5443`. `http://<server-address>:3375` redirects there. |
| Windows script | `https://<server-address>:5443`, on the **Web console** line the script printed. `http://<server-address>:3375` redirects there. |

Linux and Windows installs made with 3.6.0-rc.4 or older keep port 5000 instead
of 3375.

On Linux and Windows, the plain port keeps the server's own addresses: from
inside your network, `http://<lan-address>:3375` leads to
`https://<lan-address>:5443`, and on the server itself `http://localhost:3375`
leads to `https://localhost:5443`. The self-signed certificate covers both. Any
other name goes to port 5443 at the address the installer saved, usually the
server's public IP address.

The Linux and Windows scripts use a self-signed certificate for HTTPS, so the
browser warns about it the first time. That is expected for a new install. A
reverse proxy with a real certificate removes the warning, see
[Reverse proxy and TLS](/docs/operations/reverse-proxy-tls).

## Sign in

![The sign-in page with Username and Password](shot:login)

Type `admin` under **Username**, the password from the install under
**Password**, and choose **Sign in**. The password is where the install put it:

- Docker: [the credentials command](/docs/getting-started/docker#get-the-admin-password)
- Linux: [the box the script printed](/docs/getting-started/linux#admin-credentials)
- Windows: [the summary the script printed](/docs/getting-started/windows#admin-credentials)

The install shows the password only once. If you lost it, set a new one as
[Forgot the admin password](/docs/operations/troubleshooting#forgot-the-admin-password)
describes.

The console opens on **Home**. By default a session ends after 30 minutes
without activity, and 24 hours after you signed in at the latest. The console
warns you a minute before it signs you out for inactivity. An account can be
signed in on up to 10 browsers at once; **Signed-in devices** in the account
menu lists them. [Your account](/docs/people/your-account) explains the list
and the setting **One session per account**, and
[Configuration](/docs/operations/configuration) explains how to change the
limits.

On a new install **Home** starts with **Set up this server**, a checklist
of the first steps that ticks itself as you go. This page covers its first
three steps in detail; [The setup guide](/docs/getting-started/first-sign-in/setup-guide)
explains all eight.

## Change the admin password

1. Open the account menu, your initials at the bottom of the rail, and choose
   **Your account**.
2. Under **Password**, fill in **Current password**, **New password** and
   **New password again**. The new password needs at least 8 characters.
3. Choose **Change password**.

Use the new password the next time you sign in. On Docker, the credentials
command no longer prints the first password after this: the server deletes it,
and the command says so and how to set a new password.

## Turn on two-factor sign-in

With two-factor sign-in, the console asks for a 6-digit code after the password.
The code comes from an authenticator app on your phone, such as Google
Authenticator, Microsoft Authenticator or Authy.

1. On the same page, under **Two-factor sign-in**, choose
   **Set up two-factor sign-in**.
2. Scan the QR code with the app. If you can't scan it, type the **Manual key**
   into the app instead.
3. Enter the 6-digit code the app shows and choose **Verify and turn on**.
4. The console shows recovery codes once. Store them somewhere safe, then choose
   **I have saved the codes**. Each recovery code works once and lets you sign
   in without the app.

From now on the sign-in page asks for the code after the password. It also
offers **Use a recovery code instead**. More in
[Two-factor sign-in](/docs/people/two-factor).

## Set the address clients use

The values a RustDesk client needs are on **Home**, under **Client setup**.
Without a saved address, the console works out the server's address by itself,
taking the first of these that has a value:

1. `PANEL_PUBLIC_HOST` in the server's environment.
2. The first address in `RELAY_SERVERS`. The Docker installer writes the
   address it found there, so on Docker the console shows the address the
   installer printed. In Docker without this value, the console takes the
   public address the server found.
3. The host of the console's own API address.
4. The address you opened the console with.

A host only this machine reaches, such as `localhost`, `127.0.0.1` or a name
without a dot, is skipped. The result is wrong when clients reach the server
under another name, for example when a reverse proxy, a CDN or a router stands
in between.

To set the address for every client:

1. Open **Settings**, **Server**, **General**.
2. Under **Public client endpoints**, fill in **Public ID server**: the host name
   or IP address of the server as clients on the internet reach it.
3. Leave **Public relay server** empty to use the same address for the relay.
   Leave **Public API URL** empty to build it from the ID server's address, or
   enter the full address with `http://` or `https://`.
4. Choose **Save changes**, then **Save addresses**.

Under **Public client endpoints**, read each address in its field or below it if the field is empty. **How a connection works** shows the diagram. The new addresses
apply right away to the client setup values, QR codes and install commands.
Devices that are already set up keep their old address until you set them up
again. While **Public ID server** has a value, the **Client server address**
field on **Home** is locked. **Public relay server** or **Public API URL**
alone don't lock it: the field still changes the ID server and the relay for
that tab, and the fixed values stay as you set them.

## Find your way around

### The menu {#the-sidebar}

The menu has two columns. The slim rail on the left holds the three areas,
**Support**, **Manage** and **Settings**, with the NeoDesk logo above them and
**Help** and the account menu at the bottom. Beside the rail, the area's
entries are one list. Pick an entry and its name becomes the page title, with
one row of tabs under it for its pages. **Settings** shows its seven sections in
place of the entry list. This is what a super admin sees; other accounts see the
pages their role allows, see [Users and roles](/docs/people/users-and-roles).
An account with pages in one area only, like a technician, gets no area buttons.

| Area | Entry | Tabs |
|------|-------|------|
| Support | Home | |
| Support | Devices | All devices, Waiting to join, Address books, Sites |
| Support | Requests | Help requests, Tickets, Feedback |
| Support | Chat | |
| Support | Sessions | Open now, Recordings, Network tools |
| Manage | Add devices | Quick setup, Tokens & codes, Companion, Servers, Manual setup |
| Manage | People | People, Organizations, Roles |
| Manage | Policies & security | Policies, USB and drives, Data protection, Device verification |
| Manage | Automation | Alerts and automation, Scheduled tasks |
| Manage | Monitoring | Inventory, Network, Security checks, App usage |
| Manage | Reports and log | Reports, Audit log, Server events |
| Manage | Billing | Packages, Sessions, Reports |
| Settings | Server | General, Time, Status, Relay servers |
| Settings | Sign-in | Sign-in, Directory, Single sign-on |
| Settings | Appearance | Branding, Appearance, Translations |
| Settings | Device defaults | Joining rules, Quick support form, Recording, Device fields |
| Settings | Integrations & mail | Email, Notification channels, Wazuh, MeshCentral, Log forwarding |
| Settings | Backups & updates | Backups, Updates, Configuration files, Capacity test |
| Settings | IoT | IoT devices, Flow builder |

The number next to **Chat** is how many messages you haven't read. The number
next to **Devices** and its tab **Waiting to join** is how many devices wait for
approval.

**Add devices** gathers every way a computer gets onto the server, one tab each.
Each tab shows only for accounts that may use it. See
[Add a computer](/docs/console/add-a-computer).

**Settings** holds only the settings of the server and the console. Your own
password, two-factor sign-in, signed-in devices and API tokens are on
[Your account](/docs/people/your-account).

Narrower than 1100 pixels, the menu button at the start of the top bar opens
the entry list as a panel, with the areas at its top. On a phone the areas are
the bar at the bottom of the screen, and the entry's name in the top bar opens
the area's entries as a sheet, together with **Your account** and **Help**.

### The top bar {#the-top-bar}

From left to right:

- **The search field**, see [Search](#search) below.
- **Notifications** lists new help requests and devices that ask to join.
- **Quick support** makes a link for one support session, see
  [Quick support](/docs/console/quick-support). It shows for accounts that may
  connect to devices.

At the bottom of the rail:

- **Help**, the book icon, opens a panel with **Show the setup guide** (for
  accounts that may see the guide), **Keyboard shortcuts**, **Platform
  support**, and the links **Documentation**, **Community on Discord** and
  **GitHub repository**.
- **The account menu**, your initials. It has **My status** for the
  chat, **Your account**, **Signed-in devices**, **API tokens** (for accounts
  that may make them), **Theme** with **Console default**, **Light** and
  **Dark** for this browser, **Language**, **Accessibility** and **Sign out**.

Narrower than 1100 pixels, the account menu moves to the end of the top bar.
**Help** moves there too; on a phone it is in the sheet of entries.

There is no button to load a page again. Pages that change while you look at
them load again by themselves: the audit log, network monitoring, people,
organizations, device tokens and the billing sessions every 30 seconds while
they are on screen.

A right-click on the NeoDesk logo at the top of the rail opens the
[brand guide](https://neode.sk/brand) in a new tab. A logo of your own keeps the
browser's menu.

### Search

Press Ctrl+K (⌘K on a Mac) or `/`, or click the search field in the top bar,
and type. The search finds:

- **Pages**: any page in the menu, also by other words and former names, with
  its area and entry as its place. "join requests" finds **Waiting to join**.
- **Actions**: **Quick support**, **Add a computer**, **New device token**,
  **Add user**, **New API token**, **Chat settings for this server**,
  **Accessibility options**, **Switch to the dark theme** (or the light one)
  and **Sign out**. Each shows only for accounts that see its button in the
  console.
- **Settings**: every setting on the pages under Settings and on Your account,
  with where it lives. Picking one opens its tab, scrolls to the
  setting and outlines it for a moment. Accounts see only the settings they
  may open.
- **Devices** and **People**, by name, ID or user name.

Every word you type has to match; case and accents don't matter. English and
German words find the same setting, whatever language the console is in. A
group with more hits than it shows says so, for example "8 of 23". Use the
arrow keys to move, Enter to open and Esc to close. With the field empty, the
search shows your recent searches in this browser, with
**Clear recent searches**.

### Where things moved

The console's pages were sorted into the menu above. The old addresses
lead to the new pages, so bookmarks and links in mails keep working.

| Before | Now |
|--------|-----|
| Settings, Backup | Settings, Backups & updates, Backups |
| Settings, Updates | Settings, Backups & updates, Updates; the backups made before updates are on its Backups tab |
| Settings, Advanced | Settings, Backups & updates, Configuration files |
| Settings, Server status | Settings, Server, Status |
| Settings, Relay servers | Settings, Server, Relay servers |
| Settings, Sign-in: your password and two-factor sign-in | Your account |
| Settings, Sign-in: LDAP and OIDC | Settings, Sign-in, Directory and Single sign-on |
| Settings, General: device visibility and availability history | Settings, Device defaults, Joining rules |
| Settings, General: MeshCentral compatibility | Settings, Integrations & mail, MeshCentral |
| Settings, Appearance: name, logo, sign-in page, download page and remote viewer | Settings, Appearance, Branding |
| Client app branding | Settings, Appearance, Branding, Client app |
| Client setup, Device tokens, Pairing codes, Support agents, NeoDesk Agents | Manage, Add devices |
| Enrollment requests | Devices, Waiting to join |
| Security and audit: Audit log and Server events | Manage, Reports and log |
| Security and audit: Security checks and Hardening | Manage, Monitoring, Security checks |
| Security and audit: Your sessions | Your account, Signed-in devices |
| API tokens | Your account, API tokens |
| Commercialization and Billable sessions | Manage, Billing |
| Policies, Alerts and automation, USB and drive access, Data loss prevention, Device identity | Manage, Policies & security; the alerts are under Manage, Automation |
| Platform support | Help, at the bottom of the rail |
| Theme, language and accessibility buttons in the top bar | The account menu, at the bottom of the rail |
| Remote desktop in browser, in a tab of its own | Sessions, Open now, inside the console |

## Next steps

- [Add a computer](/docs/console/add-a-computer) with NeoDesk Companion, or
  [connect a RustDesk client](/docs/getting-started/connect-a-client)
- [The home page](/docs/console/overview) and [the device list](/docs/console/devices)
- [Waiting to join](/docs/console/enrollment), if new devices should wait for approval
- [Users and roles](/docs/people/users-and-roles), to give other people their own accounts
