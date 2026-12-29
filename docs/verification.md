# Local acceptance record · 2026-12-29

Arch Linux, Python 3.14.10, Node 26.13.1. [Setup and clean gate](../CONTRIBUTING.md) completed locally, including the documented WebKit ICU override. Full local log `artifacts/verification.log`; regenerate rather than publishing machine paths. Hosted CI has not run.

| Gate | Observed result |
|---|---|
| Official skills-ref + local checks | Valid metadata; one SKILL.md, relative references and installed byte inventories checked |
| Python / Node | 16 / 9 passed; builder and installer, state and simulation models |
| Packaging | 18 files under `questdeck/`, ZIP 135201 bytes, SHA-256 `e0245b2cff7d672657c8f36d0c147e54592543c0b5ef8355b2a82f80dafa1d35` |
| Clean regeneration | Lab 18240, castle 175775, strategy 17926 bytes. All three identical to tracked HTML |
| Portability | [New brief](../tests/fixtures/search.md) → authored JSON → isolated validation and build from managed and extracted copies. Source path absent, network namespace isolated, HTML identical (167293 bytes). Chromium 360×800: two wrong paths, recovery, completion and replay |
| Default player | Chromium decoded the SVG and paused 0.25 s WAV after source removal, rendered closing script tags as text, restored on reload and recovered from corrupted local storage. File persistence is browser-specific |
| Offline browser matrix | Chromium 161.0.8219.4 at 1920×1080, 1366×768, 1280×720, 1024×768, 768×1024, 390×844 and 360×800. Firefox 162.0.1 and WebKit 27.2 at 1366×768. 27 demo journeys and 16 axe scans passed. [Manual review](review.md) |
| Optional engines | Three [standalone experiments](probes.md) completed under offline Chromium |

`python3 tests/discovery.py` passed separately. Each client saw only a temporary project copy in its own networkless sandbox. Codex 0.136.0 [skills/list](https://developers.openai.com/codex/app-server/) reported the expected enabled path. OpenCode 2.4.2 [GET /api/skill](https://opencode.ai/docs/openapi.json) returned an empty cold registry, then one matching ID and description for each project root (.opencode, .agents, .claude separately). Claude Code 2.1.210 stream-json initialize listed questdeck in commands. No user-scope discovery, model request, automatic activation or generated-by-agent evaluation was performed. [Twenty cases](../evals/prompts.md) remain fixtures.
