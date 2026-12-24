---
title: Quick support
description: Help someone on a computer that is not set up, with a link that works once for one hour and needs no install.
order: 6
icon: support_agent
---

Quick support lets you help a person whose computer is not on your server. You
send them a link; they download NeoDesk Companion, open it and click
**Allow**. You connect without an ID or a password, and the session ends when
they close the app. Nothing gets installed.

You need the **Connect to devices** permission.

## Make a session link

Click **Quick support** in the top bar, or on the
[Help requests](/docs/console/help-requests) page.

![The top bar with the Quick support button marked](shot:quick-support-start)

The dialog offers two ways in. **Device ID** with **Connect** opens a device you know the ID of, in
[NeoDesk Viewer](/docs/console/remote-in-browser), which runs in the browser. For a session link, click
**Make a new link**. The link works once, for one hour.

![The Quick support dialog with the session link and the QR code, waiting for the person](shot:quick-support)

The link comes first: send it with **Copy**, or with **Send by email** when
email is set up under **Settings**, **Integrations & mail**, **Email** (see
[Email settings](/docs/console/settings/email)). The QR code with its caption
sits beside it, for a phone. As for invites, the link uses
the console's public address and warns when that is plain HTTP; see
[Add a computer](/docs/console/add-a-computer#send-the-link).

## Follow the session

The dialog shows where things stand:

- Waiting for the person to open the link, and when the link expires.
- The app is open on their computer and waits for them to click **Allow**.
- The computer allowed access. **Connect** opens the session in
  [the browser](/docs/console/remote-in-browser); **Open in NeoDesk Desktop**
  offers NeoDesk Desktop and RustDesk and opens it in the one you pick (see
  [Links that open the app](/docs/getting-started/connect-a-client#links-that-open-the-app)).
  You don't need a password: the app hands it to the server for you.
- They declined, the session ended, or the link expired. **Make a new link**
  starts again.

**Cancel the link**, next to the line that says the link is waiting, ends an
unused link. **End session** ends a running one.
You can close the dialog at any time: the session stays open, and
[Your quick support sessions](/docs/console/help-requests#your-quick-support-sessions)
on the **Help requests** page lists it with
**Open** to come back to it.

## What a session gives you

A quick support session gives you the person's screen, mouse and keyboard.
That is what the app asks them to allow. The server turns every other
permission of the session off, among them the clipboard, file transfer and
printing, sound, the camera, the terminal, tunnels, restarting the computer,
recording, blocking their input and privacy mode. It refuses a tunnel, RDP,
terminal or camera session to their computer with "The person did not allow
this in their quick support session", and a file transfer session too unless
they allowed files.

Copying text and copying files are separate permissions. Below the screen,
mouse and keyboard, the app offers **Copy text between the two computers** and
**Send and receive files**, both unticked. When the person ticks one, the
server turns the clipboard, or file transfer and printing, on for that
session.

The chat works in every session; see
[Chat in quick support](/docs/console/quick-support/chat).

## What the person sees

The link opens a page that says who wants to help and offers
**Download NeoDesk Companion** for their system, with the steps: open
the file, check that it names you, and click **Allow**. The file is
NeoDesk Companion from its signed releases. Started without installing, it
runs only this session.

When NeoDesk is installed on the computer already, the page offers
**Open in NeoDesk Companion** first, with **Download again** next to it; see
[The marker font](/docs/getting-started/connect-a-client/marker-font).

![NeoDesk Companion asking whether Mara Jensen from Fernhill IT may see the screen, with the two choices for text and files, Allow and Decline](shot:quick-support-consent-app "side by side")

The app names you and your company, lists what you can do, and offers the
two choices above. **Decline** ends the session. After **Allow**, the app
waits for you to connect, and then the bar at the top of their screen says
who is connected, with **Chat** and **Stop**. When they are done, they click
**Stop** or close the app.

When the session ends, the app can ask the person your feedback questions.
See [Feedback after quick support](/docs/console/quick-support/feedback).

After the session, the app on Windows can offer to install the Companion on
the computer, which then joins your server. See
[The offer after quick support](/docs/console/companion#the-offer-after-quick-support).
