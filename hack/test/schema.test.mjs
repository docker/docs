import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { setTimeout } from "node:timers/promises";
import test from "node:test";
import { parse } from "parse5";

const repo = path.resolve(import.meta.dirname, "../..");

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "docs-schema-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const write = (name, value) => {
    const file = path.join(root, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, value);
  };
  for (const name of [
    "layouts/_partials/schema.html",
    "layouts/_partials/schema",
    "layouts/_partials/meta.html",
    "layouts/_partials/utils/description.html",
    "layouts/_partials/utils/keywords.html",
    "layouts/_partials/heading.html",
    "layouts/_markup/render-heading.html",
    "layouts/_shortcodes/question.html",
    "layouts/_shortcodes/question.markdown.md",
    "layouts/_shortcodes/grid.html",
    "layouts/_shortcodes/grid.markdown.md",
    "layouts/_partials/components/card.html",
    "layouts/_shortcodes/button.html",
    "layouts/_shortcodes/button.markdown.md",
    "layouts/_shortcodes/tabs.html",
    "layouts/_shortcodes/tab.html",
    "layouts/_partials/components/tabs.html",
  ]) {
    fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
    fs.cpSync(path.join(repo, name), path.join(root, name), {
      recursive: true,
    });
  }
  write(
    "assets/images/thumbnail.png",
    Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0yYAAAAASUVORK5CYII=",
      "base64",
    ),
  );
  write(
    "data/schema/site.yaml",
    `organization:
  id: https://www.docker.com/#organization
  name: Docker
  url: https://www.docker.com/
  logo: https://example.com/logo.svg
  sameAs: [https://example.com/docker/]
`,
  );
  write(
    "hugo.yaml",
    `baseURL: https://docs.example.com/
title: Docker Docs
taxonomies: {}
languages:
  en:
    locale: en-US
outputs:
  page: [html, markdown]
markup:
  goldmark:
    extensions:
      typographer: false
    parser:
      attribute:
        block: true
    renderer:
      unsafe: true
`,
  );
  const layout = `<html><head>{{ partial "meta.html" . }}</head><body><main>{{ .Content }}</main>{{ .TableOfContents }}</body></html>`;
  write("layouts/home.html", layout);
  write("layouts/single.html", layout);
  write("layouts/single.markdown.md", "{{ .RenderShortcodes }}");
  write(
    "layouts/_partials/navigation/breadcrumbs.html",
    '{{ return (slice (dict "label" "Docs" "url" "/") (dict "label" "AI & agents" "url" "/ai/") (dict "label" .Title "url" .RelPermalink)) }}',
  );
  const build = () =>
    spawnSync("hugo", ["--source", root, "--panicOnWarning"], {
      encoding: "utf8",
    });
  const read = (name) =>
    fs.readFileSync(path.join(root, "public", name), "utf8");
  const graph = (name = "faq") => {
    const html = read(`${name}/index.html`);
    const scripts = [
      ...html.matchAll(
        /<script type="application\/ld\+json">(.*?)<\/script>/gs,
      ),
    ];
    assert.equal(scripts.length, 1);
    return JSON.parse(scripts[0][1])["@graph"];
  };
  return { root, write, build, read, graph };
}

const faq = (body) => `---
title: FAQ
description: Questions about tools.
keywords: [coding agents, sbx CLI]
lastmod: 2026-12-01T12:30:00+01:00
schema:
  type: FAQPage
  name: Tools FAQ
---
Introduction outside the answers.

${body}
`;

const question = (title, answer) =>
  `{{% question title="${title}" %}}\n\n${answer}\n\n{{% /question %}}`;

function successful(result) {
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
}

test("FAQ components supply ordered questions, exact anchors, and complete answer text in the head", (t) => {
  const f = fixture(t);
  f.write(
    "content/faq.md",
    faq(
      `${question(
        "What's the cost?",
        `First **answer** with [links](https://example.com).

- One
- Two

| A | B |
| - | - |
| Three | Four |

\`\`\`sh
export EXAMPLE='<value>'
\`\`\`

<p>Fish &amp; chips.</p><code>&amp;lt;</code><button><svg><title>Icon</title></svg>Copy code</button>`,
      )}

{{% question title="Second?" id="stable-question" level="3" %}}Another answer.{{% /question %}}

## More resources

Not an answer.`,
    ),
  );
  successful(f.build());
  const nodes = f.graph();
  const page = nodes.find((node) => node["@type"] === "FAQPage");
  const questions = page.mainEntity;
  assert.equal(page.name, "Tools FAQ");
  assert.equal(page.dateModified, "2026-12-01T12:30:00+01:00");
  assert.equal(page.datePublished, undefined);
  assert.equal(
    nodes.some((node) => ["Question", "TechArticle"].includes(node["@type"])),
    false,
  );
  assert.deepEqual(
    questions.map((node) => node["@type"]),
    ["Question", "Question"],
  );
  assert.deepEqual(
    questions.map((node) => node.name),
    ["What's the cost?", "Second?"],
  );
  assert.equal(
    questions[0].acceptedAnswer.text,
    "First answer with links. One Two A B Three Four export EXAMPLE='<value>' Fish & chips. &lt;",
  );
  assert.equal(questions[1].acceptedAnswer.text, "Another answer.");
  for (const [index, node] of questions.entries()) {
    assert.equal(node["@id"], node.url);
    assert.equal(node.acceptedAnswer["@type"], "Answer");
    const id = new URL(node.url).hash.slice(1);
    assert.match(
      f.read("faq/index.html"),
      new RegExp(`<h${index + 2}[^>]+id="${id}"`),
    );
    assert.match(f.read("faq/index.html"), new RegExp(`<li><a href="#${id}">`));
  }
  assert.match(f.read("faq/index.html"), /id="stable-question"/);
  assert.doesNotMatch(
    f.read("faq/index.html"),
    /itemprop=|article:published_time/,
  );
  const markdown = f.read("faq/index.md");
  assert.match(markdown, /## What's the cost\? \{#whats-the-cost\}/);
  assert.match(markdown, /### Second\? \{#stable-question\}/);
  assert.match(markdown, /export EXAMPLE='<value>'/);
  assert.doesNotMatch(markdown, /{{[%<]|application\/ld\+json/);
});

test("nested shortcodes keep visible answers and schema text in sync", (t) => {
  const f = fixture(t);
  f.write("layouts/_shortcodes/label.html", '<span>{{ .Get "text" }}</span>');
  f.write("layouts/_shortcodes/label.markdown.md", '{{ .Get "text" }}');
  f.write("layouts/_shortcodes/note.html", "{{ .Inner }}");
  f.write("layouts/_shortcodes/note.markdown.md", "{{ .Inner }}");
  f.write(
    "content/faq.md",
    faq(
      question(
        "Can I nest content?",
        `Before {{< label text="Beta" >}} and {{% label text="Preview" %}}.

{{< button text="Read the guide" url="https://example.com/guide/" >}}

{{% note %}}After **formatting**, \`code\`, and <em>HTML</em>.{{% /note %}}

### Answer details

More information.`,
      ),
    ),
  );
  successful(f.build());
  const doc = parse(f.read("faq/index.html"));
  const find = (node, tag) =>
    node.tagName === tag
      ? node
      : (node.childNodes || []).map((child) => find(child, tag)).find(Boolean);
  const visible = (node) =>
    node.nodeName === "#text"
      ? node.value
      : (node.childNodes || []).map(visible).join("") +
        (["p", "div", "li", "h3"].includes(node.tagName) ? " " : "");
  const main = find(doc, "main");
  const heading = main.childNodes.findIndex((node) => node.tagName === "h2");
  const answer = main.childNodes
    .slice(heading + 1)
    .map(visible)
    .join("")
    .replace(/\s+/g, " ")
    .trim();
  assert.equal(
    f.graph().find((node) => node["@type"] === "FAQPage").mainEntity[0]
      .acceptedAnswer.text,
    answer,
  );
  assert.match(
    answer,
    /Before Beta and Preview\. Read the guide After formatting, code, and HTML\./,
  );
  assert.match(
    f.read("faq/index.html"),
    /<li><a href="#answer-details">Answer details<\/a>/,
  );
  assert.doesNotMatch(f.read("faq/index.md"), /{{[%<]/);
});

test("tabs in an FAQ answer keep their panels and preformatted text", (t) => {
  const f = fixture(t);
  f.write(
    "content/faq.md",
    faq(
      question(
        "Which commands do I run?",
        `{{< tabs >}}
{{< tab name="Mac" >}}

\`\`\`text
mac-first

mac-second
\`\`\`

{{< /tab >}}
{{< tab name="Windows" >}}

Run the Windows installer.

{{< /tab >}}
{{< /tabs >}}`,
      ),
    ),
  );
  successful(f.build());
  const html = f.read("faq/index.html");
  assert.match(html, /<button[^>]+role=["']?tab["' ]/);
  assert.match(html, /<div[^>]+role=["']?tabpanel["' ]/);
  const doc = parse(html);
  const findCode = (node) =>
    node.tagName === "code"
      ? node
      : node.childNodes?.map(findCode).find(Boolean);
  const text = (node) =>
    node.value ?? node.childNodes?.map(text).join("") ?? "";
  assert.equal(text(findCode(doc)).trim(), "mac-first\n\nmac-second");
  const page = f.graph().find((node) => node["@type"] === "FAQPage");
  assert.equal(
    page.mainEntity[0].acceptedAnswer.text,
    "mac-first mac-second Run the Windows installer.",
  );
});

test("collection and article share product, image, publisher, and visible card order", (t) => {
  const f = fixture(t);
  f.write(
    "data/schema/products.yaml",
    `tools:
  page: /product
  name: Tools
  description: Tools for coding.
  sameAs: [https://example.com/tools/]
  applicationCategory: DeveloperApplication
  operatingSystem: macOS, Windows, Linux
`,
  );
  f.write("content/product.md", "---\ntitle: Tools\n---\nTools for coding.");
  f.write(
    "content/hub.md",
    `---
title: Tools & agents
description: Explore the docs.
keywords: [coding agents, sbx CLI]
schema:
  type: CollectionPage
  article: true
  about: tools
  datePublished: "2026-01-02T03:04:05Z"
  itemList:
    source: grid
    name: Explore the docs
grid:
  - title: Second guide
    link: /second/
  - title: First guide
    link: /first/
---
{{< grid >}}
`,
  );
  successful(f.build());
  const nodes = f.graph("hub");
  const page = nodes.find((node) => node["@type"] === "CollectionPage");
  const article = nodes.find((node) => node["@type"] === "TechArticle");
  const product = nodes.find((node) => node["@type"] === "SoftwareApplication");
  const items = nodes.find((node) => node["@type"] === "ItemList");
  assert.equal(page.name, "Tools & agents");
  assert.equal(article.headline, page.name);
  assert.equal(article.datePublished, "2026-01-02T03:04:05Z");
  assert.equal(page.datePublished, article.datePublished);
  assert.deepEqual(page.about, { "@id": product["@id"] });
  assert.deepEqual(article.about, page.about);
  assert.deepEqual(article.image, page.primaryImageOfPage);
  assert.deepEqual(article.publisher, page.publisher);
  assert.deepEqual(article.mainEntityOfPage, { "@id": page["@id"] });
  assert.deepEqual(article.keywords, ["coding agents", "sbx CLI"]);
  assert.deepEqual(page.mainEntity, { "@id": items["@id"] });
  assert.deepEqual(
    items.itemListElement.map((item) => item.name),
    ["Second guide", "First guide"],
  );
  assert.equal(
    items.itemListElement[0].url,
    "https://docs.example.com/second/",
  );
  assert.equal(new Set(nodes.map((node) => node["@id"])).size, nodes.length);
  const breadcrumb = nodes.find((node) => node["@type"] === "BreadcrumbList");
  assert.equal(breadcrumb.itemListElement[1].name, "AI & agents");
  assert.match(f.read("hub/index.html"), /article:published_time/);
});

test("ordinary pages retain TechArticle metadata without an inferred publication date", (t) => {
  const f = fixture(t);
  f.write(
    "content/article.md",
    `---
title: An article
lastmod: 2026-12-01T12:30:00Z
keywords: [AI agents]
proficiencyLevel: Beginner
prerequisites: Docker
time: 20 minutes
---
An article.
`,
  );
  successful(f.build());
  const nodes = f.graph("article");
  const article = nodes.find((node) => node["@type"] === "TechArticle");
  assert.equal(article.proficiencyLevel, "Beginner");
  assert.equal(article.dependencies, "Docker");
  assert.equal(article.timeRequired, "PT20M");
  assert.equal(article.datePublished, undefined);
  assert.equal(
    nodes.some((node) => node["@type"] === "WebPage"),
    true,
  );
});

async function until(check) {
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      if (check()) return;
    } catch {
      /* The output may be in the middle of a write. */
    }
    await setTimeout(50);
  }
  assert.fail("Timed out waiting for Hugo to rebuild schema");
}

test("incremental builds update and remove FAQ entities without stale data", async (t) => {
  const f = fixture(t);
  f.write(
    "content/faq.md",
    faq(
      `${question("First?", "Before.")}\n${question("Second?", "Remove me.")}`,
    ),
  );
  const child = spawn(
    "hugo",
    ["--source", f.root, "--watch", "--poll", "100ms"],
    { stdio: "pipe" },
  );
  let output = "";
  child.stdout.on("data", (data) => {
    output += data;
  });
  child.stderr.on("data", (data) => {
    output += data;
  });
  t.after(async () => {
    const closed = new Promise((resolve) => child.once("close", resolve));
    child.kill();
    await closed;
    assert.doesNotMatch(output, /ERROR/);
  });
  const questions = () =>
    f.graph().find((node) => node["@type"] === "FAQPage").mainEntity;
  await until(() => questions().length === 2);
  f.write("content/faq.md", faq(question("First?", "After.")));
  await until(
    () =>
      questions().length === 1 &&
      questions()[0].acceptedAnswer.text === "After.",
  );
});
