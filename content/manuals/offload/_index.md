---
title: Docker Offload
weight: 20
description: Find documentation on Docker Offload to help you offload containers to the cloud.
keywords: build, cloud, cloud build, remote builder, offload
params:
  sidebar:
    group: Application development
grid:
- title: Quickstart
  description: Get up and running with Docker Offload in just a few steps.
  icon: rocket
  link: /offload/quickstart/
- title: Install without Docker Desktop
  description: Install the Docker Offload plugin on Linux, macOS, or Windows hosts that don't run Docker Desktop.
  icon: download
  link: /offload/install/
- title: How Offload works
  description: Learn about Docker Offload and how it works.
  icon: info
  link: /offload/about/
- title: Manage cloud sandboxes
  description: Start, stop, inspect, and resume the cloud sandbox that runs your containers.
  icon: terminal
  link: /offload/sandboxes/
- title: Offload for organizations
  description: Learn how access, billing, usage, and settings policies work for organizations.
  icon: building
  link: /offload/organizations/
- title: Usage
  description: Learn how Docker Offload is billed and how to monitor your spend.
  icon: heart
  link: /offload/usage/
- title: Optimize
  description: Improve performance and cost efficiency in Docker Offload.
  icon: zap
  link: /offload/optimize/
- title: Troubleshoot
  description: Learn how to troubleshoot issues with Docker Offload.
  icon: bug
  link: /offload/troubleshoot/
- title: Feedback
  description: Provide feedback on Docker Offload.
  icon: message-square
  link: /offload/feedback/
- title: CLI reference
  description: Find Offload commands and options for managing cloud sandboxes.
  icon: terminal
  link: /reference/cli/docker/offload/
aliases:
- /harmonia/
---

{{< summary-bar feature_name="Docker Offload" >}}

Docker Offload is a fully managed service that lets you offload building and
running containers to the cloud using the Docker tools you already know. It
runs your containers in a cloud sandbox instead of on your local machine, so
you can work on hardware that can't run your workload, in virtual desktop
infrastructure (VDI) environments, or on systems that don't support nested
virtualization.

## Key features

- Cloud sandboxes that persist: Your containers, images, and volumes survive
  pausing and resuming, so you can pick up a long-running workload where you
  left off.
- Familiar commands: Run the Docker CLI and Docker Compose commands you already
  use. Your context determines where they run.
- Port forwarding and file sync: Reach ports published in the sandbox from your
  machine, and work with bind-mounted files, as you would with local
  containers.
- Secure communication: All communication between Docker Desktop and cloud sandboxes use encrypted tunnels with support for secure secrets and image pulling.
- Usage-based billing: Pay for the time your sandbox runs, not for the time it
  spends paused.
- VDI-friendly: [Use Docker Desktop](/manuals/desktop/setup/vm-vdi.md) in
  virtual desktop environments or systems that don't support nested
  virtualization.

Docker Offload is included with a [Docker Agentic
Platform](/manuals/subscription-billing/plans/docker-agentic-platform.md)
subscription. Individual developers subscribe themselves, and organizations
subscribe through Docker sales. The account that owns the sandbox pays for the
time it runs. For organizations, see [Docker Offload for
organizations](organizations.md).

> [!NOTE]
>
> If you start Docker Offload with `docker offload start`, or with the cloud toggle
> in the Docker Desktop Dashboard header, your organization subscribes to
> [Docker Offload v1](v1/_index.md). To use the latest version of Docker Offload,
> see [Move to the current version of Docker
> Offload](v1/configuration.md#move-to-the-current-version-of-docker-offload).

## Explore the docs

In the following topics, learn about Docker Offload, how to set it up, use it
for your workflows, and troubleshoot common issues.

{{< grid >}}
