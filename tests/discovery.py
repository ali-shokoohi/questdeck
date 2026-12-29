"""Optional local CLI registry checks. No prompts, credentials or host agent directories."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import time


def start(*args):
    return subprocess.Popen(args, stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)


def request(process, message, match):
    print(json.dumps(message), file=process.stdin, flush=True)
    for line in process.stdout:
        reply = json.loads(line)
        if match(reply):
            return reply
    raise RuntimeError('No registry response')


def check(agent):
    print(subprocess.check_output([agent, '--version'], text=True).strip(), flush=True)
    paths = ['opencode','agents','claude'] if agent == 'opencode' else [dict(codex='agents',claude='claude')[agent]]
    for name in paths:
        project = Path.home()/name
        shutil.copytree('/package', project/f'.{name}/skills/questdeck')
        subprocess.run(['git','init','-q',project], check=True)
    os.chdir(project)
    if agent == 'opencode':
        for name in paths:
            directory = str(Path.home()/name)
            endpoint = '/api/skill?location%5Bdirectory%5D='+directory
            # A cold service can return before project registries are populated.
            deadline = time.monotonic()+6
            while True:
                result = json.loads(subprocess.check_output([agent,'api','get',endpoint]))
                if result['location']['directory'] != directory:
                    raise RuntimeError('Unexpected location')
                matches = [s for s in result['data'] if s['id']=='questdeck']
                if matches or time.monotonic() >= deadline:
                    break
                time.sleep(.2)
            verify(name, matches)
    elif agent == 'codex':
        p = start(agent,'app-server','-c',f'projects."{project}".trust_level="trusted"')
        try:
            request(p, dict(id=1,method='initialize',params=dict(clientInfo=dict(name='test',version='1'))),
                    lambda r:r.get('id')==1)
            print('{"method":"initialized"}', file=p.stdin)
            reply = request(p, dict(id=2,method='skills/list',params=dict(cwds=[str(project)],forceReload=True)),
                            lambda r:r.get('id')==2)
            verify(name, [s for group in reply['result']['data'] for s in group['skills']
                          if s['name']=='questdeck' and s['enabled'] and
                          s['path']==str(project/'.agents/skills/questdeck/SKILL.md')])
        finally:
            p.terminate()
    else:
        p = start(agent,'-p','--input-format','stream-json','--output-format','stream-json',
                  '--verbose','--no-session-persistence')
        try:
            reply = request(p,dict(type='control_request',request_id='discover',request=dict(subtype='initialize')),
                            lambda r:r.get('type')=='control_response')
            verify(name, [c for c in reply['response']['response']['commands'] if c['name']=='questdeck'])
        finally:
            p.terminate()


def verify(name, matches):
    if len(matches)!=1 or not matches[0]['description'].startswith('Create or transform content'):
        raise RuntimeError(f'Expected one QuestDeck entry under .{name}')
    print(f'.{name}: questdeck discovered')


def isolate(agent):
    script = Path(__file__).resolve()
    binary = shutil.which(agent)
    if not binary:
        raise FileNotFoundError(agent)
    subprocess.run(['bwrap','--unshare-all','--die-with-parent','--clearenv',
                    '--ro-bind','/usr','/usr','--symlink','usr/lib','/lib','--symlink','usr/lib','/lib64',
                    '--symlink','usr/bin','/bin','--dev','/dev','--proc','/proc','--tmpfs','/tmp',
                    '--ro-bind',binary,'/tools/'+agent,'--ro-bind',script,'/check.py',
                    '--ro-bind',script.parents[1]/'skills/questdeck','/package',
                    '--dir','/home/test','--chdir','/home/test','--setenv','HOME','/home/test',
                    '--setenv','PATH','/usr/bin:/tools','--setenv','SHELL','/bin/bash',
                    '--setenv','CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC','1',
                    '--setenv','LANG','C.UTF-8','/usr/bin/python3','/check.py',agent],
                   check=True, timeout=35)


if __name__ == '__main__':
    if Path(__file__).resolve() == Path('/check.py'):
        check(sys.argv[1])
    else:
        for client in ('codex','opencode','claude'):
            isolate(client)
