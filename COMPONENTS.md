# Docker Documentation Components Guide

This guide explains how to use components, shortcodes, and special features
when writing Docker documentation. For writing style and grammar, see
[STYLE.md](STYLE.md). For site layouts and navigation ownership, see
[ARCHITECTURE.md](ARCHITECTURE.md).

## Front matter

Every documentation page requires front matter at the top of the file.

### Required fields

```yaml
---
title: Install Docker Engine on Ubuntu
description: Instructions for installing Docker Engine on Ubuntu
keywords: requirements, apt, installation, ubuntu
---
```

| Field       | Description                                                  |
| ----------- | ------------------------------------------------------------ |
| title       | Page title, used in `<h1>` and `<title>` tag                 |
| description | SEO description (150-160 characters), added to HTML metadata |
| keywords    | Comma-separated keywords for SEO                             |

### Optional fields

| Field           | Description                                                        |
| --------------- | ------------------------------------------------------------------ |
| linkTitle       | Shorter title for navigation and sidebar (if different from title) |
| weight          | Controls sort order in navigation (lower numbers appear first)     |
| aliases         | List of URLs that redirect to this page                            |
| toc_min         | Minimum heading level in table of contents (default: 2)            |
| toc_max         | Maximum heading level in table of contents (default: 3)            |
| notoc           | Set to `true` to disable table of contents                         |
| sitemap         | Set to `false` to exclude from search engine indexing              |
| sidebar.badge   | Add badge to sidebar (see [Badges](#badges))                       |
| sidebar.reverse | Reverse sort order of pages in section                             |
| sidebar.goto    | Override sidebar link URL                                          |

### Example with optional fields

```yaml
---
title: Install Docker Engine on Ubuntu
linkTitle: Install on Ubuntu
description: Instructions for installing Docker Engine on Ubuntu
keywords: requirements, apt, installation, ubuntu, install, uninstall
weight: 10
aliases:
  - /engine/installation/linux/ubuntu/
  - /install/linux/ubuntu/
toc_max: 4
params:
  sidebar:
    badge:
      color: blue
      text: Beta
---
```

### Catalog navigation

Set `params.sidebar.activeChildrenOnly: true` on a section to show only its
active child in the sidebar. Other children remain available in search and
the sitemap. Sidebar group headings are omitted in this mode.

For a recipe catalog, set `params.recipeCatalog: true` on the section to add
a **Browse all recipes** link to each recipe page.

### Structured metadata

The templates generate one Schema.org JSON-LD graph per page. Ordinary pages
include a `WebPage` and a `TechArticle`. The graph reuses the page description,
keywords, canonical URL, share image, and visible breadcrumb trail.

Use a YAML list for keywords to preserve phrases:

```yaml
keywords:
  - Docker Sandboxes
  - AI coding agents
```

Use `schema` to describe a page's role:

```yaml
schema:
  type: CollectionPage
  about: sandboxes
  article: true
  itemList:
    source: grid
    name: Explore the docs
```

| Field | Description |
| --- | --- |
| `type` | `WebPage` (default), `CollectionPage`, or `FAQPage` |
| `name` | Schema name and article headline; defaults to the page title |
| `about` | Product key from `data/schema/products.yaml` |
| `article` | Include a `TechArticle`; defaults to `true` for `WebPage` and `false` for other types. Must be `false` or omitted for `FAQPage` |
| `itemList` | For `CollectionPage`, use `source: grid` and a `name` to describe the cards rendered by `{{< grid >}}`. The list uses the existing `grid` front matter in display order |
| `datePublished` | Verified first-publication time, as a quoted ISO 8601 timestamp with a timezone, such as `"2026-12-01T10:00:00Z"`. Omit when unknown |

Modification times come from Hugo's last-modified date, backed by Git history.
Hugo can infer publication times from modification times, so the templates emit
`datePublished` only when `schema.datePublished` is set.

Product definitions contain `page` (a Hugo source path), `name`, `description`,
`sameAs` (a list of product URLs), `applicationCategory`, and `operatingSystem`.
Templates derive the product URL and stable `#software` ID from its docs page.
Every page with the same `about` key includes the same product definition.
Organization details and the shared logo are in `data/schema/site.yaml`.

### FAQ pages

Declare an FAQ page in front matter:

```yaml
schema:
  type: FAQPage
  name: Docker Sandboxes FAQ
  about: sandboxes
```

Wrap each question and answer in a `question` component. Use the `%` delimiters
so its heading appears in the table of contents:

```markdown
{{%/* question title="Why do I need to sign in?" */%}}

Signing in gives each sandbox a verified identity.

{{%/* /question */%}}
```

The component renders a heading and its Markdown answer. It defaults to H2.
Set `level="3"` for a question under an H2 topic heading. Levels 2 through 6
are supported. The component adds a `Question` with its `acceptedAnswer` to the
`FAQPage` node's `mainEntity` array. Answers can contain links, lists, tables,
and code. Schema answers contain the rendered answer's text,
without interface controls or HTML tags. Write the answer once in the component;
do not duplicate it in front matter.

The heading ID defaults to the question title's anchor. Set `id="existing-anchor"`
to preserve a link when changing a title. IDs must contain only letters, digits,
hyphens, or underscores. Introductory text and ordinary headings outside question
components do not become questions in the graph.

The build fails for question components outside an `FAQPage`, missing titles or
answers, nested questions, duplicate question IDs, and FAQ pages without question
components.

## Shortcodes

Shortcodes are reusable components that add rich functionality to your
documentation.

### Tabs

Use tabs for platform-specific instructions or content variations.

**Example:**

{{< tabs >}}
{{< tab name="Linux" >}}

```console
$ docker run hello-world
```

{{< /tab >}}
{{< tab name="macOS" >}}

```console
$ docker run hello-world
```

{{< /tab >}}
{{< tab name="Windows" >}}

```powershell
docker run hello-world
```

{{< /tab >}}
{{< /tabs >}}

**Syntax:**

```markdown
{{</* tabs */>}}
{{</* tab name="Linux" */>}}
Content for Linux
{{</* /tab */>}}
{{</* tab name="macOS" */>}}
Content for macOS
{{</* /tab */>}}
{{</* /tabs */>}}
```

**Tab groups (synchronized selection):**

Use the `group` attribute to synchronize tab selection across multiple tab
sections:

```markdown
{{</* tabs group="os" */>}}
{{</* tab name="Linux" */>}}
Linux content for first section
{{</* /tab */>}}
{{</* tab name="macOS" */>}}
macOS content for first section
{{</* /tab */>}}
{{</* /tabs */>}}

{{</* tabs group="os" */>}}
{{</* tab name="Linux" */>}}
Linux content for second section
{{</* /tab */>}}
{{</* tab name="macOS" */>}}
macOS content for second section
{{</* /tab */>}}
{{</* /tabs */>}}
```

When a user selects "Linux" in the first section, all tabs in the "os" group
switch to "Linux".

### Accordion

Use accordions for collapsible content like optional steps or advanced
configuration.

**Example:**

{{< accordion title="Advanced configuration" >}}

```yaml
version: "3.8"
services:
  web:
    build: .
    ports:
      - "8000:8000"
```

{{< /accordion >}}

**Syntax:**

```markdown
{{</* accordion title="Advanced configuration" */>}}
Content inside the accordion
{{</* /accordion */>}}
```

### Include

Reuse content across multiple pages using the include shortcode. Include
files must be in the `content/includes/` directory.

**Syntax:**

```markdown
{{</* include "filename.md" */>}}
```

**Example:**

```markdown
{{</* include "install-prerequisites.md" */>}}
```

### Badges

Use badges to highlight new, beta, experimental, or deprecated content.

**Example:**

{{< badge color=blue text="Beta" >}}
{{< badge color=violet text="Experimental" >}}
{{< badge color=green text="New" >}}
{{< badge color=gray text="Deprecated" >}}

**Syntax:**

Inline badge:

```markdown
{{</* badge color=blue text="Beta" */>}}
```

Badge as link:

```markdown
[{{</* badge color=blue text="Beta feature" */>}}](link-to-page.md)
```

Sidebar badge (in front matter):

```yaml
---
title: Page title
params:
  sidebar:
    badge:
      color: violet
      text: Experimental
---
```

**Color options:**

- `blue` - Beta content
- `violet` - Experimental or early access
- `green` - New GA content
- `amber` - Warning or attention
- `red` - Critical
- `gray` - Deprecated

**Usage guidelines:**

- Use badges for no longer than 2 months post-release
- Use violet for experimental/early access features
- Use blue for beta features
- Use green for new GA features
- Use gray for deprecated features

### Setting metadata

Use `setting-metadata` below a setting's heading to display its type, default,
and optional environment variable. Keep explanations and examples in the page
body. The component uses a definition list with wrapping values and preserves
the metadata in Markdown output.

```markdown
{{</* setting-metadata
  type="boolean"
  default="false"
  env="DOCKER_SANDBOXES_CLIPBOARD_IMAGE_PASTE"
*/>}}
```

The `type` and `default` parameters are required. Omit `env` when the setting
has no environment variable equivalent. Use `default="Empty string"` for an
empty string default.

### Summary bars

Summary bars indicate subscription requirements, version requirements, or
administrator-only features at the top of a page.

**Example:**

{{< summary-bar feature_name="Docker Scout" >}}

**Setup:**

1. Add feature to `/data/summary.yaml`:

```yaml
features:
  Docker Scout:
    subscription: Business
    availability: GA
    requires: "Docker Desktop 4.17 or later"
```

2. Add shortcode to page:

```markdown
{{</* summary-bar feature_name="Docker Scout" */>}}
```

**Attributes in summary.yaml:**

| Attribute    | Description                           | Values                                            |
| ------------ | ------------------------------------- | ------------------------------------------------- |
| subscription | Subscription tier required            | All, Personal, Pro, Team, Business                |
| availability | Product development stage             | Experimental, Beta, Early Access, GA, Retired     |
| requires     | Minimum version requirement           | String describing version (link to release notes) |
| for          | Audience for the feature              | Administrators, Individuals                       |

### Buttons

Create styled buttons for calls to action.

**Syntax:**

```markdown
{{</* button text="Download Docker Desktop" url="/get-docker/" */>}}
```

### Copy as prompt

Wrap a section with `copy-as-prompt` to add a **Copy as prompt** button. The
button copies the instruction followed by the section's source Markdown.
The section remains visible and appears in the page's Markdown output.

```markdown
{{</* copy-as-prompt instruction="Update this project using the migration reference below." */>}}
Migration reference content
{{</* /copy-as-prompt */>}}
```

### Cards

Create card layouts for organizing content.

**Syntax:**

```markdown
{{</* card
  title="Get started"
  description="Learn Docker basics"
  link="https://docs.docker.com/learn/"
*/>}}
```

Card headings default to level three. Set `level="2"` for a card directly under
the page title, or another level that fits the surrounding outline. The `grid`
shortcode also defaults to level three and accepts the same `level` option.

### Recipe lists

List a section's recipes by their `params.sidebar.group` value:

```markdown
{{</* recipe-list group="Working in a sandbox" */>}}
```

The list uses each page's sidebar title and description, ordered by page
weight. It renders in two columns on larger screens and one column on smaller
screens. The Markdown output includes the same links and descriptions.

### Icons

Cards and accordions accept an `icon` field. Use a canonical name from the
vendored Trident/Lucide set in `assets/icons/trident/`, without the `.svg`
extension:

```yaml
icon: settings
```

For product logos or other local artwork, use an explicit SVG asset path:

```yaml
icon: /icons/dhi.svg
```

Templates render interface icons with `ui-icon.html`. The `icon.html` partial
supports both canonical interface names and explicit SVG paths. To add an
interface icon, follow the [vendoring instructions](hack/redesign/README.md#theme-and-assets).

## Callouts

Use GitHub-style callouts to emphasize important information. Use sparingly -
only when information truly deserves special emphasis.

**Syntax:**

```markdown
> [!NOTE]
> This is a note with helpful context.

> [!TIP]
> This is a helpful suggestion or best practice.

> [!IMPORTANT]
> This is critical information users must understand.

> [!WARNING]
> This warns about potential issues or consequences.

> [!CAUTION]
> This is for dangerous operations requiring extreme care.
```

**When to use each type:**

| Type      | Use for                                                        | Color  |
| --------- | -------------------------------------------------------------- | ------ |
| Note      | Information that may not apply to all readers or is tangential | Blue   |
| Tip       | Helpful suggestions or best practices                          | Green  |
| Important | Issues of moderate magnitude                                   | Yellow |
| Warning   | Actions that may cause damage or data loss                     | Red    |
| Caution   | Serious risks                                                  | Red    |

## Code blocks

Format code with syntax highlighting using triple backticks and language
hints.

### Language hints

Common language hints:

- `console` - Interactive shell with `$` prompt
- `bash` - Bash scripts
- `dockerfile` - Dockerfiles
- `yaml` - YAML files
- `json` - JSON data
- `go`, `python`, `javascript` - Programming languages
- `powershell` - PowerShell commands

**Interactive shell example:**

````markdown
```console
$ docker run hello-world
```
````

**Bash script example:**

````markdown
```bash
#!/usr/bin/bash
echo "Hello from Docker"
```
````

### Variables in code

Use `<VARIABLE_NAME>` format for placeholder values:

````markdown
```console
$ docker tag <IMAGE_NAME> <REGISTRY>/<IMAGE_NAME>:<TAG>
```
````

This syntax renders variables in a special color and font style.

### Highlighting lines

Highlight specific lines with `hl_lines`:

````markdown
```go {hl_lines=[3,4]}
func main() {
    fmt.Println("Hello")
    fmt.Println("This line is highlighted")
    fmt.Println("This line is highlighted")
}
```
````

### Collapsible code blocks

Make long code blocks collapsible:

````markdown
```dockerfile {collapse=true}
# syntax=docker/dockerfile:1
FROM golang:1.21-alpine
RUN apk add --no-cache git
# ... more lines
```
````

## Images

Add images using standard Markdown syntax with optional query parameters for
sizing and borders.

**Basic syntax:**

```markdown
![Alt text description](/assets/images/image.png)
```

**With size parameters:**

```markdown
![Alt text](/assets/images/image.png?w=600&h=400)
```

**With border:**

```markdown
![Alt text](/assets/images/image.png?border=true)
```

**Combined parameters:**

```markdown
![Alt text](/assets/images/image.png?w=600&h=400&border=true)
```

**Best practices:**

- Store images in `/static/assets/images/`
- Use descriptive alt text for accessibility
- Compress images before adding to repository
- Capture only relevant UI, avoid unnecessary whitespace
- Use realistic text, not lorem ipsum
- Remove unused images from repository

## Videos

Embed videos using HTML video tags or platform-specific embeds.

**Local video:**

```html
<video controls width="100%">
  <source src="/assets/videos/demo.mp4" type="video/mp4" />
</video>
```

**YouTube embed:**

```html
<iframe
  width="560"
  height="315"
  src="https://www.youtube.com/embed/VIDEO_ID"
  frameborder="0"
  allow="autoplay; encrypted-media"
  allowfullscreen
>
</iframe>
```

## Links

Use standard Markdown link syntax. For internal links, use relative paths
with source filenames.

**External link:**

```markdown
[Docker Hub](https://hub.docker.com/)
```

**Internal link (same section):**

```markdown
[Installation guide](install.md)
```

**Internal link (different section):**

```markdown
[Docker Engine](/manuals/engine/_index.md)
```

**Link to heading:**

```markdown
[Prerequisites](#prerequisites)
```

**Best practices:**

- Use descriptive link text (around 5 words)
- Front-load important terms
- Avoid generic text like "click here" or "learn more"
- Don't include end punctuation in link text
- Use relative paths for internal links

## Lists

### Unordered lists

```markdown
- First item
- Second item
- Third item
  - Nested item
  - Another nested item
```

### Ordered lists

```markdown
1. First step
2. Second step
3. Third step
   1. Nested step
   2. Another nested step
```

### Best practices

- Limit bulleted lists to 5 items when possible
- Don't add commas or semicolons to list item ends
- Capitalize list items for ease of scanning
- Make all list items parallel in structure
- For nested sequential lists, use lowercase letters (a, b, c)

## Tables

Use standard Markdown table syntax with sentence case for headings. Give each
table an accessible name that describes its purpose. Add an `aria-label` block
attribute after the table, or use HTML with a caption for a complex table.

**Example:**

```markdown
| Feature        | Description                     | Availability |
| -------------- | ------------------------------- | ------------ |
| Docker Compose | Multi-container orchestration   | All          |
| Docker Scout   | Security vulnerability scanning | Business     |
| Build Cloud    | Remote build service            | Pro, Team    |
{aria-label="Docker product availability by subscription"}
```

**Best practices:**

- Use sentence case for table headings
- Don't leave cells empty - use "N/A" or "None"
- Align decimals on the decimal point
- Keep tables scannable - avoid dense content

## Quick reference

### File structure

```plaintext
content/
├── manuals/              # Product documentation
│   ├── docker-desktop/
│   ├── docker-hub/
│   └── ...
├── reference/            # API and CLI reference
└── includes/             # Reusable content snippets
```

### Common patterns

**Platform-specific instructions:**

Use tabs with consistent names: Linux, macOS, Windows

**Optional content:**

Use accordions for advanced or optional information

**Version/subscription indicators:**

Use badges or summary bars

**Important warnings:**

Use callouts (NOTE, WARNING, CAUTION)

**Code examples:**

Use `console` for interactive shells, appropriate language hints for code
