---
title: Manage cloud sandbox lifetimes
linkTitle: Sandbox lifetimes
description: Set a deadline for a cloud sandbox, choose what happens when it expires, or keep it running without a deadline using the sbx CLI.
keywords: docker sandboxes, cloud sandbox lifetime, time-to-live, sbx ttl, timeout, long-lived sandbox, no deadline
weight: 30
---

When you create a cloud sandbox with the CLI, pay-as-you-go compute has a
default time-to-live (TTL) of one hour. The sandbox included with sbx + has
no deadline by default. You can choose a different lifetime for either type.

Use `--ttl` with `sbx --cloud create`, `run`, `env create`, or `env run`
when creating a sandbox. With `run`, use `--new` and omit `--name` or choose
an unused name. With `env run`, choose an environment without an existing
sandbox. For [scheduled runs](schedules.md), set the maximum run duration
on the schedule.

## Set a deadline

Pass a duration with `--ttl` and choose what happens at the deadline with
`--on-timeout`. For example, stop a sandbox after two hours and keep its
files so you can resume it later:

```console
$ sbx --cloud create --name cloud-project --ttl 2h --on-timeout stop claude
```

| Timeout action | What happens when the timer expires |
| --- | --- |
| `stop` | Pauses the sandbox and preserves its state. The sandbox must support resuming. |
| `delete` | Removes the sandbox and its filesystem. |

Without an attached volume, the default is `stop` if the sandbox can resume
and `delete` otherwise. If you attach a [persistent volume](usage.md#use-persistent-volumes)
and want to resume the sandbox later, set `--on-timeout stop` explicitly.

The CLI keeps `--on-timeout restart` for compatibility. To keep a sandbox
running, use [`--ttl none`](#run-without-a-deadline) instead.

## Run without a deadline

Pass `--ttl none` to keep a cloud sandbox running until you stop or remove it.
You can use this option with or without a persistent volume.

```console
$ sbx --cloud create --name long-task --ttl none claude
```

Pay-as-you-go compute charges continue while the sandbox runs, even if the
agent is idle. You can [stop the sandbox and resume it later](usage.md#stop-or-remove-a-sandbox).
For an agent that needs to stay available, plan for
[maintenance restarts](/manuals/sandboxes/lifecycle.md#maintenance-restarts).

`--ttl none` selects `--on-timeout stop`. Combining it with `delete` or
`restart` returns an error. If the CLI reports that `--ttl none` is
unavailable for your account, contact Docker support.

## Check or extend a deadline

Run `sbx --cloud ttl` with the sandbox name or ID to see when it expires:

```console
$ sbx --cloud ttl cloud-project
```

For a running sandbox eligible for an extension, the server sets the
maximum remaining time. It rejects an extension that would put the deadline
beyond that limit. To add 30 minutes to the current deadline, run:

```console
$ sbx --cloud ttl +30m cloud-project
```

For a sandbox with no deadline, the command reports `Sandbox has no deadline.`
If you stop it, the command reports `Sandbox is stopped and has no deadline.`
In `--json` output, `no_deadline` is `true` and `expires_at` is empty.

For a sandbox with a timer, the timer pauses while the sandbox is stopped
and starts again on resume. While stopped, `--json` reports `stopped` and
`ttl_paused` as `true` and retains the previous deadline in the expiry
fields. While resuming, only `ttl_paused` is `true`.
