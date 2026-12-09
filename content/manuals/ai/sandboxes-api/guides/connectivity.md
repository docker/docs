---
title: Reach a service inside a sandbox
linkTitle: Connectivity
description: Publish a TCP port or obtain a credential for a sandbox connection.
keywords: Docker Sandboxes, published ports, endpoint, SSH, Go SDK
weight: 70
---

Choose a published port to reach a service listening inside a sandbox. For an interactive command without opening a service port, use [process attach](processes.md#attach-to-a-terminal). Publishing a port can make the service reachable outside the sandbox. Apply appropriate access controls to the service.

## Publish a TCP port

Use your [local or Cloud connection](../connect.md). Start your service first and make it listen on the sandbox interface. Save the URL reported for the port or its binding. When the application is finished, unpublish the port.

{{< tabs group="Sandboxes examples" persist=true >}}
{{< tab name="Go" >}}

```go
port, err := box.CreatePort(ctx, 8080)
if err != nil {
    return err
}
fmt.Println(port.URL, port.Bindings)
```

Use `box.DeletePort(ctx, 8080)` to unpublish it. Read one publication with `GetPort` or list them with `ListPorts`.

{{< /tab >}}
{{< tab name="curl" >}}

**Local**

```bash
curl -fsS --noproxy '*' --unix-socket "$SANDBOX_SOCKET" \
  --json '{"number":8080,"protocol":"tcp"}' \
  "http://localhost/v0/sandboxes/$SANDBOX_ID/ports" | jq '{url, bindings}'
```

**Cloud**

```bash
curl -fsS --header "Authorization: Bearer $DOCKER_API_TOKEN" \
  --json '{"number":8080,"protocol":"tcp"}' \
  "https://public-api.docker.com/v0/sandboxes/$SANDBOX_ID/ports" | jq '{url, bindings}'
```

To unpublish the port, send `DELETE` to `/v0/sandboxes/$SANDBOX_ID/ports/8080` with the same connection options.

{{< /tab >}}
{{< /tabs >}}

## Connect with an endpoint token or SSH certificate

When your deployment provides a sandbox endpoint that requires a credential, issue a short-lived endpoint token for that sandbox. For SSH certificate authentication, submit a public key and use the returned certificate with the matching private key. Use the lifetime and connection parameters returned or documented by the endpoint. Keep these credentials out of application logs.

Token and SSH certificate issuance use the Cloud HTTP API. For example, capture an endpoint token with exec permission for 60 seconds:

```bash
endpoint_token=$(curl -fsS --header "Authorization: Bearer $DOCKER_API_TOKEN" \
  --json '{"permissions":["sandboxes_exec"],"ttl_seconds":60}' \
  "https://public-api.docker.com/v0/sandboxes/$SANDBOX_ID/endpoint-tokens" | jq -er '.token')
```

Use the token with the endpoint it was issued for. For SSH, the certificate response can also include the host, port, user, and connection configuration.

## HTTP operation reference

- [Issue a short-lived token for the sandbox endpoint](/reference/api/sandboxes/latest/operations/createEndpointToken/)
- [Issue an SSH certificate for the sandbox](/reference/api/sandboxes/latest/operations/createSshCertificate/)
- [List the published ports of a sandbox](/reference/api/sandboxes/latest/operations/listPorts/)
- [Publish a sandbox port](/reference/api/sandboxes/latest/operations/createPort/)
- [Get a published port](/reference/api/sandboxes/latest/operations/getPort/)
- [Unpublish a sandbox port](/reference/api/sandboxes/latest/operations/deletePort/)
