---
title: Review audit insights
linkTitle: Review insights
weight: 15
description: Review trends, coverage gaps, and agent activity across your organization's Docker AI Governance audit records.
keywords: docker sandboxes, audit insights, audit logs, AI Governance, deny rate, policy coverage, agent activity
---

{{< summary-bar feature_name="AI Governance" >}}

[Audit events](view-export.md) show you each policy decision one at a time.
Insights steps back and summarizes those decisions across your organization.
It shows how much activity your policies evaluate, how much of it they deny,
which agents your developers use, and which destinations and paths still need
a policy. Use it to find coverage gaps and decide which policies to add or
change, then turn to audit events when you need the details of a single
request.

## Before you begin

- [Cloud delivery](configure.md) must be turned on for your organization.
  Insights is built from records delivered to Docker Cloud, not records
  written to local disk.
- You need organization owner access, or a
  [custom role](/manuals/security/roles-and-permissions/custom-roles/_index.md)
  with AI Governance audit permissions.

## View insights

1. Sign in to [Docker Home](https://app.docker.com) and select your
   organization.
1. Go to **AI Platform** > **Audit logs**.
1. Open **Insights**.

Insights counts network and filesystem events, because those are the two kinds
of requests that organization policies decide. Like audit events, it covers
only developers your organization governs. For details, see
[What audit logs record](_index.md#what-audit-logs-record).

### Data freshness and date range

Insights isn't live. Docker refreshes it about every 3 hours, and the page
shows when the source data was last updated and which dates have insights
available. If your organization recently started sending audit records to
Docker Cloud, the page stays empty until Docker generates insights for the
first time.

By default, Insights shows the last 7 days. You can choose a range of up to 30
days from anywhere in the last 90 days. All dates are in UTC.

## Activity and enforcement

Whichever tab you open, the page starts with the same summary of the selected
date range. These tiles show how much activity your policies saw and how much
of it they stopped:

| Tile           | Description                                                                                                                                                            |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Observed users | Distinct users whose network or filesystem activity a policy evaluated. A governed user appears here only after their sandboxes make a request that a policy evaluates. |
| Events allowed | Network and filesystem events that a policy allowed.                                                                                                                   |
| Events denied  | Network and filesystem events that a policy denied.                                                                                                                    |
| Deny rate      | Denied events as a percentage of all evaluated events. A dash means no events were evaluated in the range, which isn't the same as 0%.                                  |
| Named agents   | Distinct AI agents seen in the range. The tile also shows the share of events that arrived without an agent.                                                           |
{aria-label="Activity and enforcement summary tiles"}

Most denials happen because no policy covers the request, not because a rule
explicitly denies it. The following tabs help you find those requests
and decide what to do about them.

## Insights tabs

Each tab answers a different question. **Overview** shows what to act on
first, **Inventory** shows which agents are behind the activity, and
**Network** and **Filesystem** let you look up a specific destination or path.

### Overview

The **Overview** tab shows whether enforcement is changing over time and what
to act on first.

**Enforcement trend** charts allowed and denied events for each day, in an
**Area** or **Bar** view. Use it to spot when denials start to rise or fall.

**What needs your attention** turns those denials into a list of decisions to
make. It ranks the network destinations and filesystem paths that no policy
covers by the number of denials. Organization policy is default deny, so each
of these requests was blocked even though no rule targeted it, and each one
still needs an explicit decision. Denials from explicit rules aren't on this
list, because a rule already decided them. To act on a row, select
**Review network policies** or **Review filesystem policies** to open the
matching policy page.

### Inventory

Before you decide what to allow, it helps to know which agents your developers
use. The **Inventory** tab answers that question with three cards.

**Inventory summary** shows the overall picture: the number of named agents
seen in the period, how many of them are new, and the number of runtimes in
use. An agent counts as new when its first day in the retained 90 days falls
inside the period.

**Agent inventory** breaks that picture down with one row for each agent. Each
row shows the agent's runtime, when it was first and last seen, its events,
its users, and its deny rates for network egress and filesystem access. Each
deny rate covers only that agent's events of that type, so you can see whether
an agent runs into network policies, filesystem policies, or both. A **New**
label marks an agent that first appeared in the period, and activity with no
agent name is grouped in one **(unattributed)** row.

A row is an agent name as the client reported it, not a running copy of the
agent. Every developer who uses the same agent adds to the same row. If one
tool reports two different names, it appears in two rows.

**Where agents run** shows the same activity from the runtime side. It lists
each runtime and version with the number of hosts and named agents on it.

Until a card has data to show, it displays a **Needs data** badge.

### Network

When you need to check a specific destination, use the **Network** tab. It
lists denied network destinations with their allowed and denied event counts,
deny rate, and the number of users denied at least once. Unlike
**What needs your attention**, it includes every denial, whether a rule denied
the request or no policy covered it. When you're ready to change what
sandboxes can reach, select **Review network policies**. For more details, see
[Network policies](../policies/network.md).

### Filesystem

The **Filesystem** tab does the same for filesystem paths, with the same
columns as the **Network** tab. To change which paths developers can mount,
select **Review filesystem policies**. For more details, see
[Filesystem policies](../policies/filesystem.md).
