---
title: Connect T3 Code to a sandbox
linkTitle: T3 Code
weight: 50
description: Run T3 Code against a Docker Sandbox over SSH.
keywords: docker sandboxes, t3 code, remote ssh, remote development, sbx
---

{{< summary-bar feature_name="Docker Sandboxes SSH" >}}

These connection instructions use a local sandbox. For cloud SSH setup, see
[Connect with SSH](../cloud/usage.md#connect-with-ssh).

T3 Code's SSH integration lets the desktop app drive coding agents inside a
sandbox. T3 Code has no dedicated Docker Sandboxes integration — it treats the
sandbox as an ordinary SSH host, connects to it, and starts a T3 server inside
that tunnels back to the app.

## Prerequisites

- Model provider credentials configured in Docker Sandboxes for any AI agent
  you plan to run. See [Configure agent credentials](_index.md#configure-agent-credentials).
- SSH access set up. See [Editor and app integrations](_index.md#enable-ssh-access).
- T3 Code installed.

## Prepare the sandbox

Use the [`t3code` mixin](https://github.com/docker/sbx-kits-contrib/tree/v3/t3code)
to provide the T3 server and install `libatomic1` when the workload lacks it.
The mixin requires Node.js 18 or later on `PATH` and doesn't supply Node.js.
The built-in `claude`, `codex`, and `shell` workloads don't include Node.js,
so choose a workload with Node.js installed before adding the mixin.

Replace `<WORKLOAD>` with that workload's kit reference:

```console
$ sbx run <WORKLOAD> --kit docker.io/sbx/t3code:latest --name demo
```

See the kit's source for its dependencies and installation details.

## Connect

Confirm that you can connect to the sandbox from a terminal:

```console
$ ssh demo.sbx
```

In T3 Code, add an SSH environment and enter the sandbox hostname, such as
`demo.sbx`, as the host. The `t3code` mixin provides the server inside the
sandbox.

Then add a new project, select the SSH environment from the list, and
[choose the mounted workspace](_index.md#select-the-workspace-folder) as the
project directory inside the sandbox.

## Troubleshoot `turn/setPermissionMode failed`

If your organization manages Claude Code with a policy file, a local T3 Code
thread can fail to start with `turn/setPermissionMode failed`. T3 Code's
default runtime mode is Full access, which maps to the Claude Agent SDK's
`bypassPermissions` mode. A managed policy that disables that mode rejects
the request.

On macOS, check whether this applies to you:

```console
$ cat "/Library/Application Support/ClaudeCode/managed-settings.json"
```

If `permissions.disableBypassPermissionsMode` is set to `disable`, switch T3
Code to a different runtime mode, such as Supervised, Auto-accept edits, or
Auto, then start a new thread. The permission mode is captured once when a
thread starts, so switching modes in an already-failing thread doesn't
recover it.

This restriction applies to the host running Claude Code, not to a sandbox.
A thread connected to a sandbox isn't subject to the host's managed policy,
so Full access works normally there.

## Related

- [Editor and app integrations](_index.md) — how SSH access works and how to
  set it up
