"""Run from any directory after the contributor setup. Fail on any missing gate."""
from pathlib import Path
import subprocess
import sys


ROOT = Path(__file__).resolve().parents[1]
ART = ROOT/'artifacts'
PY = sys.executable
ART.mkdir(exist_ok=True)


def run(*command):
    print('+', *command, flush=True)
    subprocess.run(command, cwd=ROOT, check=True)


run(ART/'validator/bin/python', '-m', 'skills_ref.cli', 'validate', 'skills/questdeck')
run(PY, '-m', 'unittest', 'discover', '-s', 'tests')
run('node', '--test', *sorted(ROOT.glob('tests/*.test.mjs')))
run(PY, 'scripts/examples.py')
run(PY, 'scripts/release.py')
run(PY, 'tests/portability.py')
run('node', 'tests/media.mjs', PY)
run('node', 'tests/search.mjs')
run('node', 'scripts/probes.mjs')
run('node', 'tests/browser.mjs')
run('git', 'diff', '--exit-code', 'HEAD', '--', 'examples/')
run('git', 'diff', '--check', 'HEAD')
