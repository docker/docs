---
title: Sandbox workflows
linkTitle: Workflows
description: Pass files into a sandbox, carry data between runs, and resume an agent session.
keywords: Docker Sandboxes, HTTP API, Go SDK, examples
weight: 30
aliases:
  - /ai/sandboxes-api/workflows/
---

These walkthroughs show how to pass files into a sandbox, keep data between
runs, or pick up an agent session later.

- [Process a file in a sandbox](transfer-job-files.md) uploads an input, runs a command, and checks the downloaded result.
- [Carry a checkpoint between sandboxes](reuse-a-volume.md) uses a managed volume to keep data after the first sandbox is deleted.
- [Save and resume an agent's work](save-agent-state.md) reopens a session in the same sandbox.
- [Run your first command](../get-started.md#run-a-command-locally) shows how to create a disposable sandbox, print a result, and clean up.
- [Collect a background job's output](../guides/processes.md#start-a-job-and-collect-its-output) starts a process and reads its output after it finishes.

The [Go SDK guides](../guides/_index.md) explain individual operations and
when to use them.
