# QuestDeck milestones

1. Research — initialized main in the empty workspace; read the three skills, checked licenses, agent documentation and reference implementation. Official skills-ref environment synced from lock. Decisions in docs/architecture.md. Next: package workflow.
2. Authoring — official `skills-ref validate skills/questdeck` passed. Five focused guides and 20 evaluation fixtures (not executed). Next: test the v1 graph and packaging.
3. Minimal player — 9 Python failures (missing build.py) → 9 passed; isolated Chromium file smoke rendered literal closing tags and reached Complete via Cold → Finish. Next: replayable state and responsive themes.
4. Player — all six state tests red then green, Python 9 green, Chromium navigated Cold → Again → Hot → Finish → Replay. Four themes and fa font embedding implemented; full visual and language checks in M6. Next: distribution and probes.
5. Distribution — six installer/ZIP tests failed before scripts, then all 15 Python + 6 JS passed. All three separate probes completed offline (docs/probes.md). Next: demos, interaction and visual review.
6. Demos — both model tests and presenter recovery red then green. 15 Python, 9 JS passed; 27 isolated journeys and 16 axe scans passed after visual revisions (docs/review.md). Local ICU for WebKit. Next: isolated portability, CI and release verification.
7. Review — reproduced reverse-order duplicate installs and missing system consequences, corrected both. 16 Python, 9 JS, 27 journeys and 16 scans green. Managed and ZIP builds of the fourth Persian lesson identical (167293 bytes) in isolated roots; offline Chromium recovered twice and replayed. Next: clean gate and handoff.

Final local gate — setup and `scripts/verify.py` passed with the ICU override, including official validation, byte comparisons and all three probes. Separate offline registry checks found the skill in Codex, OpenCode and Claude Code. See [verification](docs/verification.md). No hosted CI or model runs. Next: use `dist/questdeck.zip`; evaluate actual generation separately with authorization.
