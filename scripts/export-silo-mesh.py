"""Exports the Q2M 6010 silo CAD model to the light mesh used by the 3D cutaway on the Silos page.

Run with FreeCAD's own Python (reads the part files, never saves them):
  $env:PYTHONPATH = 'C:\\Program Files\\FreeCAD 1.1\\bin;C:\\Program Files\\FreeCAD 1.1\\lib'
  & 'C:\\Program Files\\FreeCAD 1.1\\bin\\python.exe' export-silo-mesh.py <folder with the 6010 PART files>

Output: ../assets/products/silos/silo-6010.js, loaded by a script tag like three.js (no fetch):
  window.Q2M_SILO_MESH = { groups: [{ g, p, i }] } where p is base64 int16 xyz (mm, CAD axes, Z up,
  z = 0 at the bottom of the barrel) and i is base64 uint32 triangle indices.
This is a visual mesh only: coarse tessellation, small hardware dropped. It is public once deployed.
"""
import array
import base64
import glob
import json
import os
import sys

import FreeCAD
import MeshPart

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'products', 'silos', 'silo-6010.js')

# part name -> colour group ('shell' is cut open in the viewer). Parts not listed are left out.
GROUPS = {
    'Shell': 'shell', 'Cone Access Door': 'shell', 'Roof Cover + Framing': 'roof', 'Lifting Lugs': 'roof',
    'Legs Upper': 'frame', 'Legs Lower': 'frame', 'Leg Bracing': 'frame', 'Leg Pads + Cone Gussets': 'frame',
    'Guardrail + Gate': 'safety', 'Ladder + Cage + Fall Protection': 'safety', 'Davit Socket': 'safety',
    'Cartridge Filter': 'filter', 'Outlet Spools + Valve': 'valve', 'Pressure Relief Valve': 'relief',
    'Manhole': 'frame', 'Fill Line': 'fill',
}
MIN_SIZE = 70.0        # mm: solids smaller than this in every direction (bolts, washers) are skipped
LINEAR, ANGULAR = 28.0, 1.0
SMOOTH = {'shell': (4.0, 0.22), 'roof': (10.0, 0.35)}   # large round surfaces need finer facets


def solids(doc):
    for obj in doc.Objects:
        if obj.TypeId != 'Part::Feature' or obj.Shape.isNull():
            continue
        shape = obj.Shape.copy()
        parent = obj.getParentGeoFeatureGroup()
        if parent is not None:
            shape.Placement = parent.getGlobalPlacement().multiply(shape.Placement)
        for piece in (shape.Solids or [shape]):
            box = piece.BoundBox
            if max(box.XLength, box.YLength, box.ZLength) >= MIN_SIZE:
                yield piece


def main():
    meshes = {}
    for path in sorted(glob.glob(os.path.join(SRC, '*_PART_*.FCStd'))):
        name = path.split(' Silo ', 1)[1].rsplit(' Rev', 1)[0]
        if name not in GROUPS:
            print('skip', name)
            continue
        doc = FreeCAD.openDocument(path)
        points, tris = meshes.setdefault(GROUPS[name], ([], []))
        before = len(tris)
        box = None
        linear, angular = SMOOTH.get(GROUPS[name], (LINEAR, ANGULAR))
        for piece in solids(doc):
            mesh = MeshPart.meshFromShape(Shape=piece, LinearDeflection=linear, AngularDeflection=angular, Relative=False)
            pts, faces = mesh.Topology
            base = len(points)
            points.extend((p.x, p.y, p.z) for p in pts)
            tris.extend((base + a, base + b, base + c) for a, b, c in faces)
            if box is None:
                box = piece.BoundBox
            else:
                box.add(piece.BoundBox)
        print('%-34s %7d triangles  x %.0f..%.0f  y %.0f..%.0f  z %.0f..%.0f' % (
            name, len(tris) - before, box.XMin, box.XMax, box.YMin, box.YMax, box.ZMin, box.ZMax))
        FreeCAD.closeDocument(doc.Name)

    b64 = lambda a: base64.b64encode(a.tobytes()).decode()
    groups = [{'g': group,
               'p': b64(array.array('h', (int(round(v)) for p in points for v in p))),
               'i': b64(array.array('I', (i for t in tris for i in t)))}
              for group, (points, tris) in sorted(meshes.items())]
    with open(OUT, 'w', newline='\n') as out:
        out.write('/* Q2M 6010 silo, visual mesh only. Built by scripts/export-silo-mesh.py. */\n')
        out.write('window.Q2M_SILO_MESH=' + json.dumps({'groups': groups}, separators=(',', ':')) + ';\n')
    print('wrote', os.path.normpath(OUT), os.path.getsize(OUT), 'bytes,', sum(len(t) for _, t in meshes.values()), 'triangles')

main()
