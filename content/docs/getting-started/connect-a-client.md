---
title: Connect a RustDesk client
description: Point a RustDesk client at your server with the four values from the console's home page.
order: 6
seoTitle: Connect a RustDesk client to your NeoDesk server
related: /docs/console/add-a-computer, /docs/console/unattended-access, /docs/operations/troubleshooting
howto: install-the-rustdesk-client, get-the-four-values, enter-the-values-in-the-client
icon: link
---

A RustDesk client connects to your server once it knows four values: the ID
server, the relay server, the API server and the server's key. The console shows
all four on the console's home page. This page explains where they go in the client
and what happens after the client connects.

NeoDesk Companion needs none of this typed in: an invite link from
**Add a computer** installs it and joins the computer, see
[Add a computer](/docs/console/add-a-computer). To install it or
NeoDesk Desktop without an invite, take the file for your system from the [download page](/download/).
On Windows, NeoDesk Desktop 1.6.0 and NeoDesk Companion 0.0.18 and newer
need Windows 10 or 11, or Windows Server 2016 or newer. For Windows 7 and 8,
[NeoDesk Client 1.5.0](https://github.com/neo-stk/neodesk-client/releases/tag/desktop-v1.5.0) is the last version of
Desktop, and NeoDesk Companion 0.0.17 the last of the Companion.

NeoDesk Desktop has no ID server built in. Until an invite, a pairing code
or its settings give it your server, it connects to no server, and it never
falls back to a public one. A stock RustDesk client with no ID server set uses
RustDesk's public server instead.

## Install the RustDesk client

NeoDesk works with the standard RustDesk client. Get it from RustDesk's
release page on GitHub; **Home** links to it under **Download RustDesk**.
There are versions for computers and for phones.

## Get the four values

In the console, open **Support**, **Home**. The side column,
**Client setup**, holds the values:

| Value | What it is |
|-------|------------|
| ID server | The host name or IP address clients register with |
| Relay server | The relay's address with its port, usually 21117 |
| API server | The full address of the API, with `http://` or `https://` and the port, 21121 |
| Key | The server's public key. **Show** reveals it. |

![The home page with the Client setup column marked](shot:client-setup)

Above the values, **Client server address** shows the address they are built
for. Check that it is an address your devices can reach. If it says `localhost`,
the console warns you, because no other computer or phone can reach that.

To see the values for another address, type it into **Client server address**
and choose **Show values**. This changes only what you see in this browser tab.
To set the address for every client, use **Public client endpoints** in the
settings, see [Set the address clients use](/docs/getting-started/first-sign-in#set-the-address-clients-use).

**Manage**, **Add devices**, tab **Manual setup** shows the same values
on a page of their own; **Server key and QR code** on **Home** opens it. It
adds the **Config string**, which holds all four in one line (the same string
that **Copy deploy string** copies on **Home**), the QR code for
phones under **Set up a phone**, and the key as the file `id_ed25519.pub` under
**Downloads**.

## Enter the values in the client

In the RustDesk client, open **Settings**, then **Network**. If it shows
**Unlock network settings**, choose that first. Then open **ID/Relay server**.
Copy each value with its **Copy** button and paste it into the field of the
same name: ID server, relay server, API server and key.

In a stock RustDesk client, **API server** can stay empty. The client then
uses the ID server's host and port minus two (21114 by default).
NeoDesk Desktop and Companion use 21121 even if you move the ID port.
An install made before its installer opened 21114 opens it when you run the
installer again, or you add the rule yourself, see
[Ports](/docs/operations/ports). Filling in **API server**, here
`http://desk.example.com:21121`, works as well. When the calls don't arrive,
the device still connects, but the console never gets its name, operating
system or version, and signing in to the client and its address book don't
work. A
NeoDesk Desktop set up by hand with **API server** left empty uses port 21121
on the ID server's host, `http://desk.example.com:21121` here. Fill the field
in there too when the API is at another address, such as a reverse proxy's.

**Copy all** copies the four values at once, one per line, to send to someone
who sets up the client:

```text
ID server: desk.example.com
Relay server: desk.example.com:21117
API server: http://desk.example.com:21121
Key: <the server's public key>
```

### Phones and tablets

**Show QR** shows the configuration as a QR code. Scan it with the RustDesk app
to fill in the server settings.

On phones and tablets with RustDesk 1.4.9 or later, the app first has to allow
server settings from links, with its setting `allow-deep-link-server-settings`.
If it doesn't, open **More** next to **Show QR**, choose **Copy deploy string**,
and import that string in the app under Network, Import server config.

### Many computers

For many computers, an invite from **Add a computer** can work several times.
For the stock RustDesk client, a script or a tool such as Intune can hand it the
config string from **More**, then **Copy deploy string**, or on Windows run the
script from **More**, then **Windows install script (Intune)**.
[Set up many computers at once](/docs/getting-started/connect-a-client/many-computers)
explains these.

## Pair with code

**Pair with code** is for NeoDesk's own apps. The stock RustDesk client
has no field for a code, so use the four values above for it.

1. Choose **Pair with code**. **Server address** is filled in with the client
   address from **Home**: a domain name or IP address, without a port.
2. Optionally give the code a **Label**, such as the name of the laptop.
3. Choose **Create code**.

The console shows a code of six characters. It is shown only once, works once,
and is valid for 10 minutes. On the device, type the server address and the
code. The client then gets the same values as a manual setup, and the join
mode applies to the device as to any other.

**Manage**, **Add devices**, **Tokens & codes**, tab **Pairing codes** lists the codes that
are still active and lets you revoke one. The
**Pair with code** button only shows for accounts that may approve new devices.

## Join from the command line

An installed NeoDesk Desktop or NeoDesk Headless also joins with a command. Take
the link from **Add a computer**, with your console's address for
`<server-address>` and the link's code for `<invite-code>`. On Linux:

```bash
sudo neodesk --join "https://<server-address>/join/<invite-code>"
```

On Windows, in an elevated PowerShell with the same `<server-address>` and
`<invite-code>`:

```powershell
& "$env:ProgramFiles\NeoDesk Desktop\neodesk.exe" --join "https://<server-address>/join/<invite-code>"
```

On an installed computer that already has a server, joining another server from
the command line needs administrator rights. On Linux an https link also lets
your server
[manage the desktop](/docs/console/fleet-tasks#manage-a-linux-desktop), once
somebody approved it in the console.

Without HTTPS nothing proves which server answers. When the link starts with
`http://`, the command therefore shows the server and its key and asks an
administrator before the server may manage the computer: in a terminal it waits
up to two minutes for `y`, and without a terminal it prints the `--allow-server`
command instead. Compare the key with the one under **Manage**, **Add devices**,
**Manual setup**.

In a script nobody can answer, so name the key in the command. Put it in for
`<key>`, and the address and the code for `<server-address>` and `<invite-code>`
as above:

```bash
sudo neodesk --join "http://<server-address>/join/<invite-code>" --key <key>
```

`--key` works only with a join link, not a bare code. With the right key nothing
is asked. With another key or API address, nothing changes on the computer and a
one-time invite is used up. When the API is on another host than the link, add
`--api` with the plain API address (no path), together with `--key`. From
NeoDesk Server 4.3.6 on, the commands in the console carry the key already.
Computers that already allow their server keep it that way, and nothing changes
for servers with HTTPS.

## Install from the package repository

NeoDesk Desktop for Linux also comes from a signed package repository at
pkg.neode.sk, for amd64 (x86_64) and arm64 (aarch64). Your system then updates
NeoDesk with its normal updates. For servers without a desktop, apt and dnf also
find `neodesk-headless` there, see
[Servers without a desktop](/docs/console/servers-without-a-desktop#install-it).
The same packages are on the
[download page](/download/) as files. The repository key has the fingerprint
`D9D7 D06A FB85 0424 31C6 08AB 79E8 A31B 2625 AA7B` and is valid until
22 November 2029.

After the install, join the computer to your server with the code of an
invite: in NeoDesk, **Settings**, **Server**, **Join a server**, or
[from the command line](#join-from-the-command-line).

### Debian and Ubuntu

1. Install curl:

   ```bash
   sudo apt install curl
   ```

2. Make the folder for the key, then download the key into it:

   ```bash
   sudo install -d -m 0755 /etc/apt/keyrings
   ```

   ```bash
   sudo curl -fsSLo /etc/apt/keyrings/neodesk.gpg https://pkg.neode.sk/neodesk.gpg
   ```

3. Add the repository:

   ```bash
   echo "deb [signed-by=/etc/apt/keyrings/neodesk.gpg] https://pkg.neode.sk/deb stable main" | sudo tee /etc/apt/sources.list.d/neodesk.list
   ```

4. Read the package lists, then install NeoDesk:

   ```bash
   sudo apt update
   ```

   ```bash
   sudo apt install neodesk
   ```

The key only applies to this repository (`signed-by`), not to your other
package sources.

### Fedora, RHEL, Rocky Linux and AlmaLinux

Add the repository:

```bash
sudo curl -fsSLo /etc/yum.repos.d/neodesk.repo https://pkg.neode.sk/rpm/neodesk.repo
```

Then install NeoDesk:

```bash
sudo dnf install neodesk
```

dnf asks once whether to import the NeoDesk key. Compare the fingerprint above
before you answer yes.

### openSUSE and SLES

Add the repository, read it, then install NeoDesk:

```bash
sudo zypper addrepo https://pkg.neode.sk/suse/neodesk.repo
```

```bash
sudo zypper refresh
```

```bash
sudo zypper install neodesk
```

zypper asks whether to trust the NeoDesk key. Compare the fingerprint above,
then choose to trust it always.

### Release candidates

The `testing` suite has release candidates as well as releases. You get
whichever is newer.

On Debian and Ubuntu, write `testing` instead of `stable` in the `echo` line
above.

On Fedora and the like, install from it once:

```bash
sudo dnf --enablerepo=neodesk-testing install neodesk
```

To keep it on, set `enabled=1` under `[neodesk-testing]` in
`/etc/yum.repos.d/neodesk.repo`.

On openSUSE, turn it on:

```bash
sudo zypper modifyrepo --enable neodesk-testing
```

### Remove

On Debian and Ubuntu, remove NeoDesk, then the repository and its key:

```bash
sudo apt remove neodesk
```

```bash
sudo rm /etc/apt/sources.list.d/neodesk.list /etc/apt/keyrings/neodesk.gpg
```

On Fedora and the like:

```bash
sudo dnf remove neodesk
```

```bash
sudo rm /etc/yum.repos.d/neodesk.repo
```

On openSUSE:

```bash
sudo zypper remove neodesk
```

```bash
sudo zypper removerepo neodesk neodesk-testing
```

If you install NeoDesk again later, the computer is still joined, but an
administrator has to allow the server again:

```bash
sudo neodesk --allow-server
```

A [managed Linux desktop](/docs/console/fleet-tasks#manage-a-linux-desktop) joins
again with its https link instead. An update needs neither.

## Update the apps

Installed NeoDesk Desktop on Windows and macOS updates itself. It installs a
new version only right after the computer starts or someone signs in, and
waits while a session is open. It never replaces itself later while it runs.
With **Install updates automatically** turned off in Settings, Desktop shows
new versions on its start page and you install them by clicking **Update**.
A server can turn the setting on or off for its devices with the policy
**Install updates automatically**.

An installed NeoDesk Companion on Windows and macOS updates itself the same
way, but from your server instead of GitHub: your server imports each new
Companion release, and the Companions take it from there. On macOS this
needs the Companion's background service. See
[Updates](/docs/console/companion#updates) on the Companion page.

apt and dnf update NeoDesk Headless from the package repository. On Windows, and
on Linux without a package, it can update itself once you turn that on, see
[Update it](/docs/console/servers-without-a-desktop#update-it).

NeoDesk Desktop and NeoDesk Companion install over an installed copy, also
over one from before they had these names, NeoDesk Client and NeoDesk Support
Agent. The computer keeps its ID, its server and its settings.

- **Windows:** run the new exe or MSI over the installed app. It replaces the
  old folder, service and Start menu entries. Desktop lives in
  `C:\Program Files\NeoDesk Desktop\` and runs as the service NeoDesk
  Desktop, the Companion in `C:\Program Files\NeoDesk Companion\` as the
  service NeoDesk Companion. Computers on Windows 7 or 8 stay on NeoDesk
  Client 1.5.0: newer versions don't run there, and their MSI stops with
  "needs Windows 10 or newer".
- **Linux:** Desktop's package is still called `neodesk`, so the package
  manager updates it like any other package, from the package repository or
  from a downloaded file.
- **macOS:** the apps are `NeoDesk Desktop.app` and `NeoDesk Companion.app`.
  NeoDesk Client 1.5.0 can't update itself, so do that first update by hand: download the new
  disk image, drag NeoDesk Desktop into Applications and open it. It offers
  to install its service again and removes the old `NeoDesk Client.app`.

::: note
From NeoDesk Desktop 1.6.0-rc.3 and NeoDesk Companion 0.0.16 on, the macOS
builds are signed with a Developer ID and notarised, so macOS opens them
without a warning. On the first update from an older build, allow only the
[macOS permissions](/docs/getting-started/connect-a-client/macos-permissions)
the app asks for. Companion needs screen recording and accessibility.
Outgoing-only Desktop needs only input monitoring. Desktop that both takes
and starts connections needs all three. Later updates keep these permissions.
NeoDesk Client 1.5.0 is not notarised: on its first start macOS says it
can't check the app, and you open **System Settings**, **Privacy & Security**
and click **Open Anyway**.
:::

## Links that open the app

A link can start a client app on the computer it is clicked on:

- `neodesk://` links open NeoDesk Desktop. It takes this scheme on Windows,
  macOS and Linux. On a computer that also has NeoDesk Companion, Desktop
  hands the Companion's links on to it (support invites, joins, **Get help**
  and **My tickets**), and on a Mac the Companion hands Desktop's links on in
  the same way. With only the Companion installed, it opens them itself.
- `rustdesk://` links belong to stock RustDesk. On Windows NeoDesk Desktop
  takes them only on a computer without stock RustDesk, where no other program
  has them, and gives them back when it is removed. On Linux and macOS it never
  takes them.

The console opens a device in NeoDesk Desktop with a `neodesk://` link:
**Open in NeoDesk Desktop** in the device list and on the device's page,
and **NeoDesk Desktop** under **Open in NeoDesk Desktop** in
[Quick support](/docs/console/quick-support). **Open in RustDesk** and the
other RustDesk choices next to them use `rustdesk://` for stock RustDesk.
Phones have no NeoDesk app, so there the console offers the RustDesk app.

These links open the session on your side. Quick support needs NeoDesk only on
the computer you help, where the person runs NeoDesk Companion; you
connect from NeoDesk Viewer in the browser, or from NeoDesk Desktop or
RustDesk.

## After the client connects

What happens next depends on the server's join mode:

- **Open**: the device joins right away and shows up under **Devices**, then
  **All devices**.
- **Managed**: the device waits under **Devices**, **Waiting to join**.
  It can't connect until someone chooses **Approve** and gives it a name. The
  stock RustDesk client shows **Ready** while it waits. The request shows its
  name once the client has sent its system information to the API server;
  until then, compare the ID in the request with the one in the RustDesk
  window.
- **Locked**: only devices with a device token can join. Others are turned away.
  A stock RustDesk client, 1.5 or newer, joins with
  `rustdesk --deploy --token <device-token>`, see
  [Join by script with a device token](/docs/console/enrollment#join-by-script-with-a-device-token).

While a stock client waits for approval or for a token, its log says "Server
requires deployment." and asks you to run `rustdesk --deploy --token` with an
"api_token". The token it means is a device token from **Manage**, **Add devices**, **Tokens & codes**, **Device tokens**,
not an API token of the console. The same command skips the wait in
**Managed** mode.

A new install starts in **Managed**, with Docker, on Linux and on Windows. A
computer that joins with an invite from **Add a computer** skips the wait in
every mode: it joins approved.
[Waiting to join](/docs/console/enrollment) explains the modes and how to
change them, and [Devices](/docs/console/devices) covers the device list.

## Sign in from the client

People with an account on the server can sign in to the client. The client
then gets their address book from the server. Members of an organization also
get the contacts it shares, see
[The shared address book](/docs/people/organizations#the-shared-address-book).

### Sign in through the browser

The sign-in dialog of NeoDesk Desktop starts with **Sign in with NeoDesk**.
The stock RustDesk client shows the same option as **Continue with NeoDesk**
under the password form.

1. Click **Sign in with NeoDesk**. Desktop opens the web console in the
   computer's browser and shows "Waiting for you to allow the sign-in in the
   browser".
2. If the browser isn't signed in to the console, sign in there first, the
   way you always do: password, two-factor code or
   [single sign-on](/docs/people/oidc). The console then comes back to the
   request.
3. The page **Sign in to NeoDesk Desktop** shows the computer that asks: its
   name, system, NeoDesk ID, IP address and when it asked. Check that it is
   the computer in front of you, then click **Allow**.
4. The page says "The app is signed in" and Desktop is signed in as you.
   You can close the tab.

Click **Allow** only for a sign-in you just started yourself. Someone who
sends you such a link wants their own computer signed in to your account;
click **Deny** then. **Deny** ends the request, and the client shows "Sign-in
was declined in the browser".

A request lasts five minutes and can be answered once. After that the page
says "This sign-in has ended" and the client asks you to start again. When the
account is disabled, or has to set up two-factor sign-in or choose a new
password first, the page says so and the client is not signed in.

The link in the browser points at the console's address: **Console address**
under **Settings**, **Sign-in**, **Single sign-on** when it is set, otherwise
`PANEL_PUBLIC_URL` or `PUBLIC_URL` (see
[Configuration](/docs/operations/configuration)). Without any of these, the
server uses the host name the client reached it at, with the console's port.
Behind a reverse proxy, set `PANEL_PUBLIC_URL` to the public address; the
installer does that when it sets up the proxy. When the server finds no
address at all, the client shows "The web console's address is not set."

Allowed and denied requests are in the console's audit log, and the sign-in
of the client is recorded with the method `console_device_login`.

### Sign in with a password

The client's sign-in dialog also takes the account's username and password.
When the account uses two-factor sign-in, the client asks for the code too.
Accounts that use single sign-on can't sign in with a password; they use the
browser, or the provider's own button when
[single sign-on](/docs/people/oidc#single-sign-on-in-the-client) is on.

How long the client stays signed in is set under **Settings**, **Sign-in**,
**RustDesk client sessions**, see
[Sessions and failed sign-ins](/docs/people/users-and-roles#sessions-and-failed-sign-ins).

## It does not connect

Go through these in order:

- **Ports.** The client's network must reach the server on 21116 over TCP and
  UDP, 21115 and 21117 over TCP, and the port in the API server value. The install opens
  them on the server where it can, but a router or a cloud firewall in front of
  the server needs them open too. See [Ports](/docs/operations/ports).
- **Address.** The ID and relay server must be an address the device can reach
  from where it is. A LAN address only works inside that network. With Docker,
  check the line with `Relay IP:` or `Detected public IP` in the container's log, see
  [The relay address](/docs/getting-started/docker#the-relay-address).
- **Key.** Paste the key again with **Copy**. If the server's key pair was
  deleted, the server made a new one and every client needs the new key.
- **API server.** Starting with `http://` or `https://` and ending with the
  port that **Home** shows, 21121. The console's own port, 3375 (5000 on
  older installs), is the wrong one. With an empty field, check TCP 21121 for NeoDesk and the ID port minus two for RustDesk (normally 21114). Check the server and each firewall in front of it.
- **`https://` with a port.** NeoDesk Desktop and the Companion use the port
  of an `https://` address as given, `https://desk.example.com:21114`
  included. Releases up to NeoDesk Desktop 1.6.0-rc.3 and NeoDesk Companion
  0.0.17 dropped `:21114` and went to 443. With a reverse proxy on 443 in
  front of the API, write the address without the port, `https://desk.example.com`.
- **Proxy.** With a proxy in its settings, NeoDesk connects only through it, and
  the support chat does too. When the proxy is wrong, the computer is offline
  until the setting is right, and the app's home page says so. Check it under
  **Settings**, **Server**. An address without a protocol, such as
  `proxy.example.com:1080`, counts as a SOCKS5 proxy.
- **One public address.** When several computers in one office reach the
  server through the same public address, a session started from one of them
  can fail with "ID does not exist". See
  [Troubleshooting](/docs/operations/troubleshooting#clients-show-not-ready-or-cannot-connect).
- **Approval.** In **Managed** mode, look under **Waiting to join**. The
  device can't connect until someone approves it, even though the RustDesk
  client shows **Ready**.

[Troubleshooting](/docs/operations/troubleshooting) goes further.
