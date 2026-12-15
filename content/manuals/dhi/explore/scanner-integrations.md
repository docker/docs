---
title: Scanner integrations
description: Learn which vulnerability scanners work with Docker Hardened Images and how to choose the right scanner for accurate vulnerability assessment.
keywords: scanner integration, vulnerability scanning, docker scout, trivy, grype, wiz, black duck, aikido, aws inspector, container security scanners
weight: 40
---

Docker Hardened Images (DHI) work with various vulnerability scanners. To get
accurate results that reflect the actual security posture of these images, your
scanner needs to read the DHI advisory feed or apply the VEX (Vulnerability
Exploitability eXchange) attestations included with the image.

## DHI advisory feed

Docker publishes vulnerability data for DHI OS packages as an open
[OSV](https://ossf.github.io/osv-schema/) feed in the [advisories
repository](https://github.com/docker-hardened-images/advisories/tree/main/dhi).
Not all images use the feed.

To check whether an image uses the feed, find the image in the [Docker
Hardened Images catalog](https://hub.docker.com/hardened-images/catalog),
select the image, and then select **Specifications**. If the image definition
under **Dockerfile** has `id: dhi` in its `os-release` section, the image uses
the feed and reports `ID=dhi` in `/etc/os-release`.

For images that use the feed:

- Scanners that read the feed don't need to apply VEX to report OS package
  vulnerabilities.
- Docker still publishes VEX statements. You can apply them for Docker's
  assessment of each vulnerability.
- The feed covers only the OS packages included in the Docker Hardened Image.
  For Alpine or Debian packages that you add in your own image, scanners use
  upstream distribution advisories. For packages from ecosystems such as npm
  and PyPI, scanners continue to use ecosystem advisories.

## Supported scanners

For images that use the DHI advisory feed, use a scanner that reads the feed.
For other images, use a scanner with VEX support.

### Scanners that read the DHI advisory feed

Scanners that read the DHI advisory feed include:

- [Docker Scout](/scout/)
- [Grype](https://github.com/anchore/grype)
- [Wiz](https://docs.wiz.io/)

> [!NOTE]
> Wiz reads the feed for packages that come from the Docker Hardened Image base
> layers. When you scan with the Wiz CLI, use `--driver=extractWithLayers` so
> that Wiz can tell which packages those are.

### Scanners with VEX support

The following scanners can read and apply VEX attestations included with Docker
Hardened Images:

| Scanner | VEX application |
|---------|-----------------|
| [Aikido](https://help.aikido.dev/container-image-scanning/standalone-registries/docker-hub-images) | Automatic, zero configuration |
| [AWS Inspector](https://docs.aws.amazon.com/inspector/latest/user/supported.html) | Automatic, zero configuration |
| [Black Duck](https://documentation.blackduck.com/bundle/bd-hub/page/Reporting/vexReport_global.html) | Automatic, zero configuration |
| [Docker Scout](/scout/) | Automatic, zero configuration |
| [Grype](https://github.com/anchore/grype) | Via `--vex` flag with local VEX file |
| [Mend.io](https://docs.mend.io/platform/latest/docker-hardened-images) | Automatic, zero configuration |
| [Trivy](https://trivy.dev/) | VEX Hub (recommended) or local VEX file |
| [Wiz](https://docs.wiz.io/) | Automatic, zero configuration |

For step-by-step instructions for Docker Scout, Trivy, and Grype, see [Scan Docker Hardened Images](/manuals/dhi/how-to/scan.md). For other scanners, refer to their documentation.

## Scanners without feed or VEX support

Scanners that don't read the DHI advisory feed can report inaccurate results
for images that use the feed. Depending on the scanner, results can include
vulnerabilities that don't apply to the image or miss vulnerabilities that do.
For these images, use a scanner that reads the feed.

For images that don't use the feed, scanners without VEX support report
vulnerabilities that don't apply to Docker Hardened Images, such as issues in
build tools that aren't in the final image. To filter them out, review the
image's VEX statements and add matching exclusions to your scanner, such as an
ignore list or policy exception. You need to update these exclusions as new
vulnerabilities are found.

## What's next

Learn how to [scan Docker Hardened Images](/manuals/dhi/how-to/scan.md).
