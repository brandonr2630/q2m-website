"""Import the owner's take-up assembly data sheets (TU207 to TU215, inch and metric series) for the website.

Run:  python scripts/import-takeup-sheets.py "<TAKE-UP ASSEMBLIES/Product Data Sheets folder>"   (needs pymupdf)
then: cd scripts && node build-takeup-images.js && npm run build-all && node verify-products.js

Copies the eight PDFs unedited, writes products-data/takeup/takeup.json (every figure is read from the PDF tables and checked:
length and rod projection must add up) and takes the drawing and the pictures from the TU210 inch sheet, without the English caption.
"""
import json, os, re, shutil, sys
from fractions import Fraction
import pymupdf

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(R, 'scripts', 'products-data', 'takeup')
OUT = os.path.join(R, 'assets', 'products', 'take-up-assemblies', 'datasheets')
FRAMES = ['TU207', 'TU210', 'TU212', 'TU215']
FEATURES = ['bearing', 'rod', 'turn', 'drive', 'frame', 'endplate', 'rails', 'finish', 'pull']
LABELS = ['Bearing', 'Adjusting rod', 'Travel per turn', 'Rod drive', 'Frame', 'End plate', 'Guide rails', 'Finish', 'Rated pull']


def num(s):
    return float(sum(Fraction(x) for x in s.split('-')))


def lines(page):
    """Words grouped into printed lines: [(y, [(x, word), ...]), ...]"""
    out = []
    for w in sorted(page.get_text('words'), key=lambda w: ((w[1] + w[3]) / 2, w[0])):
        y = (w[1] + w[3]) / 2
        if not out or y - out[-1][0] > 3:
            out.append((y, []))
        out[-1][1].append((w[0], w[4]))
    return [(y, sorted(ws)) for y, ws in out]


def text(ws, a=0, b=999):
    return ' '.join(w for x, w in ws if a <= x < b)


def sheet(path, frame, metric):
    ls = lines(pymupdf.open(path)[0])
    at = lambda s: next(i for i, (_, ws) in enumerate(ls) if text(ws).startswith(s))
    pre = f'Q2M-{frame}{"M" if metric else ""}-'
    rows = []
    for _, ws in ls[at('Model') + 1:at('CHARACTERISTICS')]:
        v = [w for _, w in ws]
        assert v[0].startswith(pre), v
        r = dict(model=v[0], T=v[1], A=v[2], E=v[3], holes=int(v[4]), K=v[6], full=v[7])
        r.update(dict(kg=v[8], kgb=v[9]) if metric else dict(lb=v[8], lbb=v[9], kgb=v[11]))
        assert v[5] == 'x' and len(v) == (10 if metric else 12), v
        rows.append(r)
    dims, s, feat = {}, [], []
    for _, ws in ls[at('Ref') + 1:at('HARDWARE')]:
        left, right = text(ws, 0, 280).split(), text(ws, 345)
        if left:
            if left[0] == 'S' and metric:   # one value per bearing: "... UCT206, 30 mm 83"
                s.append([left[-3], left[-1]])
            else:
                dims[left[0]] = left[-1]
        if text(ws, 283, 345):
            feat.append([text(ws, 283, 345), right])
    if metric:
        dims['S'] = s
    assert list(dims) == list('BCDHJKPS'), dims
    assert [f[0].rstrip('s') if f[0] == 'Bearings' else f[0] for f in feat] == LABELS, feat
    size_x = next(x for x, w in ls[at('Qty')][1] if w == 'Size') - 2
    hw = [[text(ws, 0, 60), text(ws, 60, size_x), text(ws, size_x, 283)] for _, ws in ls[at('Qty') + 1:at('*')]]
    hw = [h for h in hw if h[0]]
    assert len(hw) == 5 and all(h[2] for h in hw), hw
    page = ' '.join(text(ws) for _, ws in ls)
    # The figures must add up: end plate to first hole + pitches + 1 in (25.4 mm) end distance; rod projection + travel
    tol, end = (1.2, 25.4) if metric else (0.001, 1)
    for r in rows:
        assert r['K'] == dims['K'], r
        assert abs(num(dims['D']) + (r['holes'] / 2 - 1) * num(r['E']) + end - num(r['A'])) <= tol, ('length', r)
        assert abs(num(dims['P']) + num(r['T']) - num(r['full'])) <= tol, ('rod projection', r)
    star = re.search(r'Quantity for .*? travel\. (10 for .*?)\. (?:Weights|T is)', page).group(1)
    return dict(rows=rows, dims=dims, features=dict(zip(FEATURES, (f[1] for f in feat))),
                hardware=dict(zip(['bearing', 'nut', 'stop', 'rail', 'cotter'], (h[2] for h in hw))),
                rail_qty=[int(hw[3][0])] + [int(n) for n in re.findall(r'(\d+) for', star)],
                bolts=re.search(r'Mounting bolts \((.*?)\)', page).group(1))


src = sys.argv[1]
os.makedirs(DATA, exist_ok=True)
os.makedirs(OUT, exist_ok=True)
data = {}
for series, tail in (('inch', ''), ('metric', '-metric')):
    data[series] = {}
    for f in FRAMES:
        name = f'Q2M-Take-Up-Assembly-{f}{tail}-data-sheet.pdf'
        data[series][f] = dict(sheet=name, **sheet(os.path.join(src, name), f, series == 'metric'))
        shutil.copyfile(os.path.join(src, name), os.path.join(OUT, name))
with open(os.path.join(DATA, 'takeup.json'), 'w', encoding='utf-8', newline='\n') as f:
    json.dump(data, f, ensure_ascii=False, indent=1)
    f.write('\n')

doc = pymupdf.open(os.path.join(src, 'Q2M-Take-Up-Assembly-TU210-data-sheet.pdf'))
p = doc[0]
xref = next(i[0] for i in p.get_images(full=True) if i[2] > 1000)
im = pymupdf.Pixmap(doc, xref)
im.save(os.path.join(DATA, 'render.png'))
box, = p.search_for('Top and side views at the new belt position. Dashed circle: shaft at full take-up.')
p.add_redact_annot(box, fill=False)
p.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_NONE, graphics=pymupdf.PDF_REDACT_LINE_ART_NONE)
p.get_pixmap(matrix=pymupdf.Matrix(6, 6), clip=pymupdf.Rect(52, 134, 370, box.y0)).save(os.path.join(DATA, 'drawing.png'))
print(sum(len(f['rows']) for s in data.values() for f in s.values()), 'models')
