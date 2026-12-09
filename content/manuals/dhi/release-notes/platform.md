---
title: Docker Hardened Images release notes
linkTitle: Platform release notes
description: Learn about the latest features and changes in Docker Hardened Images
keywords: docker hardened images, dhi, release notes, changelog, features, changes, new, releases
tags: [Release notes]
---


This page contains information about the new features, improvements, and changes
in the Docker Hardened Images (DHI) platform. Release notes are aggregated by
quarter and include only notable product changes.

## Q4 2026

New features and enhancements released in the fourth quarter of 2026.

- Docker Hardened Images on AWS: Docker Hardened Images are available as
  premium content in the [Amazon ECR Public
  Gallery](https://gallery.ecr.aws/docker). You can buy images with your AWS
  account and pull them directly from Amazon ECR. Helm charts, ELS images, and
  customizations in Docker Hub aren't available through Amazon ECR.
- DHI advisory feed: Docker publishes vulnerability data for DHI OS packages
  as an OSV feed. Docker moves images to the feed in phases, and images that
  use the feed report `ID=dhi` in `/etc/os-release`. Scanners that read the
  feed, such as Docker Scout and Grype, don't need to apply VEX to report OS
  package vulnerabilities. Images that don't report `ID=dhi` continue to use
  VEX. For more information, see [DHI advisory
  feed](../explore/scanner-integrations.md#dhi-advisory-feed).
- EU data residency (early access): Docker can provision your DHI
  subscription in the EU region. When your subscription is in the EU region,
  Docker stores your mirrored and customized images in the EU. For more
  information, see [EU data residency](../explore/eu-region.md).

## Q3 2026

New features and enhancements released in the third quarter of 2026.

- DHI MCP server: The DHI catalog is now accessible via a remote MCP server at
  `https://dhi.io/mcp`. Connect any MCP-capable AI assistant to search
  repositories, inspect image metadata, retrieve SBOMs, check CVEs, and manage
  mirrors using plain language. For more information, see [Use the DHI MCP
  server](/dhi/tools/mcp/).
- DHI API: VEX statements and suppressed CVEs for a Docker Hardened Image are
  now available to query by digest through the DHI GraphQL API. For more
  information, see [Use the DHI API](../tools/api.md).
- DHI webhook payloads: Webhooks on a mirrored Docker Hardened Image repository
  now include a `dhi_metadata` object describing the vulnerability fixes,
  package changes, and configuration changes between builds. For more
  information, see [Automate syncing with
  webhooks](../how-to/mirror.md#automate-syncing-with-webhooks).

## Q2 2026

New features and enhancements released in the second quarter of 2026.

- Debian Hardened System Packages: Added support for Debian-based Docker
  Hardened System Packages (HSP), including new CLI workflows for authenticating
  to the Debian HSP repository.
- Mend.io scanner integration: Mend.io is now a supported scanner for consuming
  DHI VEX data.
- Black Duck scanner integration: Black Duck is now a supported scanner for
  consuming DHI VEX data.
- DHI Select self-serve purchase: DHI Select is now available for self-serve
  purchase directly through the Docker website.
- Bulk customization: Apply customizations to multiple images in a single
  operation through the Docker Hub UI and the CLI.
- Terraform provider: Manage DHI resources, including customizations and
  mirrors, using the official Terraform provider.

## Q1 2026

New features and enhancements released in the first quarter of 2026.

- Docker Hardened System Packages (HSP): Announced Docker Hardened System
  Packages, a new offering that provides individually hardened packages for use
  in your own base images. For more information, see the [announcement blog
  post](https://www.docker.com/blog/announcing-docker-hardened-system-packages/).
- Wiz scanner integration: Wiz is now a supported scanner for consuming DHI VEX
  data.

## Q4 2025

New features and enhancements released in the fourth quarter of 2025.

- Docker Hardened Images Community (Free): Docker Hardened Images are now
  available for every developer through a Community subscription tier. The
  subscription tiers are now Community, Select, and Enterprise. For more
  information, see the [announcement blog
  post](https://www.docker.com/blog/docker-hardened-images-for-every-developer/).
- Independent security validation by SRLabs: SRLabs published an independent
  security validation of Docker Hardened Images. See the
  [validation announcement](https://www.docker.com/blog/docker-hardened-images-security-independently-validated-by-srlabs/).
- Docker Scout scoring for DHI: Docker Scout image scoring now accounts for the
  security improvements provided by DHI.
- Trivy VEX repository: VEX data for DHI is published in a Trivy-compatible OCI
  VEX repository, making it easier for Trivy and other scanners to consume.
- Docker Scout DHI policy: New Docker Scout policy that evaluates whether images
  use Docker Hardened Images.
- Hardened Helm charts (Beta): Beta release of Docker Hardened Helm Charts. For
  more information, see the [announcement blog
  post](https://www.docker.com/blog/docker-hardened-images-helm-charts-beta/).
- Mirroring UX: Updated the mirroring experience in Docker Hub with a refreshed
  UI and clearer flows.

## Q3 2025

New features and enhancements released in the third quarter of 2025.

- Next evolution release: A major release that introduced customizations,
  FedRAMP-ready images, the AI Migration Agent, and deeper scanner integrations.
  See the [announcement blog
  post](https://www.docker.com/blog/the-next-evolution-of-docker-hardened-images/)
  and the [FedRAMP compliance blog
  post](https://www.docker.com/blog/fedramp-compliance-with-hardened-images/).
- DHI customizations: Customize DHI images directly from the Docker Hub UI,
  with options for adding packages, files, and configuration on top of a base
  hardened image.
- AI Migration Agent: AI-assisted Dockerfile migration to help convert existing
  Dockerfiles to use Docker Hardened Images.
- CIS compliance attestations: CIS benchmark compliance attestations are now
  included with DHI images.
- STIG variants: STIG-hardened image variants for U.S. Department of Defense
  compliance use cases.

## Q2 2025

New features and enhancements released in the second quarter of 2025.

- Docker Hardened Images launch: Docker announced Docker Hardened Images, a new
  family of secure, minimal, and production-ready container images maintained by
  Docker. For more information, see the [launch blog
  post](https://www.docker.com/blog/introducing-docker-hardened-images/).
- FIPS variants: FIPS-validated image variants for Docker Hardened Images.
