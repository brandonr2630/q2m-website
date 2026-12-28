#!/usr/bin/env python3
"""Isometric picture of the QD Type 1 weld-on hub, in the view of the bushing renders, from the size E figures in
products-data/qd/hubs.json. Seen from the pilot side, so the shoulder shows. One picture serves all sizes.
Counterbore of the tapped holes: scaled from the owner's drawing. Run by hand, then build-qd-images.js:
    python scripts/render-qd-hub.py        (needs numpy and Pillow)
"""
import json, os
import numpy as np
from PIL import Image

QD = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'products-data', 'qd')
h = json.load(open(os.path.join(QD, 'hubs.json'), encoding='utf-8'))['E']
D, P, B, W, SH, BC, CLEAR = (float(h[k]) for k in ('D', 'P', 'B', 'W', 'S', 'BC', 'clear'))
TAP, CBORE, CDEPTH = 0.5, 0.56, 0.75
SIZE, SS = 900, 2

# y: hub axis, 0 at the bushing side, W at the pilot end, which faces the viewer; x to the right on the picture, z up.
# The drawing shows the bushing side, so the clearance holes are mirrored here: 45 degrees to the other side of the tapped ones.
def parts(p):
    x, y, z = p[..., 0], p[..., 1], p[..., 2]
    r = np.hypot(x, z)
    slope = 1 / 32    # 3/4 in per ft on diameter
    shoulder = np.stack([r - D / 2, y - SH, -y])
    pilot = np.stack([r - P / 2, y - W, -y])
    body = np.where(shoulder.max(0) < pilot.max(0), shoulder, pilot)
    ids = np.where(shoulder.max(0) < pilot.max(0), 0, 3) + body.argmax(0)
    cut = [((B / 2 - slope * y) - r) / np.hypot(1, slope)]
    for a, dia in [(90, 0), (210, 0), (330, 0), (135, CLEAR), (255, CLEAR), (15, CLEAR)]:
        t = np.radians(a)
        q = np.hypot(x - BC / 2 * np.cos(t), z - BC / 2 * np.sin(t))
        if dia: cut.append(dia / 2 - q)
        else: cut.append(np.maximum(TAP / 2 - q, np.minimum(CBORE / 2 - q, y - (W - CDEPTH))))
    cut = np.stack(cut)
    d, c = body.max(0), cut.max(0)
    return np.maximum(d, c), np.where(c > d, 10 + cut.argmax(0), ids)

n = SIZE * SS
right, up, eye = np.array([1, -1, 0]) / 2 ** .5, np.array([-1, -1, 2]) / 6 ** .5, np.array([1, 1, 1]) / 3 ** .5
centre = np.array([0, W / 2, 0])
span = D * 1.13
u, v = np.meshgrid((np.arange(n) + .5) / n - .5, .5 - (np.arange(n) + .5) / n)
o = centre + (u[..., None] * right + v[..., None] * up) * span + eye * D
o = o.reshape(-1, 3); t = np.zeros(len(o)); live = np.arange(len(o)); hit = np.zeros(len(o), bool)
for _ in range(260):
    d, _i = parts(o[live] - eye * t[live, None])
    t[live] += d * .9
    done = d < 4e-4
    hit[live[done]] = True
    live = live[~done & (t[live] < 2.2 * D)]
    if not len(live): break
p = o[hit] - eye * t[hit, None]
e = 1e-3
nrm = np.stack([parts(p + e * a)[0] - parts(p - e * a)[0] for a in np.eye(3)], -1)
nrm /= np.linalg.norm(nrm, axis=-1, keepdims=True) + 1e-9
ident = np.full(len(o), -1); ident[hit] = parts(p)[1]
def light(d, k): d = np.array(d, float); return np.clip(nrm @ (d / np.linalg.norm(d)), 0, 1) ** k
shade = .30 + .34 * light([.3, 1, .6], 1) + .26 * light([1, .2, .8], 2) + .30 * light([1, .1, .55], 24) + .10 * light([-.4, .3, 1], 6)
img = np.ones((n * n, 3)) * 255.
img[hit] = np.clip(shade, 0, 1)[:, None] * np.array([204, 212, 222])
img = img.reshape(n, n, 3); ident = ident.reshape(n, n)
edge = np.zeros((n, n), bool)
for ax in (0, 1):
    diff = np.diff(ident, axis=ax) != 0
    edge |= np.pad(diff, [(0, 1), (0, 0)] if ax == 0 else [(0, 0), (0, 1)]) | np.pad(diff, [(1, 0), (0, 0)] if ax == 0 else [(0, 0), (1, 0)])
img[edge] = (28, 34, 42)
Image.fromarray(img.astype(np.uint8)).resize((SIZE, SIZE), Image.LANCZOS).save(os.path.join(QD, 'type-1-hub-render.png'), optimize=True)
