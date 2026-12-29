import base64
import html
import json
import sys
from string import Template
sys.dont_write_bytecode = True
from validate import ROOT, run, require


def read(name):
    return (ROOT/name).read_text(encoding='utf8')


def build(deck, args):
    require(args.custom or not any('view' in s for s in deck['scenes']), 'views require --custom JS')
    custom = args.custom.read_text(encoding='utf8') if args.custom else ''
    require('</script' not in custom.lower(), 'escape closing script in --custom')
    rtl = deck['lang'] == 'fa'
    css = read('assets/themes/base.css')
    notices = read('licenses/MIT.txt')
    if rtl:
        font = base64.b64encode((ROOT/'assets/themes/Vazirmatn.woff2').read_bytes()).decode()
        css += '@font-face{font-family:Vazirmatn;font-weight:100 900;src:url(data:font/woff2;base64,'+font+')}'
        notices += '\n'+read('licenses/OFL.txt')
    result = Template(read('assets/templates/page.html')).substitute(
        title=html.escape(deck['title']), lang=deck['lang'], direction='rtl' if rtl else 'ltr',
        theme=deck['theme'], notices=html.escape(notices), css=css,
        data=json.dumps(deck, ensure_ascii=False, sort_keys=True).replace('<', r'\u003c'),
        script=read('assets/runtime/state.js')+'\nconst views = Object.create(null);\n'+custom+'\n'+read('assets/runtime/ui.js'))
    data = result.encode('utf8')
    args.output.write_bytes(data)
    print(args.output, len(data), 'bytes', 'over 5 MiB' if len(data) >= 5*1024**2 else '')


if __name__ == '__main__':
    run(build)
