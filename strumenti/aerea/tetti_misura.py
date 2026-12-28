# colore dei tetti dalle viste dall'alto: per ogni casa -> rosso (tegole/cotto) o grigio con la sua luminosita'
import json,numpy as np
from PIL import Image,ImageDraw
from shapely.geometry import Polygon
from scipy import ndimage as nd
C=json.load(open('/tmp/gta/tetti_gioco.json')); T={}
for y in(2019,2016,2023):
    W=np.zeros((7000,5000,3),np.uint8)
    for X in range(-500,500,200):
        for Z in range(-800,600,200): W[(Z+800)*5:(Z+1000)*5,(X+500)*5:(X+700)*5]=np.asarray(Image.open(f'/tmp/gta/orti/{y}_{X}_{Z}.jpg').convert('RGB').resize((1000,1000),Image.BOX))
    T[y]=W
O=[]
for c in C:
    P=Polygon(c['p']).buffer(0); x0,z0,x1,z1=P.bounds
    if x0<-495 or x1>495 or z0<-795 or z1>595 or P.area<9: continue
    Q=P.buffer(-1.2); Q=Q if Q.area>6 else P.buffer(-.4)
    if Q.is_empty: continue
    i0,j0,i1,j1=int((x0+500)*5),int((z0+800)*5),int((x1+500)*5)+2,int((z1+800)*5)+2; M=Image.new('L',(i1-i0,j1-j0)); d=ImageDraw.Draw(M)
    for g in getattr(Q,'geoms',[Q]):
        if g.geom_type=='Polygon': d.polygon([((x+500)*5-i0,(z+800)*5-j0) for x,z in g.exterior.coords],fill=1)
    M=np.array(M)>0; r=[]
    if M.sum()<20: continue
    for y in(2019,2016,2023):
        q=T[y][j0:j1,i0:i1][M].astype(float); L=q.mean(1); s=q[L>=np.percentile(L,45)]; r+=[round(float(v)) for v in np.median(s,0)]; 
        r.append(round(float(np.mean((q[:,0]-q[:,2]>28)&(q[:,0]-q[:,1]>14)&(L>70))),2))
    O.append((c['id'],round(P.area),c['t'],c['s'],c['m'],*r))
json.dump(O,open('/tmp/gta/tetti_vista.json','w')); print(len(C),len(O))
A=np.array([[o[5]+o[6]+o[7],o[8],o[12],o[16],o[5]-o[7],o[9]-o[11]] for o in O],float); print(np.percentile(A[:,0]/3,[5,20,40,60,80,95])); 
for t in(.25,.35,.5): print(t,((A[:,1]>t)&(A[:,2]>t)).sum(),(A[:,1]>t).sum(),(A[:,2]>t).sum(),(A[:,3]>t).sum())
import collections; print(collections.Counter((o[2],o[4]) for o in O))
