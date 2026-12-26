"""Import the owner's "QD Type 1" bushing data sheets (format of 2026-12-25) for the website.

Run:  python scripts/import-qd-type1-sheets.py <folder with the sheets>   (needs pymupdf)
then: cd scripts && node build-qd-images.js

Sheets: Types E and SF, inch and metric, and the metric sheets of SK, SD, SDS, SH and JA, copied unedited under the owner's
file names. Also writes the page artwork
(<type>-drawing.png without the English captions, <type>-render.png). Each caption must be found once, or the script stops.
Bores and dimensions are updated by hand in products-data/qd/ and products-bushings.js.
"""
import os, shutil, sys
import pymupdf

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(R, 'scripts', 'products-data', 'qd')
NAME = 'Q2M-QD-Bushing-Type-1-{}-data-sheet.pdf'
CAPTIONS = ('View on taper end', 'Section through bolt holes')


def sheet(name, folder, art=None, clip=None):
    src = os.path.join(sys.argv[1], NAME.format(name))
    out = os.path.join(R, 'assets', 'products', folder, 'datasheets', NAME.format(name))
    os.makedirs(os.path.dirname(out), exist_ok=True)
    shutil.copyfile(src, out)
    if not art:
        return
    d = pymupdf.open(src)
    p = d[0]
    for cap in CAPTIONS:
        box, = p.search_for(cap)
        p.add_redact_annot(box, fill=False)
    p.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_NONE, graphics=pymupdf.PDF_REDACT_LINE_ART_NONE)
    left = p.get_text()
    assert not any(cap in left for cap in CAPTIONS), f'{name}: caption still there'
    p.get_pixmap(matrix=pymupdf.Matrix(7.5, 7.5), clip=pymupdf.Rect(*clip)).save(os.path.join(ART, f'{art}-drawing.png'))
    render, = [x for x in p.get_images(full=True) if x[2] != 350]   # the other image is the logo
    pymupdf.Pixmap(d, render[0]).save(os.path.join(ART, f'{art}-render.png'))


sheet('E-size-inch', 'qd-bushings', 'e', (100, 132, 362, 304))
sheet('E-size-metric', 'qd-bushings')
sheet('SF-size-inch', 'qd-sf-bushings', 'sf', (98, 132, 362, 309))
sheet('SF-size-metric', 'qd-sf-bushings')
sheet('SK-size-metric', 'qd-sk-bushings')   # the page drawing and render are those of the inch sheet
for k in ('SD', 'SDS', 'SH', 'JA'):
    sheet(f'{k}-size-metric', f'qd-{k.lower()}-bushings', k.lower(), (98, 132, 362, 309))
