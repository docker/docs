---
title: Sandbox workflows
linkTitle: Workflows
description: Combine sandbox operations in runnable application workflows.
keywords: Docker Sandboxes, HTTP API, Go SDK, examples
weight: 30
---

These workflows combine operations into a task you can run end to end.

- [Process a file in a sandbox](transfer-job-files.md) uploads an input, runs a command, and verifies the downloaded result.
- [Carry a checkpoint between sandboxes](reuse-a-volume.md) verifies that a new sandbox can read data from a managed volume after the first sandbox is deleted.
- [Save and resume an agent's work](save-agent-state.md) reopens a saved session or restores a Cloud snapshot.
- [Run your first command](../get-started.md#try-the-complete-example) creates a disposable sandbox, reads the command result, and confirms cleanup.
- [Collect a background job's output](../guides/processes.md#run-the-complete-examples) starts a process and drains its output through exit.

For an individual operation or help choosing an approach, browse [Guides](../guides/_index.md).
