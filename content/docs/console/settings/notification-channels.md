---
title: Notification channels
description: Send short messages about alerts, help requests and other events to Slack, Microsoft Teams, Discord, ntfy, Gotify or Pushover.
order: 6
icon: forum
related: /docs/console/settings/webhooks, /docs/console/alerts-and-automation, /docs/console/settings/email
---

A notification channel posts a short message to a chat or push service when
something happens on the server: an alert, a help request, a person waiting in
the chat, a device going offline. The channels are on **Settings**,
**Integrations & mail**, **Notification channels**, below the
[webhooks](/docs/console/settings/webhooks). The tab needs **Change server
settings**, which Super admin and Server admin accounts have by default.

![Notification channels with three webhooks, one of them switched off by the server, and six notification channels for Slack, Microsoft Teams, Discord, ntfy, Gotify and Pushover](shot:settings-integrations)

Each row shows the channel's name and service, the events it takes, its
status and when a message last went through or failed. The menu at the end of
the row has **Send a test**, **Delivery log**, **Change**, **Switch off** or
**Switch on**, and **Delete**.

NeoDesk was tested against real ntfy and Gotify servers. The messages for
Slack, Microsoft Teams, Discord and Pushover follow the formats those services
document and were tested against a server that stands in for them.

## Add a channel

1. Click **Add channel**.
2. Under **Service**, pick Slack, Microsoft Teams, Discord, ntfy, Gotify or
   Pushover. The form then asks only for what that service needs; the
   sections below say where to get it.
3. Give the channel a **Name**, such as the room or the person it reaches.
4. Tick the **Events** the channel gets a message for; see
   [Events](#events-and-quick-picks).
5. Under **Messages**, pick the **Language** and **Time zone** of the
   messages.
6. Click **Add channel**, then **Send a test** in the row's menu to see the
   message arrive.

![The form Add notification channel with Slack picked, the name Helpdesk channel, the empty Webhook URL field and the quick picks above the events](shot:settings-integrations-slack)

Webhook URLs, tokens and keys are secrets. The server stores them encrypted
and never shows them again: a saved one shows as dots in **Change**. Leave the
field as it is to keep it, or paste a new one.

## The services

The menu names in this section are those of each service's English interface.

### Slack

NeoDesk posts to Slack through an incoming webhook of a Slack app. Each webhook URL
belongs to one channel.

1. Open [api.slack.com/apps](https://api.slack.com/apps) and pick your app, or
   click **Create New App** to make one in your workspace.
2. Under **Incoming Webhooks**, turn on **Activate Incoming Webhooks**.
3. Click **Add New Webhook to Workspace**, pick the channel and click
   **Authorize**. For a private channel, you have to be in it.
4. Copy the URL that now shows under **Webhook URLs for Your Workspace**. It
   starts with `https://hooks.slack.com/services/`.
5. Paste it into **Webhook URL** in NeoDesk.

The message has a title, the details in fields, the server and time, and a
button that opens the alert, device or ticket in the console.

### Microsoft Teams

NeoDesk posts to Teams through a workflow in the Workflows app. The old webhook addresses
of Office 365 connectors no longer work: Microsoft retired them in May 2026.

1. In Teams, open **Workflows**.
2. Pick the template **Send webhook alerts to a channel**.
3. Pick the **Team** and the **Channel** the messages go to, and click
   **Save**.
4. The workflow's details page shows its webhook URL. Copy it.
5. Paste it into **Webhook URL** in NeoDesk.

The message is an Adaptive Card. A workflow belongs to the person who made it,
so add a co-owner in Workflows if it should keep working after that person
leaves.

### Discord

NeoDesk posts to Discord through a webhook of the channel. Making one needs the **Manage
Webhooks** permission on the server.

1. Open the channel's settings (**Edit Channel**, the gear next to its name).
2. Go to **Integrations**, then **Webhooks**.
3. Click **New Webhook**. Discord names it; you can rename it.
4. Click **Copy Webhook URL**.
5. Paste it into **Webhook URL** in NeoDesk.

The message is an embed whose bar is amber for warnings and red for critical
alerts. A mention in the text pings nobody.

### ntfy

ntfy sends a push notification to every phone and browser that subscribed to
a topic, on [ntfy.sh](https://ntfy.sh) or on an ntfy server of your own.

- **Server address**: empty for `https://ntfy.sh`, or the address of your own
  server without a topic, such as `https://ntfy.example.com`.
- **Topic**: the topic's name, up to 64 letters, digits, `-` and `_`. ntfy
  makes a topic the first time someone publishes to it. On a public server
  anyone who knows the name can read it, so pick one that is hard to guess.
- **Priority**: 1 to 5. 3 is ntfy's default.
- **Access token**: only for a topic that needs a sign-in. Make one in the
  ntfy web app under **Account**, or with `ntfy token` on your server. Empty
  the field to remove a saved token.

Subscribe to the same topic in the ntfy app on your phone to get the
messages. A tap on the notification opens the console.

![The form Change channel On-call phone for ntfy, with its own server address, the topic, priority 4 and an empty access token](shot:settings-integrations-ntfy)

### Gotify

Gotify sends a push notification from your own Gotify server to its apps.

1. Sign in to your Gotify server and open the **Apps** tab.
2. Add an application, for example "NeoDesk". Gotify shows its token once:
   copy it.
3. In NeoDesk, put the server's address in **Server address**, such as
   `https://gotify.example.com`, and the token in **Application token**.

**Priority** goes from 0 to 10, with 5 as the default. How a priority shows
on the phone depends on the Gotify app.

### Pushover

Pushover sends a push notification to the phones of one person or a group.

1. Sign in at [pushover.net](https://pushover.net). The dashboard shows your
   user key. A group key works the same and reaches everyone in the group.
2. Create an application on Pushover (free) and copy its API token.
3. In NeoDesk, paste the key into **User key** and the token into **API
   token**. Both are 30 letters and digits.

**Priority** goes from -2 to 1, with 0 as the default: -2 shows no
notification, -1 is quiet, 1 overrides quiet hours. Pushover's emergency
priority, which repeats until someone confirms it, isn't offered.

## Events and quick picks

A channel gets a message for each event ticked under **Events**. A new channel
starts with **Alert raised**, **Help request opened** and **Person waiting in
chat**. The quick picks above the list tick a group in one click, and untick it
when all of it is ticked:

| Quick pick | Events |
|---|---|
| **Alerts** | **Alert raised**, **Alert acknowledged** |
| **Help requests and chat** | **Help request opened**, **Person waiting in chat** |
| **Devices going offline** | **Device offline** |
| **Tickets** | **Ticket created**, **Ticket changed**, **Ticket commented**, **Ticket closed** |

The [webhooks page](/docs/console/settings/webhooks#events) lists every event.

A channel can also take no event at all. It then gets only what an alert rule
or a workflow step sends to it by name; see
[Channels as recipients](#channels-as-recipients).

**Which devices** limits the channel to the events of **One organization** or
**One device group**. Events that belong to no device or organization, such as
a ticket without a device, then don't reach it. The limit holds wherever the
channel is used: for its own events, when an alert rule or a workflow step names
it, and in collected alerts and the summaries after quiet hours, of which it gets
the part about its devices. It gets no summary with Wazuh alerts, and no message
of a workflow step without devices unless the workflow belongs to that
organization. Take a channel without a limit for those.

## Language and time zone

**Language** is the language the messages are written in, and **Time zone**
the zone of the times in them. Empty, they follow the server's default
language and the server's time zone. Two channels can post the same alert to
two teams, one in German and one in English.

A message says what happened in its title, such as "Alert: Disk almost full",
then the details: the device, the severity, who asked for help. Its last line
names the server and the time. A button or a tap on the notification opens
the alert, device, ticket or chat in the console. That link needs the
console's public address, the one its mails link to (`PANEL_PUBLIC_URL`, see
[Addresses and ports](/docs/operations/configuration#addresses-and-ports)).

## Channels as recipients

Besides its own events, a channel gets messages from these places:

- **Alert rules**: the rule form has **Channels** under **Recipients**. An
  alert of the rule goes to those channels and to every channel that takes
  **Alert raised**, once to each; see
  [Alert mail and channels](/docs/console/alerts-and-automation#alert-mail).
- **Fleet workflows**: the steps **Send alert** and **Send message** go to
  the channels picked in the step; see
  [Workflows](/docs/console/fleet-tasks#workflows).
- **Help requests**: the billing settings have a list of channels for new help
  requests; see [Help requests](/docs/console/help-requests#notifications-and-mail).
- **Chat**: the chat settings have a list of channels for people who wait for
  an answer; see [Chat](/docs/console/chat#mail-when-someone-waits).

The lists in the help request and chat settings tick **Help request opened**
or **Person waiting in chat** in the channel itself, so they show the same as
its events here.

A channel that is switched off gets nothing, even when a rule or a step names
it. The pickers mark it "switched off".

The pickers also show what a channel is limited to ("only devices of ...").
An account that isn't server-wide sees and picks only the channels without a
limit and those of its own organizations and device groups. A saved rule or
workflow with another channel stays as it is. The picker shows that one as **A
channel you can't pick**, and it stays until you untick it.

## Send a test

**Send a test** in the row's menu sends a test message at once, also to a
channel that is switched off, and shows the result: the status, the HTTP
status the service answered and the start of its answer. A test is tried once
and doesn't count towards switching the channel off. **Delivery log** in the
result opens the channel's log.

## Delivery log

**Delivery log** in the row's menu lists the newest 50 messages to the channel,
kept for 30 days: **Status**, **Event**, **Attempts**, **HTTP status**, **Last
attempt** and **Duration**. **Refresh** loads the list again.

![The delivery log of a webhook with six deliveries of Ticket created and Ticket commented waiting for the next attempt, and two failed tests](shot:settings-integrations-log)

A click on a row shows that delivery below the list: the error, the first 1 kB
of the service's answer, the next attempt and the event it carried.
**Redeliver** sends it again within a few seconds, as a new row of the log.

The statuses are **Delivered**, **Waiting for the next attempt**, **Failed**
and **Cancelled**. A delivery is cancelled when its channel is switched off or
deleted while it waits.

## When deliveries fail

A message that doesn't go through is tried again, up to 12 times in all. The
first wait is 30 seconds and doubles each time, up to 6 hours. A service that
answers with `Retry-After` gets the wait it asks for, up to 6 hours.

The server switches a channel off by itself:

- after 20 failed attempts in a row that span at least 6 hours, for example a
  service that is down for a day. The status then says **Switched off: kept
  failing**.
- at once when the service answers `410 Gone`, which means the address no
  longer exists. The status says **Switched off: address gone**.

A notice at the top of the tab names each channel or webhook the server
switched off, the messages still waiting for it are cancelled, and the audit
log has an entry. Fix the cause, such as a deleted Slack webhook, then use
**Switch on** in the row's menu.

## Addresses the server refuses

The server checks every address it sends to, including the address a redirect
leads to and what a name resolves to when it connects. It refuses loopback
addresses such as `127.0.0.1`, link-local addresses, multicast and the
metadata addresses of cloud providers, such as `169.254.169.254`. Addresses in
your own network, such as an ntfy or Gotify server at `10.0.0.5`, work.
Addresses start with `https://` or `http://`.

## From the command line

`neodesk integrations` manages channels like webhooks; a channel's `kind` is
the service (`slack`, `teams`, `discord`, `ntfy`, `gotify`, `pushover`). For
example, an ntfy channel for alerts:

```bash
neodesk integrations create -f kind=ntfy -f name=On-call -F 'events=["alert.raised"]' -F 'settings={"topic":"<topic>","priority":4}'
```

Put the topic's name in place of `<topic>`. See the
[command reference](/docs/command-line/reference/integrations) for the fields
of each service and for the commands that set an alert rule's channels.
