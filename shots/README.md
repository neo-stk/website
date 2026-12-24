# The shots console

The console screenshots of the docs (`content/screenshots/`, described in
`../shots.json`) and of the home page (`public/img/hero-console-*`,
`devices-*`, `detail-*`, `overview-*`) come from a NeoDesk server built from
a checkout of neo-stk/neodesk, filled with made-up data of the sample
company Fernhill IT. To take them all again:

```sh
shots/console.sh up ../neodesk            # build and start the console
export ND_ADMIN_PASSWORD_FILE=~/.cache/neodesk-shots/admin_password
ND_DEVICE_TOKENS=~/.cache/neodesk-shots/devices node shots/data.ts
late="settings-email-tickets mailbox mailbox-log ticket-by-mail ticket-comment-menu cdap-devices cdap-device sites sites-node-session sites-connection-sessions sites-site-to-site sites-forwarded sites-connects-through saml-test-result"
node shots.ts $(node -e 'const m=process.argv[1].split(" ");console.log(require("./shots.json").shots.map(s=>s.name).filter(n=>!m.includes(n)).join(" "))' "$late")
node shots/home.ts
# After the others: the mail's ticket would show in their lists, the IoT devices in Home's count and the device list
node shots/data.ts 'tickets by mail'
docker exec -d ndshots sh -c 'node /nd/cdap.cjs /stack/secrets/admin_password >/stack/logs/cdap.log 2>&1'
node shots.ts settings-email-tickets mailbox mailbox-log ticket-by-mail ticket-comment-menu cdap-devices cdap-device
# The relay nodes last and in this order: each step adds to what the picture before it shows
node shots/data.ts 'relay nodes of the main office' && node shots.ts sites
node shots/data.ts 'relay nodes of the other sites' && node shots/data.ts 'computers at the sites'
node shots.ts sites-connection-sessions sites-site-to-site sites-forwarded sites-connects-through
node shots/data.ts 'running session' && node shots.ts sites-node-session
node shots/data.ts 'identity provider' && node shots.ts saml-test-result
shots/console.sh down
```

Run `shots.ts` with shot names, as above, or with the names of the shots you
want: a run without names deletes every screenshot that `shots.json` doesn't
list, and some pictures of the docs are not in it (see below).

- `console.sh up <server checkout>` builds the web console (`npm run build`
  in `web-ui`, with its `node_modules`), then the server and `devseed` with
  Go into `~/.cache/neodesk-shots` (`ND_SHOTS_BIN`), and starts the
  container `ndshots` from `node:22-bookworm-slim`. `instance.sh` runs in
  it: a fresh SQLite database, `devseed demo`, the renames of `pairs.txt`
  (`rename.cjs`, the demo names to Fernhill IT), and a device token for
  900100001, 900100002 and 900100017. A second container, `ndshots-https`,
  runs Caddy with `Caddyfile` in the same network, so the console answers as
  `https://desk.fernhill-it.de` on 127.0.0.1:25443. `shots.json` maps that
  name there (`resolve`), so pages and links show the sample company's
  address and nothing warns about HTTP. Two more hold the sample company's
  mail: `ndshots-mail` (GreenMail) the mailbox the console reads over IMAP,
  `ndshots-smtp` (Mailpit) the server it sends through, with STARTTLS and a
  certificate of a CA made for this run that only the console trusts.
  The console runs with `ND_DEV_MOCK_REMOTE=1`, so the browser viewer draws a
  desktop for a seeded computer and the remote viewer shots need no client
  (their `init` names the computer as the public demo does, for a Windows
  desktop).
- `data.ts` adds what the shots show through the console's API: the admin
  account's Formats (en-GB) and Clock (24-hour), so every shot reads as the
  docs' Formats rules ask whatever the browser's language, settings (time
  zone, public address, mail server), the imported NeoDesk Companion
  release, notification channels, webhooks, alert rules, network targets,
  fleet tasks, maintenance windows, device fields and their values, a custom
  role, sites, SIEM targets, recording rules, a saved report, the feedback
  form and four answers to it (quick support sessions played through the
  app's routes), tickets that computers opened through the client API with their
  device tokens, SAML with a made-up identity provider (`saml-idp.xml`, a
  public certificate only), two shared address books and a Pilot pin of the
  imported Companion release. Run it once on a fresh console;
  `node shots/data.ts <step> ...` runs only the named steps. The step
  `tickets by mail` (the mailbox Support, a ticket opened by mail with
  answers both ways) runs only when named, after the other shots.
- The relay node steps start four relay nodes and five test computers
  (`sites-e2e-peer` of the server's repository) in containers of their own, in
  one Docker network per site with the addresses the docs use (10.0.1.0/24,
  10.0.4.0/24 and 10.0.5.0/24), and relay sessions through them. The step
  `identity provider` runs Keycloak and sets the console's SAML up with it.
  `console.sh down` removes all of it.
- `cdap.cjs` runs in the console's container and keeps two IoT devices of
  Kestrel Freight on its IoT gateway, for the IoT device shots.
- `home.ts` takes the console pictures of the home page.

On a machine where other Docker networks come and go, Chromium drops its
connections (`ERR_NETWORK_CHANGED`). Run `shots.ts` and `home.ts` in
Playwright's image with `--network container:ndshots` then, and with a
`resolve` in `shots.json` that maps the console to `127.0.0.1:443`.

Every picture comes in light and dark from the same data and size. Look at
each new picture before you commit it.

## Not taken here

- App screens (`client-*`, `companion-*`, `quick-support-*-app`) and the
  home page's `hero-client-*`, `hero-companion-*` and `companion-*` are the
  screens neo-stk/neodesk-client's widget tests render: run
  `ND_SHOTS_DIR=<folder> flutter test test/nd/` there and copy them
  (`client-home-default` scaled to 1100 px for `hero-client`,
  `client-cm-bar` for `client-bar`, `client-quick-support-keep` for
  `companion-offer`, the top 880 px of `companion-home-unattended` for
  `companion-unattended`).
- `companion-notification` is the Windows notification of an unattended
  session, so no test can render it. It comes from the published NeoDesk
  Companion installed on a Windows 11 computer and joined to a console on
  HTTPS (over plain HTTP the Companion asks for Allow instead), with
  **Session approval** set to unattended for its organization. A staff
  account named Sam Keller connects from the browser viewer, and the
  notification is cut out of a screen capture along its edge, once with
  Windows in light mode and once in dark mode.

## Wazuh screenshots

Start a test Wazuh manager that the shots console can reach. Set
`ND_WAZUH_SHOT_API_URL` to its API address and `ND_WAZUH_SHOT_CA_FILE` to its
PEM CA certificate, then seed the sample connections with
`node shots/data.ts 'Wazuh connections'`.

In the console, edit **Fernhill IT security** and run setup with the test
manager's administrator login. Run **Test connection**, then **Install pack**.
If the pack is partly installed, add the displayed list declarations on the
manager and install again. Once the pack shows as installed, take the console
screenshots in both themes.

```bash
node shots.ts wazuh-connections wazuh-connection-test wazuh-pack wazuh-event-settings
```

Run the server repository's dashboard check to capture the panel grids in both
themes. Use a Python environment with Playwright and its Chromium installed.
The check sends sample events in batches through a real Wazuh manager and opens
each dashboard over the resulting alert time range.

```bash
WZ_DASH_PACK="$PWD/contrib/wazuh/pack" WZ_DASH_SCREENSHOTS=/tmp/neodesk-wazuh-shots \
  bash contrib/wazuh/dashboards/check.sh 4.14.11
```

Run the command with the default rule base. Copy both theme variants of
`overview-summary`, `sign-ins-and-accounts-summary` and
`security-events-summary` to `content/screenshots/`, dropping `-summary`
from their names.
