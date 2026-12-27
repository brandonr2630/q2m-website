"""Import the owner's QD bushing data sheets for the website: Type 1 (JA to J, inch and metric) and Type 2 (M, N, P, inch).

Run:  python scripts/import-qd-type1-sheets.py <Product Data Sheets folder> [sizes, default all]   (needs pymupdf)
then: cd scripts && node build-qd-images.js

For every size: copies the PDFs unedited under the owner's file names, writes the bore tables
(products-data/qd/<size>-bores.json and <size>-metric-bores.json) from the owner's sheet data in Template/products, and the page
artwork from the inch sheet (<size>-drawing.png without the English captions, <size>-render.png).
Every bore table figure must also be printed on the PDF, and each caption found once, or the script stops.
Dimensions, screws and torque are entered by hand in TYPES (products-bushings.js); test-products-data.js checks them.
"""
import json, os, shutil, sys
from collections import Counter
import pymupdf

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(R, 'scripts', 'products-data', 'qd')
SIZES = {k: (1, ('inch', 'metric')) for k in ['JA', 'SH', 'SDS', 'SD', 'SK', 'SF', 'E', 'F', 'J']}
SIZES.update({k: (2, ('inch',)) for k in ['M', 'N', 'P']})   # add 'metric' when the owner issues those sheets
CAPTIONS = ('View on taper end', 'Section through bolt holes')
CLIP = {1: (98, 132, 362, 309), 2: (72, 132, 362, 309)}   # drawing area by QD type


def decimal(bore):
    return sum(int(a) / int(b or 1) for a, _, b in (p.partition('/') for p in bore.split('-')))


def bores(k, unit, page):
    data = json.load(open(os.path.join(sys.argv[1], 'Template', 'products', f'QD-{k}-{unit}.json'), encoding='utf-8'))
    rows = data['bores']['rows']
    # The figures of the data file against the printed ones; × is printed as x
    printed = Counter(page.get_text().split())
    missing = Counter(w for r in rows for c in r for w in c.split()) - printed
    assert not missing, f'{k} {unit}: not on the PDF: {missing}'
    out = []
    for bore, *rest in rows:
        rest = ['—' if c.startswith('None') else c.replace(' x ', ' × ') for c in rest]
        out.append([bore, *([f'{decimal(bore) * 25.4:.1f}'] if unit == 'inch' else []), *rest])
    name = f'{k.lower()}-bores.json' if unit == 'inch' else f'{k.lower()}-metric-bores.json'
    with open(os.path.join(ART, name), 'w', encoding='utf-8', newline='\n') as f:
        f.write('[\n' + ',\n'.join('  ' + json.dumps(r, ensure_ascii=False) for r in out) + '\n]\n')
    print(k, unit, len(out), 'bores', out[0][0], 'to', out[-1][0])


def artwork(k, d):
    p = d[0]
    for cap in CAPTIONS:
        box, = p.search_for(cap)
        p.add_redact_annot(box, fill=False)
    p.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_NONE, graphics=pymupdf.PDF_REDACT_LINE_ART_NONE)
    left = p.get_text()
    assert not any(cap in left for cap in CAPTIONS), f'{k}: caption still there'
    p.get_pixmap(matrix=pymupdf.Matrix(7.5, 7.5), clip=pymupdf.Rect(*CLIP[SIZES[k][0]])).save(os.path.join(ART, f'{k.lower()}-drawing.png'))
    render, = [x for x in p.get_images(full=True) if x[2] != 350]   # the other image is the logo
    pymupdf.Pixmap(d, render[0]).save(os.path.join(ART, f'{k.lower()}-render.png'))


for k in sys.argv[2:] or SIZES:
    qd_type, units = SIZES[k]
    folder = 'qd-bushings' if k == 'E' else f'qd-{k.lower()}-bushings'
    sheets = os.path.join(R, 'assets', 'products', folder, 'datasheets')
    os.makedirs(sheets, exist_ok=True)
    for unit in units:
        name = f'Q2M-QD-Bushing-Type-{qd_type}-{k}-size-{unit}-data-sheet.pdf'
        shutil.copyfile(os.path.join(sys.argv[1], name), os.path.join(sheets, name))
        d = pymupdf.open(os.path.join(sheets, name))
        bores(k, unit, d[0])
        if unit == 'inch':
            artwork(k, d)
        d.close()
