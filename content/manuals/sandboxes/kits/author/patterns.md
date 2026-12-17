---
title: Kit authoring patterns
linkTitle: Authoring patterns
description: Build reusable kits that carry the access their tools need, prepare certificates and storage during setup, and offer useful options to your team.
keywords: sandboxes, sbx, kits, patterns, mixins, lifecycle, certificates
weight: 35
aliases:
  - /ai/sandboxes/customize/author/patterns/
---

{{< summary-bar feature_name="Docker Sandboxes sbx" >}}

A tool may need a credential, a network rule, or a setup command before an
agent can use it. Keeping those requirements with the kit means teammates
can add the tool to a workload without repeating its setup.

## Keep runtime access with the tool

Keep a tool's network rules and credential request in the mixin that installs
it. For example, a Claude Code mixin can package the executable, allow access
to the Anthropic API, and request the API key. Those requirements follow the
tool when you add it to another workload.

The user still needs to supply the credential and approve access. See
[Build a tool mixin](/manuals/sandboxes/kits/author/tool-mixins.md)
for a complete example.

## Publish a development service

For a kit that starts a development server in a local sandbox, request an
automatically assigned host port so users can reach the service without
approving each publication. Add this grant to the kit descriptor and include
the kit when creating the sandbox:

```yaml
capabilities:
  - type: com.docker.sandbox/api@1
    config:
      operation: ports.publish
      approval: none
```

With the service listening on port 8080, run this request inside the sandbox:

```console
$ curl --noproxy '*' --max-time 60 --fail-with-body \
    -H 'Content-Type: application/json' \
    --data '[{"sandbox_port":8080}]' \
    "${HTTP_PROXY%/}/_sbx/api/ports"
```

The response gives the assigned `host_ip` and `host_port`. The host binding
is loopback-only and uses an ephemeral port because `host_port` is omitted.
Stopping the sandbox removes the binding. Restarting the sandbox doesn't
publish the port again.

## Leave build tools out of the mixin

Build a tool in one Dockerfile stage, then copy the executable into an empty
stage. Each sandbox gets the tool without also getting its compiler and
source code:

```yaml {title="gojq/gojq.yaml"}
# syntax=docker/sandbox-kit:3
schemaVersion: "3"
kind: mixin
provides: ["gojq@0.12.17"]

build: |
  FROM golang:1.25 AS build
  RUN CGO_ENABLED=0 go install github.com/itchyny/gojq/cmd/gojq@v0.12.17

  FROM scratch
  COPY --from=build /go/bin/gojq /usr/local/bin/gojq
```

`CGO_ENABLED=0` builds gojq without a dependency on the workload's C libraries.
`FROM scratch` starts the final stage empty, so it contains only the binary
you copy. The `provides` entry tells other kits which gojq version this mixin
installs.

## Run setup after combining kits

Some setup needs tools or files from the workload. Package what you can in the
mixin, then use an install hook to finish setup once all the kits' files are
in place. For example, bring an internal certificate authority (CA) certificate
in the mixin and register it in the workload's trust store:

```yaml {title="internal-ca/internal-ca.yaml"}
# syntax=docker/sandbox-kit:3
schemaVersion: "3"
kind: mixin

build: |
  FROM scratch
  COPY internal-ca.crt /usr/local/share/ca-certificates/team-internal-ca.crt

capabilities:
  - type: com.docker.sandbox/lifecycle@1
    config:
      install:
        - command: update-ca-certificates
          user: "0"
```

Save your PEM-encoded CA as `internal-ca.crt` beside the descriptor and use the
mixin with a workload that supplies `update-ca-certificates`, such as Docker's
shell kit. The hook updates the workload's trust store as root, after all kit
files are present and before the agent launches.

```console
$ sbx run docker.io/sbx/shell:1.0.0 --kit ./internal-ca
```

## Seed storage after it is mounted

Mounting storage at a path hides any files the image already has there. To
give a tool some initial data, keep that data elsewhere in the image and
copy it to the mounted directory in an install hook. Check whether the
destination file exists first so you preserve any changes the user has made:

```yaml {title="tool-state/tool-state.yaml"}
# syntax=docker/sandbox-kit:3
schemaVersion: "3"
kind: mixin

build: |
  FROM scratch
  COPY defaults.json /usr/share/company-cli/defaults.json

capabilities:
  - type: com.docker.sandbox/volume@1
    config:
      path: /home/agent/.company-cli
      size: 1g
  - type: com.docker.sandbox/lifecycle@1
    config:
      install:
        - command: |
            set -eu
            if [ ! -e /home/agent/.company-cli/config.json ]; then
              chown 1000:1000 /home/agent/.company-cli
              install -o 1000 -g 1000 -m 0644 /usr/share/company-cli/defaults.json /home/agent/.company-cli/config.json
            fi
          user: "0"
```

Save your tool's initial configuration as `defaults.json` beside the descriptor.
Use a workload with `chown` and `install`, such as Docker's shell kit. The hook
makes the directory and configuration file writable by the agent. If the
volume already has a configuration file, the hook leaves its contents intact.

### Configure the volume

In local sandboxes, `volume@1` block volumes keep data across restarts and
sandbox removal. When a user recreates a sandbox under the same name, Docker
Sandboxes reattaches volumes at matching paths, even when the kit source
changes. Keep the paths and the `size`, `mode`, and `tmpfs` settings
compatible across kit releases so existing data can be reused. A retained
volume keeps its contents and permissions when it reattaches.

If you change a mount path, the old volume stays on the host and remains
associated with the original mount path. To change the storage settings at
an existing path, choose a different sandbox name or remove the
retained volume after saving any data you need. See
[List and remove retained kit volumes](/manuals/sandboxes-cli/use-kits.md#list-and-remove-retained-kit-volumes).

This example sets a capacity limit of `1g`. If you omit `size`, the limit is
`512m`. The volume uses host disk space as data is written.

Use an install hook when your tool needs specific ownership or permissions,
as this example does. Make initialization preserve existing files and permissions
when the volume is reused. See the upstream
[volume definition](https://github.com/docker/sandbox-kit-spec/blob/main/docs/spec/capabilities/com.docker.sandbox/volume@1.md)
for storage options.

To copy initial files into a mounted workspace instead, use
`WORKSPACE_DIR` as the destination and
[declare it in the hook's environment](/manuals/sandboxes/kits/author/_index.md#choose-when-setup-runs).

## Publish fixed components with configurable options

Choose compatible agent and tool versions for your team, then publish them
as a set. Expose arguments for settings users can change without replacing
those components, such as a model or linter mode. Keep version choices fixed
in the published images.

For the argument syntax and constraints, see
[Configure component arguments](/manuals/sandboxes/kits/author/kit-sets.md#configure-component-arguments).
