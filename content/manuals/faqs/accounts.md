---
title: Account FAQs
linkTitle: Accounts
weight: 10
description: >-
  FAQs about Docker IDs, account creation, organizations, companies, seats,
  members, and Insights
keywords:
  - docker ID
  - docker account FAQ
  - change docker ID
  - username taken
  - trademark
  - organization name
  - organization namespace
  - create account
  - Google
  - GitHub
  - deactivate docker ID
  - organizations
  - members
  - seats
  - company
  - company owners
  - convert Docker account
  - sign in after convert
  - organization owner
  - Insights
  - Desktop insights
  - analyticsEnabled
  - personal access token
  - auto-generated token
  - incorrect authentication credentials
tags: [FAQ]
toc_max: 2
aliases:
  - /accounts/general-faqs/
  - /accounts/individual/general-faqs/
  - /docker-hub/general-faqs/
  - /docker-hub/onboarding-faqs/
  - /faq/admin/general-faqs/
  - /admin/faqs/general-faqs/
  - /admin/organization/organization-faqs/
  - /docker-hub/organization-faqs/
  - /faq/admin/organization-faqs/
  - /admin/faqs/organization-faqs/
  - /accounts/organization/organization-faqs/
  - /admin/company/company-faqs/
  - /docker-hub/company-faqs/
  - /faq/admin/company-faqs/
  - /admin/faqs/company-faqs/
  - /accounts/organization/company/company-faqs/
  - /faqs/general-faqs/
  - /faqs/organization-faqs/
  - /faqs/company-faqs/
schema:
  type: FAQPage
---

## Individual accounts

{{% question title="What is a Docker ID?" level="3" %}}

A Docker ID is a username for your Docker account that lets you access Docker
products. To create a Docker ID you need one of the following:

- An email address
- A Google account
- A GitHub account

Your Docker ID must be between 4 and 30 characters long, and can only contain
numbers and lowercase letters. You can't use any special characters or spaces.

For more information, see
[Create a Docker account](/manuals/accounts/individual/create-account.md).

{{% /question %}}

{{% question title="Can I change my Docker ID?" level="3" %}}

No. You can't change your Docker ID once it's created. If you need a different
Docker ID, you must create a new Docker account with a new Docker ID.

Docker IDs can't be reused after deactivation.

{{% /question %}}

{{% question title="What if my Docker ID is taken?" level="3" %}}

All Docker IDs are first-come, first-served except for companies that have a
U.S. Trademark on a username.

If you have a trademark for your Docker ID,
[Docker Support](https://app.docker.com/support/contact/) can retrieve the
Docker ID for you.

{{% /question %}}

{{% question title="Why did one of my personal access tokens disappear?" level="3" %}}

Signing in to Docker Desktop creates an auto-generated personal access
token for CLI authentication. An account can have five of these tokens.
When Docker Desktop creates another one, it deletes the least recently
used auto-generated token. A token that has never been used is ranked
by when it was created. The deleted token is removed from your token
list.

Tokens you create yourself are not deleted this way. They stay in the
list until you delete them. A revoked token stays in the list with a
status of **Revoked**.

For how these tokens are created and how to tell them apart, see
[Auto-generated PATs](/manuals/security/access-tokens/personal-access-tokens.md#auto-generated-tokens).

{{% /question %}}

{{% question title="Why does sign-in fail with \"Incorrect authentication credentials\"?" level="3" %}}

`docker login` returns `Incorrect authentication credentials` when the
username and secret don't match a credential that can sign in. The
message is the same when a personal access token is wrong, expired,
inactive, or revoked, and when the username is not the account that
owns the token.

Check the following:

1. The username is the Docker ID of the account that owns the token.
   Use an organization name only with an
   [organization access token](/manuals/security/access-tokens/organization-access-tokens.md).
1. You pasted the full token, with no spaces or line breaks. Docker
   shows a token only once. If you no longer have it,
   [create a new personal access token](/manuals/security/access-tokens/personal-access-tokens.md#create).
1. On the **Personal access tokens** page, find the token and use its
   status:
   - **Expired:** Create a new token. You can't change the expiration
     date.
   - **Inactive:** Select **Activate**.
   - **Revoked:** The token can't be used again. Delete it and create
     a new one.

{{% /question %}}

## Organizations

{{% question title="What's an organization name or namespace?" level="3" %}}

The organization namespace and the organization name are different.

The namespace is the permanent identifier for the organization. Image names
use it as the first part, as in `namespace/image:tag`. You can't change it,
and it can't match an existing Docker ID.

The organization name is the public name of the organization. You can change
it.

For the fields you set when you create an organization, see
[Create a Docker organization](/manuals/accounts/organization/setup/orgs.md).

{{% /question %}}

{{% question title="How can I see how many active users are in my organization?" level="3" %}}

If your organization uses a Software Asset Management tool, you can use it to
find out how many users have Docker Desktop installed. If your organization
doesn't use this software, you can run an internal survey
to find out who is using Docker Desktop.

For more information, see
[Identify your Docker users and their Docker accounts](/manuals/accounts/organization/setup/onboard.md#step-one-identify-your-docker-users).

{{% /question %}}

{{% question title="Do users need to authenticate with Docker before an owner can add them to an organization?" level="3" %}}

No. Organization owners can invite users with their email addresses, and also
assign them to a team during the invite process.

{{% /question %}}

{{% question title="Can I force my organization's members to authenticate before using Docker Desktop and are there any benefits?" level="3" %}}

Yes. You can
[enforce sign-in](/manuals/desktop/enterprise/enforce-sign-in/_index.md).
When you configure enforcement, use your
[organization namespace](/manuals/accounts/organization/setup/_index.md#names-versus-namespaces),
not the organization display name. See
[Configure sign-in enforcement](/manuals/desktop/enterprise/enforce-sign-in/methods.md).

Some benefits of enforcing sign-in are:

- Ensures users receive the benefits of your subscription.
- Ensures security features like
  [Image Access Management](/manuals/desktop/enterprise/hardened-desktop/image-access-management.md)
  and
  [Registry Access Management](/manuals/desktop/enterprise/hardened-desktop/registry-access-management.md)
  are applied.
- Ensures you gain insights into users' activity.

{{% /question %}}

{{% question title="Can I convert my personal Docker ID to an organization account?" level="3" %}}

Yes. You can convert your user account to an organization account. Once you
convert a user account into an organization, it's not possible to
revert it to a personal user account.

For prerequisites and instructions, see
[Convert an account into an organization](/manuals/accounts/organization/setup/convert-account.md).

{{% /question %}}

{{% question title="Can I convert an individual account that uses single sign-on?" level="3" %}}

No. **Convert** shows "Your account uses single sign-on. Contact your
administrator to manage these settings."

{{% /question %}}

{{% question title="Why can't I sign in after converting my account to an organization?" level="3" %}}

Converting signs you out and removes your email address from every Docker
account, so you can no longer sign in with it. Sign in with the Docker ID you
named as the owner and select the organization in Docker Home. If you named
someone else as the owner, sign up again and ask that owner to invite you. See
[Convert a Docker account to an organization](/manuals/accounts/organization/setup/convert-account.md#conversion)
for the full explanation.

{{% /question %}}

{{% question title="Do organization invitees take up seats?" level="3" %}}

Yes. A user invited to an organization will take up one of the provisioned
seats, even if that user hasn't accepted their invitation yet.

To manage invites, see [Manage organization members](/manuals/accounts/organization/manage/members.md).

{{% /question %}}

{{% question title="Do organization owners take a seat?" level="3" %}}

Yes. Organization owners occupy a seat.

{{% /question %}}

{{% question title="What is the difference between user, invitee, seat, and member?" level="3" %}}

- User: Docker user with a Docker ID.
- Invitee: A user that an administrator has invited to join an organization but
  has not yet accepted their invitation.
- Seats: The number of purchased seats in an organization.
- Member: A user who has received and accepted an invitation to join an
  organization. Member can also refer to a member of a team within an
  organization.

{{% /question %}}

{{% question title="If I have two organizations and a user belongs to both organizations, do they take up two seats?" level="3" %}}

Yes. In a scenario where a user belongs to two organizations, they take up one
seat in each organization.

{{% /question %}}

{{% question title="Why is Insights data missing for some users?" level="3" %}}

Older versions of Docker Desktop may omit some metrics. Update those users to
the latest Docker Desktop release.

For prerequisites and how to open Insights, see
[Insights](/manuals/accounts/organization/insights.md).

{{% /question %}}

{{% question title="Why are opted-out users missing from Insights?" level="3" %}}

Insights includes a user only when **Send usage statistics**
(`analyticsEnabled`) is on. Turn the setting on for users who opted out. At
scale, use
[Settings
Management](/manuals/desktop/enterprise/hardened-desktop/settings-management/_index.md)
and set `analyticsEnabled` to `true`.

{{% /question %}}

{{% question title="Why is Docker Engine usage missing from Insights?" level="3" %}}

Only Docker Desktop sends Insights data. A standalone Docker Engine install
sends none.

{{% /question %}}

{{% question title="Why are some users excluded from Insights?" level="3" %}}

Insights includes users who sign in with an account associated with your
organization. To include the rest,
[enforce sign-in](/manuals/desktop/enterprise/enforce-sign-in/_index.md).

{{% /question %}}

{{% question title="Why does Insights show no data?" level="3" %}}

Insights may show no data until you verify your organization's domain.
[Verify the
domain](/manuals/security/provisioning/domain-management.md).

{{% /question %}}

### Companies

{{% question title="Can I use a parent company if some of my organizations don't have a Docker Business subscription?" level="4" %}}

Yes, but you can only add organizations with a Docker Business subscription
to a company. For more details, see [Add more organizations](/manuals/accounts/company/new-company.md#add-more-organizations).

{{% /question %}}

{{% question title="What happens if one of my organizations downgrades from Docker Business, but I still need access as a company owner?" level="4" %}}

To access and manage a nested organization, it must have a Docker Business
subscription. If an organization downgrades from Docker Business, its owner must
manage it outside of the company. For more details, see
[Add more organizations](/manuals/accounts/company/new-company.md#add-more-organizations).

{{% /question %}}

{{% question title="Do company owners occupy a subscription seat?" level="4" %}}

Company owners don't occupy a seat unless one of the following is true:

- They are added as a member of an organization under your company
- SSO is enabled and the company owner signs in through SSO, which
  automatically adds them as an organization member

When you first create a company, your account is both a company owner and an
organization owner, so it occupies a seat as long as you remain an organization
owner. To free up that seat,
[assign another user as the organization owner](/manuals/accounts/organization/manage/members.md#update-member-role)
and remove yourself from the organization. You keep full administrative access
as a company owner without using a subscription seat.

{{% /question %}}

{{% question title="What permissions does the company owner have in the associated/nested organizations?" level="4" %}}

Company owners can navigate to the **Organizations** page to view all their
nested organizations in a single location. They can also view or edit
organization members and change single sign-on (SSO) and System for
Cross-domain Identity Management (SCIM) settings. Changes to company settings
impact all users in each organization under the company.

For more information, see [Roles and permissions](/manuals/security/roles-and-permissions.md).

{{% /question %}}
