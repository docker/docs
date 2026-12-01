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

Use network policies to control which hosts and services your sandbox can
reach. For tools and authentication, configure [MCP](mcp.md) and
[Secrets](secrets.md) separately.

The following network policies can apply to a sandbox:

- Kit policies are the read-only network rules defined by the selected kit.
  They apply automatically when you create a sandbox, including when you use a
  custom kit. Review curated kit rules under **Kit policies** on the
  **Policies** page. The launcher's policy picker also shows the selected kit's
  policy when the kit includes network rules.
- User policies are policies that you can select when you create a sandbox.
  Choose the read-only **Open** or **Balanced** presets, or create a custom
  policy. **Open** allows outbound access to any host. **Balanced** allows
  access to a curated set of hosts and services.
- Organization policies are network rules set by administrators in Docker Home.
  They apply to governed members' [organization sandboxes](#organization-sandboxes).

## Select policies for a sandbox

The launcher remembers your policy selections from the previous launch in the
same browser. In a personal account, without saved selections, it selects
your policies marked **Always applied**. These policies can't be deselected
in the launcher. You can select zero, one, or several additional user policies. By default,
**Open** is marked **Always applied**, unlike local sandboxes where you choose a
network preset.

On **Policies**, use the **Always applied** switch in the user-policy table
to change this personal account setting, including for read-only presets.
The setting is saved and controls which policies are required for future
sandbox launches. Turning it off makes the policy optional in the launcher. Review your saved
selections before launching. Policies marked **Always applied** don't apply
to organization sandboxes.

To use a preset as an editable starting point, select **Duplicate** on its
row, edit the copied name and rules, and save the custom policy.

## How policies combine

In a personal account, allow rules from all applicable user policies and the
kit are combined. A destination allowed by any of these rules is permitted
unless an explicit deny rule blocks it. Deny rules take precedence over allow
rules.

For example, selecting both **Open** and **Balanced** permits all outbound
destinations except those explicitly denied. Open's `**` rule already allows
all destinations, so Balanced's allow list doesn't narrow access. To restrict
access with an allow list, deselect **Open** if it is selected and can be
removed, and review the allow rules in the remaining policies and kit.

If the combined allow list contains any rules, destinations outside that list
are blocked. This default behavior isn't an explicit deny rule: adding an
allow rule in another policy permits the matching destinations. If the
combined allow list is empty or absent, your account's default network mode
applies. The default is deny all, so the sandbox can't reach any destination
until an allow rule permits it. Accounts created before deny all became the
default have an explicit allow all default instead, so their sandboxes can
reach any destination except those blocked by deny rules.

## Organization sandboxes

In an organization account, **Policies** shows the organization network
policies that apply to you. These policies are read-only in the Console.
Administrators manage them in
[Docker Home](/manuals/ai/governance/organization/policies/create-manage.md).

When AI Governance is turned on for your organization and you hold an
AI Governance license, organization network policy sets the limit for your
sandboxes. The kit's policies and any user policies you select can only
narrow that access. Selecting **Open** can't grant access beyond what your
organization permits. Your personal policies marked **Always applied**,
including their deny rules, don't apply.

If you're governed but have no applicable organization network policy, your
sandboxes have no network access. Creating a sandbox fails if its kit,
selected policies, or MCP tools require network access.

If organization governance doesn't apply to you, the kit's policies and the
user policies you select control access. Your personal **Always applied**
policies still don't apply.

For licensing and setup, see
[Organization governance](/manuals/ai/governance/organization/_index.md).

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

## Create a policy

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
access. In an organization account, ask an administrator to update the
organization policy if it blocks access you need. **Open** permits broad
outbound access only within any applicable organization policy.
