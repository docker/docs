---
title: Sandbox workflows
linkTitle: Workflows
description: Combine sandbox operations in runnable application workflows.
keywords: Docker Sandboxes, HTTP API, Go SDK, examples
weight: 30
aliases:
  - /ai/sandboxes-api/workflows/
---

Combine Go SDK methods to complete a task.

- [Process a file in a sandbox](transfer-job-files.md) uploads an input, runs a command, and verifies the downloaded result.
- [Carry a checkpoint between sandboxes](reuse-a-volume.md) verifies that a new sandbox can read data from a managed volume after the first sandbox is deleted.
- [Save and resume an agent's work](save-agent-state.md) reopens a saved session.
- [Run your first command](../get-started.md#run-a-command-locally) creates a disposable sandbox, reads the command result, and confirms cleanup.
- [Collect a background job's output](../guides/processes.md#start-a-job-and-collect-its-output) starts a process and drains its output through exit.

For an individual operation or help choosing an approach, browse [Guides](../guides/_index.md).
