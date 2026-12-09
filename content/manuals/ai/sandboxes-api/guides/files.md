---
title: Files in a running sandbox
linkTitle: Files
description: Upload or download bytes and move directory trees as archives.
keywords: Docker Sandboxes, files, download, upload, HTTP API
weight: 40
---

Select the [Cloud connection](../connect.md#cloud) for the examples on this page. Use a single-file transfer for one input or result. Use an archive to move a directory tree. For data that should outlive the sandbox, see [Volumes](volumes.md). Check [deployment features](operations.md#check-what-your-deployment-serves) for the file operations you plan to use.

## Transfer a single file

Provide an absolute path inside the sandbox. PUT creates missing parent directories and replaces a file at the same path. A download can fail after response headers arrive. Check the transfer result and verify the byte count when the response provides one.

{{< tabs group="Sandboxes examples" persist=true >}}
{{< tab name="Go" >}}

Use `net/http` for the file-content actions. For an upload, create a PUT request with the input reader and set `Content-Type` to `application/octet-stream`. For either transfer, URL-encode `path`, set the bearer header, check the response status, and close the response body. The [complete file workflow](../workflows/transfer-job-files.md) combines those requests with SDK feature detection and command execution.

{{< /tab >}}
{{< tab name="curl" >}}

```bash
curl -fsS --request PUT --header "Authorization: Bearer $DOCKER_API_TOKEN" \
  --header 'Content-Type: application/octet-stream' \
  --url-query 'path=/tmp/input.txt' --data-binary @input.txt \
  "https://public-api.docker.com/v0/sandboxes/$SANDBOX_ID/files/content"

curl -fsS --header "Authorization: Bearer $DOCKER_API_TOKEN" \
  --url-query 'path=/tmp/input.txt' --output received.txt \
  "https://public-api.docker.com/v0/sandboxes/$SANDBOX_ID/files/content"
```

The upload response reports `size_bytes`. The curl exit status indicates an interrupted download when the received bytes fall short of the advertised length.

{{< /tab >}}
{{< /tabs >}}

## Move a directory tree

The import operation accepts a tar archive and extracts it into the requested sandbox path. Export streams a tar archive for a file or directory. Import can commit entries before an error, so use a fresh destination when you need to verify the result before using it. Consult the operation schemas for archive entry restrictions and transfer limits.

```bash
curl -fsS --request POST --header "Authorization: Bearer $DOCKER_API_TOKEN" \
  --header 'Content-Type: application/x-tar' \
  --url-query 'path=/tmp/job-input' --data-binary @input.tar \
  "https://public-api.docker.com/v0/sandboxes/$SANDBOX_ID/files/import"
```

The Go SDK has no typed archive methods. Use HTTP for import and export.

## HTTP operation reference

- [Download a file from a sandbox](/reference/api/sandboxes/latest/operations/getSandboxFileContent/)
- [Upload a file to a sandbox](/reference/api/sandboxes/latest/operations/replaceSandboxFileContent/)
- [Download a file or directory tree from a sandbox as a tar archive](/reference/api/sandboxes/latest/operations/exportSandboxFiles/)
- [Upload a tar archive into a sandbox directory](/reference/api/sandboxes/latest/operations/importSandboxFiles/)
