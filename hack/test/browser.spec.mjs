import { test, expect } from "@playwright/test";
import axe from "axe-core";

test.beforeEach(async ({ context, baseURL }) => {
  await context.route("**/*", (route) =>
    new URL(route.request().url()).origin === new URL(baseURL).origin
      ? route.continue()
      : route.abort(),
  );
});

for (const route of [
  "/",
  "/build/",
  "/get-docker/desktop/",
  "/reference/cli/docker/buildx/build/",
]) {
  test(`page and accessibility: ${route}`, async ({ page }, testInfo) => {
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const response = await page.goto(route);
    expect(response.status()).toBe(200);
    await page.waitForFunction(() => Boolean(window.Alpine));
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.locator('main a[href=""]')).toHaveCount(0);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    ).toBe(true);
    await page.evaluate(axe.source);
    const { violations, incomplete } = await page.evaluate(() =>
      axe.run(document, {
        runOnly: {
          type: "tag",
          values: [
            "wcag2a",
            "wcag2aa",
            "wcag21a",
            "wcag21aa",
            "wcag22aa",
            "best-practice",
          ],
        },
      }),
    );
    if (incomplete.length)
      await testInfo.attach("axe-incomplete", {
        body: JSON.stringify(incomplete, null, 2),
        contentType: "application/json",
      });
    expect(
      violations.map(({ id, nodes }) => ({
        id,
        targets: nodes.map(({ target }) => target),
      })),
    ).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("sidebar navigation remains usable after resizing", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/build/");
  const sidebar = page.locator(".sidebar-panel");
  const toggle = sidebar.locator(".sidebar-toggle");
  await expect(sidebar).toHaveJSProperty("open", false);
  await toggle.press("Enter");
  await expect(sidebar.locator('a[href="/build/checks/"]')).toBeVisible();
  await toggle.press("Enter");
  await expect(sidebar).toHaveJSProperty("open", false);
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(sidebar.locator(".sidebar-scroll")).toBeVisible();
});

test("search returns indexed results and restores keyboard focus", async ({
  page,
}) => {
  await page.goto("/build/");
  const opener = page.locator("[data-open-search]").first();
  await opener.focus();
  await opener.press("Enter");
  await expect(page.locator("#search-query")).toBeFocused();
  await page.locator("#search-query").fill("build cache");
  const results = page.locator("#docs-search .search-results li a");
  await expect(results.first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
});

test("search failure retains the option to ask Docker", async ({ page }) => {
  await page.route("**/pagefind/**", (route) => route.abort());
  await page.goto("/build/");
  await page.locator("[data-open-search]").first().click();
  await page.locator("#search-query").fill("build cache");
  await expect(page.locator("#docs-search [role=status]")).toContainText(
    "unavailable",
  );
  await expect(page.locator("#docs-search .search-ask")).toBeEnabled();
});

test("installation tabs work with a keyboard", async ({ page }) => {
  await page.goto("/get-docker/desktop/");
  const mac = page.getByRole("tab", { name: "Mac", exact: true });
  const windows = page.getByRole("tab", { name: "Windows", exact: true });
  await mac.focus();
  await mac.press("ArrowRight");
  await expect(windows).toBeFocused();
  await expect(windows).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel")).toBeVisible();
});

test("choosing a sandbox agent updates local and cloud instructions", async ({
  page,
}) => {
  await page.goto("/sandboxes/get-started/");
  await page.getByRole("tab", { name: "Codex", exact: true }).first().click();
  const panels = page.getByRole("tabpanel", { name: "Codex", exact: true });
  await expect(panels).toHaveCount(2);
  await expect(panels.first()).toContainText("sbx run --name first-local");
  await expect(panels.last()).toContainText(
    "sbx --cloud run --name first-cloud",
  );
});

test("code copying preserves focus while pending and reports failures", async ({
  page,
}) => {
  await page.goto("/get-docker/engine/");
  await page.evaluate(() => {
    window.clipboardCalls = 0;
    Object.defineProperty(navigator.clipboard, "writeText", {
      configurable: true,
      value: () => {
        window.clipboardCalls++;
        return new Promise((resolve) => {
          window.finishCopy = resolve;
        });
      },
    });
  });
  const button = page.locator("[data-copy-text]").first();
  const status = button.locator("..").getByRole("status");
  await button.focus();
  await button.press("Enter");
  await expect(button).toHaveAttribute("aria-busy", "true");
  await button.press("Enter");
  expect(await page.evaluate(() => window.clipboardCalls)).toBe(1);
  await expect(button).toBeFocused();
  await page.evaluate(() => window.finishCopy());
  await expect(status).toHaveText("Code copied.");
  await expect(button).toBeFocused();
  await page.evaluate(() => {
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: async () => {
        throw Error("Clipboard denied");
      },
    });
  });
  await button.press("Enter");
  await expect(status).toContainText("Could not copy");
});

test("Gordon cards preserve text and reject unsafe links", async ({ page }) => {
  await page.goto("/build/");
  await page.addScriptTag({ url: "/gordon-cards.js" });
  const cases = [
    [
      "Download https://download.docker.com/linux/static/stable/.",
      "https://download.docker.com/linux/static/stable/",
      "Download https://download.docker.com/linux/static/stable/.",
    ],
    [
      "[nested](https://example.com/a_(b_(c)))",
      "https://example.com/a_(b_(c))",
      "nested",
    ],
    [
      "[<img src=x onerror=alert(1)>](https://example.com/)",
      "https://example.com/",
      "<img src=x onerror=alert(1)>",
    ],
    ...[
      "<img src=x onerror=alert(1)>",
      "[bad](javascript:alert(1))",
      "[bad](data:text/html,abc)",
      "[bad](ftp://example.com/file)",
      "`curl https://docs.docker.com/`",
    ].map((text) => [text, null, text]),
  ];
  for (const [input, href, text] of cases) {
    const rendered = await page.evaluate((input) => {
      const card = GordonCards.renderGordonCard(
        `root = Card("Example", [], ${JSON.stringify(input)})`,
      );
      const description = card.querySelector(".gordon-card-description");
      return {
        text: description.textContent,
        href: description.querySelector("a")?.href ?? null,
        images: description.querySelectorAll("img").length,
      };
    }, input);
    expect(rendered).toEqual({ text, href, images: 0 });
  }
});

test("Ask Docker renders prompts as text and limits answer links", async ({
  page,
}) => {
  const prompt = "Check [this link](/build/)\nand <b>this example</b>";
  const answer = [
    "[Build docs](/build/) and [Engine docs](https://docs.docker.com/engine/)",
    "[Example](http://example.com/) and [Section](#overview)",
    "[Local guide](guides/start.html) and ![Diagram](images/diagram.png)",
    "[File transfer](FTP://example.com/file) and [Contact](mailto:docs@example.com)",
    "[File URL](file:///docs/guide.html)",
    "<b>Literal HTML</b>",
  ].join("\n\n");
  await page.route("**/public/ask", (route) =>
    route.fulfill({
      headers: { "Access-Control-Allow-Origin": "*" },
      contentType: "text/event-stream",
      body: `data: ${JSON.stringify({ choices: [{ delta: { content: answer } }] })}\r\n\r\ndata: [DONE]\r\n\r\n`,
    }),
  );
  await page.goto("/build/");
  await page.evaluate(() => {
    const base = document.createElement("base");
    base.href = "file:///docs/build/index.html";
    document.head.prepend(base);
  });
  await page
    .getByRole("button", { name: "Open Ask Docker", exact: true })
    .click();
  const input = page.locator("#question");
  await input.fill(prompt);
  await input.press("Enter");

  const chat = page.locator("#gordon-chat");
  const question = chat.locator('[data-message-role="user"]');
  await expect(question).toHaveText(prompt);
  await expect(question.locator("a, b")).toHaveCount(0);

  const reply = chat.locator('[data-message-role="assistant"]');
  await expect(reply.getByRole("link", { name: "Build docs" })).toHaveAttribute(
    "href",
    "/build/",
  );
  await expect(
    reply.getByRole("link", { name: "Engine docs" }),
  ).toHaveAttribute("href", "https://docs.docker.com/engine/");
  await expect(reply.getByRole("link", { name: "Example" })).toHaveAttribute(
    "href",
    "http://example.com/",
  );
  await expect(reply.getByRole("link", { name: "Section" })).toHaveAttribute(
    "href",
    "#overview",
  );
  await expect(
    reply.getByRole("link", { name: "Local guide" }),
  ).toHaveAttribute("href", "guides/start.html");
  await expect(reply.getByRole("img", { name: "Diagram" })).toHaveAttribute(
    "src",
    "images/diagram.png",
  );
  await expect(reply.getByRole("link")).toHaveCount(5);
  await expect(reply).toContainText("File transfer and Contact");
  await expect(reply).toContainText("File URL");
  await expect(reply).toContainText("<b>Literal HTML</b>");
});

test("chat draws a card whose fence follows a sentence", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const answer = [
    'Docker Desktop requires KVM support.```openui-lang\nroot = Card("KVM", [], "Check virtualization")\n```',
    "Sources:\n- https://docs.docker.com/desktop/",
  ].join("\n\n");
  await page.goto("/build/");
  await page.evaluate((answer) => {
    const original = window.fetch;
    window.fetch = async (url, options) => {
      if (!String(url).endsWith("/public/ask")) return original(url, options);
      return new Response(
        `data: ${JSON.stringify({ choices: [{ delta: { content: answer } }] })}\r\n\r\ndata: [DONE]\r\n\r\n`,
        { headers: { "Content-Type": "text/event-stream" } },
      );
    };
  }, answer);
  await page
    .getByRole("button", { name: "Open Ask Docker", exact: true })
    .click();
  const input = page.locator("#question");
  await input.fill("Does Docker Desktop need KVM?");
  await input.press("Enter");
  const reply = page.locator('#gordon-chat [data-message-role="assistant"]');
  await expect(reply.locator(".gordon-card-title")).toHaveText("KVM");
  await expect(reply.locator("pre")).toHaveCount(0);
  await expect(reply.locator("li")).toHaveText(
    "https://docs.docker.com/desktop/",
  );
  await reply.locator(".gordon-feedback-copy").click();
  await expect(reply.locator(".gordon-feedback-copy")).toContainText("Copied!");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    [
      "Docker Desktop requires KVM support.",
      "**KVM**\n\nCheck virtualization",
      "Sources:\n- https://docs.docker.com/desktop/",
    ].join("\n\n"),
  );
});

test("API operations can be filtered and requests copied", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/reference/api/hub/latest/");
  await page.locator("[data-api-filter]").fill("token");
  const operations = page.locator("[data-api-filter-item]:visible");
  await expect(operations.first()).toBeVisible();
  for (const text of await operations.allTextContents())
    expect(text.toLowerCase()).toContain("token");
  await operations.first().click();
  const copy = page.locator("[data-api-copy]");
  await copy.focus();
  await copy.press("Enter");
  await expect(copy).toHaveText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    "curl",
  );
});

test("chat exposes answer and error states and restores focus when closed", async ({
  page,
}) => {
  const answer = "Docker café 🐳";
  await page.goto("/build/");
  await page.evaluate((answer) => {
    const original = window.fetch;
    window.fetch = async (url, options) => {
      if (!String(url).endsWith("/public/ask")) return original(url, options);
      if (window.failAnswer) return new Response(null, { status: 500 });
      return new Response(
        new ReadableStream({
          async start(controller) {
            await new Promise((resolve) => (window.releaseAnswer = resolve));
            controller.enqueue(
              new TextEncoder().encode(
                `data: ${JSON.stringify({ choices: [{ delta: { content: answer } }] })}\r\n\r\ndata: [DONE]\r\n\r\n`,
              ),
            );
            controller.close();
          },
        }),
        { headers: { "Content-Type": "text/event-stream" } },
      );
    };
  }, answer);
  const opener = page.getByRole("button", {
    name: "Open Ask Docker",
    exact: true,
  });
  await opener.focus();
  await opener.press("Enter");
  const chat = page.locator("#gordon-chat");
  const input = page.locator("#question");
  await expect(input).toBeFocused();
  await expect(chat).toHaveAttribute("data-chat-status", "idle");
  await input.fill("Explain Docker");
  await input.press("Enter");
  await page.waitForFunction(() => Boolean(window.releaseAnswer));
  await expect(chat).toHaveAttribute("data-chat-status", "answering");
  await expect(chat.locator("[data-message-role]")).toHaveCount(2);
  expect(
    await chat
      .locator("[data-message-role]")
      .evaluateAll((elements) => elements.map((el) => el.dataset.messageRole)),
  ).toEqual(["user", "assistant"]);
  await page.evaluate(() => window.releaseAnswer());
  await expect(chat).toHaveAttribute("data-chat-status", "idle");
  await expect(chat.locator('[data-message-role="assistant"]')).toContainText(
    answer,
  );
  await expect(chat.locator(":scope > [role=status]")).toContainText(answer);
  await page.evaluate(() => (window.failAnswer = true));
  await input.fill("Try again");
  await input.press("Enter");
  await expect(chat).toHaveAttribute("data-chat-status", "error");
  await expect(chat.locator('[data-message-role="assistant"]')).toHaveCount(1);
  await page.getByRole("button", { name: "Close chat", exact: true }).click();
  await expect(opener).toBeFocused();
});

test("Ask Docker strips query strings and fragments before sending page context", async ({
  page,
  baseURL,
}) => {
  await page.route("**/gordon-web/backend", (route) =>
    route.fulfill({
      headers: { "Access-Control-Allow-Origin": "*" },
      json: { backend: "browser" },
    }),
  );
  await page.route("**/web-assistant/loader.js", (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: `
        window.gordonAssistant = {
          load: async () => {},
          send: async (payload) => {
            window.assistantPayload = payload;
            throw Object.assign(new Error("Assistant unavailable"), {
              code: "unavailable",
            });
          },
        };
      `,
    }),
  );
  await page.route("**/public/ask", (route) =>
    route.fulfill({
      headers: { "Access-Control-Allow-Origin": "*" },
      contentType: "text/event-stream",
      body: "data: [DONE]\r\n\r\n",
    }),
  );
  await page.goto("/build/?source=example#overview");
  await page
    .getByRole("button", { name: "Open Ask Docker", exact: true })
    .click();
  const input = page.locator("#question");
  await expect(input).toHaveAccessibleDescription(
    "Do not paste passwords, tokens, or private configuration.",
  );
  await input.fill("What does Docker Build do?");
  const legacyRequest = page.waitForRequest(
    (request) =>
      request.method() === "POST" && request.url().endsWith("/public/ask"),
  );
  await input.press("Enter");

  const { messages } = (await legacyRequest).postDataJSON();
  const expectedURL = new URL("/build/", baseURL).href;
  expect(await page.evaluate(() => window.assistantPayload?.pageUrl)).toBe(
    expectedURL,
  );
  expect(messages.at(-1).copilot_references[0].data.page_url).toBe(expectedURL);
  expect(messages.at(-1).copilot_references[0].data.fallback).toBe(
    "assistant: unavailable Assistant unavailable",
  );
});

test("feedback remains editable while Gordon is open", async ({ page }) => {
  await page.goto("/build/");
  // Feedback widgets are injected outside the drawer by a third-party script.
  await page.evaluate(() => {
    const feedback = document.createElement("textarea");
    feedback.setAttribute("aria-label", "Tell us about your experience");
    feedback.style.cssText =
      "position: fixed; top: 20px; left: 20px; z-index: 100000; width: 200px; height: 100px";
    document.body.append(feedback);
  });
  await page
    .getByRole("button", { name: "Open Ask Docker", exact: true })
    .click();
  await expect(page.locator("#question")).toBeFocused();

  const feedback = page.getByLabel("Tell us about your experience");
  await feedback.click();
  await expect(feedback).toBeFocused();
  await page.keyboard.type("I can leave feedback with Gordon open.");
  await expect(feedback).toHaveValue("I can leave feedback with Gordon open.");
  await feedback.press("Escape");
  await expect(page.locator("#gordon-chat")).toBeVisible();
  await expect(feedback).toBeFocused();

  await page.locator("#question").click();
  await page.keyboard.press("Escape");
  await expect(page.locator("#gordon-chat")).toBeHidden();
  await expect(
    page.getByRole("button", {
      name: "Open Ask Docker",
      exact: true,
    }),
  ).toBeFocused();
});

test("Ask Docker entry points open the drawer and submit consistently", async ({
  page,
}, testInfo) => {
  await page.route("**/public/ask", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "text/event-stream",
      body:
        `data: ${JSON.stringify({ choices: [{ delta: { content: "Answer" } }] })}\n\n` +
        "data: [DONE]\n\n",
    });
  });

  await page.goto("/build/");
  const headerAsk = page.getByRole("button", {
    name: "Open Ask Docker",
    exact: true,
  });
  await expect(headerAsk).toBeVisible();
  // The Gordon uptime probe opens the chat through this hook.
  await expect(page.getByTestId("gordon-chat-toggle")).toHaveCount(1);
  await expect(headerAsk).toHaveAttribute("data-testid", "gordon-chat-toggle");
  await headerAsk.click();
  await expect(page.locator("#gordon-chat")).toBeVisible();
  await expect(page.locator(".header-ask")).toBeVisible();
  await expect(page.locator("#question")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator("#gordon-chat")).toBeHidden();
  await expect(headerAsk).toBeVisible();

  if (testInfo.project.name === "mobile") {
    // Below 700px the bottom pill shows only its button, which opens the drawer
    // without a question, so the question is sent from the drawer composer.
    await page.locator(".ask-dock-mobile").click();
    await expect(page.locator("#gordon-chat")).toBeVisible();
    await page.locator("#question").fill("Question from bottom pill");
    await page.locator("#question").press("Enter");
  } else {
    await page.locator("#ask-dock-query").fill("Question from bottom pill");
    await page.locator("#ask-dock-query").press("Enter");
  }
  await expect(page.locator("#gordon-chat")).toBeVisible();
  await expect(
    page.locator('#gordon-chat [data-message-role="user"]').last(),
  ).toHaveText("Question from bottom pill");
  await page.keyboard.press("Escape");

  await page.locator(".search-trigger").click();
  await page.locator("#search-query").fill("Question from search dialog");
  await page.locator(".search-ask").click();
  await expect(page.locator("#gordon-chat")).toBeVisible();
  await expect(
    page.locator('#gordon-chat [data-message-role="user"]').last(),
  ).toHaveText("Question from search dialog");
  await page.keyboard.press("Escape");

  await page.goto("/");
  await page.locator("#home-query").fill("Question from home box");
  await page.locator("#home-query").press("Enter");
  await expect(page.locator("#gordon-chat")).toBeVisible();
  await expect(
    page.locator('#gordon-chat [data-message-role="user"]'),
  ).toHaveText(["Question from home box"]);

  // Follow-ups typed inside the drawer continue the current chat.
  await page.locator("#question").fill("Follow-up in drawer");
  await page.locator("#question").press("Enter");
  await expect(
    page.locator('#gordon-chat [data-message-role="user"]'),
  ).toHaveText(["Question from home box", "Follow-up in drawer"]);

  // New chat starts a blank session without a confirm dialog and offers previous-chat restore.
  const dialogs = [];
  page.on("dialog", (dialog) => {
    dialogs.push(dialog.message());
    dialog.dismiss();
  });
  await page.getByRole("button", { name: "New chat", exact: true }).click();
  expect(dialogs).toEqual([]);
  await expect(
    page.locator('#gordon-chat [data-message-role="user"]'),
  ).toHaveCount(0);
  const switchBtn = page.getByRole("button", {
    name: "Switch to previous chat (2)",
  });
  await expect(switchBtn).toBeVisible();
  const startedNotice = page
    .locator(".gordon-thread-bar")
    .getByText("Started a new chat.");
  await expect(startedNotice).toBeVisible();
  await switchBtn.click();
  await expect(
    page.locator('#gordon-chat [data-message-role="user"]'),
  ).toHaveText(["Question from home box", "Follow-up in drawer"]);
  await expect(startedNotice).toBeHidden();

  // Asking from search starts a new chat and lets you swap back and forth.
  // The drawer covers the header, so close it before reaching the search field.
  await page.keyboard.press("Escape");
  await page.locator(".search-trigger").click();
  await page.locator("#search-query").fill("Fresh topic from search");
  await page.locator(".search-ask").click();
  await expect(
    page.locator('#gordon-chat [data-message-role="user"]'),
  ).toHaveText(["Fresh topic from search"]);
  await page
    .getByRole("button", { name: "Switch to previous chat (2)" })
    .click();
  await expect(
    page.locator('#gordon-chat [data-message-role="user"]'),
  ).toHaveText(["Question from home box", "Follow-up in drawer"]);
  await page
    .getByRole("button", { name: "Switch to previous chat (1)" })
    .click();
  await expect(
    page.locator('#gordon-chat [data-message-role="user"]'),
  ).toHaveText(["Fresh topic from search"]);
  await page
    .getByRole("button", { name: "Dismiss previous chat", exact: true })
    .click();
  await expect(page.locator(".gordon-thread-bar")).toHaveCount(0);
  await expect(page.locator("#question")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator("#gordon-chat")).toBeHidden();
});

test("starting a new thread at the question limit keeps focus in the drawer", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const messages = [];
    for (let i = 1; i <= 50; i++) {
      messages.push({ role: "user", content: `Question ${i}` });
      messages.push({ role: "assistant", content: `Answer ${i}` });
    }
    sessionStorage.setItem("gordon-messages", JSON.stringify(messages));
  });
  await page.goto("/build/");
  await page
    .getByRole("button", { name: "Open Ask Docker", exact: true })
    .click();
  await expect(page.locator("#question")).toBeDisabled();

  await page
    .getByRole("button", { name: "Start a new thread", exact: true })
    .click();
  await expect(page.locator("#question")).toBeEnabled();
  await expect(page.locator("#question")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator("#gordon-chat")).toBeHidden();
});

test("following a link in an answer keeps the chat", async ({
  page,
}, testInfo) => {
  await page.goto("/build/");
  await page.evaluate(() => {
    const messages = [];
    for (let i = 1; i <= 12; i++) {
      messages.push({ role: "user", content: `Question ${i}` });
      messages.push({
        role: "assistant",
        content:
          i === 6
            ? "See [build checks](/build/checks/)."
            : `Answer ${i}\n\n${"Some detail. ".repeat(40)}`,
      });
    }
    sessionStorage.setItem("gordon-messages", JSON.stringify(messages));
  });
  await page.reload();
  await page
    .getByRole("button", { name: "Open Ask Docker", exact: true })
    .click();
  const chat = page.locator("#gordon-chat");
  await page.locator("#question").fill("Unsent draft");
  const link = chat.getByRole("link", { name: "build checks" });
  await link.evaluate((el) => el.scrollIntoView({ block: "center" }));
  const scrollTop = await chat
    .locator(".gordon-messages")
    .evaluate((el) => el.scrollTop);
  expect(scrollTop).toBeGreaterThan(0);
  await expect
    .poll(() => page.evaluate(() => sessionStorage.getItem("gordon-scroll")))
    .toBe(String(scrollTop));

  await link.click();
  await expect(page).toHaveURL(/\/build\/checks\/$/);
  if (testInfo.project.name === "mobile") {
    // The drawer covers narrow screens, so it closes to show the linked page.
    await expect(chat).toBeHidden();
    await page
      .getByRole("button", { name: "Open Ask Docker", exact: true })
      .click();
  }
  await expect(chat).toBeVisible();
  await expect(chat.locator('[data-message-role="user"]')).toHaveCount(12);
  await expect(page.locator("#question")).toHaveValue("Unsent draft");
  await expect
    .poll(() => chat.locator(".gordon-messages").evaluate((el) => el.scrollTop))
    .toBe(scrollTop);

  await page.getByRole("button", { name: "Close chat", exact: true }).click();
  await page.goto("/build/");
  await expect(page.locator(".header-ask")).toBeVisible();
  await expect(chat).toBeHidden();
});

test("a drawer left open starts the assistant only when the reader uses it", async ({
  page,
}) => {
  await page.route("**/gordon-web/backend", (route) =>
    route.fulfill({
      headers: { "Access-Control-Allow-Origin": "*" },
      json: { backend: "browser" },
    }),
  );
  let loaderRequests = 0;
  await page.route("**/web-assistant/loader.js", (route) => {
    loaderRequests++;
    return route.fulfill({
      contentType: "text/javascript",
      body: "window.gordonAssistant = { load: async () => {} };",
    });
  });
  await page.addInitScript(() => sessionStorage.setItem("gordon-open", "true"));
  await page.goto("/build/");
  const chat = page.locator("#gordon-chat");
  await expect(chat).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(loaderRequests).toBe(0);

  await chat.hover();
  await expect.poll(() => loaderRequests).toBe(1);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("navigation and installation links remain available", async ({
    page,
  }) => {
    await page.goto("/build/");
    await expect(
      page.locator('.sidebar-panel a[href="/build/checks/"]'),
    ).toBeVisible();
    await page.goto("/");
    await expect(
      page.locator('.home-install a[href="/get-docker/desktop/"]'),
    ).toBeVisible();
    await expect(page.locator(".home-install pre:visible")).toHaveCount(0);
  });
});
