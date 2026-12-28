"""Import the owner's combined weld-on hub data sheet (QD Type 1, sizes JA to J, inch) for the website.

Run:  python scripts/import-qd-hub-sheet.py <hub-sheet.pdf> <Template/hubs/QD-Hub-Type-1-inch.json>   (needs pymupdf)
then: cd scripts && node build-qd-images.js

Copies the PDF unedited, writes products-data/qd/hubs.json (one entry per size) after checking every table figure against
the PDF, and takes the page drawing from the sheet without its English captions, so one image serves all languages and sizes.
"""
import json, os, shutil, sys
from collections import Counter
import pymupdf

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(R, 'scripts', 'products-data', 'qd')
OUT = os.path.join(R, 'assets', 'products', 'qd-hubs', 'datasheets')
SIZES = ['Size', 'D outside', 'P pilot', 'End disc hole', 'B large bore', 'W width', 'S shoulder', 'BC bolt circle', 'lb', 'kg']
HOLES = ['Size', 'Tapped holes', 'Clearance holes', 'Cap screws, Grade 5', 'Bolt torque lb·ft', 'Flange gap before tightening']

pdf, src = sys.argv[1:3]
data = json.load(open(src, encoding='utf-8'))
p = pymupdf.open(pdf)[0]
assert data['sizes']['header'] == SIZES and data['holes']['header'] == HOLES, 'table columns changed'
rows = data['sizes']['rows'] + data['holes']['rows']
missing = Counter(w for r in rows for c in r for w in c.split()) - Counter(p.get_text().split())
assert not missing, f'not on the PDF: {missing}'

hubs = {}
for (k, D, P, disc, B, W, S, BC, lb, kg), (k2, tap, clear, screw, torque, gap) in zip(data['sizes']['rows'], data['holes']['rows'], strict=True):
    assert k == k2 and tap.startswith('3 x ') and clear.startswith('3 x '), k
    hubs[k] = dict(D=D, P=P, disc=disc, B=B, W=W, S=S, BC=BC, lb=lb, kg=kg, tap=tap[4:], clear=clear[4:], screw=screw.replace(' x ', ' × '), torque=torque, gap=gap.split(' to '))
with open(os.path.join(ART, 'hubs.json'), 'w', encoding='utf-8', newline='\n') as f:
    f.write('{\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in hubs.items()) + '\n}\n')

for cap in ('View on bushing side', 'Section, bushing side at right'):
    box, = p.search_for(cap)
    p.add_redact_annot(box, fill=False)
p.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_NONE, graphics=pymupdf.PDF_REDACT_LINE_ART_NONE)
p.get_pixmap(matrix=pymupdf.Matrix(7.5, 7.5), clip=pymupdf.Rect(90, 134, 386, 298)).save(os.path.join(ART, 'type-1-hub-drawing.png'))
os.makedirs(OUT, exist_ok=True)
shutil.copyfile(pdf, os.path.join(OUT, os.path.basename(pdf)))
print(len(hubs), 'hubs:', ', '.join(hubs))
