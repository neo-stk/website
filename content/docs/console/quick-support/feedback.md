---
title: Feedback after quick support
description: Ask the person a few questions when a quick support session ends, and read their stars and answers in the console.
order: 1
related: /docs/console/quick-support, /docs/console/companion
icon: edit_note
---

When a [quick support](/docs/console/quick-support) session ends, the app can
ask the person a few questions about the help they got. You set the questions
up once, and the answers come in under **Requests**, **Feedback**.

## Set up the form

Open **Settings**, **Device defaults**, **Quick support form**. The group **Feedback after quick
support** holds the form. It needs the permission **Change server settings**.

![Settings, Device defaults, Quick support form, with Ask for feedback on and three questions: a star rating, a yes or no question and a long text](shot:quick-support-feedback-form)

Turn on **Ask for feedback**. A form without questions starts with two: "How
was the help?" with stars and "Anything else you want to tell us?" as a long
text, in the console's language. Change them or add your own with **Add a
question**:

| Field | What it does |
|---|---|
| Kind of answer | **Stars from 1 to 5**, **Text**, **One of several options** or **Yes or no**. |
| Question | As the person reads it, up to 200 characters. |
| Long answer | Only for text: a field of several lines instead of one. |
| Options | Only for one of several options: 2 to 8 options, the person picks one. |
| Must be answered | The person can't send the form without an answer here. All other questions are optional. |

The form holds up to 10 questions, and the person sees them in this order.
The arrows in a question's row move it, the pencil changes it and the bin
removes it. Click **Save changes** in the bar at the bottom.

The form applies to the next session that ends. Answers already given keep
the questions as they were asked, so changing or removing a question doesn't
change old answers.

## What the person sees

The app asks only after a session the person allowed. Under "The session has
ended" and the summary of the session, it shows "How did it go?" with your
questions, and **Send feedback** or **Close**.

![NeoDesk Companion after the session, asking How did it go? with five stars and a text field, in light and dark](shot:quick-support-feedback-app "side by side")

**Send feedback** works once all required questions have an answer. A session
takes one answer. **Close** ends the app without sending anything.

After the feedback, the app on Windows can offer to stay on the computer. See
[The offer after quick support](/docs/console/companion#the-offer-after-quick-support).
Closing the app at the feedback skips that offer too.

## Read the answers

Open **Requests**, **Feedback**. The page needs the permission **Connect to
devices**, the one quick support needs. With **Change server settings**,
**Set up the form** leads to the form.

![The Feedback page with an average of 4.5 stars from 4 answers and the newest answers below](shot:quick-support-feedback)

At the top are the average stars and the number of answers. The average
counts the first star question of each answer. When more than one person on
your team has answers, the picker below them shows the answers of one helper.

Each answer shows, newest first:

- the stars
- who helped whom on which computer, for example "Mara Jensen helped Anna
  Weber on demo-reception-01", and when the answer came
- the person's email address, when the session had one
- the other answers, under the questions as they were asked

Questions the person left out don't show. The page lists 50 answers, and
**Show more** adds the next 50.

The console keeps each answer with the session's device ID and computer
name, the helper, the person's name and email from the session, and when
the session started and ended.
