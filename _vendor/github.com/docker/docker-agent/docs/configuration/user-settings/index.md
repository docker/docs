---
title: "User Settings"
description: "Full reference for the global settings block in ~/.config/cagent/config.yaml: theme, layout, YOLO, sound, snapshots, permissions, hooks, keybindings, and how they interact with agent config and CLI flags."
keywords: docker agent, ai agents, configuration, yaml, user settings, user config
linkTitle: "User Settings"
weight: 110
canonical: https://docs.docker.com/ai/docker-agent/configuration/user-settings/
---

## Where Settings Live

Docker Agent reads a single user-level config file, independent of any agent YAML:

```text
~/.config/cagent/config.yaml
```

The `settings:` block inside it holds preferences that apply to every agent you run — appearance, behavior, notifications, and a few global safety defaults. Everything under `settings:` is optional; an unset field falls back to the documented default.

```yaml
# ~/.config/cagent/config.yaml
settings:
  theme: dracula
  lean: false
  sound: true
```

You rarely need to hand-edit this file. Most fields are managed from the TUI's `/settings` dialog (**Appearance**, **Behavior**, **Notifications** tabs) — press <kbd>Enter</kbd> there to apply and persist a change. The lean TUI has a smaller inline `/settings` panel with only relevant behavior settings: steering or queueing messages, default tool auto-approval, automatic snapshots, cache-stable prompts, cache-miss warnings, lean UI by default, completion sounds and their duration threshold, image rendering, the startup banner, split diffs, full or last-10-line written-file previews, and how many messages are restored when resuming a session. It has no theme, sidebar, or tab settings. Use the arrow keys or <kbd>Space</kbd> to change a value, <kbd>Enter</kbd> to save, or <kbd>Esc</kbd> to cancel. Settings marked **next launch** do not change the current session. A few fields (`permissions`, `hooks`, `keybindings`) have no dialog UI and are only set by editing the file directly.

> [!NOTE]
> This page documents `settings:`. The user config file also has top-level sections outside `settings:` — `aliases:`, `providers:`, `board:`, `credential_helper:`, `sandbox_allowlist:` — which are not covered here.

## Settings Reference

| Setting | Type | Default | Description |
| --- | --- | --- | --- |
| `hide_tool_results` | boolean | `false` | Hide tool call results in the TUI by default. Mirrors the `--hide-tool-results` flag and the <kbd>Ctrl</kbd>+<kbd>O</kbd> toggle. |
| `expand_thinking` | boolean | `false` | Start new sessions with thinking/tool blocks expanded instead of collapsed. |
| `compact_work_log` | boolean | `false` | Group each exchange's reasoning and tool activity into a single collapsible **Work** block in the full TUI, instead of showing separate thinking and tool rows. The block header shows the tool count (when any tools ran) and, for finished blocks, the elapsed time (when it is a second or longer); a click or keyboard toggle expands it. Managed from the **Compact work log** toggle on the **Behavior** tab of `/settings`; applies to open tabs immediately. |
| `visible_replies` | string | `3` | How many regular assistant replies stay visible in the transcript when the compact work log is on; older replies of an exchange fold into its Work block. One of `latest`, `3`, `5`, or `all` (any other value falls back to `3`). Managed from the **Visible replies** selector on the **Behavior** tab of `/settings`, which previews the choice as you cycle. |
| `split_diff_view` | boolean | `true` | Render file-edit diffs side-by-side instead of unified. |
| `sticky_user_message` | boolean | `true` | Pin the first line of the current turn's user message to the top of the full TUI chat while it is scrolled out of view. It renders as a single highlighted row prefixed with `↑`, and disappears when the message is visible again or the next user message reaches the top. Managed from the **Pin user message** toggle on the **Appearance** tab of `/settings`; applies immediately. |
| `render_images` | boolean | `true` | Render images in the TUI using the Kitty graphics protocol. Applies to both tool-result images and Markdown images in agent responses. Automatically disabled when the terminal does not support Kitty. |
| `show_banner` | boolean | `true` | Show the braille wordmark startup banner. In the full TUI it appears on an empty conversation; in the [lean TUI](../../features/tui/index.md#lean-tui) it is printed at the start of the transcript, before any resumed session. Managed from the **Appearance** tab of `/settings` in the full TUI; the lean TUI's `/settings` panel has a *Show startup banner* toggle (labeled "next launch") that is saved for future launches. Unlike other settings marked **next launch**, saving it also adds or removes the banner in the current session, but only while the session's welcome block is still in the transcript: it cannot erase a banner already printed to your terminal scrollback, and after resuming another session with `/sessions` there is no welcome block to update. |
| `fade_scroll_edges` | boolean | `true` | Fade the top and bottom edges of scrollable areas in the full TUI when more content lies beyond them. Managed from the **Fade scroll edges** toggle on the **Appearance** tab of `/settings`. |
| `top_margin` | boolean | `false` | Add a one-row top margin above the full TUI when the terminal is taller than 24 rows. Managed from the **Show top margin** toggle on the **Appearance** tab of `/settings`. |
| `theme` | string | `default` | Theme name, loaded from a built-in theme or `~/.cagent/themes/<name>.yaml`. The special value `auto` follows the terminal's light/dark background. See [Theming](../../features/tui/index.md#theming). |
| `theme_dark` | string | `default` | Theme applied when `theme: auto` and the terminal background is dark. |
| `theme_light` | string | `default-light` | Theme applied when `theme: auto` and the terminal background is light. |
| `YOLO` | boolean | `false` | Select the `autonomous` safety fallback globally. Unmatched calls are auto-approved, but deny rules, session-scoped ask rules, `tool_guard`, and `preempt_yolo` hooks can still block or prompt. Mirrors the `--yolo` flag and the `/yolo` command. Legacy alias for `safety: autonomous`; when both are set, `safety` wins. |
| `safety` | string | _unset_ | Default [safety mode](../permissions/index.md#safety-modes) for new sessions: `strict`, `balanced`, `restricted`, or `autonomous` (any other value fails config loading). Wins over the legacy `YOLO` flag. Applied when no explicit `--safety`/`--yolo` flag and no alias safety option was given; wins over the agent YAML's `agents.<name>.safety` / `runtime.safety` defaults. Never changes the mode of a resumed session. |
| `lean` | boolean | `false` | Make the [lean TUI](../../features/tui/index.md#lean-tui) (simplified, minimal-chrome interface) the default for interactive runs instead of the full TUI. |
| `tab_title_max_length` | int | `20` | Maximum display length for tab titles; longer titles are truncated with an ellipsis. |
| `hide_single_tab` | boolean | `false` | Hide the tab bar when only one tab is open (by default, the tab bar is shown even with a single tab). |
| `lean_full_file_preview` | boolean | `false` | Show entire streamed file writes in the lean TUI instead of the last 10 file lines. Managed by **Written file preview** in the lean `/settings` panel. |
| `lean_session_messages` | int | `200` | Maximum number of messages restored when opening a past session in the lean TUI (`0` loads all messages). Managed by **Restored session messages** in the lean `/settings` panel. |
| `restore_tabs` | boolean | `false` | Restore previously open tabs when launching the TUI. |
| `sound` | boolean | `false` | Play a notification sound on task success or failure. |
| `sound_threshold` | int | `10` | Minimum duration in seconds a task must run before a success sound plays (failures always play). |
| `snapshot` | boolean | `false` | Enable automatic shadow-git snapshots at turn boundaries globally. See [Snapshots](../../features/snapshots/index.md). |
| `background_compaction` | boolean | `false` | Generate automatic compaction summaries while the agent continues working. Apply completed summaries between turns, preserving messages added during generation. Unfinished work is cancelled when the stream ends. |
| `background_compaction_threshold` | integer | `70` | Percentage (1–99) of the agent's blocking compaction threshold (`compaction_threshold` or `compaction_threshold_tokens`) at which background compaction starts. Invalid values fall back to 70. |
| `cache_stable_prompts` | boolean | `false` | Keep changing trusted context (date, environment info, dynamic prompt files) out of the frozen system prefix and append chronological updates instead, improving prompt-cache hit rates on long sessions. |
| `warn_on_cache_miss` | boolean | `false` | Warn when a model call after the first one in a session reports no cached input tokens (a prompt-cache miss). Managed from the **Notifications** tab of `/settings`. |
| `busy_send_mode` | string | `steer` | What happens to a message sent while the agent is working: `steer` injects it into the ongoing stream; `queue` holds it until the current turn ends. |
| `interrupt_confirmation` | string | `always` | Controls how the <kbd>Esc</kbd> key interrupts a running stream: `always` (default) shows a confirmation dialog; `double-tap` requires pressing <kbd>Esc</kbd> twice within 1 second; `none` interrupts immediately without confirmation. Managed from the **Behavior** tab of `/settings`. |
| `permissions` | object | _unset_ | Global tool-permission rules (`allow` / `ask` / `deny`), merged with agent-level and session-level permissions. See [Permissions](../permissions/index.md#global-permissions). |
| `hooks` | object | _unset_ | Global lifecycle hooks applied to every agent, additive with agent-config and CLI hooks. See [Global (user-level) hooks](../hooks/index.md#global-user-level-hooks). |
| `keybindings` | array | _unset_ | Remap TUI keyboard shortcuts. See [Custom Keybindings](../../features/tui/index.md#custom-keybindings) for the full list of actions and syntax. |
| `layout` | object | _unset_ | Sidebar position and section visibility. See [Layout Settings](#layout-settings) below. |
| `experimental.mcp_apps` | boolean | `false` | Let [API clients that opt in](../../features/api-server/index.md#experimental-mcp-apps) receive MCP Apps and call their tools. |
| `experimental.mcp_events` | boolean | `false` | Enable experimental MCP Events push subscriptions (proposed SEP-3415) over stdio and Streamable HTTP. |
| `experimental.mcp_skills` | boolean | `false` | Enable experimental MCP Skills discovery and verified loading (`io.modelcontextprotocol/skills`, SEP-2640). |
| `experimental.mcp_tasks` | boolean | `false` | Enable experimental MCP Tasks asynchronous tool execution (`io.modelcontextprotocol/tasks`, SEP-2663) over stdio and Streamable HTTP. |

## Markdown Transformers

`markdown_transformers` rewrites assistant Markdown before the full or lean TUI renders it, like Pi's `registerMarkdownTransformer`. Results are display-only: stored messages, model context, and exports keep the original Markdown. User messages, thinking blocks, and tool results are not transformed. Transformers run on the machine showing the TUI, including when it is attached to a remote agent.

```yaml
settings:
  markdown_transformers:
    - command: python3 /absolute/path/to/emphasis.py
      timeout_ms: 1000
```

Each `command` starts once, under your shell, and serves newline-delimited [JSON-RPC 2.0](https://www.jsonrpc.org/specification) on stdin and stdout. The TUI sends one `markdown/transform` request per Markdown snapshot: on streaming updates, completion, session restore, and width changes.

```json
{"jsonrpc":"2.0","id":1,"method":"markdown/transform","params":{"markdown":"[[Done]] Tests passed.","message_type":"assistant","is_streaming":false,"available_width":78,"session_id":"session-id","message_id":"message-id"}}
```

`available_width` is the number of terminal columns for the rendered Markdown. `session_id` and `message_id` are omitted when unknown. Reply with the same `id`:

```json
{"jsonrpc":"2.0","id":1,"result":{"markdown":"✓ Tests passed."}}
```

Each request carries the complete Markdown, so transformers can stay stateless. While a reply streams, it is transformed at most once every 50 ms, with its latest snapshot; its first and completed snapshots are sent without delay. Requests are sent one at a time; lines with other IDs, such as notifications, are ignored. Write diagnostics to stderr, which goes to the debug log. Exit when stdin closes: on restart or shutdown the TUI closes stdin and stops the started process; it also tries to stop processes the transformer spawned, but only on a best-effort basis.

Transformers run in list order, each receiving the previous output. A transformer that fails a request is skipped for that request. Error replies and results without a `markdown` string keep the process running; malformed JSON, no reply within `timeout_ms` (default 1000), or process exit restart it on a later request, at most once per second. Transformers never block the TUI: a message shows its source until its first result arrives, then its latest result. The most recently rendered messages are transformed first, so live replies are not delayed by a restored transcript.

The returned Markdown may contain ANSI SGR styling, for example `\u001b[32mDone\u001b[39m`; other escape sequences, such as cursor movement, screen clearing, or OSC, are removed. Assistant replies themselves never reach the terminal or a transformer with escape sequences: all of them, including styling, are removed first. Keep each styled span self-contained within the text it decorates, and end it with selective resets such as `39` (foreground), `49` (background), `22` (bold), or `27` (reverse): a full reset (`0`) also ends surrounding Markdown styling, such as bold. Do not style Markdown delimiters, code, or image references.

The copy-message action copies the original reply; selecting text with the mouse copies what is displayed. Per-code-block copy buttons are hidden while transformers are configured, because rewritten fences cannot be mapped back to the source code. In the lean TUI, rows already in terminal scrollback cannot be edited. A result that changes such rows never clears scrollback: changed text is written again below it, as with other late Markdown updates, and styling-only changes are skipped. Restart the TUI after changing this setting.

See [`examples/markdown-transform`](https://github.com/docker/docker-agent/tree/main/examples/markdown-transform) for a Python transformer that draws status pills. To encourage that syntax, add instructions such as “Use `[[Done]]`, `[[Failed]]`, or `[[Needs you]]` for status” to your agent's instruction or `AGENTS.md`.

## Layout Settings

`layout` customizes the TUI's sidebar. The zero value (an omitted `layout:` block, or any field left out) is the default: sidebar on the right, all sections except **Plans** visible, normal spacing.

| Field | Type | Default | Description |
| --- | --- | --- | --- |
| `sidebar_position` | string | `right` | `right`, `left`, `top`, or `bottom`. Left/right keep a full vertical sidebar; top/bottom render a compact horizontal band. |
| `section_spacing` | string | `normal` | `compact`, `normal`, or `relaxed` — the number of blank lines between sidebar sections. |
| `hide_session_path` | boolean | `false` | Hide the working-directory (session path) line, including its git branch. |
| `hide_usage` | boolean | `false` | Hide the token-usage section. |
| `hide_agents` | boolean | `false` | Hide the Agents section. |
| `active_agents_only` | boolean | `false` | Show only agents active in the current session in the Agents section (and the top/bottom band), instead of the whole configured team. Ignored while the Agents section is hidden. |
| `hide_tools` | boolean | `false` | Hide the Tools section. |
| `show_plans` | boolean | `false` | Show the [Plans sidebar section](../../features/tui/index.md#plans-sidebar) for shared plans. Full left/right sidebars list the five most recently updated plans; compact layouts show a count and browser shortcut. |
| `hide_todos` | boolean | `false` | Hide the Todos section. |

```yaml
settings:
  layout:
    sidebar_position: left
    section_spacing: compact
    hide_usage: true
    show_plans: true
```

Enable **Plans** under `/settings` → **Appearance** → **Sidebar sections**, or set `settings.layout.show_plans: true` as above. This is a global user preference, not an agent configuration field or a per-session plan. It displays the same shared plan store as `/plans` and `docker agent plans`, without classifying free-form statuses as active or completed. The section remains hidden in lean mode and with `--sidebar=false`.

## Complete Example

```yaml
# ~/.config/cagent/config.yaml
settings:
  theme: auto
  theme_dark: dracula
  theme_light: default-light
  lean: false
  expand_thinking: false
  compact_work_log: false
  visible_replies: "3"
  split_diff_view: true
  sticky_user_message: true
  render_images: true
  show_banner: true
  fade_scroll_edges: true
  top_margin: false
  hide_tool_results: false
  sound: true
  sound_threshold: 10
  snapshot: true
  cache_stable_prompts: true
  background_compaction: true
  background_compaction_threshold: 70
  warn_on_cache_miss: true
  busy_send_mode: queue
  interrupt_confirmation: double-tap
  restore_tabs: true
  tab_title_max_length: 24
  layout:
    sidebar_position: right
    section_spacing: normal
  permissions:
    deny:
      - "shell:cmd=sudo*"
    allow:
      - "read_*"
  hooks:
    session_start:
      - type: command
        command: "~/.config/cagent/hooks/session-start.sh"
  keybindings:
    - action: "commands"
      keys: ["f2", "ctrl+k"]
```

## Precedence Rules

User settings are a **low-priority** source: they establish defaults, and anything more specific wins.

- **CLI flags over user settings — except plain boolean flags going from `true` to `false`.** Where a `docker agent run` flag mirrors a setting, passing the flag for a specific run takes precedence over the setting for that run only, and the flag never modifies the saved user config file. This holds cleanly for `--lean` / `lean`, `--theme` / `theme`, and the safety flags `--safety` / `--yolo` (see below), which track whether the flag was explicitly passed on the command line. `--hide-tool-results` / `hide_tool_results` doesn't: it's a plain boolean with no "was this explicitly set" tracking, so passing `--hide-tool-results=false` cannot turn a saved `hide_tool_results: true` setting off for that run — the saved `true` wins and is reapplied on top of the flag. Passing the flag to turn it *on* works as expected regardless of the saved setting.
- **Safety has its own, fully-specified chain.** For a **new** session the first source in this order wins: explicit `--safety` flag > explicit `--yolo` flag > alias `safety`/`yolo` option > `settings.safety`/`settings.YOLO` > the agent YAML's `agents.<name>.safety` > the agent YAML's `runtime.safety` > the built-in default (read-only tools auto-approve, everything else asks). At each scope the `safety` field wins over the legacy `YOLO`/`yolo` boolean. Your settings therefore beat anything an agent author declared in YAML — an agent config loaded from a file, URL, or OCI registry can never override your `settings.safety`, alias option, or CLI flag. An explicit `--yolo=false` suppresses a saved `YOLO: true` / alias `yolo` for that run (other settings and YAML defaults still apply). **Resumed sessions keep their stored mode**: settings and alias defaults never touch them; only an explicit `--safety` or `--yolo` flag overrides a resume. See [Safety Modes](../permissions/index.md#safety-modes).
- **Aliases sit between CLI flags and user settings.** An [alias](../../features/cli/index.md#docker-agent-alias) (`docker agent alias add ...`) can bundle its own `yolo`, `safety`, `model`, `hide_tool_results`, and `sandbox` defaults; those apply when the corresponding flag was not explicitly passed, the same way user settings do, but are resolved after user settings so an alias's own choices take priority over your global defaults.
- **Permissions are merged, not overridden.** Global `settings.permissions` and an agent's own `permissions:` are combined into a single set of `deny` → `allow` → `ask` patterns before evaluation — a global deny always blocks, regardless of what the agent config allows. See [Merging Behavior](../permissions/index.md#merging-behavior).
- **Hooks are additive, not overridden.** For a given lifecycle event, hooks from the agent config, `settings.hooks`, `hooks.d/` drop-ins, and `--hook-*` CLI flags **all** run, in that order. Global hooks cannot be suppressed by an individual agent.
- **Everything else is a plain default.** Fields with no CLI or agent-config equivalent (`sound`, `sound_threshold`, `restore_tabs`, `tab_title_max_length`, `hide_single_tab`, `split_diff_view`, `render_images`, `show_banner`, `fade_scroll_edges`, `top_margin`, `cache_stable_prompts`, `warn_on_cache_miss`, `busy_send_mode`, `keybindings`, `layout`) only ever come from `settings:` (or the `/settings` dialog that writes it) — there is nothing to override them per run.
