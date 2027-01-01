---
title: Routen ohne Befehl
description: Die Routen der Konsole, die die Kommandozeile auslässt, nach dem Grund: für Geräte und Clients, Seiten der Konsole, Anmeldung und alte Adressen.
order: 100
quoted: true
---

Die Gründe stehen hier auf Englisch, wie der Generator der Kommandozeile sie schreibt.

Every route of the console has a command, or is here with the reason. `neodesk api` still sends any request.

A decision about one device on the Device verification page, made next to its status.

- `POST /api/panel/attestation/{device_id}/recheck`
- `PUT /api/panel/attestation/{device_id}`

A page or file of the web console: open it in a browser.

- `GET /_ui/immutable/{rest...}`
- `GET /app`
- `GET /app/{rest...}`
- `GET /branding/favicon.svg`
- `GET /console-boot.js`
- `GET /css/branding.css`
- `GET /css/theme.css`
- `GET /generator`
- `GET /remote-cdap/{device_id}`
- `GET /remote-dashboard`
- `GET /remote-desktop/{device_id}`
- `GET /tenants`
- `GET /{rest...}`

An upload for the web console's editor (pictures, fonts, chat files); use the console.

- `POST /api/chat/upload`
- `POST /api/settings/branding/upload-background`
- `POST /api/settings/branding/upload-logo`
- `POST /api/settings/fonts/upload`

Called by NeoDesk agents and clients with a device token, not by people.

- `GET /api/nd/attestation-challenge`
- `POST /api/nd/attestation-challenge`
- `DELETE /api/nd/help-requests/{id}`
- `GET /api/dataguard/dlp-policies`
- `GET /api/files/file-transfer/{id}`
- `GET /api/inventory/inventory/{id}`
- `GET /api/nd`
- `GET /api/nd/chat/history`
- `GET /api/nd/device-policy`
- `GET /api/nd/dlp-policies`
- `GET /api/nd/file-transfer/{id}`
- `GET /api/nd/help-requests`
- `GET /api/nd/inventory/{id}`
- `GET /api/nd/notifications`
- `GET /api/nd/operator-info`
- `GET /api/nd/operator/devices`
- `GET /api/nd/operator/sessions`
- `GET /api/nd/recording-rule`
- `GET /api/nd/register-status`
- `GET /api/nd/resource-policy`
- `GET /api/nd/server-info`
- `GET /api/nd/{id}`
- `GET /api/nd/{id}/top`
- `GET /api/tickets/nd`
- `GET /api/tickets/nd/{id}`
- `POST /api/record`
- `POST /api/tickets/nd/{id}/comments`
- `GET /api/tickets/nd/{id}/attachments/{aid}`
- `POST /api/tickets/nd/{id}/read`
- `POST /api/activity/activity`
- `POST /api/dataguard/dlp-events`
- `POST /api/files/file-transfer`
- `POST /api/inventory/inventory`
- `POST /api/inventory/telemetry`
- `POST /api/nd/activity`
- `POST /api/nd/attestation`
- `POST /api/nd/chat/send`
- `POST /api/nd/dlp-events`
- `POST /api/nd/dlp-policies/report`
- `POST /api/nd/enroll`
- `POST /api/nd/file-transfer`
- `POST /api/nd/fleet/software`
- `POST /api/nd/fleet/task-result`
- `POST /api/nd/heartbeat`
- `POST /api/nd/help-request`
- `POST /api/nd/help-requests/{id}/accept`
- `POST /api/nd/help-requests/{id}/resolve`
- `POST /api/nd/inventory`
- `POST /api/nd/notifications/read-all`
- `POST /api/nd/notifications/{id}/read`
- `POST /api/nd/operator/login`
- `POST /api/nd/operator/sessions`
- `POST /api/nd/register`
- `POST /api/nd/register-request`
- `POST /api/nd/remote-agent-token`
- `POST /api/nd/scaling/relay-heartbeat`
- `POST /api/nd/telemetry`
- `POST /api/nd/unattended/caller`
- `POST /api/nd/session/caller`
- `POST /api/nd/shell/caller`
- `POST /api/nd/resource-policy/report`
- `POST /api/nd/resource-policy/events`
- `POST /api/tickets/nd`

Called by the browser viewer of a guest link, which has no console account.

- `GET /api/recordings/guest/rule`
- `POST /api/recordings/guest`

Called by the chat window of NeoDesk Desktop and NeoDesk Companion with its device token, not by people.

- `POST /api/chat/device/files`
- `GET /api/chat/device/files/{file_id}`
- `GET /api/chat/device/helper/picture`

First-run VM appliance setup happens in the browser before any account or API token exists.

- `GET /api/setup/status`

First-run VM appliance setup happens in the browser with the VM screen setup code before any API token exists.

- `POST /api/setup`

For the sign-in page: whether SAML and password sign-in are on.

- `GET /api/auth/saml/status`

Health probe alias for GET /health; use neodesk server health instead.

- `GET /api/health`

Making API tokens needs a browser session: a token never makes another token.

- `POST /api/panel/api-tokens`

NeoDesk Desktop asks for a mail when the device it restarts is back online, with its own sign-in.

- `POST /api/restart-notice`

NeoDesk Desktop's sign-in is allowed or denied by a person in the browser, on the page the app opens; the console refuses API tokens there.

- `GET /api/device-login/{id}`
- `POST /api/device-login/{id}/approve`
- `POST /api/device-login/{id}/deny`

Part of the remote viewer, which runs in the browser.

- `GET /api/remote/desk`
- `GET /api/remote/session/{device_id}`
- `GET /api/remote/viewer/{device_id}`
- `POST /api/mesh/devices/{id}/desktop`

Passkeys are made and used in the browser (WebAuthn); API tokens cannot use them.

- `GET /api/auth/passkeys`
- `POST /api/auth/passkeys/register/options`
- `POST /api/auth/passkeys/register`
- `PATCH /api/auth/passkeys/{id}`
- `DELETE /api/auth/passkeys/{id}`
- `POST /api/auth/passkeys/signin/options`
- `POST /api/auth/passkeys/signin`
- `POST /api/auth/passkeys/confirm/options`
- `POST /api/auth/passkeys/confirm`

Public webhook receiver called by external ticket systems (e.g. Zammad) and authenticated by HMAC signature over the raw body.

- `POST /api/integrations/ticket-sync/webhook/{id}`

Restarts the VM appliance in a browser session after confirming the signed-in admin's password.

- `POST /api/settings/updates/appliance/os/restart`

Rolls back the VM appliance or Docker Compose install in a browser session after confirming the signed-in admin's password.

- `POST /api/settings/updates/appliance/go-back`

SCIM 2.0 provisioning, for identity providers such as Entra ID and Okta with a SCIM token; API tokens of the command line don't reach it.

- `GET /scim/v2/ServiceProviderConfig`
- `GET /scim/v2/ResourceTypes`
- `GET /scim/v2/Schemas`
- `GET /scim/v2/Users`
- `POST /scim/v2/Users`
- `GET /scim/v2/Users/{id}`
- `PUT /scim/v2/Users/{id}`
- `PATCH /scim/v2/Users/{id}`
- `DELETE /scim/v2/Users/{id}`
- `GET /scim/v2/Groups`
- `POST /scim/v2/Groups`
- `GET /scim/v2/Groups/{id}`
- `PUT /scim/v2/Groups/{id}`
- `PATCH /scim/v2/Groups/{id}`
- `DELETE /scim/v2/Groups/{id}`

Saved sign-in is used by a person in the browser viewer for the session it holds; the console refuses API tokens there.

- `POST /api/devices/{id}/signin/use`

Showing a device password needs a person in the console who proves themselves with a second factor; scripts and tokens never get it.

- `POST /api/devices/{id}/password/reveal`

Sign in as happens in a browser, with the admin's password: API tokens and the command line cannot view NeoDesk as another account.

- `GET /api/users/{id}/impersonation`
- `POST /api/users/{id}/impersonate`
- `GET /api/impersonation`
- `POST /api/impersonation/extend`
- `POST /api/impersonation/stop`

Signing in and out, second factors, passwords and sessions happen in the browser; API tokens cannot use them.

- `GET /api/auth/login-page`
- `GET /api/auth/oidc/authorize`
- `GET /api/auth/oidc/callback`
- `GET /api/auth/oidc/session`
- `GET /api/auth/oidc/status`
- `GET /api/auth/sessions`
- `GET /api/auth/totp/status`
- `GET /api/oidc/callback`
- `GET /api/settings/two-factor`
- `GET /logout`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `POST /api/auth/password`
- `POST /api/auth/totp/disable`
- `POST /api/auth/totp/enable`
- `POST /api/auth/totp/recovery-codes`
- `POST /api/auth/totp/required/enable`
- `POST /api/auth/totp/required/setup`
- `POST /api/auth/password/required`
- `POST /api/auth/totp/setup`
- `POST /api/auth/totp/verify`
- `POST /logout`
- `PUT /api/settings/two-factor`

Starts a SAML sign-in in the browser, which the identity provider sends back.

- `GET /api/auth/saml/login`

Starts a SAML test sign-in in the browser; settings saml-test shows the result.

- `GET /api/auth/saml/test`

Starts a VM appliance update in a browser session after confirming the signed-in admin's password or second factor.

- `POST /api/settings/updates/appliance/install`

Switches VM appliance SSH access on or off in a browser session after confirming the signed-in admin's password.

- `PUT /api/settings/updates/appliance/ssh`

The HTML of a mail for the settings page's preview; on the command line, settings mail-send-me sends the mail.

- `GET /api/settings/email/previews/{kind}`

The RustDesk client API: desktop clients call it with their own sign-in.

- `ALL /api/currentUser`
- `ALL /api/peers/list`
- `DELETE /api/strategies/{guid}`
- `GET /api/ab`
- `GET /api/ab/personal`
- `GET /api/ab/tags`
- `GET /api/audit`
- `GET /api/audit/alarm`
- `GET /api/audit/conn`
- `GET /api/audit/file`
- `GET /api/device-group`
- `GET /api/device-group/accessible`
- `GET /api/group`
- `GET /api/group/get`
- `GET /api/login-options`
- `GET /api/peer-key/{id}`
- `GET /api/peers`
- `GET /api/server-key`
- `GET /api/server-key/fingerprint`
- `GET /api/software`
- `GET /api/software/client-download-link`
- `GET /api/strategies`
- `GET /api/strategies/{guid}`
- `GET /api/telemetry/key`
- `POST /api/device-password/answer`
- `GET /api/user-groups`
- `GET /api/user/group`
- `POST /api/ab`
- `POST /api/ab/personal`
- `POST /api/audit/alarm`
- `POST /api/audit/conn`
- `POST /api/audit/file`
- `POST /api/device-group`
- `POST /api/group/get`
- `POST /api/heartbeat`
- `POST /api/login`
- `POST /api/logout`
- `POST /api/strategies`
- `POST /api/strategies/assign`
- `POST /api/devices/{guid}/assign`
- `POST /api/sysinfo`
- `POST /api/sysinfo_ver`
- `POST /api/user-groups`
- `PUT /api/strategies/{guid}/status`
- `DELETE /api/ab/peer/{guid}`
- `DELETE /api/ab/tag/{guid}`
- `POST /api/ab/peer/add/{guid}`
- `POST /api/ab/peers`
- `POST /api/ab/settings`
- `POST /api/ab/shared/profiles`
- `POST /api/ab/tag/add/{guid}`
- `POST /api/ab/tags/{guid}`
- `PUT /api/ab/peer/update/{guid}`
- `PUT /api/ab/tag/rename/{guid}`
- `PUT /api/ab/tag/update/{guid}`

The browser viewer asks to be told when the device it restarts is back online; it belongs to the session that sends the restart.

- `POST /api/devices/{id}/restart-notice`

The browser viewer starts its recording here while it records a session; use the console.

- `POST /api/recordings`
- `POST /api/recordings/{id}/end`
- `PUT /api/recordings/{id}/upload/{pos}`

The browser viewer's answer to a device's password question; it needs the device's question from an open session.

- `POST /api/devices/{id}/connect-password/answer`

The client API: the apps call it with their own sign-in.

- `GET /api/peers/{id}`

The console's SAML metadata, for the identity provider to read.

- `GET /api/auth/saml/metadata`

The controlled device reports its stretches without input for billing; only the NeoDesk client sends it, checked by the device id and uuid.

- `POST /api/billing/activity`

The invite page the person who got a link opens in a browser, not an admin's command.

- `GET /join/{code}`

The one-click unsubscribe of a notification mail, for its reader and their mail client.

- `POST /mail/unsubscribe`

The overview's dashboard layout of the web console: it only changes what the console's overview shows in a browser.

- `GET /api/dashboards`
- `PUT /api/dashboards`
- `DELETE /api/dashboards`
- `PUT /api/dashboards/shared`

The page of the link in a notification mail, for its reader, who has no account.

- `GET /mail/unsubscribe`

The player's address in the web console; use recordings download.

- `GET /api/recordings/{id}/media`

The public page a confirmation mail links to, without a session.

- `POST /api/auth/email-change/lookup`
- `POST /api/auth/email-change/confirm`

The repair restarts the server and asks for the password or second factor of the person. On the server, neodesk-server repair-database does the same.

- `POST /api/settings/database/repair`

The same route at the /api/nd address the old console also served; the command line uses the main address.

- `GET /api/nd/api/nd/attestation-challenge`
- `POST /api/nd/api/nd/attestation-challenge`
- `POST /api/nd/api/panel/attestation/{device_id}/recheck`
- `PUT /api/nd/api/panel/attestation/{device_id}`
- `DELETE /api/nd/api/panel/fleet/resources/{org_id}/{resource_id}`
- `DELETE /api/nd/api/panel/fleet/tasks/{task_id}`
- `DELETE /api/nd/api/panel/fleet/workflows/{workflow_id}`
- `DELETE /api/nd/api/panel/policies/{org_id}/connection`
- `DELETE /api/nd/api/panel/policies/{org_id}/features`
- `DELETE /api/nd/api/panel/policies/{org_id}/network`
- `DELETE /api/nd/api/panel/policies/{org_id}/security`
- `DELETE /api/nd/api/panel/policies/{org_id}/update`
- `DELETE /api/nd/api/panel/resource-control/policies/{device_id}/{kind}`
- `DELETE /api/nd/api/panel/scaling/relays/{node_id}`
- `DELETE /api/nd/api/panel/scaling/rules/{rule_id}`
- `DELETE /api/nd/api/registrations/{id}`
- `DELETE /api/nd/policies/{id}`
- `GET /api/nd/api/enrollment/history`
- `GET /api/nd/api/enrollment/pending`
- `GET /api/nd/api/help/requests`
- `GET /api/nd/api/nd/device-policy`
- `GET /api/nd/api/nd/resource-policy`
- `GET /api/nd/api/panel/attestation`
- `GET /api/nd/api/panel/attestation/{device_id}`
- `GET /api/nd/api/panel/fleet/availability`
- `GET /api/nd/api/panel/fleet/organizations`
- `GET /api/nd/api/panel/fleet/compliance`
- `GET /api/nd/api/panel/fleet/compliance/{device_id}`
- `GET /api/nd/api/panel/fleet/resources/{org_id}`
- `GET /api/nd/api/panel/fleet/tasks`
- `GET /api/nd/api/panel/fleet/tasks/{task_id}`
- `GET /api/nd/api/panel/fleet/tasks/{task_id}/output`
- `GET /api/nd/api/panel/fleet/workflows`
- `GET /api/nd/api/panel/fleet/workflows/{workflow_id}`
- `GET /api/nd/api/panel/fleet/workflows/{workflow_id}/history`
- `GET /api/nd/api/panel/policies/{org_id}`
- `GET /api/nd/api/panel/policies/{org_id}/audit`
- `GET /api/nd/api/panel/policies/{org_id}/effective/{device_id}`
- `GET /api/nd/api/panel/policies/{org_id}/resolved`
- `GET /api/nd/api/panel/resource-control/compliance`
- `GET /api/nd/api/panel/resource-control/devices`
- `GET /api/nd/api/panel/resource-control/org-policy`
- `GET /api/nd/api/panel/resource-control/policies/{device_id}`
- `GET /api/nd/api/panel/scaling/capacity`
- `GET /api/nd/api/panel/scaling/relays`
- `GET /api/nd/api/panel/scaling/relays/{node_id}`
- `GET /api/nd/api/panel/scaling/relays/{node_id}/health`
- `GET /api/nd/api/panel/scaling/relays/{node_id}/metrics`
- `GET /api/nd/api/panel/scaling/rules`
- `GET /api/nd/api/registrations`
- `GET /api/nd/api/registrations/count`
- `GET /api/nd/api/registrations/enrollment-ui`
- `GET /api/nd/api/registrations/{id}`
- `GET /api/nd/events`
- `GET /api/nd/policies`
- `GET /api/nd/policies/{id}`
- `GET /api/nd/stats`
- `PATCH /api/nd/policies/{id}`
- `POST /api/nd/api/enrollment/approve/{id}`
- `POST /api/nd/api/enrollment/clear-rejection/{id}`
- `POST /api/nd/api/enrollment/reject/{id}`
- `POST /api/nd/api/help/requests/{id}/accept`
- `POST /api/nd/api/help/requests/{id}/resolve`
- `POST /api/nd/api/nd/attestation`
- `POST /api/nd/api/nd/fleet/software`
- `POST /api/nd/api/nd/fleet/task-result`
- `POST /api/nd/api/nd/scaling/relay-heartbeat`
- `POST /api/nd/api/panel/fleet/compliance/{device_id}/remediate`
- `POST /api/nd/api/panel/fleet/compliance/{device_id}/scan`
- `POST /api/nd/api/panel/fleet/resources/{org_id}`
- `POST /api/nd/api/panel/fleet/tasks`
- `POST /api/nd/api/panel/fleet/tasks/{task_id}/retry`
- `POST /api/nd/api/panel/fleet/tasks/{task_id}/run`
- `POST /api/nd/api/panel/fleet/tasks/{task_id}/cancel`
- `POST /api/nd/api/panel/fleet/workflows`
- `POST /api/nd/api/panel/fleet/workflows/{workflow_id}/execute`
- `POST /api/nd/api/panel/resource-control/policies/{device_id}/disks`
- `POST /api/nd/api/panel/resource-control/policies/{device_id}/monitors`
- `POST /api/nd/api/panel/resource-control/policies/{device_id}/optical`
- `POST /api/nd/api/panel/resource-control/policies/{device_id}/quotas`
- `POST /api/nd/api/panel/resource-control/policies/{device_id}/usb`
- `POST /api/nd/api/panel/scaling/relays`
- `POST /api/nd/api/panel/scaling/rules`
- `POST /api/nd/policies`
- `POST /api/nd/api/nd/resource-policy/report`
- `POST /api/nd/api/nd/resource-policy/events`
- `PUT /api/nd/api/panel/fleet/resources/{org_id}/{resource_id}`
- `PUT /api/nd/api/panel/fleet/tasks/{task_id}`
- `PUT /api/nd/api/panel/fleet/workflows/{workflow_id}`
- `PUT /api/nd/api/panel/policies/{org_id}/connection`
- `PUT /api/nd/api/panel/policies/{org_id}/features`
- `PUT /api/nd/api/panel/policies/{org_id}/network`
- `PUT /api/nd/api/panel/policies/{org_id}/security`
- `PUT /api/nd/api/panel/policies/{org_id}/update`
- `PUT /api/nd/api/panel/resource-control/org-policy`
- `PUT /api/nd/api/panel/scaling/relays/{node_id}`
- `PUT /api/nd/api/panel/scaling/rules/{rule_id}`
- `PUT /api/nd/api/registrations/{id}/approve`
- `PUT /api/nd/api/registrations/{id}/reject`

The signed-in account's own accessibility settings for the web console (motion, contrast, links, font, shortcuts, live updates): they only change how the console looks in a browser.

- `GET /api/accessibility`
- `PUT /api/accessibility`

The signed-in account's own address on Your account; an API token can't change its own account.

- `GET /api/users/me/email`
- `POST /api/users/me/email`
- `DELETE /api/users/me/email-change`
- `POST /api/users/me/email-change/resend`

Uploads a signed offline VM appliance tar bundle in a browser session after confirming the signed-in admin's password.

- `POST /api/settings/updates/appliance/upload`

Used by the person who got a link or the device that joins with it, not by an admin.

- `GET /api/d/{public_id}/download/{platform}/{arch}/{format}`
- `GET /api/d/{public_id}/manifest`
- `GET /api/d/{public_id}/page`
- `GET /api/guest/access-links/peers`
- `GET /api/guest/access-links/validate`
- `GET /api/onboard/public/{code}`
- `GET /api/onboard/public/{code}/download`
- `GET /api/onboard/public/{code}/state`
- `GET /api/public/server-attestation`
- `GET /api/remote/guest-info`
- `GET /api/remote/login-info`
- `GET /api/support/session`
- `GET /join/{code}/install.sh`
- `GET /join/{code}/install.ps1`
- `GET /register-status`
- `GET /s/{code}/run.sh`
- `POST /api/guest/mesh/devices/{id}/desktop`
- `POST /api/invitations/lookup`
- `POST /api/invitations/redeem`
- `POST /api/onboard/join`
- `POST /api/support/redeem`
- `POST /api/support/session/caller`
- `POST /api/support/session/consent`
- `POST /api/support/session/device`
- `POST /api/support/session/end`
- `POST /api/support/session/password`
- `POST /register-request`
- `GET /api/support/session/feedback`
- `POST /api/support/session/feedback`
- `GET /downloads/companion/{tag}/{name}`

Used by the person who got a link or the device that joins with it, not by an admin. The address from before the NeoDesk Companion rename; links people kept still name it.

- `GET /downloads/generic-agent/{tag}/{name}`

Used by the person who got an invite or a password reset link, not by an admin.

- `POST /api/auth/password-link/lookup`
- `POST /api/auth/password-link/redeem`

Used by the remote viewer while it waits for the person at a quick support computer, not by an admin.

- `POST /api/support/devices/{id}/caller`

Used by the sign-in page for Forgot password, not by an admin.

- `GET /api/auth/password-reset/available`
- `POST /api/auth/password-reset/request`

What the web console loads for its own pages and layout.

- `GET /api/console/bootstrap`
- `GET /api/console/strings/{code}`
- `GET /api/desktop/layout`
- `GET /api/desktop/wallpapers`
- `GET /api/settings/appearance`
- `GET /api/settings/themes`
- `GET /api/ui-shell`
- `POST /api/desktop/layout`
- `POST /api/ui-shell`

Where the identity provider posts its answer from the browser.

- `POST /api/auth/saml/acs`

Your own account's sessions: API tokens cannot end them (a stolen token must not sign its owner out). Signed-in devices in the account menu does it; sessions end does it for other accounts.

- `DELETE /api/users/me/sessions/{id}`
- `POST /api/users/me/sessions/end-others`

Your own profile picture: remove it in the console. API tokens cannot change their account's profile.

- `DELETE /api/users/me/avatar`

Your own profile picture: upload it in the console. API tokens cannot change their account's profile.

- `PUT /api/users/me/avatar`

Your own profile: change it in the console. API tokens cannot change their account's profile.

- `PUT /api/users/me/profile`
