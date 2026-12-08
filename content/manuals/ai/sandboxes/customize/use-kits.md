---
title: Use kits
description: Run published v3 kit sets and workloads, add compatible mixins, and configure kit arguments and runtime access.
keywords: sandboxes, sbx, kits, v3, workloads, mixins
weight: 10
---

{{< summary-bar feature_name="Docker Sandboxes sbx" >}}

If you've run `sbx run claude` or `sbx run codex`, you've already used a kit.
The built-in agents are kits that package an environment, tools, and runtime
settings. You run kits you build yourself or get from another publisher in the
same way: give `sbx` a reference, and Docker Sandboxes prepares the environment
and applies the kit's settings.

Built-in agent references such as `claude` and `codex` use v3 kits.
V2 remains supported for existing kits.

## Run a kit

Built-in names such as `claude` and `codex` resolve to kits published on
Docker Hub under `docker.io/sbx/<NAME>:latest`. For example, `codex` resolves
to `docker.io/sbx/codex:latest`. These references differ from the versioned
v3 workloads listed below.

To run another kit, replace the agent name with that kit's reference. For
example, run Docker's published v3 Codex workload:

```console
$ sbx run docker.io/sbx/codex:0.155.1 --name codex-v3-kit
```

### Published v3 workloads

Built-in shortcuts accept v3 mixins with `sbx run` or `sbx create`. You can
also select one of these versioned workloads to pin an agent version.

A workload's agent name comes from the last component of its repository name.
For example, `sbx/claude` registers `claude`.
Changing the sandbox's `--name` doesn't change the agent name.

| Built-in agent | V3 workload OCI reference |
| --- | --- |
| `claude` | `docker.io/sbx/claude:2.1.267` |
| `codex` | `docker.io/sbx/codex:0.155.1` |
| `copilot` | `docker.io/sbx/copilot:1.0.86` |
| `cursor` | `docker.io/sbx/cursor:2026.09.18-9a7762b` |
| `devin` | `docker.io/sbx/devin:3000.10.31` |
| `docker-agent` | `docker.io/sbx/docker-agent:1.141.0` |
| `droid` | `docker.io/sbx/droid:0.223.0` |
| `kiro` | `docker.io/sbx/kiro:1.0.0` |
| `opencode` | `docker.io/sbx/opencode:1.18.31` |
| `shell` | `docker.io/sbx/shell:1.0.0` |

For a [sandbox environment file](/manuals/ai/sandboxes/configuration/environment-files.md),
list the workload reference under `kits` and set `agent` to its repository
name, such as `claude`.

Published `sbx/*` mixins, such as `sbx/playwright` and `sbx/codex-mixin`, can
be combined with these workloads. Their sources are on the
[v3 branch of docker/sbx-kits-contrib](https://github.com/docker/sbx-kits-contrib/tree/v3).
For more source examples, see
[sandbox-kit-spec](https://github.com/docker/sandbox-kit-spec/tree/main/examples).

Use a version tag to select a kit release, or a digest to identify exact
content. A `latest` tag can move to a kit that needs a later `sbx` release.
V3 format support starts at v0.45, but a kit's capabilities can require a
later version or a local sandbox. Check
[Kit capability support](/manuals/ai/sandboxes/customize/author/capabilities.md)
and the publisher's requirements before choosing a kit.

### Choose a kit source

Browse [sandbox kits from verified publishers](https://hub.docker.com/search?type=sbx_kit&badges=verified_publisher)
on Docker Hub for published workloads and mixins.

The previous example uses a published image from Docker Hub. You can also
run a kit from a local directory or a Git repository. The same source types
work for mixins added with `--kit`:

| Source | Example reference |
| --- | --- |
| Published image | `docker.io/my-org/agent-kit:1.0.0` |
| Local directory | `./my-agent` |
| Git repository | `git+https://github.com/<ORG>/<REPOSITORY>.git#ref=<COMMIT>&dir=my-agent` |

For Git sources, `ref` selects a revision and `dir` selects the kit's
subdirectory. Quote Git URLs in shell commands because they can contain `&`:

```console
$ sbx run "git+https://github.com/<ORG>/<REPOSITORY>.git#ref=<COMMIT>&dir=my-agent"
```

`sbx` pulls published images and builds local or Git sources when creating
the sandbox. Builds with unchanged source content and supplied kit arguments
reuse cached results while they remain available.

Unused source-kit build images are eligible for automatic cleanup after seven
days without references. Images referenced by existing sandboxes or saved
templates are kept. On later use, a collected build may need to be restored
or rebuilt, even if its sources and arguments are unchanged.

By default, remote kit sources are limited to Docker Hub. To use a Git
source or another registry, see [Restrict kit sources](#restrict-kit-sources).
For private images, see
[Registry credentials](/manuals/ai/sandboxes/configuration/credentials.md#registry-credentials).

## Reuse a sandbox

A sandbox keeps the kit configuration it was created with. To return to the
sandbox from the previous example, specify its name:

```console
$ sbx run --name codex-v3-kit
```

You don't need to specify the kit reference again. To try a different workload,
mixin combination, or argument value, create a sandbox with a different name
or recreate the existing one. To add a mixin to an existing sandbox, see
[Add mixins](#add-mixins).

## Runtime access and instructions

A kit can request access to the services it needs. For example, the Codex
workload needs to reach OpenAI and authenticate. If you use an API key,
store it on your host and approve the kit's request to use it. These are
separate steps: storing a secret doesn't give a third-party kit permission to
use it. See
[Credential bindings](/manuals/ai/sandboxes/configuration/credentials.md#credential-bindings)
for preparing unattended runs.

Check the kit's documentation for the services it contacts, the credentials
it needs, and the commands it runs at startup. For proxy-managed credentials,
the kit's credential binding tells the proxy which credential to add to
requests to the service. Once you approve the binding, the proxy adds the
credential to outgoing requests. The credential value stays on your host
and isn't exposed inside the sandbox.

Network requests must also meet your sandbox's network policy. Kit allow rules
can't grant access beyond your organization's policy. If a connection fails,
check the [policy log](#debug-kits) to see which rule blocked it.

Kits can also give the agent instructions for using their tools. These
instructions are stored in context files inside the sandbox. Files packaged
with a kit live under `/usr/share/sandbox/kit/`, for example
`/usr/share/sandbox/kit/git-signing/git-signing-context.md`. Docker Sandboxes
adds a list of kits and their context file paths to the agent's instructions,
such as `AGENTS.md` or `CLAUDE.md`, so the agent can read each file when needed.
This keeps kit guidance separate from your project's instructions.

## Add mixins

Mixins add tools and configuration to a workload. Use `--kit` to add a mixin
when creating a sandbox.

For example, an internal CLI mixin can package your company's executable
along with network rules and a credential request for its API:

```console
$ sbx run codex --name codex-tools \
    --kit docker.io/<NAMESPACE>/company-cli:1.0.0
```

Replace the mixin reference with one your organization has published.
To build your own, see
[Build a tool mixin](/manuals/ai/sandboxes/customize/author/tool-mixins.md).
Store the credential requested by the mixin on the host and approve access
when prompted.

Codex starts with `company-cli` available to use. Docker Sandboxes
applies the files and settings from both the workload and the mixin.

### Combine multiple mixins

Repeat `--kit` to add more mixins. You can also add compatible mixins to a
published workload set, or pass a set containing only mixins with `--kit`.

Avoid adding a kit that's already in the set. If two kits provide the same
feature, Docker Sandboxes can reject the combination.

To publish your combination as one reference, see
[Compose a kit set](/manuals/ai/sandboxes/customize/author/kit-sets.md).
To keep the kits separate in a shared sandbox configuration, list them in a
[sandbox environment file](/manuals/ai/sandboxes/configuration/environment-files.md).
Give each published kit its own image repository name. Different tags of the
same repository have the same kit name, and Docker Sandboxes rejects duplicate
names in a composition.

### Change a sandbox's mixins

For v3 kits, you choose the mixins when you create the sandbox. To use a
different combination, create another sandbox with a different name.
Specify the workload and all the mixins you want to include.

The `sbx kit add` command can't add mixins to an existing v3 sandbox.

The new sandbox doesn't inherit changes or kit volume data from the previous sandbox.

## Compose kits

Some mixins need a tool another kit supplies. For example, a mixin whose
scripts call `gojq` can declare that dependency:

```yaml
requires: [gojq]
```

The [gojq mixin example](/manuals/ai/sandboxes/customize/author/patterns.md#leave-build-tools-out-of-the-mixin)
declares the feature it provides:

```yaml
provides: ["gojq@0.12.17"]
```

Include both mixins when you create the sandbox. Docker Sandboxes applies
the gojq mixin before the mixin whose scripts need it, regardless of the order
of your `--kit` flags. If you leave out gojq, sandbox creation fails.

A `requires` entry tells Docker Sandboxes what a kit needs. You still choose
and include the kit that provides it. Docker Sandboxes doesn't download a
kit for you based on this entry. A kit can also require a minimum feature
version or rule out incompatible kits.

With `--kit`, Docker Sandboxes checks and combines the kits when it creates
the sandbox. For a set, this happens when the publisher builds it. The
published kit includes a record of the exact components used, identified by
their image digests.

To declare these relationships in your own kits, see
[Composition fields](https://github.com/docker/sandbox-kit-spec/blob/main/docs/spec/SPEC-v3.md#5-provides-requires-integrates-conflicts).

## Pass arguments to kits

Kits can expose arguments for settings such as a linter's mode. Check the
kit's documentation for argument names, defaults, and accepted values.
Use `--kit-arg name=value` to set an argument:

```console
$ sbx run docker.io/<NAMESPACE>/codex-tools:1.0.0 \
    --name codex-tools-fix --kit-arg lint_mode=fix
```

This example uses a workload set that exposes a `lint_mode` argument.
Replace the image reference with your set's published reference. To expose
arguments in your own set, see
[Configure component arguments](/manuals/ai/sandboxes/customize/author/kit-sets.md#configure-component-arguments).

Argument values are plain text and can be recorded in shell history and
sandbox state. Use
[stored credentials](/manuals/ai/sandboxes/configuration/credentials.md)
for secrets.

### Target a specific kit

An argument without a kit prefix applies to every selected kit that declares
it. To target one kit, use `--kit-arg <HANDLE>.<ARGUMENT>=<VALUE>`:

```console
$ sbx run docker.io/<NAMESPACE>/codex-tools:1.0.0 \
    --name codex-tools-fix --kit-arg codex-tools.lint_mode=fix
```

The handle identifies the kit and comes from its reference:

| Kit source | Handle |
| --- | --- |
| Published image | Final part of the repository name, such as `codex-tools` |
| Local directory | Directory name |
| Git repository | Selected subdirectory name, or repository name if no subdirectory is selected |

A value targeted at one kit overrides a value supplied to all kits.

### Load arguments from a file

Use `--kit-args-file <FILE>` to load arguments from a reusable file.
Write one `name=value` entry per line. You can prefix names with a kit
handle, as with `--kit-arg`.

Values passed with `--kit-arg` override those in the file.

### Which settings can you change?

For a kit set, you can change only the arguments the author has exposed.
Other component arguments are fixed when the set is published.

Settings chosen during the image build, such as a tool's version, require
rebuilding the image.

## Kit data and host directories

Kits can provide storage for tool settings, history, and other data. The kit
chooses which directories to use and whether their contents are persistent,
temporary, or shared with other sandboxes. Check the kit's documentation before
relying on it to preserve your work.

### Choose directories for kit host mounts

A kit can declare a host mount with `host-mount@1` to make a host directory
available inside a local sandbox. By default, Docker Sandboxes manages that
directory. Sandboxes using the same kit source and mount path share the host
directory, and its files remain on the host after sandbox removal. For block
volumes, see [Keep kit data when recreating a sandbox](#keep-kit-data-when-recreating-a-sandbox).

You can choose your own host directory instead. Check the kit's documentation
for the sandbox path, then pass `--mount HOST:SANDBOX_PATH` when creating the
sandbox with `sbx create` or `sbx run`. For example, if a published kit uses
`/home/agent/history`:

```console
$ mkdir -p ./history
$ sbx run docker.io/<NAMESPACE>/my-agent:1.0.0 --name my-agent \
    --mount ./history:/home/agent/history
```

The host directory must exist, and the sandbox path must exactly match a host
mount declared by the kit. You can't add other mount paths this way. Repeat
`--mount` for additional declared paths. These choices are fixed when the
sandbox is created. Use `sbx inspect <SANDBOX>` to see the host directories.

For an environment file, use
[`mounts`](../configuration/environment-files.md#mounts).
Host-directory bindings are available only for local sandboxes.

### Keep kit data when recreating a sandbox

Starting with `sbx` v0.56.0, local block volumes declared by v3 kits with
`volume@1` survive `sbx rm`. On the same local installation, recreating a
sandbox with the same name reattaches retained volumes at the paths the kit
requests, even if the kit comes from a different source. Sandbox names match
regardless of letter case, and equivalent paths such as `/data` and `/data/`
match. If the kit drops a path, its volume stays on disk for later reuse.

If a request at a retained path differs in `size`, `mode`, or `tmpfs`, `sbx`
reports the path and the conflicting settings and refuses to create the sandbox. Use
compatible volume settings to reuse the data. Choose a sandbox name with no
retained volumes to try a kit with empty storage, including when you switch
to a different workload or publisher.

Tmpfs is temporary and loses its contents when the sandbox stops. Local
block volumes stay on the host. Docker manages cloud volumes separately
through `sbx --cloud volume`. See [Use persistent cloud volumes](../cloud/usage.md#use-persistent-volumes).

Use `sbx cp` to save any files you need from the container filesystem before
removing a sandbox. If you created the sandbox before v0.56.0, also copy any
kit volume data you need. Depending on the local backend, an older kit volume
can be deleted with the sandbox or left on disk without a way to reattach it
through `sbx`. See [Copy files between the host and sandbox](../usage.md#copy-files-between-host-and-sandbox).

### List and remove retained kit volumes

List retained block volumes by sandbox name, including after you've removed
the sandbox.

```console
$ sbx volume ls --sandbox <SANDBOX_NAME>
```

The list shows each volume's name, mount path, declared size and mode, and
whether it's mounted. Use `--format json` for structured output or omit
`--sandbox` to see all retained local volumes. To see the files, use
`sbx exec` in a sandbox with the volume mounted. If you've already removed
the sandbox, recreate it under the same name with compatible volume settings
to access the files. The `sbx --cloud volume inspect` command applies to
cloud volumes.

To permanently delete a retained local volume, save any files you need, then
remove the sandbox if it still exists, even if it's stopped. Use the volume
name from `sbx volume ls` and confirm the deletion.

```console
$ sbx volume rm <VOLUME_NAME>
```

A later sandbox using that name and path starts with an empty volume and can
request different storage settings.

### Preserve Claude Code and Codex conversations

For local sandboxes, add a session mixin to keep conversations after removing
and recreating the sandbox, including when you use `--rm`. Choose the mixin
that matches your agent:

{{< tabs >}}
{{< tab name="Claude Code" >}}

```console
$ sbx run --rm claude --kit sbx/claude-sessions:1.0.0
```

{{< /tab >}}
{{< tab name="Codex" >}}

```console
$ sbx run --rm codex --kit sbx/codex-sessions:1.0.0
```

{{< /tab >}}
{{< /tabs >}}

Start a conversation, then enter `/exit`. Run the same command again from the
same project directory and enter `/resume` inside the agent to select the saved
conversation.

The mixins use host directories managed by Docker Sandboxes to store session
state. They don't share conversations with Claude Code or Codex running directly
on your host. Include the session mixin each time you recreate the sandbox.

To choose a host directory, see [Choose directories for kit host mounts](#choose-directories-for-kit-host-mounts).
The sandbox mount paths are `/home/agent/claude-history` for Claude Code and
`/home/agent/codex-history` for Codex.

## Restrict kit sources

[`kit.allowedSources`](../configuration/settings.md#kitallowedsources) controls
permitted remote kit sources. Its default permits
Docker Hub. To include a Git publisher, set the complete list of prefixes you
want to permit:

```console
$ sbx settings set kit.allowedSources '["docker.io/","github.com/docker/"]'
```

Prefixes match at path-segment boundaries. Local source directories are
controlled separately by `kit.allowLocalKits`, which defaults to `true`:

```console
$ sbx settings set kit.allowLocalKits false
```

For defaults, see the
[kit settings reference](../configuration/settings.md#kits).

## Verify kit signatures

To verify a published kit against its author's signing identity:

```console
$ sbx kit verify docker.io/<NAMESPACE>/my-kit:1.0.0 \
    --certificate-identity <SIGNER_IDENTITY> \
    --certificate-oidc-issuer <ISSUER_URL>
```

For key-based signatures, use `--key cosign.pub` instead of the certificate
identity and issuer options. Obtain the expected identity or public key from
the publisher.

To require trusted signatures when loading kits, configure the trusted signer
policy, then turn on the requirement:

```console
$ sbx settings set kit.trustedSigners \
    '[{"identity":"release-bot@example.com","issuer":"https://accounts.google.com"}]'
$ sbx settings set kit.requireSignature true
```

V3 source directories and Git sources don't support the source-signing
workflow. Use a signed OCI image when signatures are required.

## Debug kits

When a tool is missing or a request fails, inspect the running sandbox:

```console
$ sbx exec <SANDBOX> -- which <TOOL>
$ sbx exec <SANDBOX> -- cat /home/agent/.config/<TOOL>/settings.json
$ sbx policy log
```

The policy log shows outbound requests and the rules they matched. Use it to
find blocked package registries or API hosts. If downloads fail after adding a kit that requests
credentials, ask its author to check that credential injection targets only
the service hosts that need it.

To try an updated v3 kit, create a sandbox with a different name. Reusing
an existing sandbox keeps its recorded kit configuration.
