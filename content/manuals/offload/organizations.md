---
title: Docker Offload for organizations
linktitle: Organizations
weight: 25
description: Learn how Docker Offload works for organizations, including who can use it, which account pays, and how administrators view usage and set policies.
keywords: offload, organization, enterprise, administrators, settings policy, idle timeout, seats, cloud sandboxes, roles
---

{{< summary-bar feature_name="Docker Offload Enterprise" >}}

Docker Offload gives your developers cloud sandboxes for building and running containers, without each of them setting up and paying for their own subscription. With a Docker Agentic Platform subscription, your organization pays for the time its members' sandboxes run, and members use the same `docker offload create` and `docker --cloud` commands as individual developers.

As an administrator, you decide who can use Docker Offload, see how much the organization uses, set default idle timeouts to help control cost, and apply your AI Governance network policy to every sandbox. 

To add Docker Offload to your organization, [contact Docker Sales](https://www.docker.com/pricing/contact-sales/).

## How access works

Using Docker Offload in an organization requires:

- A Docker Agentic Platform subscription aquired through Docker Sales, which buys the cloud
  compute that sandboxes run on.
- Ability to create [custom roles](/manuals/security/roles-and-permissions/custom-roles/manage.md)
   - Members need the **Use Cloud Sandboxes** permission to start Docker Offload. To grant it, an organization owner creates a custom role that includes the permission and assigns the role to members or to teams. 

## Which account Docker Offload uses

Docker Offload creates each sandbox under one Docker account, either a member's
personal account or an organization's. A sandbox belongs to the account it's
created under, and that account pays for the time the sandbox runs. The account
also decides whether your organization's policies apply to the sandbox.

Docker Offload creates a member's sandbox under your organization, and your
organization pays for it, when:

- The member has access to Docker Offload only through your organization.
- The member has access through both your organization and a personal
  subscription. Docker Offload defaults to the organization.

A member who has a personal subscription can use it instead by passing the
`--account` flag. That sandbox belongs to the member's personal account, their
personal subscription pays for it, and your organization's settings policies
don't apply to it.

Docker Offload doesn't say who pays in its output. Instead, `docker offload
status` marks the account as an organization or a personal account, so members
can check which one a sandbox is under:

```text
Account: acme (organization)
Account: jdoe (personal)
```

Each usage event records the paying organization and the member who created the
sandbox. Administrators can't see usage for individual members. For what they can
see, see [View usage](#view-usage).

A sandbox stays with the account it was created under. If a member switches
accounts, the sandbox under the previous account isn't moved or removed. The CLI
lists it and prints the command the member can run to remove it, in this form:

```console
$ docker offload rm --account <previous-account> --name <sandbox-name>
```

## View usage

You can see the organization's total cloud sandbox usage,
grouped by sandbox size. You can't see individual sandboxes, individual members'
usage, or which member created a sandbox.

To view usage:

1. Sign in to [Docker Home](https://app.docker.com/) and select your
   organization.
1. Select **Billing** > **Usage**.

## Network access with AI Governance

If your organization uses [AI
Governance](/manuals/ai/governance/organization/_index.md), its [network access
policy](/manuals/ai/governance/organization/policies/network.md) applies to the
sandboxes that Docker Offload creates. Organization policy is default deny, so
`docker pull` and similar commands fail unless a policy allows what the workflow
needs.

> [!IMPORTANT]
>
> Before members use Docker Offload, you must create a network
> policy that allows Docker Hub.

### What members see

Docker Offload checks the organization's policy before it creates a sandbox and
tells you what's missing. While the sandbox runs, it names any host that the
policy blocks.

| Organization's policy | What Docker Offload tells you | What an administrator does |
| --- | --- | --- |
| AI Governance is on and there's no network policy | "Your org's AI Governance blocks all network access. Ask an admin to add a network policy." | Creates a policy that allows Docker Hub |
| The policy doesn't allow Docker Hub | "Your org's policy doesn't allow Docker Hub. Ask an admin to allow it." | Allows Docker Hub's hosts, for the organization or for one team |
| The policy blocks a host that a build needs | "Blocked by your org's policy: pypi.org" | Allows that host |

### Allow network access for Docker Offload

To allow Docker Hub or another host, add an allow rule to a network access
policy. You need the organization owner role, or a custom role with the
Governance permissions.

1. Sign in to [Docker Home](https://app.docker.com/) and select your
   organization.
1. Expand **AI Platform** and select **Network access**.
1. Create a policy, or edit an existing one, and add an allow rule for the
   hosts. Set the **Scope** to the organization or to the teams that need access.

For Docker Hub, allow `hub.docker.com`, `registry-1.docker.io`, and
`auth.docker.io`. For the rule options, see [Create and manage organization
policies](/manuals/ai/governance/organization/policies/create-manage.md) and
[Organization network access
policies](/manuals/ai/governance/organization/policies/network.md).

Running sandboxes pick up the change within about 5 minutes, with no restart.

## Manage settings policies

You can use a settings policy to set the idle timeout for the members it applies to. The idle
timeout is how long a session stays idle before its cloud sandbox pauses. For
how idle timeouts work, see [Session lifecycle](core-concepts.md#session-lifecycle).

To create, edit, or delete a policy, you
need to be an organization owner or have the Manage policies permission. For
more information, see the [permissions
reference](/manuals/security/roles-and-permissions/custom-roles/permissions-reference.md).

### Create a policy

1. Sign in to [Docker Home](https://app.docker.com/) and select your
   organization.
1. Select **Docker Offload** > **Offload settings**.
1. Select **Create a settings policy**.
1. Enter a **Settings policy name**. Optionally, add a description.
1. Under **Assign this policy**, choose **All organization members**,
   **Selected teams**, or **Selected members**.
1. Under **Maximum idle timeout**, choose how the setting applies:

   | Option | Behavior |
   | --- | --- |
   | Enforced | Sets a maximum idle timeout and a default within it. Sessions start with the default. Members can choose a shorter or longer timeout, up to the maximum. |
   | Default | Sets the starting idle timeout. Members can choose a shorter or longer timeout with `--idle-timeout` or `--keep-alive`. Nothing is enforced. |
   | User defined | Enforces nothing. Members choose their own idle timeout, and Docker Offload uses its built-in 5-minute timeout if they don't. |
   | Not set | Removes the idle timeout value from the policy. |

1. For **Enforced**, select a **Maximum** and a **Default**. The default is
   required and must be less than or equal to the maximum. For example, with a
   default of 15 minutes and a maximum of 60 minutes, members can choose 10 or
   30 minutes, but Docker Offload rejects 90 minutes and `--keep-alive`. For
   **Default**, select an idle timeout.

   Idle timeouts are 10 seconds, 1 minute, then every 5 minutes from 5 minutes
   to 1 hour, or **Never**.

   - A timeout shorter than 1 minute, such as 10 seconds, is applied as 1 minute,
   which is the shortest idle timeout a sandbox accepts.
   - **Never** behaves like the `--keep-alive` flag. It turns off idle detection,
   so the sandbox keeps running, and the organization keeps paying for it, until
   the member runs `docker offload stop`. For more information, see [Docker
   Offload usage](usage.md#what-youre-billed-for).
   - When the maximum is a finite timeout, you can't select **Never** as the
   default, and members can't use `--keep-alive`.
   - If Docker Offload can't read the settings policy within 5 seconds, the session uses the built-in 5-minute timeout. 

1. Select **Create policy**. The policy's detail page shows both the maximum and the default.

To edit or delete a policy, open it from the **Offload settings** page and select
the edit or delete icon.

### How policies apply

Policies apply only to sandboxes under the organization's account. They don't
apply to sandboxes under a member's personal account, and they don't stop
members from using Docker Offload with a personal account.

Docker Offload reads the organization's policies when a member's session starts.
A change applies the next time a session starts, and it doesn't restart sessions
that are already running. For a **Default** value, Docker Offload keeps the
timeout a member last chose for a sandbox on a machine, and uses the policy
only when the member hasn't chosen one. For an **Enforced** value, Docker Offload starts the session with the default and rejects any timeout above the maximum, including `--keep-alive`.

When more than one policy applies to a member, the most specific one wins:
individual policies override team policies, and team policies override the
organization-wide policy. When a member belongs to several teams that have
policies, the first team policy in the order wins. If a policy's setting is **Not set**, Docker Offload uses the next policy that applies to the member.

To change the order, select
**Set precedence** on the **Offload settings** page, drag the policies into the
order you want, and select **Save**.

## When a member leaves the organization

When a member leaves, the sandbox they created under the organization's account
stays. It pauses when its timeout runs out and has no expiry after that. The
former member can no longer reach it, and administrators can't see or remove it.
