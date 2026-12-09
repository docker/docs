---
title: "Run a command on a file and download the result"
linkTitle: "Transfer job files"
description: "Upload a file, run a command on it, and verify the downloaded result."
keywords: Docker Sandboxes, HTTP API, Go SDK, Cloud
weight: 30
---

This workflow uses Cloud file transfer. Upload an input file, run a command that counts its bytes, and download the result. The examples create a fresh directory in the sandbox and leave the input and result there.

## Prerequisites

Follow [Cloud setup](../connect.md#cloud) and set `SANDBOX_ID` to the ID of a [running Cloud sandbox](../guides/lifecycle.md#create-and-find-a-sandbox). The deployment must report `served: true` for both `file.replace_content` and `file.get_content`. The examples check this before uploading a file. [Features operation reference](/reference/api/sandboxes/latest/operations/getFeatures/)

For transfer semantics and archive options, see [Files](../guides/files.md).

## Upload, run, and verify

- Upload the input as `application/octet-stream` and verify the reported number of bytes written. Supply an absolute sandbox path as the URL-encoded `path` query parameter. A PUT replaces any existing file at that path. [Upload operation reference](/reference/api/sandboxes/latest/operations/replaceSandboxFileContent/)
- Pass the input and result paths to `wc -c` and check its exit code before downloading.
- Read the response to the end and check `Content-Length` when supplied. A download can fail after the server sends `200 OK`. [Download operation reference](/reference/api/sandboxes/latest/operations/getSandboxFileContent/)

{{< tabs group="Sandboxes examples" persist=true >}}
{{< tab name="Go" >}}

Use the SDK to [check deployment features](../guides/operations.md#check-what-your-deployment-serves) and [run the command](../guides/processes.md#run-a-short-command). Use Go's `net/http` for the [file-content requests](../guides/files.md#transfer-a-single-file).

{{< /tab >}}
{{< tab name="curl" >}}

[Download `transfer_job_files.sh`](/reference/api/sandboxes/examples/transfer_job_files.sh), then run:

```bash
export SANDBOX_ID
bash transfer_job_files.sh
```

```bash {title="transfer_job_files.sh" collapse=true}
{{% include "sandboxes-api/transfer_job_files.sh" %}}
```

{{< /tab >}}
{{< /tabs >}}

The example prints `Downloaded byte count: 6` and the directory it used in the sandbox.
