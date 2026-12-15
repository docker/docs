---
title: Manage credentials
linkTitle: Credentials
weight: 10
description: How Docker Sandboxes handle API keys and authentication credentials for sandboxed agents.
keywords: docker sandboxes, credentials, api keys, authentication, proxy, ssh agent, secrets
aliases:
  - /ai/sandboxes/security/credentials/
---

These credential stores and authentication flows apply to local sandboxes.
Cloud credentials require separate setup: see
[Authenticate cloud agents](../cloud/credentials.md).

Most agents need an API key for their model provider. For outbound requests
that qualify for credential injection, the host proxy looks up the matching
credential and overwrites the auth header before forwarding the request. With
proxy management, the sandbox sees only a sentinel value. See
[Trust boundaries](../security/_index.md#trust-boundaries) for how credential isolation
fits into the broader sandbox security model.

## How credential injection works

When a sandbox makes an outbound request, the host-side proxy decides three
things: whether the request **matches** a service the kit (or built-in agent)
declares, what **header** to write, and what **value** to inject. The kit
declares the match and the header; you provide the value on the host. For
proxy-managed credentials, the real value never enters the sandbox — the agent
sees only a sentinel like `proxy-managed`.

By default, credential injection for external endpoints requires HTTPS. When
the proxy forwards a plaintext HTTP request without injecting a host
credential, it preserves credentials the client supplied. If a credential
binding forbids authentication to the destination, the proxy removes
recognized authentication headers before forwarding.

For a service that uses plaintext HTTP, you can opt in to injection for
eligible API keys, OAuth access tokens, and custom secrets. Network policy and
credential bindings still apply. See
[`secret.allowPlaintextHTTP`](settings.md#secretallowplaintexthttp) for the
available modes and the risks of sending credentials without encryption.

For requests from a sandbox, the proxy requires HTTPS to inject registry
credentials and Docker sign-in tokens. Managed OAuth token exchanges also
require HTTPS. The proxy rejects plaintext exchanges with HTTP 403, both at
initial sign-in and during token refresh. Host-side pulls use separate
[registry mirror settings](registry-mirror.md).

A kit can set OAuth `passthrough: true` to opt out of sentinel masking. This
sends the real token response into the sandbox and reduces credential isolation.
See the [`oauth` kit fields](https://github.com/docker/sandbox-kit-spec/blob/main/docs/spec/capabilities/com.docker.sandbox/credential@1.md).

There are several ways to provide that value. When more than one source has a
value for the same service, the stored secret takes precedence.

| Form                                                                        | What it is                                                   | Use it when                                                                                                      |
| --------------------------------------------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| [Stored secrets](#stored-secrets) (`sbx secret set`)                        | A value or dynamic source stored on the host and keyed by service | The default for any built-in or kit-declared service                                                          |
| [Custom secrets](#custom-secrets) (`sbx secret set-custom`)                 | A value keyed to a domain and environment variable           | The service model doesn't fit, or the agent validates the variable's format |
| OAuth                                                                       | A host-side sign-in flow; the token never enters the sandbox | The agent supports it, such as Claude Code, Codex, Cursor, or Droid                                              |
| [Registry credentials](#registry-credentials) (`sbx secret set --registry`) | Authentication for pulling images and kits                   | Pulling templates or kits from a private registry                                                                |

Providing a value and approving its use are separate steps.
[Credential bindings](#credential-bindings) record which mechanisms and domains
you authorize a kit to use. They don't store the credential value.

For multi-provider agents (OpenCode, Docker Agent), the proxy selects
credentials based on the API endpoint being called. See individual
[agent pages](../agents/) for provider-specific details.

## Stored secrets

`sbx secret set` stores credential values or dynamic secret sources on your
host, keyed by service identifier. Built-in agents declare a fixed set of
services. Custom kits can declare their own. The same `sbx secret set` flow
works for both.

Secrets whose names start with `mcp:` are reserved for the host's
[MCP gateway](../mcp-gateway.md). See [MCP secrets](#mcp-secrets) for how
these differ from agent and provider credentials.

### Where secrets are stored

The store backing `sbx secret set` depends on your operating system and session.

- On macOS, `sbx` uses the system Keychain.
- On Windows, `sbx` uses Windows Credential Manager in desktop sessions.
- On Linux, `sbx` uses the Secret Service exposed by your desktop keyring, such
  as GNOME Keyring or KDE Wallet, when available.

If your Windows session has no access to Credential Manager, as can happen
with OpenSSH, `sbx login` and `sbx secret set` use a file store under
`%APPDATA%\com.docker.sandboxes`. The store relies on the permissions it
inherits from `%APPDATA%`. The desktop and OpenSSH stores are separate. Use
the same Windows account and type of session to manage the credentials you
saved. To replace a service secret, run `sbx secret set <SERVICE>`. To remove
it, run `sbx secret rm <SERVICE>`. The `sbx logout` command signs out of
Docker in the store available to that session.

On Linux hosts without a running Secret Service — headless servers and some WSL
setups — `sbx` falls back to a file under your user config directory
`$XDG_CONFIG_HOME/com.docker.sandboxes`, which defaults to
`~/.config/com.docker.sandboxes` when `$XDG_CONFIG_HOME` is unset. The fallback
is automatic and needs no configuration. When running as root, `sbx` ignores
`XDG_CONFIG_HOME` and uses `~/.config/com.docker.sandboxes` under root's
registered home directory. See
[Storage paths when running as root](../faq.md#which-storage-paths-are-used-when-running-as-root).

When you store a secret this way, `sbx` reports that file permissions protect
it on disk.

`sbx` stores the file in a directory with `0700` permissions, the same
file-permission model used for `~/.docker/config.json`. Any user or process that
can read the file can retrieve the stored credentials, so treat the directory as
sensitive. Where available, prefer a keychain, which mediates access per
application.

If you start a Secret Service on the host later, `sbx` uses it when you store
secrets. On Ubuntu, install `gnome-keyring` separately if you want to use it.
The `docker-sbx` package lists it as a suggested dependency. For more on
running sandboxes without a desktop keyring, see
[Can I use Docker Sandboxes on headless Linux?](../faq.md#can-i-use-docker-sandboxes-on-headless-linux)

### Store a secret

```console
$ sbx secret set anthropic
```

This prompts you for the secret value interactively. Service secrets are
global by default, so the secret is available to all sandboxes. To scope a
secret to a specific sandbox instead:

```console
$ sbx secret set openai --sandbox my-sandbox
```

Adding, updating, or removing a service secret takes effect in existing local
sandboxes without a restart, including secrets configured with `--command` or
`--ref`. Sandbox-scoped secrets take precedence over global secrets.

### MCP secrets

The MCP gateway uses the same host credential store for OAuth client secrets
and custom request header secrets. These records have names starting with
`mcp:` and appear in `sbx secret ls`. They stay on the host and aren't injected
into sandboxes. The gateway uses them to authenticate connections to MCP
servers on behalf of sandboxed agents.

For setup instructions, see
[OAuth client secrets](../mcp-gateway.md#use-a-pre-registered-oauth-client) and
[custom request headers](../mcp-gateway.md#custom-request-headers). Header
secrets use the global scope and have their own
[restart requirements](../mcp-gateway.md#manage-header-secrets).

### Use a dynamic secret source

Dynamic secret sources let `sbx` retrieve a credential from an authenticated
host tool when the proxy needs it. The secret store contains the reference or
command instead of the credential value. Resolution and caching happen on the
host, and the sandbox still receives only the proxy-managed placeholder.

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

### Import from environment variables

Use `sbx secret import` to store API keys from your shell environment.

```console
$ sbx secret import
```

This scans your current session for the environment variables in the
[built-in services table](#built-in-services) below and prompts you to confirm
each one before writing. To import a single service:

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
credentials in CI, see [CI and headless use](../workflows/automation.md).

### Built-in services

Each built-in service name maps to the environment variables `sbx secret import`
reads and the API domains the proxy injects credentials into:

| Service      | Environment variables              | API domains                                                                                                                   |
| ------------ | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `anthropic`  | `ANTHROPIC_API_KEY`                | `api.anthropic.com`, `console.anthropic.com`, `claude.ai`, `mcp-proxy.anthropic.com`                                          |
| `cursor`     | `CURSOR_API_KEY`                   | `api2.cursor.sh`, `api3.cursor.sh`, `repo42.cursor.sh`, `cursor.com`                                                          |
| `droid`      | `FACTORY_API_KEY`                  | `api.factory.ai`, `app.factory.ai`, `relay.factory.ai`                                                                        |
| `github`     | `GH_TOKEN`, `GITHUB_TOKEN`         | `api.github.com`, `github.com`, `raw.githubusercontent.com`, `gist.github.com`, `copilot.github.com`, `api.githubcopilot.com` |
| `google`     | `GOOGLE_API_KEY`                   | `generativelanguage.googleapis.com`, `oauth2.googleapis.com`, `aiplatform.googleapis.com`, `vertexai.googleapis.com`          |
| `groq`       | `GROQ_API_KEY`                     | `api.groq.com`                                                                                                                |
| `mistral`    | `MISTRAL_API_KEY`                  | `api.mistral.ai`                                                                                                              |
| `nebius`     | `NEBIUS_API_KEY`                   | `api.studio.nebius.com`, `api.tokenfactory.nebius.com`                                                                        |
| `openai`     | `OPENAI_API_KEY`                   | `api.openai.com`, `openai.com`, `chatgpt.com`, `www.chatgpt.com`                                                              |
| `openrouter` | `OPENROUTER_API_KEY`               | `openrouter.ai`                                                                                                               |
| `xai`        | `XAI_API_KEY`                      | `api.x.ai`                                                                                                                    |

When you store a secret with `sbx secret set <service>`, the proxy injects
it into requests to the listed API domains.

### Services declared by kits

Use the service identifier from the kit's documentation when storing its
credential. For a kit that declares `my-service`, run:

```console
$ sbx secret set my-service
```

There's no separate registration step. The stored value and the kit's request
use the same identifier. Approve the kit's credential request when prompted.
See [Credential bindings](#credential-bindings).

When authoring a kit, declare how it uses that service. V3 uses a credential
capability, and v2 uses a top-level `credentials` list. Both examples declare the
service and permit access to its API host:

{{< tabs >}}
{{< tab name="v3" >}}

```yaml
capabilities:
  - type: com.docker.sandbox/network-policy@1
    config:
      runtime:
        allow: [api.my-service.com]
  - type: com.docker.sandbox/credential@1
    config:
      service: my-service
      phase: runtime
      apiKey:
        name: MY_SERVICE_TOKEN
        proxyManaged: true
        inject:
          - domain: api.my-service.com
            header: Authorization
            format: "Bearer %s"
```

For API keys, specify both the HTTP header and its value format, as in this
example. `sbx` doesn't use `apiKey.inject[].scheme` in v3 kits.

For OAuth, use JSON credential files and a provider that returns the refresh
token in `refresh_token`. `sbx` doesn't support TOML credential files or a
different refresh-token field.

Credentials declared for the install phase are available during install hooks.
Add the domains that receive these credentials to the network policy's
`install.allow` list. An entry in `runtime.allow` alone doesn't grant access
during installation. If a hook reads a credential environment variable,
include that name in its `env` list.

In `sbx`, the proxy stops injecting credentials into install-only domains
before the agent launches. A domain remains available for credential injection
if any runtime credential targets it, even under a different service name.
If you declare the same service for both phases, `sbx` uses the runtime
declaration's credential settings in both phases.

{{< /tab >}}
{{< tab name="v2" >}}

```yaml
credentials:
  - service: my-service
    apiKey:
      name: MY_SERVICE_TOKEN
      proxyManaged: true
      inject:
        - domain: api.my-service.com
          scheme: bearer

permissions:
  network:
    allow: [api.my-service.com]
```

{{< /tab >}}
{{< /tabs >}}

Each service declares `apiKey`, `oauth`, or both. When both resolve at runtime,
the API key takes precedence and OAuth acts as the fallback. For complete
kit-side configuration, see
[V3 credential definition](https://github.com/docker/sandbox-kit-spec/blob/main/docs/spec/capabilities/com.docker.sandbox/credential@1.md)
or [V2 credentials](../customize/kits-v2.md#credentials).

### List and remove secrets

List all stored secrets:

```console
$ sbx secret ls
SCOPE      SERVICE   SECRET
(global)   github    gho_GCaw4o****...****43qy
```

Remove a secret:

```console
$ sbx secret rm github
```

To remove a sandbox-scoped secret, pass `--sandbox`:

```console
$ sbx secret rm github --sandbox my-sandbox
```

Removing a sandbox-scoped secret restores the global secret for that service,
if one is available.

> [!NOTE]
> Running `sbx reset` deletes all stored secrets along with all sandbox state.
> You'll need to re-add your secrets after a reset.

### GitHub token

The `github` service gives the agent access to the `gh` CLI inside the
sandbox. Resolve your existing GitHub CLI token on the host:

```console
$ sbx secret set github --command 'gh auth token'
```

The daemon refreshes the token from the host command after the default cache
period. This is useful for agents that create pull requests, open issues, or
interact with GitHub APIs on your behalf.

### SSH agent

SSH agent forwarding is enabled by default. V3 kits must also request
[`ssh-agent@1`](/manuals/ai/sandboxes/customize/author/capabilities.md#support-by-capability)
for the phase where they need it. Without that request, no agent socket is
forwarded to a v3 sandbox.

When `SSH_AUTH_SOCK` is set,
Docker Sandboxes uses the value from the client that creates, starts, or joins
each sandbox. It forwards that agent into the sandbox and sets `SSH_AUTH_SOCK`
there.

If your agent exposes a stable socket path, such as the 1Password SSH agent,
configure that path for every sandbox:

```console
$ sbx settings set ssh.agentSocketPath "$SSH_AUTH_SOCK"
```

An empty [`ssh.agentSocketPath`](settings.md#sshagentsocketpath), which is the
default, uses the agent supplied by each client instead. Use
[`ssh.agentForwardingEnabled`](settings.md#sshagentforwardingenabled) to turn
forwarding on or off.

After changing forwarding or the socket selection, restart the daemon so
existing sandboxes use the new configuration:

```console
$ sbx daemon restart
```

The private keys stay on your host. Processes inside the sandbox can request
signatures from the forwarded agent, but they can't read or copy a private key.

Use SSH agent forwarding for Git operations over SSH and SSH-based commit
signing. The signing key must be loaded in the host SSH agent for sandboxed
commit signing to work. Outbound SSH connections are still subject to sandbox
network policy. For details, see
[Commit signing](../workflows/git.md#commit-signing).

## Custom secrets

> [!IMPORTANT]
> Custom secrets are experimental. Behavior, flags, and the placeholder format may
> change without notice.

For credentials that don't fit the service-identifier model — for example,
when an agent validates the environment variable format at boot — use
`sbx secret set-custom`. The secret is keyed on one or more target domains, an
environment variable name, and an optional placeholder string, instead of a
service identifier.

Prefer the [service-based flow](#stored-secrets) whenever it's an option —
the kit handles the wiring; you only provide the value.

### Set a custom secret

Custom secrets are global by default. Pass `--sandbox` to scope one to a
specific sandbox. Values must be at least eight characters long, including
values returned by dynamic sources. Existing shorter values aren't substituted
and must be replaced with longer values.

To read the value from standard input, set `API_KEY` in your host environment
and pipe it with `--value-stdin`:

```console
$ printf '%s' "$API_KEY" | sbx secret set-custom \
    --host api.example.com \
    --env API_KEY \
    --header X-Api-Key \
    --value-stdin
```

This keeps the value out of the `sbx` command arguments. Omit `--value-stdin`
to enter the value at a prompt instead. `--value-stdin` can't be combined with
`--value`, `--token`, `--ref`, or `--command`.

> [!WARNING]
> Passing a literal secret with `--value` or `--token` records it in shell
> history and exposes it in process arguments. Expanding an environment
> variable with `--value "$API_KEY"` still exposes the value in process
> arguments. Use the prompt or standard input instead.

Inside the sandbox, `API_KEY` is set to a generated placeholder (for example,
`sbx-cs-<rand>`). When a sandboxed process sends an eligible request to a
configured host, the proxy replaces the placeholder with the real value in the
request headers bound to that secret. The proxy applies this replacement only
to request headers.

### Choose request headers

Use `--header` to name the header your service reads. Repeat the flag to bind
the secret to more than one header.

Without `--header`, local custom secrets, including existing secrets without
header bindings, use the headers listed in
[`secret.custom.defaultHeaders`](settings.md#secretcustomdefaultheaders).
If your service uses another header, bind it explicitly.

Cloud custom secrets use `Authorization` by default. See
[cloud credentials](../cloud/credentials.md).

For requests eligible for credential injection, the proxy returns
`403 Forbidden` if a placeholder for the target host appears only in headers
the secret isn't bound to. The response names the placeholder and header and
explains how to fix the request. If the proxy substitutes the placeholder in a
bound header, it forwards copies in other headers unchanged.

If `sbx secret ls` warns about a secret without a header binding, use one of
the default headers or bind the header your service reads.

To change a secret's header bindings, find its placeholder on the host with
`sbx secret ls`. Run `sbx secret set-custom` with that placeholder and a
`--header` flag for every header the secret should use. For example, add
`X-Custom-Key` to a secret in `my-sandbox` that already uses `Authorization`.

```console
$ sbx secret set-custom --sandbox my-sandbox --placeholder <PLACEHOLDER> \
    --header Authorization --header X-Custom-Key
```

Use the secret's original scope. Pass `--sandbox` with its sandbox name, or omit
the flag for a global secret. This updates the header list and keeps the
original value or dynamic source, hosts, environment variable, and placeholder.
Setting the secret again without `--header` preserves its existing header
bindings. To change the headers for all secrets that use the defaults, update
the default-header setting.

Header names are case-insensitive. The CLI rejects invalid names and headers
controlled by the proxy, such as `Host` and `Content-Length`.

### When a service returns a secret

A service might include a secret in its response, for example in an error
message that repeats the request headers. When the proxy inserts a custom
secret into a request, it checks the response headers and body and masks
matching secret values before returning the response to the sandbox. It
recognizes the original value and JSON-escaped, percent-encoded, and base64
forms.

This filtering cannot guarantee that a secret stays hidden. It doesn't inspect
WebSocket messages or recognize every way a service could transform a secret,
such as splitting it across separate fields. Filtering applies only when the
proxy inserted a custom secret into the request.

Masking a secret can change the response format and make it unreadable by the
client.

For these requests, the proxy returns `502 Bad Gateway` instead of forwarding
partial responses (`206`) or responses with unsupported content encodings.

If credential approval blocks authentication on a kit-declared route, the proxy
removes authentication headers such as `Authorization` and `x-api-key`. This
also removes custom secrets placed in those headers. Custom secrets in other
headers aren't affected. See [Credential bindings](#credential-bindings).

### List custom secrets

To find stored custom secrets by host, use `--host`:

```console
$ sbx secret ls --host api.example.com
```

To filter by environment variable name, use `--env-name`:

```console
$ sbx secret ls --env-name API_KEY
```

Add `--sandbox` to list only matching secrets stored for a specific sandbox:

```console
$ sbx secret ls --host api.example.com --sandbox my-sandbox
```

The header column shows explicit bindings or `(default)` for secrets that
follow the default-header setting.

### Target multiple hosts

Repeat `--host` to cover multiple domains with the same secret — useful when
an API is split across related hostnames or when two unrelated endpoints share
a credential:

```console
$ sbx secret set-custom \
    --host api.example.com \
    --host uploads.example.com \
    --env API_KEY \
    --value <secret>
```

A `--host` value can also use wildcards, with the same syntax as
[network rule hostname patterns](../../governance/reference/network-rules.md#hostname-patterns):
`*` matches a single label (`*.example.com` covers `api.example.com`) and `**`
matches any number (`**.example.com` covers `api.example.com` and
`v2.api.example.com`).

### Resolve custom secrets dynamically

Custom secrets also accept [dynamic secret sources](#use-a-dynamic-secret-source).
Replace `--value` with either `--ref` or `--command`:

```console
$ sbx secret set-custom \
    --host api.example.com \
    --env API_KEY \
    --ref 'op://Work/Example/credential'
```

Dynamic custom secrets resolve on demand by default. Pass `--refresh` with a
duration to cache the resolved value. The verification and error-output flags
work the same as they do for service secrets. `--ref` and `--command` can't be
combined with `--value` or `--token`.

### Install npm packages from GitHub Packages

The built-in `github` service doesn't inject credentials into requests to
`npm.pkg.github.com`. To install private npm packages from GitHub Packages,
add a custom secret for that host.

On the host, authenticate the GitHub CLI with a token that can read the package.
GitHub documents a personal access token (classic) with at least `read:packages`
scope for this use. See
[Authenticating to GitHub Packages](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry#authenticating-to-github-packages).
Then register the token source, replacing `my-sandbox` with your sandbox's name:

```console
$ sbx secret set-custom \
    --sandbox my-sandbox \
    --host npm.pkg.github.com \
    --env NODE_AUTH_TOKEN \
    --command 'gh auth token'
```

The command prints a generated placeholder. For an existing sandbox, set
`NODE_AUTH_TOKEN` to that placeholder using `sbx run -e` for an agent session,
or `/etc/sandbox-persistent.sh` for future sessions. See
[Set environment variables](../usage.md#set-environment-variables).
Use the placeholder, not the actual GitHub token.

Inside the sandbox, add the following entries to your project's `.npmrc`,
replacing `@my-org` with the package's scope. Keep `${NODE_AUTH_TOKEN}` literal
so npm reads the environment variable:

```ini
@my-org:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

Install the package inside the sandbox:

```console
$ npm install @my-org/my-package
```

Replace `@my-org/my-package` with your package name. npm sends the placeholder
to `npm.pkg.github.com`, and the proxy replaces it with the token retrieved by
`gh auth token` on the host.

## Credential bindings

Kits shipped with `sbx` don't need separate credential approval. Other kits ask
you to approve the credentials they request and the domains that can receive
them. `sbx` saves these approvals in `credentials.yaml` at
`~/.config/sbx/credentials.yaml`, or `%APPDATA%\sbx\credentials.yaml` on
Windows. You can also write entries by hand.

Each entry under `bindings` is keyed by a
[service identifier](#built-in-services). Each service lists its approved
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

### First-run approval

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

### Kits that require a binding

Approval is required regardless of schema version. If a kit extends a
built-in agent, you must approve its use of the inherited credentials. You must
also approve a kit that requests the same service itself.

## Registry credentials

Registry credentials authenticate to private OCI registries when pulling
[templates](../usage.md#load-a-template) or [kits](/manuals/ai/sandboxes/customize/_index.md), and can
also let the agent pull and push images from inside the sandbox through the
host-side proxy. Use `sbx secret set --registry <host>` to store them. For
Docker Hub, `sbx` reuses your `sbx login` session — no registry secret needed.
For other registries (GitHub Container Registry, ECR, ACR, self-hosted Nexus,
and so on), store credentials with `sbx secret set --registry`.

Choose the scope by adding `--all-sandboxes`, adding `--sandbox SANDBOX`, or
passing neither:

```text
sbx secret set [--all-sandboxes | --sandbox SANDBOX] --registry HOST
```

- **Host-only** (no scope flag): `sbx` uses it to pull templates
  and kits when creating a sandbox. The credential stays on the host and is
  never available inside the sandbox.
- **All sandboxes** (`--all-sandboxes`): same as host-only, plus the proxy
  authenticates registry login requests from sandboxes. The credential stays
  on the host and is never written to the sandbox filesystem. Use it when
  agents build and publish container images.
- **Sandbox-scoped** (`--sandbox SANDBOX`): same proxy behavior as
  `--all-sandboxes`, but only for the named sandbox. Use it when only one
  sandbox needs registry access.

### Store registry credentials

Pipe a token from stdin and target the registry hostname:

```console
$ gh auth token | sbx secret set --registry ghcr.io --password-stdin
```

For registries that require a username (for example, ACR with an admin
account), add `--username`:

```console
$ echo "$ACR_PASSWORD" | sbx secret set \
    --registry myregistry.azurecr.io \
    --username myuser \
    --password-stdin
```

Add `--all-sandboxes` to make the credential available to every new sandbox:

```console
$ gh auth token | sbx secret set --all-sandboxes --registry ghcr.io --password-stdin
$ sbx run claude
```

Store all-sandboxes registry credentials before creating a sandbox. Existing
sandboxes don't pick up all-sandboxes registry credentials added later. To add
registry access to an existing sandbox, use a sandbox-scoped credential instead.

To scope the credential to a single sandbox, store it under that sandbox's name:

```console
$ gh auth token | sbx secret set --sandbox my-app --registry ghcr.io --password-stdin
```

For v2 kits on Docker Hub, `sbx kit pull` and `sbx kit push` use the session from
`sbx login`. For other registries, both commands use these credentials. Both
commands fall back to the Docker credential store, so credentials from
`docker login` also work. V3 kits are
[published with Docker Buildx](/manuals/ai/sandboxes/customize/author/distribute.md#publish-an-image),
which uses the credentials from `docker login`.

### Trust a private registry authentication endpoint

Use `--registry-auth-endpoint` with `--registry` when a self-hosted registry
authenticates sandbox requests through a separate host. For example, a
self-hosted GitLab registry at
`registry.example.com` might advertise `https://gitlab.example.com/jwt/auth`
as the `realm` in its Registry v2 `WWW-Authenticate: Bearer` challenge.

Store the credential and trust that endpoint for a specific sandbox:

```console
$ echo "$GITLAB_PAT" | sbx secret set --sandbox my-app \
    --registry registry.example.com \
    --username "$GITLAB_USER" \
    --registry-auth-endpoint https://gitlab.example.com/jwt/auth \
    --password-stdin
```

Replace the example hosts with your registry and authentication hosts, and set
`GITLAB_USER` and `GITLAB_PAT` to your GitLab username and personal access token.

This authorizes the proxy to send the stored registry credential to
`https://gitlab.example.com/jwt/auth` to exchange it for a registry token. The
advertised realm must use HTTPS and match the configured host and path exactly.
Other paths on that host, including `/jwt/auth/`, aren't covered. The endpoint
URL must contain no embedded credentials, query string, or fragment. Token
requests can still include protocol parameters such as `service` and `scope`.

Without this flag, the proxy accepts authentication endpoints on the registry's
own host and built-in registry relationships, such as Docker Hub's authentication
host. Other authentication hosts require explicit configuration.

### Remove registry credentials

Remove both the host-only and all-sandboxes entries for a registry:

```console
$ sbx secret rm --registry ghcr.io -f
```

To remove only the all-sandboxes entry and leave the host-only credential in
place, pass `--all-sandboxes`:

```console
$ sbx secret rm --all-sandboxes --registry ghcr.io -f
```

To remove a sandbox-scoped credential, pass the sandbox name:

```console
$ sbx secret rm --sandbox my-sandbox --registry ghcr.io -f
```

## Best practices

- Use [stored secrets](#stored-secrets) to provide credentials. For details on
  how `sbx` protects them on the host, see
  [Where secrets are stored](#where-secrets-are-stored).
- Don't set API keys manually inside the sandbox. Sandbox agents are
  pre-configured to use proxy-managed credentials.
- Registry credentials stay on the host and are injected by the proxy when a
  sandbox authenticates to the registry. Reserve them for sandboxes that need
  registry access, and prefer sandbox scope over `--all-sandboxes` to limit
  exposure.
- Several agents support OAuth as another secure option: the flow runs on the
  host, so the token is never exposed inside the sandbox. If you haven't stored
  a credential, the agent prompts you to authenticate — Codex prompts on the
  host from `sbx run codex`, while Claude Code, Cursor, and Droid prompt
  interactively inside the sandbox. To authenticate ahead of time, run
  `sbx secret set openai --oauth` for Codex or use `/login` inside Claude
  Code; Cursor and Droid have no ahead-of-time option, so their sign-in prompt
  appears when the agent starts. See the individual [agent pages](../agents/)
  for each agent's flow.
- If you store credentials in 1Password or AWS Secrets Manager, see
  [Sourcing credentials from 1Password](../workflows/authentication.md#source-credentials-from-1password)
  and [Sourcing credentials from AWS Secrets Manager](../workflows/authentication.md#source-credentials-from-aws-secrets-manager).

## Custom templates and placeholder values

When building custom templates or installing agents manually in a shell
sandbox, some agents require environment variables like `OPENAI_API_KEY` to be
set before they start. Set these to placeholder values (e.g. `proxy-managed`)
if needed. The proxy injects actual credentials regardless of the environment
variable value.
