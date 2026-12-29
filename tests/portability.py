"""Exercise managed and manual copies in separate, networkless Linux roots."""
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import zipfile


ROOT = Path(__file__).resolve().parents[1]
ART = ROOT/'artifacts'


def check_skill(skill):
    entries = list(skill.rglob('SKILL.md'))
    if entries != [skill/'SKILL.md']:
        raise ValueError('Expected a single root SKILL.md')
    text = entries[0].read_text(encoding='utf8')
    _, front, body = text.split('---', 2)
    meta = dict(line.split(': ', 1) for line in front.strip().splitlines())
    if meta['name'] != skill.name or not 1 <= len(meta['description']) <= 1024 or len(text.splitlines()) >= 500:
        raise ValueError('Invalid skill metadata or length')
    import re
    for target in re.findall(r'\]\(([^)]+)\)', body):
        ref = (skill/target).resolve()
        if not ref.is_relative_to(skill) or not ref.is_file() or not ref.stat().st_size:
            raise ValueError(f'Unresolved reference: {target}')
    source = ROOT/'skills/questdeck'
    expected = {p.relative_to(source):p.read_bytes() for p in source.rglob('*')
                if p.is_file() and '__pycache__' not in p.parts and p.suffix != '.pyc'}
    actual = {p.relative_to(skill):p.read_bytes() for p in skill.rglob('*')
              if p.is_file() and p != skill/'.questdeck.json'}
    if expected != actual:
        raise ValueError('Installed resources do not match the source package')


def prove(method):
    with tempfile.TemporaryDirectory(prefix='پروژه دیگر ') as tmp:
        project = Path(tmp).resolve()
        parent = project/'.agents/skills'
        if method == 'install':
            subprocess.run([sys.executable, ROOT/'scripts/install.py','install','--agent','codex'],
                           check=True, cwd=project, env=dict(os.environ, HOME=tmp))
        else:
            with zipfile.ZipFile(ROOT/'dist/questdeck.zip') as z:
                if z.testzip() or any(Path(n).parts[0] != 'questdeck' or '..' in Path(n).parts for n in z.namelist()):
                    raise ValueError('Unexpected archive layout')
                z.extractall(parent)
        skill = parent/'questdeck'
        check_skill(skill)
        work = project/'درس جدید'
        work.mkdir()
        shutil.copyfile(ROOT/'tests/fixtures/search.json', work/'درس.json')
        sandbox = ['bwrap','--unshare-net','--clearenv','--setenv','LANG','C.UTF-8',
                   '--ro-bind','/usr','/usr','--ro-bind','/lib','/lib','--ro-bind-try','/lib64','/lib64',
                   '--dev','/dev','--ro-bind',skill,'/skill','--bind',work,'/lesson',
                   '--chdir','/lesson','/usr/bin/python3','-B']
        subprocess.run([*sandbox,'-c', 'import pathlib,sys; sys.exit(pathlib.Path(sys.argv[1]).exists())',
                        ROOT], cwd=project, check=True)
        for script, args in [('validate',[]),('build',['--output','درس.html'])]:
            subprocess.run([*sandbox,f'/skill/scripts/{script}.py','--input','درس.json',*args],
                           cwd=project, check=True)
        return (work/'درس.html').read_bytes()


if __name__ == '__main__':
    installed = prove('install')
    if prove('zip') != installed:
        raise ValueError('Archive and installed HTML differ')
    ART.mkdir(exist_ok=True)
    (ART/'search.html').write_bytes(installed)
    print('Isolated builds identical:',len(installed),'bytes')
