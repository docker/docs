---
title: Secrets and workload credentials
linkTitle: Secrets
description: Store a workload credential, bind it to a kit, and manage its lifetime.
keywords: Docker Sandboxes, secrets, credentials, Go SDK
weight: 80
aliases:
  - /ai/sandboxes-api/guides/secrets/
  - /ai/sandboxes-api/go-sdk/guides/secrets/
---

Give a workload the credentials it needs by binding a secret to a service
declared by its kit. The sandbox receives the credential when it starts.
[Resolve the kits](environments.md#preview-a-composition) to check which
service names they declare.

Store a secret if you need to reuse it or manage it separately from the
sandbox. Where supported, you can attach an inline secret that belongs to
the sandbox and is deleted with it.

## Store and bind a token

The GitHub CLI mixin declares a service named `github`. Export your GitHub
token as `GH_TOKEN` and choose a secret name that's unique in your account.
The example creates the secret and passes its ID when creating the sandbox.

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

For an inline token, use `WithInlineSecret` and `InlineToken` if your
[deployment supports it](operations.md#check-what-your-deployment-serves).
If you leave a kit credential unspecified, the Go client can bind an account
default. Pass `WithoutAutomaticBinding` to skip those defaults.

## Rotate or remove the credential

Use the secret ID to replace the credential. Reads return the secret's
metadata, and the credential itself stays write-only. When the workloads
that use the secret have finished, check whether your deployment supports
deleting it.

If a binding returns `BINDING_APPROVAL_REQUIRED`, review the proposed
destinations. You can [look up approved domains](/reference/api/sandboxes/latest/operations/getSecretApprovedDomains/)
or [replace the list](/reference/api/sandboxes/latest/operations/replaceSecretApprovedDomains/)
with the HTTP API.
