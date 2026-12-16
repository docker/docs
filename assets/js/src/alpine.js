import docsSearch from "../docs-search.js";
import pageActions from "../page-actions.js";
import Alpine from "alpinejs";
import collapse from "@alpinejs/collapse";
import persist from "@alpinejs/persist";
import focus from "@alpinejs/focus";
import DOMPurify from "dompurify";
import { marked } from "marked";
import { separateCardFences } from "../gordon-cards/fences.mjs";
import hljs from "highlight.js/lib/core";
// Import languages relevant to Docker docs
import bash from "highlight.js/lib/languages/bash";
import dockerfile from "highlight.js/lib/languages/dockerfile";
import yaml from "highlight.js/lib/languages/yaml";
import json from "highlight.js/lib/languages/json";
import javascript from "highlight.js/lib/languages/javascript";
import python from "highlight.js/lib/languages/python";
import go from "highlight.js/lib/languages/go";

window.Alpine = Alpine;

Alpine.plugin(collapse);
Alpine.plugin(persist);
Alpine.plugin(focus);

// Keep chat usable when session storage is blocked or full.
const gordonMemory = new Map();
const gordonStorage = {
  getItem(key) {
    if (gordonMemory.has(key)) return gordonMemory.get(key);
    try {
      return sessionStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key, value) {
    gordonMemory.set(key, value);
    try {
      sessionStorage.setItem(key, value);
    } catch {}
  },
};
Alpine.magic("gordonStorage", () => gordonStorage);

// Register highlight.js languages
hljs.registerLanguage("bash", bash);
hljs.registerLanguage("sh", bash);
hljs.registerLanguage("shell", bash);
hljs.registerLanguage("console", bash);
hljs.registerLanguage("dockerfile", dockerfile);
hljs.registerLanguage("yaml", yaml);
hljs.registerLanguage("yml", yaml);
hljs.registerLanguage("json", json);
hljs.registerLanguage("javascript", javascript);
hljs.registerLanguage("js", javascript);
hljs.registerLanguage("python", python);
hljs.registerLanguage("py", python);
hljs.registerLanguage("go", go);
hljs.registerLanguage("golang", go);

// Configure marked to escape HTML in text tokens only (not code blocks)
marked.use({
  walkTokens(token) {
    // Escape HTML in text and HTML tokens, preserve code blocks
    if (token.type === "text" || token.type === "html") {
      const text = token.text || token.raw;
      const escaped = text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
      if (token.text) token.text = escaped;
      if (token.raw) token.raw = escaped;
    }
  },
});

DOMPurify.addHook("uponSanitizeAttribute", (_node, attribute) => {
  if (attribute.attrName !== "href" && attribute.attrName !== "src") return;
  try {
    // Validate relative URLs independently of the page's scheme.
    const url = new URL(attribute.attrValue, "https://docs.docker.com/");
    attribute.keepAttr = url.protocol === "http:" || url.protocol === "https:";
  } catch {
    attribute.keepAttr = false;
  }
});

function renderChatMarkdown(content) {
  const div = document.createElement("div");
  div.append(
    DOMPurify.sanitize(marked(separateCardFences(content)), {
      USE_PROFILES: { html: true },
      ALLOW_DATA_ATTR: false,
      RETURN_DOM_FRAGMENT: true,
    }),
  );
  return div;
}

// Gordon's answers can contain ```openui-lang cards. The code that draws them is a separate
// bundle (assets/js/gordon-cards), loaded the first time a card shows up.
Alpine.store("gordonCards", { ready: false, failed: false });

let gordonCardsLoading;

function loadGordonCards() {
  gordonCardsLoading ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = window.GORDON_CARDS_SRC;
    const timeout = setTimeout(() => script.onerror?.(), 10000);
    script.onload = () => {
      clearTimeout(timeout);
      Alpine.store("gordonCards").failed = false;
      Alpine.store("gordonCards").ready = true;
      resolve(window.GordonCards);
    };
    script.onerror = () => {
      clearTimeout(timeout);
      script.onload = script.onerror = null;
      // Cards then stay plain code blocks, but a later call (such as Copy) can try again.
      gordonCardsLoading = undefined;
      script.remove();
      Alpine.store("gordonCards").failed = true;
      reject(new Error("Failed to load gordon-cards.js"));
    };
    document.head.append(script);
  });
  return gordonCardsLoading;
}

Alpine.magic("gordonCards", () => loadGordonCards);

// With the "browser" Gordon backend, the assistant runs in the reader's browser. Its loader
// script defines window.gordonAssistant and is only added once a reader shows interest in Gordon,
// never on a plain page view.
let gordonAssistantLoading;

function loadGordonAssistant() {
  gordonAssistantLoading ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = window.GORDON_LOADER_URL;
    script.onload = () => {
      if (window.gordonAssistant) {
        resolve(window.gordonAssistant);
      } else {
        gordonAssistantLoading = undefined;
        reject(
          gordonUnavailable("The Gordon loader did not define gordonAssistant"),
        );
      }
    };
    script.onerror = () => {
      // A later call (such as opening the panel again) can try again.
      gordonAssistantLoading = undefined;
      script.remove();
      reject(gordonUnavailable("Failed to load the Gordon loader"));
    };
    document.head.append(script);
  });
  return gordonAssistantLoading;
}

// Same code as the assistant's own load failures, so the chat panel falls back to the docs AI
// service for both.
function gordonUnavailable(message) {
  return Object.assign(new Error(message), { code: "unavailable" });
}

Alpine.magic("gordonAssistant", () => loadGordonAssistant);

// Even with the "browser" backend, the docs AI service can send readers back to the legacy chat.
// The page asks once per page view, before it loads the assistant. If the request fails, the page
// uses the legacy chat: the assistant needs the same service.
let gordonBackend;
// Why a page view with the "browser" backend uses the legacy chat. Sent with its questions, so the
// docs AI service can tell the failures apart. Empty while the page uses the backend it asked for.
let gordonFallback = "";

function describeGordonFailure(err) {
  return [err?.code || err?.name, err?.status, err?.message]
    .filter(Boolean)
    .join(" ")
    .slice(0, 200);
}

function resolveGordonBackend() {
  if (window.GORDON_BACKEND !== "browser") return Promise.resolve("legacy");
  gordonBackend ??= fetch(window.GORDON_BACKEND_URL, {
    signal: AbortSignal.timeout(5000),
  })
    .then((response) => {
      if (response.ok) return response.json();
      gordonFallback = `backend-check: http ${response.status}`;
      return null;
    })
    .then((body) => {
      if (body?.backend === "browser") return "browser";
      if (body?.backend === "legacy") gordonFallback = "switched-off";
      else if (body) gordonFallback = "backend-check: unexpected answer";
      return "legacy";
    })
    .catch((err) => {
      console.error("Gordon: using the legacy chat:", err);
      gordonFallback = `backend-check: ${describeGordonFailure(err)}`;
      return "legacy";
    });
  return gordonBackend;
}

// Swaps each ```openui-lang block for the card it describes. Until the card code has loaded, or
// while a block is still streaming in and doesn't parse yet, it shows a placeholder. If the card
// code can't load, or a finished block isn't a card, the block stays a plain code block.
function replaceGordonCards(div, { streaming }) {
  const blocks = div.querySelectorAll("pre > code.language-openui-lang");
  if (blocks.length === 0) return;

  const cards = Alpine.store("gordonCards");
  if (!cards.ready && !cards.failed) {
    loadGordonCards().catch((err) => console.error("Gordon cards:", err));
  }
  blocks.forEach((code) => {
    const pre = code.parentElement;
    if (cards.ready) {
      const card = window.GordonCards.renderGordonCard(code.textContent);
      if (card) {
        pre.replaceWith(card);
      } else if (streaming) {
        pre.replaceWith(gordonCardPlaceholder());
      }
    } else if (!cards.failed) {
      pre.replaceWith(gordonCardPlaceholder());
    }
  });
}

function gordonCardPlaceholder() {
  const placeholder = document.createElement("div");
  placeholder.className = "gordon-card-loading not-prose";
  placeholder.setAttribute("role", "status");
  placeholder.setAttribute("aria-label", "Drawing card");
  placeholder.append(
    document.createElement("span"),
    document.createElement("span"),
  );
  return placeholder;
}

Alpine.magic("markdownText", () => (content) => {
  const div = renderChatMarkdown(content);
  if (Alpine.store("gordonCards").ready) {
    replaceGordonCards(div, { streaming: false });
  } else {
    div.querySelectorAll("pre > code.language-openui-lang").forEach((code) => {
      code.parentElement.replaceWith(
        "An answer card is available in the conversation.",
      );
    });
  }
  div
    .querySelectorAll(
      "h1, h2, h3, h4, h5, h6, p, div, section, li, pre, blockquote, table, tr, th, td, br, button",
    )
    .forEach((element) => element.after("\n"));
  return div.textContent.trim();
});

// Add $markdown magic for rendering markdown with syntax highlighting
Alpine.magic("markdown", () => {
  return (content, { streaming = false, tableLabel } = {}) => {
    if (!content) return "";
    const div = renderChatMarkdown(content);

    // Answers are sections of the chat, whose title is an h2.
    const headings = [...div.querySelectorAll("h1, h2, h3, h4, h5, h6")];
    const firstLevel = Number(headings[0]?.tagName.slice(1) || 1);
    let previousLevel = 2;
    for (const heading of headings) {
      const level = Math.min(
        6,
        previousLevel + 1,
        Math.max(3, Number(heading.tagName.slice(1)) - firstLevel + 3),
      );
      const replacement = document.createElement(`h${level}`);
      replacement.append(...heading.childNodes);
      heading.replaceWith(replacement);
      previousLevel = level;
    }
    div.querySelectorAll("thead th").forEach((header) => {
      header.scope = "col";
    });
    div.querySelectorAll("table").forEach((table) => {
      if (tableLabel) table.setAttribute("aria-label", tableLabel);
      const scroll = document.createElement("div");
      scroll.className = "gordon-card-table";
      scroll.tabIndex = 0;
      table.replaceWith(scroll);
      scroll.append(table);
    });
    replaceGordonCards(div, { streaming });

    // Skipped while streaming: each delta re-renders the answer, and the code may be incomplete.
    const copyControl =
      !streaming &&
      document.getElementById("gordon-code-copy")?.content.firstElementChild;

    // Handle code blocks (pre > code)
    div.querySelectorAll("pre").forEach((pre) => {
      pre.tabIndex = 0;
      // Add not-prose to prevent Tailwind Typography styling
      pre.classList.add("not-prose");
      const code = pre.querySelector("code");
      if (code) {
        // Preserve the original text with newlines
        const codeText = code.textContent;

        // Clear and set as plain text first to preserve structure
        code.textContent = codeText;

        // Now apply highlight.js which will work with the text nodes
        hljs.highlightElement(code);

        if (copyControl) {
          const block = document.createElement("div");
          block.className = "gordon-code";
          const control = copyControl.cloneNode(true);
          // Same prompt stripping as layouts/_markup/render-codeblock.html.
          control.querySelector("[data-copy-text]").dataset.copyText =
            codeText.replace(/^[$>]\s+/gm, "");
          pre.replaceWith(block);
          block.append(control, pre);
        }
      }
    });

    // Handle inline code elements (not in pre blocks)
    div.querySelectorAll("code:not(pre code)").forEach((code) => {
      code.classList.add("not-prose");
    });

    return div.innerHTML;
  };
});

// Stores
// The open state is kept for the browser session, so following a link keeps the drawer open.
// layouts/_partials/head.html reads the same key before first paint.
Alpine.store("gordon", {
  isOpen: gordonStorage.getItem("gordon-open") === "true",
  opener: null,
  query: "",
  autoSubmit: false,
  toggle() {
    if (this.isOpen) this.close();
    else this.open();
  },
  open(query, autoSubmit = false) {
    if (!this.isOpen) this.opener = document.activeElement;
    document
      .querySelectorAll("dialog[open]")
      .forEach((dialog) => dialog.close());
    document.querySelectorAll("[data-mobile-nav]").forEach((menu) => {
      menu.open = false;
    });
    this.isOpen = true;
    gordonStorage.setItem("gordon-open", "true");
    Alpine.nextTick(() => {
      if (this.isOpen) document.getElementById("question")?.focus();
    });
    if (query) {
      this.query = query;
      this.autoSubmit = autoSubmit;
    }
  },
  close() {
    const restoreFocus = document
      .getElementById("gordon-chat")
      ?.contains(document.activeElement);
    this.isOpen = false;
    gordonStorage.setItem("gordon-open", "false");
    if (restoreFocus) {
      Alpine.nextTick(() => {
        if (!this.isOpen) this.opener?.focus({ preventScroll: true });
      });
    }
  },
  // Downloads the in-browser assistant ahead of time, when a reader hovers over or focuses an
  // "Ask Docker" control, or types in the home page composer (where Enter asks Docker).
  prefetch() {
    if (window.GORDON_BACKEND !== "browser") return;
    resolveGordonBackend()
      .then(async (backend) => {
        if (backend !== "browser") return;
        const assistant = await loadGordonAssistant();
        assistant.prefetch();
      })
      .catch((err) => console.error("Gordon:", err));
  },
  // Resolves to "browser" or "legacy": where this page view gets its answers.
  backend() {
    return resolveGordonBackend();
  },
  // For the rest of this page view, after the assistant failed to run with err.
  useLegacyBackend(err) {
    gordonFallback = `assistant: ${describeGordonFailure(err)}`;
    gordonBackend = Promise.resolve("legacy");
  },
  // Why this page view uses the legacy chat instead of the assistant, or "".
  fallbackReason() {
    return gordonFallback;
  },
});

Alpine.data("docsSearch", docsSearch);
Alpine.data("pageActions", pageActions);
Alpine.start();
