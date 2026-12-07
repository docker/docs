---
title: FAQ
weight: 140
description: Frequently asked questions about Docker Sandboxes.
keywords:
  - docker sandboxes
  - sbx
  - faq
  - sign in
  - telemetry
  - clipboard
  - image paste
  - pricing
  - commercial use
  - allowlist
  - firewall
  - domains
  - proxy
schema:
  type: FAQPage
  name: Docker Sandboxes FAQ
  about: sandboxes
---

Host integration and workspace instructions on this page describe local
sandboxes. See [Local and cloud differences](cloud/local-vs-cloud.md) before
adapting those workflows to the cloud.

{{% question title="Is Docker Sandboxes free? Can I use it commercially?" %}}

The `sbx` CLI and local sandbox compute are free to use, including for
commercial and professional work. Cloud sandbox compute uses a
[pay-as-you-go subscription](/manuals/agentic-platform/signup.md#billing).
Model-provider charges are separate from sandbox compute.

Organization governance for local sandboxes includes centrally managed network,
filesystem, and MCP policies,
[sign-in enforcement](../governance/organization/sign-in-enforcement.md),
and [audit logs](../governance/organization/audit/_index.md). These
[organization governance features](../governance/organization/_index.md) require a separate paid
subscription —
[contact Docker Sales](https://www.docker.com/products/ai-governance/#contact-sales)
to get started.

{{% /question %}}

{{% question title="Why do I need to sign in?" %}}

Docker Sandboxes is built around the idea that you and your agents are a team.
Signing in gives each sandbox a verified identity, which lets Docker:

- **Tie sandboxes to a real person.** Governance matters when agents can build
  containers, install packages, and push code. Your Docker identity is the
  anchor.
- **Enable team features.** Team-scale features like
  [organization governance](../governance/organization/_index.md), shared environments, and audit logs
  need a concept of "who," and adding that later would be worse for everyone.
- **Authenticate against Docker infrastructure.** Sandboxes pull images, run
  daemons, and talk to Docker services. A Docker account authenticates those
  requests.

Your Docker account email is only used for authentication, not marketing.

{{% /question %}}

{{% question title="Can I enforce sandbox policies across my organization?" %}}

Yes. Admins can centrally manage network, filesystem, and MCP policies. These
controls apply to local sandboxes in the organization. When organization
governance is active, only organization allow rules grant access: local allow
rules set with `sbx policy` are no longer evaluated, while local deny rules
still apply on top.

See
[How organization policy relates to local and kit rules](../governance/organization/policies/_index.md#how-organization-policy-relates-to-local-and-kit-rules).
This feature requires a separate paid subscription —
[contact Docker Sales](https://www.docker.com/products/ai-governance/#contact-sales)
to get started.

Cloud sandboxes use separate network policy configuration.
See [Cloud network policy](cloud/network-policy.md) for cloud controls.

{{% /question %}}

{{% question title="Which domains do I need to allow for Docker Sandboxes to work?" %}}

If your organization restricts outbound network access with a firewall or
proxy, add the following domains to your allowlist so that `sbx` can
authenticate, pull images, and report diagnostics for local sandboxes.
Cloud operations also connect to `https://api.sandboxes-cloud.docker.com`.

| Domain                                               | Description             |
| ---------------------------------------------------- | ----------------------- |
| `https://login.docker.com`                           | Authentication          |
| `https://hub.docker.com`                             | Docker Hub              |
| `https://api.docker.com`                             | Docker API              |
| `https://marlin-2.docker.com`                        | Telemetry               |
| `https://marlin-api.docker.com`                      | Telemetry               |
| `https://registry-1.docker.io`                       | Docker pull/push        |
| `https://auth.docker.io`                             | Registry authentication |
| `https://dhi.io`                                     | Docker Hardened Images  |
| `https://sbx-diagnostics.s3.us-east-1.amazonaws.com` | Diagnostics upload      |

{{% /question %}}

{{% question title="What telemetry do the CLI and local daemon collect?" id="does-the-cli-collect-telemetry" %}}

The `sbx` CLI collects basic usage data about CLI invocations:

- Which command you ran
- Whether it succeeded or failed
- How long it took
- Your host operating system, including the macOS version or Windows version and
  build number. Linux OS versions are not collected.
- Your Docker account ID, if you're signed in and the ID is available

CLI usage telemetry does not include your prompts or code. Cloud sandboxes
execute on Docker-managed infrastructure, so files you transfer to them are
stored in the cloud.

The local daemon also collects usage events for the MCP gateway. These events
identify the sandbox by its UUID and include the agent category. When the
daemon records an event, it can associate the event with the signed-in Docker
account it has identified. Other fields vary by event type.

- Gateway startup attempts can include the static or dynamic tool mode, outcome,
  duration, and the number of configured servers. They can also include counts
  for servers that connected, failed to connect, or were awaiting authorization.
- Client connections can include the client category and protocol revision.
- Server connection attempts can include the server type, transport, source,
  authentication method, outcome, and duration.
- Tool calls, resource reads, and prompt requests can include the operation,
  duration, and outcome, including policy denials.

Gateway usage events omit sandbox names, user-defined server and tool names,
raw client names and versions, endpoint URLs, resource URIs, commands, headers,
credentials, tool arguments, prompt text, request and response contents, and
raw error messages. These events can include fixed gateway tool names such as
`mcp-find`.

To turn off usage analytics for the local CLI and daemon, including the MCP
gateway, save the [`telemetry.disabled`](configuration/settings.md#telemetrydisabled)
preference and restart the daemon.

```console
$ sbx settings set telemetry.disabled true
$ sbx daemon restart
```

The next CLI invocation uses the saved preference. A running daemon keeps its
previous telemetry setting until you restart it.

You can also set `SBX_NO_TELEMETRY=1` in the host shell. This applies to the
CLI and daemon when they start with the variable in their environment. The
following commands set it for the shell and restart the local daemon through
`sbx`.

```console
$ export SBX_NO_TELEMETRY=1
$ sbx daemon restart
```

Setting `SBX_NO_TELEMETRY=0` leaves a saved opt-out in effect.

AI Governance audit records capture policy decisions and sandbox session
lifecycle events for governed users. After either analytics opt-out, audit
records continue to follow your organization's
[audit configuration](../governance/organization/audit/_index.md).

{{% /question %}}

{{% question title="How do I set custom environment variables inside a sandbox?" %}}

Starting with `sbx` version 0.39.0, use `-e`/`--env` or `--env-file` with
`sbx run` and `sbx create`. See
[Set environment variables](usage.md#set-environment-variables) for syntax,
precedence rules, persistent configuration for an existing sandbox, and
guidance for credentials.

Variables in `/etc/sandbox-persistent.sh` are available to interactive sessions
and agents started with `sbx run`. A variable only takes effect for sessions
and agents started after it's added. Restart a running agent, or stop and start
the sandbox, to pick up the new value.

{{% /question %}}

{{% question title="Why do agents run without approval prompts?" %}}

The sandbox itself is the safety boundary. Because agents run inside an
isolated microVM with [network isolation](security/isolation.md#network-isolation),
[credential isolation](security/isolation.md#credential-isolation), and no access to your host
system outside explicitly shared paths, the usual reasons for approval prompts
(preventing destructive commands, network access, file modifications) are
handled by the sandbox isolation layers instead.

If you prefer to re-enable approval prompts, change the permission mode
inside the session. Most agents let you switch permission modes after
startup. In Claude Code, use the `/permissions` command to change the mode
interactively.

To make approval prompts the default for every session, set the launch command
in an [environment file](configuration/environment-files.md#set-the-launch-command)
or in your workload's Dockerfile. See
[Build an agent kit](/manuals/ai/sandboxes/customize/author/build-an-agent.md).

{{% /question %}}

{{% question title="How do I know if my agent is running in a sandbox?" %}}

Ask the agent. The agent can see whether or not it's running inside a sandbox.
In Claude Code, use the `/btw` slash command to ask without interrupting an
in-progress task:

```text
/btw are you running in a sandbox?
```

{{% /question %}}

{{% question title="Why doesn't the sandbox use my user-level agent configuration?" %}}

Local sandboxes don't import your complete user-level agent configuration. Hooks,
settings, and other files under directories such as `~/.claude` remain on the
host. Project-level configuration in the working directory remains available
inside the sandbox.

Shared agent skills are the exception. Use `sbx skills add` to install skills
from a Git repository, or run `sbx skills import` to copy skills from supported
host directories. `sbx` keeps the skills in a persistent store shared with
sandboxes. See [Share agent skills](workflows/agent-skills.md) for repository
management, supported host directories, mount behavior, and per-sandbox
opt-out.

Keep project-specific skills and other agent configuration in the project
itself. This versions the configuration alongside the code. Don't use symlinks
to host paths because a sandboxed agent can't follow them outside the sandbox.

{{% /question %}}

{{% question title="Can I paste images into an agent?" %}}

In local sandboxes, image paste is off by default. Text paste works because the
terminal sends it directly. Pasting an image or screenshot with `Ctrl+V` is different:
the agent reads it from your host clipboard, and the sandbox blocks that access
unless you opt in.

Turn on [`clipboard.imagePaste`](configuration/settings.md#clipboardimagepaste):

```console
$ sbx settings set clipboard.imagePaste true
```

`Ctrl+V` then pastes host images into agents that read the clipboard, including
Claude Code and Codex. The setting takes effect within a few seconds, even for
running sandboxes.

Clipboard images larger than 64 MiB are ignored. The agent receives an empty
clipboard instead.

This is opt-in because it relaxes the sandbox's isolation: when enabled, a process
inside the sandbox can read your host clipboard through the host-side proxy. The
exposure is narrow — reads happen only on a paste, return image data only
(`image/png`), and clipboard content is never cached or logged — but it's still
host data crossing into the sandbox, so it stays off until you turn it on.

To turn it back off:

```console
$ sbx settings set clipboard.imagePaste false
```

{{% /question %}}

{{% question title="Which storage paths are used when running as root?" %}}

On Unix, running `sbx` as root uses the home directory registered for root in
the operating system and the default storage, credential, and daemon endpoint
locations under that home. Inherited overrides for these locations, including
`HOME`, `XDG_CONFIG_HOME`, `XDG_STATE_HOME`, `XDG_CACHE_HOME`,
`SANDBOXES_STORAGE_ROOT`, and `DOCKER_SANDBOXES_API`, are ignored. Commands run
as an ordinary user keep their existing paths and environment overrides.

Before upgrading, stop any older root daemon that uses custom storage. The
custom storage data is left untouched.

{{% /question %}}

{{% question title="Can I use Docker Sandboxes on headless Linux?" %}}

Yes. On headless Linux hosts and WSL setups without a running Secret Service,
`sbx` stores secrets in a file protected by file permissions. No setup is
required. For storage paths, root-user behavior, and security considerations,
see [Where secrets are stored](configuration/credentials.md#where-secrets-are-stored).

To keep secrets in a keyring instead, run a Secret Service on the host before
storing them: install `gnome-keyring` and start `dbus-run-session`, or run the
keyring daemon under a login session that unlocks it. Once a working Secret
Service is available, `sbx` stores new secrets in the keychain again.

{{% /question %}}
