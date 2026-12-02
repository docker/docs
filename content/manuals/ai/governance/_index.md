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
bypass them. You can set rules for your own sandboxes, use rules supplied by
kits, or have an administrator manage access for your organization.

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

For cloud sandbox configuration, see
[Cloud network policy](../sandboxes/cloud/network-policy.md) for the CLI or
[Network policies](/manuals/agentic-platform/policies.md) for the Console.

### Organization governance

If your organization has an
[AI Governance plan](/manuals/subscription-billing/plans/ai-governance.md),
administrators can set network policies for members' local and cloud
sandboxes with [organization governance](organization/_index.md). They assign
licenses to the members they want to govern and scope policies across the
organization or to selected teams. See
[Local and cloud governance](organization/_index.md#local-and-cloud-governance)
for the controls available in each environment.

## Get started

If you're a developer, start with
[Try out local policy](local/try-it-out.md), an example that allows and blocks
destinations for one sandbox.

If you're an administrator, follow
[Get started with organization governance](organization/get-started.md) for
local sandboxes, or
[Set up governance for cloud sandboxes](organization/_index.md#set-up-governance-for-cloud-sandboxes).
