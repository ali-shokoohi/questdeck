"""Validate a QuestDeck v1 source graph and inline its local media in memory."""
import argparse
import base64
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MEDIA = {'.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp',
         '.svg':'image/svg+xml', '.mp3':'audio/mpeg', '.wav':'audio/wav'}


def require(ok, message):
    if not ok:
        raise ValueError(message)


def fields(obj, required, optional=''):
    require(isinstance(obj, dict), 'expected object')
    unknown = obj.keys() - set((required+' '+optional).split())
    require(not unknown, f'unknown fields: {sorted(unknown)}')
    for key in required.split():
        require(key in obj, f'missing {key}')
    for key, value in obj.items():
        if key in ('presenter', 'end'):
            require(type(value) is bool, f'invalid {key}')
        elif key in ('version','points'):
            require(type(value) is int and 0 <= value <= 100, f'invalid {key}')
        elif key in ('scenes','choices'):
            require(isinstance(value, list) and value, f'empty or invalid {key}')
        else:
            require(isinstance(value, str) and value.strip(), f'invalid {key}')
            if key in ('id','entry','view','requires','to'):
                require(re.fullmatch('[A-Za-z][A-Za-z0-9_-]*', value), f'invalid {key}: {value}')


def asset(base, name, kind):
    path = Path(name)
    require(not path.is_absolute() and '..' not in path.parts and not re.search(r'[:\\\x00]', name),
            f'unsafe asset: {name}')
    path = (base/path).resolve()
    require(path.is_relative_to(base), f'unsafe asset: {name}')
    require(path.is_file(), f'missing asset: {name}')
    mime = MEDIA.get(path.suffix.lower(), '')
    require(mime.startswith(kind+'/'), f'invalid {kind}: {name}')
    return f'data:{mime};base64,' + base64.b64encode(path.read_bytes()).decode()


def load(path):
    d = json.loads(path.read_text(encoding='utf8'))
    fields(d, 'version id lang title theme entry scenes', 'presenter')
    require(d['version'] == 1, 'unsupported version')
    require(d['lang'] in ('en','fa'), 'invalid language')
    require(d['theme'] in ('paper','console','atlas','editorial'), 'invalid theme')
    scenes, ids, choices = {}, set(), set()

    def register(key):
        require(key not in ids, f'duplicate id: {key}')
        ids.add(key)

    for s in d['scenes']:
        fields(s, 'id title', 'body hint image alt audio view end choices')
        key = s['id']
        register(key)
        scenes[key] = s
        require(s.get('end', False) != ('choices' in s), f'{key}: expected choices or end')
        require(('image' in s) == ('alt' in s), 'image requires alt and vice versa')
        for kind in ('image','audio'):
            if kind in s:
                s[kind] = asset(path.resolve().parent, s[kind], kind)
        for c in s.get('choices', []):
            fields(c, 'id label to', 'requires why points')
            register(c['id'])
            choices.add(c['id'])
    require(d['entry'] in scenes, 'invalid entry')
    for s in scenes.values():
        for c in s.get('choices', []):
            require(c['to'] in scenes, f"missing target: {c['to']}")
            require('requires' not in c or c['requires'] in choices, f"unknown prerequisite: {c['id']}")

    # Runtime erases loops on return. Explore simple paths with only relevant
    # prerequisites, not a static flood fill that ignores locked edges.
    pending = [(d['entry'], frozenset(), frozenset())]
    visited, reachable = set(), set()
    guards = {c.get('requires') for s in scenes.values() for c in s.get('choices', [])}
    while pending:
        key, ancestors, flags = state = pending.pop()
        if state in visited:
            continue
        visited.add(state)
        require(len(visited) <= 100000, 'graph too complex; split deck')
        reachable.add(key)
        s = scenes[key]
        if s.get('end'):
            continue
        path_ids = ancestors | {key}
        exits = [c for c in s['choices'] if c['to'] not in path_ids and
                 ('requires' not in c or c['requires'] in flags)]
        require(exits, f'{key}: needs a forward exit')
        for c in exits:
            pending.append((c['to'], path_ids, flags | ({c['id']} & guards)))
    require(reachable == scenes.keys(), f'unreachable: {sorted(scenes.keys()-reachable)}')
    return d


def run(build=None):
    parser = argparse.ArgumentParser(description='Build offline QuestDeck HTML' if build else __doc__)
    parser.add_argument('--input', type=Path, required=True, help='UTF-8 deck JSON')
    if build:
        parser.add_argument('--output', type=Path, required=True)
        parser.add_argument('--custom', type=Path, help='reviewed local view JS')
    args = parser.parse_args()
    try:
        deck = load(args.input)
        if build:
            require(args.input.resolve() != args.output.resolve(), 'output would overwrite input')
            build(deck, args)
        else:
            print('Valid:', deck['id'])
    except (OSError, ValueError, RecursionError) as err:
        parser.error(str(err))


if __name__ == '__main__':
    run()
