---
title: "Run a command on a file and download the result"
linkTitle: "Transfer job files"
description: "Upload a file, run a command on it, and verify the downloaded result."
keywords: Docker Sandboxes, HTTP API, Go SDK, Cloud
weight: 30
aliases:
  - /ai/sandboxes-api/workflows/transfer-job-files/
---

This workflow uses Cloud file transfer. Upload an input file, run a command that counts its bytes, and download the result. Use a fresh directory in the sandbox for the input and result.

## Prerequisites

Follow [Cloud setup](../../connect.md#cloud) and set `SANDBOX_ID` to the ID of a [running Cloud sandbox](../guides/lifecycle.md#create-and-find-a-sandbox). The deployment must report `served: true` for both `file.replace_content` and `file.get_content`. [Features operation reference](/reference/api/sandboxes/latest/operations/getFeatures/)

## Upload, run, and verify

- Upload the input as `application/octet-stream` and verify the reported number of bytes written. Supply an absolute sandbox path as the URL-encoded `path` query parameter. A PUT replaces any existing file at that path. [Upload operation reference](/reference/api/sandboxes/latest/operations/replaceSandboxFileContent/)
- Pass the input and result paths to `wc -c` and check its exit code before downloading.
- Read the response to the end and check `Content-Length` when supplied. A download can fail after the server sends `200 OK`. [Download operation reference](/reference/api/sandboxes/latest/operations/getSandboxFileContent/)

Use the SDK to [check deployment features](../guides/operations.md#check-what-your-deployment-serves) and [run the command](../guides/processes.md#run-a-short-command). Use Go's `net/http` for the [file-content requests](/reference/api/sandboxes/latest/operations/replaceSandboxFileContent/).

Compare the downloaded byte count with the size of the original input.
