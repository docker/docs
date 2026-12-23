---
title: Shell
weight: 100
description: Run an agent-less sandbox with a Bash login shell for manual setup, testing custom agent implementations, or inspecting a running environment.
keywords: sandboxes, sbx, shell, agent, manual setup, testing
aliases:
  - /ai/sandboxes/agents/shell/
---

{{% include "sandboxes-local-scope.md" %}}

`sbx run shell` drops you into a Bash login shell inside a sandbox with no
pre-installed agent binary. It's useful for installing and configuring
agents manually, testing custom implementations, or inspecting a running
environment.

```console
$ sbx run shell ~/my-project
```

`sbx run` defaults the workspace to the current directory. To run a one-off
command instead of an interactive shell, pass it after `--`:

```console
$ sbx run shell -- -c "echo 'Hello from sandbox'"
```

To create a [mountless sandbox](../usage.md#choose-a-workspace), use
`sbx create` without a workspace path, then attach by name:

```console
$ sbx create --name scratch shell
$ sbx run --name scratch
```

## Default startup command

Without extra args, the sandbox runs `bash -l`. When the first argument after
`--` is a flag (begins with `-`), it's added after `-l`, so login-shell
behavior is preserved:

```console
$ sbx run shell -- -c "echo hi"   # runs bash -l -c "echo hi"
```

When the first argument is a bare word, it replaces `-l` instead.

Store credentials using [stored secrets](/manuals/sandboxes-cli/configuration/credentials/_index.md#store-a-secret)
before running the sandbox. The proxy injects them into outbound API requests;
credentials are never stored inside the VM:

```console
$ sbx secret set anthropic
$ sbx secret set openai
```

Once inside the shell, you can install agents and their dependencies.
Node.js and npm aren't included, so install them before using an npm-based
agent installer. For complex setups, build a
[workload kit](/manuals/sandboxes/kits/_index.md) instead of installing
interactively each time.

## Base image

The shell sandbox uses a Debian-based Docker Hardened Image with Git, GitHub
CLI, Docker Engine, Python, pip, and uv. See
[What's included](_index.md#whats-included) for the shared tooling and links
to the full image definitions. It has no pre-installed agent.
