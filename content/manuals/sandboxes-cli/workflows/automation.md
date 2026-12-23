---
title: Run sandboxes in CI
linkTitle: CI and headless
weight: 50
description: Authenticate and run Docker Sandboxes in CI systems and other headless environments.
keywords: docker sandboxes, sbx, ci, headless, automation, personal access token
aliases:
  - /ai/sandboxes/workflows/automation/
---

This page describes local sandboxes in CI. For cloud execution without local
virtualization, see [Run without attaching](../cloud/usage.md#run-without-attaching).

For CI environments and scripts where a browser isn't available, authenticate
with a Docker Personal Access Token (PAT):

```console
$ echo "$DOCKER_PAT" | sbx login --username <your-docker-id> --password-stdin
```

Generate a PAT from your
[Docker account settings](https://app.docker.com/settings/personal-access-tokens)
with at least **Read** scope.

Sign in before running commands that require authentication. Read-only commands
and commands run with `--force` do not open an interactive sign-in flow.
Create workspace directories before calling `sbx create` or `sbx run`: without
a terminal, these commands fail if a workspace directory does not exist.

Create the sandbox in the background with `sbx create`, run agent tasks with
`sbx exec`, and remove the sandbox when finished:

```console
$ sbx create --name ci-task --clone claude .
$ sbx exec ci-task -- claude --dangerously-skip-permissions -p "Review the code and commit your changes"
$ git fetch sandbox-ci-task
$ sbx rm --force ci-task
```

Agent credentials (API keys, GitHub token) can be preconfigured as global
secrets so they're available to any sandbox the CI runner creates. If the
relevant environment variables are already set in the CI environment (see the
[built-in services table](/manuals/sandboxes-cli/configuration/credentials/_index.md#built-in-services) for which
variables each service reads), import them all at once:

```console
$ sbx secret import --all
```

To overwrite an existing stored entry, add `--force`. To pass a value from your
CI provider's secret store, use `-t`. For example, in a GitHub Actions step:

```yaml
- run: sbx secret set anthropic --force -t "${{ secrets.ANTHROPIC_API_KEY }}"
```

## Cleanup and exit codes

`sbx exec` returns the exit status of the command it runs. A failure to run
the command, such as a missing sandbox, returns
125. A missing executable inside a local sandbox returns 127. Check stderr
for the cause before deciding whether to retry.

Confirmations require terminal input. Piping an answer, such as `echo y`, does
not confirm an operation. Use `--force` on commands that provide it to skip
confirmation in scripts. For `sbx logout`, use `--yes` or `-y`, even when
no local daemon is running. `sbx kit builder history rm` also uses `--yes`
or `-y`, because its `--force` flag is passed to Buildx.

A command that requires confirmation fails with exit status 1 when stdin is
not a terminal. Declining a confirmation also returns a non-zero exit code.
Treat this as an incomplete operation when deciding whether to continue a
script.

For repeatable cleanup, check which resources exist before removing them. For
example, use `sbx mcp ls` before `sbx mcp rm`, which fails for an unregistered
server even with `--force`. Likewise, `sbx secret rm` fails if no secret matches
the selector; check for matches with `sbx secret ls` before removing secrets.

## Parse command output

Use `--format json` or `--format yaml` on commands that support structured
output. Human-readable tables and messages can change between releases.
Results go to stdout. Errors, warnings, hints, and progress go to stderr.

```console
$ sbx ls --json | jq -r '.[].name'
$ sbx prune --dry-run --format yaml
```

`--json` is an alias for `--format json`. On commands with shared output flags,
`--format`, `--json`, and `--quiet` (`-q`) are mutually exclusive, even when
`--json` and `--format json` request the same format. Unsupported format values
are rejected. `sbx events --json` emits newline-delimited JSON, and
`sbx mcp auth --format text|json` uses command-specific formats.

For `sbx diagnose --format json` and `--format yaml`, each entry in `checks`
has a stable `id`. Match checks by `id` in scripts. The `name` field is
display text and can change between releases.

Use `sbx port ls SANDBOX --json` to list published ports. For local
sandboxes, each active binding includes `host_ip`, `host_port`, `sandbox_port`,
and `protocol`. For cloud sandboxes, use `sbx --cloud port ls SANDBOX --json`
to get the `sandbox_port` and public `url`. The JSON output of `sbx port publish`
and `sbx port unpublish` includes an `action` field with the value `published`
or `unpublished`.

For lists of identifiers without table headings, use `--quiet` or `-q`:

| Command | Output |
| --- | --- |
| `sbx policy ls -q` | Local rule IDs. With `--cloud`, network patterns instead. |
| `sbx settings ls -q` | Setting keys. |
| `sbx policy approval ls -q` | Approval IDs. |

Use `sbx run --no-progress` to suppress sandbox creation progress. For local
sandboxes, `--no-progress` with `run` or `exec` also suppresses automatic start
messages. Warnings, errors, and command results still appear, including the
sandbox ID from `sbx run --detach`. Cloud `exec` doesn't support `--no-progress`.
