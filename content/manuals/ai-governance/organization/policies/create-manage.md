---
title: Create and manage organization policies
linkTitle: Create and manage
weight: 40
description: Create, scope, edit, and delete organization network, filesystem, and MCP policies in Docker Home.
keywords: docker sandboxes, organization policy, create policy, Docker Home, team scope, policy limits
aliases:
  - /ai/governance/organization/policies/create-manage/
---

{{< summary-bar feature_name="AI Governance" >}}

Create and manage organization policies in Docker Home. The steps are the same
for network, filesystem, and MCP policies, and only the rules you add differ.
To manage policies programmatically instead, use the
[AI Governance API](/reference/api/ai-governance/). For how scope, rule
evaluation, and precedence work, see [Organization policies](_index.md).

## Before you begin

You need the organization
[owner](/manuals/security/roles-and-permissions/core-roles.md) role, or a
[custom role](/manuals/security/roles-and-permissions/custom-roles/_index.md)
with the **Governance** permissions.

## Create a policy

1. Sign in to [Docker Home](https://app.docker.com) and select your
   organization.
1. In the left-hand navigation, expand **AI Platform** and select
   **Network access**, **Filesystem access**, or **MCP access**.
1. Select **Create policy**.
1. Enter a **Policy name**.
1. Set the **Scope** to **Organization** or **Teams**. If you select **Teams**,
   choose the teams the policy applies to. For more details, see
   [Scope policies to teams](#scope-policies-to-teams).
1. Define the policy rules.
   - Network and filesystem policies: select **Add rule** for each rule. For a
     network policy, see
     [What a network rule can match](network.md#what-a-network-rule-can-match).
     For a filesystem policy, see
     [Filesystem mount rule syntax](../../reference/filesystem-rules.md).
   - MCP policies: enter Cedar statements in the policy editor. For more
     details, see [Organization MCP access policies](mcp.md).
1. For a network policy, set **Require approval before access** if developers
   should confirm each destination before a sandbox can reach it. The policy's
   detail page reports approval as **Required** or **Not required**. For more
   details, see [Approval-required access](network.md#approval-required-access).

For the number of policies and rules you can create, see
[Organization policy limits](../../reference/policy-limits.md).

## Scope policies to teams

To scope a policy to teams, the teams must already exist in your organization.
Create teams and manage their members in one of two ways:

- Manually, by
  [creating teams](/manuals/accounts/organization/manage/manage-a-team.md) in
  Docker Home.
- Automatically, by using
  [group mapping](/manuals/security/provisioning/scim/group-mapping.md)
  to synchronize your identity provider's groups with the teams in your
  organization. Group mapping creates teams that don't already exist and keeps
  their membership in step with your IdP groups.

A team-scoped policy follows team membership, so when someone joins or leaves a
team, including through IdP sync, the policies that apply to them update
automatically. For how org-wide and team-scoped policies combine, see
[Policy scope](_index.md#policy-scope).

## Edit or delete a policy

1. Sign in to [Docker Home](https://app.docker.com) and select your
   organization.
1. In the left-hand navigation, expand **AI Platform** and select
   **Network access**, **Filesystem access**, or **MCP access**.
1. Find the policy in the list. Each policy is listed with its name, scope,
   rule count, and last update.
1. Select the action menu (⋮) for the policy, then select **Edit**, or delete
   the policy.
1. If you're editing, make your changes and select **Save**.

Editing a policy replaces it in full. For example, turning off **Require
approval before access** on a network policy removes the requirement from every
rule in that policy. Changes reach developer machines within 5 minutes. For more
details, see
[When policy changes reach developers](_index.md#when-policy-changes-reach-developers).

## Configure a support message

Administrators can add an optional support message that appears after the policy denial
details when an organization policy blocks a sandbox action. If you
[block members without an AI Governance license](#block-members-without-a-license),
Docker also shows the support message to those members when it blocks them
from using Docker Sandboxes. Use it to point members to an internal support
channel, ticket queue, or security contact.

To set the message:

1. Sign in to [Docker Home](https://app.docker.com) and select your
   organization.
1. In the left-hand navigation, expand **AI Platform** and select **Manage**.
1. In **Support message**, enter up to 500 characters.

   You can edit **Support message** only when **Enable AI governance** is
   selected. For more details, see
   [Turn on AI governance](../get-started.md#step-4-turn-on-ai-governance).
1. Select **Save**.

Docker shows the message only for denials caused by an organization policy,
for requests an
[approval-required policy](network.md#approval-required-access) blocks, and
for members blocked because they don't have a license. If you
leave it blank, Docker shows the policy denial without additional contact text.

## Block members without a license

By default, members without an AI Governance license can keep using Docker
Sandboxes, and your organization policies don't apply to them. You can block
Docker Sandboxes for these members instead.

To block members without a license:

1. Sign in to [Docker Home](https://app.docker.com) and select your
   organization.
1. In the left-hand navigation, expand **AI Platform** and select **Manage**.
1. Select **Block Docker Sandboxes for members without an AI governance
   license**.

   You can select this option only when **Enable AI governance** is selected,
   and it has no effect while AI governance is off. For more details, see
   [Turn on AI governance](../get-started.md#step-4-turn-on-ai-governance).
1. Select **Block members** to confirm.
1. Select **Save**.

Blocked members can't use Docker Sandboxes until they hold an AI Governance
license. If
[automatic license assignment](/manuals/accounts/organization/manage/manage-licenses.md#automatic-assignment)
is on, Docker assigns a license to a member when they use Docker Sandboxes,
and blocks them only when there are no additional licenses to assign. Blocked
members see your
[support message](#configure-a-support-message), if you configured one.
