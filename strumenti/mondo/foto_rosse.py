#!/usr/bin/env python3
# Le foto fatte dall'utente con la pagina "Foto per la mappa perfetta" (NNN-via.jpg, 90 gradi in verticale, si guarda 8 gradi in su): numero, posto e verso stanno in foto_rosse.json.
#   vedi  73 uscita.jpg                         la foto con sopra i muri della pianta (casa/muro; spigoli casa.vertice in rosso)
#   tara  73 616=1547.1 870,520=1579.5 …        dove stava davvero la macchina: colonna[,riga del piede]=casa.vertice; resta in foto_rosse_tarate.json
#   muro  73 1547 1 uscita.jpg [alto]           la facciata raddrizzata con la griglia in metri (x da sinistra vista dalla strada, y dal pavimento)
import json,math,sys,glob,os,numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy.optimize import least_squares
QUI=os.path.dirname(os.path.abspath(__file__)); RAD=os.path.dirname(os.path.dirname(QUI)); TAR='/tmp/gta/foto_rosse_tarate.json'
ELE={v[0]:v for v in json.load(open(QUI+'/foto_rosse.json'))}; TA=json.load(open(TAR)) if os.path.exists(TAR) else {}
_P=json.load(open(QUI+'/pianta.json')); CASE={c['id']:c for c in _P['case']}; TE=_P['terra']; H=np.array(TE['h'],float).reshape(-1,TE['nx'])/100
def terra(x,z):
    a,b=(x-TE['x0'])/TE['passo'],(z-TE['z0'])/TE['passo']; i,j=int(a),int(b); a-=i; b-=j; return (H[j,i]*(1-a)+H[j,i+1]*a)*(1-b)+(H[j+1,i]*(1-a)+H[j+1,i+1]*a)*b
def foto(n):
    f=glob.glob(f'{RAD}/foto_utente/*/{n:03d}-*.jpg'); return Image.open(f[0]).convert('RGB')
def cam(n): t=TA.get(str(n)); v=ELE[n]; return t if t else [v[2],v[3],v[4],8.,2.3]
def proietta(c,W,Hh,p):
    x,z,h,pi,q=c; h,pi=math.radians(h),math.radians(pi); f=Hh/2; dx,dz=p[0]-x,p[2]-z; dy=p[1]-(terra(x,z)+q)
    a=dx*math.sin(h)-dz*math.cos(h); r=dx*math.cos(h)+dz*math.sin(h); d=a*math.cos(pi)+dy*math.sin(pi); u=-a*math.sin(pi)+dy*math.cos(pi)
    return None if d<.3 else (W/2+f*r/d,Hh/2-f*u/d)
def muri(c,P,j): # estremi del muro j visti dalla strada: sinistra, destra
    a,b=P[j],P[(j+1)%len(P)]; A=sum(P[i][0]*P[(i+1)%len(P)][1]-P[(i+1)%len(P)][0]*P[i][1] for i in range(len(P))); return (b,a) if A>0 else (a,b)
def main():
    cosa,n=sys.argv[1],int(sys.argv[2]); I=foto(n); W,Hh=I.size
    if cosa=='tara':
        L=[]
        for s in sys.argv[3:]:
            a,b=s.split('='); uv=[float(t) for t in a.split(',')]; ca,ve=b.split('.'); p=CASE[int(ca)]['p'][int(ve)]; L.append((uv,p))
        def e(c):
            o=[]
            for uv,p in L:
                q=proietta(c,W,Hh,(p[0],terra(*p)+.1,p[1])) or (1e4,1e4); o.append(q[0]-uv[0])
                if len(uv)>1: o.append(q[1]-uv[1])
            return o+[(c[3]-8)*6,(c[4]-2.3)*40,(c[2]-ELE[n][4])*2,(c[0]-ELE[n][2])*1.5,(c[1]-ELE[n][3])*1.5]
        a=math.radians(ELE[n][4]); r=min((least_squares(e,[ELE[n][2]+t*math.sin(a),ELE[n][3]-t*math.cos(a),ELE[n][4],8.,2.3],loss='soft_l1',f_scale=12) for t in (-6,-3,0,3,6)),key=lambda q:q.cost); # la macchina di Google si ferma dove vuole: si prova da piu' punti della via
        TA[str(n)]=[round(float(v),3) for v in r.x]; json.dump(TA,open(TAR,'w')); print(n,TA[str(n)],'scarti',[round(v) for v in e(r.x)[:-5]])
    if cosa=='vedi':
        c=cam(n); D=ImageDraw.Draw(I); F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15); vis=[]
        for i,s in CASE.items():
            P=s['p']
            if min(math.dist(p,c[:2]) for p in P)>45: continue
            for j in range(len(P)):
                if s['k'][j]<3: continue
                a,b=muri(c,P,j); g=lambda p,y:proietta(c,W,Hh,(p[0],terra(*p)+y,p[1]))
                # tolti i muri che danno le spalle
                if (b[0]-a[0])*(a[1]-c[1])-(b[1]-a[1])*(a[0]-c[0])>=0: continue
                N=40; pt=[(a[0]+(b[0]-a[0])*k/N,a[1]+(b[1]-a[1])*k/N) for k in range(N+1)]
                for y,col in ((.1,'#ff2020'),(3.4,'#ffd000')):
                    q=[g(p,y) for p in pt]
                    for u,v in zip(q,q[1:]):
                        if u and v and abs(u[0])<4000 and abs(v[0])<4000: D.line([u,v],fill=col,width=2)
                for k,p in ((j,P[j]),((j+1)%len(P),P[(j+1)%len(P)])):
                    u,v=g(p,.1),g(p,3.4)
                    if u and v and -50<u[0]<W+50: D.line([u,v],fill='#ff2020',width=2); vis.append((u[0],f'{i}.{k}',math.dist(p,c[:2]),v))
                m=g(pt[N//2],2)
                if m and 0<m[0]<W: D.text(m,f'{i}/{j}',fill='#00ff66',font=F,stroke_width=2,stroke_fill='#000')
        for u,t,d,v in vis:
            if d<30: D.text((u+2,v[1]-16),t,fill='#ffb0b0',font=F,stroke_width=2,stroke_fill='#000')
        I.save(sys.argv[3],quality=88); print(sorted({(round(u),t,round(d)) for u,t,d,v in vis if d<30}))
    if cosa=='muro':
        ca,j=int(sys.argv[3]),int(sys.argv[4]); alto=float(sys.argv[6]) if len(sys.argv)>6 else 11; c=cam(n); s=CASE[ca]; a,b=muri(c,s['p'],j); L=math.dist(a,b); y0=max(terra(*a),terra(*b))+.12; px=70; A=np.asarray(I).astype(float)
        w,h=int(L*px),int((alto+.6)*px); O=np.zeros((h,w,3),np.uint8); X=(np.arange(w)+.5)/px; Y=alto-(np.arange(h)+.5)/px
        gx,gy=np.meshgrid(X,Y); px_=a[0]+(b[0]-a[0])*gx/L; pz=a[1]+(b[1]-a[1])*gx/L; x,z,hh,pi,q=c; hh,pi=math.radians(hh),math.radians(pi); f=Hh/2
        dx,dz=px_-x,pz-z; dy=gy+y0-(terra(x,z)+q); aa=dx*math.sin(hh)-dz*math.cos(hh); r=dx*math.cos(hh)+dz*math.sin(hh); d=aa*math.cos(pi)+dy*math.sin(pi); uu=-aa*math.sin(pi)+dy*math.cos(pi); ok=d>.3; d=np.where(ok,d,1); U=(W/2+f*r/d); V=(Hh/2-f*uu/d); ok&=(U>=0)&(U<W-1)&(V>=0)&(V<Hh-1)
        i=np.clip(U,0,W-2); k=np.clip(V,0,Hh-2); i0,k0=i.astype(int),k.astype(int); fx,fy=(i-i0)[...,None],(k-k0)[...,None]; C=(A[k0,i0]*(1-fx)+A[k0,i0+1]*fx)*(1-fy)+(A[k0+1,i0]*(1-fx)+A[k0+1,i0+1]*fx)*fy; O[ok]=C[ok]
        J=Image.fromarray(O); D=ImageDraw.Draw(J); F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
        for m in range(int(L)+1): D.line([(m*px,0),(m*px,h)],fill='#ffffff' if m%5 else '#ffee00',width=1); D.text((m*px+2,h-40),str(m),fill='#ffee00',font=F,stroke_width=2,stroke_fill='#000')
        for m in range(int(alto)+1): D.line([(0,(alto-m)*px),(w,(alto-m)*px)],fill='#00e0ff',width=1); D.text((2,(alto-m)*px-17),str(m),fill='#00e0ff',font=F,stroke_width=2,stroke_fill='#000')
        J.save(sys.argv[5],quality=88); print(ca,j,'lungo',round(L,1),J.size)
main()
