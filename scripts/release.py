import argparse
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo
from install import SOURCE, inventory

parser = argparse.ArgumentParser(description='Create the QuestDeck skill ZIP')
parser.add_argument('output', type=Path, nargs='?', default=Path('dist/questdeck.zip'))
out = parser.parse_args().output
out.parent.mkdir(parents=True, exist_ok=True)
with ZipFile(out,'w') as archive:
    for name in inventory(SOURCE,True):
        archive.writestr(ZipInfo('questdeck/'+name), (SOURCE/name).read_bytes(), compress_type=ZIP_DEFLATED)
