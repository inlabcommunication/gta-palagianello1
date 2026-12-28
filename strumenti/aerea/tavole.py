# tavole di controllo: a sinistra le foto dall'alto (2016 e 2023), a destra la foto 2019 con sopra quello che c'e' nel gioco
import pickle,json,sys
from PIL import Image,ImageDraw
from shapely.geometry import box
sys.path.insert(0,'/home/user/chatbotai/strumenti/mondo'); from comune import *
fin,BU,PO=pickle.load(open(LAV+'suolo.pkl','rb')); J=json.load(open('/tmp/gta/piante.json')); AL=[p for l in J['o'] for p in l if isinstance(p,dict) and not p.get('selva')]
VS=[tuple(map(float,r.split())) for r in open('/tmp/gta/vs.txt').read().split('\n')[1:] if r.strip()]
MN=json.load(open('/tmp/gta/mancanti.json'))
def orto(a,x0,z0,L):
    W=Image.new('RGB',(int(L*10),int(L*10)))
    for X in range(-500,500,200):
        for Z in range(-800,600,200):
            if X<x0+L and X+200>x0 and Z<z0+L and Z+200>z0: W.paste(Image.open(f'/tmp/gta/orti/{a}_{X}_{Z}.jpg'),(int((X-x0)*10),int((Z-z0)*10)))
    return W
def tav(x0,z0,L,out,px=1000):
    k=px/L; P=lambda c:[((x-x0)*k,(z-z0)*k) for x,z in c]; A=orto(2016,x0,z0,L).resize((px,px)); C=orto(2023,x0,z0,L).resize((px,px)); I=orto(2019,x0,z0,L).resize((px,px)); d=ImageDraw.Draw(I); B=box(x0,z0,x0+L,z0+L)
    for g,v in fin.items():
        b=g.split('@')[0]
        if b in('asfalto','basole'):
            for p in pezzi(v.intersection(B)):
                for r in (p.exterior,*p.interiors): d.line(P(r.coords),fill=(255,60,220),width=2)
    for t in AL:
        X,Z=P([(t['x'],t['z'])])[0]; r=max(3,k*1.2*t.get('g',1)); d.ellipse((X-r,Z-r,X+r,Z+r),outline=(80,255,80),width=2)
    for x,z,r,q in MN:
        X,Z=P([(x,z)])[0]; r=max(4,k*r); d.ellipse((X-r,Z-r,X+r,Z+r),outline=(255,40,40) if q else (255,200,0),width=2)
    for s,x,z,w,h,m in []:
        if x0<x<x0+L and z0<z<z0+L: X,Z=P([(x,z)])[0]; d.rectangle((X-w*k/2,Z-h*k/2,X+w*k/2,Z+h*k/2),outline=(255,40,40),width=2)
    S=Image.new('RGB',(px*3+20,px),'white'); S.paste(A,(0,0)); S.paste(C,(px+10,0)); S.paste(I,(px*2+20,0)); d=ImageDraw.Draw(S)
    for j in range(3):
        for v in range(int(x0),int(x0+L)+1):
            if v%20==0: q=(v-x0)*k+j*(px+10); d.line((q,0,q,8),fill='yellow',width=2); d.text((q+2,8),str(v),fill='yellow',stroke_width=1,stroke_fill='black')
        for v in range(int(z0),int(z0+L)+1):
            if v%20==0: q=(v-z0)*k; d.line((j*(px+10),q,j*(px+10)+8,q),fill='yellow',width=2); d.text((j*(px+10)+10,q-5),str(v),fill='yellow',stroke_width=1,stroke_fill='black')
    S.save(out,quality=80)
if __name__=='__main__':
    n=0
    for z in range(-560,440,100):
        for x in range(-420,480,100):
            g=sum(v.intersection(box(x,z,x+100,z+100)).area for q,v in fin.items() if q.split('@')[0] in('asfalto','basole')); c=BU.intersection(box(x,z,x+100,z+100)).area
            if g>300 and c>200: tav(x,z,100,f'/tmp/gta/tav/{z}_{x}.jpg',760); n+=1
    print(n)
