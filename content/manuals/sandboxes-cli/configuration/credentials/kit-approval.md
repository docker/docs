---
title: Approve kit credentials for a local sandbox
linkTitle: Kit approval
description: Approve credential use and configure bindings for unattended local sandbox runs.
keywords: docker sandboxes, credentials, sbx, secrets
weight: 30
---

When you launch a kit in a local sandbox, `sbx` asks which credentials the
kit can use and which domains can receive them. Kits shipped with `sbx`
don't require this approval step.

## First-run approval

When a kit needs a credential that has no binding, `sbx` walks you through
approving one. For an API key, you can use a value already in the secret
store or enter one at the prompt. For OAuth, you approve the sign-in flow. In
both cases, you approve the domains declared by the kit. `sbx` writes the entry
to `credentials.yaml`.

In non-interactive contexts (CI or `--detach`), there's no one to answer the
prompt. In `sbx`, the sandbox starts with the credential withheld when no
binding exists or the binding lists no domains for either mechanism. For a
required credential, `sbx` prints a warning rather than failing sandbox creation.
This is a limitation of `sbx` enforcement: kit authors
shouldn't rely on a required credential being available merely because the
sandbox started.

Pre-create the binding by running the kit interactively once or by writing
`credentials.yaml` directly before running unattended.

The kit's credential injection rules and network permissions still constrain
which requests can carry the credential.

## Kits that require a binding

Approval is required regardless of schema version. If a kit extends a
built-in agent, you must approve its use of the inherited credentials. You must
also approve a kit that requests the same service itself.

## Edit a binding

On the machine running the CLI, `sbx` saves approvals in
`~/.config/sbx/credentials.yaml` or, on Windows, `%APPDATA%\sbx\credentials.yaml`.
You can also edit this file directly.

Each entry under `bindings` is keyed by a
[service identifier](_index.md#built-in-services). Each service lists its approved
domains separately for API keys and OAuth:

- `apiKey.domains` controls where the proxy can send the stored API key.
- `oauth.domains` controls where the proxy can send OAuth tokens, including API
  keys obtained through OAuth.

Approval under one list doesn't grant approval under the other. If a kit
requests additional domains, `sbx` asks you to approve them.

```yaml
bindings:
  anthropic:
    apiKey:
      domains: [api.anthropic.com]
  github:
    apiKey:
      domains: [api.github.com, github.com]
```

The file stores your approvals, not your secrets. An entry with both domain
lists empty grants no access and is treated as missing. Declining a credential
writes no entry at all.

When provisioning a cloud sandbox from an environment file, `sbx` merges
the file's declared bindings into the same client-side approvals file.
See [Environment file bindings](../environment-files.md#bindings).
