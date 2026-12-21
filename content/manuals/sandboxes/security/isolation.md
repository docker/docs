---
title: Isolation layers
weight: 20
description: How Docker Sandboxes isolate AI agents using hypervisor, network, Docker Engine, workspace, and credential boundaries.
keywords: docker sandboxes, isolation, hypervisor, network, credentials, workspace, git
aliases:
  - /ai/sandboxes/security/isolation/
  - /ai/sandboxes/security/workspace/
---

{{% include "sandboxes-local-scope.md" %}}

A local sandbox has its own Linux kernel and Docker Engine. Even with sudo
access inside the VM, an agent can use host resources only through the
workspaces, network connections, and other integrations you share.

## Hypervisor isolation

Every sandbox runs inside a lightweight virtual machine (microVM) with its own Linux kernel.
Unlike containers, which share the host kernel, a sandbox VM cannot access host
processes, files, or resources outside its defined boundaries.

- **Process isolation:** separate kernel per sandbox; processes inside the VM
  are invisible to your host and to other sandboxes
- **Filesystem isolation:** a host workspace is shared when you pass a
  workspace path or use `sbx run`, which defaults to the current directory.
  For supported agents that haven't opted out, the dedicated
  [shared skills store](/manuals/sandboxes-cli/workflows/agent-skills.md) is also shared with the
  host. The rest of the VM filesystem persists across restarts but is removed
  when you delete the sandbox. Symlinks pointing outside the workspace scope
  are not followed.
- **Full cleanup:** when you remove a sandbox with `sbx rm`, the VM and
  everything inside it is deleted

The agent runs as a non-root user with sudo privileges inside the VM. The
hypervisor boundary is the isolation control, not in-VM privilege separation.

### Host clipboard

By default, processes in a local sandbox can't write text to your host
clipboard. To grant that access, turn on
[`clipboard.textCopy`](/manuals/sandboxes-cli/configuration/settings.md#clipboardtextcopy). While
it's on, sandboxed processes can replace the text on your host clipboard.
If you run untrusted code with this setting on, check the clipboard contents
before pasting on the host.

Sandboxed processes can't read your host clipboard text directly.
When you paste text into your host terminal, the terminal sends it to the
sandbox as input. You can also select and copy sandbox output in the terminal
with the setting off. For clipboard images, see
[`clipboard.imagePaste`](/manuals/sandboxes-cli/configuration/settings.md#clipboardimagepaste).

## Network isolation

Each sandbox has its own isolated network. Sandboxes cannot communicate
directly with each other or share a network with your host. To reach a service
running on the host through a policy-controlled connection, see
[Accessing host services from a sandbox](/manuals/sandboxes-cli/workflows/development.md#accessing-host-services-from-a-sandbox).

All outbound TCP traffic passes through a proxy on your host that enforces
network policy. The sandbox routes traffic through either a forward proxy or a
transparent proxy depending on the client's configuration. Both enforce the
network policy. For how a connection is allowed or blocked, see
[Outbound network access](../network-access.md). Only the
forward proxy [injects credentials](/manuals/sandboxes-cli/configuration/credentials/_index.md) for AI services.

Outbound UDP is disabled by default. When you turn on
[experimental UDP egress](/manuals/ai-governance/local/network-rules.md#allow-outbound-udp),
network policy controls its destinations. ICMP is blocked. DNS queries use the
sandbox's internal resolver. The resolver answers a query when an allow rule
matches the name, even if a deny rule blocks connections to that name. For
details, see
[DNS resolution and deny rules](../../ai-governance/local/network-rules.md#dns-resolution-and-deny-rules).
Under Balanced and Locked Down, TCP connections are allowed only when a policy
rule matches the destination. Under Open, all outbound TCP traffic is allowed
unless a deny rule or organization policy restricts it.

For how network presets set the starting rules, see
[Start from a preset](/manuals/ai-governance/local/_index.md#start-from-a-preset),
or run `sbx policy ls` to list the active rules on your machine. To forward
allowed traffic through a corporate or upstream proxy, see
[Configure an upstream proxy](/manuals/sandboxes-cli/configuration/upstream-proxy.md).

## Docker Engine isolation

Agents often need to build images, run containers, and use Docker Compose.
Mounting your host Docker socket into a container would give the agent full
access to your environment.

Docker Sandboxes avoid this by running a separate [Docker
Engine](/manuals/engine/_index.md) inside the sandbox environment, isolated from
your host. When the agent runs `docker build` or `docker compose up`, those
commands execute against that engine. The agent has no path to your host Docker
daemon.

This Docker Engine boundary applies to processes running inside the sandbox VM.
It doesn't apply to local stdio MCP servers registered through the
[MCP gateway](/manuals/sandboxes-cli/mcp-gateway.md). Those servers run on the host, outside the
sandbox VM. If a local MCP server starts a Docker container, it uses Docker on
the host.

The agent and the sandbox's Docker Engine run in the same VM. Containers
created through the sandbox's Docker Engine also run inside the VM:

```mermaid
flowchart TB
  subgraph host["Host system"]
    subgraph hostd["Host Docker daemon"]
      hc["Your containers and images"]
    end
    subgraph vm["Sandbox (microVM)"]
      a["Agent"]
      subgraph e["Sandbox Docker engine"]
        c["Containers created by agent"]
      end
      a -->|"docker build / compose up"| e
    end
  end
  style host fill:#3b82f622,stroke:#3b82f6
```

## Workspace isolation

When you create a sandbox, choose how the agent receives a workspace:

- **Mountless** (no path to `sbx create`): the sandbox doesn't receive a host
  workspace. The agent works in the sandbox's own filesystem.
- **Direct mount** (a path such as `.`): the agent has read-write access to
  your working tree. There is no boundary between the agent's edits and your
  host filesystem.
- **Clone mode** (`--clone` and a Git path): your repository is mounted
  read-only into the VM and the agent works on a private clone inside the VM.
  The agent's edits never reach your host until you fetch them.

See [Git workflows](/manuals/sandboxes-cli/workflows/git.md) for direct-mount and clone-mode
workflows.

### Mountless

Omit the workspace path from `sbx create` to create a mountless sandbox, then
attach by name:

```console
$ sbx create --name scratch claude
$ sbx run --name scratch
```

The agent uses the sandbox template's default working directory.
Docker-provided agent templates use `/home/agent/workspace`. If the template
doesn't define a usable absolute working directory, the daemon uses that path.
Files there stay within the sandbox, persist across stops and restarts, and are
deleted when you remove the sandbox. A mountless sandbox doesn't expose a host
project directory, but separately configured host resources such as the shared
skills store can still be mounted.

### Direct mount

Pass a workspace path to share it into the VM as a read-write mount. The agent
and the host see the same files, and changes the agent makes appear on your
host as soon as they're written. `sbx run` mounts the current directory when
you don't pass a path:

```console
$ sbx run claude
```

Direct mounts enforce access by path. If a workspace file is a hard link to a
file outside the workspace, the agent can read and modify the underlying file
through the workspace path. Changes affect every hard link to that file,
including links outside the authorized workspace. Filesystem access policies
do not block this access because they evaluate the workspace path rather than
other paths to the same file. [Clone mode](#clone-mode) prevents writes through
the primary workspace by mounting the host repository read-only.

Direct mount gives the agent broad write access to your workspace. The agent
can create, modify, or delete workspace files, including:

- Source code and configuration files
- Build files (`Makefile`, `package.json`, `Cargo.toml`)
- Git hooks (`.git/hooks/`)
- CI configuration (`.github/workflows/`, `.gitlab-ci.yml`)
- IDE configuration (`.vscode/tasks.json`, `.idea/` run configurations)
- AI project configuration and settings (`.claude/`, `.codex/`)
- Hidden files, shell scripts, and executables

Some of these files execute code when you trigger normal development
actions — committing, pushing, building, or opening the project in an IDE.
Review them after any agent session before performing those actions:

- Git hooks (`.git/hooks/`) run on commit, push, and other Git actions.
  These are inside `.git/` and don't appear in `git diff` output —
  check them separately with `ls -la .git/hooks/`.
- CI configuration (`.github/workflows/`, `.gitlab-ci.yml`) runs on
  push.
- Build files (`Makefile`, `package.json` scripts, `Cargo.toml`) run
  during build or install steps.
- IDE configuration (`.vscode/tasks.json`, `.idea/`) can run tasks
  when you open the project.
- AI project configuration and settings (`.claude/settings.json`,
  `.codex/config.toml`) can define hooks and startup commands that
  execute automatically.

#### Sandbox environment files

Sandbox environment files can declare lifecycle and credential commands that
run on the host with your privileges. Before running these commands, `sbx`
shows them in an environment plan and asks for approval. Review the plan before
you approve host commands.

For file placement and read-only protection, see
[Sandbox environment files](/manuals/sandboxes-cli/configuration/environment-files.md#workspace).

> [!WARNING]
> Treat sandbox-modified workspace files the same way you would treat a pull
> request from an untrusted contributor: review before you trust them on
> your host.

### Clone mode

When you start a sandbox with [`--clone`](/manuals/sandboxes-cli/usage.md#clone-mode), the agent
never works directly against your host repository. Even with full root
inside the VM, it cannot modify your `.git` directory, your working tree,
or any tracked file on your host.

> [!IMPORTANT]
> Clone mode protects your host repository from modification, **not from
> inspection**. Your repository is still mounted read-only into the sandbox,
> including untracked files and files excluded by `.gitignore`. Files such as
> `.env` remain readable by the agent. Store secrets outside your working
> directory or use [credential isolation](#credential-isolation) instead.

```mermaid
flowchart LR
  subgraph host["Host repository (untouched)"]
    direction TB
    repo[".git/ + working tree"]
    remote["remote sandbox-&lt;name&gt;"]
  end
  subgraph vm["Sandbox VM"]
    direction TB
    mount["/run/sandbox/source<br/>(read-only bind mount)"]
    clone["private clone (RW)<br/>agent edits here"]
    upload["git upload-pack"]
  end
  repo -->|"read-only bind mount"| mount
  mount -->|"git clone"| clone
  clone --> upload
  upload -->|"git fetch via daemon socket"| remote
```

How the boundary is enforced:

- Your repository's Git root is mounted at `/run/sandbox/source` as
  read-only. The mount covers your entire working directory, including
  untracked files and files excluded by `.gitignore`. Nothing the agent
  does inside the VM can write back through that mount, but all files
  under the Git root are readable inside the sandbox. This includes
  credential files not tracked by Git, such as `.env`.
- The agent works on a private clone that lives inside the sandbox. The
  clone has its own index, its own refs, and its own working tree. Writes
  to the clone never reach your host.
- Your host repository gets a `sandbox-<sandbox-name>` Git remote for
  fetching commits from the sandbox. By default, fetching uses the daemon
  socket, restricted to your host user. Fetching downloads commits into your
  host repository; you choose which changes to bring into your working tree
  by checking out or merging a fetched branch. For compatibility mode and
  remote lifecycle details, see
  [Sandbox remote behavior](/manuals/sandboxes-cli/workflows/git.md#sandbox-remote-behavior).

The practical guarantees:

- The agent cannot modify any tracked file or any byte under `.git/` on
  your host. A compromised or buggy agent cannot drop a
  `.git/hooks/pre-commit`, alter `.github/workflows/`, or sneak changes
  into your working tree.
- Concurrent `git` commands on the host and inside the sandbox cannot
  race on a shared `.git/index` or shared refs — there is no shared
  writable Git state.
- The private clone has its own Git configuration. The agent can still read
  the source repository's `.git/config` through the read-only mount,
  including any credentials stored in that file.

Use clone mode whenever you want a strong boundary between the agent's
Git activity and your host repository — for example when running an
unfamiliar agent, running multiple agents on the same repository at once,
or keeping your working tree clean while the agent works.

## Credential isolation

When an agent uses a proxy-managed API key, the host proxy adds the key
to matching HTTPS requests. The stored key stays outside the sandbox.

Processes inside the sandbox can read credentials you put in environment
variables or files they can access. Some clients also need direct access to
OAuth tokens. See [How credential injection works](../credentials/injection.md)
for how managed sign-in and OAuth passthrough differ.

SSH agent forwarding is enabled by default. Private keys stay on the host, but
any process inside the sandbox can ask the forwarded agent to authenticate or
sign data. Docker Sandboxes forwards only sockets it recognizes as SSH agents.
A sandbox receives no SSH agent when forwarding is disabled, the configuration
is unavailable, or the selected socket can't be used.

For how to store and manage credentials, see [Credentials](/manuals/sandboxes-cli/configuration/credentials/_index.md).
