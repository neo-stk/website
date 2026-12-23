---
title: The marker font
description: The small font NeoDesk puts on the computer, so an invite or support link can offer to open in the app that is already installed.
order: 3
related: /docs/console/quick-support, /docs/console/add-a-computer
icon: install_desktop
---

An installed NeoDesk puts one small font on the computer, called NeoDesk
Marker. It draws nothing and no program uses it for text. It is there so the
page of an invite or a quick support link can tell that NeoDesk is on the
computer and offer to open the link in it, instead of a download the person
doesn't need.

NeoDesk Desktop puts the font on the computer from version 1.5.0 on.

## What the page does with it

When the page finds the font, it puts the app first:

- An invite shows **Open NeoDesk Companion** as the main button.
- A quick support link shows **Open in NeoDesk Companion**.
- **Download again** sits next to it, for a computer where the app is
  broken or out of date.
- The text above says "NeoDesk is already on this computer. Open the link in
  it; it asks before it does anything." The download steps are left out.

The app asks before it joins a server or lets anyone connect, the same as
after a download. Without the font the page offers the download first, as
described in [Add a computer](/docs/console/add-a-computer#what-the-person-sees)
and [Quick support](/docs/console/quick-support#what-the-person-sees). The
short code and the button to open the app are still on that page, lower
down.

Phones never get the app button first, and neither do links the console
can't hand to the app.

## How the page finds it

A web page can't ask the computer which programs are installed. It can
measure text, though. The font has one character, an empty "Q" three times
as wide as the font size. The page measures "QQQQ" in NeoDesk Marker, with a
plain font as the fallback. When the text is exactly 12 times the font size
wide, the font is there; a plain font draws four narrow letters.

The page learns nothing else this way: not the version, not the server the
computer is on, not its ID. It sends nothing back to the server.

## Browsers that hide the font

Not every browser shows a page the fonts the user installed:

- **Chrome and Edge** see the font, so the page finds NeoDesk.
- **Safari** shows pages only the fonts that come with macOS.
- **Firefox and Brave** may hide installed fonts or blur the measurement,
  depending on their privacy settings.

When the page doesn't find the font, it shows the download first. The person
can still use the short code or the button that opens the app further down,
so a hidden font costs a click and never blocks anyone.

## Where the font goes

| System | Place | Put there by |
|---|---|---|
| Windows | `C:\Windows\Fonts\NeoDeskMarker.ttf`, registered as NeoDesk Marker Regular (TrueType) | the installer, exe or MSI |
| macOS | `~/Library/Fonts/NeoDeskMarker.ttf` | the app, at its first start from Applications |
| Linux | `/usr/share/fonts/truetype/neodesk/NeoDeskMarker.ttf` | the deb, rpm or pacman package |

On Windows the installer also tells the programs that are open about the new
font, so a browser that is already running finds it without a new sign-in. On
macOS the app puts the font in place for the user who opens it, never in quick
support and never as the service. NeoDesk Companion started from a quick
support link without installing it adds no font.

Uninstalling on Windows or removing the Linux package takes the font away
with the app. On macOS it stays when you delete the app; delete
`~/Library/Fonts/NeoDeskMarker.ttf` by hand if you want it gone. Without the
font the pages offer the download first again.
