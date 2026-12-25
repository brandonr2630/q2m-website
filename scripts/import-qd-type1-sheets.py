"""Import the owner's "QD Type 1" bushing data sheets (format of 2026-12-25) for the website.

Run:  python scripts/import-qd-type1-sheets.py <folder with the sheets>   (needs pymupdf)
then: cd scripts && node build-qd-images.js

Sheets: Type E inch and metric, Type SF inch, under the owner's file names. The Type E files are copied as they are.
On the Type SF sheet dimension F is moved above E (standing owner request, see handoff.md). Also writes the page artwork
(<type>-drawing.png without the English captions, <type>-render.png). Every edit must match once, or the script stops.
Bores and dimensions are updated by hand in products-data/qd/ and products-bushings.js.
"""
import os, re, shutil, sys
import pymupdf

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(R, 'scripts', 'products-data', 'qd')
NAME = 'Q2M-QD-Bushing-Type-1-{}-data-sheet.pdf'
CAPTIONS = (b'(View on taper end)Tj', b'(Section through bolt holes)Tj')


def once(s, old, new):
    assert s.count(old) == 1, f'{old!r}: found {s.count(old)} times'
    return s.replace(old, new)


def f_above_e(s):
    # A second left arrow of A repeats the right end of E: drop it, it would run through the letter row
    s = once(s, b'311.25 565.9212 m 320.25 565.9212 l S 320.25 565.9212 m 315.25 567.4212 l 315.25 564.4212 l h f* ', b'')
    # Extension lines of F and E swap lengths, then the two rows swap heights
    s = once(s, b'312.2812 548.9212 l', b'312.2812 #EXT l')
    s = once(s, b'320.25 561.9212 l', b'320.25 548.9212 l')
    s = once(s, b'#EXT', b'561.9212')
    a, z = s.index(b'283.581 565.9212 m'), s.index(b'283.581 539.9212 m')
    rows = {b'565.9212': b'552.9212', b'564.4212': b'551.4212', b'567.4212': b'554.4212', b'562.7213': b'549.7213'}
    rows.update({v: k for k, v in list(rows.items())})
    return s[:a] + re.sub(rb'\d+\.\d+', lambda m: rows.get(m[0], m[0]), s[a:z]) + s[z:]


def sheet(name, folder, art=None, clip=None, edit=None):
    src = os.path.join(sys.argv[1], NAME.format(name))
    out = os.path.join(R, 'assets', 'products', folder, 'datasheets', NAME.format(name))
    d = pymupdf.open(src)
    xref, = [x[0] for x in d[0].get_xobjects() if CAPTIONS[0] in (d.xref_stream(x[0]) or b'')]   # the drawing
    s = d.xref_stream(xref)
    if edit:
        s = edit(s)
        d.update_stream(xref, s)
        d.save(out, garbage=3, deflate=True)
    else:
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
sheet('SF-size-inch', 'qd-sf-bushings', 'sf', (98, 132, 362, 309), f_above_e)
