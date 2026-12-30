"""Import the owner's DCP-Basic data sheet and pictures for the website.

Run:  python scripts/import-dcp-sheet.py "<LAB EQUIP/DCP/Product Data Sheets folder>"   (needs pymupdf)
then: cd scripts && node build-dcp-images.js && npm run build-all && node verify-products.js

Copies the PDF and the pictures unedited and takes the dimension drawing (letters only) from the PDF.
The figures and texts on the page are typed in products-geotech.js: compare them when the sheet changes.
"""
import os, shutil, sys
import pymupdf

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(R, 'scripts', 'products-data', 'dcp')
OUT = os.path.join(R, 'assets', 'products', 'dcp', 'datasheets')
PDF = 'Q2M-DCP-Basic-data-sheet.pdf'
PICTURES = ['kit-with-extension', 'full-unit', 'hammer-and-handle', 'anvil-and-pin', 'extension-joint', 'cone-tip-and-depth-rings']

src = sys.argv[1]
os.makedirs(DATA, exist_ok=True)
os.makedirs(OUT, exist_ok=True)
shutil.copyfile(os.path.join(src, PDF), os.path.join(OUT, PDF))
for p in PICTURES:
    shutil.copyfile(os.path.join(src, f'Q2M-DCP-Basic-{p}.webp'), os.path.join(DATA, f'{p}.webp'))
page = pymupdf.open(os.path.join(src, PDF))[0]
# Between the heading and the pictures below the drawing
clip = pymupdf.Rect(46, 146, page.rect.width - 46, 208)
page.get_pixmap(dpi=300, clip=clip).save(os.path.join(DATA, 'drawing.png'))
