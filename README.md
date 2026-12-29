# QuestDeck

Turn knowledge into a playable HTML file. The author uses **one skill**. The audience opens **one file** in a modern browser, even offline. JavaScript must be enabled. No account, viewer install or server.

| [The Concurrency Lab](examples/lab/index.html) | [قلعه‌ی هوش مصنوعی](examples/castle/index.html) | [Product Strategy Simulator](examples/strategy/index.html) |
|---|---|---|
| ![A race ending with duplicate rows](docs/screenshots/lab-1366-duplicate.png) | ![نمای قلعه و شش مأموریت](docs/screenshots/castle-1366-opening.png) | ![Two competing budget allocations](docs/screenshots/strategy-1366-comparison.png) |
| Check A and B before either insert. Retry with UNIQUE. | مرزهای دسترسی دستیار را تعیین کنید و پیامد هر تصمیم را ببینید. | Move five units between priorities. Compare the two customer outcomes. |

Download the raw HTML or open a local copy; repository previewers may show source or block scripts. Each example includes `brief.md`, `deck.json` and `views.js` alongside the final file. See [visual review](docs/review.md).

## Quick start

**ZIP:** extract `dist/questdeck.zip` into **one** empty skills location from the table below. The resulting path ends in `skills/questdeck/SKILL.md`. Or copy `skills/questdeck/` intact. A source checkout can regenerate the archive with `python3 scripts/release.py`. Manual installs are unmanaged: back up changes, replace or remove just the copied folder yourself.

**Managed copy:** with Python 3.10+, set `QD_REPO` to the absolute path of this checkout, then work from the target project root. Choose the row for your agent. Open that project and send the prompt in its chat.

| Agent | Install from target (shell) | Invoke (agent chat) |
|---|---|---|
| Codex | `python3 "$QD_REPO/scripts/install.py" install --agent codex` | `$questdeck Make a standalone offline HTML lesson on tides with a prediction and retry.` |
| OpenCode | `python3 "$QD_REPO/scripts/install.py" install --agent opencode` | `Use the questdeck skill to make an offline Persian lesson on binary search.` |
| Claude Code | `python3 "$QD_REPO/scripts/install.py" install --agent claude` | `/questdeck Turn my notes into a branching English presentation. One offline HTML.` |

```sh
# Example: manage the Codex copy. Replace codex with claude or opencode as needed.
python3 "$QD_REPO/scripts/install.py" install --agent codex --dry-run
python3 "$QD_REPO/scripts/install.py" update --agent codex
python3 "$QD_REPO/scripts/install.py" uninstall --agent codex
```

Append `--scope user` consistently for a personal install, or replace `--agent codex` with `--dest "$HOME/my skill library"` for a custom parent. All actions accept `--dry-run`. Once copied, the authoring workflow needs only the installed folder. Without discovery, attach or open that folder and ask the agent to follow its [SKILL.md](skills/questdeck/SKILL.md) as Markdown, resolving links there. For manual composition without shell access see the final paragraph of that file.

### شروع سریع

فایل ZIP را در مسیر مهارت‌های عامل خود باز کنید. برای نمونه، در Codex باید فایل `.agents/skills/questdeck/SKILL.md` را داخل پروژه ببینید. در گفت‌وگویی تازه بنویسید:

> با مهارت questdeck یک ارائه‌ی تعاملی فارسی برای آموزش جست‌وجوی دودویی بساز. دانش‌آموز نیمه‌ی درست را انتخاب کند، دلیل اشتباهش را ببیند و دوباره تلاش کند. خروجی فقط یک فایل HTML آفلاین باشد.

فایل نهایی را به‌تنهایی به دستگاه دیگری ببرید و در مرورگر باز کنید. برای ادامه‌ی درس روی دستگاه دیگر، متن بخش «ذخیره و بازیابی» را کپی کنید و در همان نسخه از درس بازیابی کنید.

### Compatibility and discovery

| Agent | Project / personal parent | [Docs checked](docs/architecture.md) | Installer: both scopes | Native discovery observed | Live agent generation |
|---|---|---|---|---|---|
| Codex | `.agents/skills` / `~/.agents/skills` | Yes | Passed | 0.136.0 project | Untested |
| OpenCode | `.opencode/skills` / `~/.config/opencode/skills` | Yes | Passed | 2.4.2 project, also `.agents` and `.claude` separately | Untested |
| Claude Code | `.claude/skills` / `~/.claude/skills` | Yes | Passed | 2.1.210 project | Untested |

[Registry checks and local results](docs/verification.md) cover project discovery only. Auto-selection and model output quality require a separate evaluation.

OpenCode personal config honors `XDG_CONFIG_HOME`. With OpenCode and one peer install the peer first: OpenCode normally discovers its path. The installer reuses a matching peer and reports its owner. Manage it through that owner. Migrate a native OpenCode install by uninstalling it first. For all three use Codex and Claude locations, no third copy. Keep them in sync; OpenCode may see both. Avoid mixing parent, project and user copies; check compatibility scanning and permissions if missing or duplicated. Explicit invocation helps when auto-selection is unavailable.

## Author and rebuild

From the checkout root (after installation substitute the installed absolute directory for `QD` and use your own input):

```sh
QD="$PWD/skills/questdeck"
python3 "$QD/scripts/validate.py" --input tests/fixtures/search.json
python3 "$QD/scripts/build.py" --input tests/fixtures/search.json --output lesson.html
python3 scripts/examples.py
```

The last command rebuilds all three examples. For just one, set `D=examples/lab`, `D=examples/castle` or `D=examples/strategy`:

```sh
python3 "$QD/scripts/build.py" --input "$D/deck.json" --custom "$D/views.js" --output "$D/index.html"
```

The [v1 contract](skills/questdeck/references/contract.md) separates a finite decision graph, a replayable state owner and optional trusted DOM views. The packager embeds data, CSS, runtime, media and notices. [Engine probes](docs/probes.md) are separate experiments. See [architecture](docs/architecture.md), [source ledger](docs/upstreams.md), [activation fixtures](evals/prompts.md) and [local verification](CONTRIBUTING.md).

## Troubleshooting

- Conflict: check `.questdeck.json` against the local tree. Back up edits and move an unmanaged or changed directory outside discovery before reinstalling. Use a real directory without symlink ancestors.
- Missing media: use a relative path under the JSON's directory. A custom scene needs reviewed JS registering the matching name in `views`. Use the browser console for view errors.
- No saved progress: `file:` storage varies. Copy the Progress text before closing. Only accepted decisions travel; in-scene experiments restart. Back discards later decisions. Reset clears the path. Presenter previews never earn points; Resume restores your path.
- Use a current browser allowing inline JS. Server-only APIs and remote fonts are unnecessary. The file includes editable data and logic: scores are for learning, not secure assessment.

Original code: [MIT](LICENSE). See [third-party notices](skills/questdeck/THIRD_PARTY_NOTICES.md), [security](SECURITY.md) and [changes](CHANGELOG.md).
