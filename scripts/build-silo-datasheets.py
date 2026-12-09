# -*- coding: utf-8 -*-
"""Build the Q2 Machines cement silo data sheets: one 4-page PDF per size and language.

Page 1 holds the technical data of the model beside its rendering and page 2 what is common to the range (same look
as the OCR RP gear reducer sheets). Pages 3 and 4 are portrait drawings (SDC A-C legs, then SDC D legs) with an
ASME Y14.1M style zoned border, a one line title block, and elevation and plan linework projected from the
CAD models by export-silo-views.py, with ballooned equipment list.
Each sheet covers one model only, in both leg versions (seismic design category A-C and D). Content is limited on purpose to function, equipment, construction, space and
shipping: plate thickness is the only structural detail; no member sizes, connection details or design loads.

Run:   python scripts/build-silo-datasheets.py [lang ...]       (needs reportlab)
Data:  scripts/products-data/silos.json, scripts/products-data/silos/<code>-render.png, <code>-views.json and <code>-ac-views.json,
       scripts/silo_datasheet_strings.py
Out:   assets/products/silos/datasheets/Q2M-SILO-<code>-data-sheet[-<lang>].pdf
Units: metric first. English sheets add [ft-in], [lb] and US tons; other languages are metric only.
Capacity is also given in cement barrels (bbl) in every language.
"""
import json
import math
import os
import sys
from fractions import Fraction

from reportlab.lib.colors import HexColor, white
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.utils import ImageReader, simpleSplit
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from silo_datasheet_strings import EQUIP, LANGS, tr  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
DATA = json.load(open(os.path.join(ROOT, 'scripts', 'products-data', 'silos.json'), encoding='utf8'))
IMG = os.path.join(ROOT, 'scripts', 'products-data', 'silos')
OUT = os.path.join(ROOT, 'assets', 'products', 'silos', 'datasheets')
LOGO = os.path.join(ROOT, 'assets', 'branding', 'Q2M_Logo.png')
ORDER = ['4008', '4010', '5008', '6008', '6010', '8010', '10012']

NAVY = HexColor('#1C4286')
GOLD = HexColor('#F5C500')
GREY = HexColor('#555555')
LINE = HexColor('#D9D9D9')
BAND = HexColor('#F4F3EF')
DRAW = HexColor('#2A2A2A')
W, H = A4
M = 14 * mm
CW = W - 2 * M
TOTAL = 4
LANG = 'en'


def T(key, **kw):
    return tr(key, LANG, **kw)


def fonts():
    for d in ('C:/Windows/Fonts', '/usr/share/fonts/truetype/liberation', '/usr/share/fonts/liberation'):
        names = {'Narrow': 'Regular', 'Narrow-Bold': 'Bold'}
        paths = {k: os.path.join(d, 'LiberationSansNarrow-%s.ttf' % v) for k, v in names.items()}
        if all(os.path.exists(p) for p in paths.values()):
            for k, p in paths.items():
                pdfmetrics.registerFont(TTFont(k, p))
            return 'Narrow', 'Narrow-Bold'
    print('warning: Liberation Sans Narrow not found, using Helvetica', file=sys.stderr)
    return 'Helvetica', 'Helvetica-Bold'


F, FB = fonts()


# ---------------------------------------------------------------- units
def imperial():
    return LANG == 'en'


def grp(n):
    s = '{:,}'.format(int(round(n)))
    return s if LANG == 'en' else s.replace(',', '.' if LANG in ('es', 'pt', 'nl') else ' ')


def dec(v, n=1):
    s = '%.*f' % (n, v)
    return s if LANG == 'en' else s.replace('.', ',')


def fi(mm_, den=2):
    """mm -> 46'-2" (nearest 1/2 in)."""
    q = round(mm_ / 25.4 * den) / den
    ft, i = divmod(q, 12)
    f = Fraction(i).limit_denominator(den)
    w, r = divmod(f.numerator, f.denominator)
    return "%d'-%d%s\"" % (ft, w, (' %d/%d' % (r, f.denominator)) if r else '')


def L(mm_):
    """Length for drawings and tables."""
    return '%s [%s]' % (grp(mm_), fi(mm_)) if imperial() else grp(mm_)


def Lm(mm_):
    """Length for fact boxes."""
    return '%s mm' % grp(mm_) if imperial() else '%s m' % dec(mm_ / 1000.0, 2 if mm_ < 10000 else 1)


def Lm_sub(mm_):
    return '[%s]  ' % fi(mm_) if imperial() else ''


def tonnes(kg):
    return '%s t' % dec(kg / 1000.0)


def lb(kg):
    return grp(kg * 2.20462262)


def Wt(kg):
    """Mass for drawings and tables."""
    return '%s kg [%s lb]' % (grp(kg), lb(kg)) if imperial() else '%s kg' % grp(kg)


BBL_KG = 376 * 0.45359237           # US cement barrel by mass: 376 lb
BBL_FT3 = 4                         # and by volume: four 1 ft³ bags


def bbl(t):
    return '%s bbl' % grp(t * 1000.0 / BBL_KG)


# ---------------------------------------------------------------- page furniture (as build-datasheets.py, navy)
def footer(c, code, page):
    c.setStrokeColor(LINE)
    c.setLineWidth(0.5)
    c.line(M, 20 * mm, W - M, 20 * mm)
    c.setFont(FB, 9)
    c.setFillColor(NAVY)
    c.drawString(M, 15 * mm, 'Q\u00b2 Machines')
    c.setFont(F, 8.5)
    c.setFillColor(GREY)
    c.drawString(M, 11 * mm, '71 Warren Road, Bejucal, Cunupia, Trinidad  |  +1 (868) 230-9702  |  qhub@q2m.io  |  www.q2m.io')
    c.setFont(F, fit(T('foot_note'), F, 8.5, CW))
    c.drawString(M, 7.5 * mm, T('foot_note'))
    c.setFont(F, 8.5)
    c.drawRightString(W - M, 15 * mm, T('foot_page', code=code, p=page, n=TOTAL))


def header(c, s):
    band = 34 * mm
    c.setFillColor(NAVY)
    c.rect(0, H - band, W, band, stroke=0, fill=1)
    c.setFillColor(GOLD)
    c.rect(0, H - band - 2.2 * mm, W, 2.2 * mm, stroke=0, fill=1)
    lh = band - 6 * mm
    lw = lh * 350 / 450
    c.setFillColor(white)
    c.roundRect(M - 1 * mm, H - band + 2 * mm, lw + 2 * mm, lh + 2 * mm, 2 * mm, stroke=0, fill=1)
    c.drawImage(LOGO, M, H - band + 3 * mm, width=lw, height=lh, mask='auto')
    x = M + lw + 7 * mm
    room = W - M - x
    c.setFillColor(GOLD)
    c.setFont(FB, 11)
    c.drawString(x, H - 13 * mm, T('hdr_title'))
    c.setFillColor(white)
    c.setFont(FB, fit(T('name', code=s['code']), FB, 25, room))
    c.drawString(x, H - 23 * mm, T('name', code=s['code']))
    c.setFont(F, fit(T('hdr_sub', cap=s['cap']), F, 12, room))
    c.drawString(x, H - 29.5 * mm, T('hdr_sub', cap=s['cap']))
    return band + 2.2 * mm


def fit(text, font, size, width, floor=6):
    while size > floor and pdfmetrics.stringWidth(text, font, size) > width:
        size -= 0.25
    return size


def fact_box(c, x, y, w, h, label, value, sub=''):
    c.setFillColor(BAND)
    c.rect(x, y, w, h, stroke=0, fill=1)
    c.setFillColor(GOLD)
    c.rect(x, y, 1.6 * mm, h, stroke=0, fill=1)
    c.setFillColor(GREY)
    c.setFont(FB, 8.5)
    c.drawString(x + 4.5 * mm, y + h - 5.5 * mm, label.upper())
    c.setFillColor(NAVY)
    c.setFont(FB, fit(value, FB, 15, w - 6 * mm, 10))
    c.drawString(x + 4.5 * mm, y + h - 12.5 * mm, value)
    if sub:
        c.setFillColor(GREY)
        c.setFont(F, fit(sub, F, 8.5, w - 6 * mm))
        c.drawString(x + 4.5 * mm, y + 2.4 * mm, sub)


def sec_title(c, y, text, sub=None, x=None):
    x = M if x is None else x
    c.setFillColor(NAVY)
    c.setFont(FB, 13)
    c.drawString(x, y, text.upper())
    c.setFillColor(GOLD)
    c.rect(x, y - 2 * mm, 18 * mm, 0.9 * mm, stroke=0, fill=1)
    if sub:
        c.setFillColor(GREY)
        c.setFont(F, 9)
        c.drawString(x + pdfmetrics.stringWidth(text.upper(), FB, 13) + 5 * mm, y, sub)
    return y - 7.5 * mm


def bullets(c, x, y, items, width, size=9.5, lead=4.6 * mm):
    c.setFont(F, size)
    for it in items:
        c.setFillColor(GOLD)
        c.rect(x, y + 0.5 * mm, 1.4 * mm, 1.4 * mm, stroke=0, fill=1)
        c.setFillColor(NAVY)
        for ln in simpleSplit(it, F, size, width - 4 * mm):
            c.drawString(x + 3.6 * mm, y, ln)
            y -= lead
    return y


# ---------------------------------------------------------------- dimension helpers
def arrow(c, x, y, ang):
    a = 1.6 * mm
    p = c.beginPath()
    p.moveTo(x, y)
    p.lineTo(x - a * math.cos(ang - 0.35), y - a * math.sin(ang - 0.35))
    p.lineTo(x - a * math.cos(ang + 0.35), y - a * math.sin(ang + 0.35))
    p.close()
    c.drawPath(p, stroke=0, fill=1)


def hdim(c, x1, x2, y, label, size=7):
    c.setStrokeColor(NAVY)
    c.setFillColor(NAVY)
    c.setLineWidth(0.5)
    c.line(x1, y, x2, y)
    arrow(c, x1, y, math.pi)
    arrow(c, x2, y, 0)
    c.setFont(F, size)
    c.drawCentredString((x1 + x2) / 2, y + 1.2 * mm, label)


def vdim(c, x, y1, y2, label, size=7, side=-1):
    c.setStrokeColor(NAVY)
    c.setFillColor(NAVY)
    c.setLineWidth(0.5)
    c.line(x, y1, x, y2)
    arrow(c, x, y1, -math.pi / 2)
    arrow(c, x, y2, math.pi / 2)
    c.saveState()
    c.translate(x + side * 1.4 * mm, (y1 + y2) / 2)
    c.rotate(90)
    c.setFont(F, size)
    c.drawCentredString(0, 0 if side < 0 else -2.4 * mm, label)
    c.restoreState()


def ext(c, x1, y1, x2, y2):
    c.setStrokeColor(GREY)
    c.setLineWidth(0.3)
    c.line(x1, y1, x2, y2)


# ---------------------------------------------------------------- drawing leaf
FRAME = 10 * mm          # ASME Y14.1M: border inset, zone references in the margin
TITLE = 17 * mm          # one line title block
ELEV_SCALE, PLAN_SCALE = 65, 80
BALLOONED = ['filt', 'prv', 'mh', 'dav', 'rail', 'lug', 'lad', 'fill', 'door', 'bfv']   # numbered in this order
ON_PLAN = {'prv', 'mh', 'dav'}
NOT_SHOWN = ['lvl', 'aer', 'la', 'gnd', 'anc', 'scr']


def border(c, s):
    x0, y0, x1, y1 = FRAME, FRAME, W - FRAME, H - FRAME
    c.setStrokeColor(DRAW)
    c.setLineWidth(1.2)
    c.rect(x0, y0, x1 - x0, y1 - y0, stroke=1, fill=0)
    c.setLineWidth(0.4)
    c.rect(x0 - 5 * mm, y0 - 5 * mm, x1 - x0 + 10 * mm, y1 - y0 + 10 * mm, stroke=1, fill=0)
    c.setFillColor(DRAW)
    c.setFont(F, 8)
    cols, rows = 4, 6
    for i in range(cols):                    # numbers run right to left
        xa = x0 + i * (x1 - x0) / cols
        xm = xa + (x1 - x0) / cols / 2
        for yb in (y0 - 3.6 * mm, y1 + 1.4 * mm):
            c.drawCentredString(xm, yb, str(cols - i))
        if i:
            c.line(xa, y0 - 5 * mm, xa, y0)
            c.line(xa, y1, xa, y1 + 5 * mm)
    for j in range(rows):                    # letters run bottom to top
        ya = y0 + j * (y1 - y0) / rows
        ym = ya + (y1 - y0) / rows / 2
        for xb in (x0 - 2.5 * mm, x1 + 2.5 * mm):
            c.drawCentredString(xb, ym - 1 * mm, 'ABCDEF'[j])
        if j:
            c.line(x0 - 5 * mm, ya, x0, ya)
            c.line(x1, ya, x1 + 5 * mm, ya)
    # one line title block: logo and model number
    c.setLineWidth(1.0)
    c.line(x0, y0 + TITLE, x1, y0 + TITLE)
    lh = TITLE - 2.4 * mm
    lw = lh * 350 / 450
    c.drawImage(LOGO, x0 + 3 * mm, y0 + 1.2 * mm, width=lw, height=lh, mask='auto')
    xd = x0 + lw + 6 * mm
    c.line(xd, y0, xd, y0 + TITLE)
    c.setFillColor(NAVY)
    c.setFont(FB, 24)
    c.drawCentredString((xd + x1) / 2, y0 + 5.2 * mm, 'Q2M %s  |  %s' % (s['code'], T('dw_ver', v=s['version'])))


def balloon(c, x, y, n, tx=None, ty=None, r=3.1 * mm):
    c.setStrokeColor(NAVY)
    c.setLineWidth(0.5)
    if tx is not None:
        d = math.hypot(tx - x, ty - y) or 1
        c.line(x + (tx - x) / d * r, y + (ty - y) / d * r, tx, ty)
        c.setFillColor(NAVY)
        c.circle(tx, ty, 0.6 * mm, stroke=0, fill=1)
    c.setFillColor(white)
    c.circle(x, y, r, stroke=1, fill=1)
    c.setFillColor(NAVY)
    c.setFont(FB, 8)
    c.drawCentredString(x, y - 1 * mm, str(n))


def linework(c, lines, X, Y):
    c.setStrokeColor(DRAW)
    c.setLineWidth(0.25)
    c.setLineJoin(1)
    c.setLineCap(1)
    path = c.beginPath()
    for line in lines:
        path.moveTo(X(line[0]), Y(line[1]))
        for i in range(2, len(line), 2):
            path.lineTo(X(line[i]), Y(line[i + 1]))
    c.drawPath(path, stroke=1, fill=0)


def points(s, v):
    """Balloon target of each item, as model (x, y, z)."""
    at = dict(v['at'])
    rail = v['boxes']['Guardrail + Gate']
    lugs = v['boxes']['Lifting Lugs']
    at['rail'] = [rail[0] * 0.55, 0, rail[5] - 20]
    at['lug'] = [lugs[1] - 60, 0, (lugs[4] + lugs[5]) / 2]
    # targets that show in the elevation: the fill pipe runs inside the shell, a front leg covers the valve
    fill, ladder, outlet = (v['boxes'][n] for n in ('Fill Line', 'Ladder + Cage + Fall Protection', 'Outlet Spools + Valve'))
    at['fill'] = [fill[1] - 90, 0, fill[4] + 110]
    at['lad'] = [ladder[1] - 130, 0, at['lad'][2]]
    at['bfv'] = [outlet[0] + 45, 0, at['bfv'][2]]
    return at


def elevation(c, s, v, cx, gy):
    k = mm / ELEV_SCALE
    X = lambda x: cx + x * k
    Y = lambda z: gy + z * k
    g, d = s['geo'], v['dims']
    linework(c, v['front'], X, Y)
    half_out, half_cc = d['leg_outside'] / 2, d['leg_pcd'] / 2
    # ground line
    c.setStrokeColor(GREY)
    c.setLineWidth(0.8)
    c.line(X(-s['foot'] / 2 - 350), Y(0), X(s['foot'] / 2 + 350), Y(0))
    # height chain: ground, outlet, top of barrel, top of filter housing
    x_all, x_chain, x_leg = FRAME + 7 * mm, FRAME + 16 * mm, FRAME + 25 * mm
    top = s['H_total']
    for z, xa in ((0, X(-s['foot'] / 2 - 350)), (d['outlet'], X(-150)), (g['barrel_top'], X(-s['ID'] / 2)), (top, X(-s['ID'] * 0.3))):
        ext(c, xa, Y(z), x_chain - 1.5 * mm, Y(z))
    ext(c, x_chain - 1.5 * mm, Y(top), x_all - 1.5 * mm, Y(top))
    vdim(c, x_all, Y(0), Y(top), '%s  %s' % (T('dw_total'), L(top)))
    for z1, z2, key in ((0, d['outlet'], 'dw_outlet'), (d['outlet'], g['barrel_top'], 'dw_barrel'), (g['barrel_top'], top, 'dw_filter')):
        label = '%s %s' % (T(key), L(z2 - z1))
        vdim(c, x_chain, Y(z1), Y(z2), label, size=fit(label, F, 7, (z2 - z1) * k - 1 * mm, 4.5))
    # lower legs, ground to splice
    ext(c, X(-half_out), Y(d['splice']), x_leg - 1.5 * mm, Y(d['splice']))
    label = '%s %s' % (T('dw_splice'), L(d['splice']))
    vdim(c, x_leg, Y(0), Y(d['splice']), label, size=fit(label, F, 7, d['splice'] * k - 1 * mm, 4.5))
    # shell diameter
    yd = Y(g['barrel_bot'] + 0.62 * (g['barrel_top'] - g['barrel_bot']))
    label = 'Ø %s %s' % (L(s['ID']), T('dw_id'))
    c.setFillColor(white)
    tw = pdfmetrics.stringWidth(label, F, 7) + 2 * mm
    c.rect(cx - tw / 2, yd + 0.6 * mm, tw, 3.2 * mm, stroke=0, fill=1)
    hdim(c, X(-s['ID'] / 2), X(s['ID'] / 2), yd, label)
    # legs: centre to centre, then outside to outside
    for half, drop, key in ((half_cc, 7.5 * mm, 'dw_cc'), (half_out, 14.5 * mm, 'dw_out')):
        for sg in (-1, 1):
            ext(c, X(sg * half), Y(0) - 0.8 * mm, X(sg * half), gy - drop - 1.5 * mm)
        hdim(c, X(-half), X(half), gy - drop, '%s %s' % (T(key), L(2 * half)))
    c.setFillColor(NAVY)
    c.setFont(FB, 8)
    c.drawCentredString(cx, gy - 20 * mm, T('dw_elev', n=ELEV_SCALE))
    # balloons in a column to the right of the elevation, in height order so leaders do not cross
    at = points(s, v)
    items = sorted((k_ for k_ in BALLOONED if k_ not in ON_PLAN), key=lambda k_: -at[k_][2])
    xb = X(s['foot'] / 2) + 9 * mm
    ys, last = [], H
    for key in items:
        last = min(Y(at[key][2]), last - 7.5 * mm)
        ys.append(last)
    for key, yb in zip(items, ys):
        balloon(c, xb, yb, BALLOONED.index(key) + 1, X(at[key][0]), Y(at[key][2]))


def plan(c, s, v, cx, cy):
    k = mm / PLAN_SCALE
    X = lambda x: cx + x * k
    Y = lambda y: cy + y * k
    d = v['dims']
    R = d['leg_pcd'] / 2
    linework(c, v['plan'], X, Y)
    c.setDash([4, 1.5, 1, 1.5])
    c.setStrokeColor(NAVY)
    c.setLineWidth(0.5)
    c.circle(cx, cy, R * k, stroke=1, fill=0)
    c.setDash()
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):      # leg centres
        px, py = X(dx * R), Y(dy * R)
        c.line(px - 2 * mm, py, px + 2 * mm, py)
        c.line(px, py - 2 * mm, px, py + 2 * mm)
    # adjacent legs, aligned dimension below left
    off = 11 * mm / math.sqrt(2)
    a, b = (X(-R), Y(0)), (X(0), Y(-R))
    for p_ in (a, b):
        ext(c, p_[0], p_[1], p_[0] - off * 1.15, p_[1] - off * 1.15)
    a2, b2 = (a[0] - off, a[1] - off), (b[0] - off, b[1] - off)
    c.setStrokeColor(NAVY)
    c.setFillColor(NAVY)
    c.setLineWidth(0.5)
    c.line(a2[0], a2[1], b2[0], b2[1])
    arrow(c, a2[0], a2[1], 3 * math.pi / 4)
    arrow(c, b2[0], b2[1], -math.pi / 4)
    c.saveState()
    c.translate((a2[0] + b2[0]) / 2, (a2[1] + b2[1]) / 2)
    c.rotate(-45)
    c.setFont(F, 6.5)
    c.drawCentredString(0, -2.8 * mm, L(d['leg_adjacent']))
    c.restoreState()
    at = points(s, v)
    spots = {'prv': (-1, -0.2), 'mh': (1, 0.75), 'dav': (1, -0.75)}
    reach = (s['foot'] / 2) * k + 3 * mm
    for key, (sx, sy) in spots.items():
        balloon(c, cx + sx * reach * 0.92, cy + sy * reach, BALLOONED.index(key) + 1, X(at[key][0]), Y(at[key][1]))
    c.setFillColor(NAVY)
    base = cy - reach - 9 * mm
    c.setFont(FB, 8)
    c.drawCentredString(cx, base, T('dw_plan', n=PLAN_SCALE))
    c.setFont(F, 7)
    c.drawCentredString(cx, base - 3.6 * mm, '%s %s' % (T('dw_pcd'), L(d['leg_pcd'])))
    c.drawCentredString(cx, base - 7 * mm, '%s %s' % (T('dw_adj'), L(d['leg_adjacent'])))
    return base - 7 * mm


def equipment(c, x, y, width):
    c.setFillColor(NAVY)
    c.setFont(FB, 11)
    c.drawString(x, y, T('eq_title').upper())
    c.setFillColor(GOLD)
    c.rect(x, y - 1.8 * mm, 16 * mm, 0.8 * mm, stroke=0, fill=1)
    y -= 6.5 * mm

    def entry(key, number, y):
        if number:
            balloon(c, x + 2.8 * mm, y + 0.6 * mm, number, r=2.6 * mm)
        else:
            c.setFillColor(GOLD)
            c.rect(x + 2 * mm, y + 0.4 * mm, 1.4 * mm, 1.4 * mm, stroke=0, fill=1)
        tx = x + 7.5 * mm
        c.setFillColor(NAVY)
        c.setFont(FB, fit(T('e_' + key), FB, 8.2, width - 7.5 * mm))
        c.drawString(tx, y, T('e_' + key))
        c.setFillColor(GREY)
        c.setFont(F, 6.8)
        y -= 3 * mm
        for line in simpleSplit(T('f_' + key), F, 6.8, width - 7.5 * mm):
            c.drawString(tx, y, line)
            y -= 2.7 * mm
        return y - 1.9 * mm

    for n, key in enumerate(BALLOONED, 1):
        y = entry(key, n, y)
    c.setFillColor(NAVY)
    c.setFont(FB, 8.5)
    c.drawString(x, y - 0.5 * mm, T('dw_also'))
    y -= 5 * mm
    for key in NOT_SHOWN:
        y = entry(key, 0, y)
    return y


def watermark(c, width=50 * mm, strength=0.09):
    """Faint logo on the silo barrel in the elevation, so a copy of the drawing carries it."""
    height = width * 450 / 350
    c.saveState()
    c.setFillAlpha(strength)
    c.drawImage(LOGO, FRAME + 70 * mm - width / 2, FRAME + TITLE + (H - 2 * FRAME - TITLE - height) / 2,
                width=width, height=height, mask='auto')
    c.restoreState()


def views(code, ac=False):
    return json.load(open(os.path.join(IMG, '%s%s-views.json' % (code, '-ac' if ac else '')), encoding='utf8'))


def drawing(c, s, ac):
    v = views(s['code'], ac)
    s = dict(s, version='A–C' if ac else 'D', foot=s['ac']['foot'] if ac else s['foot'])
    border(c, s)
    gy = FRAME + TITLE + 33 * mm
    elevation(c, s, v, FRAME + 70 * mm, gy)
    col, width = FRAME + 125 * mm, 62 * mm
    low = plan(c, s, v, col + width / 2, H - FRAME - 38 * mm)
    equipment(c, col, low - 8 * mm, width)
    c.setFillColor(GREY)
    note = T('dw_discharge', v=L(v['dims']['discharge']))
    c.setFont(F, fit(note, F, 7.5, 118 * mm))
    c.drawString(FRAME + 4 * mm, FRAME + TITLE + 7 * mm, note)
    c.setFont(F, 7.5)
    c.drawString(FRAME + 4 * mm, FRAME + TITLE + 3 * mm, T('dw_units'))
    watermark(c)
    c.showPage()


# ---------------------------------------------------------------- data leaf
# core design codes; the codes they call up are not listed
CODES = [('ACI 313', 'k_aci313'), ('ASCE 7-16', 'k_asce7'), ('AISC 360-16', 'k_aisc'),
         ('EN 1991-4 (Eurocode 1)', 'k_1914'), ('EN 1993-4-1 (Eurocode 3)', 'k_19341')]
# wind and seismic inputs of the design workbooks, the same for every model
WIND_MS, IE = 80, 1.0                                      # ASCE 7-16: 3 s gust, Ie
SEISMIC = (("A–C", 0.55, 0.12, 0.055), ("D", 2.1, 0.7, 0.21))   # leg version, Ss, S1, agR (g)
EN_VB, EN_CO, EN_GI = 42, 1.0, 1.0                         # Eurocode: 10 min mean, orography, gamma I
PLATE = (6.35, 7.94, 6.35)           # mm: barrel, hopper, roof; the same on every model
PLATE_IN = '1/4" / 5/16" / 1/4"'
OUTLET_NB, OUTLET_IN = '250 / 300 mm', '10" / 12"'   # nominal, customer specified
FILL_NB, FILL_IN = '100 / 150 mm', '4" / 6"'


def table_data(s, dims):
    """Groups of (label, note under the label, metric lines, imperial line) for the two table columns."""
    sh = s['ship']

    def length(*v, mass=None):
        metric = ' × '.join(grp(x) for x in v) + ' mm'
        imp = ' × '.join(fi(x) for x in v)
        if mass:
            metric += ', %s kg' % grp(mass)
            imp += ', %s lb' % lb(mass)
        return [metric], '[%s]' % imp

    def row(label, value, note=''):
        return (T(label), note, value[0], value[1] if imperial() else '')

    def text(key):
        return ([T(key)], '')

    cuft = s['vol'] * 35.3147
    body = length(sh['length'], sh['width'])
    if sh.get('approx'):
        body = (['~ ' + body[0][0]], body[1])

    def barrels(label, metric, imp, count, note=''):
        """Second line: imperial / barrels on the English sheets, barrels alone elsewhere."""
        second = '[%s / %s bbl]' % (imp, grp(count)) if imperial() else '[%s bbl]' % grp(count)
        return (T(label), note, [metric], second)

    left = [
        ('g_cap', [barrels('r_cap', '%s t' % dec(s['rated']), '%s US tons' % dec(s['rated'] * 1.10231131), s['rated'] * 1000.0 / BBL_KG,
                           T('v_cap', rho=dec(s['rho'], 2))),
                   barrels('r_vol', '%s m³' % dec(s['vol']), '%s ft³' % grp(cuft), cuft / BBL_FT3)]),
        ('g_vessel', [row('r_id', length(s['ID'])),
                      row('r_outd', ([OUTLET_NB], '[%s]' % OUTLET_IN), T('v_custom')),
                      row('r_filld', ([FILL_NB], '[%s]' % FILL_IN), T('v_custom')),
                      row('r_plate', ([' / '.join(dec(t, 2) for t in PLATE) + ' mm'], '[%s]' % PLATE_IN), T('v_spec'))]),
        ('g_height', [row('r_outh', length(dims['outlet'])), row('r_disch', length(dims['discharge'])), row('r_total', length(s['H_total']))]),
    ]
    right = [
        ('g_supp', [(T('r_legs'), '', [str(s['legs'])], '')]),
        ('g_ship', [row('r_body', body), row('r_fr', text('v_fr')), row('r_er', text('v_er')), row('r_fd', text('v_fd'))]),
    ]
    return left, right


def version_table(c, x, y, width, s, split):
    """Everything that differs between the two leg versions, side by side."""
    ac = s['ac']
    d_ac, d_d = views(s['code'], True)['dims'], views(s['code'])['dims']

    def mm_(*v):
        return ' × '.join(grp(a) for a in v) + ' mm', '[%s]' % ' × '.join(fi(a) for a in v)

    def kg(v):
        return '%s kg' % grp(v), '[%s lb]' % lb(v)

    rows = [('f_foot', mm_(ac['foot']), mm_(s['foot'])),
            ('r_pcd', mm_(ac['pcd']), mm_(s['pcd'])),
            ('r_out', mm_(d_ac['leg_outside']), mm_(d_d['leg_outside'])),
            ('r_plan', mm_(*ac['plan']), mm_(*s['plan'])),
            ('f_mass', kg(ac['mass_kg']), kg(s['mass_kg'])),
            ('r_bodym', kg(ac['ship_mass_kg']), kg(s['ship']['mass_kg']))]
    lead, pad, head = 3.3 * mm, 1.4 * mm, 4.8 * mm
    col = (width - split) / 2
    c.setFillColor(NAVY)
    c.rect(x, y - head, width, head, stroke=0, fill=1)
    c.setFillColor(GOLD)
    c.setFont(FB, fit(T('ver_title').upper(), FB, 8.6, split - 3 * mm))
    c.drawString(x + 2 * mm, y - head + 1.6 * mm, T('ver_title').upper())
    c.setFont(FB, 8.6)
    for i, cell in enumerate(('SDC A–C', 'SDC D')):
        c.drawString(x + split + i * col, y - head + 1.6 * mm, cell)
    y -= head
    for k_, (label, *values) in enumerate(rows):
        rh = (2 if imperial() else 1) * lead + pad
        if k_ % 2 == 1:
            c.setFillColor(BAND)
            c.rect(x, y - rh, width, rh, stroke=0, fill=1)
        c.setFillColor(NAVY)
        c.setFont(F, fit(T(label), F, 8.8, split - 2.5 * mm))
        c.drawString(x + 2 * mm, y - pad / 2 - 2.75 * mm, T(label))
        for i, (metric, imp) in enumerate(values):
            cx, room = x + split + i * col, col - 1.5 * mm
            c.setFillColor(NAVY)
            c.setFont(FB, fit(metric, FB, 8.8, room))
            c.drawString(cx, y - pad / 2 - 2.75 * mm, metric)
            if imperial():
                c.setFillColor(GREY)
                c.setFont(F, fit(imp, F, 8.4, room))
                c.drawString(cx, y - pad / 2 - 2.75 * mm - lead, imp)
        y -= rh
    c.setStrokeColor(NAVY)
    c.setLineWidth(0.6)
    c.line(x, y, x + width, y)
    return y


def table_column(c, x, y, width, groups, split=36 * mm):
    """Grouped table; every value keeps imperial units on a line of their own."""
    lead, pad, head = 3.4 * mm, 1.5 * mm, 4.8 * mm
    for title, rows in groups:
        c.setFillColor(NAVY)
        c.rect(x, y - head, width, head, stroke=0, fill=1)
        c.setFillColor(GOLD)
        c.setFont(FB, 8.6)
        c.drawString(x + 2 * mm, y - head + 1.6 * mm, T(title).upper())
        y -= head
        for k_, (label, note, metric, imp) in enumerate(rows):
            labels = [(t, F, 8.8, NAVY) for t in simpleSplit(label, F, 8.8, split - 3 * mm)]
            labels += [(t, F, 7.4, GREY) for t in (simpleSplit(note, F, 7.4, split - 3 * mm) if note else [])]
            values = [(t, FB, 8.8, NAVY) for m_ in metric for t in simpleSplit(m_, FB, 8.8, width - split - 2 * mm)]
            if imp:
                values.append((imp, F, 8.4, GREY))
            rh = max(len(labels), len(values)) * lead + pad
            if k_ % 2 == 1:
                c.setFillColor(BAND)
                c.rect(x, y - rh, width, rh, stroke=0, fill=1)
            for lines, cx, room in ((labels, x + 2 * mm, split - 2.5 * mm), (values, x + split, width - split - 1.5 * mm)):
                yy = y - pad / 2 - 2.75 * mm
                for t, font, size, colour in lines:
                    c.setFillColor(colour)
                    c.setFont(font, fit(t, font, size, room))
                    c.drawString(cx, yy, t)
                    yy -= lead
            y -= rh
    c.setStrokeColor(NAVY)
    c.setLineWidth(0.6)
    c.line(x, y, x + width, y)
    return y


def speed(ms):
    return '%d m/s' % ms + (' [%d mph]' % round(ms * 2.236936) if imperial() else '')


def basis_table(c, x, y, width, title, wind, seismic, heading):
    """Wind block (one value, same for both leg versions), then seismic block with a sub-column per version.

    In the seismic block a value common to both versions spans the two sub-columns."""
    rh, head = 5.6 * mm, 6.2 * mm
    split = 42 * mm
    col = (width - split) / len(SEISMIC)
    base = 1.8 * mm

    def centred(text, font, size, left, room):
        c.setFont(font, fit(text, font, size, room - 2 * mm))
        c.drawCentredString(left + room / 2, y - rh + base, text)

    def divider():
        c.setStrokeColor(NAVY)
        c.setLineWidth(0.4)
        c.line(x + split + col, y, x + split + col, y - rh)

    def bar(label):
        c.setFillColor(BAND)
        c.rect(x, y - rh, width, rh, stroke=0, fill=1)
        c.setFillColor(NAVY)
        c.setFont(FB, fit(label, FB, 9, split - 3 * mm))
        c.drawString(x + 2 * mm, y - rh + base, label)
        c.setStrokeColor(NAVY)
        c.setLineWidth(0.6)
        c.line(x, y - rh, x + width, y - rh)

    def row(k_, label, value):
        if k_ % 2 == 1:
            c.setFillColor(BAND)
            c.rect(x, y - rh, width, rh, stroke=0, fill=1)
        c.setFillColor(GREY)
        c.setFont(F, fit(label, F, 9, split - 3 * mm))
        c.drawString(x + 2 * mm, y - rh + base, label)
        c.setFillColor(NAVY)
        if isinstance(value, str):
            centred(value, FB, 9, x + split, width - split)
        else:
            for i, v in enumerate(value):
                centred(v, FB, 9, x + split + i * col, col)
            divider()

    c.setFillColor(NAVY)
    c.rect(x, y - head, width, head, stroke=0, fill=1)
    c.setFillColor(GOLD)
    c.setFont(FB, fit(title, FB, 9.4, width - 4 * mm))
    c.drawString(x + 2 * mm, y - head + 2 * mm, title)
    y -= head
    bar(T('sec_wind').upper())
    y -= rh
    for k_, (label, value) in enumerate(wind):
        row(k_, label, value)
        y -= rh
    c.setStrokeColor(NAVY)
    c.setLineWidth(0.6)
    c.line(x, y, x + width, y)
    bar(T('sec_seis').upper())
    for i, version in enumerate(SEISMIC):
        centred(heading(version[0]), FB, 9, x + split + i * col, col)
    divider()
    y -= rh
    for k_, (label, value) in enumerate(seismic):
        row(k_, label, value)
        y -= rh
    c.setStrokeColor(NAVY)
    c.setLineWidth(0.6)
    c.line(x, y, x + width, y)
    return y


def design_basis(c, y):
    """Core codes, then the wind and seismic inputs of each code family and the limitation on them."""
    y = sec_title(c, y, T('code_title'))
    y = bullets(c, M, y, ['%s: %s' % (code, T(key)) for code, key in CODES], CW, 10, 5 * mm)
    y = sec_title(c, y - 2.2 * mm, T('dp_title'))
    gap = 4 * mm
    width = (CW - gap) / 2
    top = y + 2.5 * mm
    def num(v):
        return dec(v, len(('%g' % v).partition('.')[2]))

    asce_wind = [(T('t_vasce'), speed(WIND_MS)), (T('t_exp'), 'D'), (T('t_risk'), 'II')]
    asce_seis = [(T('t_ie'), dec(IE)), (T('t_class'), 'D'),
                 ('Ss', ['%s g' % num(ss) for _, ss, _, _ in SEISMIC]),
                 ('S1', ['%s g' % num(s1) for _, _, s1, _ in SEISMIC])]
    en_wind = [(T('t_vb'), speed(EN_VB)), (T('t_terr'), '0'), (T('t_co'), dec(EN_CO))]
    en_seis = [(T('t_gi'), '%s (II)' % dec(EN_GI)), (T('t_ground'), T('v_ground')),
               ('agR', ['%s g' % num(agr) for _, _, _, agr in SEISMIC])]
    y = min(basis_table(c, M, top, width, 'ASCE 7-16', asce_wind, asce_seis, 'SDC {}'.format),
            basis_table(c, M + width + gap, top, width, 'EN 1991-1-4 / EN 1998', en_wind, en_seis,
                        lambda v: T('leg_ver', v=v)))
    y -= 5.5 * mm
    c.setFillColor(NAVY)
    c.setFont(FB, fit(T('dp_fill'), FB, 9.2, CW))
    c.drawString(M, y, T('dp_fill'))
    y -= 5.7 * mm
    c.setFont(F, 9.2)
    for text in (T('dp_sdc'), T('dp_both'), T('dp_caveat')):
        for line in simpleSplit(text, F, 9.2, CW):
            c.drawString(M, y, line)
            y -= 4.2 * mm
        y -= 1.5 * mm
    return y


def page1(c, s):
    dims = views(s['code'])['dims']
    top = header(c, s)
    y = H - top - 5 * mm
    bw = (CW - 3 * 3 * mm) / 4
    bh = 20 * mm
    y -= bh
    boxes = [
        (T('f_cap'), '%s t' % dec(s['rated']),
         '[%s%s]' % ('%s US tons / ' % dec(s['rated'] * 1.10231131) if imperial() else '', bbl(s['rated']))),
        (T('f_ht'), Lm(s['H_total']), Lm_sub(s['H_total']) + T('f_ht_s')),
        (T('f_foot'), '%s / %s' % (Lm(s['ac']['foot']).rsplit(' ', 1)[0], Lm(s['foot'])), 'SDC A–C / SDC D'),
        (T('f_mass'), '%s / %s kg' % (grp(s['ac']['mass_kg']), grp(s['mass_kg'])), 'SDC A–C / SDC D'),
    ]
    for i, (a, b, sub_) in enumerate(boxes):
        fact_box(c, M + i * (bw + 3 * mm), y, bw, bh, a, b, sub_)
    y -= 7 * mm
    # technical data of this model, with its rendering beside it
    y = sec_title(c, y, T('td_title'), T('units_sub'))
    ir = ImageReader(os.path.join(IMG, '%s-render.png' % s['code']))
    iw, ih = ir.getSize()
    rh = 125 * mm
    rw = min(rh * iw / ih, 46 * mm)
    rh = rw * ih / iw
    width = CW - rw - 5 * mm
    c.drawImage(ir, M + CW - rw, y - 2 * mm - rh, width=rw, height=rh, mask='auto')
    left, right = table_data(s, dims)
    y = table_column(c, M, y + 2 * mm, width, left + right, split=52 * mm)
    y = version_table(c, M, y - 2 * mm, width, s, split=52 * mm)
    check_fit(y, s, 1)
    footer(c, s['code'], 1)
    c.showPage()


def check_fit(y, s, page):
    if y < 21 * mm:
        print('warning: page %d overruns the footer' % page, s['code'], LANG, round(y / mm, 1), file=sys.stderr)


def page2(c, s):
    top = header(c, s)
    y = H - top - 7 * mm
    y = sec_title(c, y, T('ft_title'))
    y = bullets(c, M, y, [T('c%d' % i) for i in (1, 2, 4, 6)], CW, 10, 5 * mm)
    y = sec_title(c, y - 2.2 * mm, T('ap_title'))
    y = bullets(c, M, y, [T('ap%d' % i) for i in range(1, 5)], CW, 10, 5 * mm)
    y = design_basis(c, y - 2.2 * mm)
    y = sec_title(c, y - 2.2 * mm, T('notes'))
    y = bullets(c, M, y, [T('n1'), T('n3'), T('n4')], CW, 10, 5 * mm)
    check_fit(y, s, 2)
    footer(c, s['code'], 2)
    c.showPage()


def out_name(code, lang):
    return 'Q2M-SILO-%s-data-sheet%s.pdf' % (code, '' if lang == 'en' else '-' + lang)


def build(code, lang):
    global LANG
    LANG = lang
    s = DATA[code]
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, out_name(code, lang))
    c = canvas.Canvas(path, pagesize=A4)
    c.setTitle('Q\u00b2 Machines | %s' % T('name', code=code))
    c.setAuthor('Q\u00b2 Machines')
    page1(c, s)
    page2(c, s)
    drawing(c, s, True)
    drawing(c, s, False)
    c.save()
    return path


def main():
    for lang in sys.argv[1:] or LANGS:
        for code in ORDER:
            print('ok', os.path.relpath(build(code, lang), ROOT))


if __name__ == '__main__':
    main()
