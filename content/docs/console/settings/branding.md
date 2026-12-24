---
title: Branding settings
description: Your name and logo on the console, the sign-in and download pages and NeoDesk Viewer, and the name, contacts, colour and logo of Desktop and the Companion.
order: 2
icon: brush
related: /docs/console/settings/appearance, /docs/console/settings/email, /docs/development/rustdesk-compatibility
---

**Settings**, **Appearance**, **Branding** puts your name on what other people see: the
console's menu and browser tab, the sign-in page, the download page, the
background of NeoDesk Viewer, which runs in the browser, and NeoDesk Desktop and NeoDesk Companion on the computers you look
after. Accounts with **Change server settings** or **Change appearance and
branding** can open the tab. Changing it needs **Change appearance
and branding**, which Super admin and Global admin accounts have by default.
Without it, the **Client app** section is left out.

![The Branding tab with the application name, the logo choices and the footer, and the console and client app previews beside them](shot:settings-branding)

All changes on the tab, those of the client app included, wait in one save bar
until you click **Save changes**; see
[Saving changes](/docs/console/settings#saving-changes). **Console preview** and
**Client app preview** beside the form follow your changes as you type.

## Name and logo

- **Application name**: shown in the menu, the browser tab and on the
  sign-in page. Empty uses NeoDesk.
- **Logo**: how the logo appears in the menu and on the sign-in page:
  - **NeoDesk logo**: the default.
  - **Text**: a **Logo text** and an optional **Second line**, in the heading
    font from [Appearance](/docs/console/settings/appearance#fonts).
  - **Icon**: a symbol next to the console name.
  - **SVG code**: the code of an .svg file. Scripts, event attributes, links to
    other addresses, embedded pictures and `foreignObject` are not allowed.
  - **Image**: a PNG, JPG, GIF, WebP or SVG file of up to 2 MB, uploaded to
    the server when you save. **Picture address** can also name a picture on
    this server that starts with `/`. Pictures from other websites don't load.

The mails the console sends carry the name and logo too; see
[Email settings](/docs/console/settings/email).

## Footer

**Footer text** is a line on the sign-in page and in the menu, for example a
copyright notice or your company name. **Show "NeoDesk" attribution** shows the
NeoDesk name and version in the sign-in page footer and in the menu; it is
on at first.

## Sign-in page

- **Heading**: the big line on the sign-in page. Empty shows "Sign in".
- **Subheading**: a line under it. Empty shows none.
- **Layout**: **Classic**, a centred card; **Single image**, split with one
  picture; or **Slideshow**, with up to 10 slides. Each slide has a **Slide
  background** picture, a **Slide title** and a **Slide description**. **Add
  slide** adds one, **Move up**, **Move down** and **Remove** sort them, and
  **Restore NeoDesk defaults** brings back NeoDesk's own slides.
- **Background**: what shows behind the sign-in form: **Same as console**, a
  **Colour**, a **Gradient** or an **Image**, with **Darken background** for an
  image.

## Download page

The download page is the public page people open to download NeoDesk Desktop.
**Background** sets what shows behind it: **None**, a **Colour**, a
**Gradient** or an **Image**. **Show "Powered by NeoDesk"** shows the NeoDesk
attribution in its footer; it is on at first.

## NeoDesk Viewer {alias=web-remote-client}

**Background** here is what shows behind the device list of the
[remote desktop in the browser](/docs/console/remote-in-browser), at `/remote`.
**Same as console** uses the console background.

## Client app

**Client app** sets what NeoDesk Desktop and NeoDesk Companion show to the people
using them. The section first says "Nothing saved here yet" while the server
still sends the defaults.

![The Client app section with company name, support contact, phone and email filled in, and the client app preview showing them](shot:settings-client-app)

| Field | What it does |
|---|---|
| **Company name** | The name the app shows. Leave it as NeoDesk to keep the default name. |
| **Support contact** | A person or team to ask for help, for example your IT service desk. |
| **Phone**, **Email**, **Website** | How people reach you. The website is a full address that starts with `https://` or `http://`. |
| **Accent color** | The colour of buttons and highlights in the app, as a hex value such as `#4f6ef7`. |
| **Logo** | A PNG, JPEG or WebP of up to 512 kB. **Remove logo** goes back to the NeoDesk logo. |

The app picks up a change the next time it checks in with the server. On its
start screen it then shows "Help from" and your company name under the
computer's ID and password, with your phone, email and website as links. The
title bar of the main window shows your name and logo, and buttons and links
take the accent colour.

![NeoDesk Desktop's start screen with the Fernhill IT name and logo in the title bar and Help from Fernhill IT with phone, email and website at the bottom left](shot:client-home-branded "side by side")

A stock RustDesk client gets only the company name, and only when it isn't
NeoDesk; see [What needs NeoDesk's apps](/docs/development/rustdesk-compatibility#what-needs-neodesks-apps).

`neodesk client-branding show` and `neodesk client-branding set` read and change
the client app's branding from the command line; see
[neodesk client-branding](/docs/command-line/reference/client-branding). The
rest of the tab is under [neodesk branding](/docs/command-line/reference/branding).
