#!/usr/bin/env bash
# Development only. Run after checking out the reviewed validator revision.
set -eu
cd "$(dirname "$0")/.."
test "$(git -C artifacts/spec rev-parse HEAD)" = 83021e2be457a9b6679148719c1f6074f0ad975e
git -C artifacts/spec diff --exit-code HEAD -- skills-ref
python3 -m venv artifacts/validator
artifacts/validator/bin/python -m pip install --no-deps --only-binary=:all: --disable-pip-version-check \
  click==8.3.1 strictyaml==1.7.3 python-dateutil==2.9.0.post0 six==1.17.0
site=$(artifacts/validator/bin/python -c 'import site; print(site.getsitepackages()[0])')
printf '%s\n' "$PWD/artifacts/spec/skills-ref/src" > "$site/skills-ref.pth"
npm ci --ignore-scripts --no-audit --no-fund
node_modules/.bin/playwright install chromium firefox webkit
