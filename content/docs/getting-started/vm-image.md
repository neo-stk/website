---
title: VM image
description: Import NeoDesk as a ready virtual machine into Proxmox VE, VMware, Hyper-V or VirtualBox and manage it from the web console.
order: 4.5
seoTitle: NeoDesk VM image for Proxmox, VMware, Hyper-V, VirtualBox
related: /docs/getting-started/first-sign-in, /docs/operations/ports, /docs/operations/updating, /docs/operations/backup
howto: download-the-image, requirements, import, first-start
icon: hard_drive
---

The VM image is a ready-to-import virtual machine running `neodesk-server` on
Debian 13. It starts the ID server, the relay, the client API and the web
console in one appliance. You import the image, open the HTTPS address shown on
the VM console and manage updates, OS security patches, backups and SSH from
the web console.

## Download the image

Each server release publishes the VM image in four formats built from the same
disk, together with a list of installed Debian packages. Download the format
your hypervisor reads from the [download page](/download/) or from
[releases on GitHub](https://github.com/neodeskapp/neodesk/releases).

| File | For |
|------|-----|
| `neodesk-{{VERSION}}-amd64.qcow2` | Proxmox VE, KVM, libvirt, OpenStack |
| `neodesk-{{VERSION}}-amd64.ova` | VMware ESXi and Workstation, VirtualBox |
| `neodesk-{{VERSION}}-amd64.vhdx.zip` | Hyper-V, generation 2; unpack the VHDX file first |
| `neodesk-{{VERSION}}-amd64.raw.xz` | Other hypervisors and clouds that take a raw disk; unpack with `xz -d` |
| `neodesk-{{VERSION}}-amd64.packages.txt` | Debian packages included in the image |

### Check the download {#check-the-download}

Verify the image before importing it. Download `SHA256SUMS` and
`SHA256SUMS.sig` from the same release into the folder with the image file. The
signature covers the line `neodesk-release-files-v1` followed by the checksum
list. Run this in Bash with OpenSSL 3:

```bash
cat > neodesk-release.pem <<'EOF'
-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEAiwissiXvSjeFFsG8SdKEZq11uAtRLWCrD7Ky1vfY2n4=
-----END PUBLIC KEY-----
EOF
printf 'neodesk-release-files-v1\n' | cat - SHA256SUMS > SHA256SUMS.signed &&
openssl pkeyutl -verify -pubin -inkey neodesk-release.pem -rawin \
  -in SHA256SUMS.signed -sigfile <(base64 -d SHA256SUMS.sig) &&
sha256sum -c --ignore-missing SHA256SUMS
```

Import the image only if OpenSSL prints `Signature Verified Successfully` and
`sha256sum` prints `OK` next to the file name.

- macOS ships LibreSSL as `openssl`, which cannot verify Ed25519 signatures.
  Install OpenSSL 3 instead (for example with Homebrew, `openssl@3`).
- On Windows, run the same commands in Git Bash or WSL; see
  [Check a download on Windows](/docs/getting-started/windows#check-a-download).

## Requirements

Give the virtual machine at least 2 CPUs, 4 GB of memory and one network card.
The virtual disk is 32 GB and thin-provisioned: it uses about 2 GB on the host
at first and grows as NeoDesk stores data, backups and recordings. The image
boots with UEFI or BIOS, whichever your hypervisor provides.

Clients need TCP ports 21115 to 21117 and 21121 and UDP port 21116, plus HTTPS
for the web console. See [Ports](/docs/operations/ports) for the full list,
including WebSocket, device agent and relay node ports.

## Import

Import the image format that matches your hypervisor and attach it to a network
that your computers and browser can reach.

### Proxmox VE

Create a VM without a disk: no installation media, machine type `q35`, CPU type
`host` or `x86-64-v2-AES`, 2 CPUs, 4096 MB of memory and a VirtIO network card.
Then import the `qcow2` disk on the Proxmox host, attach it as the boot disk
and start the VM. Put your VM's ID in place of `<vm-id>` and your storage name
(such as `local-lvm`) in place of `<storage>`:

```bash
qm disk import <vm-id> neodesk-{{VERSION}}-amd64.qcow2 <storage>
qm set <vm-id> --scsihw virtio-scsi-single --scsi0 <storage>:vm-<vm-id>-disk-0,discard=on --boot order=scsi0
qm start <vm-id>
```

### VMware ESXi and Workstation

In ESXi, choose **Deploy a virtual machine from an OVF or OVA file**, select
`neodesk-{{VERSION}}-amd64.ova` and pick the target network. In VMware
Workstation, choose **File**, **Open**, pick the `.ova` file and choose the
network.

### VirtualBox

Choose **File**, **Import Appliance** and pick `neodesk-{{VERSION}}-amd64.ova`.
Set the network adapter to **Bridged Adapter** so other computers on your
network can reach the VM.

### Hyper-V

Unpack the `.vhdx` file from `neodesk-{{VERSION}}-amd64.vhdx.zip`. Create a
Generation 2 VM with 2 virtual processors, 4096 MB of startup memory and a
virtual switch on your network, then attach the unpacked VHDX as its hard
drive. Before the first start, open the VM's **Settings**, **Security**, and
set the Secure Boot template to **Microsoft UEFI Certificate Authority**.

### Raw image and other hypervisors

Unpack `neodesk-{{VERSION}}-amd64.raw.xz` first:

```bash
xz -d neodesk-{{VERSION}}-amd64.raw.xz
```

Write the unpacked `.raw` file to the VM's disk, or convert it to your
hypervisor's disk format with `qemu-img convert`.

## First start

The VM obtains its IP address by DHCP at boot. The first start takes a bit
longer than later boots while the VM generates its own server keys
(`id_ed25519` and `id_ed25519.pub`) and self-signed TLS certificate. Once ready,
the VM console screen displays the web console's HTTPS address and a one-time
setup code.

The VM console offers a network menu to view the current network state or set a
static IP address, gateway and DNS without opening a shell. There is no default
password and no local shell login.

Open the HTTPS address shown on the VM console in a browser. The VM serves the
web console over HTTPS only. Your browser warns once about the self-signed
certificate until you set a host name and a trusted certificate (see
[Reverse proxy and TLS](/docs/operations/reverse-proxy-tls)). On the setup
page, enter the setup code from the VM console screen and create the admin
account. Continue with [First sign-in](/docs/getting-started/first-sign-in) to
check the client address and add your first computers.

## Operating the VM

Day-to-day maintenance runs from the web console, without needing to sign in to
the Linux host.

### One-click updates

Open **Server**, **Updates** in the web console to update NeoDesk and the VM's
system packages in one click. Before applying an update, the VM checks that
enough disk space is free, verifies the release's signature and checksums and
creates an automatic backup. If the updated server does not become healthy
after restarting, the VM automatically rolls back to the previous version.

To revert a completed update manually, choose **Go back** on the **Updates**
page. On networks without direct access to GitHub, upload a signed offline
update bundle (`.tar`) on the same page. See
[Updating](/docs/operations/updating#vm-image) for details.

### Scheduled OS security updates

On **Server**, **Updates**, configure a maintenance window for unattended
Debian security updates. The VM applies OS security patches during that window
without manual intervention.

### Health checks on Home

The admin **Home** page (see [The home page](/docs/console/overview)) shows VM
health checks alongside the server status, surfacing issues such as low disk
space, pending updates or required reboots directly after sign-in.

### SSH access

SSH is disabled by default, and password authentication stays off. When you
need shell access for troubleshooting or maintenance, turn SSH on from the web
console and add one or more SSH public keys. Turn SSH off again in the console
once you finish.

### Backups and restore on the VM

Create, schedule and restore full backups from **Settings**, **Backup and
updates**, **Backups** (see [Backup and restore](/docs/operations/backup)), or
send daily encrypted copies off-site (see
[Off-site recovery](/docs/operations/backup/offsite-recovery)). A full backup
includes the database, settings and server key pair, so restoring it onto a
fresh VM keeps existing clients connected without reconfiguring them.
