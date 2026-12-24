---
title: Appearance settings
description: Set the console's default theme and colours, its fonts and background, custom CSS, and keep several appearances to switch between.
order: 1
icon: palette
related: /docs/console/settings/branding, /docs/people/your-account
---

**Settings**, **Appearance**, **Appearance** sets how the console looks for everyone: the
theme and its colours, the fonts, the background behind the pages and custom
CSS. Accounts with **Change server settings** or **Change appearance and
branding** can open the tab. Changing it needs **Change appearance and
branding**, which Super admin and Global admin accounts have by default.

![The Appearance tab with the default theme, the built-in themes, the fonts and the console background, and a preview beside them](shot:settings-appearance)

Changes wait in the save bar until you click **Save changes**; see
[Saving changes](/docs/console/settings#saving-changes). The **Preview** beside
the form shows the console with your choices before you save. After you save,
everyone sees them the next time they load a page. **Readability check** under
the preview warns when a colour pair has too little contrast, or when text sits
on a busy background with little darkening.

## Theme

**Default theme** is what everyone sees, unless they pick light or dark for
themselves in the account menu or under **Your account** (see
[Your account](/docs/people/your-account)):

- **System**: light or dark, following each person's device setting.
- **Light** or **Dark**.
- **Custom**: your own colours from **Custom colours**.

**Built-in themes** sets the theme and its colours at once. The server has two,
NeoDesk Dark and NeoDesk Light. Choose one and click **Apply theme**: it is
saved for everyone right away and replaces the theme and its colours. A theme
may also change the console name, the logo and the fonts, so save the current
appearance under **Saved appearances** first if you want to keep it.

**Custom colours** shows only with the **Custom** theme. Start with **Start
from light colours** or **Start from dark colours** and change what you need:
the backgrounds, the text, the accent and state colours, and the lines.

## Fonts

The **Heading font** is used for headings and the text logo, the **Text font**
for body text and the controls. **Fonts to search** picks where a font comes
from:

- **Google Fonts**: search the Google Fonts catalogue, filtered by **Font
  style** (**Sans-serif**, **Serif**, **Monospace**, **Display**). The server
  downloads the font you pick and serves it itself from then on, so browsers
  never load it from Google. The server needs to reach fonts.googleapis.com
  for this.
- **Downloaded**: the fonts already on the server. **Remove font** deletes one.
- **Upload custom**: a **Font family name** and **Choose font file**. The font
  is stored on the server as soon as you pick the file.

**Use system font** goes back to the browser's own font.

## Console background

**Background** sets what shows behind the console pages: **None**, a **Colour**
(as `#rrggbb`), a **Gradient** (a CSS gradient) or an **Image**. An image is a
PNG, JPG, WebP or GIF of up to 8 MB, uploaded to the server, or one picked from
the pictures uploaded before. **Picture size** sets how it fills the space,
**Background blur** blurs it and **Darken background** darkens it so the pages
stay readable. Pictures from other websites don't load.

## Advanced

**Custom CSS** adds your own styles to the console and the sign-in page, up to
20,000 characters. HTML tags, `@import`, `expression()`, `behavior`,
`-moz-binding`, event attributes, and script and data addresses are not
allowed. A wrong value can spoil how the console and the sign-in page look.
The quick support and invite pages don't load it, so a person who gets a
support link always sees the page as NeoDesk draws it, with the address the
link comes from.

## Saved appearances

**Saved appearances** keeps several appearances to switch between. Pick one
under **Saved appearance** and click
**Apply**: it replaces the current appearance for everyone right away. **More**
has **New profile**, **Save to profile**, **Duplicate** and **Delete**.

## Import and export

**Export appearance** downloads the current appearance as a JSON file.
**Import appearance** reads such a file, for example from another NeoDesk
server, and replaces the current appearance for everyone right away.

## Reset

**Reset appearance…** under **Danger zone** gives everyone the built-in look
and name again. It removes the theme and colours, fonts, backgrounds, custom
CSS, name and logo, footer, sign-in page and download page settings. Saved
appearances, uploaded pictures and fonts, and the client app branding stay. It
can't be undone.

`neodesk branding` does the same from the command line; see
[neodesk branding](/docs/command-line/reference/branding).
