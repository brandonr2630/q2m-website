"""Projects each silo's CAD parts into the elevation and plan linework used on the data sheets.

Run with FreeCAD's own Python (reads the part files, never saves them):
  $env:PYTHONPATH = 'C:\\Program Files\\FreeCAD 1.1\\bin;C:\\Program Files\\FreeCAD 1.1\\lib'
  & 'C:\\Program Files\\FreeCAD 1.1\\bin\\python.exe' export-silo-views.py <SILOS folder> [--ac] [size ...]

--ac reads the lighter SDC A-C legs from <size>/SDC A-C and writes <size>-ac-views.json.
Output: products-data/silos/<size>-views.json (mm; elevation x/z with z = 0 at grade, plan x/y).
Visible edges only; bolts, anchors and the raft are left out.
"""
import glob
import json
import math
import os
import sys

import FreeCAD
import Part
import TechDraw

SRC = sys.argv[1]
AC = '--ac' in sys.argv
SIZES = [a for a in sys.argv[2:] if a != '--ac'] or ['4008', '4010', '5008', '6008', '6010', '8010', '10012']
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'products-data', 'silos')

PARTS = ['Shell', 'Cone Access Door', 'Roof Cover + Framing', 'Lifting Lugs', 'Legs Upper', 'Legs Lower',
         'Leg Bracing', 'Leg Pads + Cone Gussets', 'Guardrail + Gate', 'Ladder + Cage + Fall Protection',
         'Davit Socket', 'Cartridge Filter', 'Outlet Spools + Valve', 'Pressure Relief Valve', 'Manhole', 'Fill Line']
MIN_SIZE = 70.0   # mm: solids smaller than this in every direction (bolts, washers) are skipped


def features(path):
    """(label, shape in assembly coordinates) of every solid feature in a part file."""
    doc = FreeCAD.openDocument(path)
    out = []
    for obj in doc.Objects:
        if obj.TypeId != 'Part::Feature' or obj.Shape.isNull():
            continue
        shape = obj.Shape.copy()
        parent = obj.getParentGeoFeatureGroup()
        if parent is not None:
            shape.Placement = parent.getGlobalPlacement().multiply(shape.Placement)
        box = shape.BoundBox
        if max(box.XLength, box.YLength, box.ZLength) >= MIN_SIZE:
            out.append((obj.Label, shape))
    FreeCAD.closeDocument(doc.Name)
    return out


def moved(shape, *matrices):
    """Rigid move that keeps the surface types (a B-spline conversion fails on some tori)."""
    out = shape.copy()
    for m in matrices:
        out.transformShape(m, True)
    return out


def project(shapes):
    """Visible edges seen from +Z, as polylines in x/y."""
    result = TechDraw.projectEx(Part.makeCompound(shapes), FreeCAD.Vector(0, 0, 1))
    lines = []
    for group in (result[0], result[1], result[3]):        # sharp, smooth and outline edges
        if group is None or group.isNull():
            continue
        for edge in group.Edges:
            if edge.Length < 12:
                continue
            pts = edge.discretize(Deflection=6.0)
            lines.append([v for p in pts for v in (round(p.x), round(p.y))])
    return lines


def box_of(shapes):
    box = FreeCAD.BoundBox(shapes[0].BoundBox)
    for s in shapes[1:]:
        box.add(s.BoundBox)
    return box


def export(size):
    folder = os.path.join(SRC, size, 'SDC A-C') if AC else os.path.join(SRC, size)
    model = sorted(glob.glob(os.path.join(folder, '*model.json')))[-1]      # newest revision
    rev = model.rsplit(' Rev ', 1)[1].split()[0]
    model = json.load(open(model))
    grade = model['grade_z']
    parts = {}
    for name in PARTS:
        path, = glob.glob(os.path.join(folder, '*_PART_*Silo %s Rev %s.FCStd' % (name, rev)))
        parts[name] = features(path)
    shapes = [s for name in PARTS for _, s in parts[name]]

    lift = FreeCAD.Matrix()
    lift.move(FreeCAD.Vector(0, 0, -grade))                 # z = 0 at grade
    stand = FreeCAD.Matrix()
    stand.rotateX(-math.pi / 2)                             # (x, y, z) -> (x, z, -y): seen from the -Y side
    front = project([moved(s, lift, stand) for s in shapes])
    plan = project(shapes)

    def centre(part, pick=None):
        found = [s for label, s in parts[part] if pick is None or pick(label, s)]
        b = box_of(found or [s for _, s in parts[part]])
        return [round(b.Center.x), round(b.Center.y), round(b.Center.z - grade)]

    def biggest(part):
        s = max((s for _, s in parts[part]), key=lambda s: s.BoundBox.DiagonalLength)
        b = s.BoundBox
        return [round(b.Center.x), round(b.Center.y), round(b.Center.z - grade)]

    outlet = box_of([s for _, s in parts['Outlet Spools + Valve']])
    lower = box_of([s for _, s in parts['Legs Lower']])
    plate = box_of([s for label, s in parts['Legs Lower'] if label.startswith('Lower end plate 0 deg')])
    data = {
        'size': size,
        'dims': {
            'outlet': round(outlet.ZMax - grade),           # cone outlet flange
            'discharge': round(outlet.ZMin - grade),        # bottom flange below the valve
            'splice': round(lower.ZMax - grade),            # top of the lower legs
            'leg_outside': round(2 * plate.XMax),           # across opposite leg flanges
            'leg_pcd': round(2 * model['R_leg']),
            'leg_adjacent': round(model['R_leg'] * math.sqrt(2)),
        },
        'at': {
            'filt': biggest('Cartridge Filter'), 'prv': centre('Pressure Relief Valve'), 'mh': centre('Manhole'),
            'dav': centre('Davit Socket'), 'rail': biggest('Guardrail + Gate'),
            'lad': biggest('Ladder + Cage + Fall Protection'), 'lug': centre('Lifting Lugs'),
            'fill': biggest('Fill Line'), 'door': centre('Cone Access Door'),
            'bfv': centre('Outlet Spools + Valve', lambda label, s: 'valve' in label.lower()),
        },
        'boxes': {name: [round(v) for v in (b.XMin, b.XMax, b.YMin, b.YMax, b.ZMin - grade, b.ZMax - grade)]
                  for name, b in ((n, box_of([s for _, s in parts[n]])) for n in PARTS)},
        'front': front,
        'plan': plan,
    }
    path = os.path.join(OUT, '%s%s-views.json' % (size, '-ac' if AC else ''))
    with open(path, 'w', newline='\n') as out:
        json.dump(data, out, separators=(',', ':'))
    xs = [v for line in front for v in line[0::2]]
    ys = [v for line in front for v in line[1::2]]
    print(size, data['dims'], 'front %d lines x %d..%d y %d..%d, plan %d lines, %d bytes' % (
        len(front), min(xs), max(xs), min(ys), max(ys), len(plan), os.path.getsize(path)), flush=True)
    if size == '6010' and not AC:
        for name, box in data['boxes'].items():
            print('  ', name, box)
        print('   at', data['at'])


for code in SIZES:
    export(code)
