---
title: Default security posture
linkTitle: Defaults
weight: 10
description: What a sandbox permits and blocks before you change any settings.
keywords: docker sandboxes, security defaults, network policy, credentials, shared skills, sbx
aliases:
  - /ai/sandboxes/security/defaults/
---

{{% include "sandboxes-local-scope.md" %}}

When you run `sbx run claude` with no additional flags, Claude Code can edit
your current directory. Network connections, shared skills, and credentials
each have their own defaults.

## Network defaults

Outbound TCP traffic, including HTTP, HTTPS, and SSH, is governed by the network
preset you choose. When no preset is set, the CLI prompts you to choose one when
you run a sandbox in an interactive terminal:

- Open (`allow-all`): Allows all outbound TCP traffic.
- Balanced (`balanced`): Blocks destinations by default, with a baseline
  allowlist covering AI provider APIs, package managers, OS package
  repositories, code hosts, container registries, cloud services, and
  certificate validation.
- Locked Down (`deny-all`): Includes no baseline allow rules, so destinations
  need an allow rule from you or a kit.

Under Balanced and Locked Down, outbound TCP destinations are blocked unless a
rule allows them. If an organization network policy applies, only the
organization's rules can grant access, even under Open. See
[Start from a preset](/manuals/ai-governance/local/_index.md#start-from-a-preset)
for details on how presets work and how to change your choice.

Outbound UDP is disabled by default. To use it, turn on the
[experimental UDP feature](/manuals/ai-governance/local/network-rules.md#allow-outbound-udp)
and add UDP allow rules. ICMP is blocked. DNS queries use the sandbox's internal
resolver, which enforces network policy.

Run `sbx policy ls` to see the active network rules for your installation.
For how local, kit, and organization rules affect access, see
[Outbound network access](../network-access.md).

## Workspace defaults

`sbx run` mounts the current directory when you don't pass a workspace path.
The agent can read, write, and delete any file within that directory, including
hidden files, configuration files, build scripts, and Git hooks.

Workspaces and extra host mounts are rejected by default if their resolved
paths overlap Docker Sandboxes configuration, state, or filesystem credential
directories, even for read-only access. A home-directory workspace can include
these directories. Choose a narrower project directory, or explicitly grant
access with
[`mounts.allowSensitiveState`](/manuals/sandboxes-cli/configuration/settings.md#mountsallowsensitivestate).

[Organization filesystem policies](/manuals/ai-governance/organization/policies/filesystem.md)
can also block workspace and extra host mounts. If you're governed, the policy
must allow the host path for the access the mount needs: `read` for a read-only
mount, or both `read` and `write` for a writable mount. A deny rule takes
precedence over an allow. Enabling `mounts.allowSensitiveState` doesn't bypass
these policies.

When you omit the workspace path from `sbx create`, the sandbox doesn't mount a
host workspace. The agent uses the sandbox template's default working
directory. Docker-provided agent templates use `/home/agent/workspace`. If the
template doesn't define a usable absolute working directory, the daemon uses
that path. Files in this directory persist across stops and restarts and are
deleted when you remove the sandbox. See
[Workspace isolation](/manuals/sandboxes/security/isolation.md#workspace-isolation) for the available
workspace modes and what to review after a direct-mount session.

## Shared skills defaults

Sandboxes created for supported agents mount a persistent shared skills store
read-only by default. The
[`skills.defaultMode`](/manuals/sandboxes-cli/configuration/settings.md#skillsdefaultmode) setting
can change this default,
and `--skills` overrides it for a sandbox at creation. A sandbox with `readwrite` access can change skills that other
participating sandboxes load, including those with `readonly` access. Use
`--skills=off` when creating a sandbox to omit the shared store. Existing
sandboxes retain their mounts until recreated. See
[Share agent skills](/manuals/sandboxes-cli/workflows/agent-skills.md).

## Credential defaults

For services configured with proxy-managed credentials, the host proxy adds
the credential to matching HTTPS requests. The agent cannot read the stored
value. A credential you put directly in a sandbox environment variable is
readable by processes in the sandbox.

SSH agent forwarding is enabled by default. When a host SSH agent is
available and forwarded, sandbox processes can ask it to authenticate or
sign data. The private keys stay on the host.
See [Credential isolation](isolation.md#credential-isolation).

See [Credentials](/manuals/sandboxes-cli/configuration/credentials/_index.md) for setup instructions.

## Agent capabilities inside the sandbox

The agent runs with full control inside the sandbox VM:

- `sudo` access (the agent runs as a non-root user with sudo privileges)
- A private Docker Engine for building images and running containers
- Package installation through `apt`, `pip`, `npm`, and other package managers
- Full read and write access to the VM filesystem

Everything the agent installs or creates inside the VM, including packages,
Docker images, mountless workspace files, and configuration changes, persists
across stop and restart cycles. When you remove the sandbox with `sbx rm`, the
VM and its contents are deleted. Direct-mounted workspace files and the shared
skills store remain on the host, as do repositories used as clone sources.

## What is blocked by default

The following are blocked for all sandboxes and cannot be changed through
policy configuration:

- Host filesystem access outside explicitly mounted workspaces and the shared
  skills store
- Host Docker daemon
- Direct network communication between sandboxes
- Direct external ICMP connections

Under Balanced and Locked Down, outbound TCP to destinations not in the allow
list is also blocked by default, and you can add allow rules with
`sbx policy allow`.
