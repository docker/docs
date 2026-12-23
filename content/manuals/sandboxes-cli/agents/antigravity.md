---
title: Antigravity
weight: 5
description: Run Google Antigravity CLI in a local Docker Sandbox with the Antigravity kit. Sign in with your Google account or use a Gemini API key.
keywords: docker sandboxes, google antigravity, agy, gemini, ai agent, sbx
---

{{% include "sandboxes-local-scope.md" %}}

See the [Google Antigravity CLI documentation](https://antigravity.google/docs/cli/using/).

## Quick start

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

### Google account

If `sbx run` prompts you for the optional `google` credential, skip it.
Without that credential, Antigravity displays a sign-in URL in the terminal.
Open the URL in your browser, sign in with your Google account, then paste
the authorization code into the terminal.

### Gemini API key

Before you create the sandbox, run the following command on your host and
enter your Gemini API key at the prompt.

```console
$ sbx secret set google
```

When the sandbox has a `google` credential, the kit selects the Gemini
provider. The sandbox proxy supplies the API key to Google without exposing
it to the agent.

To switch to Google sign-in, [remove the secret](../configuration/credentials/_index.md#list-and-remove-secrets)
and recreate the sandbox. Removing a shared secret affects other sandboxes
that use it.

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
