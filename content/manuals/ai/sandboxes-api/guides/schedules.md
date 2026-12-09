---
title: Run work on a schedule
linkTitle: Schedules
description: Configure scheduled sandboxes, run a schedule manually, and inspect its run history.
keywords: Docker Sandboxes, schedules, cron, automation, HTTP API
weight: 110
---

Select the [Cloud connection](../connect.md#cloud) for the examples on this page. A schedule describes the sandbox environment and optional command to run each time it fires. Use a recurring schedule for repeated work. Use a manual run to start a configured job on demand. Check [deployment features](operations.md#check-what-your-deployment-serves) before offering scheduled runs.

## Create a schedule and trigger a run

Set `KIT_REF` to a workload kit and use a harmless command to test the configuration. This example starts with recurring runs disabled. If the deployment requires a Docker identity token for a schedule request, supply `X-Docker-ID-Token` as described in the operation reference.

```bash
jq -n --arg ref "$KIT_REF" '{
  display_name:"sandbox-job",
  cron_expression:"0 9 * * 1-5",
  timezone:"UTC",
  enabled:false,
  sandbox:{kits:[{ref:$ref}]},
  process:{cmd:["echo","scheduled job"]}
}' |
  curl -fsS --header "Authorization: Bearer $DOCKER_API_TOKEN" \
    --header 'Content-Type: application/json' --data-binary @- "https://public-api.docker.com/v0/schedules" |
  jq -r '.id'
```

Save the returned ID as `SCHEDULE_ID` and request a manual run:

```bash
curl -fsS --include --request POST \
  --header "Authorization: Bearer $DOCKER_API_TOKEN" \
  "https://public-api.docker.com/v0/schedules/$SCHEDULE_ID/runs"
```

Track its `Location` with the [operation endpoint](operations.md#wait-for-a-mutation). Then use the run ID to read its final result or inspect the schedule's run history.

## Enable or change recurring runs

A schedule replace takes a complete definition. Keep the fields you still want and set `enabled: true` when ready to admit cron-triggered runs. Delete schedules you no longer need.

Schedule management uses the HTTP API. The Go SDK can work with an individual sandbox once the workflow has its ID.

## HTTP operation reference

- [List schedules](/reference/api/sandboxes/latest/operations/listSchedules/)
- [Create a schedule](/reference/api/sandboxes/latest/operations/createSchedule/)
- [Get a schedule](/reference/api/sandboxes/latest/operations/getSchedule/)
- [Replace a schedule](/reference/api/sandboxes/latest/operations/replaceSchedule/)
- [Delete a schedule](/reference/api/sandboxes/latest/operations/deleteSchedule/)
- [Run a schedule now](/reference/api/sandboxes/latest/operations/createScheduleRun/)
- [List runs of a schedule](/reference/api/sandboxes/latest/operations/listScheduleRuns/)
- [Get a run](/reference/api/sandboxes/latest/operations/getScheduleRun/)
