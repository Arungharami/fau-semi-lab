from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.lib.colors import HexColor
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing
from reportlab.graphics import renderPDF
from pathlib import Path
from io import BytesIO
from reportlab.lib.utils import ImageReader
from PIL import Image
import json,fitz
html=Path('index.html').read_text(encoding='utf-8')
decoder=json.JSONDecoder()
obj=decoder.raw_decode(html.split('const {data,src}=',1)[1])[0]
media=decoder.raw_decode(html.split('const media=',1)[1])[0]
photos=decoder.raw_decode(html.split('const photographs=',1)[1])[0]
D=obj['data']
M=[media[d['id']] for d in D]
out=Path('catalogs')
out.mkdir(exist_ok=True)
assert len(D)==11 and sum(d['qty'] for d in D)==18
assert round(sum(d['qty']*d['cost'] for d in D),2)==763250.21, 'Revise printed totals before publishing'
N='#0A2543';T='#006B6A';W='#ffffff';B='#095B8F';G='#394F65';F='#EAF2F8';A='#9D4516'
site='https://fau-semi-lab-planner.vercel.app/'
groups={'P':'Advanced packaging','I':'Heterogeneous integration','T':'Testing and reliability'}
def cash(n):return f'${n:,.2f}' if n%1 else f'${n:,.0f}'
def clean(s):return s.replace('−','-').replace('→',' to ')
def tx(x,y,s,size=10,col=N,b=False,right=False):
 s=clean(s);font='Helvetica-Bold' if b else 'Helvetica'
 w=stringWidth(s,font,size)
 assert (x-w>=0 if right else x+w<610),(x,w,s)
 c.setFillColor(HexColor(col));c.setFont(font,size)
 (c.drawRightString if right else c.drawString)(x,792-y,s)
 return w
def box(x,y,w,h,col):
 c.setFillColor(HexColor(col));c.rect(x,792-y-h,w,h,fill=1,stroke=0)
def para(x,y,s,w,size=10.5,col=G,h=14):
 line=''
 for word in clean(s).split():
  if stringWidth(line+' '+word,'Helvetica',size)>w:
   tx(x,y,line,size,col);y+=h;line=''
  line=(line+' '+word).strip()
 tx(x,y,line,size,col);return y+h
def link(x,y,t,u,sz=10):
 w=tx(x,y,t,sz,B,True);box(x,y+2,w,.5,B);c.linkURL(u,(x,792-y-4,x+w,792-y+sz),thickness=0)
def top(section,n):
 box(0,0,612,6,T);tx(36,32,'CHIP DESIGN HUB    /    EQUIPMENT PROPOSAL',9,T,True)
 tx(576,32,section.upper(),9,G,True,True)
 box(36,750,540,.75,'#CEDCE9')
 tx(36,768,'FAU planning proposal   /   16 December 2026   /   Baseline USD   /   Faculty review pending',8.6,G)
 tx(576,768,n,9,N,True,True)
def qr(url):
 q=QrCodeWidget(url,barHeight=79,barWidth=79,barLevel='M')
 dr=Drawing(79,79);dr.add(q);renderPDF.draw(dr,c,484,792-606-79)
 c.linkURL(url,(484,792-685,563,792-606),thickness=0)
def cover():
 top('Phase 1    /    Machine catalog','1   /   12')
 tx(36,75,'Semiconductor equipment catalog',27,N,True)
 para(36,102,'Use the machine name to open its planning sheet. Each page links to a technical document, a YouTube reference and the supplier. The video QR codes work with a printed copy.',540,11.2,G,15)
 box(36,143,540,64,N)
 for x,h,val in [(48,'MACHINE TYPES','11'),(176,'UNITS','18'),(274,'EQUIPMENT TOTAL','$763,250.21'),(433,'FEDERAL AWARD','$1,031,000')]:
  tx(x,164,h,8.6,'#9BDFDF',True);tx(x,192,val,18,W,True)
 y=237
 for k,g in groups.items():
  box(36,y-16,540,24,F);tx(46,y,g,11,T,True);tx(387,y,'Quantity',9,G,True,True);tx(473,y,'Unit price',9,G,True,True);tx(564,y,'Line total',9,G,True,True);y+=24
  for i,d in enumerate(D):
   if d['id'][0]!=k: continue
   tx(46,y,d['id'],9,T,True);w=tx(73,y,d['name'],10.6,B,True);tx(73,y+12,d['model'],9,G)
   c.linkRect('',d['id'],(40,792-y-14,350,792-y+10),relative=0,thickness=0)
   for x,v in [(387,str(d['qty'])),(473,cash(d['cost'])),(564,cash(d['cost']*d['qty']))]:tx(x,y+4,v,10,N,False,True)
   y+=30
  y+=7
 box(36,657,540,60,F);para(48,675,'The six listed prices total $60,250.21. Estimates and an allowance account for $703,000. Installation and operating costs are separate. Confirm configuration, delivery, support and campus purchasing requirements before ordering.',516,10,G,13)
 link(36,737,'Open interactive catalog',site+'#catalog');link(225,737,'Federal award',obj['src']['award']);link(395,737,'FAU Procurement',obj['src']['buy'])
 c.showPage()
def page(i,allpages=False):
 d,m=D[i],M[i];id=d['id'];assert id==m['id']
 c.bookmarkPage(id);c.addOutlineEntry(id+'   '+d['name'],id)
 top(groups[id[0]],str(i+2)+'   /   12' if allpages else id+'   /   1 of 1')
 tx(36,72,id+'    '+d['name'],23,N,True);tx(36,94,d['model'],13,T,True)
 photo=photos[id]
 # Embed a print-size thumbnail. The site links to the larger original.
 stream=BytesIO()
 with Image.open(photo['local']) as thumb:
  thumb.thumbnail((390,186),Image.Resampling.LANCZOS)
  thumb.save(stream,'JPEG',quality=85)
 stream.seek(0)
 c.drawImage(ImageReader(stream),446,792-103,130,62,preserveAspectRatio=True,anchor='c')
 c.linkURL(photo['page'],(446,792-103,576,792-41),thickness=0)
 label='Photo from '+photo['author']+('  /  '+photo['scope'] if photo.get('scope') else '')
 link(36,463,label,photo['page'],8.5)
 box(36,112,540,48,N)
 for x,h,val in [(48,'UNIT PRICE',cash(d['cost'])),(181,'QUANTITY',str(d['qty'])),(287,'LINE TOTAL',cash(d['qty']*d['cost'])),(439,'PRICE BASIS',d['kind'])]:
  tx(x,128,h,8.5,'#A1E3E9',True);tx(x,149,val,14,W,True)
 tx(36,181,m['specs'].replace(' | ','   /   '),10.3,T,True)
 y=204
 for t,s in [('How it works',m['how']),('Input',m['input']),('Output',m['output']),('Why buy it',d['why']),('FAU benefit',d['fau']),('Student work',d['student']),('Supplier check',d['acceptance']),('Price evidence',d['basis'])]:
  tx(36,y,t,10,N,True);y=para(133,y,s,442,10.1,G,13.4)+8
 assert y<464,(id,y)
 link(36,485,d['vendor']+(' specifications' if id=='P1' else ' supplier page'),d['url'])
 if d['ref']:link(248,485,'Pricing reference',d['ref'])
 link(426,485,'Online machine page',site+'#machine-'+id)
 box(36,502,540,83,F);link(48,522,m['doc']+'  /  PDF',m['pdf'],11)
 tx(48,541,m['publisher'],10,N,True)
 para(48,558,m['scope'],512,9.8,G,12)
 box(36,598,540,95,'#F1F6F6')
 yt='https://www.youtube.com/watch?v='+m['vid']
 link(48,619,'YouTube  /  '+m['title'],yt,10.6);qr(yt)
 tx(48,637,m['channel']+'   /   '+m['match'],10,T if m['match']=='Exact model' else A,True)
 para(48,655,m['note'],413,9.7,G,12)
 tx(36,714,'Review question',10,T,True);para(136,714,m['question'],440,10,G,13)
 c.showPage()

for i in range(-1,len(D)):
 path=out/(D[i]['id']+'.pdf' if i>=0 else 'FAU-Machine-Catalog.pdf')
 c=Canvas(str(path),pagesize=(612,792),pageCompression=1,invariant=1)
 c.setTitle('FAU equipment proposal | '+(D[i]['model'] if i>=0 else 'Machine catalog'))
 if i<0:
  cover()
  for j in range(len(D)):page(j,True)
 else:page(i)
 c.save()
 doc=fitz.open(path)
 assert len(doc)==(12 if i<0 else 1)
 for j,p in enumerate(doc):
  if i<0 and j==0: assert len(p.get_links())==14
  else:
   idx=i if i>=0 else j-1
   assert D[idx]['model'] in p.get_text()
   assert len(p.get_images())==1
   assert photos[D[idx]['id']]['page'] in [l.get('uri','') for l in p.get_links()]
   links=[l.get('uri','') for l in p.get_links()]
   assert M[idx]['pdf'] in links and any(M[idx]['vid'] in u for u in links)

print('12 PDFs validated')
