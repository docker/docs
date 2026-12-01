---
title: AI governance
weight: 20
description: Control what sandboxes can access, from local developer rules to org-wide enforcement.
keywords: docker sandboxes, governance, policy, network access, filesystem access, mcp policy, organization policy
params:
  sidebar:
    group: AI and agents
aliases:
  - /ai/sandboxes/governance/
  - /ai/sandboxes/governance/access-controls/
  - /ai/sandboxes/governance/monitor-and-enforce/
  - /ai/sandboxes/governance/reference/
grid:
  - title: "Local policy"
    description: "Control which network destinations sandboxes on your machine can reach."
    link: /ai/governance/local/
    icon: settings
  - title: "Organization governance"
    description: "Manage sandbox policies, audit logs, and licenses for your organization."
    link: /ai/governance/organization/
    icon: settings
  - title: "Troubleshooting"
    description: "Diagnose governance and policy issues."
    link: /ai/governance/troubleshooting/
    icon: search
  - title: CLI reference
    description: Find `sbx policy` commands and options for managing local sandbox network rules.
    icon: terminal
    link: /reference/cli/sbx/policy/
---

Agents in [Docker Sandboxes](../sandboxes/_index.md) work on their own. They
install packages, call APIs, and use tools without asking you first.
Governance lets an agent work freely within rules that limit what it can
access. The rules are enforced outside the sandbox, so the agent can't change or
bypass them. They come from three sources: your local policy, the kits your
sandboxes use, and your organization.

> [!NOTE]
> Cloud sandboxes use
> [cloud network policy](../sandboxes/cloud/network-policy.md). For governed
> members working in an organization account, organization network policies
> also apply. See
> [Organization sandboxes](/manuals/agentic-platform/policies.md#organization-sandboxes)
> for how these policies combine. Filesystem and MCP governance and the audit
> logs described in this section cover local sandboxes.

## Explore the docs

{{< grid >}}

## Where the rules come from

You set your local policy and choose which kits your sandboxes use. Your
organization's administrators set its organization policies.

### Local policy and kits

With [local policy](local/_index.md), you decide which network destinations
your sandboxes can reach. You start from a preset, then use `sbx policy` to
allow what your work needs and block what sandboxes shouldn't reach.

[Kits](../sandboxes/customize/use-kits.md), including the built-in agent kits,
bring rules of their own. Whoever authors a kit defines the rules its agent
needs, such as access to the agent's API, and the rules come with the kit
whether you build it yourself or pull it from a registry or Git repository.
They apply only to the sandboxes that use the kit.

### Organization governance

If your organization has an
[AI Governance plan](/manuals/subscription-billing/plans/ai-governance.md),
administrators set rules centrally with
[organization governance](organization/_index.md). Their policies apply to the
sandboxes of licensed members. Network policies also apply to their cloud
sandboxes when they work in the organization account. On local sandboxes,
organization governance also controls which host paths sandboxes can mount
and which MCP servers they can use. Administrators review local sandbox
policy decisions in audit logs.

## Get started

If you're a developer, start with
[Try out local policy](local/try-it-out.md), an example that allows and blocks
destinations for one sandbox.

If you're an administrator, start with
[Get started with organization governance](organization/get-started.md) to set
up policies, audit logs, licenses, sign-in enforcement, and Docker Sandboxes
for your organization.
