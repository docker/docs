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

## Approve the domains a secret can reach

When you create a sandbox on the local daemon, the daemon checks where the kit
sends the credential. For kits the daemon embeds or whose publisher vouches
for them, it allows the kit's declared domains. For other kits, each domain
must appear on the secret's approved list.

If a domain needs approval, sandbox creation stops with an error that
matches `sandbox.ErrBindingApprovalRequired`. The error names the kit, the
service, and the domains to review. The HTTP API reports `BINDING_APPROVAL_REQUIRED`.

Review the domains before approving them. For example, if your kit declares
`ghe.example.com` as a destination for its token, add that domain to the stored
secret using your local client. Then retry the create request.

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

Approvals apply to local sandboxes. Cloud requests to these SDK methods
return `sandbox.ErrNotSupported`.

## Rotate or remove the credential

Use the secret ID to replace the credential. Reads return the secret's
metadata, and the credential itself stays write-only. When the workloads
that use the secret have finished, check whether your deployment supports
deleting it.
