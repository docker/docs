---
title: Cloud sandboxes
description: Run Docker Sandboxes on Docker-managed cloud infrastructure and understand the cloud-specific command, storage, and billing model.
keywords: docker sandboxes, cloud sandboxes, sbx cloud, ai agents, agentic platform
weight: 35
---

Cloud sandboxes run AI agents on Docker-managed infrastructure instead of your
local machine. Use them when you need an isolated environment that doesn't
depend on the compute resources or virtualization support of your host.

Cloud sandboxes use the same `sbx` CLI as local sandboxes. Add the global
`--cloud` flag to send a supported command to the Cloud Sandboxes API:

```console
$ sbx --cloud ls
```

Cloud and local sandboxes have separate state and different capabilities. A
cloud sandbox can't mount a host workspace or use host hardware, and its
secrets, network policy, ports, and lifecycle are managed in the cloud. See
[Local and cloud differences](local-vs-cloud.md) before adapting a local
workflow.

## Cloud account selection

Starting with Docker Sandboxes v0.56.0, the CLI automatically selects the cloud
account for commands such as `sbx --cloud create`, `sbx --cloud ls`, and
`sbx move --to cloud`. If Docker Hub returns no organization memberships,
the CLI targets your personal account. If it returns one membership with a
valid organization ID, the CLI targets that organization.

With multiple memberships, the CLI selects the first one with a valid
organization ID, giving preference to matches in your device's
[`allowedOrgs` configuration](/manuals/ai/governance/organization/sign-in-enforcement.md#write-the-enforcement-configuration).
The command fails if Docker Hub returns memberships and none have a valid
organization ID.

Cloud schedule commands use your personal account, including when other cloud
commands target an organization. See [Run tasks on a schedule](schedules.md).

## Prerequisites

Install the [`sbx` CLI](../install.md), version 0.45.0 or later.
The account the CLI selects needs cloud access through an active personal
subscription or through your organization. See
[Account setup](/manuals/agentic-platform/signup.md).

### Sign in from the CLI

Sign in with the Docker account you use for cloud access:

```console
$ sbx login
```

Check cloud connectivity and account access:

```console
$ sbx --cloud diagnose
```

If the check reports that your account doesn't have access, follow
[Check account access](/manuals/agentic-platform/signup.md#check-account-access).

### Sign in without a browser

For CI and other headless environments, create a personal access token (PAT).
Select **Allow Cloud Sandboxes access** to grant it the `sandbox:use` scope.
Your account also needs the permissions for the operations you run. See
[Create an access token](/manuals/security/access-tokens/personal-access-tokens.md)
and [Resource access and permissions](/manuals/ai/sandboxes-api/authentication.md#resource-access-and-permissions).

```console
$ echo "$DOCKER_PAT" | sbx login --username <your-docker-id> --password-stdin
```

For local sandbox automation, see [CI and headless use](../workflows/automation.md).

If Docker Hub returns a `403 Forbidden` because it rejects a PAT-derived token
at the start of the organization lookup, the CLI uses your personal account
when sign-in enforcement is inactive. If the device has a nonempty
`allowedOrgs` list, the command fails because the PAT can't verify the
required membership. Other errors during automatic account selection stop
the command. To verify membership, unset `DOCKER_ACCESS_TOKEN` if set and run
`sbx login` interactively with a Docker account in an allowed organization.

## Get started

Credentials configured for local sandboxes aren't available to cloud
sandboxes. Configure a cloud credential for your agent before launching it.
For Claude Code, store an Anthropic API key:

```console
$ sbx --cloud secret set anthropic
```

See [Authenticate cloud agents](credentials.md) for other agents and credential
options.

Cloud sandboxes expire after one hour by default. On expiration, the service
stops sandboxes that can be resumed and deletes the rest. Check the timeout
action before relying on a sandbox to retain your work. See
[Configure expiration](usage.md#configure-expiration).

Create a sandbox without attaching, allowing access to GitHub for this example:

```console
$ sbx --cloud create --name cloud-project --allow-network github.com:443 claude
```

Cloud sandboxes don't accept a local workspace path. Clone the public
[Welcome to Docker repository](https://github.com/docker/welcome-to-docker)
inside the sandbox:

```console
$ sbx --cloud exec cloud-project git clone \
    https://github.com/docker/welcome-to-docker.git /home/agent/workspace/project
```

Attach to the agent:

```console
$ sbx --cloud attach cloud-project
```

Ask Claude to inspect `/home/agent/workspace/project` and write a description
of the application to `/home/agent/workspace/review.md`. When the file is ready,
press `Ctrl+\` to detach and leave the agent running.

Copy the result to your machine:

```console
$ sbx --cloud cp cloud-project:/home/agent/workspace/review.md ./review.md
```

Read the result, then remove the sandbox when you're finished:

```console
$ sbx --cloud rm cloud-project
```

Removal deletes files stored only in the sandbox. For your own projects, see
[Transfer files](usage.md#transfer-files) and
[Authenticate cloud agents](credentials.md) before cloning private repositories.

For step-by-step sharing, remote development, and local handoff workflows, see
[Docker Agentic Platform guides](/manuals/agentic-platform/guides/_index.md).

## Learn more

- [Account setup](/manuals/agentic-platform/signup.md) covers activation
  and compute charges
- [Local and cloud differences](local-vs-cloud.md) compares the two execution
  environments
- [Use cloud sandboxes](usage.md) covers creation, files, ports, and lifecycle
- [Authenticate cloud agents](credentials.md) covers cloud-specific secrets,
  API keys, and OAuth
- [Manage cloud network policy](network-policy.md) covers account-level and
  sandbox-level network access
- [Move a sandbox](move.md) explains filesystem transfers between local and
  cloud environments
- [`sbx` CLI reference](/reference/cli/sbx/) lists commands and options
