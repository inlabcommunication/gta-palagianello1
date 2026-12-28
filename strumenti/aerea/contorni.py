# contorni delle case del gioco (rosso) e dei luoghi (blu) sopra la foto aerea: contorni.py out.jpg lato "x0,z0" "x0,z0" … (prima: node strumenti/mondo/schede_json.mjs > /tmp/gta/sch.json). Le palazzine senza rosso mancano, il rosso sul vuoto va tolto
import sys,json; from PIL import Image,ImageDraw,ImageFont
P=json.load(open('/home/user/chatbotai/strumenti/mondo/pianta.json'))['case']; S=json.load(open('/tmp/gta/sch.json')); t=set(S['tolte']); LU=json.load(open('/home/user/chatbotai/risorse/luoghi/indice.json'))
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
def tav(x0,z0,L,px=800):
    s=px/L; I=Image.new('RGB',(px,px))
    for X in range(-500,500,200):
        for Z in range(-800,600,200):
            if X<x0+L and X+200>x0 and Z<z0+L and Z+200>z0:
                try: I.paste(Image.open(f'/tmp/gta/orti/2023_{X}_{Z}.jpg').convert('RGB').resize((round(200*s),)*2,3),(round((X-x0)*s),round((Z-z0)*s)))
                except FileNotFoundError: pass
    d=ImageDraw.Draw(I)
    for u in P+S['nuove']:
        if u['id'] in t: continue
        q=[((x-x0)*s,(z-z0)*s) for x,z in u['p']]; d.line(q+q[:1],fill=(255,40,40),width=2)
    for k,l in LU.items():
        if len(l.get('impronta') or [])>2: q=[((x-x0)*s,(z-z0)*s) for x,z in l['impronta']]; d.line(q+q[:1],fill=(40,120,255),width=2)
    for k in range(0,L,20): d.text((k*s+2,1),str(x0+k),font=F,fill='yellow'); d.text((1,k*s+2),str(z0+k),font=F,fill='yellow')
    return I
out,L=sys.argv[1],int(sys.argv[2]); T=[tuple(map(int,a.split(","))) for a in sys.argv[3:]]; W=Image.new("RGB",(808*3,808*((len(T)+2)//3)))
for n,(x,z) in enumerate(T): W.paste(tav(x,z,L),(n%3*808,n//3*808))
W.save(out,quality=88)
