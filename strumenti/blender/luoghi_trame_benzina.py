# Scritte del distributore: insegna alta coi prezzi, faccia dell'erogatore, colonnina automatica (senza marchi veri)
from PIL import Image,ImageDraw,ImageFont
O='/opt/lavoro/luoghi/trame/'; F=lambda n,b=1:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%('-Bold' if b else ''),n)
im=Image.new('RGB',(1024,1024),(238,239,236)); d=ImageDraw.Draw(im)
def t(x,y,s,n,c,b=1,a='mm'): d.text((x,y),s,font=F(n,b),fill=c,anchor=a)
BLU=(26,44,84); t(512,100,'CARBURANTI',138,BLU); [d.rectangle([40,196+i*16,984,203+i*16],fill=BLU) for i in range(2)]
for i,(n,p) in enumerate((('BENZINA','1,789'),('GASOLIO','1,689'))): # prezzi a luci chiare sul pannello scuro
    y=250+i*182; t(60,y+80,n,62,BLU,a='lm'); d.rectangle([520,y,980,y+160],fill=(52,78,86)); t(750,y+82,p,128,(214,236,232))
im=im.copy(); y0=640 # sotto: v 0..0.36
d.rectangle([0,y0,256,1024],fill=(232,232,228)); d.rectangle([18,y0+18,238,y0+150],fill=(28,34,36)); t(128,y0+54,'0,00',50,(190,226,196)); t(128,y0+112,'0,00',50,(190,226,196)); d=ImageDraw.Draw(im)
d=ImageDraw.Draw(im); d.rectangle([0,y0,256,1024],fill=(232,232,228)); d.rectangle([18,y0+18,238,y0+150],fill=(28,34,36)); t(128,y0+54,'0,00',50,(190,226,196)); t(128,y0+112,'0,00',50,(190,226,196)); t(20,y0+168,'euro',20,(70,70,70),0,'lm'); t(236,y0+168,'litri',20,(70,70,70),0,'rm')
for i,(n,c) in enumerate((('BENZINA',(30,120,60)),('GASOLIO',(30,30,32)))): d.rectangle([18+i*114,y0+200,124+i*114,y0+264],fill=c); t(71+i*114,y0+232,n,19,(245,245,245))
d.rectangle([18,y0+290,238,y0+300],fill=(190,190,186)); t(128,y0+335,'VIETATO FUMARE',21,(170,30,26))
d.rectangle([266,y0,430,1024],fill=(228,228,224)); d.rectangle([286,y0+20,410,y0+110],fill=(30,48,60)); t(348,y0+66,'SELF',38,(200,230,235)); [d.rectangle([296+36*(k%3),y0+130+30*(k//3),324+36*(k%3),y0+152+30*(k//3)],fill=(90,92,94)) for k in range(12)]; d.rectangle([290,y0+270,406,y0+284],fill=(20,20,20)); d.rectangle([290,y0+310,406,y0+350],fill=(24,70,140)); t(348,y0+330,'CARTE',22,(250,250,250))
im.save(O+'scritta_benzina_c.png')
