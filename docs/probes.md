# Optional engines · 2026-12-29

`npm ci --ignore-scripts` then `node scripts/probes.mjs` (or append one of `reveal`, `gsap`, `phaser`). Uses pinned npm artifacts with lockfile integrity. Missing bundles fail explicitly. Standalone experiments in `artifacts/probes/`, not general engine adapters. Offline Chromium Run → Complete, no external requests or console errors. Delta in bytes is the inline vendor block including wrapper, CSS and notices vs identical probe markup and logic without it.

| npm / terms | HTML / delta | Recipe and observed engine event |
|---|---:|---|
| reveal.js 5.2.1 (dist header 5.2.0), MIT LICENSE | 168168 / 167422 | inline dist/reveal.css and reveal.js, wrap sections inside .reveal .slides, disable hash and keyboard, next() raised slidechanged index 1 |
| gsap 3.13.0, [Standard](https://gsap.com/standard-license/) | 73104 / 72453 | inline dist/gsap.min.js retaining proprietary header, start two tracks at zero, timeline completed at x=90; no competing visual builder use |
| phaser 3.90.0, MIT LICENSE.md | 1198064 / 1197281 | inline dist/phaser.min.js, create Canvas game without audio, launch ball by native button, tween reached goal x=200 |

To adapt a probe, retain terms as in script, review license for intended use and vendor source before embedding locally. Register one trusted view, bind native controls to the engine and call choose once on verified outcome. On abort destroy Reveal/game or kill timeline. Recheck CSP, keyboard alternative and offline isolation. Default builder does not resolve packages. No paid services.
