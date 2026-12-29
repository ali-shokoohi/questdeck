# Source ledger · accessed 2026-12-29

Read shallow official checkouts outside the product. No native invocation of these three skills: apply their workflows manually. Paths below relative to the pinned trees; local assets and references relative to `skills/questdeck`. See also [architecture](architecture.md).

| Source / revision and file | Applied technique → local resource | Check / example | Changes and obligations |
|---|---|---|---|
| [S: zarazhangrui/frontend-slides](https://github.com/zarazhangrui/frontend-slides/tree/9906a34d640d2111f724544cbc50f7f130569ae1) `SKILL.md`, `scripts/extract-pptx.py` | inventory text, images and notes before outline; distinguish new, convert and enhance → references/story.md | three briefs | rewritten; local extractors only; preserve MIT 2025 Zara Zhang |
| S `STYLE_PRESETS.md`, `bold-template-pack/selection-index.json`, `templates/cartesian/preview.md` within pack | Electric Studio split vs fine Cartesian rules vs custom opener → references/design.md | strategy exploration | no template copied, no remote type; same MIT |
| S `html-template.md`, `viewport-base.css`, `animation-patterns.md` | single main, semantic scene, inline styles and reduced motion → assets/templates, assets/themes | seven viewport checks | original implementation, reflow instead of locked 1920 stage, no edit mode, deploy or sidecars; same attribution |
| [A: anthropics/skills](https://github.com/anthropics/skills/tree/719bc4d770751e89b8937629f83a2f87bcdef070/skills) `skills/frontend-design/SKILL.md` | palette + roles + wireframe then subject-specific focal interaction and critique → references/design.md | demo visual review | rewritten offline, Apache-2.0 per sibling LICENSE.txt |
| A `skills/webapp-testing/SKILL.md`, `examples/{static_html_automation,element_discovery,console_logging}.py`, `scripts/with_server.py` | inspect settled page, locate, act, capture errors → references/qa.md, tests/browser.mjs | isolated file runs | JS Playwright, skip server helper; Apache-2.0 per sibling LICENSE.txt |
| [rastikerdar/vazirmatn](https://github.com/rastikerdar/vazirmatn/tree/6e553e33489a8f9dfaccc76860a2e3f3c1e66de7) `fonts/webfonts/Vazirmatn[wght].woff2`, `OFL.txt` | variable font → assets/themes | Persian font load | unmodified font; include copyright and OFL in output |
| [agentskills/agentskills](https://github.com/agentskills/agentskills/tree/83021e2be457a9b6679148719c1f6074f0ad975e/skills-ref) `skills-ref` | official metadata check | `skills-ref validate skills/questdeck` | dev only; no code distributed |

License evidence: S root LICENSE, A both skill LICENSE.txt (same terms; webapp-testing includes appendix), font OFL.txt. Ship terms with package; adapted prose marked in notices. Demos use original runtime/art, no upstream slide code, icon library or hosted fonts.

Upgrade manually: isolate a candidate checkout, record full SHA, diff these files, dependencies, notices and assets against pins. Review scripts before use. Reject network defaults, incompatible terms and new skill discovery roots. Port only reviewed changes, update ledger, notices and embedded terms, run clean verification and visual/RTL comparison, review ZIP and commit together. No runtime or install updater contacts upstream.
