---
title: Manage credentials
linkTitle: Credentials
weight: 10
description: Set, scope, and remove credentials for local and cloud sandboxes with the sbx CLI.
keywords: docker sandboxes, credentials, api keys, authentication, proxy, ssh agent, secrets
aliases:
  - /ai/sandboxes/configuration/credentials/
  - /ai/sandboxes/cloud/credentials/
  - /ai/sandboxes/security/credentials/
---

When an agent needs an API key or token, save it as a secret for the service
it calls. You can use [Docker inference credits](/manuals/sandboxes/models.md)
without setting a provider key.
You can still give the agent access to tools such as GitHub.

## Store a secret

To give Claude Code access to Anthropic, enter your API key at the
`sbx secret set` prompt, then launch the sandbox.

```console
$ sbx secret set anthropic
$ sbx run claude --name my-project
```

For another provider, use its [service identifier](#built-in-services).
If you use a provider subscription, check the sign-in instructions for
[your agent](../../agents/).

To launch in the cloud, add `--cloud` to both commands. The CLI uses separate
secret stores for local and cloud sandboxes, so enter the key in the cloud
store even if you've already configured it locally.

```console
$ sbx --cloud secret set anthropic
$ sbx --cloud run claude --name cloud-project
```

For Codex with OpenAI OAuth, use `sbx --cloud secret set openai --oauth`.

## Limit a secret to one sandbox

A service secret is available to sandboxes that use the same secret store.
To give one sandbox its own key for that service, specify its name:

```console
$ sbx secret set openai --sandbox my-sandbox
```

The sandbox-specific value takes precedence. Local service secrets take
effect in running sandboxes. For a cloud sandbox, set its secret before
creating it, using `sbx --cloud secret set openai --sandbox my-sandbox`.
Cloud OAuth credentials always use account scope.

## List and remove secrets

Run `sbx secret ls` to find the service name and scope. Use both when
removing a sandbox-specific secret. For a shared secret, omit `--sandbox`.

| Task | Local sandbox | Cloud sandbox |
| --- | --- | --- |
| List secrets | `sbx secret ls` | `sbx --cloud secret ls` |
| Remove a shared secret | `sbx secret rm github` | `sbx --cloud secret rm github` |
| Remove a sandbox-specific secret | `sbx secret rm github --sandbox my-sandbox` | `sbx --cloud secret rm github --sandbox my-sandbox` |

If you remove a local sandbox-specific secret, the sandbox can use the global
value for that service again, if one exists. Cloud removal asks for
confirmation. Use `--force` in scripts and remove each cloud secret individually.

If you see names starting with `mcp:` in the local listing, those belong
to the [MCP gateway](../../mcp-gateway.md). The gateway uses them for OAuth
client secrets and custom request headers.

## Built-in services

Choose the service identifier for the credential you want to set.

| Service | Local API domains | Cloud authentication |
| --- | --- | --- |
| `anthropic` | `api.anthropic.com`, `console.anthropic.com`, `claude.ai`, `mcp-proxy.anthropic.com` | API key |
| `copilot` | `api.githubcopilot.com`, `api.business.githubcopilot.com`, `api.enterprise.githubcopilot.com`, `api.individual.githubcopilot.com`, `copilot.github.com` | No built-in cloud service |
| `cursor` | `api2.cursor.sh`, `api3.cursor.sh`, `repo42.cursor.sh`, `cursor.com` | API key |
| `devin` | `server.codeium.com`, `api.devin.ai` | No built-in cloud service |
| `droid` | `api.factory.ai`, `app.factory.ai`, `relay.factory.ai` | API key; cloud-managed OAuth is not supported |
| `github` | `api.github.com`, `github.com`, `raw.githubusercontent.com`, `gist.github.com`, `copilot.github.com`, `api.githubcopilot.com` | Token |
| `google` | `generativelanguage.googleapis.com`, `oauth2.googleapis.com`, `aiplatform.googleapis.com`, `vertexai.googleapis.com` | API key |
| `groq` | `api.groq.com` | API key |
| `mistral` | `api.mistral.ai` | API key |
| `nebius` | `api.studio.nebius.com`, `api.tokenfactory.nebius.com` | API key |
| `openai` | `api.openai.com`, `openai.com`, `chatgpt.com`, `www.chatgpt.com` | API key or OAuth |
| `openrouter` | `openrouter.ai` | Use a [custom secret](custom-secrets.md#set-a-custom-secret) |
| `xai` | `api.x.ai` | API key |

For GitHub Copilot, use a `github` secret with Copilot access. Set a
`copilot` secret only if you want Copilot CLI to use a separate token for
Copilot API requests.

### Services declared by kits

If your local kit declares a service, use its identifier with
`sbx secret set`. For example, run `sbx secret set my-service` and approve
the kit's credential request when prompted. See [Approve kit access](kit-approval.md)
to prepare a binding for an unattended run.

## Other credential tasks

- [Configure a custom secret](custom-secrets.md) for a service that needs a specific host and header.
- [Import or resolve a host credential](secret-sources.md) from your shell, a local command, or a vault.
- [Configure registry access](registry-access.md) to pull private images or publish images from a local sandbox.
- [Approve a kit’s credential requests](kit-approval.md) before running it unattended.
- [Declare a service in a kit](/manuals/sandboxes/kits/author/capabilities.md#declare-credentials-for-a-service) when authoring a workload.
- [Forward an SSH agent](/manuals/sandboxes-cli/workflows/git.md#configure-ssh-agent-forwarding) for Git operations and commit signing.
- [Check credential storage and scope](/manuals/sandboxes/credentials/storage.md) before moving a sandbox.
- [Find the local secret store](local-secret-store.md) to check where the CLI saves secrets on your operating system.
