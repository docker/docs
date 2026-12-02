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

Packages generally retain their upstream functionality. Image hardening adds
measures such as excluding a shell or running as a non-root user.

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

The software project and the Linux distribution can release security fixes on
different schedules. Building from source lets Docker apply a fix published by
the software project without waiting for Debian or Alpine to include it in an
updated package.

Suppose a distribution maintains version `1.2.3` of a package and the software
project releases a fix in `1.8.9`. If the distribution's package
doesn't yet include that fix, Docker can apply it to `1.2.3` and rebuild the
package. This is called backporting: bringing the security fix to the version
used by the distribution without upgrading to the later software release.

The [Debian curl
definition](https://github.com/docker-hardened-images/catalog/blob/main/package/deb/main/curl/debian-13/8.yaml)
provides a concrete example: it starts with Debian's source package, applies
additional CVE patches, and builds the result with a Docker package revision.

### Debian package versions

For Debian source rebuilds, Docker adds its own rebuild revision. For example,
the [coreutils
definition](https://github.com/docker-hardened-images/catalog/blob/main/package/deb/main/coreutils/debian-13/9.yaml)
builds `9.7-3+deb13u0+dhi6` from Debian source version `9.7-3`.

When the Debian version has no stable-update suffix, Docker inserts `+deb13u0`
before `+dhiN` for Debian 13 builds. Debian's official update counter starts at
`u1`, so this Docker rebuild sorts after its Debian base but before a later
Debian stable update, even when Docker's rebuild counter resets. Docker retains
an existing suffix such as `+deb13u1` and appends its own rebuild revision. The
`dhi` revision identifies a Docker rebuild, not the number of security fixes.
This ordering lets APT recognize rebuilds based on later Debian updates as
upgrades.

## Signatures and build provenance

Docker provides cryptographic signatures and package-level attestations.
Signatures let your package manager check that the packages come from Docker
and haven't been tampered with. Build provenance records the inputs and process
used to build a package, so you can trace it back to its source.

For instructions, see [Verify packages](../how-to/hardened-packages.md#verify-packages).

### CIS Benchmark scope

Docker's [CIS Docker Benchmark claim](security-concepts/cis.md) covers container
images and build-file configuration in Section 4. It is not a separate
compliance claim for individual packages or the infrastructure that builds
them. Installing hardened packages into another image does not establish that
image's CIS compliance.

## How package fixes reach images

When Docker publishes a package update, it rebuilds affected DHI images within
their support window. These images go through the
[image build and testing process](build-process.md) before publication.

Deploy the updated images to use the fix. If you build your own images on top
of DHI or install hardened packages in your own images, rebuild and redeploy
them with the updated base image or packages.

## Use hardened packages

Supported DHI images include hardened system packages. You can also add them
through image customization or [configure your package
manager](../how-to/hardened-packages.md#configure-the-package-manager) to use
Docker's package repositories. That guide includes the repository addresses,
signing keys, and authentication instructions. Access to additional
security-patched and compliance packages depends on your subscription.

See [Use Hardened System Packages](../how-to/hardened-packages.md) for package
availability, subscription details, installation, and verification.
