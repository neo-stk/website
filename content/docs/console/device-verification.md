---
title: Device verification
description: See whether each computer proved its identity with its security chip, accept a changed chip, clean up a clone, and require a chip for sessions.
order: 14.2
icon: verified_user
related: /docs/console/policies, /docs/console/device-details, /docs/console/add-a-computer
---

NeoDesk can tie a computer's identity to its security chip: a TPM on Windows
and Linux, the Secure Enclave on a Mac. The app makes a key that never leaves
the chip and signs a short challenge with it, so the server can tell the real
computer from a copy of it. Open the page under **Manage**, **Policies &
security**, **Device verification**. Only the four admin roles see it.

NeoDesk apps from version 27.1 on report their chip. Until a computer has one,
it isn't in the list.

## What it proves, and what it doesn't

A verified computer proved it still holds the same non-exportable chip key it
had before. That tells you the hardware is the one you saw the first time, not
a clone and not another machine answering in its place.

It does not say who is at the computer, that the computer is free of malware,
or that the person connecting is allowed. It is about the machine's identity,
nothing else. Approvals, passwords and policies still do their own jobs.

## The list

Each computer that has reported a chip is a row: the **Device**, its chip
**Fingerprint**, the **Last check** and a **Status**. A device shows up here
once its app has proven, or reported, a chip. The colour in front of a row
groups the states:

- green, **verified**: proved its chip.
- grey, **not verified yet**: reported a chip but hasn't proven it.
- amber, **chip changed, missing or not checked recently**.
- red, **check failed, revoked or two computers**.

While a check is running the row says **Checking**. The states you'll see are
**Verified**, **Pending**, **Not checked recently**, **Security chip changed**,
**Fingerprint changed**, **No security chip**, **Reported without its security
chip**, **No security chip, but one is required**, **Two computers answer as
this device** and **Revoked**.

Each row's menu has:

- **Check now**: asks the computer to prove its chip again right away. It never
  locks out a computer that is already verified.
- **Mark as verified**: do this only after you have checked that the computer
  is the hardware you expect.
- **Accept the new chip**: after a chip change, once you are sure it is the
  same computer. It proves the new chip before the row shows as verified again.
- **Revoke** and **Lift the revoke**: stop trusting a computer, or trust it
  again later.
- **Clear this finding** and **Copy fingerprint**.

On Linux and macOS a check needs HTTPS on the server. Without it the computer
can't answer, and the row stays grey with a note saying so.

## A chip that changed

A changed fingerprint shows as **Security chip changed**. The usual causes are
a new mainboard, a cleared chip, or a copy of the computer. Check which it is
before you act: if it is the same computer with new hardware, **Accept the new
chip**; if it is a copy, treat it as two computers below.

## Two computers with one chip

When two computers answer as the same device, almost always because one was
cloned from the other, the row says **Two computers answer as this device**.
One of them is a copy.

Open the row and choose **This is the real one** on the computer you trust.
That computer is bound to its chip and shows as verified once the chip has
proven itself; the other computer's answers no longer count. The clean fix is
to switch the copy off and set NeoDesk up there from scratch. If the other
computer reports again later, it turns up here again and you choose once more.

## Requiring a chip

Two switches in a [policy](/docs/console/policies) decide what verification
costs a computer. Both are off until you turn them on, so turning verification
on for a server doesn't cut anyone off by itself.

- **Require a security chip**: marks every computer in the organization that
  has no proven chip, so you can find them. Sessions to them stay allowed on
  their own.
- **Refuse sessions to unverified devices**: the server opens no remote session
  to a computer that isn't verified by its chip, which includes computers that
  have none. The policy page says how many computers this blocks before you
  save it.

## After a restart or a move

A verified computer proves its chip again after it restarts, after the server
restarts, or when it reports from a new address. Until it has, and only with
**Refuse sessions to unverified devices** on, sessions to it wait. The fresh
proof is quick: up to about a minute, then sessions go through again.

## Macs

On a Mac the chip is the Secure Enclave. Verification with it is off for now
while we finish testing it on real hardware, so Macs don't show as verified
yet. Windows and Linux computers with a TPM verify as described above.
