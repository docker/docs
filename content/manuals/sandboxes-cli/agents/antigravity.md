---
title: Antigravity
weight: 5
description: Run Google Antigravity CLI in a local Docker sandbox with the Antigravity kit and keep your Gemini API key on the host with credential injection.
keywords: docker sandboxes, google antigravity, agy, gemini, ai agent, sbx
---

{{% include "sandboxes-local-scope.md" %}}

See the [Google Antigravity CLI documentation](https://antigravity.google/docs/cli/using/).

## Quick start

Before you create the sandbox, run the following command on your host and
enter your Gemini API key at the prompt.

```console
$ sbx secret set google
```

> [!WARNING]
> Don't sign in with Google when Antigravity prompts you. This sign-in
> bypasses Docker Sandboxes' credential management and gives the agent access
> to your Google OAuth tokens inside the sandbox. Use `sbx secret set google`
> on your host instead.

Antigravity has no built-in shortcut in `sbx`. To run it in a sandbox for
your project, pass the [Antigravity kit](https://hub.docker.com/r/sbx/antigravity)
to `sbx run`. By default, Antigravity [runs tools without asking for approval](#default-startup-command).

```console
$ sbx run sbx/antigravity:latest ~/my-project
```

Omit the workspace path to use the current directory.

```console
$ cd ~/my-project
$ sbx run sbx/antigravity:latest
```

## Authentication

With a `google` credential, the kit selects the Gemini provider and sets
`GEMINI_API_KEY` to a placeholder. The sandbox proxy replaces the placeholder
with your API key when it forwards requests to the Gemini API. The agent never
receives the key. See [How credential injection works](/manuals/sandboxes/credentials/injection.md).

## Configuration

Sandboxes don't import your user-level Antigravity settings from the host.
See [Why doesn't the sandbox use my user-level agent configuration?](../faq.md#why-doesnt-the-sandbox-use-my-user-level-agent-configuration).

### Default startup command

The kit starts Antigravity with the following command.

```text
agy --dangerously-skip-permissions
```

To use Antigravity's standard approval prompts, open another terminal on
your host and run `agy` directly in the running sandbox.

```console
$ sbx exec -it <sandbox-name> agy
```

## Base image

The `sbx/antigravity:latest` kit uses Docker Hardened Images.
See [Run a kit](../use-kits.md) to add tools or customize the sandbox.
