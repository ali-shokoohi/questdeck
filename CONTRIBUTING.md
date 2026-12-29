# Reproducing the checks

The player has no install step. For the authoring tools use Python 3.10+; for the full development gate use Linux x86-64, Git 2.49+ (`clone --revision`), Python 3.14.10 with venv, Node 26.13.1 with npm, and `bwrap` with unprivileged namespaces. The sandbox uses `/usr/bin/python3` (3.10+). CI targets Ubuntu 22.04 with bubblewrap 0.6.1-1ubuntu0.3 and Playwright browser libraries. Setup needs network and downloads development dependencies. From a fresh checkout root:

```sh
git clone --revision=83021e2be457a9b6679148719c1f6074f0ad975e --depth 1 https://github.com/agentskills/agentskills.git artifacts/spec
bash scripts/setup.sh
```

The validator is run directly from that pinned development checkout; setup checks its revision and tracked diff. Reuse that checkout on subsequent runs. On a fresh Ubuntu runner provision the OS libraries with `node_modules/.bin/playwright install-deps chromium firefox webkit` (system package permissions required). The [workflow](.github/workflows/verify.yml) includes runner provisioning.

**Single verification command** after setup:

```sh
python3 scripts/verify.py
```

Checks metadata, unit and installer behavior, regenerates three examples and ZIP, tests two isolated copies, plays the fourth lesson, runs engine probes, exercises all browsers, then rejects generated example drift and whitespace errors against HEAD. Run from a clean tree: `scripts/examples.py` replaces the three `index.html` files. For intentional changes review and commit the regenerated files with their sources, then run the clean gate. Never skip a browser or isolation failure. See `artifacts/screens/` for checkpoints and failure traces, `artifacts/search.png` for the portability lesson and `artifacts/probes/` for the engines. CI retains diagnostics on failure.

**Arch host used for local review:** Playwright used its Ubuntu 24.04 fallback. If WebKit cannot find ICU 74, use a private directory for the matching libraries, not a system replacement. With `bsdtar` and `curl`:

```sh
curl -fL https://mirrors.edge.kernel.org/ubuntu/pool/main/i/icu/libicu74_74.2-1ubuntu3_amd64.deb -o artifacts/icu.deb
echo 'd29c97a21a3e3254731cfac186e4d4e611e5e67d2c9a0430f6acfbd9acaefa2e  artifacts/icu.deb' | sha256sum --check
# Only after the checksum passes:
bsdtar -xOf artifacts/icu.deb data.tar.zst | bsdtar -xf - -C artifacts './usr/lib/x86_64-linux-gnu/libicu*'
export QD_ICU="$PWD/artifacts/usr/lib/x86_64-linux-gnu"
python3 scripts/verify.py
```

## Changes

Write a failing behavioral case, implement, refactor and rerun. Inspect the observable consequence and recovery, including RTL and phone screenshots. Use `python3 -m unittest discover -s tests`, `node --test tests/*.test.mjs`, `node tests/browser.mjs` for focused work. Keep the author package independent of the checkout. Check licenses and upgrade steps in [upstreams](docs/upstreams.md). Use small Conventional Commits with explicit staged paths. Never include user inputs, generated caches or model credentials.

The fourth brief and editable answer are `tests/fixtures/search.md` and `search.json`. The proof tests resources and execution, not agent selection. For a separately authorized live evaluation, install into an unrelated project, start a clean agent session, confirm discovery, try [the fixture prompts](evals/prompts.md) without hints, and record client/version, observed skill load, rubric and isolated output tests separately. No model calls in CI.

Optional registry test: `python3 tests/discovery.py` on Arch Linux with merged `/usr`, system npm Codex, standalone OpenCode and Claude binaries on PATH, and unprivileged bubblewrap. It isolates each CLI in a new offline root with a temporary home. No prompts. These clients are not CI dependencies. See [results](docs/verification.md).
