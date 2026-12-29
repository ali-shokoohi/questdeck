import json, subprocess, sys, tempfile, unittest
from pathlib import Path
from html.parser import HTMLParser

ROOT = Path(__file__).resolve().parents[1]
QD = ROOT/'skills/questdeck'
FIX = ROOT/'tests/fixtures'


class Tags(HTMLParser):
    def __init__(self):
        super().__init__()
        self.scripts = []

    def handle_starttag(self, tag, attrs):
        if tag == 'script':
            self.scripts.append('')

    def handle_data(self, data):
        if self.lasttag == 'script':
            self.scripts[-1] += data


class Build(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory(prefix='آزمون space ')
        self.addCleanup(tmp.cleanup)
        self.dir = Path(tmp.name)
        self.d = json.loads((FIX/'valid.json').read_text())
        self.a, self.b, self.c = self.d['scenes']

    def invoke(self, failure=None, *extra):
        path = self.dir/'متن in.json'
        path.write_text(json.dumps(self.d))
        result = subprocess.run([sys.executable, QD/'scripts/build.py', '--input', path,
                                 '--output', 'خروجی 1.html', *extra], cwd=self.dir, capture_output=True, text=True)
        if failure:
            self.assertNotEqual(result.returncode, 0)
            self.assertIn(failure, result.stderr)
        else:
            self.assertEqual(result.returncode, 0, result.stderr)
            return (self.dir/'خروجی 1.html').read_bytes()

    def test_reproducibility_and_data(self):
        first = self.invoke()
        self.assertEqual(first, self.invoke())
        parser = Tags()
        parser.feed(first.decode())
        self.assertEqual(len(parser.scripts), 2)
        self.assertEqual(json.loads(parser.scripts[0]), self.d)

    def test_cycle(self):
        self.d = json.loads((FIX/'invalid.json').read_text())
        self.invoke('exit')

    def test_targets(self):
        self.b['choices'][0]['to'] = 'x'
        self.invoke('target')

    def test_duplicates(self):
        self.c['id'] = 'hot'
        self.invoke('duplicate')

    def test_reachability(self):
        self.d['scenes'].append(dict(self.c, id='orphan'))
        self.invoke('unreachable')

    def test_locked(self):
        self.b['choices'][1]['requires'] = 'done'
        self.invoke('exit')

    def test_invalid_effect(self):
        self.a['choices'][0]['points'] = True
        self.invoke('points')

    def test_assets(self):
        self.a.update(image='map.svg', alt='Map')
        self.invoke('missing')
        (self.dir/'map.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg"/>')
        data = self.invoke()
        (self.dir/'map.svg').write_text('<svg/>')
        self.assertNotEqual(data, self.invoke())
        for name in ('../map.svg','/etc/passwd','https://example.org/x.svg'):
            self.a['image'] = name
            self.invoke('unsafe')

    def test_custom_missing(self):
        self.a['view'] = 'experiment'
        self.invoke('--custom')
