---
title: Configure a registry mirror
linkTitle: Registry mirror
description: Route Docker Hub pulls for sandbox templates, OCI kits, local source-kit builds, and Docker inside a sandbox through an organization's registry mirror.
keywords: docker sandboxes, sbx, registry mirror, docker hub, templates, kits, image pulls
weight: 50
aliases:
  - /ai/sandboxes/configuration/registry-mirror/
---

{{% include "sandboxes-local-scope.md" %}}

A registry mirror routes Docker Hub pulls for sandbox templates, OCI kits,
and local source kits built with host Docker through your organization's
registry infrastructure. If the mirror meets Docker Engine's requirements,
Docker inside the sandbox uses it too.

## Configure the mirror

Set [`platform.images.registryMirror`](settings.md#platformimagesregistrymirror)
to the mirror host. Include a port when needed, but omit the URL scheme:

```console
$ sbx settings set platform.images.registryMirror registry.example.com
```

You can include a path prefix for registries that store mirrored Docker Hub
content below a repository path:

```console
$ sbx settings set platform.images.registryMirror registry.example.com/docker-remote
```

Docker Sandboxes redirects image references that resolve to Docker Hub and
preserves their repository path, tag, and digest. References that explicitly
name another registry remain unchanged.

### Transport and credentials for host-side pulls

Docker Sandboxes connects to the mirror directly from the host for template
pulls and OCI kit loads.
A non-loopback mirror must serve HTTPS with a certificate the host trusts.
If the mirror requires authentication, use `sbx secret set --registry` to
store credentials for the mirror host. See
[Store registry credentials](credentials/registry-access.md#store-registry-credentials).

For mirrors on `localhost` or a loopback IP address, template pulls can skip
certificate verification or use plaintext HTTP. OCI kit loads, including
`sbx kit pull`, require trusted HTTPS for every mirror. On a shared host, use a
non-loopback HTTPS mirror with a trusted certificate. Another local user who
takes over the loopback port can receive stored registry credentials and
serve their own images.

## Mirror pulls for local source-kit builds

When Docker Sandboxes uses host Docker to build a local v3 source kit, it
redirects pulls for the Docker Hub kit frontend and Docker Hub images that it
can identify before the build. This includes base images in `FROM` instructions
and images referenced by `COPY --from` or by the `from=` option of `RUN --mount`
in stages the build uses.
The build warns about Docker Hub pulls it can't redirect, such as an image name
that depends on a platform argument or an image an `ONBUILD` instruction pulls.

If the mirror requires authentication, run `docker login <MIRROR_HOST>` on the
host. Buildx gets credentials for these pulls from the host's Docker
configuration. `sbx secret set --registry` supplies credentials for template
pulls and kit loads.

By default, when `docker` isn't on the host's `PATH`, Docker Sandboxes builds
the kit in a builder sandbox. On this path, Docker Engine handles the frontend
and image pulls using the
[rules for Docker pulls inside a sandbox](#mirror-docker-pulls-inside-the-sandbox).

## Mirror Docker pulls inside the sandbox

Docker Sandboxes configures the mirror for Docker Engine inside a sandbox when
the setting specifies a host without a path prefix. It skips loopback addresses
and unspecified addresses such as `0.0.0.0` and `::`. Docker Engine tries the
configured mirror and can fall back to Docker Hub.

| Mirror setting                         | Template and OCI kit pulls | Docker pulls inside the sandbox |
| -------------------------------------- | -------------------------- | ------------------------------- |
| `registry.example.com`                 | Mirrored                   | Mirror configured               |
| `registry.example.com:5000`            | Mirrored                   | Mirror configured               |
| `registry.example.com/docker-remote`   | Mirrored                   | Not mirrored                    |
| `localhost:5000` or `127.0.0.1`        | Mirrored                   | Not mirrored                    |
{aria-label="Registry mirror support by host and path"}

Loopback addresses refer to the sandbox itself from inside its network
namespace, so Docker Sandboxes doesn't add them to the sandbox's Docker Engine
configuration. A path prefix is also excluded because Docker Engine interprets
mirror URL paths differently from image repository prefixes.

Docker Engine connects to the mirror over HTTPS, so the sandbox must trust the
certificate that the mirror presents. For a mirror that uses an internal
certificate authority, add the CA to the sandbox's system trust store. See
[Run setup after combining kits](/manuals/sandboxes/kits/author/patterns.md#run-setup-after-combining-kits).

If the mirror requires authentication for pulls from a sandbox, use
`sbx secret set --sandbox SANDBOX --registry HOST` to store credentials for one
sandbox. To make the credentials available to every new sandbox, use
`--all-sandboxes` in place of `--sandbox SANDBOX` before creating the sandbox.
Include the port in `HOST` if the mirror uses one. The outbound proxy injects
these credentials over HTTPS.
See [registry credential scopes](credentials/registry-access.md).

Template and kit pulls use the changed setting immediately. Existing sandboxes
retain the Docker Engine mirror configuration with which they were created.
Recreate a sandbox to apply a changed mirror to Docker inside it.

## Disable the mirror

Unset the setting to disable mirroring:

```console
$ sbx settings unset platform.images.registryMirror
```

An empty setting value also disables mirroring. Recreate existing sandboxes to
remove a mirror from their Docker Engine configuration.
