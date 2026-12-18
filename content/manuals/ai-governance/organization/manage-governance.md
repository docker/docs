---
title: Manage AI governance
linkTitle: Manage governance
weight: 15
description: Turn on AI governance for your organization, choose whether to audit or enforce, set a support message, and block members without a license.
keywords: docker sandboxes, AI Governance, audit only, enforce policies, support message, license, Docker Home
---

{{< summary-bar feature_name="AI Governance" >}}

The **Manage** page in Docker Home controls how AI governance applies to your
organization. It decides whether Docker records sandbox activity and enforces
your organization policies, what members see when a policy blocks them, and
whether members without an AI Governance license can use Docker Sandboxes.

## Turn on AI governance

With an AI Governance plan, you choose whether Docker only audits
sandbox activity across your organization or also enforces your organization
policies. Your organization policies take effect only when AI governance
enforces them. To choose how sandboxes are governed:

1. Sign in to [Docker Home](https://app.docker.com) and select your
   organization.
1. In the left-hand navigation, expand **AI Platform** and select **Manage**.
1. Select a mode:

   - **Audit only** records activity for members with an AI Governance
     license, without enforcing organization policies. Local rules on each
     machine still apply. Members need Docker Sandboxes 0.47.0 or later.
     Choose it to review what sandboxes do before your policies are ready.
   - **Audit and enforce policies** records activity and enforces
     organization policies for members with an AI Governance license.
     Anything those policies don't allow is denied. Choose it when your
     policies are ready. Select **Enforce** to confirm.

1. Select **Save**.

Changes take effect within a few minutes. If you select
**Audit and enforce policies** and haven't created a filesystem policy, Docker
Home warns you first, because governed developers can't use Docker Sandboxes
without one.

To review the activity Docker records, see [Audit logs](audit/_index.md).

## Configure a support message

Organization owners can add an optional support message that appears after
the policy denial details when an organization policy blocks a sandbox action.
If you
[block members without an AI Governance license](#block-members-without-a-license),
Docker also shows the support message to those members when it blocks them
from using Docker Sandboxes. Use it to point members to an internal support
channel, ticket queue, or security contact.

To set the message:

1. Sign in to [Docker Home](https://app.docker.com) and select your
   organization.
1. In the left-hand navigation, expand **AI Platform** and select **Manage**.
1. In **Support message**, enter up to 500 characters.

   You can edit **Support message** only when **Audit and enforce policies**
   is selected. For more details, see
   [Turn on AI governance](#turn-on-ai-governance).
1. Select **Save**.

Docker shows the message only for denials caused by an organization policy,
for requests an
[approval-required policy](policies/network.md#approval-required-access) blocks, and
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

   You can select this option only when **Audit and enforce policies** is
   selected. For more details, see
   [Turn on AI governance](#turn-on-ai-governance).
1. Select **Block members** to confirm.
1. Select **Save**.

Blocked members can't use Docker Sandboxes until they hold an AI Governance
license. If
[automatic license assignment](/manuals/accounts/organization/manage/manage-licenses.md#automatic-assignment)
is on, Docker assigns a license to a member when they use Docker Sandboxes,
and blocks them only when there are no additional licenses to assign. Blocked
members see your
[support message](#configure-a-support-message), if you configured one.
