---
title: Single sign-on with OIDC
description: Let people sign in to the console through an OpenID Connect identity provider, and give them roles from the groups the provider sends.
order: 5
icon: verified_user
---

With single sign-on turned on, the sign-in page gets a button that sends people to your OpenID Connect identity provider, such as Keycloak, Okta, Azure AD or Google. After they sign in there, they come back to the console signed in. The first sign-in makes their account. For a SAML 2.0 provider, see [Single sign-on with SAML](/docs/people/saml); how to turn password sign-in off once single sign-on works is there too.

## Where it is set

Open **Settings**, **Sign-in**, **Single sign-on**. It is there for accounts with the **Change server settings** permission: Super admin, Administrator and Server admin by default. Server admins can read the settings; saving takes a Super admin or Administrator.

The page has four parts, **Single sign-on**, **Identity provider**, **Accounts** and **Roles**, with links to them at the top and a filter for the settings.

![Settings, Sign-in, Single sign-on, with the switch at the top, the note that single sign-on is off, and the first fields of the identity provider](shot:settings-sso)

The settings are saved in the server's database and apply to the next sign-in without a restart. People who are already signed in stay signed in.

## Register NeoDesk at the provider

1. At your provider, create an OpenID Connect application that signs in with the authorization code flow.
2. Enter this redirect address, with the address people use to open the console:

   ```text
   https://desk.example.com/api/auth/oidc/callback
   ```

   It must be exactly the same as **Redirect URL (callback)** in NeoDesk. The path `/api/oidc/callback` works too.
3. Copy the client ID and the client secret.
4. If you want roles from groups, have the provider put the person's groups into a claim, by default `groups`.

Open the console at that same address when you sign in. The browser carries a cookie from the start of the sign-in to its end, so a sign-in started at another address, such as the server's IP address, fails with "Invalid OIDC callback. Please try again." Behind a reverse proxy, use the public address (see [Reverse proxy and TLS](/docs/operations/reverse-proxy-tls)).

## Settings

**Turn on single sign-on** turns it on and off. The other fields show either way. Turning it on fills **Redirect URL (callback)** and **Console address** with the address you are using, when they are empty. **Auto-discovery**, the endpoints and **Allowed private OIDC networks** are under **Advanced options**, the claims under **Claims**.

| Setting | Meaning |
| --- | --- |
| **Button text** | The provider's name on the sign-in button. |
| **Button icon** | An icon before the text on the sign-in button, such as the provider's logo. See [Button icon](#button-icon). |
| **Issuer URL** | The provider's issuer address. With Auto-discovery the server finds the other addresses from it. |
| **Allowed private OIDC networks** | Under **Advanced options**. Addresses or ranges for a provider on a private network, one per row, such as `10.20.0.0/16`; **Add a network** adds a row. Without them the server does not contact providers at private addresses. Only private ranges are accepted, and providers on the server itself are never contacted. |
| **Client ID**, **Client Secret** | From the provider. A saved secret shows as dots; leave them to keep it. |
| **Redirect URL (callback)** | The redirect address registered at the provider. It must use http or https and end in `/api/auth/oidc/callback` or `/api/oidc/callback`. |
| **Console address** | The address people open the console at. The server sends the browser there to finish the sign-in. If it is empty, `PANEL_PUBLIC_URL` or `PUBLIC_URL` from the environment is used. |
| **Scopes** | Default `openid profile email`. |
| **Use PKCE (recommended)** | Adds PKCE to the sign-in. On for a single sign-on that was never saved; a saved one keeps the value it was saved with. |
| **Auto-discovery** | Under **Advanced options**. On by default. Turned off, it shows **Authorization endpoint**, **Token endpoint** and **Userinfo endpoint** to fill in by hand. |
| **Auto-create users** | On by default: the first sign-in makes an account. Off: only people who already have a single sign-on account here can sign in. |
| **Prefer single sign-on** | The sign-in page goes straight to the provider (see below). Off by default. |
| **User name claim** | Under **Claims**. The claim that becomes the account name. Default `preferred_username`. |
| **Email claim** | Default `email`. Stored with the account at every sign-in and shown in the **Email** column of the People page. When the provider sends no user name claim, a verified address decides which account the person gets (see [Which account a person gets](#which-account-a-person-gets)). |
| **Display name claim** | Default `name`. Stored with the account at every sign-in. |
| **Groups claim** | The claim with the person's groups. Default `groups`. |
| **Default role** | Under **Roles**. The choice lists every role of the server, from **Super admin** to **Pro license (client API only)**; see the [roles table](/docs/people/users-and-roles#roles). |
| **Groups to roles** | Groups and the role each gives (see below). |

To save with single sign-on on, the server needs a Client ID, a Redirect URL, and an Issuer URL or both the authorization and token endpoints.

::: warning
**Super admin** and **Administrator** have every permission. With one of them in **Default role**, everyone your provider lets through gets full control of the server.
:::

## Roles from groups

Under **Groups to roles**, click **Add a group** for each group. Type the group into the new row's **Group** field (**Group 1**, **Group 2** and so on) exactly as the provider sends it, letter case included, and pick the role its members get in **Role for group 1**, **Role for group 2** and so on. The roles are the same as in **Default role**. The groups claim can be a list, or text with the names separated by spaces or commas.

With groups in the map, the role comes from the groups: a person gets the role of the group that matches, even when the **Default role** has more rights. The **Default role** only counts for someone whose groups match none of the map. If several groups match, the role with the most rights wins: Super admin and Administrator, then Server admin and Global admin, then Remote operator, then Viewer. Guest link issuer and Pro license rank below Viewer here, so a group with one of them only decides when no other group matches. When two matching groups give roles of the same rank, such as Server admin and Global admin, the group that comes first in the map wins, the one in the upper row, whatever order the provider lists the groups in. A new account gets the resulting role.

The server stores the map as text, `group=role` entries separated by `|`, with the role's name from the [roles table](/docs/people/users-and-roles#roles). That is the form the API takes.

With a map filled in, the role is set again at every sign-in. Someone whose groups match none of the map gets the **Default role**, so a person removed from a group at the provider loses that group's role at the next sign-in. A role you choose on the **Users** page lasts only until then. Without a map, the **Default role** is only for new accounts, and a role you choose on the People page stays.

## Which account a person gets

An account belongs to one person. At the first sign-in the server links the account to the person by the provider's own ID for them, and from then on finds it by that link. The name and the address at the provider can change, the person keeps the account. Somebody else whose name or address fits a linked account is refused with "An administrator has to confirm your account before you can sign in."

For an account without a link, the name or the address decides.

When the provider sends the **User name claim**, that name decides.

Some providers send none, Google for example. Then the mail address decides, as long as the provider says that it is verified. The person gets the single sign-on account that has this address, whatever the account is called. A new account is named like the whole address.

The server stores the address with the account at every sign-in. As long as an account has none, its sign-in is refused with "An administrator has to confirm your account before you can sign in." To confirm it, open the account on the People page and enter the person's address under **Email**. With mail set up, the change counts once the link in the mail to the new address was opened.

### When a link has to go {#clear-a-link}

- **The provider made a person anew,** so they have a new ID there: open the account's page, choose **Clear single sign-on link…** and confirm. The next person whose name or address fits gets the account, and all its sessions end.
- **Somebody else gets the account:** enter their email address on it. The person before is signed out, and the new one is linked at the next sign-in.
- **A new person has the user name of a former colleague:** delete the old account, or give the person another name at the provider. As long as the old account exists, they are refused.
- **The provider gave everybody a new ID,** for example after a move to another provider: clear all links on the server.

On the server, the commands below take these options in place of `<account> <address>`: `--clear-link <account>` for one account, `--clear-link --all --dry-run` to see whom it concerns, and `--clear-link --all` for every account.

Several servers on one database need the same single sign-on settings, client ID included, since the link holds for that provider and client.

### Accounts with the same address, and the command on the server {#sign-on-address-command}

With [SCIM](/docs/people/scim), a person can have two accounts with the same address: one that SCIM made and one from single sign-on. They sign in to the one from single sign-on. When one of the two is disabled, the sign-in is refused. Keep the account from SCIM, because the provider deactivates the person through it. Two accounts from single sign-on with the same address are refused too.

When nobody can sign in to do that, or the server runs without its console, enter the address on the server.

Docker, installed with the script or with the compose file (run it in the folder with the compose file, `/opt/neodesk/docker` for the script), with the account's name for `<account>` and the person's mail address for `<address>`:

```bash
cd /opt/neodesk/docker
sudo docker compose exec -e DB_TYPE= -u neodesk neodesk neodesk-server signon-address <account> <address>
```

Linux:

```bash
sudo -u neodesk env NEODESK_ENV_FILE=/opt/NeoDeskConsole/.env /opt/neodesk/neodesk-server signon-address <account> <address>
```

Windows, in PowerShell as Administrator, with the same `<account>` and `<address>`:

```powershell
$env:NEODESK_ENV_FILE = 'C:\NeoDeskConsole\.env'
& C:\NeoDesk\neodesk-server.exe signon-address <account> <address>
```

Kubernetes:

```bash
kubectl -n neodesk exec deploy/neodesk -- neodesk-server signon-address <account> <address>
```

Without `<address>` the command prints the stored one. It works for accounts of OpenID Connect and SCIM and ends the console sessions and app sign-ins of `<account>`.

The [overview](/docs/console/overview#needs-attention) and the server's log at its start say how many accounts still need an address. Both do so once the first person has tried to sign in.

When many accounts have no address, for example after an update from a version before 3.6.0, enter the addresses of a whole mail domain at once. Start with the people at other domains, one by one with the command above. Then run the same command with `--domain <domain> --dry-run` instead of the account and the address. It shows the list and changes nothing. Without `--dry-run` it enters the addresses.

Every account without an address gets its name and the domain, such as `anna@example.com`. A wrong one can only be changed one account at a time. If no account has an address at the domain yet but others do, the command changes nothing, in case the domain is mistyped. When it is right, add `--new-domain`.

## What people see

The sign-in page shows the password form, then "or" and a button **Sign in with** followed by the **Button text**, or **Sign in with SSO** without one. After the provider, people land on the page they wanted to open, signed in. Accounts made this way carry the **SSO** tag on the People page and cannot sign in with a password. The console does not ask them for a [two-factor code](/docs/people/two-factor).

With **Prefer single sign-on**, the sign-in page says "Opening single sign-on…" and goes to the provider by itself, except:

- when the address is `/login?autoLaunch=0`,
- right after a failed single sign-on,
- for visitors from a private network address (10.x, 172.16.x to 172.31.x, 192.168.x, 127.x and their IPv6 counterparts).

Behind a reverse proxy the console sees the proxy's address unless it is told to trust the proxy. With a proxy on the same machine or on a private network, everyone then counts as local and the page never goes to the provider by itself. [Trusting the proxy](/docs/operations/reverse-proxy-tls#trusting-the-proxy) covers that. To see how the console counts you, open `/api/auth/oidc/status` on the console's address. For the page to go to the provider by itself, `enabled` and `prefer_sso` have to be `true` and `local_bypass` `false`.

**Prefer single sign-on** only changes the sign-in page. Password sign-in keeps working.

To stop one person from signing in by single sign-on, disable their account on the People page (see [Disable an account](/docs/people/users-and-roles#disable-an-account)). Deleting it is not enough while **Auto-create users** is on, because the next sign-in makes a new account.

## Button icon

**Button icon** puts an icon before the text on the sign-in button. Choose an SVG, PNG or WebP file of at most 64 kB. The button shows it 24 pixels high, so a square image works best. The row shows the button as it will look with the icon, and **Remove icon** takes the icon off again. The icon is saved with **Save changes**, like the other settings. Without one the button shows only its text.

The console keeps the image itself, so the sign-in page loads nothing from the provider. It checks what the file contains, not its name: anything that is not one of the three image types is refused, and so is an SVG with a script or an event handler. The icon only shows on the console's sign-in page, not in NeoDesk Desktop. In the API the setting is `button_icon`, a `data:` URL with base64 data; an empty value removes the icon.

The SAML button has a **Button icon** of its own, in the SAML settings.

## Single sign-on in the client {alias=single-sign-on-in-the-rustdesk-client}

The simplest way for single sign-on accounts into NeoDesk Desktop is **Sign in with NeoDesk**: it opens the console in the browser, the person signs in there through the provider and clicks **Allow**. That needs nothing more at the provider; see [Sign in through the browser](/docs/getting-started/connect-a-client#sign-in-through-the-browser).

With single sign-on on, the server also offers the provider itself to the client, named after the **Button text**, or SSO without one. In NeoDesk Desktop it is below the password form; **Sign in with NeoDesk** stays first. If the **Button text** is `NeoDesk`, the client shows the provider as `NeoDesk SSO`, so the two can't be mixed up. The client opens the provider in the computer's browser. After the sign-in there, the browser shows "Sign-in successful" and "You can close this window and return to RustDesk.", and the client is signed in.

The client uses the same settings, the same **Redirect URL** and the same accounts as the console, so you register nothing more at the provider. What it needs:

- The client has this server as its API server (see [Connect a RustDesk client](/docs/getting-started/connect-a-client)).
- The **Redirect URL** opens from the computer the client runs on. If the client keeps waiting after the sign-in at the provider, check that the browser reached that address and shows "Sign-in successful".
- The sign-in in the browser is finished within 10 minutes.

A refused sign-in shows "Sign-in failed" in the browser with the reason, such as "Your account was not found and auto-provisioning is disabled." The client does not ask for a two-factor code after single sign-on. A single sign-on account cannot sign in to the client with a password.

## Example with a generic provider

| Setting | Value |
| --- | --- |
| **Button text** | `Example ID` |
| **Issuer URL** | `https://sso.example.com` |
| **Client ID** | `neodesk` |
| **Redirect URL (callback)** | `https://desk.example.com/api/auth/oidc/callback` |
| **Console address** | `https://desk.example.com` |
| **Use PKCE (recommended)** | On |
| **Default role** | **Viewer** |

**Groups to roles**, for a provider that sends these names in `groups`:

| Group | Role for the group |
| --- | --- |
| `neodesk-admins` | **Global admin** |
| `neodesk-operators` | **Remote operator** |

## Test it

1. Click **Test discovery**. The server fetches the discovery document of the **Issuer URL** and lists the endpoints it found. It does not check the client ID or secret.
2. Click **Save changes** and confirm.
3. Stay signed in, open the sign-in page in a private browser window and click the new button.

| Message on the sign-in page | Meaning |
| --- | --- |
| Access was denied by the identity provider. | The provider refused, or the person cancelled. |
| Your account was not found and auto-registration is disabled. | **Auto-create users** is off and there is no single sign-on account of that name. |
| OIDC authentication failed. Please try again. | The server could not finish the sign-in with the provider, for example because of a wrong client secret, or because the provider took more than 15 seconds to answer the server's token request. |
| Invalid OIDC callback. Please try again. | The callback does not belong to a sign-in this browser started, or the sign-in at the provider took more than 10 minutes. |
| Single sign-on failed with an error. | The server could not start or finish the sign-in, for example because it cannot reach the provider. |
| This name belongs to an account that signs in with a password or through the directory, so single sign-on cannot sign you in. Ask an administrator. | A password or directory account with the same name already exists. Single sign-on never takes over such an account. |
| This account is disabled. Ask an administrator. | The account is disabled on the People page. |
| An administrator has to confirm your account before you can sign in. | The account has no mail address, or a different one, or two accounts from single sign-on have it, or the account is linked to another person. The server's log says which. See [Which account a person gets](#which-account-a-person-gets). |

When the provider sends the browser back, the console waits up to 30 seconds for the server to finish the sign-in with the provider. With no answer in that time, the browser shows a page that says only "OIDC callback proxy failed". Try again; when it keeps happening, the provider answers too slowly.
