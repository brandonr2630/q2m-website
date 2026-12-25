"""Import the owner's "QD Type 1" bushing data sheets (format of 2026-12-25) for the website.

Run:  python scripts/import-qd-type1-sheets.py <folder with the sheets>   (needs pymupdf)
then: cd scripts && node build-qd-images.js

Sheets: Types E and SF, inch and metric, copied unedited under the owner's file names. Also writes the page artwork
(<type>-drawing.png without the English captions, <type>-render.png). Every edit must match once, or the script stops.
Bores and dimensions are updated by hand in products-data/qd/ and products-bushings.js.
"""
import os, shutil, sys
import pymupdf

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(R, 'scripts', 'products-data', 'qd')
NAME = 'Q2M-QD-Bushing-Type-1-{}-data-sheet.pdf'
CAPTIONS = (b'(View on taper end)Tj', b'(Section through bolt holes)Tj')


def once(s, old, new):
    assert s.count(old) == 1, f'{old!r}: found {s.count(old)} times'
    return s.replace(old, new)


def sheet(name, folder, art=None, clip=None):
    src = os.path.join(sys.argv[1], NAME.format(name))
    out = os.path.join(R, 'assets', 'products', folder, 'datasheets', NAME.format(name))
    d = pymupdf.open(src)
    xref, = [x[0] for x in d[0].get_xobjects() if CAPTIONS[0] in (d.xref_stream(x[0]) or b'')]   # the drawing
    s = d.xref_stream(xref)
    shutil.copyfile(src, out)
    if not art:
        return
    for cap in CAPTIONS:
        s = once(s, cap, b'()Tj')
    d.update_stream(xref, s)
    p = d.reload_page(d[0])
    p.get_pixmap(matrix=pymupdf.Matrix(7.5, 7.5), clip=pymupdf.Rect(*clip)).save(os.path.join(ART, f'{art}-drawing.png'))
    render, = [x for x in p.get_images(full=True) if x[2] != 350]   # the other image is the logo
    pymupdf.Pixmap(d, render[0]).save(os.path.join(ART, f'{art}-render.png'))


sheet('E-size-inch', 'qd-bushings', 'e', (100, 132, 362, 304))
sheet('E-size-metric', 'qd-bushings')
sheet('SF-size-inch', 'qd-sf-bushings', 'sf', (98, 132, 362, 309))
sheet('SF-size-metric', 'qd-sf-bushings')
