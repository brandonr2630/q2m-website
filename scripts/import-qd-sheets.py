"""Import the owner's QD Type SF bushing and hub data sheets (reportlab PDFs) for the website.

Run:  python scripts/import-qd-sheets.py <bushing-sheet.pdf> <hub-sheet.pdf>   (needs pymupdf)
then: cd scripts && node build-qd-images.js

Writes the site copy of each PDF with the two standing edits (see handoff.md): "Q²" becomes "Q2" in the subtitle,
and dimension F sits above E on the bushing drawing. Also writes the page artwork (sf-*.png, without the English
captions, so one image serves all languages). Every edit must match the expected number of times, or the script stops.
"""
import os, re, sys
import pymupdf

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(R, 'scripts', 'products-data', 'qd')
OUT = os.path.join(R, 'assets', 'products', 'qd-sf-bushings', 'datasheets')
os.makedirs(OUT, exist_ok=True)


def once(s, old, new):
    assert s.count(old) == 1, f'{old!r}: found {s.count(old)} times'
    return s.replace(old, new)


def f_above_e(s):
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


def sheet(src, out, art, clip, captions, edit=lambda s: s):
    d = pymupdf.open(src)
    p = d[0]
    xref, = p.get_contents()
    s = edit(once(d.xref_stream(xref), b'by Q\\001 Machines', b'by Q2 Machines'))
    d.update_stream(xref, s)
    d.save(os.path.join(OUT, out), garbage=3, deflate=True)
    for cap in captions:
        s = once(s, b'(' + cap + b') Tj', b'() Tj')
    d.update_stream(xref, s)
    p = d.reload_page(p)
    p.get_pixmap(matrix=pymupdf.Matrix(7.5, 7.5), clip=pymupdf.Rect(*clip)).save(os.path.join(ART, art))
    return d, p


bushing, hub = sys.argv[1:3]
d, p = sheet(bushing, 'Q2M-QD-Bushing-Type-SF-data-sheet.pdf', 'sf-drawing.png', (100, 140, 362, 312),
             [b'View on taper end', b'Section through bolt holes'], f_above_e)
render, = [x for x in p.get_images(full=True) if x[2] == 612]
pix = pymupdf.Pixmap(d, render[0])
if render[1]:                                     # soft mask: flatten on white
    pix = pymupdf.Pixmap(pix, pymupdf.Pixmap(d, render[1]))
    from PIL import Image
    im = Image.frombytes('RGBA', (pix.width, pix.height), pix.samples)
    bg = Image.new('RGBA', im.size, 'white'); bg.alpha_composite(im); bg.convert('RGB').save(os.path.join(ART, 'sf-render.png'))
else:
    pix.save(os.path.join(ART, 'sf-render.png'))
sheet(hub, 'Q2M-QD-Hub-Type-SF-data-sheet.pdf', 'sf-hub-drawing.png', (85, 134, 402, 320),
      [b'View on bushing side', b'Section through bolt hole'])
