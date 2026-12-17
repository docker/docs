---
title: Run tasks on a schedule
linkTitle: Schedules
description: Schedule a recurring cloud sandbox task in the web console, test the task, and review its runs.
keywords: docker sandboxes, schedules, cron, sandboxes, automation, mcp
weight: 25
aliases:
  - /agentic-platform/schedules/
---

Use **Schedules** in the web console to run a prompt or command on a recurring
basis. You can also start a run on demand to check the task and its output.
See [Scheduled runs](/manuals/sandboxes/lifecycle.md#scheduled-runs)
for how long each sandbox lasts and where to keep results.

## Prepare tools and credentials

Choose a [kit](kits.md) that can run your task without interactive input.
If the kit needs a provider API key or service token, save the credential
in [Secrets](secrets.md) before creating the schedule. The schedule form
doesn't offer custom-secret selection.

If the task calls an MCP tool, [connect its server](mcp.md) and complete any
sign-in it requires. Select the server for the schedule so the agent can use
its tools during each run.
You can use a predefined server or [add a custom remote endpoint](mcp.md#add-a-server-by-url)
that supports streamable HTTP. Keep secret values out of the task prompt.

## Create a schedule

1. Open **Schedules** in the console and select **New schedule**.
2. Give the schedule a name that identifies its task, and optionally add a
   description.
3. Choose a kit with the agent or command-line tools your task needs. Make
   sure its required credentials are available so each run can start without
   interactive setup.
4. Configure the sandbox for the task:
   - Choose a compute size with enough resources to run your agent and workload.
   - Under **Tools**, select the MCP servers your task uses. Authorize access
     if prompted.
   - Review the network policy. Scheduled sandboxes default to **Open**, which
     permits outbound access to any host. For tighter access, select a more
     restrictive [network policy](policies.md) that permits the services your
     task needs.
5. Set a time limit long enough for the task to finish. This time to live
   (TTL) limits how long each sandbox can run. The available choices are 1, 4,
   8, and 24 hours. A task still running at expiry is stopped, its sandbox is
   deleted, and the run counts as failed.
6. Set how often the task should run and choose the time zone for that
   schedule. Use a preset, or scroll to the bottom of the schedule menu and
   select **Custom** to enter a cron expression. Review the next run times to
   confirm the timing matches your intent.
7. Write the instructions for each run: a prompt for an agent kit, or a
   command for a command kit such as Shell. Specify where the task should
   save or send its results, because files left in the sandbox are deleted
   with it.
8. Select **Save schedule**.

Custom cron expressions have five fields: minute, hour, day of month, month,
and day of week. For example, `0 9 * * 1-5` runs at 09:00 every weekday in the
selected time zone.

## Use a custom kit

If you use a custom agent kit, configure its prompt template to run the agent
without interactive input. The schedule uses this template to build
the command for each scheduled run, substituting the prompt you entered into
the template's arguments. The image's `ENTRYPOINT` or `CMD` alone doesn't define
how a scheduled prompt is passed to the agent.

## Example: Weekly issue triage

To collect the week's bug reports in one place, choose a GitHub issue for the
review and note its number. Under **Tools**, select an MCP server authorized
to read issues and post comments in that repository.

Choose an agent kit, set the cadence to `0 9 * * 1`, and select your team's
time zone to run every Monday at 09:00. Use a prompt such as:

```text
Use the connected GitHub tools to review up to ten open issues labeled "bug"
in OWNER/REPOSITORY. Exclude tracking issue #ISSUE_NUMBER. Read each issue
and its comments. In one comment on #ISSUE_NUMBER, link to each bug and
identify any missing reproduction steps, expected or actual behavior, or
version information. Skip posting if the same review is already there.
Leave the reviewed issues unchanged.
If a tool fails, stop and report the error instead of guessing.
```

Replace `OWNER/REPOSITORY`, `ISSUE_NUMBER`, and `bug` with your repository,
tracking issue number, and bug label. Save the schedule and select **Run now**.
Open **Runs** to check when the test finishes, then open the tracking issue
in GitHub to read the review.

## Manage schedules and review runs

Open a schedule to review its settings in **Overview** and its run history in
**Runs**. The history shows when each run started, its result, and duration.
Use **Run now** to trigger a run without waiting for the next scheduled time.

Use **Edit schedule** to change the task or its sandbox settings. Pause a
schedule to suspend future scheduled runs, and resume it when needed. You can
also duplicate a schedule or delete it when you no longer need it.

The schedule saves the kit and selected resources when you save its settings.
After adding credentials, updating a kit, or changing a custom MCP server's
URL, edit and save the schedule to use those changes. If a run fails, check
its reported error and confirm that its credentials, tools, and network access
are still valid.
