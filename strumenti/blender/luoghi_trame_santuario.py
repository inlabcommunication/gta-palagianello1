# Trame dell'antico santuario, tutte calcolate qui (nessuna foto): tufo a strati della parete, conci chiari della facciata, muro a secco, roccia con l'erba secca del pianoro.
import numpy as np,os
from scipy.ndimage import gaussian_filter as gf
from PIL import Image
O='/opt/lavoro/luoghi/trame/'; os.makedirs(O,exist_ok=True); R=np.random.default_rng(851); N=512
def rum(sx,sy=None): a=gf(R.normal(size=(N,N)),(sy or sx,sx),mode='wrap'); return a/a.std()
def salva(n,c,h,f): # h in pixel di rilievo -> mappa delle normali
    Image.fromarray((np.clip(c,0,1)*255).astype('uint8')).save(O+n+'_c.png'); dx=(np.roll(h,-1,1)-np.roll(h,1,1))*f; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*f; z=np.sqrt(dx*dx+dy*dy+1); Image.fromarray((np.stack([-dx/z,dy/z,1/z],-1)*127.5+127.5).astype('uint8')).save(O+n+'_n.png')
def tinta(base,*v): c=np.ones((N,N,3))*np.array(base); 
def mescola(c,k,t): k=np.clip(k,0,1)[...,None]; return c*(1-k)+np.array(t)*k
# parete: strati orizzontali, buchi, colature scure dall'alto (6 m)
st=rum(60,2.2)*.6+rum(40,6)*.5; fi=rum(1.2); me=rum(9); bu=np.clip(rum(4)-1.7,0,1); co=np.clip(rum(5,70)-.7,0,1.6); c=np.ones((N,N,3))*np.array([.70,.62,.50]); c*=(1+.075*st+.05*me+.045*fi)[...,None]
c=mescola(c,np.clip(rum(30)*.35,0,.5),(.77,.72,.63)); c=mescola(c,np.clip(rum(24)*.3-.1,0,.45),(.62,.49,.35)); c=mescola(c,co*.55,(.33,.30,.27)); c*=(1-.45*bu)[...,None]; salva('rupe',c,1.5*st+.5*me+.3*fi-2.2*bu,.55)
# cava: taglio liscio, righe del piccone e colature lunghe (6 m)
y,x=np.mgrid[0:N,0:N]; ri=np.sin(y*2*np.pi/N*24+.5*rum(20)); ve=rum(3,120); c=np.ones((N,N,3))*np.array([.74,.66,.54]); c*=(1+.03*ri+.05*ve+.035*rum(1.2)+.03*rum(14))[...,None]; c=mescola(c,np.clip(rum(7,140)-.5,0,1.5)*.5,(.38,.34,.30)); salva('cava',c,.5*ri+.7*ve+.2*rum(1.2),.5)
# conci chiari, filari da 25 cm, qualcuno piu' bianco dove e' stato rifatto (4 m)
def conci(nome,file,base,var,giunto,bianchi):
    h=np.zeros((N,N)); c=np.ones((N,N,3))*np.array(base); H=N//file
    for r in range(file):
        x0=R.integers(0,60); tagli=[x0]
        while tagli[-1]<x0+N-34: tagli.append(tagli[-1]+int(R.integers(38,74)))
        tagli[-1]=x0+N
        for a,b in zip(tagli,tagli[1:]):
            t=1+R.normal()*var; tt=np.array([1,1+R.normal()*.008,1+R.normal()*.025])*t; q=np.array([.90,.87,.80]) if R.random()<bianchi else np.array(base)
            ix=np.arange(a,b)%N; c[r*H:(r+1)*H,ix]=q*tt; u=np.minimum(np.arange(b-a),np.arange(b-a)[::-1]); v=np.minimum(np.arange(H),np.arange(H)[::-1]); h[r*H:(r+1)*H,ix]=np.clip(np.minimum(v[:,None],u[None])/2.2,0,1)
    g=1-h; c*=(1+.02*rum(1.2)+.03*rum(16))[...,None]; c=mescola(c,g*giunto,np.array(base)*.62); c=mescola(c,np.clip(rum(4,40)-1.2,0,1)*.25,(.55,.50,.43)); salva(nome,c,h*1.6+.12*rum(1.4),.7)
conci('conci',16,(.82,.755,.655),.016,.45,.015) # tinta unita e chiara, come nella foto 95
# muro a secco: sassi irregolari (3 m)
P=R.uniform(0,N,(620,2)); P[:,1]*=1; Y,X=np.mgrid[0:N,0:N]; d=np.full((N,N,2),1e9); I=np.zeros((N,N),int)
for i,(px,py) in enumerate(P):
    dx=np.abs(X-px); dx=np.minimum(dx,N-dx); dy=np.abs(Y-py); dy=np.minimum(dy,N-dy); q=np.hypot(dx*.72,dy*1.25); m=q<d[...,0]; d[...,1]=np.where(m,d[...,0],np.minimum(d[...,1],q)); I[m]=i; d[...,0]=np.where(m,q,d[...,0])
b=np.clip((d[...,1]-d[...,0])/4,0,1); t=R.normal(size=(620,1))*.10+1; cc=np.array([.68,.63,.54])*t*(1+R.normal(size=(620,3))*.012); c=cc[I]*(1+.05*rum(1.2)+.05*rum(8))[...,None]; c=mescola(c,(1-b)*.55,(.30,.26,.21)); salva('secco',c,b*3+.3*rum(2),.8)
# pianoro: roccia affiorante ed erba secca (5 m)
k=np.clip(rum(16)*.6+rum(5)*.35+.45,0,1); c=np.ones((N,N,3))*np.array([.64,.59,.49])*(1+.06*rum(2)+.05*rum(8))[...,None]; e=np.ones((N,N,3))*np.array([.44,.42,.22])*(1+.16*rum(1)+.10*rum(4))[...,None]; c=c*(1-k[...,None])+e*k[...,None]; salva('gariga',c,.8*rum(2)+(1-k)*1.5,.6)
