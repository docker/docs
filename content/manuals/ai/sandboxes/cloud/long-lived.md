---
title: Keep a cloud sandbox running with no deadline
linkTitle: Long-lived sandboxes
description: Create a cloud sandbox that runs until you stop or remove it, and plan for the platform restarting it on another host.
keywords: docker sandboxes, cloud sandbox, long-lived sandbox, no deadline, sbx ttl
weight: 45
draft: true
---

A cloud sandbox normally ends when its time-to-live lapses. A long-lived
sandbox has no deadline, or a deadline days or weeks away: it keeps running
until you stop or remove it, or until its deadline. Use one for an agent or service that
needs to stay up for days or weeks.

The platform can restart a sandbox for maintenance on another host. This
happens without notice, at a time the platform chooses. Read
[When the platform restarts a sandbox](#when-the-platform-restarts-a-sandbox)
before you rely on one.

## Choose a lifetime

What you pass when you create the sandbox decides how long it runs:

| You pass | You get |
| --- | --- |
| `--ttl none` | No deadline. The sandbox runs until you stop or remove it. |
| `--ttl <duration> --on-timeout stop` | A deadline up to your account's maximum lifetime, such as `--ttl 168h` for seven days. The sandbox stops when it lapses. |
| `--on-timeout restart` | An always-on sandbox. It keeps its daily cycle of stopping and starting again, and doesn't give you a sandbox with no deadline. |

The platform may restart a sandbox for maintenance whatever lifetime you
choose.

## Prerequisites

- The [`sbx` CLI](../install.md), version 0.55.0 or later
- [Cloud access](_index.md#prerequisites), signed in with `sbx login`

## Create a long-lived sandbox

Pass `--ttl none` when you create the sandbox:

```console
$ sbx --cloud create --name long-task --ttl none claude
```

The same flag works with `sbx --cloud run`, `sbx --cloud env create`, and
`sbx --cloud env run`. `--ttl` applies only when a sandbox is created. With
`sbx --cloud run`, pass `--new` and either omit `--name` or choose an unused
name. With `sbx --cloud env run`, use an environment without an existing
sandbox.

`--ttl none` selects `--on-timeout stop`. The CLI refuses `--ttl none` with
`--on-timeout delete` or `--on-timeout restart`, and on a schedule.

To have the sandbox stop on its own instead, pass a duration with
`--on-timeout stop`:

```console
$ sbx --cloud create --name week-task --ttl 168h --on-timeout stop claude
```

## Check the deadline

```console
$ sbx --cloud ttl claude/long-task
Sandbox has no deadline.
```

After you stop it, `sbx --cloud ttl claude/long-task` reports
`Sandbox is stopped and has no deadline.` In `--json` output for this sandbox,
`no_deadline` is `true` and `expires_at` is empty.

## When the platform restarts a sandbox

The platform may restart a sandbox for maintenance: it pauses the sandbox and
resumes it from a snapshot on another host. There is no schedule, you get no
notice, and you can't choose or postpone the time.

During a restart, `sbx --cloud ls` shows the sandbox as `stopping`, then
`starting`, then running again. A restart takes from tens of seconds to
minutes, longer for a larger sandbox. Paused time isn't billed. A long-lived
sandbox is billed while it runs, like any cloud sandbox, so stop or remove it
when you no longer need it.

After a restart:

- The sandbox keeps its ID, name, files, and deadline.
- Running processes and their memory usually continue from where they paused,
  and the clock inside the sandbox jumps forward by the length of the pause.
- Open network connections are closed. Published port URLs return errors
  while the sandbox is paused.

Plan for restarts:

- Make clients reconnect after a dropped connection, and make long-running
  processes able to start again.
- Don't depend on a steady clock for scheduled work inside the sandbox.
- Keep work you can't lose outside the sandbox, for example by pushing
  commits to a remote repository. See
  [Keep data in a volume](#keep-data-in-a-volume).

## Keep data in a volume

A restart brings back the sandbox's memory and filesystem. A host failure
doesn't: if the host fails, both are lost. To keep data between runs, attach a
cloud volume when you create the sandbox:

```console
$ sbx --cloud volume create task-data
$ sbx --cloud create --name data-task --ttl none \
    --volume task-data:/workspace/data claude
```

A volume is saved as a snapshot when the sandbox exits, not while it runs, so
a host failure also loses what the sandbox wrote to the volume during that
run. Push work you can't lose to a remote repository or other storage outside
the sandbox as you go.

A volume belongs to your account, but it attaches to one sandbox at a time. A
second sandbox can't use the volume until you remove the first one, even if the
first is stopped. See [Use persistent volumes](usage.md#use-persistent-volumes)
for mount paths and ownership.

## Limits

- You can't extend or change a long-lived sandbox's deadline after you create
  it. `sbx --cloud ttl +2h claude/long-task` fails. Create a new sandbox instead.
- For other sandboxes, `sbx --cloud ttl +DURATION SANDBOX` can't extend the
  deadline past 24 hours from when the sandbox last started. Set a longer
  lifetime when you create it.
- With `--on-timeout delete`, `--ttl` can be at most 24 hours.

## Use the API

To create a long-lived sandbox with the
[Sandboxes API and SDK](/manuals/ai/sandboxes-api/_index.md), set
`noDeadline` in the sandbox's lifecycle options:

```typescript
const sandbox = await client.create({
  displayName: 'long-task',
  image,
  lifecycle: { noDeadline: true, onTimeout: 'stop' },
});
```

Over REST, send the same options as `features.timeouts` in the body of
`POST /v1/sandboxes`:

```json
{
  "features": {
    "timeouts": { "noDeadline": true, "onTimeout": "stop" }
  }
}
```

Set `onTimeout` to `stop` explicitly: it defaults to `delete`, and the API
refuses a sandbox with no deadline and any other action. Don't send a timeout
with `noDeadline`.

A sandbox with no deadline has neither `timeouts` nor `timeoutDeadline` in its
`effectiveFeatures`. During a restart, its `core.status` goes from `stopping`
to `starting`, then back to `running`.

For a long-lived sandbox, `renewTimeout()` and `setOnTimeout()` fail, and
`POST /v1/sandboxes/{sandbox}/renew-timeout` and
`POST /v1/sandboxes/{sandbox}/on-timeout` return `409` with the error code
`failedPrecondition`.

## If `--ttl none` is refused

Accounts can create long-lived sandboxes by default. If `sbx` refuses
`--ttl none` with an error that starts `--ttl none is not available`, ask
Docker support to enable them for your account.
