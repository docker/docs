---
title: Secrets and workload credentials
linkTitle: Secrets
description: Store a workload credential, bind it to a kit, and manage its lifetime.
keywords: Docker Sandboxes, secrets, credentials, Go SDK
weight: 80
aliases:
  - /ai/sandboxes-api/guides/secrets/
---

A kit declares the services for which it can receive credentials. A binding supplies a credential for that service when the sandbox starts. [Resolve the kit](environments.md#preview-a-composition) before choosing the service name.

Some actions, including secret deletion, depend on the target. Check [deployment features](operations.md#check-what-your-deployment-serves). Use a stored secret when you need to manage or reuse the credential independently. Use a sandbox-owned inline secret when the deployment supports the material and the credential should be deleted with the sandbox. The approved-domain operations manage where supported credentials can be injected.

## Store and bind a token

Set and export `CREDENTIAL_SERVICE` to the kit's declared service and `WORKLOAD_TOKEN` to that service's token. Choose a unique `SECRET_NAME`. Use the resulting secret ID in your sandbox's create request.

```go
service := os.Getenv("CREDENTIAL_SERVICE")
secret, err := client.Secrets.Create(ctx, os.Getenv("SECRET_NAME"),
    sandbox.TokenMaterial(service, os.Getenv("WORKLOAD_TOKEN")),
)
if err != nil {
    return err
}
created, err := client.Sandboxes.Create(ctx,
    sandbox.WithKit(os.Getenv("KIT_REF")),
    sandbox.WithCredential(service, secret.ID()),
)
if err != nil {
    return err
}
fmt.Println(created.ID())
```

Use `WithInlineSecret` with `InlineToken` for a supported sandbox-owned token. When no explicit credential is selected, the Go client can bind account defaults for the services the kit declares. Pass `WithoutAutomaticBinding` when you need a create with no default bindings.

## Rotate or remove the credential

Use the secret ID to replace stored material. The secret reads return metadata, with the credential material kept write-only. Delete stored credentials when the workloads that use them have finished. If a binding is refused with `BINDING_APPROVAL_REQUIRED`, review the proposed destinations and use the HTTP approved-domain operations to inspect or update the allow list. Those operations have no typed Go methods.
