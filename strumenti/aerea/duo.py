# aerea 2023 | 2019 | gioco affiancati: duo.py cartella out x,z x,z ...
import sys,os
from PIL import Image
D,out=sys.argv[1:3]; W=[]
for v in sys.argv[3:]:
    x0,z0=map(int,v.split(',')); I=Image.new('RGB',(1530,506),'white')
    for k,y in enumerate((2023,2019)):
        a=Image.new('RGB',(1000,1000))
        for X in range(-500,500,200):
            for Z in range(-800,600,200):
                if X<x0+100 and X+200>x0 and Z<z0+100 and Z+200>z0: a.paste(Image.open(f'/tmp/gta/orti/{y}_{X}_{Z}.jpg').convert('RGB').resize((2000,2000)),((X-x0)*10,(Z-z0)*10))
        I.paste(a.resize((506,506),3),(k*512,0))
    I.paste(Image.open(f'{D}/{z0}_{x0}.jpg').resize((506,506),3),(1024,0)); W.append(I)
S=Image.new('RGB',(1530,512*len(W)),'white')
for i,I in enumerate(W): S.paste(I,(0,512*i))
S.save(out,quality=88)
