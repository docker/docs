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
secret, err := client.Secrets.Create(ctx, "github-token",
    sandbox.TokenMaterial("github", os.Getenv("GH_TOKEN")),
)
if err != nil {
    return err
}
box, err := client.Sandboxes.Create(ctx,
    sandbox.WithSpecKit("sbx/claude"),
    sandbox.WithSpecKit("sbx/github-cli"),
    sandbox.WithSpecCredential("github", secret.ID()),
)
if err != nil {
    return err
}
fmt.Println(box.ID())
```

For an inline token, use `WithSpecInlineSecret` and `InlineToken` if your
[deployment supports it](operations.md#check-what-your-deployment-serves).

If you don't specify any credentials, the SDK binds matching default secrets
from your account when the deployment supports automatic binding. Pass
`sandbox.WithoutSpecAutomaticBinding()` to skip this step.

Binding even one stored or inline secret disables automatic binding for the
entire sandbox. In the example above, the SDK binds the GitHub token only.
If another service needs a credential, bind it explicitly too.

## Approve the domains a secret can reach

A kit declares where it sends a bound credential. The runtime checks those
domains when you create the sandbox. If a domain needs approval, the SDK
returns an error that matches `sandbox.ErrBindingApprovalRequired`. The error
names the kit, the service, and the domains to review. The HTTP API reports
`BINDING_APPROVAL_REQUIRED`.

Review the domains before approving them. For example, if your kit sends a
token to `ghe.example.com`, add that domain to the secret and retry the create
request. Check that your
[deployment serves](operations.md#check-what-your-deployment-serves)
`secretapproveddomain.get` and `secretapproveddomain.replace` before using
`ApproveDomains`.

```go
approved, err := client.Secrets.ApproveDomains(ctx, secret.ID(), "ghe.example.com")
if err != nil {
    return err
}
fmt.Println(approved.Domains)
```

Use the exact lowercase domain or pattern the kit declares. Read the current
list with `client.Secrets.ApprovedDomains`. To remove an entry, pass the
remaining entries to `client.Secrets.ReplaceApprovedDomains`. Over HTTP, use
[Get approved domains](/reference/api/sandboxes/latest/operations/getSecretApprovedDomains/)
or [Replace approved domains](/reference/api/sandboxes/latest/operations/replaceSecretApprovedDomains/).

## Rotate or remove the credential

Use the secret ID to replace the credential. Reads return the secret's
metadata, and the credential itself stays write-only. When the workloads
that use the secret have finished, check whether your deployment supports
deleting it.
