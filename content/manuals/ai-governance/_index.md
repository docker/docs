---
title: AI governance
weight: 20
description: Control network, filesystem, and MCP access for local sandboxes. Manage organization-wide policies and review audit logs.
keywords: docker sandboxes, governance, policy, network access, filesystem access, mcp policy, organization policy
params:
  sidebar:
    group: AI and agents
aliases:
  - /ai/governance/
  - /ai/sandboxes/governance/
  - /ai/sandboxes/governance/access-controls/
  - /ai/sandboxes/governance/monitor-and-enforce/
  - /ai/sandboxes/governance/reference/
grid:
  - title: "Local policy"
    description: "Control which network destinations sandboxes on your machine can reach."
    link: /ai-governance/local/
    icon: settings
  - title: "Organization governance"
    description: "Manage sandbox policies, audit logs, and licenses for your organization."
    link: /ai-governance/organization/
    icon: settings
  - title: "Troubleshooting"
    description: "Diagnose governance and policy issues."
    link: /ai-governance/troubleshooting/
    icon: search
  - title: CLI reference
    description: Find `sbx policy` commands and options for managing local sandbox network rules.
    icon: terminal
    link: /reference/cli/sbx/policy/
---

Use AI governance to set access rules for local sandboxes across your
organization. Administrators can control which services agents can reach,
which host directories sandboxes can mount, and which MCP servers agents can use.
Developers can also set network rules for sandboxes on their own machines.

For how a kit, a developer's rules, and account policy affect a connection
in either environment, see [Outbound network access](/manuals/sandboxes/network-access.md).

## Explore the docs

{{< grid >}}

## Where the rules come from

### Local policy and kits

Start with a [local network preset](local/_index.md#start-from-a-preset)
and inspect the rules supplied by your kits. If your organization enforces a
network policy, [inspect the active rules](local/inspect.md) to see which
ones apply to your sandbox.

### Organization governance

If your organization has an
[AI Governance plan](/manuals/subscription-billing/plans/ai-governance.md),
administrators set rules centrally with
[organization governance](organization/_index.md). Assign policies to licensed members and review access decisions in
[organization audit logs](organization/audit/_index.md).

## Get started

If you're a developer, start with
[Try out local policy](local/try-it-out.md), an example that allows and blocks
destinations for one sandbox.

If you're an administrator, start with
[Get started with organization governance](organization/get-started.md) to set
up policies, audit logs, licenses, sign-in enforcement, and Docker Sandboxes
for your organization.
