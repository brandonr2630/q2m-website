"""Import the owner's QD bushing and hub data sheets (reportlab PDFs), Types SK, SF, E and F, for the website.

NOTE (2026-12-25): Types E and SF now use the "QD Type 1" sheets, see import-qd-type1-sheets.py. Do not run this for E or SF.

Run:  python scripts/import-qd-sheets.py SF|E|F|SK <bushing-sheet.pdf> <hub-sheet.pdf>   (needs pymupdf)
then: cd scripts && node build-qd-images.js

Writes the site copy of each PDF with the two standing edits (see handoff.md): "Q²" becomes "Q2" in the subtitle,
and dimension F sits above E on the bushing drawing. Also writes the page artwork (<type>-*.png, without the English
captions, so one image serves all languages). The Type E bushing sheet (R1) needs neither edit and is copied as it is. Every edit must match the expected number of times, or the script stops.
"""
import os, re, shutil, sys
import pymupdf

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(R, 'scripts', 'products-data', 'qd')
K = sys.argv[1]
assert K in ('SK', 'SF', 'E', 'F')
OUT = os.path.join(R, 'assets', 'products', 'qd-bushings' if K == 'E' else f'qd-{K.lower()}-bushings', 'datasheets')
os.makedirs(OUT, exist_ok=True)


def once(s, old, new):
    assert s.count(old) == 1, f'{old!r}: found {s.count(old)} times'
    return s.replace(old, new)


def f_above_e_sf(s):
    # The left arrow of A repeats the right end of E: drop it, it would run through the letter row
    dup = re.compile(rb'n 309\.6562 560\.9212 m .*?h\s+f\*\s', re.S)
    assert len(dup.findall(s)) == 1
    s = dup.sub(b'', s)
    # Extension lines of F (312.28) and E (318.66) swap lengths, then the two rows swap heights
    s = once(s, b'312.2812 543.9212 l', b'312.2812 #EXT l')
    s = once(s, b'318.6562 556.9212 l', b'318.6562 543.9212 l')
    s = once(s, b'#EXT', b'556.9212')
    a, z = s.index(b'n 280.4062 560.9212 m'), s.index(b'n 280.4062 534.9212 m')
    rows = {b'560.9212': b'547.9212', b'559.4212': b'546.4212', b'562.4212': b'549.4212', b'557.7213': b'544.7213'}
    rows.update({v: k for k, v in list(rows.items())})
    return s[:a] + re.sub(rb'\d+\.\d+', lambda m: rows.get(m[0], m[0]), s[a:z]) + s[z:]


def f_above_e(x0, xf, xe, ye, yf, yl):
    # Sheets of Types F and SK. Extension lines of F and E swap lengths, then the two rows swap heights.
    # x0: left end of the rows; xf, xe: right ends of F and E; ye, yf, yl: row heights of E, F and L
    n = lambda v: f'{v:.4f}'.rstrip('0').rstrip('.').encode()

    def edit(s):
        s = once(s, n(xf) + b' ' + n(yf - 3) + b' l', n(xf) + b' #EXT l')
        s = once(s, n(xe) + b' ' + n(ye - 3) + b' l', n(xe) + b' ' + n(yf - 3) + b' l')
        s = once(s, b'#EXT', n(ye - 3))
        a, z = s.index(b'n ' + n(x0) + b' ' + n(ye) + b' m'), s.index(b'n ' + n(x0) + b' ' + n(yl) + b' m')
        rows = {n(ye + d): n(yf + d) for d in (0, -1.5, 1.5, -3.2)}
        rows.update({v: k for k, v in list(rows.items())})
        return s[:a] + re.sub(rb'\d+\.\d+', lambda m: rows.get(m[0], m[0]), s[a:z]) + s[z:]
    return edit


def sheet(src, out, art, clip, captions, edit=lambda s: s, as_is=False):
    d = pymupdf.open(src)
    p = d[0]
    xref, = p.get_contents()
    s = d.xref_stream(xref)
    if as_is:
        shutil.copyfile(src, os.path.join(OUT, out))
    else:
        s = edit(once(s, b'by Q\\001 Machines', b'by Q2 Machines'))
        d.update_stream(xref, s)
        d.save(os.path.join(OUT, out), garbage=3, deflate=True)
    for cap in captions:
        s = once(s, b'(' + cap + b') Tj', b'() Tj')
    d.update_stream(xref, s)
    p = d.reload_page(p)
    p.get_pixmap(matrix=pymupdf.Matrix(7.5, 7.5), clip=pymupdf.Rect(*clip)).save(os.path.join(ART, art))
    return d, p


k = K.lower()
clip, edit, width = {'SF': ((100, 140, 362, 312), f_above_e_sf, 612), 'E': ((100, 132, 362, 304), None, 799), 'F': ((100, 132, 362, 296), f_above_e(275, 317.2642, 322.5472, 575.39, 563.89, 552.39), 900),
                     'SK': ((100, 138, 366, 310), f_above_e(279, 317.0645, 320.871, 563.89, 551.39, 538.89), 900)}[K]
d, p = sheet(sys.argv[2], f'Q2M-QD-Bushing-Type-{K}-data-sheet.pdf', f'{k}-drawing.png', clip,
             [b'View on taper end', b'Section through bolt holes'], edit, as_is=K == 'E')
render, = [x for x in p.get_images(full=True) if x[2] == width]
pix = pymupdf.Pixmap(d, render[0])
if render[1]:                                     # soft mask: flatten on white
    pix = pymupdf.Pixmap(pix, pymupdf.Pixmap(d, render[1]))
    from PIL import Image
    im = Image.frombytes('RGBA', (pix.width, pix.height), pix.samples)
    bg = Image.new('RGBA', im.size, 'white'); bg.alpha_composite(im); bg.convert('RGB').save(os.path.join(ART, f'{k}-render.png'))
else:
    pix.save(os.path.join(ART, f'{k}-render.png'))
sheet(sys.argv[3], f'Q2M-QD-Hub-Type-{K}-data-sheet.pdf', f'{k}-hub-drawing.png', (85, 134, 402 if K == 'SF' else 412, 320),
      [b'View on bushing side', b'Section through bolt hole'])
