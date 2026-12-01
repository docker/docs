---
title: What are Docker Hardened System Packages?
linkTitle: Hardened system packages
description: Learn how Docker builds system packages from source, backports security fixes, and provides signatures and provenance while preserving distro compatibility.
keywords: hardened system packages, HSP, source builds, backports, security patches, alpine, debian, package provenance
weight: 10
---

Docker Hardened System Packages are system libraries and tools, such as OpenSSL
and curl, that Docker builds from source for Alpine and Debian. Docker
maintains these builds, applies security fixes, and publishes signatures and
records of how each package was built.

## Built from source

Docker builds packages in its own infrastructure. For most OS packages, Docker
rebuilds the Debian or Alpine source package at the version maintained for that
distribution release. Docker retains the distribution's package metadata, such
as names and dependencies, so the packages work with familiar distribution
tooling.

Docker can also package a newer upstream release after validating compatibility
with the target distribution. Its [binutils build for Debian
13](https://github.com/docker-hardened-images/catalog/blob/main/package/main/binutils-latest/debian-13/2.yaml)
uses this approach to address vulnerabilities that would remain in a rebuild of
Debian's older version.

For language runtimes such as
[Node.js](https://github.com/docker-hardened-images/catalog/blob/main/package/deb/main/node/debian-13/24.yaml)
and [Python](https://github.com/docker-hardened-images/catalog/blob/main/package/deb/main/python/debian-13/3.13.yaml),
Docker builds directly from upstream source and publishes its own Debian and
Alpine packages. These packages support the SDKs, toolchains, and build
environments used in Docker Hardened Images (DHI). Owning the packaging gives
Docker more flexibility over versions, build configuration, and security patches
for the images that depend on them.

Package definitions are public in the [DHI catalog
repository](https://github.com/docker-hardened-images/catalog/tree/main/package).
They describe the source inputs, build steps, and any additional patches applied
by Docker.

## Security fixes and compatibility

Building from source lets Docker apply a fix without waiting for a distribution
to publish an updated binary package.

When a security fix is available in a later upstream version, Docker can
backport it: apply the fix to the version already in use without upgrading to
the later release. A package can therefore contain a security fix without
moving to the upstream release that first shipped it.

For example, the [Debian curl
definition](https://github.com/docker-hardened-images/catalog/blob/main/package/deb/main/curl/debian-13/8.yaml)
starts with Debian's source package, applies additional CVE patches, and builds
the result with a Docker package revision.

## Signatures and build provenance

Docker provides cryptographic signatures and package-level attestations.
Signatures let your package manager check that the packages come from Docker
and haven't been tampered with. Build provenance records the inputs and process
used to build a package, so you can trace it back to its source.

For instructions, see [Verify packages](../how-to/hardened-packages.md#verify-packages).

## How package fixes reach images

When Docker publishes a package update, it rebuilds affected DHI images within
their support window. These images go through the
[image build and testing process](build-process.md) before publication.

Deploy the updated images to use the fix. If you build your own images on top
of DHI or install hardened packages in your own images, rebuild and redeploy
them with the updated base image or packages.

## Use hardened packages

Supported DHI images include hardened system packages. You can also add them
through image customization or configure a package manager to use Docker's
package repositories. Access to additional security-patched and compliance
packages depends on your subscription.

See [Use Hardened System Packages](../how-to/hardened-packages.md) for package
availability, subscription details, installation, and verification.
