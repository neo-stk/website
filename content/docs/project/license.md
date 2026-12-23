---
title: License
description: NeoDesk's license, the AGPL-3.0, what it costs and where to get support, the trademark note and the third-party notices.
order: 1
related: /docs/project/privacy
icon: gavel
---

NeoDesk is free software under the GNU Affero General Public License, version 3 (AGPL-3.0). The [LICENSE file](https://github.com/neo-stk/neodesk/blob/main/LICENSE) in the repository holds the full text, and [NOTICE.md](https://github.com/neo-stk/neodesk/blob/main/NOTICE.md) holds the notes this page sums up; where they differ from this page, the files count. None of them is legal advice.

NeoDesk is a modified version of BetterDesk by UNITRONIX, released under the AGPL-3.0. UNITRONIX holds the copyright in BetterDesk and the NeoDesk authors hold it in the modifications; NOTICE.md names both. NeoDesk is maintained by Linus Rath at [neo-stk/neodesk](https://github.com/neo-stk/neodesk).

## AGPL-3.0

- You may use, change and run NeoDesk, for personal or commercial purposes.
- If you change NeoDesk and run it as a network service, the AGPL requires you to make your changes available to the people who use that service.
- The AGPL-3.0 covers the whole project in the repository: the server and its console (`neodesk-server` and `web-ui`), the CDAP SDKs (`sdks`), the CDAP bridges (`bridges`) and the tooling.

### Which versions

The AGPL-3.0 applies to all commits on the development branch since June 2026. NOTICE.md names v3.4.0 as the first stable release under the AGPL-3.0, and releases v3.3.x and earlier remain under the Apache License 2.0, as published in their release artifacts. These are releases of the original project, from before NeoDesk.

NeoDesk's own releases in neo-stk/neodesk, from the release candidates of 3.6.0 to the stable 3.6.0 and later, are all under the AGPL-3.0; see [Updating](/docs/operations/updating#releases-so-far).

Third-party contributions that were merged earlier under other terms have been withdrawn and recreated by the maintainer under the AGPL-3.0 where applicable.

## Enterprise features and license keys

All of NeoDesk's source code is in the repository under the AGPL-3.0. That includes enterprise features: features a server switches on only with a license key. Their code is public and under the same license as everything else, and there is no second edition with closed code.

License keys are sold by the company that runs the project, named in the [imprint](https://neode.sk/imprint/). No key is on sale yet, and no server can open a feature that needs one.

Contributors sign a [Contributor License Agreement](https://github.com/neo-stk/cla/blob/main/CLA.md), so that their work can be licensed under other terms than the AGPL-3.0 too; see [Contributor licensing](/docs/development/contributing#contributor-licensing).

## Price and support

NeoDesk is free. There is no paid version, and every feature is in the release everyone gets.

Help with questions and bugs is free on the [NeoDesk Discord](https://discord.gg/nwERSawufr) and in the [discussions on GitHub](https://github.com/neo-stk/neodesk/discussions). Paid support and help with a setup are available on request: write to [support@neode.sk](mailto:support@neode.sk).

## Trademark

The names and logos of NeoDesk are not covered by the AGPL-3.0. The [trademark policy](https://github.com/neo-stk/neodesk/blob/main/TRADEMARKS.md) says what you may use them for: an unchanged official release keeps the name, a changed version needs another name and logo.

RustDesk is made by [Purslane Tech Pte. Ltd.](https://rustdesk.com/terms) NeoDesk is not affiliated with or endorsed by RustDesk or Purslane Tech. NeoDesk is an independent project that implements the RustDesk protocol for client compatibility. Its use of the name "RustDesk" is purely descriptive.

The RustDesk client is separate software under its own license.

## Clean-room notice

NOTICE.md states that the NeoDesk server (`neodesk-server`) is an independent, clean-room implementation of the RustDesk rendezvous and relay protocol, and contains no code derived from the RustDesk project. It also states that the protocol definitions (the `.proto` files) describe message formats for interoperability and are not derived from any copyrighted source code.

## Third-party notices

[THIRD_PARTY_NOTICES.md](https://github.com/neo-stk/neodesk/blob/main/THIRD_PARTY_NOTICES.md) in the repository lists the third-party material that ships with NeoDesk. A running console also serves the licenses of the code in its web app at `/licenses.txt`, for example `https://desk.example.com/licenses.txt`.
