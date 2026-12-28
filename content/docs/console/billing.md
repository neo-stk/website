---
title: Billing
description: Support packages with included time each month, the device groups they are assigned to, billed remote sessions and the work reports written after them.
order: 8.4
icon: payments
related: /docs/console/settings/time, /docs/console/reports, /docs/people/organizations
---

**Billing** counts remote sessions against support packages. A package sets
how much support time a customer gets each month, in what steps sessions are
billed and what an hour beyond the included time costs. You assign the
package to a device group, and every remote session on a device of that group
counts against it. After a session, the operator can write a work report.

Open **Manage**, **Billing**. The page
has three tabs: **Packages**, **Sessions** and **Reports**. The console marks
billing as an early feature that may still change.

![The Packages tab of Billing with three support packages, their use this month and the package assignments below](shot:billing-packages)

## Who can use it

| Permission | What it allows | Roles that have it by default |
|---|---|---|
| **View billing** | Open **Billing** and read packages, assignments and sessions | Super admin, Global admin |
| **Manage billing packages and contracts** | Create, edit and delete packages, assign them, suspend assignments, change the billing settings | Super admin, Global admin |
| **Write work reports** | Write the work report of a session the account opened | Super admin, Global admin, Remote operator |
| **Export billing data** | Download sessions and work reports as CSV or PDF | Super admin, Global admin |

Writing the work report of another account's session also needs **Edit users**.
You change the permissions of a role on the
[Permissions](/docs/people/permissions) page.

## How sessions are counted

- **Which package applies.** When someone connects to a device, the server
  looks for an assignment in force: one for the device itself, then one for a
  device group the device is in, then one for the device's organization. The
  console assigns packages to device groups; assignments to a single device or
  an organization come from older data or the API. A package can't be assigned
  to a folder.
- **When a session counts.** The server starts counting once the relay has
  connected both sides, and stops when the relay connection ends. Sessions in
  the browser always go through the relay. NeoDesk Desktop or a RustDesk client
  that connects directly to the other computer, without the relay, isn't counted.
- **Billed time.** The rules under **Billing settings**, **Billed time** turn
  a session's time into billed minutes: idle stretches can be left out, short
  sessions can be free, and a session can have a minimum charge and a cap. A
  package can set its own value for each rule. Then each session is rounded up
  to the package's step, for example to whole 15 minutes.
- **Included time and overage.** A session first uses the included time left
  this month. What goes beyond it is overage, billed at the overage rate per
  hour. An assignment can have its own overage rate and an hourly rate for the
  included time; the session's amounts are counted with those, in the
  package's currency. A session's amount is its billed minutes times the rate
  per hour, divided by 60, rounded once to the currency's smallest unit; a
  month's total adds these rounded amounts. Amounts in different currencies
  are never added together.
- **Sessions at the same time.** Each included minute counts once. When two
  technicians help one customer for 60 minutes at the same time, that is 120
  minutes: with 60 included minutes left, the other 60 are overage. What a
  session takes from the included time is worked out when it ends.
- **The month.** At midnight on the 1st, in the server's time zone, the
  included time of every assignment starts again at the package's amount. A
  session that runs over midnight is rounded once, as a whole, and its minutes
  are split between the two months when it ends. The time
  zone is under **Settings**, **Server**, **Time**; see [Time settings](/docs/console/settings/time).
- **When the server stops.** A session that runs then is billed up to that
  moment, once a server is back.
- **After the session.** An ended session is **Closed**, or **Pending report**
  when **Work report required** is on under **Billing settings**. Saving its
  work report closes it.

The server refuses a session to a device whose assignment is **Suspended**.
It also refuses sessions to devices with a package while the server clock is
not synchronized and **Require synchronized clock for billable sessions** is on
(see [Time settings](/docs/console/settings/time#clock-synchronisation)). The
Billing page then shows "The server clock is not synchronized. Billable
sessions may be blocked until it is."

## Packages

**Support packages** lists every package with its **Company** (the
organizations it is assigned to), **Devices**, **Included time**, **Used this
month** and **Overage rate per hour**. **Month preview**, or a click on the
row, shows the package's use in a month: used and remaining time, overage and
the month's total, one line per currency when its assignments bill in more
than one, in the server's time zone. **Older month** and **Newer
month** page through the months the server kept.

### Create a package

Click **New package** at the top of the page.

![The New support package sheet with name, description, included time per month, rounding and overage rate](shot:billing-package-sheet)

| Field | What it does |
|---|---|
| **Name** | Shown in the package list and when you assign it. |
| **Description** | Optional, shown under the name in the list. |
| **Included time per month** and **Unit** | The time the package covers each month, in **Hours** or **Minutes**. 0 means every session is billed as overage. Starts at 10 hours. |
| **Billed in steps of (minutes)** | Each session is rounded up to this many minutes: 1, 5, 10, 15, 20, 30 or **Custom**. Starts at **Rounding of new packages** under **Billing settings**, 1 minute unless you changed it. |
| **Overage rate per hour** and **Currency** | The price of each hour beyond the included time, typed in your number format, and the currency from the ISO 4217 list. The currency starts at **Currency of new packages**, EUR unless you changed it. A package's assignments and sessions bill in its currency, so it can't change while the package is assigned. |
| **Billing rules** | Each rule of **Billed time** follows **Billing settings** as **Server rule**, or takes an **Own value** for this package. |

**Create package** saves it. The row menu of a package has **Edit** and
**Delete package**. A package that is still assigned can't be deleted; remove
its assignments first.

### Assign a package

**Package assignments** lists who gets which package, with the time
**Remaining** this month, the **Status** and the **Validity**. Click
**Assign package**, pick the device group and the package, and click
**Assign**. These fields are optional, and empty ones use the package's
values:

- **Remaining minutes**: the time left of this month's included time.
- **Hourly rate**: the price per hour within the included time.
- **Own overage rate per hour**: replaces the package's overage rate for this
  group only.
- **Valid from** and **Valid until**: without dates the assignment applies from
  now on, with no end date.

You can also give a group a package from [the device list](/docs/console/devices):
choose **Billing** in the group's menu to assign an existing package, or to
create a new one and assign it in one step.

The row menu of an assignment has **Edit**, **Suspend** or **Activate**, and
**Remove assignment**. Editing keeps the group and the package and changes the
time left, the rates and the dates. A suspended assignment blocks remote
sessions to the group's devices until you activate it again. After you remove
an assignment, sessions on these devices no longer count against the package.

### Billing settings

**Billing settings** at the end of the Packages tab opens with a click. It
holds the rules for billed time, the email notifications for
[help requests](/docs/console/help-requests) and a link to the server's time
settings.

**Billed time** says how the time of a session becomes billed minutes. A
change applies to sessions that end after the save.

| Setting | What it does |
|---|---|
| **Leave out idle time** | Stretches without mouse, keyboard or clipboard input on the controlled computer are not billed. The computer reports them, so it needs NeoDesk Desktop 1.6.0-rc.2 or NeoDesk Companion 0.0.14; computers with older apps are billed in full. |
| **Idle after** | A stretch without input counts as idle once it is this many minutes long, 1 to 120. |
| **Idle stretch** | **Leave out the whole stretch**, or bill its first minutes up to **Idle after** and leave out the rest. |
| **Free short sessions** | Sessions shorter than this many seconds are not billed, such as a wrong device or a quick check. 0 is off. |
| **Minimum charge** | Every billed session counts at least this many minutes. 0 is off. |
| **Cap per session** | A session never bills more than this many minutes, for one left open by mistake. 0 is off. |
| **Work report required** | An ended session waits for its work report before it counts as closed. |
| **Rounding of new packages** | The rounding step a new package starts with, 1 minute by default. Each package keeps its own. |
| **Currency of new packages** | The currency a new package starts with, EUR by default. |

Until the first save here, **Work report required** and **Rounding of new
packages** take their values from `BILLING_REQUIRE_WORK_REPORT` and
`BILLING_ROUNDING_MINUTES` in the server's configuration. The Linux and
Windows installers require work reports by default.

**Email notifications** are for help requests:

| Setting | What it does |
|---|---|
| **Send email for new help requests** | A mail goes out when a device asks for help. |
| **Notify operators assigned to the device folder or group** | The mail goes to the operators who have the device's folder or group. |
| **Use alert email when no operator address is available** | When no operator gets the mail, it goes to the **Alert email** under **Settings**, **Integrations & mail**, **Email**. |
| **Include folder name in the email subject** | The subject names the device's folder, so mails can be sorted by it. |

All four are on at first. No mail goes out until a mail server is set up; see
[Email settings](/docs/console/settings/email).

## Sessions

**Sessions** lists every billed session, newest first, and loads again every
30 seconds while it is on screen.

![The Sessions tab with ten billed sessions, their billed time, status and work report](shot:billing-sessions)

Filter by **Organization**, **Status** (**Active**, **Pending report**,
**Closed**) and **Device**, the device's ID. The columns are **Device**,
**Operator**, **Started**, **Ended**, **Billed time**, **Status** and
**Report**. A running session shows "Still running" and "Counted when it
ends". **Details** opens the session: measured and billed time, how much came
from the included time and how much is overage, the amounts, and its work
report.

**Export**, for accounts with **Export billing data**, downloads **Sessions
(CSV)** with the current filters, and **Work reports (CSV)** or **Work reports
(PDF)** for the chosen organization.

- An export holds the newest 5000 rows and says at its end when there are older
  ones. Filter to get those.
- The CSV files are UTF-8 with a byte order mark, comma separated, with CRLF
  line ends, so spreadsheets open them as they are. Times are RFC 3339 in UTC
  with milliseconds, such as `2026-12-02T13:03:00.120Z`, and amounts are
  decimal text in the currency's main unit, such as `12.50`, next to a
  currency column.
- The files are named by the day of the export:
  `billing-sessions-2026-12-02.csv`, `billing-reports-2026-12-02.csv` and
  `billing-reports-2026-12-02.pdf`, the date in the server's time zone.
- The PDF names the device and the organization, is written in your console
  language with dates and amounts in your formats (see
  [Formats, clock and time zone](/docs/people/your-account#formats-clock-and-time-zone)),
  and comes on US Letter for formats of the United States or Canada, on A4
  otherwise.

## Reports

The **Reports** tab shows what still needs doing:

- **Waiting for a report** lists the ended sessions without a work report, in
  all organizations. A click opens the report form, or the session's details
  for accounts without **Write work reports**.
- **Included time this month** shows, for each assignment, how much of the
  included time sessions have used, and marks suspended ones.

![The Reports tab of Billing with two sessions waiting for a report and the included time each assignment used this month](shot:billing-reports)

## Write a work report

Click **Write report** in a session's row. The form asks for:

- **Category**: **Software**, **Hardware**, **Network**, **Account and access**,
  **Other** or **No category**.
- **Ticket reference**: optional.
- **Work performed**: what you did. It is required.

**Save report** stores the report and closes the session. A session has one
work report; it can't be changed afterwards.

In [NeoDesk Viewer](/docs/console/remote-in-browser), which runs in the browser, accounts with
**Write work reports** get the form in the session panel when a billed session
ends; **Skip for now** leaves it for later. **Work report** in the Viewer's
menu during the session makes the form open when the session ends.

## From the command line

`neodesk billing` covers the same: packages, assignments (contracts), sessions,
work reports, the exports and the clock. Amounts in its answers and in the API
are whole numbers of the currency's smallest unit, such as cents, in fields
that end in `_minor`, with the ISO 4217 code in `currency` next to them: `overage_rate_minor`, `hourly_rate_minor`, `amount_included_minor` and `amount_overage_minor`. See
[neodesk billing](/docs/command-line/reference/billing).
