---
title: "Run a command on a file and download the result"
linkTitle: "Transfer job files"
description: "Upload a file, run a command on it, and verify the downloaded result."
keywords: Docker Sandboxes, HTTP API, Go SDK, Cloud
weight: 30
aliases:
  - /ai/sandboxes-api/workflows/transfer-job-files/
---

When a command needs a file from your application, upload the input before
starting the command. This Cloud example counts the bytes in an input file
and downloads the result so you can check it against the original.

## Prerequisites

[Set up Cloud access](../../connect.md#cloud) and get the ID of a
[running Cloud sandbox](../guides/lifecycle.md#create-and-find-a-sandbox).
In the [deployment's feature document](../guides/operations.md#check-what-your-deployment-serves),
check for `served: true` on both `file.replace_content` and `file.get_content`.

## Upload, run, and verify

Use a fresh directory in the sandbox for the input and result. In Go,
send the file requests with `net/http` and
[run the command with the SDK](../guides/processes.md#run-a-short-command).

1. [Upload the input](/reference/api/sandboxes/latest/operations/replaceSandboxFileContent/)
   as `application/octet-stream`. URL-encode the absolute sandbox path in
   the `path` query parameter and check how many bytes the API reports writing.
   The PUT request replaces any file already at that path.
2. Run `wc -c` with the input and result paths. Check the command's exit code
   before downloading its result.
3. [Download the result](/reference/api/sandboxes/latest/operations/getSandboxFileContent/)
   and read the response to the end. A transfer can fail after `200 OK`, so
   check `Content-Length` when the response includes it. Compare the byte count
   reported by the command with the size of the original file.
