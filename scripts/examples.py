import subprocess
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
tools = root/'skills/questdeck/scripts'
for name in ('lab','castle','strategy'):
    folder = root/'examples'/name
    args = ['--input',folder/'deck.json']
    subprocess.run([sys.executable,tools/'validate.py',*args],check=True)
    subprocess.run([sys.executable,tools/'build.py',*args,'--custom',folder/'views.js',
                    '--output',folder/'index.html'],check=True)
