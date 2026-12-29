# QuestDeck

Create interactive lessons, simulations, and presentations in English or Persian with **one skill** for OpenCode, Codex, or Claude Code. Share **one HTML file** that works offline.

[Install QuestDeck](#install-questdeck) · [Create your first deck](#create-your-first-deck) · [Update or uninstall](#update-or-uninstall) · [Persian quick start](docs/quick-start-fa.md)

**Just want to play?** Open an example below, click **Download raw file** on GitHub, then double-click the downloaded HTML file. You only need a modern browser with JavaScript enabled.

| [The Concurrency Lab](examples/lab/index.html) | [Product Strategy Simulator](examples/strategy/index.html) |
|---|---|
| ![A race ending with duplicate rows](docs/screenshots/lab-1366-duplicate.png) | ![Two competing budget allocations](docs/screenshots/strategy-1366-comparison.png) |
| Check A and B before either insert. Retry with `UNIQUE`. | Move five units between priorities. Compare the two customer outcomes. |

**[The AI Castle (Persian)](examples/castle/index.html)** — Set access boundaries for an AI assistant and see the consequences across six missions. [Preview the mission map](docs/screenshots/castle-1366-opening.png).

Each demo includes `brief.md`, `deck.json`, and `views.js` beside the finished HTML. See the [visual review](docs/review.md).

## Install QuestDeck

You need **Git**, **Python 3.10 or newer**, and one supported coding agent. The installer and builder use only Python's standard library. No Node.js or `pip install` required. Prefer a manual copy? See [Install without Git](#install-without-git).

### 1. Get the installer

In a macOS, Linux, or WSL terminal, run:

```sh
python3 --version
git clone https://github.com/ali-shokoohi/questdeck.git "$HOME/questdeck"
QD_REPO="$HOME/questdeck"
```

Already cloned QuestDeck? Instead, run `QD_REPO="$PWD"` from the repository root. Keep this terminal open for the next steps. The installed skill runs independently of the checkout, but you can keep it for updates.

### 2. Choose your agent and scope

| Agent | Agent ID | User scope (all your projects) | Project scope (one project) |
|---|---|---|---|
| OpenCode | `opencode` | `~/.config/opencode/skills/questdeck/` | `.opencode/skills/questdeck/` |
| Codex | `codex` | `~/.agents/skills/questdeck/` | `.agents/skills/questdeck/` |
| Claude Code | `claude` | `~/.claude/skills/questdeck/` | `.claude/skills/questdeck/` |

OpenCode uses `$XDG_CONFIG_HOME/opencode/skills/` if that variable is set. **Using multiple agents?** Read [Sharing one installation](#sharing-one-installation) first.

Choose **one** block below. Replace `opencode` with `codex` or `claude` as needed.

**All your projects** (recommended for personal use):

```sh
AGENT=opencode
SCOPE=user
```

**One project only:** replace the example path with your target project. The installer uses the current directory as the project root.

```sh
cd "/absolute/path/to/your-project"
AGENT=opencode
SCOPE=project
```

### 3. Preview, install, and verify

First, check that the preview prints the destination you expect:

```sh
python3 "$QD_REPO/scripts/install.py" install --agent "$AGENT" --scope "$SCOPE" --dry-run
```

Install the skill, then repeat the preview to verify the installed files:

```sh
python3 "$QD_REPO/scripts/install.py" install --agent "$AGENT" --scope "$SCOPE"
python3 "$QD_REPO/scripts/install.py" install --agent "$AGENT" --scope "$SCOPE" --dry-run
```

Expect `Already current:` followed by the installed directory. `Shared; manage with original agent:` means OpenCode found a matching installation. For `conflict` errors, see [Troubleshooting](#troubleshooting).

## Create your first deck

Open your target project in your agent. Send the corresponding prompt in **agent chat**, not the terminal:

| Agent | Prompt |
|---|---|
| OpenCode | `Use the questdeck skill to make an offline lesson on binary search. Let me choose which half to keep, explain the result, and let me retry. Save it as lesson.html.` |
| Codex | `$questdeck Create a lesson on tides. Ask me to predict the next high tide, explain my answer, and offer a retry. Save one offline file named lesson.html.` |
| Claude Code | `/questdeck Create a branching lesson on planning a product launch. Include two possible outcomes and a debrief. Save one offline file named lesson.html.` |

Copy **only `lesson.html`** into an empty folder, disconnect from the network, and open it in a browser. Try a different decision, check the feedback, and complete the lesson. That single file is all you need to share.

## Sharing one installation

- **OpenCode with Codex or Claude Code:** install for Codex or Claude Code first. OpenCode normally discovers that copy. Use the original agent ID for updates and removal.
- **All three:** install for Codex and Claude Code in the same scope. Keep those copies in sync. OpenCode can see both, so skip a third copy.
- **Switching from a native OpenCode install?** Uninstall it before moving to a shared location. Avoid overlapping user, project, and parent-directory copies.

## Update or uninstall

Use the original `QD_REPO`, `AGENT`, and `SCOPE` values. In a new terminal, set them again using steps 1 and 2, skipping the clone. For project scope, return to the same target project first.

**Update** the source checkout, then the installed copy:

```sh
git -C "$QD_REPO" pull --ff-only
python3 "$QD_REPO/scripts/install.py" update --agent "$AGENT" --scope "$SCOPE" --dry-run
python3 "$QD_REPO/scripts/install.py" update --agent "$AGENT" --scope "$SCOPE"
```

**Uninstall** the managed copy:

```sh
python3 "$QD_REPO/scripts/install.py" uninstall --agent "$AGENT" --scope "$SCOPE" --dry-run
python3 "$QD_REPO/scripts/install.py" uninstall --agent "$AGENT" --scope "$SCOPE"
```

The installer checks `.questdeck.json` and stops if installed files have changed. Removing the skill leaves your generated HTML files and source checkout in place.

## Install without Git

1. [Download the repository ZIP](https://github.com/ali-shokoohi/questdeck/archive/refs/heads/main.zip) and extract it.
2. Copy the **entire `skills/questdeck/` folder** from the extracted repository to the location in step 2. Create missing parent directories first. For example, the default OpenCode user installation should contain `~/.config/opencode/skills/questdeck/SKILL.md`.
3. Check that `assets/`, `references/`, `scripts/`, and `licenses/` sit beside `SKILL.md`. Avoid a nested `questdeck/questdeck/` directory. Then [create your first deck](#create-your-first-deck).

If you have the **skill-only ZIP** instead, extract it directly into the agent's `skills/` directory. To create that archive from the repository root, run `python3 scripts/release.py`. The result is `dist/questdeck.zip`.

Manual copies have no installer manifest. Back up your edits before replacing or removing just the copied `questdeck/` directory. Python 3.10+ is still required to run the builder.

### Custom locations and other agents

Run `python3 "$QD_REPO/scripts/install.py" install --dest "$HOME/my skill library"` to create `questdeck/` inside a custom directory. Use the same `--dest` for `update` and `uninstall`. If your agent does not scan that location, open the installed [SKILL.md](skills/questdeck/SKILL.md) as Markdown and ask the agent to follow it using the resources beside it. Its final section covers authoring without shell access.

## Compatibility and discovery

| Agent | [Docs checked](docs/architecture.md) | Installer: both scopes | Native discovery observed | Live agent generation |
|---|---|---|---|---|
| Codex | Yes | Passed | 0.136.0 project | Untested |
| OpenCode | Yes | Passed | 2.4.2 project, including `.agents` and `.claude` separately | Untested |
| Claude Code | Yes | Passed | 2.1.210 project | Untested |

[Registry checks and local results](docs/verification.md) cover isolated project discovery. OpenCode also listed the user installation in a separate local check. Auto-selection and model output quality require a separate evaluation.

## Author and rebuild

From the QuestDeck checkout root, build a sample lesson without calling a model:

```sh
QD="$PWD/skills/questdeck"
python3 "$QD/scripts/validate.py" --input tests/fixtures/search.json
python3 "$QD/scripts/build.py" --input tests/fixtures/search.json --output lesson.html
```

For your own deck, set `QD` to the installed skill's absolute directory and replace the sample JSON path with your own input. To rebuild all three demos, run `python3 scripts/examples.py` from the checkout root. For just one, set `D` to `examples/lab`, `examples/castle`, or `examples/strategy`:

```sh
D=examples/lab
python3 "$QD/scripts/build.py" --input "$D/deck.json" --custom "$D/views.js" --output "$D/index.html"
```

The [v1 contract](skills/questdeck/references/contract.md) separates a finite decision graph, replayable state, and optional trusted DOM views. The packager embeds data, CSS, runtime, media, and notices. [Engine probes](docs/probes.md) are separate experiments. See [architecture](docs/architecture.md), [source ledger](docs/upstreams.md), [activation fixtures](evals/prompts.md), and [local verification](CONTRIBUTING.md).

## Troubleshooting

- **Skill not listed:** check the destination from step 2, confirm `SKILL.md` is directly inside `questdeck/`, and open the correct project. In OpenCode, use `/reload`. In Codex, check `/skills`. In Claude Code, try `/questdeck` in a fresh session.
- **Conflict:** back up edits and move an unmanaged or changed directory outside the agent's search paths before reinstalling. Use a real directory without symlink ancestors.
- **Missing media:** use a relative path under the JSON file's directory. A custom scene needs reviewed JavaScript registering the matching name in `views`. Check the browser console for details.
- **No saved progress:** `file:` storage varies. Copy the Progress text before closing. Only accepted decisions travel; in-scene experiments restart. Back discards later decisions. Reset clears the path. Presenter previews never earn points; Resume restores your path.
- **HTML shows source or does nothing:** download the raw file and open it locally in a browser that allows inline JavaScript. The file includes editable data and logic, so scores are for learning, not secure assessment.

Original code: [MIT](LICENSE). See [third-party notices](skills/questdeck/THIRD_PARTY_NOTICES.md), [security](SECURITY.md), and [changes](CHANGELOG.md).
