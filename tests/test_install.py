import json, os, subprocess, sys, tempfile, unittest, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
INSTALL = ROOT/'scripts/install.py'


class Install(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory(prefix='خانه space ')
        self.addCleanup(tmp.cleanup)
        self.home = Path(tmp.name)
        self.project = self.home/'پروژه A'
        self.project.mkdir()

    def cmd(self, *args, fail=False):
        p = subprocess.run([sys.executable, INSTALL, *args], cwd=self.project,
                           env=dict(os.environ, HOME=str(self.home), XDG_CONFIG_HOME=str(self.home/'.config')),
                           text=True, capture_output=True)
        self.assertEqual(p.returncode, 2 if fail else 0, p.stderr)
        if fail:
            self.assertIn('conflict', p.stderr)

    def test_scopes_and_lifecycle(self):
        for agent, folder in [('codex','.agents'),('claude','.claude'),('opencode','.opencode')]:
            for scope in ('user','project'):
                base = self.home if scope == 'user' else self.project
                sub = '.config/opencode' if agent == 'opencode' and scope == 'user' else folder
                dest = base/sub/'skills/questdeck'
                args = ['--agent',agent,'--scope',scope]
                self.cmd('install',*args,'--dry-run'); self.assertFalse(dest.exists())
                self.cmd('install',*args); self.assertTrue((dest/'SKILL.md').is_file())
                stamp = dest.stat().st_mtime_ns
                self.cmd('install',*args); self.assertEqual(dest.stat().st_mtime_ns,stamp)
                self.cmd('update',*args)
                self.cmd('uninstall',*args); self.assertFalse(dest.exists())
                self.cmd('uninstall',*args)

    def test_modified_and_unmanaged(self):
        dest = self.project/'custom/questdeck'
        args = ['--dest',dest.parent]
        self.cmd('install', *args)
        other = dest/'mine'; other.write_text('keep')
        for action in ('update','uninstall'):
            self.cmd(action,*args,fail=True); self.assertEqual(other.read_text(),'keep')
        other.unlink()
        skill = dest/'SKILL.md'; skill.write_text('edited')
        for action in ('install','update','uninstall'):
            self.cmd(action,*args,fail=True); self.assertEqual(skill.read_text(),'edited')

    def test_shared(self):
        self.cmd('install','--agent','codex'); self.cmd('install','--agent','opencode')
        self.assertEqual(len(list(self.project.rglob('SKILL.md'))),1)
        self.cmd('uninstall','--agent','opencode')
        self.assertTrue((self.project/'.agents/skills/questdeck/SKILL.md').exists())

    def test_hostile_destination(self):
        dest = self.project/'questdeck'; dest.symlink_to(self.home)
        self.cmd('install','--dest',self.project,fail=True)
        self.assertFalse((self.home/'SKILL.md').exists())

    def test_reverse_shared_order_requires_migration(self):
        self.cmd('install','--agent','opencode')
        for peer in ('codex','claude'):
            self.cmd('install','--agent',peer,fail=True)
        self.assertEqual(len(list(self.project.rglob('SKILL.md'))),1)

    def test_update_from_old_manifest(self):
        self.cmd('install','--dest',self.home)
        dest = self.home/'questdeck'; manifest = dest/'.questdeck.json'
        data = json.loads(manifest.read_text()); del data['files']['SKILL.md']
        (dest/'SKILL.md').unlink(); manifest.write_text(json.dumps(data))
        self.cmd('install','--dest',self.home,fail=True)
        self.cmd('update','--dest',self.home)
        self.assertEqual((dest/'SKILL.md').read_bytes(),(ROOT/'skills/questdeck/SKILL.md').read_bytes())

    def test_zip(self):
        archive = self.home/'کتاب.zip'
        subprocess.run([sys.executable, ROOT/'scripts/release.py',archive],check=True)
        with zipfile.ZipFile(archive) as z:
            self.assertEqual({Path(n).parts[0] for n in z.namelist()}, {'questdeck'})
            self.assertIsNone(z.testzip()); z.extractall(self.project)
        self.assertEqual((self.project/'questdeck/SKILL.md').read_bytes(),(ROOT/'skills/questdeck/SKILL.md').read_bytes())
