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

## Local and cloud governance

| Feature | Local sandboxes | Cloud sandboxes |
| --- | --- | --- |
| Network policies | Yes | Yes |
| Filesystem policies | Yes | No |
| MCP policies | Yes | No |

Cloud network policies apply when governed members use the organization's
account in [Docker Agentic Platform](/manuals/agentic-platform/_index.md).
The audit logs documented here cover local sandboxes, including when you
choose cloud delivery for those logs.

## How organization governance works

### Licenses {#licenses-and-sign-in-enforcement}

Organization governance applies to members who hold an AI Governance license
when AI governance is turned on for the organization. Assign licenses in
Docker Home to individual members or teams. For local sandboxes, you can also
assign licenses automatically when members sign in. See
[Manage licenses](/manuals/accounts/organization/manage/manage-licenses.md).

Docker Agentic Platform access and AI Governance licensing are separate.
Giving a member access to the platform doesn't govern their sandboxes;
they also need an AI Governance license.

### Organization policies

Create policies in Docker Home or programmatically through the
[AI Governance API](/reference/api/ai-governance/). Network policies control
which destinations sandboxes can reach. Filesystem policies control host
mounts, and MCP policies control which MCP servers developers can register
and use.

Members can view applicable cloud network policies in Docker Agentic Platform.
Administrators edit them in Docker Home. For how rules are evaluated, see
[Local organization policies](policies/_index.md) or
[Cloud organization policies](/manuals/agentic-platform/policies.md#organization-sandboxes).

### Audit logs

[Audit logs](audit/_index.md) record governance activity for local sandboxes,
such as the policy decision made for each request. View and export them in
Docker Home, forward them to your SIEM, or collect them from developer machines.

## Set up governance for cloud sandboxes

Your organization needs an
[AI Governance plan](/manuals/subscription-billing/plans/ai-governance.md).
First, [give members access to Docker Agentic Platform](/manuals/agentic-platform/signup.md#set-up-access-for-members).
Then configure their network access:

1. [Create organization network policies](policies/create-manage.md#create-a-policy)
   in Docker Home under **AI Platform** > **Network access**. Allow the model
   providers, code hosts, package registries, and other services your members
   need. Apply policies to the whole organization or selected teams.
2. Go to **AI Platform** > **Manage** and turn on AI governance.
3. [Assign AI Governance licenses](/manuals/accounts/organization/manage/manage-licenses.md#assign-licenses)
   to the members you want to govern. Create policies before assigning licenses
   so those members have the network access they need.
4. Have a licensed member select the organization in the Console and open
   **Policies**. Confirm that the expected organization and team policies
   appear, then launch a sandbox and check an allowed and a blocked destination.

For policy selection, precedence, and blocked-access troubleshooting, see
[Cloud network policies](/manuals/agentic-platform/policies.md#organization-sandboxes).

## Local developer experience {#developer-experience}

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

For local deployment, follow
[Get started with organization governance](get-started.md) to configure
policies, audit delivery, licenses, and sign-in enforcement on developer
machines. For cloud deployment, follow
[Set up governance for cloud sandboxes](#set-up-governance-for-cloud-sandboxes).

To get an AI Governance plan,
[contact Docker Sales](https://www.docker.com/products/ai-governance/#contact-sales).
