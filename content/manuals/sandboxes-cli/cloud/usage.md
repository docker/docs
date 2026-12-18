---
title: Use cloud sandboxes
description: Create and manage Docker cloud sandboxes with the sbx CLI, including file transfer, commands, ports, storage, and lifecycle controls.
keywords: docker sandboxes, cloud sandbox, sbx cloud, cloud ports, sandbox ttl
weight: 20
aliases:
  - /ai/sandboxes/cloud/usage/
---

Use the `--cloud` flag with supported `sbx` commands to create and manage
sandboxes on Docker-managed infrastructure. Cloud operations use cloud IDs,
names, resources, and lifecycle controls rather than the local sandbox daemon.

## Create a sandbox

For a coding agent, [choose a model source](../start.md) when you launch it.
The following example uses Claude Code with your own provider.

Create a sandbox and attach to its agent:

```console
$ sbx --cloud run --new claude --name cloud-project
```

This pay-as-you-go sandbox has a one-hour time limit by default. To set a
deadline or run without one, see [Manage cloud sandbox lifetimes](lifetimes.md).

Launches that bake a kit template also create a fresh sandbox.

To create the sandbox without opening an agent session, use `create`:

```console
$ sbx --cloud create --name cloud-project claude
```

The command prints the cloud sandbox ID.

Cloud sandbox names must be 2–63 characters long, contain only ASCII letters,
numbers, and hyphens, and start and end with a letter or number. The name
`default` is reserved. Periods accepted in local sandbox names aren't accepted
in the cloud.

Cloud creation doesn't accept workspace paths. For example,
`sbx --cloud run claude .` returns an error because `.` refers to the local
filesystem.

### Choose resources and platform

On sbx +, you can use one included cloud sandbox per account. If
`sbx --cloud run --help` lists `included` among the values for `--type`, you can
select it when creating a cloud sandbox with `run`, `create`, `env run`,
or `env create`. For example:

```console
$ sbx run --cloud --type included claude
```

The service allocates the resources for this type. Omit `--cpus` and
`--memory` when using `--type`. A single published workload kit such as
`claude` can run on included compute when the cloud service can pull its
image. If the CLI must upload an image, choose a pay-as-you-go size. This
applies when you combine a v3 workload kit with a v3 mixin such as
`docker/inference`. To [use Docker AI Models on included compute](/manuals/sandboxes/get-started.md#use-your-included-sandbox),
launch from the web console.

For pay-as-you-go compute, the default is 2 CPUs and 4 GiB of memory.
Use a size name with `--type` to select a different configuration. Cloud
`schedule create`, `schedule update`, and `template load` accept only the
pay-as-you-go sizes in this table.

| Size | CPUs | Memory |
| --- | --- | --- |
| micro | 1 | 2 GiB |
| small | 2 | 4 GiB |
| medium | 4 | 8 GiB |
| large | 8 | 16 GiB |
| xl | 16 | 32 GiB |

For example, `--type medium` selects 4 CPUs and 8 GiB of memory:

```console
$ sbx --cloud create --name cloud-project --type medium claude
```

You can also specify resources with `--cpus` and `--memory`. If you specify
only one, the CLI selects the matching value for the other. Unsupported
combinations are rejected.

Use `--platform linux/amd64` or `--platform linux/arm64` to select an
architecture supported by your account. This matters when you plan to
[move the sandbox to your machine](move.md): the architectures must match.

## Reuse a sandbox

Attach to an existing sandbox by ID or name:

```console
$ sbx --cloud attach cloud-project
```

Run the agent with `--name` to reuse an existing sandbox. If the sandbox
doesn't exist, the command creates it:

```console
$ sbx --cloud run claude --name cloud-project
```

Without `--name`, an interactive run offers existing sandboxes for that agent
and an option to create another.

Reusing a sandbox keeps its creation settings. Flags such as `--cpus`,
`--memory`, `--platform`, `--ttl`, `--env`, and `--allow-network` are rejected
when resuming. Use `--new` to create a sandbox with different settings. If you
also pass `--name`, choose an unused name to avoid a name conflict.

## Run without attaching

For scripts or terminals without interactive input, start the sandbox without
opening an agent session:

```console
$ sbx --cloud run --detach claude --name cloud-task
```

A detached run with `--name` reuses the named sandbox and starts it if stopped.
If the sandbox doesn't exist, or you omit `--name`, it creates a sandbox.
Use `sbx --cloud exec` to run commands and `sbx --cloud rm --force` for
unattended cleanup. An interactive agent session requires `run` or `attach`
from a terminal.

To detach from an interactive `run` or `attach` session while leaving the
agent running, press `Ctrl+\`. Reconnect with `sbx --cloud attach <sandbox-name>`.
Reconnecting joins the existing agent session. Use `--detach-keys` with `run`
or `attach` to change the detach gesture, for example `--detach-keys ctrl-x,ctrl-d`.

## List and inspect sandboxes

List cloud sandboxes separately from local sandboxes:

```console
$ sbx --cloud ls
```

Most cloud commands accept either the sandbox name or the `sbx_`-prefixed ID
shown in the output.

During a [maintenance restart](/manuals/sandboxes/lifecycle.md#maintenance-restarts),
`sbx --cloud ls` shows the sandbox as `stopping`, then `starting`, before
it returns to `running`.

Inspect a sandbox's state, template, resources, timeout settings, and
published port URLs:

```console
$ sbx --cloud inspect cloud-project
```

Use `--format json` or `--format yaml` for structured output. For example,
retrieve the published port URLs in a script:

```console
$ sbx --cloud inspect cloud-project --format json | jq -r '.ports[]? | .url // empty'
```

## Run commands

Run a command inside a cloud sandbox:

```console
$ sbx --cloud exec cloud-project pwd
```

## Connect with SSH

Configure cloud SSH access and connect with your SSH client:

```console
$ sbx --cloud setup ssh
$ ssh sbx_01abc123@sbx_cloud
```

Replace the example with `ssh <sandbox-id>@sbx_cloud`, using the
`sbx_`-prefixed ID from `sbx --cloud ls`.

After upgrading the CLI, rerun `sbx --cloud setup ssh` to refresh the
generated cloud SSH configuration.

Cloud SSH honors your host's configured upstream proxy. If the proxy refuses
SSH connections, see [Cloud SSH proxy configuration](../configuration/upstream-proxy.md#cloud-ssh).

## Transfer files

Use `sbx --cloud cp` to copy files or directories between the client machine
and a cloud sandbox. Use absolute sandbox paths:

```console
$ sbx --cloud cp ./src cloud-project:/home/agent/workspace/src
$ sbx --cloud cp cloud-project:/home/agent/workspace/result.json ./result.json
```

Cloud copies don't preserve permissions or timestamps. Set executable
permissions after downloading a program.

Cloud copies don't preserve empty directories or symbolic links themselves.
Symbolic links are handled differently depending on the transfer:

- Uploading a symbolic link as the source copies its target automatically.
- Uploading a directory skips symbolic links inside it unless you pass
  `-L` (`--follow-link`) to copy their targets.
- Downloading a symbolic link to a file requires `-L` to copy its target.
- Downloading a directory skips symbolic links, even with `-L`.

Copying creates a point-in-time transfer. It doesn't mount or synchronize the
local path. For source control workflows, you can also clone a remote
repository from inside the sandbox and push changes to the remote. Configure
[cloud credentials](/manuals/sandboxes-cli/configuration/credentials/_index.md#store-a-secret) before creating a sandbox that needs access
to a private repository. The [cloud walkthrough](_index.md#get-started) shows a
public repository example.

## Expose a port

Expose a TCP service by specifying its sandbox port:

```console
$ sbx --cloud port publish cloud-project 8080
```

The command returns a public HTTPS URL assigned by the cloud control plane.
Cloud mode accepts a sandbox port number with an optional `/tcp` suffix, such
as `8080/tcp`. Host IP addresses, host port bindings, and other protocols are
rejected.

List or remove exposed ports:

```console
$ sbx --cloud port ls cloud-project
$ sbx --cloud port unpublish cloud-project 8080
```

Treat an exposed URL as a public endpoint. Apply authentication in the service
and remove the exposure when you no longer need it.

## Stop or remove a sandbox

Use the [CLI lifecycle commands](../usage.md#start-stop-and-remove) to stop,
reconnect to, or remove a named cloud sandbox. You can also use its ID from
`sbx --cloud ls`.

After resuming, check the lifetime with `sbx --cloud ttl cloud-project`.
To resume without opening a terminal, use
`sbx --cloud run --detach claude --name cloud-project`.

If stop or resume reports that an existing sandbox was not found, the operation
may be disabled for your account.

For unattended removal, use `sbx --cloud rm --force cloud-project` to skip
confirmation. Check `sbx --cloud ls` to verify removal.

### Remove a sandbox when the agent exits

Pass `--rm` to an interactive `run` to remove the sandbox when the agent
session ends:

```console
$ sbx --cloud run --rm claude
```

The detach gesture is turned off for that session, and you can't combine
`--rm` with `--detach`. If the session ends without completing, for example
because the connection drops, the sandbox is kept and the CLI prints the
command to remove it.

## Use persistent volumes

Cloud volumes are experimental and preserve data independently of a sandbox.
Each sandbox supports one volume, and each volume can be attached to one sandbox
at a time.

Create a volume, then attach it at sandbox creation:

```console
$ sbx --cloud volume create dependency-cache
$ sbx --cloud create --name cloud-project \
    --volume dependency-cache:/workspace/cache claude
```

The default volume holds about 100 MiB. For the lifetime options available
with an attached volume, see [Set a deadline](lifetimes.md#set-a-deadline).

Use an absolute mount path without `..` components or a trailing slash, such
as `/workspace/cache`.

The root directory of a newly created volume is owned by `root`. Change its
ownership after attaching it so the agent can write to it:

```console
$ sbx --cloud exec cloud-project \
    sudo chown agent:agent /workspace/cache
```

Volume data is saved as a snapshot when a sandbox exits, not continuously.
If the host fails, changes since the last snapshot can be lost. Stopping a
sandbox keeps the volume attached. Remove the sandbox to release the volume
for another sandbox.

## Customize a cloud sandbox

### Save and reuse a template

Save a running cloud sandbox as a template to reuse its configured filesystem.
Before saving, remove credentials written to the sandbox filesystem: snapshots
include those files. Managed cloud secrets stay in the secret store. See
[Authenticate cloud agents](/manuals/sandboxes-cli/configuration/credentials/_index.md#store-a-secret).

```console
$ sbx --cloud template save cloud-project cloud-template
$ sbx --cloud create --name cloud-copy --template cloud-template
```

By default, saving a template captures disk state, and sandboxes created from
it cold-boot from that filesystem. To resume from the running sandbox's state
instead, add `--capture-mode all` to `template save`. This captures memory,
disk, and the microVM checkpoint, and takes longer to load.

The template supplies its CPU and memory configuration. Do not combine
`--template` with an agent name, `--cpus`, or `--memory`. To launch an OCI image
directly instead, use `--image-ref` with explicit CPU and memory values.

### Import a local template

Cloud templates have a separate store. To use a local template in the cloud,
upload its tar file with a name that is unique in your account:

```console
$ sbx --cloud template load my-template.tar cloud-template \
  --cpus 2 --memory-mib 4096
```

Specify a [pay-as-you-go size](#choose-resources-and-platform) with
`--type`, or use `--cpus` and `--memory-mib` together to match a supported
size. In this example, `--type small` is equivalent to `--cpus 2 --memory-mib 4096`.

Like `template save`, `template load` uses disk capture by default and
accepts `--capture-mode all` to capture
memory and checkpoint state as well. Uploading or saving large templates can
take several minutes.

### Customize with kits

Use a workload kit and add compatible tools with `--kit`. See
[Run a kit](../use-kits.md#run-a-kit) for local and cloud launch commands and
[Target a specific kit](../use-kits.md#target-a-specific-kit) to pass arguments
when you create the sandbox. Configure [cloud secrets](../configuration/credentials/_index.md)
for services your kit needs.

To declare reusable cloud configuration in a file, see
[Work on a project in a cloud sandbox with an environment file](environment-files.md).

## Load an MCP server

Use a remote server's ID from the Docker MCP Catalog.
[Select a server at launch](../mcp-gateway.md#quick-start) to create the
sandbox with a gateway. You can then
[attach more servers](../mcp-gateway.md#add-a-server-to-a-running-sandbox).

To inspect the gateway for a particular sandbox, including requested and
skipped servers:

```console
$ sbx --cloud mcp ls cloud-project
```

To list the servers in use across cloud sandbox gateways, run
`sbx --cloud mcp ls` without a sandbox name. This view omits skipped servers
and connections that no sandbox uses.

## Diagnose cloud access

Check the CLI, Docker sign-in, cloud API connectivity, and account access:

```console
$ sbx --cloud diagnose
```

These checks don't require a local sandbox daemon. For local diagnostics,
see [Troubleshooting](../troubleshooting.md).

## Adapt a local launch

When adapting a local `sbx run` or `sbx create` command, omit the host
workspace path. Clone your project in the sandbox or [transfer the files](#transfer-files).
Cloud launches also reject local options for clone mode and Git worktrees
(`--clone` and `--branch`), host-backed skills, GPU, USB, display, and nested
virtualization. For a service you want to reach from outside the sandbox,
[publish a cloud port](#expose-a-port).

If your local launch uses `--model` or `--provider`, remove those flags and
[choose a model source](../start.md) for the cloud agent. If you launch from
a file, see [Use a cloud environment](../configuration/environment-files.md#use-a-cloud-environment).
Check any [network rules](network-policy.md#add-network-rules) your workload
relies on, especially rules that restrict HTTP methods or paths.
