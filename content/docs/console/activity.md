---
title: Activity and audit log
description: The audit log, the server's own events, the security checks, reports, app usage and billing, and who can see them.
order: 8
icon: history
---

This page covers what the console and the server recorded: who did what, what the server logged itself, which security checks the server passes, reports you can generate and keep, which apps are used on devices, and billing. They are under **Manage** in the menu: **Reports and log** has **Reports**, **Audit log** and **Server events**, **Monitoring** has **Security checks** and **App usage**, and **Billing** is an entry of its own.

## Who can see it

**Audit log**, **Security checks**, **Reports** and **App usage** need permission to view the audit log. By default Super admin, Server admin, Global admin and Viewer accounts have it; Remote operator accounts don't. **Billing** needs permission to view billing, which Super admin and Global admin accounts have by default. An administrator can change both, and can hide whole sections from an account; see [Users and roles](/docs/people/users-and-roles).

## Audit log {alias=security-and-audit,your-sessions}

The audit log has three tabs: **Audit log** and **Server events** under **Manage**, **Reports and log**, and **Log forwarding** under **Settings**, **Integrations & mail**. Each tab loads when you first open it. The audit log loads again every 30 seconds while it is on screen, and **Refresh** on the first two tabs loads them at once.

![The audit log narrowed to Settings and server: new SIEM targets, the email settings and the longer retention, each with its time](shot:security-audit)

### Audit log tab

Every action people took in this console: sign-ins, bans, approvals, and changes to devices, people and settings.

| Column | Shows |
|---|---|
| **When** | Date and time, to the second |
| **Who** | The account that did it |
| **Action** | What was done, for example "Signed in" or "Device groups changed" |
| **Device** | The device's ID, when the action was about one |
| **Details** | More about the action. Long details are cut after two lines; **Show all** opens them |
| **IP address** | The address the request came from |

Type into **Search by person, action, device or details** to find entries, or narrow the list with **Show**:

- **All actions**
- **Bans and unbans**
- **Sign-ins and sessions**
- **Failed sign-ins**
- **Devices and enrollment**
- **People and roles**
- **Settings and server**

The tab loads the newest 2,000 entries and shows 50 per page. The search and the filter go into the address bar, so you can share or bookmark a filtered view.

**Export CSV** downloads every entry that matches the search and the filter, not only the 2,000 the tab loads, as `audit-log-2026-12-02.csv`, named by the day in the server's time zone. The file has the columns `id`, `time`, `username`, `name`, `action`, `details` and `ip_address`, with times in UTC as in the API (`2026-12-02T14:03:05.123Z`). The export is an entry of the audit log itself, with how many entries went out.

The console replaces passwords, secrets, tokens and keys in the details with three stars before it stores them. Each entry is sealed into a [hash chain](#hash-chain) as it is written, and entries older than the [retention](#retention) are deleted, after 90 days unless you change it.

#### What an account limited to some devices sees

An account that [sees only some devices](/docs/people/users-and-roles#which-devices-a-user-sees) gets the entries about its devices, its own actions and the entries about its account. This holds for the audit log, the server events, the export, the reports, the API and the command line. The counts are of those entries too.

- Who connected to one of its devices is shown in full. A session from one of its devices to another one is shown only when the account made it.
- An entry about several devices at once is hidden, and so are the entries of a deleted device, unless the account wrote them.
- Entries from before the update to 4.3.2 name their device in the text only. They show only to accounts that see all devices.

### Server events

Events the server records itself, 25 per page. **Show** narrows them to one kind: **Failed sign-ins**, **Sign-ins**, **Device banned**, **Device unbanned**, **Address blocked**, **Device approved**, **Configuration changed** or **API key created**. The columns are **When**, **Action**, **Actor**, **Target** and **Details**.

**Actor** names who acted: the account, for an action taken in the console, else the account or API key that called the server, else the address the request came from, as for a sign-in or a device.

When an administrator of a computer [allows your server full rights there](/docs/console/fleet-tasks#who-allowed-the-server) or takes that back, the computer reports it and it is listed here too.

The server keeps these events in its database, so they stay across restarts, and deletes them after the same [retention](#retention) as the audit log. Above the table, a chart shows events per day for the last 14 days once the events reach back that far; until then one sentence says which range they cover.

Your own sign-ins to the console are on [Your account](/docs/people/your-account), under **Signed-in devices**.

### Forwarding

How long the audit log and the server events are kept, the check of the audit log's hash chain, when NeoDesk tells of [unusual activity](#unusual-activity), and the SIEM targets that get a copy of every entry. The menu shows it as **Settings**, **Integrations & mail**, **Log forwarding** to accounts that may view the audit log and change the server's configuration. **Retention** and **Hash chain** show for everyone who may view the audit log and opens the page's address; changing the retention, **Unusual activity** and **SIEM targets** need permission to change the server's configuration, which Super admin and Server admin accounts have by default.

![The Log forwarding tab: the audit log kept for 365 days, a whole hash chain with the last entry's number and hash, and SIEM targets over TLS, TCP and UDP](shot:audit-forwarding)

#### Retention

**Keep the audit log and server events for** sets one retention for both: 0 to 3650 days, 90 by default. With 0 they stay until someone deletes them. Once an hour the server deletes what is older. It deletes the oldest entries only and keeps the number and hash of the last one it deleted, so the hash chain stays checkable. A change writes the audit entry "Audit retention changed".

The retention covers the audit log and the server events only. Connection records, app usage and the other records keep their own limits; see [How long records are kept](/docs/operations/monitoring#how-long-records-are-kept).

With the command line:

```bash
neodesk audit retention
neodesk audit retention-set --days 365
```

`neodesk audit retention-set --days 0` keeps everything.

#### Hash chain

Every audit entry is sealed as it is written: it gets the next chain number, the hash of the entry before it, and its own SHA-256 hash over its content and that hash. If someone changes or removes an entry in the database, the entries no longer fit together, and the check finds the first one that doesn't. Entries that reached the database another way, such as from an older backup, are sealed in the order of their ID the next time the server writes one.

**Check the audit log** needs the permission **Check the audit log's hash chain**, which the admin roles have. It walks the chain from the oldest entry the retention left to the newest. When every entry fits, it says how many it checked and shows **Last entry's number** and **Last entry's hash**. Note both somewhere outside NeoDesk: a later check that passes the same number with the same hash proves the entries up to it weren't rewritten.

When an entry doesn't fit, **The hash chain is broken** names it by its ID and chain number, with the reason:

| Reason | What it means |
|---|---|
| Changed after it was sealed | The entry's content no longer matches its hash |
| The entry before it is missing or was replaced | An entry before it was removed, or the chain number skips one |
| Names another account | The entry names another account than it was written with. An account deleted since then doesn't count |
| The chain number repeats or goes back | The entry's chain number isn't after the one before it |

The hashes use no secret key, so someone who can write to the database could rewrite an entry and every hash after it. The check catches that only against a copy outside the database: the number and hash you noted, or the hashes a SIEM got with each entry. See [Forwarding to a SIEM](/docs/operations/siem-forwarding).

Each check writes the audit entry "Audit log checked" with its result. With the command line:

```bash
neodesk audit verify
```

A whole chain:

```text quoted
anchor.hash:
anchor.seq: 0
checked: 102
first_seq: 1
head.hash: 335fac18e814b69a534e151f850712df2be729d9180b82b63084e50b33a057bf
head.seq: 102
last_seq: 102
ok: true
sealed: 0
```

`head` is the newest entry, and `anchor` the last one the retention deleted, 0 while it has deleted none. After an [Erase account](/docs/people/users-and-roles#export-or-erase-a-persons-data), the entries it rewrote keep their place in the chain and are marked: the check counts them as `redacted` and checks their place, not their content, so the chain stays whole. A broken chain ends the command with exit code 6 and the sentence naming the entry, so a scheduled check can raise an alarm.

#### Unusual activity

NeoDesk tells the admins with the [security alerts](/docs/console/alerts-and-automation#security-alerts) and sends a security event to the integrations when:

| What happens | Default |
|---|---|
| An account uses a permission its role was only just raised to have | Within 15 minutes of the raise |
| An account opens sessions to many different devices | 20 devices within 15 minutes, told once an hour while it goes on |
| An account's first scheduled task goes to many devices | 25 devices |
| The audit log's hash chain is broken, or entries at its end are gone | The chain is checked every day, its end every hour |

Change the numbers when your work looks different, for example when one person updates a whole site in an evening. 0 switches one off. Accounts that made a scheduled task before the update that brought this don't count as new, and a run that a schedule starts doesn't count either. The daily check reads the whole log. Switch it off if you check the chain elsewhere.

With the command line:

```bash
neodesk audit detections
neodesk audit detections-set --sweep-device-count 40 --sweep-minutes 30
```

#### SIEM targets

Syslog receivers that get every audit entry and sign-in as it happens, over TLS, TCP or UDP, as JSON or CEF. See [Forwarding to a SIEM](/docs/operations/siem-forwarding).

## Security checks

The page has two tabs: **Security checks** and **Hardening**. Each loads when you first open it.

### Security checks tab

A list of checks, each **Passed** or **Failed**, with what to do about a failed one:

| Check | Passes when |
|---|---|
| **Server API uses TLS** | The server's API is encrypted |
| **No API key is older than 90 days** | Every API key is younger than 90 days |
| **Fewer than 10 failed sign-ins in 24 hours** | The server counted fewer than 10 |
| **Server blocklist is empty** | The server's blocklist has no entries |
| **Server audit log can be read** | The console could read the server's events |
| **Server blocklist can be read** | The console could read the blocklist |

Under the checks are the numbers behind them and whether each server connection is encrypted. **Unknown** means the server doesn't report it.

### Hardening

The hardening settings this server runs with, read from its configuration, each marked **On** or **Off** with its severity and area. There are two:

- **Panel Idle and Absolute Session Timeout** is always on. It says after how many minutes without a request, and how many minutes after sign-in, a console session ends (`SESSION_IDLE_TIMEOUT`, `SESSION_MAX_AGE`).
- **Concurrent Panel Session Limit per Account** is on while there is a limit of sessions per account, and names it. The limit comes from `SESSION_MAX_PER_USER` when that is set, else from **One session per account** under **Settings**, **Sign-in**. A new sign-in then ends the account's least recently used sessions beyond it.

See [Console, sessions and logs](/docs/operations/configuration#console-sessions-and-logs) to change them.

## Reports

**Reports** generates summaries of devices, app usage, security, tickets,
network checks, inventory and alerts for a period, offers them as JSON or CSV,
and keeps saved copies. Below the reports are the same **Trends** charts as on
[the home page](/docs/console/overview#trends). See [Reports](/docs/console/reports).

## App usage

**App usage** shows which apps people use on each device and for how long. The data comes from devices that run the NeoDesk agent with activity tracking turned on; each one reports once a day.

![App usage with daily reports per device: active time, idle time and app sessions](shot:activity)

Find reports with **Search by device name or ID**, a date range with **From** and **To**, or **Last 7 days**, **Last 30 days** and **All dates**. The table lists one row per daily report, newest first, with **Device**, **Report date**, **Active time**, **Idle time** and **App sessions**. **Details** opens the device's time per app and its latest app sessions for the chosen dates.

Under the list the page adds the reports up: **Active and idle time** says how much of the recorded time was active, and **Most used apps** lists the apps with the most time over all devices.

The console deletes app usage data older than 90 days.

## Billing {alias=billable-sessions}

**Billing** shows only for accounts that may view billing. It has three tabs:
**Packages** holds the support packages and the device groups they are
assigned to, **Sessions** lists every billed remote session, and **Reports**
shows the sessions still waiting for a work report and how much included time
each assignment has used this month. See [Billing](/docs/console/billing).
