---
title: Local sandbox architecture
weight: 100
description: How the local Docker Sandboxes runtime mounts workspaces, stores data, and routes traffic through the host.
keywords: docker sandboxes, architecture, microVM, workspace mounting, sandbox lifecycle
aliases:
  - /ai/sandboxes/architecture/
---

A local sandbox runs in a lightweight virtual machine (microVM) on your
computer. The agent uses the VM's filesystem and Docker daemon. The local runtime mounts any project
directories you share and routes outbound TCP connections through a proxy
on the host. See the [security model](security/_index.md) for what the
agent can access through those connections and mounts.

## Workspace storage

See [Workspaces and files](workspaces.md) to choose how to share a project
with the agent.

When you start an agent from a project directory with `sbx run`, the runtime
mounts that directory into the VM. The agent and your editor work on the
same files. By default the directory has the same absolute path on both
sides, so paths in build output also work on your host. You can choose a
different sandbox path for [additional workspaces](/manuals/sandboxes-cli/usage.md#multiple-workspaces).

With [clone mode](/manuals/sandboxes-cli/usage.md#clone-mode), the runtime
mounts the host repository read-only at `/run/sandbox/source`. The agent
makes its changes in a private clone on a separate volume. That distinction
matters when you [move the sandbox](local-handoff.md#which-files-move-with-you).

You can omit the workspace path from
`sbx create` to create a sandbox without a host workspace. The working
directory then comes from the template image's `WORKDIR`. Docker's agent
templates use `/home/agent/workspace`, which is also the fallback if the
image has no usable absolute `WORKDIR`. Files written there stay in the
sandbox across stops and restarts.

> [!WARNING]
> Avoid mounting network-attached or remote storage (network drives, SMB/NFS
> shares, or cloud-synced folders) as a workspace. The sandbox accesses
> workspaces through a filesystem passthrough, so every file read and write
> goes over the network. This adds latency and slows agent performance.

## Storage and persistence

Restarting a local sandbox reuses its VM. Installed packages, Docker images,
agent history, and files in its private workspace persist between runs. For
what happens to those files on removal, see [Sandbox lifecycle](lifecycle.md#keep-your-files).

Each sandbox maintains its own Docker daemon state, image cache, and package
installations. Multiple sandboxes don't share images or layers. The
[shared agent skills store](/manuals/sandboxes-cli/workflows/agent-skills.md) is an exception:
sandboxes created for supported agents mount the same host-side store read-only
by default. Use `--skills` or
[`skills.defaultMode`](/manuals/sandboxes-cli/configuration/settings.md#skillsdefaultmode)
to choose another mode at
creation. Existing sandboxes retain their mounts until recreated.

Each sandbox consumes disk space for its VM image, Docker images, container
layers, and volumes, and this grows as you build images and install packages.

The runtime caches reads from directly mounted directories on your computer
to speed up operations such as `git status`. See [Troubleshoot filesystem
performance](/manuals/sandboxes-cli/troubleshooting.md#filesystem-operations-are-slow-in-large-repositories)
for details about Virtiofs caching.

## Networking

All outbound TCP traffic from the sandbox routes through a proxy on your host.
Agents use a forward proxy for HTTP and HTTPS; other TCP traffic is forwarded
transparently. Both paths enforce network policy, the rules that decide which
destinations a sandbox can reach. For how those rules apply to a request, see
[Outbound network access](network-access.md). The forward proxy also handles [credential injection](credentials/injection.md).
See [Network isolation](security/isolation.md#network-isolation) for the traffic
each protocol supports and [Network defaults](security/defaults.md#network-defaults)
for the rules a local sandbox starts with.

### Follow an authenticated request

Step through the following diagram to see where Docker Sandboxes checks network
policy and replaces a placeholder with the stored credential before forwarding
the request.

{{< interactive-diagram src="diagrams/credential-injection.yaml" >}}

### Upstream proxy

If your network uses an upstream proxy for HTTP or HTTPS, the sandbox's
host-side proxy can forward requests through it. Destinations reachable
directly from your host can use the direct route.

By default, both sandbox traffic and the daemon's own traffic follow your OS
system proxy, so this usually works without any configuration. To set a proxy
explicitly — with a proxy URL, a PAC file, a SOCKS5 proxy, or separate settings
for sandbox and daemon traffic — see
[Configure an upstream proxy](/manuals/sandboxes-cli/configuration/upstream-proxy.md). Upstream proxy support is
experimental and subject to change.

Only HTTP and HTTPS traffic can be forwarded to an upstream proxy. Other TCP
traffic can't be redirected to a proxy.

## MCP gateway

Supported agents use one gateway endpoint to [call MCP tools](mcp-tools.md). The
gateway runs on your host and forwards calls to the servers you register.

Registered MCP servers can be remote endpoints, or they can be local stdio
servers launched on the host. Local stdio servers don't run inside the sandbox
VM. The gateway uses Docker on the host to launch a local stdio server packaged
as an OCI image or registered with an explicit `docker` command.

If your organization sets [MCP policies](/manuals/ai-governance/organization/policies/mcp.md),
the gateway checks whether you can register a server and whether an agent
can call its tools, read its resources, or retrieve its prompts. These
checks also apply to the gateway's own tools.

## Comparison to alternatives

| Approach                                            | Isolation            | Docker access      | Use case           |
| --------------------------------------------------- | -------------------- | ------------------ | ------------------ |
| Sandboxes (microVMs)                                | VM (hypervisor)    | Isolated daemon    | Autonomous agents  |
| Container with socket mount                         | Partial (namespaces) | Shared host daemon | Trusted tools      |
| [Docker-in-Docker](https://hub.docker.com/_/docker) | Partial (privileged) | Nested daemon      | CI/CD pipelines    |
| Host execution                                      | None                 | Host daemon        | Manual development |

Each local sandbox runs a VM and its own Docker daemon. An agent can build
images and run containers there while your host daemon and its containers
remain separate.
