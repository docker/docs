---
title: API support for local and Cloud sandboxes
linkTitle: Feature availability
description: See which Sandboxes API features work on Cloud or with the local daemon.
keywords: Docker Sandboxes, Cloud, local daemon, API support
weight: 35
params:
  sidebar:
    group: Setup and support
aliases:
  - /ai/sandboxes-api/cloud-vs-local/
---

The Local column assumes the experimental runtime is enabled.
See [local setup](connect.md#local) or [Cloud authentication](authentication.md)
to connect to the API.

## Feature matrix

| Feature | Local | Cloud |
| --- | :---: | :---: |
| [Sandbox lifecycle](go-sdk/lifecycle.md) | Yes | Yes |
| What happens when you [stop a sandbox](go-sdk/lifecycle.md#stop-restart-or-delete) | Processes end. Files persist. | Processes, memory, and files persist. |
| [Process and file requests](go-sdk/lifecycle.md#check-a-stopped-sandbox) start a stopped sandbox | Yes | Only with auto-resume enabled |
| [Kits, environment, and compute](go-sdk/environments.md) | Yes | Yes |
| [Commands, output, and terminals](go-sdk/processes.md) | Yes | Yes |
| [Track operations](go-sdk/operations.md) or [stream events over HTTP](/reference/api/sandboxes/latest/operations/getOperationEvents/) | Yes | Yes |
| [TCP port publishing](go-sdk/connectivity.md#publish-a-tcp-port) | Yes | Yes |
| [Managed volumes](go-sdk/volumes.md) | [Check support](#check-your-target) | Yes |
| [Create and read stored secrets](go-sdk/secrets.md) | Yes | Yes |
| [Rotate a stored secret](go-sdk/secrets.md#rotate-or-remove-the-credential) | No | Yes |
| [Mount a local directory](go-sdk/volumes.md#mount-a-local-directory) | Yes | No |
| Sandbox updates and deadlines | No | Yes |
| [Transfer files](/reference/api/sandboxes/latest/operations/getSandboxFileContent/) or [archives](/reference/api/sandboxes/latest/operations/importSandboxFiles/) | [Use `sbx` nightly](connect.md#local) | Yes |
| [Capture](/reference/api/sandboxes/latest/operations/createSnapshot/) or [restore snapshots](/reference/api/sandboxes/latest/operations/restoreSnapshot/) and [manage images](/reference/api/sandboxes/latest/operations/listImages/) | No | Yes |
| Issue [endpoint tokens](/reference/api/sandboxes/latest/operations/createEndpointToken/) or [SSH certificates](/reference/api/sandboxes/latest/operations/createSshCertificate/) | No | Yes |
| [Schedule work](/reference/api/sandboxes/latest/operations/listSchedules/) | No | [Check support](#check-your-target) |
| [Exchange an identity token](/reference/api/sandboxes/latest/operations/exchangeIdentity/) | No | [Check support](#check-your-target) |
| Create a sandbox-owned inline secret | No | Token only |
{aria-label="Sandboxes API feature availability on the local daemon and in Cloud"}

## Check your target

Your `sbx` version and daemon settings determine what the local API serves.
In Cloud, support depends on the deployed API. The SDK version determines
which Go methods and options your code can use.

Send [`GET /v0/features`](/reference/api/sandboxes/latest/operations/getFeatures/)
to your local daemon or the Cloud API, or call
[`client.Features.Get(ctx)`](go-sdk/operations.md#check-what-your-deployment-serves)
in Go. In the response's `actions` map, `served: true` means the target exposes
that action. Cloud checks your account permissions when you call the action.

- To create and attach a managed volume locally, look for `volume.create`
  with `served: true` and `bindings.volumes` in the `sandbox.create` inputs.
- To mount a local directory, look for `storage.host_path` in the
  `sandbox.create` inputs.
- For individual files, check `file.get_content` and `file.replace_content`.
  For archives, check `file.import` and `file.export`.
- To create a Cloud schedule, check `schedule.create`. To list schedules,
  check `schedule.list`.
- To exchange a Docker identity token in Cloud, check `identity.exchange`.
- To delete a stored secret locally, check `secret.delete`. For supported
  secret types, look for `secret_types` on `secret.create` for stored secrets
  or on `sandbox.create` for inline secrets.
