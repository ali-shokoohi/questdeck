# Decisions before runtime · 2026-12-29

One portable instruction tree. Authoring workflows and revisions: [ledger](upstreams.md). Follow [Agent Skills](https://agentskills.io/specification): lower-case hyphen-safe directory/name (1–64), useful bilingual description (1–1024), short entrypoint and relative progressive disclosure. No vendor frontmatter required.

| Official docs checked | project | personal | invocation |
|---|---|---|---|
| [Codex](https://developers.openai.com/codex/skills/) | `.agents/skills` from cwd through repository root | `~/.agents/skills` | `$questdeck`, `/skills` selector or implicit |
| [OpenCode](https://opencode.ai/docs/skills/) | `.opencode/skills` searched upward | `~/.config/opencode/skills` | request skill tool by name; also reads `.agents/skills` and `.claude/skills` in projects and home by default |
| [Claude Code](https://code.claude.com/docs/en/skills) | `.claude/skills` | `~/.claude/skills` | `/questdeck` or automatic |

Prefer explicit invocation (description visibility varies). For OpenCode with either peer share the peer path; with both, keep identical Codex and Claude copies, no third copy, restrict compatibility scanning if duplicate discovery occurs. Native deduplication/order is client-dependent.

Python standard library validates a finite graph and packs deterministic inline data and trusted assets. Browser needs only HTML, logical CSS, DOM, JS, SVG. Recompute rewards from replayable choice history; view owns transient experiments and cancels work on exit. Imported material is data. Local storage is best effort ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage): file origin behavior undefined, may throw); portable JSON for recovery. [WCAG 2.2](https://www.w3.org/TR/WCAG22/) informs reflow, focus, motion, target sizing and alternatives to dragging. Prefer CSS feedback; use WAAPI for cancellable sequences. Dev only: Node, Playwright, axe and optional skills-ref.

Optional, never implicit: [Reveal](https://revealjs.com/) for substantial presenter navigation (disable conflicting shortcuts); [GSAP](https://gsap.com/) for synchronized tracks (review Standard License for each distribution); [Phaser](https://docs.phaser.io/phaser/getting-started/what-is-phaser) for genuine Canvas/WebGL game loops with equivalent DOM controls (phaser.io landing returned 403 twice; used official docs). Engines report outcomes to the same state owner; default decks need none. Research only: [Twine](https://twinery.org/) passage links motivate explicit edges and endings; [Quarto](https://quarto.org/docs/output-formats/html-basics.html) embed-resources motivates data URIs plus a stronger check for late requests under file URLs.
