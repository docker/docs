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

This example stores a GitHub token and binds it to the `github` service declared
by the GitHub CLI mixin. Set and export `GH_TOKEN` and choose a unique secret name.

```go
secret, err := sandbox.CreateSecret(ctx, "github-token",
    sandbox.TokenMaterial("github", os.Getenv("GH_TOKEN")),
)
if err != nil {
    return err
}
box, err := sandbox.CreateSandbox(ctx,
    sandbox.WithKit("sbx/claude"),
    sandbox.WithKit("sbx/github-cli"),
    sandbox.WithCredential("github", secret.ID()),
)
if err != nil {
    return err
}
fmt.Println(box.ID())
```

Use `WithInlineSecret` with `InlineToken` for a supported sandbox-owned token. When no explicit credential is selected, the Go client can bind account defaults for the services the kit declares. Pass `WithoutAutomaticBinding` when you need a create with no default bindings.

## Rotate or remove the credential

Use the secret ID to replace stored material. The secret reads return metadata, with the credential material kept write-only. Delete stored credentials when the workloads that use them have finished. If a binding is refused with `BINDING_APPROVAL_REQUIRED`, review the proposed destinations and use the HTTP approved-domain operations to inspect or update the allow list. Those operations have no typed Go methods.
