---
title: Network policies
linkTitle: Policies
description: Control outbound network access from Docker Agentic Platform sandboxes.
keywords: docker agentic platform, network policies, network access, allow rules, deny rules
weight: 50
aliases:
  - /agentic-platform/concepts/policies/
  - /agentic-platform/guides/create-and-apply-policies/
---

Network policies control which hosts and services your sandbox can reach.
Choose policies that cover your task's needs, such as source control, package
registries, and model providers. Configure [MCP tools](mcp.md) and
[credentials](secrets.md) separately.

Three sources can supply network rules:

- Kit policies define the network access a kit needs. They apply automatically
  and are read-only in the Console. Review them under **Kit policies** on
  **Policies** or in the launcher's policy picker.
- User policies are policies you create or select when launching a sandbox.
  The read-only **Open** preset contains an allow rule for any host;
  **Balanced** contains an allow list for a curated set of hosts and services.
- Organization policies are rules administrators manage in Docker Home.
  They restrict [organization sandboxes](#organization-sandboxes) for members
  governed by AI Governance.

## Select policies for a sandbox

In the launcher, open the network policy picker and review the kit's rules.
Select any user policies your task needs. You can select zero, one, or several
user policies. Review your selections before launching: the browser remembers
them for the next launch.

To customize a preset, select **Duplicate** on its row on **Policies**, then
edit the copied name and rules. For rules set by your organization, see
[Organization sandboxes](#organization-sandboxes).

### Personal account defaults

Policies marked **Always applied** are required for every sandbox you create
in your personal account. They can't be deselected in the launcher. Without
saved selections, the launcher selects these policies automatically. By
default, **Open** is marked **Always applied**.

To change which policies are required, use the **Always applied** switch on
**Policies**, including for read-only presets. Turning the switch off makes a
policy optional for future launches.

## How policies combine

Deny rules take precedence over allow rules. The destinations a sandbox can
reach also depend on whether organization governance applies.

### Personal sandboxes

Allow rules from the kit and all applicable user policies are combined. Any
matching allow rule permits a destination unless an explicit deny blocks it.

For example, selecting both **Open** and **Balanced** permits all outbound
destinations except those explicitly denied. Open's `**` rule already allows
all destinations, so Balanced's allow list doesn't narrow access. To restrict
access with an allow list, remove **Open** from the selection. If it's required,
turn off **Always applied** for it first. Review the allow rules in the
remaining policies and kit.

If the combined allow list contains any rules, destinations outside that list
are blocked. This default behavior isn't an explicit deny: an allow rule in
another policy can permit the destination.

If the combined allow list is empty, the account's default network mode
applies. The default is deny all. Accounts created before deny all became the
default have an explicit allow all default instead, so their sandboxes can
reach any destination except those blocked by deny rules.

### Organization sandboxes

On **Policies**, you can view the organization network policies that apply
to you. They're read-only in the Console. Administrators manage them in
[Docker Home](/manuals/ai/governance/organization/policies/create-manage.md).
Your personal policies marked **Always applied**, including their deny rules,
don't apply to organization sandboxes.

When AI Governance is turned on and you hold an AI Governance license, your
organization's policies determine which destinations are available. Kit rules
and user policies you select can restrict access further. Selecting **Open**
can't permit a destination that your organization blocks.

Without an applicable organization network policy, governed sandboxes have no
network access. Sandbox creation fails if the kit, selected policies, or MCP
tools require network access.

For members who aren't governed, kit rules and selected user policies
determine network access. Allow rules are combined, and deny rules take
precedence.

To configure governance for members, see
[Set up governance for cloud sandboxes](/manuals/ai/governance/organization/_index.md#set-up-governance-for-cloud-sandboxes).

## Policy rules

Policy rules allow or deny network destinations. Use the following hostname
patterns:

| Pattern               | Example           | Matches                                            |
| --------------------- | ----------------- | -------------------------------------------------- |
| Exact hostname        | `example.com`     | `example.com` only, not subdomains                 |
| Single-level wildcard | `*.example.com`   | One subdomain level, such as `api.example.com`     |
| Multi-level wildcard  | `**.example.com`  | Any depth: `api.example.com`, `v2.api.example.com` |
| Hostname with port    | `example.com:443` | `example.com` on port 443 only                     |

`example.com` does not match subdomains, and `*.example.com` does not match the
root domain. Add each pattern required by your destinations.

You can also match IPv4 and IPv6 CIDR ranges, such as `10.0.0.0/8`,
`192.168.1.0/24`, and `2001:db8::/32`.

Include the hosts your agent needs both during setup and while it runs, such
as source control services, package registries, and model providers.

## Create a user policy {#create-a-policy}

Create a user policy to select when launching a sandbox. To create rules that
govern organization members, follow
[Create and manage organization policies](/manuals/ai/governance/organization/policies/create-manage.md)
in Docker Home.

1. Open **Policies** and select **New policy**.
2. Enter a **Name** that describes what the policy is for.
3. For each rule, enter a **Rule name**, choose **allow** or **deny**, and
   select **TCP**, **UDP**, or both. TCP is selected by default. To create a
   UDP-only rule, select **UDP** and deselect **TCP**.
4. Enter the destination patterns under **Targets**. Select **Add rule** to
   configure another rule.
5. Review the rules and save the policy.

To apply the policy, select it under **Egress policy for this sandbox** when you
create a sandbox.

You can edit, copy, or delete a custom policy. You can't edit or delete the
built-in presets or kit policies.

## Understand blocked access

If a policy blocks a service, your agent or tool might report an HTTP 403
response, a connection failure, or another service error. Check the error
message for the host it tried to reach.

Check that your allow rules cover the host and port, along with any supporting
APIs the service needs. Add the narrowest rule that permits the required
access. If an organization policy blocks the destination, ask an administrator
to update it; changing your own policies can't override that restriction.
