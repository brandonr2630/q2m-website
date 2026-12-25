"""Build the Q2M QD Type E weld-on hub data sheet (English).

SUPERSEDED 2026-12-24: the site now has the owner's own Type E hub sheet (see import-qd-sheets.py); running this overwrites it.

Run:  python3 scripts/build-qd-hub-datasheet.py   (needs reportlab and the Liberation Sans Narrow font)
Artwork in products-data/qd/ (hub-drawing.png, hub-render.png) comes from the owner's FreeCAD model QD-E_HUB.
"""
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor,white
from reportlab.lib.utils import simpleSplit
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
import glob,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D=os.path.join(R,'scripts','products-data','qd')
fd=[g for g in glob.glob('/usr/share/fonts/**/LiberationSansNarrow-Regular.ttf',recursive=True)][0]
pdfmetrics.registerFont(TTFont('N',fd)); pdfmetrics.registerFont(TTFont('NB',fd.replace('Regular','Bold')))
B=HexColor('#1C4286');Y=HexColor('#F5C500');G=HexColor('#555555');Z=HexColor('#F4F3EF')
W,H=A4;M=14*mm;CW=W-2*M
c=canvas.Canvas(os.path.join(R,'assets','products','qd-bushings','datasheets','Q2M-QD-Hub-Type-E-data-sheet.pdf'),pagesize=A4)
c.setTitle('Q2M QD Weld-On Hub - Type E - Product Data Sheet');c.setAuthor('Q2 Machines')
def t(x,y,s,f='N',z=9,col=B,al='l'):
    c.setFont(f,z);c.setFillColor(col);{'l':c.drawString,'r':c.drawRightString,'c':c.drawCentredString}[al](x,y,s)
b=34*mm
c.setFillColor(B);c.rect(0,H-b,W,b,0,1);c.setFillColor(Y);c.rect(0,H-b-2.2*mm,W,2.2*mm,0,1)
lh=b-6*mm;lw=lh*350/450
c.setFillColor(white);c.roundRect(M-1*mm,H-b+2*mm,lw+2*mm,lh+2*mm,2*mm,0,1)
c.drawImage(os.path.join(R,'assets','branding','Q2M_Logo.png'),M,H-b+3*mm,lw,lh,mask='auto')
x=M+lw+7*mm
t(x,H-13*mm,'PRODUCT DATA SHEET','NB',11,Y);t(x,H-23*mm,'Q2M QD Weld-On Hub, Type E','NB',25,white);t(x,H-30.5*mm,'for QD Type E bushings, 7/8 in to 3-1/2 in bore  |  designed, built and supported by Q2 Machines','N',11,white)
def sec(y,s,sub=''):
    t(M,y,s,'NB',13);c.setFillColor(Y);c.rect(M,y-2.4*mm,18*mm,1*mm,0,1)
    if sub:t(M+pdfmetrics.stringWidth(s,'NB',13)+4*mm,y,sub,'N',9,G)
y=H-b-10*mm;sec(y,'DIMENSIONS','letters refer to the table below')
vw=118*mm;vh=vw*1757/2812
c.drawImage(os.path.join(D,'hub-drawing.png'),M,y-6*mm-vh,vw,vh);r=60*mm
c.drawImage(os.path.join(D,'hub-render.png'),W-M-r,y-10*mm-r,r,r)
yb=y-6*mm-vh-3*mm
t(M+36*mm,yb,'View on bushing side','N',9,G,'c');t(M+97*mm,yb,'Section through bolt hole','N',9,G,'c')
y=yb-10*mm;sec(y,'CHARACTERISTICS')
def table(x,y,w,cols,head,rows,rh=5.6*mm):
    c.setFillColor(B);c.rect(x,y-rh,w,rh,0,1)
    for (cx,al),h in zip(cols,head):t(x+cx,y-rh+1.8*mm,h,'NB',8.6,Y,al)
    y-=rh
    for i,row in enumerate(rows):
        if i%2:c.setFillColor(Z);c.rect(x,y-rh,w,rh,0,1)
        for k,((cx,al),v) in enumerate(zip(cols,row)):
            t(x+cx,y-rh+1.8*mm,v,'NB' if (k==0 and len(row)==4) or (len(row)==4 and k==2) or (len(row)==2 and k==1) else 'N',8.8,B,al)
        y-=rh
    c.setStrokeColor(B);c.setLineWidth(.7);c.line(x,y,x+w,y);return y
top=y-6*mm;w1=78*mm;w2=CW-w1-5*mm
table(M,top,w1,[(2*mm,'l'),(13*mm,'l'),(w1-17*mm,'r'),(w1-2*mm,'r')],['Ref','Dimension','in','mm'],[(a,n,'%.3f'%v,'%.1f'%(v*25.4+1e-9)) for a,n,v in[
 ('A','Flange thickness',.325),('B','Bore, large end',3.83),('C','Bore, small end',3.7284375),('D','Flange diameter',6.25),('P','Body diameter',6.0),('L','Overall length',1.625),('BC','Bolt circle',5.0)]]+[('','Weight, calculated for steel','7.9 lb','3.6 kg')])
e=table(M+w1+5*mm,top,w2,[(2*mm,'l'),(33*mm,'l')],['Feature','Specification'],[
 ('Type','Weld-on hub for QD Type E bushings'),('Material','ASTM A36 steel'),('Taper','3/4 in per ft on diameter (1.79° per side)'),('Bolt holes','3 off 1/2-13 UNC, tapped through, equally spaced'),
 ('Pull-up bolts','3 off 1/2-13 UNC x 2-3/4 in'),('Bolt tightening','60 ft-lb (81 Nm), dry'),('Flange-to-hub gap','About 5/16 in (8 mm) before tightening'),('Torque capacity','On application')])
y=e-10*mm;sec(y,'APPLICATIONS')
def bul(y,items):
    for s in items:
        L=simpleSplit(s,'N',9.6,CW-5*mm)
        c.setFillColor(Y);c.rect(M,y+.5*mm,1.6*mm,1.6*mm,0,1)
        for q in L:t(M+4.5*mm,y,q,'N',9.6);y-=4.7*mm
    return y
y=bul(y-8*mm,['Conveyor pulleys: the body locates in the end disc and is welded in place','Fabricated sprockets, sheaves, drums and other parts that take a QD Type E bushing'])
y-=5*mm;sec(y,'NOTES')
y=bul(y-8*mm,['Fit the bushing from the flange side, where the bore is largest.','Finish the taper after welding, and check it for even contact along its full length.','Do not lubricate the taper, bore or bolts. Tighten bolts evenly and do not close the flange-to-hub gap.','Weld size depends on the pulley or part design and its loads.','Dimensions are for selection. Confirm mating bushing, shaft and end disc sizes before ordering.','To order, give the hub type and quantity.  WhatsApp +1 (868) 292-5214  |  qhub@q2m.io'])
assert y>21*mm,'notes overrun the footer'
c.setStrokeColor(HexColor('#D9D9D9'));c.setLineWidth(.5);c.line(M,20*mm,W-M,20*mm)
t(M,15*mm,'Q2 Machines','NB',9);t(M,11*mm,'71 Warren Road, Bejucal, Cunupia, Trinidad  |  +1 (868) 230-9702  |  qhub@q2m.io  |  www.q2m.io','N',8.5,G);t(W-M,15*mm,'QD Hub E','N',8.5,G,'r')
c.save()
