import pickle,json,sys,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from shapely.geometry import box,Point
from shapely import STRtree
from multiprocessing import Pool
sys.path.insert(0,'/home/user/chatbotai/strumenti/mondo'); from comune import *
fin,BU,PO=pickle.load(open(LAV+'suolo.pkl','rb')); J=json.load(open('/tmp/gta/piante.json')); AL=[p for l in J['o'] for p in l if isinstance(p,dict)]
def fai(a):
    X,Z=a; x0,z0,L=X-6,Z-6,212; n=L*5; Q=[]
    for y in (2016,2019,2023):
        W=np.full((n,n,3),128.); 
        for XX in range(-500,500,200):
            for ZZ in range(-800,600,200):
                if XX<x0+L and XX+200>x0 and ZZ<z0+L and ZZ+200>z0:
                    I=np.asarray(Image.open(f'/tmp/gta/orti/{y}_{XX}_{ZZ}.jpg').convert('RGB').resize((1000,1000),Image.BOX)).astype(float); i,j=int((XX-x0)*5),int((ZZ-z0)*5); a0,a1,b0,b1=max(0,j),min(n,j+1000),max(0,i),min(n,i+1000); W[a0:a1,b0:b1]=I[a0-j:a1-j,b0-i:b1-i]
        W=nd.uniform_filter(W,(5,5,1)); r,g,b=W[...,0],W[...,1],W[...,2]; Q.append((((g-b)/(g+1)>(.10 if y==2023 else .05))&((g-r)/(g+1)>(.0 if y==2023 else .015))&(g<175)).astype(float))
    M=np.minimum(Q[0]+Q[1],2)+Q[2]*2; V=(Q[2]>0)&((Q[0]+Q[1])>0); im=Image.new('L',(n,n),0); d=ImageDraw.Draw(im); B=box(x0,z0,x0+L,z0+L)
    for p in pezzi(BU.intersection(B)):
        d.polygon([((x-x0)*5,(z-z0)*5) for x,z in p.exterior.coords],fill=1); [d.polygon([((x-x0)*5,(z-z0)*5) for x,z in i.coords],fill=0) for i in p.interiors]
    casa=np.array(im)>0; V=nd.binary_opening(V,iterations=2)&~casa; D=nd.gaussian_filter(nd.distance_transform_edt(np.pad(V,1))[1:-1,1:-1],2)/5; out=[]
    D2=D.copy(); yy,xx=np.mgrid[:n,:n]
    for _ in range(600):
        k=D2.argmax(); y,x=divmod(k,n); r=D2[y,x]
        if r<.75: break
        D2[(yy-y)**2+(xx-x)**2<(max(1.5,r*1.7)*5)**2]=0; x_,z_=x0+x/5,z0+y/5
        if X<=x_<X+200 and Z<=z_<Z+200: out.append((round(x_,1),round(z_,1),round(r,2)))
    return out
if __name__=='__main__':
    with Pool(8) as p: R=sum(p.map(fai,[(x,z) for x in range(-500,500,200) for z in range(-800,600,200)]),[])
    G=np.array([(t['x'],t['z']) for t in AL]); O=[]
    vie=[g for q,v in fin.items() if q.split('@')[0] in('asfalto','basole','cordolo') for g in pezzi(v)]; T=STRtree(vie)
    for x,z,r in R:
        if np.hypot(G[:,0]-x,G[:,1]-z).min()<max(2.6,r*1.5): continue
        O.append((x,z,r,int(len(T.query(Point(x,z),'intersects'))>0)))
    print(len(R),len(O),sum(o[3] for o in O)); json.dump(O,open('/tmp/gta/mancanti.json','w'))
