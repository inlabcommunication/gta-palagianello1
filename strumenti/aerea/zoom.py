# python zoom.py out.jpg x0 z0 x1 z1 px  → 2016 | 2019 | 2023 (con griglia 10 m) | gioco (se c'e')
import sys,os
from PIL import Image,ImageDraw
out,x0,z0,x1,z1,h=sys.argv[1],*map(float,sys.argv[2:7])
def pezzo(f,passo,X0,Z0,q,W):
    if os.path.exists(f): I=Image.open(f); W.paste(I.resize((int(q*10),int(q*10))),(int(round((X0-x0)*10)),int(round((Z0-z0)*10))))
L=[]
for a in (2016,2019,2023,'g'):
    W=Image.new('RGB',(int((x1-x0)*10),int((z1-z0)*10)))
    if a=='g':
        for Z in range(-560,440,100):
            for X in range(-420,480,100):
                if X<x1 and X+100>x0 and Z<z1 and Z+100>z0: pezzo(f'/tmp/gta/alto/{Z}_{X}.jpg',1,X,Z,100,W)
    else:
        for X in range(-500,500,200):
            for Z in range(-800,600,200):
                if X<x1 and X+200>x0 and Z<z1 and Z+200>z0: pezzo(f'/tmp/gta/orti/{a}_{X}_{Z}.jpg',1,X,Z,200,W)
    k=h/(z1-z0); W=W.resize((int((x1-x0)*k),int(h)),3); d=ImageDraw.Draw(W); s=5 if x1-x0<45 else 10
    for v in range(int(x0)//s*s,int(x1)+1,s): d.line(((v-x0)*k,0,(v-x0)*k,6),fill='yellow',width=2); d.text(((v-x0)*k+2,6),str(v),fill='yellow',stroke_width=1,stroke_fill='black')
    for v in range(int(z0)//s*s,int(z1)+1,s): d.line((0,(v-z0)*k,6,(v-z0)*k),fill='yellow',width=2); d.text((8,(v-z0)*k-5),str(v),fill='yellow',stroke_width=1,stroke_fill='black')
    L.append(W)
S=Image.new('RGB',(sum(w.width+6 for w in L),int(h)),'white'); x=0
for w in L: S.paste(w,(x,0)); x+=w.width+6
S.save(out,quality=88)
