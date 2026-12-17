---
title: Security model
linkTitle: Security model
weight: 90
description: Understand what a local sandbox isolates and what an agent can access through shared files, services, and tools.
keywords: docker sandboxes, security model, isolation, trust boundaries, microVM
aliases:
  - /ai/sandboxes/security/
---

A local sandbox runs in a lightweight virtual machine (microVM). Your
agent can install packages with sudo, build images, and run containers
inside the microVM. Access to your computer depends on which resources
you share with the sandbox.

## Trust boundaries

- A [directly mounted workspace](../workspaces.md#share-a-directory-from-your-computer) gives the agent
  read-write access to the shared directory. In [clone mode](isolation.md#clone-mode),
  the host repository is mounted read-only and the agent edits a private clone. You can also
  create a sandbox without a host workspace.
- The host proxy enforces [outbound network policy](../network-access.md).
  For services that use [credential injection](../credentials/injection.md),
  the proxy supplies managed credentials on matching HTTPS requests. If
  you forward an SSH agent, processes in the VM can ask it to authenticate
  with keys on the host.
- Supported agents mount a [shared skills store](/manuals/sandboxes-cli/workflows/agent-skills.md)
  read-only by default. You can choose a different mode at creation with
  `--skills` or [`skills.defaultMode`](/manuals/sandboxes-cli/configuration/settings.md#skillsdefaultmode).
- Agents with [MCP tools](../mcp-tools.md) can call servers through the MCP
  gateway. Local stdio servers run on the host with host permissions.
  Consider what a tool can do there when you register its server.

### MicroVM isolation

This topology shows what is private to the microVM, what is explicitly mounted,
and which host resources remain outside the agent's reach.

{{< interactive-diagram src="../diagrams/trust-boundary-topology.yaml" >}}

To follow an outbound request through network policy and credential injection,
see [Architecture](/manuals/sandboxes/architecture.md#follow-an-authenticated-request).

For details about the kernel, network protocols, and Docker daemon inside
the VM, see [Isolation layers](isolation.md). For the permissions an agent
starts with, see [Default security posture](defaults.md).

## Agent approval prompts

Some agent kits start the agent in a mode that can run commands without
asking you to approve each one. The sandbox still limits which files and
services the agent can reach. Within those limits the agent can make
changes, including editing or deleting files in a writable workspace.

If you want to review commands before they run, check the permission mode
for [your agent](/manuals/sandboxes-cli/agents/_index.md). For example, see
the [Claude Code startup command](/manuals/sandboxes-cli/agents/claude-code.md#default-startup-command).

## Security considerations

An agent with write access to your project can change files that run code
on your computer later. Review changes to build scripts, CI configuration,
IDE tasks, and agent settings before running them. Check Git hooks in
`.git/hooks` separately because changes there don't appear in `git diff`.
See [Workspace isolation](isolation.md#workspace-isolation) for ways to
control write access.

Review the [network rules](../network-access.md) that apply to your
sandbox with `sbx policy ls`. A wildcard such as `*.googleapis.com` can
grant access to more services than the agent needs. Narrow your rules to
the destinations you use.

Kits run install commands with root privileges inside the sandbox. To limit
supply-chain risk, `sbx` restricts kit installs to an allowlist of sources
that defaults to Docker Hub only. See
[Restrict kit sources](/manuals/sandboxes-cli/use-kits.md#restrict-kit-sources).

If you give a sandbox write access to the shared skills store, its agent
can change instructions or scripts that other sandboxes read. See
[Share agent skills](/manuals/sandboxes-cli/workflows/agent-skills.md) to
choose the access mode or opt out for a sandbox.

## Organization-wide control

Administrators can apply [organization policies](/manuals/ai-governance/organization/_index.md)
to licensed members' local sandboxes. These policies can govern network
access, filesystem access, and which MCP tools an agent can use.
