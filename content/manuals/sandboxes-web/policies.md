---
title: Network policies
linkTitle: Policies
description: Control outbound network access from cloud sandboxes in the web console.
keywords: docker sandboxes, network policies, network access, allow rules, deny rules
weight: 50
aliases:
  - /agentic-platform/policies/
  - /agentic-platform/guides/create-and-apply-policies/
---

Choose policies in the web console when launching a cloud sandbox. The
launcher includes the selected kit's network rules. You can also apply a
preset or a custom policy for the work you plan to do.

## Select policies for a sandbox

In the launcher, open **Egress policy for this sandbox**. Review the
selected kit's rules if it declares any. Kit rules apply automatically and
are read-only. To inspect the rules in a curated kit outside the launcher,
open **Kit policies** on the **Policies** page.

Select the user policies to apply. **Open** permits outbound access to any
host. **Balanced** allows a curated list of services. To use your own set of
destinations, [create a policy](#create-a-policy).

The launcher remembers your policy selections from the previous launch in the
same browser. Without saved selections, it selects the account's policies
marked **Always applied**. These policies can't be deselected in the launcher.
You can select zero, one, or several additional user policies. By default,
**Open** is marked **Always applied**.

On **Policies**, use the **Always applied** switch in the user-policy table
to change this account setting, including for read-only presets. The setting
is saved and controls which policies are required for future sandbox launches.
Turning it off makes the policy optional in the launcher. Review your saved
selections before launching.

To use a preset as an editable starting point, select **Duplicate** on its
row, edit the copied name and rules, and save the custom policy.

## How policies combine

When you select several policies, their allow rules and the kit's allow rules
combine. A matching deny rule blocks the connection.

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

Compare the host and port in the agent's error with the rules in the kit
and the user policies you selected. Include any other hosts the service
contacts. An HTTP 403 alone doesn't tell you whether the sandbox blocked
the request or the service refused it. To see the connection decision for
this cloud sandbox, [check its network log with the CLI](/manuals/sandboxes-cli/usage.md#check-a-sandbox-connection).
If the connection was allowed but the service requires a token, check the
[secret selected at launch](secrets.md).
