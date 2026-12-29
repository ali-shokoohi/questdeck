"""Manage a copy of QuestDeck. --dest denotes the parent of questdeck/."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import tempfile

SOURCE = Path(__file__).resolve().parents[1]/'skills/questdeck'
MARK = '.questdeck.json'
AGENTS = {'codex':'.agents', 'claude':'.claude', 'opencode':'.opencode'}


def inventory(root, source=False):
    files = {}
    for p in sorted(root.rglob('*')):
        path = p.relative_to(root)
        if source and ('__pycache__' in path.parts or p.suffix == '.pyc'):
            continue
        if p.is_symlink() or not (p.is_file() or p.is_dir()):
            raise ValueError(f'conflict: unsupported entry {p}')
        if p.is_file() and path.as_posix() != MARK:
            files[path.as_posix()] = hashlib.sha256(p.read_bytes()).hexdigest()
    if not source:
        parents = {d for f in files for d in (root/f).parents}
        if any(d not in parents for d in root.rglob('*') if d.is_dir()):
            raise ValueError('conflict: unexpected directory')
    return files


def location(args, agent):
    if args.dest:
        return args.dest.absolute()/'questdeck'
    base = Path.home() if args.scope == 'user' else Path.cwd()
    folder = base/AGENTS[agent]
    if agent == 'opencode' and args.scope == 'user':
        folder = Path(os.getenv('XDG_CONFIG_HOME') or base/'.config')/'opencode'
    return folder/'skills/questdeck'


def manage(args):
    dest = location(args, args.agent)
    action = args.action
    if any(p.is_symlink() for p in [dest,*dest.parents]) or dest.resolve().is_relative_to(SOURCE):
        raise ValueError('conflict: unsafe destination')
    if args.agent in ('codex','claude') and action == 'install' and not dest.exists():
        native = location(args, 'opencode')
        if native.exists():
            raise ValueError(f'conflict: migrate native OpenCode copy first: {native}')
    if not args.dest and args.agent == 'opencode' and not dest.exists() and action == 'install':
        base = Path.home() if args.scope == 'user' else Path.cwd()
        roots = [base] if args.scope == 'user' else [base,*base.parents]
        for root in roots:
            for peer in ('.agents','.claude'):
                shared = root/peer/'skills/questdeck'
                if (shared/'SKILL.md').is_file():
                    if inventory(shared) != inventory(SOURCE,True):
                        raise ValueError(f'conflict: check shared copy {shared}')
                    print('Shared; manage with original agent:', shared)
                    return
    wanted = inventory(SOURCE, True)
    if dest.exists():
        mark = dest/MARK
        if not mark.is_file() or mark.is_symlink():
            raise ValueError('conflict: unmanaged destination')
        current = inventory(dest)
        if json.loads(mark.read_text()) != {'owner':'questdeck-v1','files':current}:
            raise ValueError('conflict: local changes')
        if action != 'uninstall':
            if current == wanted:
                print('Already current:',dest); return
            if action != 'update':
                raise ValueError('conflict: use update')
    elif action == 'uninstall':
        print('Already absent:',dest); return
    elif action == 'update':
        raise ValueError('No managed installation; use install')
    print('Would' if args.dry_run else 'Will',action,dest)
    if args.dry_run:
        return
    dest.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=dest.parent) as temp:
        stage, old = Path(temp)/'new', Path(temp)/'old'
        if action != 'uninstall':
            for name in wanted:
                (stage/name).parent.mkdir(parents=True,exist_ok=True)
                shutil.copyfile(SOURCE/name, stage/name)
            (stage/MARK).write_text(json.dumps({'owner':'questdeck-v1','files':wanted},sort_keys=True))
            if inventory(stage) != wanted:
                raise ValueError('conflict: package changed')
        if dest.exists():
            if action == 'install' or inventory(dest) != current:
                raise ValueError('conflict: concurrent change')
            dest.rename(old)
        try:
            if action != 'uninstall':
                stage.rename(dest)
        except OSError:
            if old.exists():
                old.rename(dest)
            raise


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action',choices=['install','update','uninstall'])
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument('--agent',choices=AGENTS)
    group.add_argument('--dest',type=Path)
    parser.add_argument('--scope',choices=['project','user'],default='project')
    parser.add_argument('--dry-run',action='store_true')
    try:
        manage(parser.parse_args())
    except (OSError, ValueError) as err:
        parser.error(str(err))
