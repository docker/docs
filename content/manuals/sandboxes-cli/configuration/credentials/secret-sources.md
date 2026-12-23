---
title: Use credentials from the host
linkTitle: Host secret sources
description: Import local environment variables or resolve secrets from a host command or vault.
keywords: docker sandboxes, credentials, sbx, secrets
weight: 10
---

If a credential is already in your shell environment, import its value into
the local secret store. To retrieve a value from a host tool when the proxy
needs it, configure a dynamic source.

## Import from environment variables

Use `sbx secret import` to save credentials from your shell environment
in the local secret store. For each service, the CLI uses the first non-empty
variable in the order shown and asks you to confirm the import.

| Service | Environment variables |
| --- | --- |
| `anthropic` | `ANTHROPIC_API_KEY` |
| `copilot` | `COPILOT_GITHUB_TOKEN` |
| `cursor` | `CURSOR_API_KEY` |
| `devin` | None. [Sign in to Devin inside the sandbox](../../agents/devin.md#authentication). |
| `droid` | `FACTORY_API_KEY` |
| `github` | `GH_TOKEN`, `GITHUB_TOKEN` |
| `google` | `GOOGLE_API_KEY`, `GOOGLE_GENERATIVE_AI_API_KEY` |
| `groq` | `GROQ_API_KEY` |
| `mistral` | `MISTRAL_API_KEY` |
| `nebius` | `NEBIUS_API_KEY` |
| `openai` | `OPENAI_API_KEY` |
| `openrouter` | `OPENROUTER_API_KEY` |
| `xai` | `XAI_API_KEY` |

```console
$ sbx secret import
```

To import a single service:

```console
$ sbx secret import openai
```

Pass `--all` to import everything without prompting (new entries only; existing
entries are left unchanged), or `--force` to overwrite existing entries:

```console
$ sbx secret import --all
$ sbx secret import openai --force
```

Pass `--dry-run` to preview what would be imported without writing anything.
Run `sbx secret ls` afterwards to confirm what's stored. For setting up
credentials in CI, see [CI and headless use](../../workflows/automation.md).

## Use a dynamic secret source

Dynamic secret sources let `sbx` retrieve a credential from an authenticated
host tool when the proxy needs it. The secret store contains the reference or
command instead of the credential value. Resolution and caching happen on the
host, and the sandbox still receives only the proxy-managed placeholder.

For provider setup, see [1Password](../../workflows/authentication.md#source-credentials-from-1password)
and [AWS Secrets Manager](../../workflows/authentication.md#source-credentials-from-aws-secrets-manager).
Use `--ref` with a 1Password secret reference or an AWS Secrets Manager ARN:

```console
$ sbx secret set anthropic --ref 'op://Work/Anthropic/credential'
$ sbx secret set openai \
    --ref 'arn:aws:secretsmanager:us-west-2:123456789012:secret:openai-api-key'
```

The corresponding `op` or `aws` CLI must be installed and authenticated on the
host, with its installation directory listed as an absolute path in the host's
`PATH`. Built-in reference providers ignore empty and relative `PATH` entries.

Each reference resolution runs the provider CLI in a fresh temporary directory
on the host, outside the project directory. Use absolute paths for any provider
configuration files you specify. If you use a version manager such as asdf or
mise, configure the provider version globally rather than relying on a
project-only selection. Keep provider tools, their dependencies, and the host's
temporary directory outside writable sandbox mounts.

> [!NOTE]
> To resolve a reference with a specific 1Password account or AWS profile, set
> `OP_ACCOUNT` or `AWS_PROFILE` when you run `sbx secret set`. `sbx` uses that
> account or profile whenever it resolves the secret. If neither variable is
> set, the provider CLI uses its default.

Use `--command` for another host tool that prints a secret to standard output:

```console
$ sbx secret set github --command 'gh auth token'
```

`sbx` runs the command through the host shell and trims its output. The command
text is stored and replayed by the daemon. Don't embed a secret directly in the
command because the text can appear in shell history and process listings.

Secret commands run from a fresh temporary directory on the host during
verification and refresh. Relative paths such as `./credential-helper` resolve
from that temporary directory. This applies to both
`sbx secret set --command` and `sbx secret set-custom --command`.

Store helpers and any code or configuration they load outside writable
sandbox mounts. Run a helper by name from an absolute directory on the host's
`PATH`, use its absolute path, or explicitly change to its private directory
in the command. Keep the host's temporary directory outside writable sandbox
mounts as well.

By default, `sbx` verifies the source when you register it and reports an error
without exposing the resolver's standard error. Use `--no-verify` to store a
source that can't be resolved during registration. To troubleshoot an initial
verification failure, use `--show-error`. Provider error output can contain
sensitive information. You can't combine `--show-error` with `--no-verify`.

Resolved service secrets are cached for 55 minutes by default. To change the
cache duration, use `--refresh <duration>`. To resolve the source for every
credential use instead of caching it, pass `--refresh on-demand`:

```console
$ sbx secret set anthropic \
    --ref 'op://Work/Anthropic/credential' \
    --refresh 30m
$ sbx secret set github --command 'gh auth token' --refresh on-demand
```

`--ref` and `--command` are mutually exclusive. They can't be combined with
`--token`, `--oauth`, or `--registry`.

To use a host command or vault reference for a cloud sandbox, an
[environment file](../environment-files.md#secrets) can resolve a
host command or vault reference once with `snapshot: true` and upload the
result as a literal cloud secret.
