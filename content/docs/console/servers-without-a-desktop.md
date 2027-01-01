---
title: Servers without a desktop
description: Install NeoDesk Headless on a Linux or Windows server, join it from the command line and open a terminal and its files in the web console.
order: 6.7
related: /docs/console/add-a-computer, /docs/people/users-and-roles, /docs/console/policies
icon: terminal
---

NeoDesk Headless is NeoDesk for servers that have no desktop: Linux servers
and Windows Server, Server Core included. It runs as a service, has no window, and takes two kinds of session from the web console:
a terminal and the files. There is no screen to share, so the console shows
**Terminal** and **Files** where other devices show **Connect**.

Nobody sits at a server to click **Allow**. A session gets in because the
server confirms the account that opened it: the account needs **Open a shell
on devices**, it must see the device, and the organization's policy must
allow it. No device password is typed, unless the policy asks for one.

Both kinds of session run with the rights of one account on the server, the
**shell user**. A terminal is that account's login shell. File transfer runs
in a helper process that starts as that account, with its groups, so the
files show exactly what the account may read and write. The shell user is
never root (SYSTEM on Windows) unless you set it to that yourself.

## Install it

Download the package for your system from the
[download page](/download/#headless) and install it. Each release of NeoDesk
Desktop carries NeoDesk Headless of the same version, in its signed
`SHA256SUMS`. The service starts at once and at every boot.
Use a separate, empty folder for each release. Replace `1.8.1` throughout
with the version you downloaded.

```sh
# Debian, Ubuntu
sudo apt install ./neodesk-headless_1.8.1_amd64.deb

# RHEL, Fedora, Rocky Linux, AlmaLinux
sudo dnf install ./neodesk-headless-1.8.1.x86_64.rpm

# Any other Linux with systemd: the portable package
tar xzf neodesk-headless-1.8.1-linux-x86_64.tar.gz &&
sudo ./neodesk-headless-1.8.1/install.sh
```

The packages for ARM servers end in `arm64.deb`, `aarch64.rpm` and
`linux-aarch64.tar.gz`. NeoDesk Headless and the NeoDesk Desktop package
can't be installed on the same computer. The portable `install.sh` refuses to
install over a `.deb` or `.rpm` package and restarts the `neodesk` service
itself.

NeoDesk Headless is also in the signed package repository at pkg.neode.sk.
Add the repository as for NeoDesk Desktop, under
[Install from the package repository](/docs/getting-started/connect-a-client#install-from-the-package-repository),
and install `neodesk-headless` in place of `neodesk`. apt and dnf then update
it with the rest of the system. There is no Headless package for openSUSE.

### Windows Server

NeoDesk Headless runs on Windows Server 2019 and later, Server Core
included. Download `neodesk-headless-1.8.1-windows-x86_64.zip` from the
[download page](/download/#headless), open an elevated PowerShell in the folder of the download and
run:

```powershell
Expand-Archive .\neodesk-headless-1.8.1-windows-x86_64.zip -DestinationPath . -ErrorAction Stop
powershell -ExecutionPolicy Bypass -File .\neodesk-headless-1.8.1-windows-x86_64\install.ps1
```

To join during installation, append one of these options to the
`powershell` command above. Use the values from [Join it to your server](#join-it-to-your-server).

- `-Join "<invite>"` takes an invite link or code. With a link that starts with
  `http://`, add `-Key <key>` with the server's key, and `-Api <url>` when the
  API is on another host than the link.
- `-Enroll -Server <host> -Key <key> -Token <token>` takes a rollout token.
  You can add `-Api <url>` and `-Group <folder>`.

Both forms take `-ShellUser <account>` and `-AllowRootShell`. Without
`-ShellUser`, sessions run as the account that ran the installer.

`-FirewallRules 1` adds Windows Firewall rules and `-FirewallRules 0` removes
them. Omit the option to create no rules on first install and keep the
previous choice on updates.

The script copies `neodesk.exe` to `C:\Program Files\NeoDesk Headless` and
sets it up as the **NeoDesk Headless** service, which runs as SYSTEM and
starts at every boot. Run it again from a newer zip to update: the ID and
the join stay. `install.ps1 -Uninstall` removes the service, the program
and `C:\ProgramData\NeoDesk Headless` with the ID, the join and the logs,
so a reinstall joins as a new device. `install.ps1 -Uninstall -KeepData`
keeps that folder, and a reinstall comes back with the same ID. NeoDesk
Desktop and NeoDesk Headless can't be installed on the same computer: the
script stops when NeoDesk Desktop is there.

The terminal is PowerShell 7 when it is installed, else Windows PowerShell.
It runs as the shell user, with that account's profile, also when nobody is
signed in on the server. Windows starts it without the account's password,
so the shell can't open network shares that ask for the account's
credentials.

### Update it

The device page and the device list mark a NeoDesk Headless install that
runs an older version than the newest NeoDesk release, with a link here.
The policy **Install updates automatically** doesn't apply to Headless.

However you update, the server keeps its ID, its join, the shell user and its
settings. The service restarts, which closes open terminals and file sessions.

**With apt or dnf**

A server that has the
[package repository](/docs/getting-started/connect-a-client#install-from-the-package-repository)
updates NeoDesk Headless with the rest of the system:

```sh
# Debian, Ubuntu
sudo apt update && sudo apt upgrade

# RHEL, Fedora, Rocky Linux, AlmaLinux
sudo dnf upgrade
```

If you installed a downloaded `.deb` or `.rpm`, add the repository once and the
next updates come from there.

On Debian and Ubuntu, `unattended-upgrades` takes only the distribution's own
sources until you allow others. To include NeoDesk, put this into a file such
as `/etc/apt/apt.conf.d/52neodesk`:

```text
Unattended-Upgrade::Origins-Pattern {
  "origin=NeoDesk,codename=stable";
};
```

**Let it update itself**

On Windows, and on Linux with the portable package, NeoDesk Headless can
update itself. It doesn't until you turn that on, on the server itself. On
Linux:

```sh
sudo neodesk --option allow-headless-auto-update Y
```

On Windows, in an elevated PowerShell:

```powershell
& "$env:ProgramFiles\NeoDesk Headless\neodesk.exe" --option allow-headless-auto-update Y
```

It then looks for a new release on GitHub every six hours and waits until no
terminal, file session or task is open. After the update it checks that the new
version runs and registers with your server. If it doesn't, the old version
comes back.

From NeoDesk Server 4.3.7 on, you can do this from the console, once an
administrator of the computer allowed your server:

- **For an organization:** turn on **Update NeoDesk Headless automatically** in its
  [policies](/docs/console/policies), group **Security**. It is off at first. A
  computer in several organizations updates itself only when all of them have it
  on.
- **For one computer:** click **Update now** on the device's **Hardware** or
  **Actions** tab. You need **Edit devices**. The update waits for open sessions
  and tasks and ends none of them. When the computer already runs the newest
  version, the tab says so.

The **Hardware** tab shows how the update stands and why one failed. When the
computer can't reach GitHub, it gets the release from your server. It installs
only packages with NeoDesk's own signature.

An install up to 1.7.2 needs one update by hand before it can do this:

- **Windows:** run the `install.ps1` from the 1.8.1 zip. Don't only replace
  `neodesk.exe`.
- **Linux, portable package:** run the `install.sh` from the 1.8.1 package.

If your Windows firewall lets only the installed program out, the update can't
reach your server. It is then called off, and the log says so. Allow
`C:\Program Files\NeoDesk Headless\update\stage\old\neodesk.exe` out too, or
run `install.ps1 -FirewallRules 1`, which adds that rule.

**By hand**

Download the new package into an empty folder and follow [Install it](#install-it)
with the new version in every filename.

### Remove it

On Windows Server, run `install.ps1 -Uninstall` (or with `-KeepData` to keep the
ID and join), as described under [Windows Server](#windows-server).

On Linux, remove the package with your package manager:

```sh
# Debian, Ubuntu
sudo apt remove neodesk-headless

# RHEL, Fedora, Rocky Linux, AlmaLinux
sudo dnf remove neodesk-headless
```

On Debian and Ubuntu, `apt purge` also removes `/etc/neodesk/neodesk-install.txt`
and `/etc/neodesk/install-kind`. For the portable Linux package, stop the
service, lift any active resource or isolation rules, disable the units and
remove the files:

```sh
sudo systemctl stop neodesk
sudo /usr/bin/neodesk --lift-resource-rules
sudo systemctl disable neodesk neodesk-isolation
sudo rm -f /usr/bin/neodesk /etc/systemd/system/neodesk.service /etc/systemd/system/neodesk-isolation.service /etc/neodesk/install-kind /etc/neodesk/neodesk-install.txt
sudo systemctl daemon-reload
```

## Join it to your server

**Manage**, **Add devices**, **Servers** shows the commands for this
server. You need **Approve join requests** to see the tab.

The browser and the server both have to reach NeoDesk over HTTPS: the
console's own address, and the **Public API URL** under **Settings**, **Server**, **General**, **Public client endpoints**, start with `https://`. The server
confirms a session only over HTTPS, so on plain HTTP the terminal says
"Can't open a shell here: the server is not reached over HTTPS." See
[Reverse proxy and TLS](/docs/operations/reverse-proxy-tls).

### One server: an invite link

Click **Make an invite link** and run the command it shows on the server.
It looks like this, with your console's address for `<server-address>` and
the link's code for `<invite-code>`:

```sh
sudo neodesk --join "https://<server-address>/join/<invite-code>" --shell-user ops
```

On Windows Server the tab shows the same command for the installed
`neodesk.exe`, to run in an elevated PowerShell, again with your console's
address for `<server-address>` and the link's code for `<invite-code>`:

```powershell
& "$env:ProgramFiles\NeoDesk Headless\neodesk.exe" --join https://<server-address>/join/<invite-code> --shell-user ops
```

| Flag | What it does |
|---|---|
| `--shell-user <account>` | The account terminal and file sessions run as. Left out: the account that ran `sudo`, on Windows the account of the elevated PowerShell. Without either, the shell stays closed until you set one in the console. On Windows a local account (`admin`) or a domain account (`CORP\admin`). |
| `--key <key>` | The server's key, for a link that starts with `http://`. See [Join from the command line](/docs/getting-started/connect-a-client#join-from-the-command-line). |
| `--api <url>` | The plain API address (no path), together with `--key`, when the API is on another host than an `http://` link. |
| `--allow-root-shell` | Lets the console set the shell user to root later, on Windows to SYSTEM. `--shell-user root` allows it too, on Windows `--shell-user system`. |

The link works once, for 24 hours.

### Many servers: a rollout token

Make a token for many computers under **Manage**, **Add devices**,
**Tokens & codes**, **Device tokens**, then run on each server. The **Servers** tab shows the
command with your server's address for `<server-address>` and its public key
for `<key>`; put the token in for `<token>`:

```sh
sudo neodesk --enroll --server <server-address>:21116 --key <key> \
  --api https://<server-address> --token <token> --shell-user ops
```

`--group <folder>` puts the server into a folder; the token's own folder
wins. `--enroll` also accepts `--shell-user <account>` and `--allow-root-shell`,
as `--join` does. The command writes the server's settings and the token into
`/etc/neodesk/neodesk-install.txt`, which only root can read, and restarts
the service, which registers with the token. The token leaves the file once
the server answered.

On Windows Server the same flags go to `neodesk.exe`, in an elevated
PowerShell, with the same values for `<server-address>`, `<key>` and
`<token>`:

```powershell
& "$env:ProgramFiles\NeoDesk Headless\neodesk.exe" --enroll --server <server-address>:21116 --key '<key>' --api https://<server-address> --token '<token>' --shell-user ops
```

The file is `C:\ProgramData\NeoDesk Headless\neodesk-install.txt`, which
only administrators and SYSTEM can read.

## Open a terminal and the files

Open the device in **Devices** and click **Terminal**, or **Files**. The row
menu and the device panel's **Actions** tab have both. The terminal opens in
the console's viewer, as a tab next to screen sessions, and shows which
account the shell runs as before it connects. It keeps 5000 lines of
scrollback, resizes with the window, copies with the mouse and pastes with
the keyboard. **Reconnect** opens it again after the shell ended or the
connection broke.

**Files** in the terminal's tab opens the file sheet. It works without a
screen session, with the shell user's rights.

When the organization's policy asks for the device password (see below),
the terminal asks for it. Set it on the server, with the password for
`<password>`:

```sh
sudo neodesk --password '<password>'
```

On Windows, in an elevated PowerShell, with the password for
`<password>`:

```powershell
& "$env:ProgramFiles\NeoDesk Headless\neodesk.exe" --password '<password>'
```

## Change who the shell runs as

In the device panel, **Actions**, **Shell user** shows the account the server
was joined with and lets you set another one. Leave it empty to go back to
the one it was joined with. You need **Edit devices** and **Open a shell on
devices**. Root, and SYSTEM on Windows, works only on a server that was
joined with `--shell-user root` or `--allow-root-shell`: the server refuses
it otherwise, and so does the device.

The same from the command line, with the device's NeoDesk ID for `<id>`:

```sh
neodesk devices shell <id>
neodesk devices shell-user <id> --shell-user deploy
```

## Permission

| Permission | Name in the API | What it does |
|---|---|---|
| **Open a shell on devices** | `device.shell` | Open a terminal and the files on devices without a desktop. |

Admins and global admins have it; operators and viewers don't, until an
admin ticks it under **Manage**, **People**, **Roles**. It is separate from
**Connect to devices**: an account can have one without the other. An
account with only **Open a shell on devices** opens terminals in the console
and no screen sessions, also from a link that doesn't say which of the two.
It opens files only on devices without a desktop, and on a managed Mac while
nobody is signed in there. An older Companion on the Mac doesn't tell the
server who is signed in; there such an account opens a terminal and no files.

The account's [client features](/docs/people/permissions#client-features)
apply: **Terminal** off closes the terminal, **File transfer** off the files.

## Policy

Two settings of the **Security** group on the
[Policies](/docs/console/policies) page apply to servers without a desktop:

| Setting | Values | What it does |
|---|---|---|
| **Shell on devices without a desktop** | On or off | Off: nobody opens a terminal on the organization's servers. Not set allows it. |
| **Sign-in for shell and files** | **Console account** or **Device password** | How a session gets in: with the permission of the console account, or with the device password. Not set is the console account. |

**Allow file transfer** of the **Features** group turns the files off as
well. **Staff who may connect without asking** applies too: when it names
accounts, only those open a terminal. Session approval and the access
schedule don't apply, they are about a person at the computer.

## In the audit log

| Entry | When | Details |
|---|---|---|
| **Shell session started** | The server confirmed the account for a terminal. | The staff member, how they connected, the account the shell runs as and the relay session. |
| **Shell session ended** | The terminal session ended. | When it started and how long it took, in seconds. |
| **File session started**, **File session ended** | The same for the files. | The same. |
| **Shell or file session refused** | The server didn't confirm the account. | The reason, for example "account may not connect" or "the shell is off by policy". |
| **Shell user changed** | Someone changed the shell user in the console. | The device and the new account. |

## Older and newer versions

A server without this feature answers the device's question with "not
found". NeoDesk Headless then asks for the device password, and the terminal
asks you for it. NeoDesk Desktop and older clients never report themselves
as servers without a desktop, so the console keeps showing **Connect** for
them.
