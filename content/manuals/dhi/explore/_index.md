---
linktitle: Explore
title: Explore Docker Hardened Images
description: Learn about Docker Hardened Images, their purpose, how they are built and tested, and the shared responsibility model for security.
keywords: docker hardened images, hardened system packages, build process, security, image testing
weight: 10
params:
  grid_about:
    - title: What are hardened images and why use them?
      description: Learn what a hardened image is, how Docker Hardened Images are built, what sets them apart from typical base and application images, and why you should use them.
      icon: info
      link: /dhi/explore/what/
    - title: Hardened system packages
      description: Learn how Docker builds system packages from source, applies security fixes, and provides verifiable build provenance.
      icon: box
      link: /dhi/explore/hardened-packages/
    - title: Build process
      description: Learn how Docker builds, tests, and maintains Docker Hardened Images through an automated, security-focused pipeline.
      icon: wrench
      link: /dhi/explore/build-process/
    - title: Image types
      description: Learn about the different image types, distributions, and variants offered in the Docker Hardened Images catalog.
      icon: layout-grid
      link: /dhi/explore/available/
    - title: Scanner integrations
      description: Discover which vulnerability scanners integrate with Docker Hardened Images and support open standards like OpenVEX.
      icon: shield-check
      link: /dhi/explore/scanner-integrations/
    - title: Image testing
      description: See how Docker Hardened Images are automatically tested for standards compliance, functionality, and security.
      icon: flask-conical
      link: /dhi/explore/test/
    - title: Malware scanning
      description: Learn how Docker scans Docker Hardened Images for viruses and malware, and how to view and verify the scan attestation.
      icon: bug
      link: /dhi/explore/malware-scanning/
    - title: Responsibility overview
      description: Understand Docker's role and your responsibilities when using Docker Hardened Images as part of your secure software supply chain.
      icon: users
      link: /dhi/explore/responsibility/
    - title: EU data residency
      description: Learn how Docker stores your mirrored and customized images in the EU when your subscription is in the EU region.
      icon: globe
      link: /dhi/explore/eu-region/
    - title: Security concepts
      description: Learn the core concepts behind Docker Hardened Images — signed attestations, immutable digests, SLSA, VEX, and more.
      icon: clipboard-check
      link: /dhi/explore/security-concepts/

aliases:
  - /dhi/about/
---

Docker Hardened Images (DHI) are minimal, secure, and production-ready container
base and application images maintained by Docker. Designed to reduce
vulnerabilities and simplify compliance, DHI integrates easily into your
existing Docker-based workflows with little to no retooling required.

This section helps you understand what Docker Hardened Images are, how they're
built and tested, the different types available, and how responsibility is
shared between Docker and you as a user.

## Learn more about Docker Hardened Images

{{< grid
  items="grid_about"
>}}
