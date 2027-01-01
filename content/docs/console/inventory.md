---
title: Inventory
description: The hardware and system of every device that sends an inventory report, which systems your devices run, and which are almost out of disk space or memory.
order: 17
icon: inventory_2
related: /docs/console/device-details, /docs/console/fleet-tasks
---

**Inventory**, under **Manage**, **Monitoring**, lists the hardware that
devices report. Everyone with **View devices** and **View metrics** can open it
and sees the devices their device access allows.

![The Inventory page: devices with their system and memory use, and beside them the operating systems and the devices that are almost full](shot:inventory)

## The table

Each row is a device that sent an inventory report: its name and ID, the
**Operating system**, the **CPU** with its cores and load, the **Memory** in
use, the number of **Disks** and the **Last update**. Under the device's name
are the first three [device fields](/docs/console/device-fields) you can see,
and how many more the device page has. The search finds devices by name, ID,
system or processor. When there are more devices than the page shows, **Load
more** gets the next ones. **Refresh** loads the list again.

Click a row to open the device panel on its **Hardware** tab, with the full
report: disks, network adapters and the installed programs, which you can
search. See [Device details](/docs/console/device-details#hardware).

The reports come from an agent on the device that sends them to the console.
While no device has sent one, the page lists every device you can see and
says that none has reported its hardware yet.

## The summary

Beside the table:

- **Operating systems** shows how many devices run Windows, Linux, macOS or
  something else at their last report, and the most common systems. Click a
  system to search the table for it.
- **Almost full** lists the devices with a disk or their memory more than
  90 % used. Click one to open its report.

The [Reports](/docs/console/activity#reports) page has an **Inventory** report
with the systems and average memory of these devices.
