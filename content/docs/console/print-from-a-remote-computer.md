---
title: Print from a remote computer
description: Print a document that is on the computer you control on the printer next to you, set up the NeoDesk printer on Windows and know who can use it.
order: 9.7
icon: print
related: /docs/console/policies, /docs/people/permissions, /docs/getting-started/connect-a-client/many-computers
---

In a session with a Windows computer you can print a document that is there on
the printer next to you. Any program on that computer can do it: it prints on
**NeoDesk Desktop Printer**, or on **NeoDesk Companion Printer** where the
Companion is installed.

This needs NeoDesk Desktop on Windows on your side as well. The browser and the
apps for macOS and Linux don't print.

## Set up the printer

The printer belongs on the computer that is controlled, not on yours.

- **While installing:** turn on **Install the NeoDesk printer**.
- **Later:** open **Settings**, **Advanced**, **Printing** there and choose
  **Install the NeoDesk Desktop printer**.
- **On many computers:** give the MSI `INSTALLPRINTER=1`, or the exe
  `--silent-install printer=1`.

It uses a printer driver that comes with Windows, on x64 and arm64.

## Print

1. Connect to the computer.
2. Print there as usual and choose the NeoDesk printer.
3. Your NeoDesk app asks which of your printers to use. Under **Settings**,
   **Advanced**, **Printing** you can choose a printer for good, or turn
   printing off.

The printer has the usual paper sizes. Where the Windows feature **Microsoft
Print to PDF** is turned off, it has A4 and Letter only.

## When the printer is there

The person signed in to the computer sees the printer only while somebody is
connected who can print. Otherwise it isn't in the list, so no document waits in
a queue. If a document is still on its way when the connection ends, it is
removed, and the computer says so. So does one that is too large, above 256 MB.

If several people are connected at the same time, the pages go to the one who
last used the mouse or keyboard there, or to the one who connected last if
nobody has yet.

## Who can print

- The policy **Allow printing to the operator's printer** and the computer's own
  setting **Print on their printer** turn it off. The printer then disappears,
  also during a session.
- A document goes only to the session of the person who printed it. Other
  accounts on the computer see neither the printer nor its documents.
- Administrators of the computer can open the documents in its queue, as with
  every Windows printer.
