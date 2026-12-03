---
title: Organization governance
weight: 20
description: Centrally manage sandbox network, filesystem, and MCP policies and review audit logs for your organization.
keywords: docker sandboxes, governance, organization policy, AI governance, Docker Home, network access, filesystem access, mcp policy, sign-in enforcement, audit logs
aliases:
  - /ai/sandboxes/security/governance/
  - /ai/sandboxes/governance/org/
  - /ai/sandboxes/governance/access-controls/organization/
---

{{< summary-bar feature_name="AI Governance" >}}

Organization governance lets administrators control what sandboxes can access.
You manage policies in Docker Home and apply them to licensed members across
the organization or on selected teams. Organization policy is default deny:
access requires a matching allow rule.

## How organization governance works

### Licenses

Organization governance applies to members who hold an AI Governance license
when AI governance is turned on for the organization. In Docker Home, select
your organization and open **Licenses** to review availability. Assign licenses
to individual members from **Members** or to teams from **Teams**. For local sandboxes, you can also assign licenses automatically
when members sign in. See
[Manage licenses](/manuals/accounts/organization/manage/manage-licenses.md).

### Organization policies

Network policies control which destinations local and cloud sandboxes can
reach. For cloud sandboxes, organization policies apply to governed members'
sandboxes in that organization's account. They don't apply to personal cloud
sandboxes.

Filesystem policies control host mounts, and MCP policies control server
registration and use on developer machines.

Create policies in Docker Home or programmatically through the
[AI Governance API](/reference/api/ai-governance/). For policy scope and rule
evaluation on developer machines, see [Organization policies](policies/_index.md).

### Audit logs

[Audit logs](audit/_index.md) record governance activity for local sandboxes,
such as the policy decision made for each request. View and export them in
Docker Home, forward them to your SIEM, or collect them from developer machines.

## Local developer experience

Developers keep using the same `sbx` commands. When an organization policy is
enforced, `sbx policy ls` shows `Governance: Managed by <org>` in its status
line. Only organization allow rules grant access; local and kit allow rules
on the machine stop applying. For more details, see
[How organization policy relates to local and kit rules](policies/_index.md#how-organization-policy-relates-to-local-and-kit-rules).

A request that your policy blocks returns `Blocked by org policy`, followed by
your [support message](policies/create-manage.md#configure-a-support-message)
if you configured one.

To keep local sandbox use restricted to organization members on managed
machines, configure [sign-in enforcement](sign-in-enforcement.md). This
prevents developers from signing in with another account to avoid your rules.

## Get started

To get an [AI Governance plan](/manuals/subscription-billing/plans/ai-governance.md),
[contact Docker Sales](https://www.docker.com/products/ai-governance/#contact-sales).

Follow [Get started with organization governance](get-started.md) to set up:

- [Local sandboxes](get-started.md#local-sandboxes): policies, audit delivery,
  licenses, and sign-in enforcement on developer machines.
- [Cloud sandboxes](get-started.md#cloud-sandboxes): organization network
  policies and licenses for members using Docker Agentic Platform.
