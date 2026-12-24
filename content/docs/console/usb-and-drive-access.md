---
title: USB and drives
description: Block or log USB storage and disc drives, limit screens, make disks read-only, limit what each user may use, and see which system follows which rule.
order: 14.5
icon: usb
related: /docs/console/policies, /docs/console/fleet-tasks, /docs/command-line/reference/resource-control
---

**USB and drives**, under **Manage**, **Policies & security**, keeps the rules for
what a device may use: USB drives, optical drives, monitors, disks and usage
limits. NeoDesk on the device fetches its rules every five minutes, applies
what its system can, and reports for each kind of rule whether it follows it.
The list shows those reports in the **Rules** column, and **Rules followed**
counts the devices that follow all of theirs.

Not every system can follow every rule. The table below says which ones are
followed where, and the rules editor says the same next to each kind of rule.
A rule a device can't follow is reported as **not supported on this system**,
so it never counts as followed.

## Default rules and a device's own

**Default rules** opens the rules every device follows for each kind it has
no rule of its own for. **Edit rules** on a device row opens that device's
rules: a kind that comes from the default says so, and saving a change there
gives the device its own rule of that kind. **Use the default rules** hands a
kind back to the default.

A device gets changed rules the next time it fetches them. While the server
can't be reached, the rules it had stay in force; when the server answers with
no rules, the device puts everything back.

## What each system follows

| Rule | Windows | Linux | macOS |
|---|---|---|---|
| **USB storage**: **Blocked** | Followed | Followed | Followed |
| **USB storage**: **Only listed devices** | Followed on Windows 10 21H2 and later | Followed | Followed |
| **Log USB storage**, **Log disc drive use** | Reported | Reported | Reported |
| **Optical drives**: **Blocked** | Followed | Followed | Followed |
| **Monitors** | Followed | Followed on X11; on Wayland only **Highest brightness** | **Highest resolution** and **Screen power schedule** |
| **Make disks read-only** | Removable disks | Removable disks | Removable and external disks |
| **Hidden partitions** | Drive letters in File Explorer, from the next sign-in | Mount points in file managers | Volumes under `/Volumes`, out of Finder |
| **Require disk encryption** | Checked (BitLocker) | Checked (LUKS) | Checked (FileVault) |
| **Watch disk health (S.M.A.R.T.)** | Checked | Checked, with smartmontools | Checked |
| **CPU limit**, **Memory limit** | Followed for each signed-in user | Followed for each signed-in user | Not supported: macOS has no way to cap a user's CPU or memory |
| **Bandwidth limit (Mbit/s)** | Not supported: Windows' QoS policies limit only what the whole computer sends | Followed for each signed-in user | Not supported: macOS' packet filter doesn't tell users apart when it slows traffic down |
| **Disk space per user (GB)** | Followed | Followed where the file system counts user quotas | Not supported: APFS has no limits per user |
| **Allowed programs** | Followed | Followed for programs started from the desktop | Followed |

Only NeoDesk installed on the device follows rules: the NeoDesk service on
Windows (NeoDesk Desktop or NeoDesk Companion), the root service of NeoDesk
Desktop or NeoDesk Headless on Linux, and the NeoDesk service on macOS. A
copy that runs without being installed reports every rule that limits
something as not supported.

NeoDesk Desktop, and NeoDesk Companion on macOS and Linux, follow the rules
only from a server they reach over HTTPS. NeoDesk Companion on Windows and
NeoDesk Headless follow them over HTTP too.

NeoDesk Desktop 1.6.0-rc.3 and NeoDesk Companion 0.0.16 and newer check
disk encryption, limit CPU and memory on Linux, take USB drives plugged
in already offline on Windows and refuse the rules below that would lock
people out. Older ones report disk encryption and the usage limits as not
supported.

NeoDesk Desktop 1.6.0-rc.4 and NeoDesk Companion 0.0.18 and newer follow
the monitor rules and report the drives the log switches ask for. The drive
reports also need server 4.0.0-rc.3 or newer. Older apps report the monitor
rules as not supported and report no drives.

The same apps follow **Make disks read-only**, **Hidden partitions**,
**Watch disk health (S.M.A.R.T.)**, the CPU and memory limits on Windows, the
bandwidth limit on Linux, **Disk space per user (GB)** and **Allowed
programs**. Older ones report them as not supported.

"Checked" means NeoDesk doesn't turn encryption on: the device reports the
rule as followed when the disks it runs from are encrypted and as not
followed when they aren't. A rule with a part the system follows and a part
it can't is reported as **partly followed**.

## Logged drives

With **Log USB storage** on, a device reports each USB drive that is plugged
in; with **Log disc drive use** on, each disc put into a disc drive. Each
report says whether the rule lets the drive be used. The reports are under
**Manage**, **Reports and log**, **Server events**, as **USB drive
plugged in** and **Disc drive used**, with the drive's name and its vendor and
product ID in the details.

A drive left in is reported once, not each time the device starts. One that
is taken out and put back is reported again. While the server can't be
reached, the device keeps up to 200 reports and sends them later.

## How the rules are applied

### Windows

- **Blocked** sets the USB storage drivers (USBSTOR and UASPStor) to off, so
  drives plugged in later don't start, and disables the USB drives plugged
  in already. Windows asks a drive before it goes: one with open files stays
  until it's unplugged, and the device reports the rule as partly followed
  until then.
- **Only listed devices** uses Windows' device installation restrictions:
  USB mass storage is denied by its compatible ID `USB\Class_08`, and the
  plugged-in devices whose vendor and product ID is on the list are allowed
  by instance ID. This needs the layered evaluation of Windows 10 21H2 or
  later. When another policy, such as a group policy, manages device
  installation restrictions already, NeoDesk leaves them to it and reports
  the rule as not supported.
- **Optical drives**: the Removable Storage Access policy denies reading and
  writing CD and DVD drives. It holds for drives opened after the change.
- **Require disk encryption**: BitLocker's protection status of the Windows
  drive.
- **Make disks read-only**: the Removable Disks policy "Deny write access"
  covers USB drives, SD cards and other removable disks. Internal disks stay
  writable.
- **Hidden partitions**: File Explorer's NoDrives policy hides the listed
  drive letters from the next sign-in. Letters another policy hid stay hidden.
  Programs can still open the drives.
- **Watch disk health (S.M.A.R.T.)**: the health the Storage module reports
  for each physical disk.
- **CPU limit** and **Memory limit**: a job object for each signed-in user,
  which NeoDesk puts that person's programs into.
- **Disk space per user (GB)**: NTFS quotas on the volume of the user
  profiles, for people's accounts that have a profile. NeoDesk turns
  enforcement on where it was off, and the volume's default limit stays, so
  services keep writing.
- **Allowed programs**: an unlisted program is ended within seconds after it
  starts. Windows' own programs, NeoDesk and programs that were already
  running keep running.
- **Monitors**: the display configuration of the signed-in session sets how
  many screens are on and their resolution, for that session only.
  **Highest brightness** holds on screens whose brightness Windows can set,
  mostly built-in ones. During the **Screen power schedule** the screens
  switch off after a minute without use.

### Linux

- **USB storage**: a udev rule in
  `/etc/udev/rules.d/72-neodesk-resource-control.rules` takes the
  authorization of USB mass storage interfaces away, except for the listed
  vendor and product IDs. Keyboards, mice and other USB devices aren't
  touched.
- **Optical drives**: the same file takes the desktop users' access to the
  drives away, and a polkit rule stops UDisks from mounting discs for them.
- **Require disk encryption**: the file systems of `/`, `/usr`, `/var` and
  `/home` must sit on dm-crypt (LUKS), also under LVM.
- **CPU limit** and **Memory limit**: a drop-in for every user's systemd slice
  in `/etc/systemd/system/user-.slice.d/72-neodesk-usage-limits.conf` sets
  `CPUQuota` (the percent of all processors) and `MemoryMax`. It applies to
  sessions that run already. It needs systemd with cgroup v2, which current
  Ubuntu, Debian and Fedora releases have.
- **Make disks read-only**: a udev rule in
  `/etc/udev/rules.d/72-neodesk-readonly-disks.rules` makes removable disks
  read-only as they come, and file systems mounted already are mounted again
  read-only. Internal disks stay writable.
- **Hidden partitions**: a udev rule in
  `/etc/udev/rules.d/72-neodesk-hidden-partitions.rules` marks the file
  system at each listed mount point so that file managers that use UDisks,
  such as GNOME Files and Dolphin, leave it out. Programs and the terminal can
  still open the path.
- **Watch disk health (S.M.A.R.T.)**: `smartctl`, so it needs the package
  smartmontools. Without it the rule is reported as not supported.
- **Bandwidth limit (Mbit/s)**: an nftables table of NeoDesk's own limits
  each user's traffic both ways; it needs `nft`. NeoDesk's connection to the
  server is never limited.
- **Disk space per user (GB)**: the file system's own user quotas. NeoDesk
  holds the limits on a file system that counts each user's use (the ext4
  quota feature or the `usrquota` mount option), but doesn't turn counting
  on, which needs a remount. A home on a file system without it keeps no
  limit, and the report says so.
- **Allowed programs**: a program started from the desktop that isn't listed
  is ended within seconds. Terminal commands, the desktop itself, NeoDesk and
  programs that were already running keep running.
- **Monitors**: on an X11 desktop, `xrandr` sets how many screens are on and
  their resolution, and `xset` switches them off after a minute without use
  during the **Screen power schedule**. **Highest brightness** uses
  the kernel's backlights, so it holds on screens that have one, mostly
  built-in ones. Wayland has no common way to change screens, so there only
  **Highest brightness** is followed.

### macOS

- **USB storage** and **Optical drives**: the NeoDesk service refuses to
  mount USB volumes (except the listed devices) and discs through Disk
  Arbitration, and unmounts the ones mounted already; discs are ejected. No
  configuration profile or MDM is needed. The rules hold while the service
  runs.
- **Require disk encryption**: whether FileVault is on.
- **Make disks read-only**: the NeoDesk service mounts the volumes of
  removable and external disks (USB drives, SD cards, removable or ejectable
  media) read-only as they come, and mounts the ones mounted already again
  that way. The disk the system runs from, internal disks and disk images
  stay writable. A volume that is busy stays as it is until it is plugged in
  again, and the device reports the rule as partly followed until then.
- **Hidden partitions**: list the volumes by their mount point under
  `/Volumes`, such as `/Volumes/Data`. They are mounted so that Finder leaves
  them out; programs can still open them. `/` and the system's own volumes
  stay visible.
- **Watch disk health (S.M.A.R.T.)**: the S.M.A.R.T. status `diskutil`
  reports for each disk.
- **Allowed programs**: an unlisted app is ended within seconds after it
  starts. macOS's own apps and tools, NeoDesk and apps that were already
  running keep running.
- **CPU limit**, **Memory limit**, **Bandwidth limit (Mbit/s)** and **Disk
  space per user (GB)** are reported as not supported, with the reasons in
  the table above.
- **Monitors**: **Highest resolution** sets the screens' resolution for the
  signed-in session, and during the **Screen power schedule** `pmset` puts
  the screens to sleep after a minute without use. macOS has no public way to
  switch a single screen off or to set its brightness, so it can't follow
  **Most monitors allowed** or **Highest brightness**.

On every system, the monitor rule never switches off the primary screen or
the last one that is on.

## Rules a device refuses

A device refuses a rule that would lock people out and reports it as not
supported, with the reason:

- On a computer that runs from a USB drive, **Blocked** and **Only listed
  devices** would take its system disk away, so USB storage stays allowed.
- A **CPU limit** under 10 percent or a **Memory limit** under 25 percent
  would leave too little to sign in. The other limit still applies.
- A **Bandwidth limit (Mbit/s)** under 1 Mbit/s would cut remote sessions
  off.
- On a computer that runs from a USB or removable disk, **Make disks
  read-only** would take its system disk away, so disks stay writable.
- A user who already uses more than nine tenths of **Disk space per user
  (GB)** gets no limit, as a full home would lock them out.

Open **Edit rules** on the device to read the reason: each kind of rule shows
the device's last report on it.

## When the rules go

When a rule goes, or the device follows no rule of a kind any more, the
device puts back what it changed at its next fetch: the drivers get their
earlier start type, the policy values and the registry keys NeoDesk made go,
the udev, polkit, systemd and nftables rules are deleted, read-only and hidden
volumes are mounted plainly again, and the users' earlier disk quotas come
back. Uninstalling NeoDesk does the same.

Screens get back what the monitor rule changed, as far as the person hasn't
changed it since. These changes last for the session only, so a restart also
brings the person's own screen settings back until the rule applies again.
