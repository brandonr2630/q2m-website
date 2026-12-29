"""Import the owner's UCT take-up bearing data sheet (UCT204 to UCT217, metric and inch shafts) for the website.

Run:  python scripts/import-uct-sheet.py "<TAKE-UP ASSEMBLIES/Product Data Sheets folder>"   (needs pymupdf)
then: cd scripts && node build-uct-images.js && npm run build-all && node test-products-uct.js && node verify-products.js

Copies the PDF unedited, writes products-data/uct/uct.json (every figure is read from the PDF tables; the inch line must agree with
the metric line, and each inch shaft with its unit number), and takes the drawing, without its English captions, and the picture.
"""
import json, os, re, shutil, sys
from fractions import Fraction
import pymupdf

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(R, 'scripts', 'products-data', 'uct')
OUT = os.path.join(R, 'assets', 'products', 'uct-bearings', 'datasheets')
PDF = 'Q2M-UCT-Take-Up-Bearings-combined-data-sheet.pdf'
PICTURE = 'Q2M-UCT-Take-Up-Bearing-picture.webp'
DIMS = ['L', 'L1', 'L2', 'L3', 'H', 'H1', 'H2', 'A', 'A1', 'A2', 'N', 'N1', 'N2', 'B']
HEAD = ['Unit', 'd', *DIMS, 'Weight', 'C', 'C0', 'Frame']

src = sys.argv[1]
os.makedirs(DATA, exist_ok=True)
os.makedirs(OUT, exist_ok=True)
page = pymupdf.open(os.path.join(src, PDF))[0]
words = [(w[0], (w[1] + w[3]) / 2, w[2], w[4]) for w in page.get_text('words')]
top = page.search_for('INCH SHAFTS')[0].y0
foot = page.search_for('* Two housing sizes')[0].y0


def num(s):
    return float(sum(Fraction(x) for x in s.replace(',', '').split('-')))


# SIZES: column centres from the header line; two printed lines for each unit, metric above inch
unit = next(w for w in words if w[3] == 'Unit' and w[1] < top)
head = sorted(w for w in words if abs(w[1] - unit[1]) < 3)
assert [w[3] for w in head] == HEAD, head
mid = {w[3]: (w[0] + w[2]) / 2 for w in head}
rows = []
for x, y, x1, name in [w for w in words if re.fullmatch(r'UCT2\d\d', w[3]) and unit[1] < w[1] < top and w[0] < mid['d'] - 20]:
    cells = {}
    for w in words:
        if abs(w[1] - y) < 6 and w[0] > x1:
            col = min(mid, key=lambda k: abs(mid[k] - (w[0] + w[2]) / 2))
            cells.setdefault(col, []).append((w[1], w[3]))
    cells = {k: [t for _, t in sorted(v)] for k, v in cells.items()}
    assert [len(cells[k]) for k in HEAD[1:]] == [1] + [2] * 17 + [1], (name, cells)
    r = dict(unit=name, d=cells['d'][0], frame=None if cells['Frame'][0] == '-' else cells['Frame'][0])
    assert int(name[-2:]) * 5 == int(r['d']), r   # UCT2xx: the last two digits x 5 are the bore in mm
    for i, s in enumerate(['metric', 'inch']):
        r[s] = dict(dims={k: cells[k][i] for k in DIMS}, weight=cells['Weight'][i], C=cells['C'][i], C0=cells['C0'][i])
    m, n = r['metric'], r['inch']
    for k in DIMS:
        assert abs(num(m['dims'][k]) / 25.4 - num(n['dims'][k])) <= 0.0051, (name, k, m['dims'][k], n['dims'][k])
    assert abs(num(m['weight']) * 2.20462 - num(n['weight'])) <= 0.06 + 0.05 * 2.2, (name, 'weight')
    for k in ('C', 'C0'):
        assert abs(num(m[k]) * 224.809 - num(n[k])) <= 5.1, (name, k, m[k], n[k])
    rows.append(r)
assert [r['unit'] for r in rows] == [f'UCT{n}' for n in range(204, 218)], len(rows)

# INCH SHAFTS: four side by side lists, read down each list
inch = []
for x, y, x1, name in sorted((w for w in words if re.fullmatch(r'UCT2\d\d-\d\d', w[3]) and top < w[1] < foot), key=lambda w: (round(w[0]), w[1])):
    left = sorted(w for w in words if abs(w[1] - y) < 3 and x - 55 < w[0] < x)
    text = [w[3] for w in left]
    assert text[1] == 'in' and text[2:] in ([], ['*']), (name, text)
    assert num(text[0]) * 16 == int(name[-2:]), (name, text)   # the suffix is the shaft in sixteenths of an inch
    inch.append(dict(unit=name, shaft=text[0], two=len(text) == 3))
assert len(inch) == 31 and len({r['unit'] for r in inch}) == 31, len(inch)
for r in inch:
    assert r['two'] == (sum(q['shaft'] == r['shaft'] for q in inch) == 2), r

with open(os.path.join(DATA, 'uct.json'), 'w', encoding='utf-8', newline='\n') as f:
    json.dump(dict(sheet=PDF, housings=rows, inch=inch), f, ensure_ascii=False, indent=1)
    f.write('\n')
shutil.copyfile(os.path.join(src, PDF), os.path.join(OUT, PDF))
shutil.copyfile(os.path.join(src, PICTURE), os.path.join(DATA, 'render.webp'))

caps = [page.search_for(t)[0] for t in ('Face view', 'End view, on the rod hole')]
for c in caps:
    page.add_redact_annot(c, fill=False)
page.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_NONE, graphics=pymupdf.PDF_REDACT_LINE_ART_NONE)
page.get_pixmap(matrix=pymupdf.Matrix(6, 6), clip=pymupdf.Rect(60, 131, 370, caps[0].y0 + 1)).save(os.path.join(DATA, 'drawing.png'))
print(len(rows), 'housings,', len(inch), 'inch units')
