# Muratore dei luoghi: pareti con fori veri, cornici, archi, coppi, ringhiere, siepi, occlusione nei colori vertice.
# Coordinate del gioco: x est, y alto, z sud. Ogni primitiva sa farsi semplice quando B.lod == 1.
import bpy, math, random, os, sys, json
from mathutils import Vector as V, geometry as G
from mathutils.bvhtree import BVHTree
TR='/opt/lavoro/luoghi/trame/'; FUORI='/opt/lavoro/luoghi/glb/'; os.makedirs(FUORI,exist_ok=True)
pi=math.pi; SU=V((0,1,0))
# nome: (trama, metri per ripetizione, tinta, ruvidita, metallo)
MAT={'tufo':('tufo',3,(1,1,1),.92,0),'tufo5':('tufo5',3,(1,1,1),.93,0),'viad':('viad',3,(1,1,1),.94,0),'pietra':('pietra',3,(1,1,1),.8,0),'lastre':('lastre',3,(1,1,1),.78,0),
'intonaco':('intonaco',4,(1,1,1),.92,0),'ocra':('ocra',4,(1,1,1),.92,0),'coppi':('coppi',1.6,(1,1,1),.88,0),'ghiaia':('ghiaia',2.4,(1,1,1),.96,0),'prato':('prato',2.5,(1,1,1),1,0),
'legno':('legno',1,(1,1,1),.6,0),'acqua':('acqua',5,(1,1,1),.06,0),'foglie':('foglie',1,(1,1,1),.85,0),'sintetico':('sintetico',1.2,(1,1,1),.95,0),'sinteticov':('sinteticov',1.2,(1,1,1),.95,0),
'cornice':(None,1,(.70,.60,.44),.85,0),'ferro':(None,1,(.018,.019,.021),.45,.6),'vetro':(None,1,(.035,.05,.06),.04,.15),'vetrob':(None,1,(.55,.7,.72),.03,0),'persiana':(None,1,(.035,.10,.06),.6,0),
'bianco':(None,1,(.80,.78,.73),.7,0),'cotto':(None,1,(.42,.16,.08),.85,0),'sala':('intonaco',4,(1,1,1),.9,0),'buio':(None,1,(.012,.011,.010),1,0),'luce':(None,1,(1,.75,.42),.5,0),'rosso':(None,1,(.42,.05,.035),.85,0),
'pannello':(None,1,(.012,.022,.05),.12,.4),'scritta':('scritta',1,(1,1,1),.7,0),'stoffa':(None,1,(.78,.71,.58),.95,0),'verde':(None,1,(.02,.25,.06),.9,0),'cornicetufo':(None,1,(.55,.43,.27),.9,0)}
class Muratore:
    def __init__(s,lod=0,base=(0,0)): s.lod=lod; s.F={}; s.rnd=random.Random(5); s.urti=[]; s.porte=[]; s.luci=[]; s.piani=[]; s.passo=1.3; s.coppi_fini=False; s.volutine=False; s.semplice=False; s.volute_passo=1; s.ombre=[]
    # ---- facce
    def f(s,p,m,n=None,uv=None,tono=1,ns=None):
        p=[V(q) for q in p]
        nn=V((0,0,0))
        for i in range(1,len(p)-1): nn+=(p[i]-p[0]).cross(p[i+1]-p[0])   # relativo a p[0]: con coordinate grandi la precisione non basta
        if nn.length<1e-9: return
        if n is not None and nn.dot(V(n))<0: p.reverse(); uv=list(reversed(uv)) if uv else None; nn=-nn; ns=list(reversed(ns)) if ns else None
        s.F.setdefault(m,[]).append((p,uv,tono,nn.normalized()))
    def quad(s,a,b,c,d,m,n=None,tono=1,uv=None): s.f([a,b,c,d],m,n,uv,tono)
    def scatola(s,x0,x1,y0,y1,z0,z1,m,sm=0,T=None,tono=1,senza=''):
        # T: funzione (x,y,z)->punto. senza: lati da non fare (b=sotto t=sopra)
        T=T or (lambda x,y,z:V((x,y,z))); c=T((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)
        def q(ps):
            P=[T(*a) for a in ps]; m0=sum(P,V((0,0,0)))/len(P); s.f(P,m,m0-c,None,tono)
        if 'w' in senza: # contro il muro: niente retro, smusso solo davanti
            k=0 if s.lod else min(sm,(x1-x0)*.45,(y1-y0)*.45,(z1-z0)*.6); a,b=[(x0,y0),(x1,y0),(x1,y1),(x0,y1)],[(x0+k,y0+k),(x1-k,y0+k),(x1-k,y1-k),(x0+k,y1-k)]
            for i in range(4):
                j=(i+1)%4
                if not(i==0 and 'b' in senza): q([(*a[i],z0),(*a[j],z0),(*a[j],z1-k),(*a[i],z1-k)])
                if k: q([(*a[i],z1-k),(*a[j],z1-k),(*b[j],z1),(*b[i],z1)])
            q([(*b[i],z1) for i in range(4)]); return
        k=0 if s.lod else min(sm,(x1-x0)*.45,(y1-y0)*.45,(z1-z0)*.45)
        X,Y,Z=(x0,x1),(y0,y1),(z0,z1); sg=(1,-1)
        for i in (0,1):
            if not(i==0 and 'x' in senza): q([(X[i],Y[0]+k,Z[0]+k),(X[i],Y[1]-k,Z[0]+k),(X[i],Y[1]-k,Z[1]-k),(X[i],Y[0]+k,Z[1]-k)])
            if not((i==0 and 'b' in senza) or (i==1 and 't' in senza)): q([(X[0]+k,Y[i],Z[0]+k),(X[1]-k,Y[i],Z[0]+k),(X[1]-k,Y[i],Z[1]-k),(X[0]+k,Y[i],Z[1]-k)])
            if not(i==0 and 'z' in senza): q([(X[0]+k,Y[0]+k,Z[i]),(X[1]-k,Y[0]+k,Z[i]),(X[1]-k,Y[1]-k,Z[i]),(X[0]+k,Y[1]-k,Z[i])])
        if k:
            for i in (0,1):
                for j in (0,1):
                    if not((j==0 and 'b' in senza)): 
                        q([(X[i],Y[j]+sg[j]*k,Z[0]+k),(X[i],Y[j]+sg[j]*k,Z[1]-k),(X[i]+sg[i]*k,Y[j],Z[1]-k),(X[i]+sg[i]*k,Y[j],Z[0]+k)])
                        q([(X[0]+k,Y[j]+sg[j]*k,Z[i]),(X[1]-k,Y[j]+sg[j]*k,Z[i]),(X[1]-k,Y[j],Z[i]+sg[i]*k),(X[0]+k,Y[j],Z[i]+sg[i]*k)])
                    q([(X[i],Y[0]+k,Z[j]+sg[j]*k),(X[i],Y[1]-k,Z[j]+sg[j]*k),(X[i]+sg[i]*k,Y[1]-k,Z[j]),(X[i]+sg[i]*k,Y[0]+k,Z[j])])
    def urto(s,x0,x1,z0,z1,y0,y1): s.urti.append([round(v,2) for v in (x0,y0,z0,x1,y1,z1)])
    # poligono piano orizzontale con fori, suddiviso; quota puo essere funzione
    def piano(s,poly,y,m,fori=(),passo=None,su=True,tono=1):
        Y=y if callable(y) else (lambda a,b:y)
        for t in triangola(poly,fori,(passo or 3.0) if not s.lod else 99): s.f([(a,Y(a,b),b) for a,b in t],m,(0,1 if su else -1,0),None,tono)
    # cornice orizzontale lungo una linea di punti (x,z), profilo [(sporgenza,quota)], fuori = destra di chi va avanti con d x su
    def cornicione(s,path,y,prof,m,chiuso=False,tono=1):
        if s.lod: prof=[prof[0],max(prof,key=lambda a:a[0]),prof[-1]] if len(prof)>4 else prof
        n=len(path); P=[V((a[0],0,a[1])) for a in path]; sez=[]
        for i in range(n):
            a=P[i-1] if (i or chiuso) else None; b=P[(i+1)%n] if (i<n-1 or chiuso) else None
            n1=(P[i]-a).normalized().cross(SU) if a is not None else None; n2=(b-P[i]).normalized().cross(SU) if b is not None else None
            if n1 is None: d=n2
            elif n2 is None: d=n1
            else: d=(n1+n2); d=d/max(d.length_squared/2,.25)
            sez.append([P[i]+d*w+SU*(y+h) for w,h in prof])
        for i in range(n if chiuso else n-1):
            A,B=sez[i],sez[(i+1)%n]; dd=(P[(i+1)%n]-P[i]).normalized()
            for j in range(len(prof)-1):
                dw,dh=prof[j+1][0]-prof[j][0],prof[j+1][1]-prof[j][1]; nn=dd.cross(SU)*dh+SU*(-dw)
                s.f([A[j],B[j],B[j+1],A[j+1]],m,nn,None,tono)
        if not chiuso and not s.lod:
            for S,d in ((sez[0],P[0]-P[1]),(sez[-1],P[-1]-P[-2])): s.f(S,m,d,None,tono)
    # tornito: profilo [(raggio,y)]
    def tornio(s,c,prof,m,n=16,T=None,giro=(0,2*pi),tono=1):
        if s.lod: n=max(5,n//3); prof=prof if len(prof)<5 else prof[::2]+([prof[-1]] if len(prof)%2==0 else [])
        T=T or (lambda x,y,z:V((c[0]+x,c[1]+y,c[2]+z))); a=[giro[0]+(giro[1]-giro[0])*i/n for i in range(n+1)]; L=1
        for (r0,y0),(r1,y1) in zip(prof,prof[1:]):
            for i in range(n):
                c0,s0,c1,s1=math.cos(a[i]),math.sin(a[i]),math.cos(a[i+1]),math.sin(a[i+1])
                P=[T(r0*c0,y0,r0*s0),T(r0*c1,y0,r0*s1),T(r1*c1,y1,r1*s1),T(r1*c0,y1,r1*s0)]
                if r0<1e-4: P=P[1:]
                elif r1<1e-4: P=P[:3]
                cm,sm=(c0+c1)/2,(s0+s1)/2; o=T(0,0,0); nn=(T((y1-y0)*cm,-(r1-r0),(y1-y0)*sm)-o); s.f(P,m,nn,None,tono)
    def tubo(s,a,b,r,m,n=6):
        a,b=V(a),V(b); d=(b-a).normalized(); u=d.cross(V((0,1,0)) if abs(d.y)<.9 else V((1,0,0))).normalized(); w=d.cross(u)
        n=3 if s.lod else n
        for i in range(n):
            q=[u*math.cos(t)+w*math.sin(t) for t in (2*pi*i/n,2*pi*(i+1)/n)]; s.f([a+q[0]*r,a+q[1]*r,b+q[1]*r,b+q[0]*r],m,q[0]+q[1])
    # falda di coppi: gronda p0->p1, colmo c0->c1 (dallo stesso lato); onde vere
    def falda(s,p0,p1,c1,c0,spess=.10,m='coppi',onde=True):
        p0,p1,c0,c1=map(V,(p0,p1,c0,c1)); e=p1-p0; L=e.length; e/=L; h=(c0-p0); su=(h-e*h.dot(e)); H=su.length; su/=H; n=e.cross(su); n=n if n.y>0 else -n
        a0=h.dot(e); a1=(c1-p0).dot(e)
        def P(u,v,w): return p0+e*u+su*v+n*w
        if s.lod or not onde: s.f([p0+n*.05,p1+n*.05,c1+n*.05,c0+n*.05],m,n,[(0,0),(L/1.6,0),(a1/1.6,H/1.6),(a0/1.6,H/1.6)])
        else:
            k=max(1,round(L/.2)); pa=L/k; pr=[(0,.0),(.18,.055),(.5,.075),(.82,.055),(1,.0)] if s.coppi_fini else [(0,0),(.25,.06),(.75,.06),(1,0)] ; am=pa*.56; R=max(1,round(H/2.4)) if s.coppi_fini else 1
            def lim(u): # v massimo a quella u
                v=H
                if a0>1e-3 and u<a0: v=min(v,H*u/a0)
                if a1<L-1e-3 and u>a1: v=min(v,H*(L-u)/(L-a1))
                return max(v,0)
            for i in range(k):
                pts=[(i*pa+q*am,w+.015) for q,w in pr]+[((i+1)*pa,.015)]
                for (u0,w0),(u1,w1) in zip(pts,pts[1:]):
                    v0,v1=lim(u0),lim(u1)
                    if v0<.02 and v1<.02: continue
                    r=R if a0<1e-3 and a1>L-1e-3 else 1
                    for j in range(r): s.f([P(u0,v0*j/r,w0),P(u1,v1*j/r,w1),P(u1,v1*(j+1)/r,w1),P(u0,v0*(j+1)/r,w0)],m,n,[(u0/1.6,v0*j/r/1.6),(u1/1.6,v1*j/r/1.6),(u1/1.6,v1*(j+1)/r/1.6),(u0/1.6,v0*(j+1)/r/1.6)])
                # bocca del coppo in gronda
                s.f([P(u,0,w) for u,w in pts[:-1]]+[P(pts[-2][0],0,-.02),P(pts[0][0],0,-.02)],m,-su,[(.02*q,.02) for q in range(len(pts)+1)],.55)
        s.f([p0,p1,p1-SU*spess,p0-SU*spess],'cornice',-su); s.f([p0-SU*spess,p1-SU*spess,c1-SU*spess,c0-SU*spess],'cornice',(0,-1,0))
    def colmo(s,a,b,r=.13):
        a,b=V(a),V(b); L=(b-a).length; k=1 if s.lod else max(1,round(L/.45)); d=(b-a)/L; w=d.cross(SU).normalized(); up=w.cross(d); up=up if up.y>0 else -up
        for i in range(k):
            p,q=a+(b-a)*i/k,a+(b-a)*(i+1)/k+d*.03; N=2 if s.lod else 5; r1=r*1.12
            A=[p+w*r*math.cos(pi*j/N)+up*(r*math.sin(pi*j/N)+.03) for j in range(N+1)]; C=[q+w*r1*math.cos(pi*j/N)+up*(r1*math.sin(pi*j/N)+.04) for j in range(N+1)]
            t=s.rnd.uniform(.8,1.15)
            for j in range(N): s.f([A[j],A[j+1],C[j+1],C[j]],'coppi',up+w*math.cos(pi*(j+.5)/N),[(.02+.05*j/N,.05+i*.25),(.02+.05*(j+1)/N,.05+i*.25),(.02+.05*(j+1)/N,.27+i*.25),(.02+.05*j/N,.27+i*.25)],t)
    # tetto a padiglione o a capanna su un rettangolo locale con trasformazione T(x,z)->(x,z)
    def tetto(s,x0,x1,z0,z1,y,h,sp=.35,tipo='padiglione',T=None,asse=None,onde=True):
        T=T or (lambda x,z:(x,z)); P=lambda x,yy,z:V((T(x,z)[0],yy,T(x,z)[1])); x0-=sp;x1+=sp;z0-=sp;z1+=sp; W,D=x1-x0,z1-z0; asse=asse or ('x' if W>=D else 'z')
        if asse=='x':
            m=(z0+z1)/2; r=min(D/2,W/2) if tipo=='padiglione' else 0; a,b=P(x0+r,y+h,m),P(x1-r,y+h,m)
            s.falda(P(x0,y,z1),P(x1,y,z1),b,a,onde=onde); s.falda(P(x1,y,z0),P(x0,y,z0),a,b,onde=onde)
            if r: s.falda(P(x1,y,z1),P(x1,y,z0),b,b,onde=onde); s.falda(P(x0,y,z0),P(x0,y,z1),a,a,onde=onde); an=[(P(x0,y,z0),a),(P(x0,y,z1),a),(P(x1,y,z0),b),(P(x1,y,z1),b)]
            else: an=[]
        else:
            m=(x0+x1)/2; r=min(D/2,W/2) if tipo=='padiglione' else 0; a,b=P(m,y+h,z0+r),P(m,y+h,z1-r)
            s.falda(P(x1,y,z1),P(x1,y,z0),a,b,onde=onde); s.falda(P(x0,y,z0),P(x0,y,z1),b,a,onde=onde)
            if r: s.falda(P(x1,y,z0),P(x0,y,z0),a,a,onde=onde); s.falda(P(x0,y,z1),P(x1,y,z1),b,b,onde=onde); an=[(P(x0,y,z0),a),(P(x1,y,z0),a),(P(x0,y,z1),b),(P(x1,y,z1),b)]
            else: an=[]
        if (b-a).length>.3: s.colmo(a,b)
        if not s.lod:
            for p,q in an: s.colmo(p,q)
    # siepe lungo una linea: anima scura + ciuffi di foglie
    def siepe(s,a,b,larg,alt,y=0,q=0,fitta=9,m='foglie'):
        a,b=V((a[0],y,a[1])),V((b[0],y,b[1])); d=b-a; L=d.length; d/=L; w=d.cross(SU)
        T=lambda x,yy,z:a+d*x+SU*yy+w*z; UV=[(q%2*.5+.12,.62-(q//2)*.5),(q%2*.5+.38,.62-(q//2)*.5),(q%2*.5+.38,.88-(q//2)*.5),(q%2*.5+.12,.88-(q//2)*.5)]
        i=.10; X=(i,L-i); Z=(-larg/2+i,larg/2-i); c=T(L/2,alt/2,0)
        k=1 if s.lod else max(1,round(L/.9))
        for i in range(k):
            u0,u1=X[0]+(X[1]-X[0])*i/k,X[0]+(X[1]-X[0])*(i+1)/k; al=[alt-.10*s.rnd.random() for _ in '12']
            for ps,n in (([(u0,0,Z[0]),(u1,0,Z[0]),(u1,alt-i*0-.1,Z[0]),(u0,alt-.1,Z[0])],-w),([(u0,0,Z[1]),(u1,0,Z[1]),(u1,alt-.1,Z[1]),(u0,alt-.1,Z[1])],w),([(u0,alt-.1,Z[0]),(u1,alt-.1,Z[0]),(u1,alt-.1,Z[1]),(u0,alt-.1,Z[1])],SU)): s.f([T(*v) for v in ps],m,n,UV,.72 if not s.lod else .95)
        for x,n in ((X[0],-d),(X[1],d)): s.f([T(x,0,Z[0]),T(x,0,Z[1]),T(x,alt-.1,Z[1]),T(x,alt-.1,Z[0])],m,n,UV,.72)
        if s.lod: return
        per=2*alt+larg
        for k in range(int(L*fitta*per/3)):
            x=s.rnd.uniform(.05,L-.05); t=s.rnd.uniform(0,per)
            if t<alt: p,n=T(x,t,-larg/2),-w
            elif t<alt+larg: p,n=T(x,alt,t-alt-larg/2),SU
            else: p,n=T(x,per-t,larg/2),w
            s.ciuffo(p,(n+V([s.rnd.gauss(0,.45) for _ in '123'])).normalized(),s.rnd.uniform(.26,.42),q,s.rnd.uniform(.8,1.15))
        for e,n in ((T(0,0,0),-d),(T(L,0,0),d)):
            for k in range(int(larg*alt*fitta/1.6)): s.ciuffo(e+w*s.rnd.uniform(-larg/2,larg/2)+SU*s.rnd.uniform(.1,alt),(n+V([s.rnd.gauss(0,.4) for _ in '123'])).normalized(),.36,q)
    def ciuffo(s,p,n,r,q=0,tono=1):
        u=n.cross(V((s.rnd.gauss(0,1),s.rnd.gauss(0,1),s.rnd.gauss(0,1)))).normalized(); w=n.cross(u); a,b=q%2*.5,.5-(q//2)*.5
        s.f([p-u*r-w*r,p+u*r-w*r,p+u*r+w*r,p-u*r+w*r],'foglie',n,[(a,b),(a+.5,b),(a+.5,b+.5),(a,b+.5)] ,tono)
    def cespuglio(s,c,r,alt,q=0,k=26):
        if s.lod: k=4
        for i in range(k):
            a=i*2.4; h=(i+.5)/k; rr=math.sqrt(max(0,1-(h*1.7-.7)**2)); n=V((math.cos(a)*rr,h*1.7-.7,math.sin(a)*rr)); p=V(c)+V((n.x*r*.75,alt*(.25+.62*h),n.z*r*.75))
            s.ciuffo(p,(n+SU*.35).normalized(),r*(.55 if not s.lod else .9),q,.7+.45*h)
    def vaso(s,x,z,y=0,r=.3,h=.5,q=2,pianta=.5,alt=.6):
        s.tornio((x,y,z),[(0,0),(r*.68,0),(r*.9,h*.8),(r*.92,h*.82),(r*1.08,h*.82),(r*1.08,h),(r*.9,h),(r*.88,h*.88),(0,h*.88)],'cotto',14); s.cespuglio((x,y+h*.8,z),pianta,alt,q,18)
    def ringhiera(s,path,y,h=1.0,m='ferro',passo=.13,chiuso=False):
        P=[V((a[0],y,a[1])) for a in path]
        for a,b in list(zip(P,P[1:]))+([(P[-1],P[0])] if chiuso else []):
            L=(b-a).length; d=(b-a)/L; w=d.cross(SU); T=lambda x,yy,z:a+d*x+SU*yy+w*z
            s.scatola(0,L,h-.045,h,-.025,.025,m,T=T); 
            if s.lod: continue
            s.scatola(0,L,.08,.105,-.015,.015,m,T=T); k=max(1,round(L/passo))
            for i in range(k+1):
                g=.016 if i%12==0 or i==k else .0075; x=L*i/k; 
                for zz,nn in ((g,w),(-g,-w)): s.f([T(x-g,0,zz),T(x+g,0,zz),T(x+g,h-.04,zz),T(x-g,h-.04,zz)],m,nn)
                for xx,nn in ((x+g,d),(x-g,-d)): s.f([T(xx,0,-g),T(xx,0,g),T(xx,h-.04,g),T(xx,h-.04,-g)],m,nn)
    def merli(s,path,y,m,chiuso=True,largo=.75,vuoto=.6,h=.75,sp=.4,din=0):
        P=[V((a[0],y,a[1])) for a in path]
        for a,b in list(zip(P,P[1:]))+([(P[-1],P[0])] if chiuso else []):
            L=(b-a).length; d=(b-a)/L; w=d.cross(SU); T=lambda x,yy,z:a+d*x+SU*yy+w*(z+din); k=max(1,round((L-largo)/(largo+vuoto)))
            pa=(L-largo)/k
            for i in range(k+1): s.scatola(i*pa,i*pa+largo,0,h,-sp,0,m,.03,T=T,senza='b')
class Parete:
    # parete da a a b (x,z): il fuori e' d x su (chi va da ovest a est ha il fuori a sud)
    def __init__(s,B,a,b,y=0): s.B=B; s.o=V((a[0],y,a[1])); d=V((b[0]-a[0],0,b[1]-a[1])); s.L=d.length; s.d=d/s.L; s.n=s.d.cross(SU)
    def p(s,u,v,w=0): return s.o+s.d*u+SU*v+s.n*w
    def T(s,x,y,z): return s.p(x,y,z)
    def box(s,u0,u1,v0,v1,w0,w1,m,sm=0,tono=1,senza=''): s.B.scatola(u0,u1,v0,v1,w0,w1,m,sm,s.T,tono,senza+'w')
    def contorno(s,f,k=0,n=None):
        # f: dict u,v,w,h (altezza totale), arco: raggio freccia (0 = dritto, 'tondo')
        u,v,w,h=f['u'],f['v'],f['w']/2+k,f['h']; ar=f.get('arco'); n=n or (6 if s.B.lod else 20 if f['w']>1.35 else 8 if s.B.semplice else 12)
        if ar=='cerchio': return [(u+w*math.cos(2*pi*i/n),v+f['h']/2+w*math.sin(2*pi*i/n)) for i in range(n)]
        if not ar: return [(u-w,v-(k if f.get('dav') else 0)),(u+w,v-(k if f.get('dav') else 0)),(u+w,v+h+k),(u-w,v+h+k)]
        fr=f['w']/2 if ar=='tondo' else ar; r0=(f['w']**2/4+fr*fr)/(2*fr); r=r0+k; cy=v+h-r0; a=math.asin(min(1,w/r)); 
        return [(u-w,v),(u+w,v)]+[(u+r*math.sin(a-2*a*i/n),cy+r*math.cos(a-2*a*i/n)) for i in range(n+1)]
    def muro(s,sagoma,m,fori=(),tono=1,sotto=0):
        # sagoma: altezza oppure poligono [(u,v)]
        B=s.B; pol=[(0,-sotto),(s.L,-sotto),(s.L,sagoma),(0,sagoma)] if not isinstance(sagoma,(list,tuple)) else sagoma
        if B.lod:
            for t in triangola(pol,[],99): B.f([s.p(*q) for q in t],m,s.n)
            for f in fori:
                g=f.get('m1','vetro' if f.get('stile','finestra') in('finestra','vetrata') else 'legno' if 'porta' in f.get('stile','') else 'buio')
                B.f([s.p(a,b,.03) for a,b in s.contorno(f)],g,s.n)
            return
        C=[s.contorno(f) for f in fori]
        for t in triangola(pol,C,B.passo): B.f([s.p(*q) for q in t],m,s.n,None,tono)
        for f,c in zip(fori,C):
            pr=f.get('prof',.28); cu=sum(a for a,b in c)/len(c); cv=sum(b for a,b in c)/len(c)
            for (a,b) in zip(c,c[1:]+c[:1]):
                mm=((a[0]+b[0])/2,(a[1]+b[1])/2); B.f([s.p(*a),s.p(*b),s.p(*b,-pr),s.p(*a,-pr)],f.get('mi',m),s.p(cu,cv)-s.p(*mm),None,.92)
            s.riempi(f,pr)
    def riempi(s,f,pr):
        B=s.B; st=f.get('stile','finestra'); u,v,w,h=f['u'],f['v'],f['w'],f['h']; ar=f.get('arco'); c=s.contorno(f); mt=f.get('telaio','legno')
        if st=='niente': return
        if st=='buio': B.f([s.p(*q,-pr) for q in c],'buio',s.n); return
        if st in('finestra','vetrata'):
            z=-pr+.06; B.f([s.p(*q,z-.03) for q in c],f.get('vetro','vetro'),s.n); g=.05
            cc=[(u+(a-u)*(1-2*g/w),v+h/2+(b-v-h/2)*(1-2*g/h)) for a,b in c]
            for i in range(len(c)):
                j=(i+1)%len(c); B.f([s.p(*c[i],z),s.p(*c[j],z),s.p(*cc[j],z),s.p(*cc[i],z)],mt,s.n); B.f([s.p(*cc[i],z),s.p(*cc[j],z),s.p(*cc[j],z-.03),s.p(*cc[i],z-.03)],mt,s.p(u,v+h/2)-s.p(*cc[i]))
            nu=f.get('nu',2); top=lambda x: h if not ar else (lambda fr,r:(h-r+math.sqrt(max(0,r*r-(x-u)**2))))(*( (lambda fr:(fr,(w*w/4+fr*fr)/(2*fr)))(w/2 if ar in('tondo','cerchio') else ar)))
            for i in range(1,nu):
                x=u-w/2+w*i/nu; t=top(x); b0=0 if ar!='cerchio' else h-t; s.box(x-.03,x+.03,v+b0,v+t-.02,z-.03,z+.015,mt)
            for tr in f.get('trav',[]): s.box(u-w/2,u+w/2,v+tr-.03,v+tr+.03,z-.03,z+.012,mt)
        elif st.startswith('porta'):
            z=-pr+.05; hr=h if not ar else (h-(w/2 if ar=='tondo' else ar)); B.f([s.p(*q,z) for q in c],'legno',s.n,None,.75)
            if ar: s.box(u-w/2,u+w/2,v+hr-.05,v+hr+.05,z,z+.06,'legno',.01)
            s.box(u-.035,u+.035,v,v+hr,z,z+.055,'legno',.01)
            for k in (-1,1):
                x0,x1=(u-w/2+.07,u-.08) if k<0 else (u+.08,u+w/2-.07); hh=[(.12,.30),(.36,.62),(.68,.96)] if hr>2.3 else [(.08,.42),(.5,.95)]
                for a,b in hh: s.box(x0,x1,v+hr*a,v+hr*b,z,z+.035,'legno',.03,1.15)
                s.box(u+k*.12-.015,u+k*.12+.015,v+1.0,v+1.16,z+.03,z+.085,'ferro')
        if f.get('pers'):
            hp=h-(ar if isinstance(ar,(int,float)) else 0)
            for k in (-1,1):
                x0,x1=(u-w-.02,u-w/2-.02) if k<0 else (u+w/2+.02,u+w+.02)
                s.box(x0,x1,v,v+hp,.03,.07,'persiana',.006); 
                for j in range(1,int(hp/.15)): s.box(x0+.05,x1-.05,v+j*.15,v+j*.15+.075,.07,.085,'persiana',tono=1.3,senza='b')
    # cornice in rilievo intorno a un foro
    def mostra(s,f,larg,spo,m,dav=True,mens=False,chiave=False,sm=.02):
        B=s.B
        if B.lod:
            return
        ar=f.get('arco'); a=s.contorno(f); b=s.contorno(f,larg); 
        if not ar: idx=[(1,2),(2,3),(3,0)]
        elif ar=='cerchio': idx=[(i,(i+1)%len(a)) for i in range(len(a))]
        else: idx=[(i,(i+1)%len(a)) for i in range(1,len(a))]
        for i,j in idx:
            c=(s.p(f['u'],f['v']+f['h']/2)); P=lambda q,w:s.p(q[0],q[1],w); mix=lambda q,r,t:(q[0]+(r[0]-q[0])*t,q[1]+(r[1]-q[1])*t); ex=P(mix(b[i],b[j],.5),0)-P(mix(a[i],a[j],.5),0); t=sm/larg
            ai,aj,bi,bj=mix(a[i],b[i],t),mix(a[j],b[j],t),mix(b[i],a[i],t),mix(b[j],a[j],t)
            if B.semplice: B.f([P(a[i],-.02),P(a[j],-.02),P(a[j],spo),P(a[i],spo)],m,-ex); B.f([P(a[i],spo),P(a[j],spo),P(b[j],spo),P(b[i],spo)],m,s.n); B.f([P(b[i],spo),P(b[j],spo),P(b[j],0),P(b[i],0)],m,ex); continue
            B.f([P(a[i],0),P(a[j],0),P(a[j],spo-sm),P(a[i],spo-sm)],m,-ex); B.f([P(a[i],spo-sm),P(a[j],spo-sm),P(aj,spo),P(ai,spo)],m,s.n-ex); B.f([P(ai,spo),P(aj,spo),P(bj,spo),P(bi,spo)],m,s.n)
            B.f([P(bi,spo),P(bj,spo),P(b[j],spo-sm),P(b[i],spo-sm)],m,s.n+ex); B.f([P(b[i],spo-sm),P(b[j],spo-sm),P(b[j],0),P(b[i],0)],m,ex)
        u,v,w,h=f['u'],f['v'],f['w'],f['h']
        if dav and f['v']>.3: s.box(u-w/2-larg-.06,u+w/2+larg+.06,v-.12,v,-.02,spo+.08,m,.02)
        if mens:
            y=v+h+larg; s.fascia(u-w/2-larg-.1,u+w/2+larg+.1,y,[(0,0),(.05,.0),(.07,.05),(.14,.10),(.18,.12),(.18,.17),(0,.20)],m)
        if chiave: s.box(u-.13,u+.13,v+h-.02,v+h+larg+.12,0,spo+.07,m,.02)
    def conci_arco(s,f,larg,spo,m,n=17):
        if s.B.lod: return
        n|=1; w,h=f['w'],f['h']; r=w/2; cy=f['v']+h-r; R=r+larg
        for i in range(n):
            a0,a1=pi*i/n+.012/r,pi*(i+1)/n-.012/r; P=lambda rr,a,ww:s.p(f['u']-rr*math.cos(a),cy+rr*math.sin(a),ww); am=(a0+a1)/2; c=P((r+R)/2,am,0); t=s.B.rnd.uniform(.86,1.1); k=.018; da=k/r
            q=lambda ps:s.B.f(ps,m,sum(ps,V((0,0,0)))/4-c,None,t)
            q([P(r+k,a0+da,spo),P(r+k,a1-da,spo),P(R-k,a1-da,spo),P(R-k,a0+da,spo)]); q([P(r,a0,0),P(r,a1,0),P(r+k,a1-da,spo),P(r+k,a0+da,spo)]); q([P(R,a0,0),P(R,a1,0),P(R-k,a1-da,spo),P(R-k,a0+da,spo)])
            q([P(r,a0,0),P(R,a0,0),P(R-k,a0+da,spo),P(r+k,a0+da,spo)]); q([P(r,a1,0),P(R,a1,0),P(R-k,a1-da,spo),P(r+k,a1-da,spo)])
    def fascia(s,u0,u1,v,prof,m,tono=1):
        a,b=s.p(u0,0),s.p(u1,0); s.B.cornicione([(a.x,a.z),(b.x,b.z)],s.o.y+v,prof,m,tono=tono)
        if not s.B.lod: # testate piegate: chiusura semplice gia' fatta da cornicione
            pass
    def cantonali(s,h,m,largo=.5,alto=.32,spo=.04,dove='ab',v0=0):
        if s.B.lod: return
        for e in dove:
            for i in range(int((h-v0)/alto)):
                l=largo*(1 if i%2 else .65); u0,u1=(-spo,l) if e=='a' else (s.L-l,s.L+spo); s.box(u0,u1,v0+i*alto+.008,v0+(i+1)*alto-.008,0,spo,m,0 if s.B.semplice else .015,s.B.rnd.uniform(.9,1.08))
    def lesena(s,u,larg,v0,v1,spo,m,cap=True):
        if s.B.lod: s.box(u-larg/2,u+larg/2,v0,v1,0,spo,m); return
        b=.0
        s.box(u-larg/2-.06,u+larg/2+.06,v0,v0+.28,0,spo+.06,m,.02); s.box(u-larg/2-.03,u+larg/2+.03,v0+.28,v0+.38,0,spo+.03,m,.03); s.box(u-larg/2,u+larg/2,v0+.38,v1-(.5 if cap else 0),0,spo,m,.012)
        if cap:
            s.box(u-larg/2-.02,u+larg/2+.02,v1-.56,v1-.5,0,spo+.03,m,.02); s.box(u-larg/2-.01,u+larg/2+.01,v1-.5,v1-.14,0,spo+.03,m,.04); s.box(u-larg/2-.08,u+larg/2+.08,v1-.14,v1,0,spo+.10,m,.03)
            for k in (-1,1) if s.B.volutine else ():
                c=(u+k*(larg/2+.0),v1-.26); s.B.tornio((0,0,0),[(0,spo+.07),(.06,spo+.085),(.10,spo+.07),(.115,spo+.02)],m,10,T=lambda x,y,z,c=c:s.p(c[0]+x,c[1]+z,y))
    def curva(s,pts,larg,w0,w1,m,chiusa=False):
        # nastro in rilievo lungo punti (u,v): faccia davanti e due fianchi
        n=len(pts); S=[]
        for i in range(n):
            a=pts[i-1] if i or chiusa else pts[i]; b=pts[(i+1)%n] if i<n-1 or chiusa else pts[i]; dx,dy=b[0]-a[0],b[1]-a[1]; l=math.hypot(dx,dy) or 1; k=(larg(i/(n-1)) if callable(larg) else larg)/2; S.append(((pts[i][0]-dy/l*k,pts[i][1]+dx/l*k),(pts[i][0]+dy/l*k,pts[i][1]-dx/l*k)))
        for i in range(n if chiusa else n-1):
            (a,b),(c,d)=S[i],S[(i+1)%n]; s.B.f([s.p(*a,w1),s.p(*b,w1),s.p(*d,w1),s.p(*c,w1)],m,s.n); ex=s.p(*a)-s.p(*b); s.B.f([s.p(*a,w0),s.p(*a,w1),s.p(*c,w1),s.p(*c,w0)],m,ex); s.B.f([s.p(*b,w0),s.p(*b,w1),s.p(*d,w1),s.p(*d,w0)],m,-ex)
        if not chiusa:
            for (a,b),d in ((S[0],V((pts[0][0]-pts[1][0],pts[0][1]-pts[1][1]))),(S[-1],V((pts[-1][0]-pts[-2][0],pts[-1][1]-pts[-2][1])))): s.B.f([s.p(*a,w0),s.p(*b,w0),s.p(*b,w1),s.p(*a,w1)],m,s.d*d.x+SU*d.y)
    def balcone(s,u,v,larg,spo,m='pietra',fiori=True):
        s.fascia(u-larg/2,u+larg/2,v,[(0,-.16),(spo-.06,-.16),(spo-.02,-.10),(spo+.03,-.08),(spo+.03,0),(0,0)],m)
        a,b,c,d=[s.p(x,0,w) for x,w in ((u-larg/2+.05,0),(u-larg/2+.05,spo-.05),(u+larg/2-.05,spo-.05),(u+larg/2-.05,0))]; s.B.ringhiera([(q.x,q.z) for q in (d,c,b,a)],s.o.y+v,.95)
        if s.B.lod: return
        for k in (-1,0,1) if larg>2.2 else (-1,1):
            x=u+k*(larg/2-.3); s.box(x-.09,x+.09,v-.55,v-.16,0,spo*.45,m,.05); s.box(x-.09,x+.09,v-.32,v-.16,0,spo*.85,m,.05)
        if fiori:
            for k in (-1,1): q=s.p(u+k*(larg/2-.35),v,spo-.25); s.B.vaso(q.x,q.z,q.y,.14,.2,2,.27,.4)
    def lanterna(s,u,v,spo=.45,luce=True):
        if not s.B.lod:
            s.box(u-.02,u+.02,v+.42,v+.46,0,spo+.02,'ferro'); s.box(u-.05,u+.05,v+.25,v+.6,0,.03,'ferro'); s.box(u-.015,u+.015,v+.3,v+.44,spo-.015,spo+.015,'ferro')
            q=s.p(u,v,spo); s.B.tornio((q.x,q.y,q.z),[(.0,-.02),(.07,0),(.075,.02)],'ferro',6); s.B.tornio((q.x,q.y,q.z),[(.06,.02),(.095,.24)],'luce',6); s.B.tornio((q.x,q.y,q.z),[(.12,.24),(.07,.31),(.02,.36),(0,.37)],'ferro',6)
        if luce: q=s.p(u,v+.12,spo); s.B.luci.append([round(c,2) for c in q])
def dentro(p,pol):
    x,y=p; r=False; j=len(pol)-1
    for i in range(len(pol)):
        a,b=pol[i],pol[j]
        if (a[1]>y)!=(b[1]>y) and x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]: r=not r
        j=i
    return r
def dist(p,a,b):
    dx,dy=b[0]-a[0],b[1]-a[1]; t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/((dx*dx+dy*dy) or 1))); return math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)
def triangola(pol,fori,passo):
    pol=[tuple(q[:2]) for q in pol]; C=[pol]+[list(f) for f in fori]; P=[];E=[]
    for k,c in enumerate(C):
        q=[]
        for a,b in zip(c,c[1:]+c[:1]):
            n=1 if k else max(1,int(math.ceil(math.dist(a,b)/passo-.3))); q+=[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n)]
        i0=len(P); P+=q; E+=[(i0+i,i0+(i+1)%len(q)) for i in range(len(q))]
    xs=[p[0] for p in pol]; ys=[p[1] for p in pol]; nx,ny=int((max(xs)-min(xs))/passo),int((max(ys)-min(ys))/passo)
    lat=[(a,b) for c in C for a,b in zip(c,c[1:]+c[:1])]
    for i in range(1,nx+1):
        for j in range(1,ny+1):
            q=(min(xs)+(max(xs)-min(xs))*(i)/(nx+1),min(ys)+(max(ys)-min(ys))*(j)/(ny+1))
            if dentro(q,pol) and not any(dentro(q,f) for f in C[1:]) and min(dist(q,a,b) for a,b in lat)>passo*.35: P.append(q)
    v,e,f,*_=G.delaunay_2d_cdt([V(p) for p in P],E,[],0,1e-5); R=[]
    for t in f:
        c=(sum(v[i].x for i in t)/3,sum(v[i].y for i in t)/3)
        if dentro(c,pol) and not any(dentro(c,h) for h in C[1:]): R.append([(v[i].x,v[i].y) for i in t])
    return R
def materiale(n,luogo):
    tr,lato,t,ru,me=MAT[n]; m=bpy.data.materials.new(n); m.use_nodes=True; N=m.node_tree; b=N.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=ru; b.inputs['Metallic'].default_value=me; b.inputs['Base Color'].default_value=(*t,1); m.use_backface_culling=n not in('foglie','stoffa','rete','reteverde','blu','bverde','bianco','brosso')
    if tr:
        f=TR+(tr+'_'+luogo if n=='scritta' else tr); i=N.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(f+'_c.png'); N.links.new(i.outputs[0],b.inputs['Base Color'])
        if n in('foglie','rete','reteverde'): r=N.nodes.new('ShaderNodeMath'); r.operation='ROUND'; N.links.new(i.outputs[1],r.inputs[0]); N.links.new(r.outputs[0],b.inputs['Alpha'])
        if os.path.exists(f+'_n.png'):
            j=N.nodes.new('ShaderNodeTexImage'); j.image=bpy.data.images.load(f+'_n.png'); j.image.colorspace_settings.name='Non-Color'; k=N.nodes.new('ShaderNodeNormalMap'); N.links.new(j.outputs[0],k.inputs[1]); N.links.new(k.outputs[0],b.inputs['Normal'])
    if n=='luce': b.inputs['Emission Color'].default_value=(1,.62,.28,1); b.inputs['Emission Strength'].default_value=2.5
    if n=='sala': b.inputs['Emission Color'].default_value=(.75,.45,.20,1); b.inputs['Emission Strength'].default_value=.38
    if n=='vetrob': b.inputs['Alpha'].default_value=.22; m.blend_method='BLEND'
    return m
def occlusione(B,terra=None,raggi=20,lung=5.):
    vs=[];fs=[]
    for m,L in B.F.items():
        if m in('foglie','vetrob','ferro','rete','reteverde'): continue
        for p,*_ in L: i=len(vs); vs+=p; fs.append(list(range(i,i+len(p))))
    if terra is not None: i=len(vs); vs+=[V((x,terra,z)) for x,z in ((-300,-300),(300,-300),(300,300),(-300,300))]; fs.append([i,i+1,i+2,i+3])
    t=BVHTree.FromPolygons(vs,fs); R=random.Random(3); dirs=[]
    for i in range(raggi):
        r=math.sqrt((i+.5)/raggi); a=i*2.39996; dirs.append((r*math.cos(a),r*math.sin(a),math.sqrt(1-r*r)))
    mem={}
    def ao(p,n,c):
        k=(round(p.x,2),round(p.y,2),round(p.z,2),round(n.x,1),round(n.y,1),round(n.z,1)); a=mem.get(k)
        if a is None:
            q=p+(c-p)*.03+n*.02; u=n.orthogonal().normalized(); w=n.cross(u); s=0
            for x,y,z in dirs:
                h=t.ray_cast(q,u*x+w*y+n*z,lung)
                if h[0] is not None: s+=1-(h[3]/lung)**.7
            a=mem[k]=1-s/raggi
        return a
    return ao
def consegna(B,nome,luogo,origine,terra=0,sporco=True,lung=5.,mat=None):
    # B in metri del mondo -> oggetto con origine in "origine" (x,z)
    ao=occlusione(B,terra,20 if B.lod==0 else 10,lung); ob=[]; O=V((origine[0],0,origine[1])); tot=0
    for m,L in B.F.items():
        vs=[];fs=[];uv=[];col=[]; lato=MAT[m][1]; ha=MAT[m][0]; mem={}
        for p,u,tono,n in L:
            idx=[]
            for q in p:
                k=(round(q.x,4),round(q.y,4),round(q.z,4)); i=mem.get(k)
                if i is None or m=='foglie': i=len(vs); mem[k]=i; r=q-O; vs.append((r.x,-r.z,r.y))
                idx.append(i)
            if len(set(idx))<3: continue
            if len(set(idx))<len(idx):
                kk=[i for i in range(len(idx)) if idx[i] not in idx[:i]]; idx=[idx[i] for i in kk]; p=[p[i] for i in kk]; u=[u[i] for i in kk] if u else None
            fs.append(idx); c=sum(p,V((0,0,0)))/len(p)
            if u: uv+=u
            elif ha:
                if abs(n.y)>.72: uv+=[(q.x/lato,-q.z/lato) for q in p]
                else: t=SU.cross(n).normalized(); uv+=[(q.dot(t)/lato,q.y/lato) for q in p]
            else: uv+=[(0,0)]*len(p)
            for q in p:
                a=1 if m in('vetrob','luce','scritta','rete','reteverde') else ao(q,n if m!='foglie' else SU,c); a=.38+.62*max(0,a)**1.1
                w=[a,a,a]
                if sporco and m in('tufo','tufo5','viad','pietra','intonaco','ocra','cornice','cornicetufo') and abs(n.y)<.7:
                    d=max(0,1-(q.y-(terra or 0))/1.0)*.16 if q.y>-.5 else .16; w=[a*(1-d*.8),a*(1-d),a*(1-d*1.35)]
                col+=[round(min(1,x*tono)*50)/50 for x in w]+[1]
        me=bpy.data.meshes.new(nome+'_'+m); me.from_pydata(vs,[],fs); 
        ul=me.uv_layers.new(name='UVMap'); ul.data.foreach_set('uv',[round(x*256)/256 for q in uv for x in q]); ca=me.color_attributes.new('Color','FLOAT_COLOR','CORNER'); ca.data.foreach_set('color',col); me.color_attributes.active_color=ca
        me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(38 if m!='foglie' else 1)); me.materials.append(mat[m]); me.validate(clean_customdata=False); me.update(); me.calc_loop_triangles(); tot+=len(me.loop_triangles)
        o=bpy.data.objects.new(nome+'_'+m,me); bpy.context.collection.objects.link(o); ob.append(o)
    pa=bpy.data.objects.new(nome,None); bpy.context.collection.objects.link(pa)
    for o in ob: o.parent=pa
    print(luogo,nome,'triangoli',tot,{m:sum(len(p)-2 for p,*_ in L) for m,L in B.F.items()}); return pa,tot
def pulisci(): bpy.ops.wm.read_factory_settings(use_empty=True)
def scrivi(luogo,meta):
    bpy.ops.export_scene.gltf(filepath=FUORI+luogo+'.glb',export_format='GLB',export_yup=True,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_animations=False,export_materials='EXPORT',export_tangents=False,export_extras=False)
    json.dump(meta,open(FUORI+luogo+'.meta.json','w'),ensure_ascii=False)
def produci(luogo,costruisci,origine,rot=0,impronta=None,terra=0,lung=5.,extra=None):
    """costruisci(B) lavora in coordinate mondo se rot=0, altrimenti in coordinate locali con origine (0,0)"""
    pulisci(); mm={}; B0=None
    class D(dict):
        def __missing__(s,k): s[k]=materiale(k,luogo); return s[k]
    mm=D()
    for l,n in ((0,'vicino'),(1,'lontano')):
        B=Muratore(l); costruisci(B); consegna(B,n,luogo,origine if rot==0 else (0,0),terra,lung=lung,mat=mm); B0=B0 or B
    ox,oz=origine if rot==0 else (0,0); q=lambda v:round(v,2)
    ur=[{'c':[q((a+d)/2-ox),q((b+e)/2),q((c+f)/2-oz)],'m':[q((d-a)/2),q((e-b)/2),q((f-c)/2)]} for a,b,c,d,e,f in B0.urti]
    me=dict(pos=list(origine),rot=rot,impronta=impronta or [],urti=ur,porte=[dict(p,p=[q(p['p'][0]-ox),q(p['p'][1]),q(p['p'][2]-oz)]) for p in B0.porte],luci=[[q(l[0]-ox),l[1],q(l[2]-oz)] for l in B0.luci],piani=[dict(y=y,r=[q(a-ox),q(b-oz),q(c-ox),q(d-oz)]) for a,b,c,d,y in B0.piani]); me.update(extra or {}); scrivi(luogo,me)
# ---- aggiunte per scalinata, stadio, stazione nuova, tensostruttura
_TERRA=None
def terra_vera(x,z):
    """quota vera del terreno in metri del gioco (copia del campo 'terra' di pianta.json in officina)"""
    global _TERRA
    if _TERRA is None: _TERRA=json.load(open('/opt/lavoro/luoghi/terra.json'))
    t=_TERRA; h,nx=t['h'],t['nx']; fx=min(max((x-t['x0'])/t['passo'],0),nx-1.001); fz=min(max((z-t['z0'])/t['passo'],0),t['nz']-1.001); i,j=int(fx),int(fz); u,w=fx-i,fz-j
    return ((h[j*nx+i]*(1-u)+h[j*nx+i+1]*u)*(1-w)+(h[(j+1)*nx+i]*(1-u)+h[(j+1)*nx+i+1]*u)*w)/100
_materiale0=materiale
def materiale(n,luogo):
    """come prima, ma ogni materiale che comincia per 'rete' ha i fori della sua trama"""
    if not n.startswith('rete') or n in('rete','reteverde'): return _materiale0(n,luogo)
    m=_materiale0(n,luogo); m.use_backface_culling=False; N=m.node_tree; i=[k for k in N.nodes if k.type=='TEX_IMAGE'][0]; r=N.nodes.new('ShaderNodeMath'); r.operation='ROUND'; N.links.new(i.outputs[1],r.inputs[0]); N.links.new(r.outputs[0],N.nodes['Principled BSDF'].inputs['Alpha']); return m
def telo(B,a,b,y0,y1,m,lato=1,passo=None,f=None):
    """pannello verticale sottile (rete o griglia) da a a b (x,z): y0,y1 numeri o funzioni di (x,z); una faccia sola, il materiale si vede dai due lati"""
    L=math.dist(a,b); n=1 if B.lod or not passo else max(1,round(L/passo)); Y=lambda v,x,z:v(x,z) if callable(v) else v; P=[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n+1)]
    for i in range(n):
        p,q=P[i],P[i+1]; u0,u1=L*i/n/lato,L*(i+1)/n/lato; h0=Y(y1,*p)-Y(y0,*p); h1=Y(y1,*q)-Y(y0,*q); B.f([(p[0],Y(y0,*p),p[1]),(q[0],Y(y0,*q),q[1]),(q[0],Y(y1,*q),q[1]),(p[0],Y(y1,*p),p[1])],m,None,[(u0,0),(u1,0),(u1,h1/lato),(u0,h0/lato)])
def muretto(B,a,b,y0,y1,sp,m,passo=6,tono=1,capo=None,tcapo=1,smusso=.0):
    """muro da a a b (faccia fuori = destra di chi va da a a b), spesso sp verso dentro, piede e cima numeri o funzioni di (x,z)"""
    d=V((b[0]-a[0],0,b[1]-a[1])); L=d.length; d/=L; w=d.cross(SU); n=max(1,round(L/(passo if not B.lod else passo*3))); Y=lambda v,p:v(p.x,p.z) if callable(v) else v; O=V((a[0],0,a[1]))
    for i in range(n):
        p,q=O+d*L*i/n,O+d*L*(i+1)/n; b0,b1,t0,t1=Y(y0,p),Y(y0,q),Y(y1,p),Y(y1,q); t=tono(i) if callable(tono) else tono; k=[(b0,b1,t0,t1)]
        if not B.lod and min(t0-b0,t1-b1)>1.2: g0,g1=b0+(t0-b0)*.42,b1+(t1-b1)*.42; k=[(b0,b1,g0,g1),(g0,g1,t0,t1)]   # una riga in piu' per l'ombra al piede
        for c0,c1,e0,e1 in k:
            B.f([p+SU*c0,q+SU*c1,q+SU*e1,p+SU*e0],m,w,None,t); B.f([p-w*sp+SU*c0,q-w*sp+SU*c1,q-w*sp+SU*e1,p-w*sp+SU*e0],m,-w,None,t)
        B.f([p+SU*t0,q+SU*t1,q-w*sp+SU*t1,p-w*sp+SU*t0],capo or m,SU,None,t*tcapo)
        if i==0: B.f([p+SU*b0,p-w*sp+SU*b0,p-w*sp+SU*t0,p+SU*t0],m,-d,None,t)
        if i==n-1: B.f([q+SU*b1,q-w*sp+SU*b1,q-w*sp+SU*t1,q+SU*t1],m,d,None,t)
def ringhiera_salita(B,a,b,h,m,passo=.13,g=.011,montanti=None,corrente=.03):
    """ringhiera fra due punti 3D (piede), bacchette dritte e correnti inclinati"""
    a,b=V(a),V(b); L=(b-a).length; d=(b-a)/L; o=V((d.x,0,d.z)).normalized(); w=o.cross(SU)
    def asta(p,q,r,mm=m):
        e=(q-p).normalized(); u=w; v=e.cross(u).normalized()
        for s,t in ((u,v),(v,-u),(-u,-v),(-v,u)): B.f([p+s*r+t*r,p+s*r-t*r,q+s*r-t*r,q+s*r+t*r],mm,s)
    asta(a+SU*h,b+SU*h,corrente)
    if B.lod: asta(a+SU*h*.5,b+SU*h*.5,.02); return
    asta(a+SU*.1,b+SU*.1,.018); k=max(1,round(L/passo)); mo=montanti or 12
    for i in range(k+1):
        p=a+(b-a)*i/k; r=.028 if i%mo==0 or i==k else g
        for s in (w,-w): B.f([p-o*r+s*r,p+o*r+s*r,p+o*r+s*r+SU*h,p-o*r+s*r+SU*h],m,s)
        if r>.02 or g>.012:
            for s in (o,-o): B.f([p+s*r-w*r,p+s*r+w*r,p+s*r+w*r+SU*h,p+s*r-w*r+SU*h],m,s)
# ---- aggiunte per gli edifici pubblici moderni (municipio, stazione, poste, materna)
# materiali tinti: la stessa trama quasi bianca serve a piu' colori (la tinta va nel fattore colore, l'immagine e' una sola). nome:(trama, metri, tinta lineare, ruvidita, metallo)
TINTI={'rosa':('rigato',4,(.86,.43,.345),.9,0),'beige':('rigato',4,(.90,.65,.44),.9,0),'biancop':('rigato',4,(1,.98,.92),.88,0),'cementov':('cementovista',3,(1,.97,.9),.95,0),'mattoni':('mattonrossi',1.95,(.66,.70,.74),.9,0),
'betonelle':('betonelle',2,(1,1,1),.93,0),'tessere':('tessere',2,(1,1,1),.7,0),'muro':('neutro',4,(1,.995,.97),.92,0),'crema':('neutro',4,(.80,.64,.43),.92,0),'giallo':('neutro',4,(.86,.66,.16),.92,0),'zinco':(None,1,(.42,.43,.42),.45,.6),'grigio':('neutro',4,(.60,.575,.54),.93,0),
'doghe':('grecata',1,(.78,.62,.41),.6,.05),'verdetel':(None,1,(.035,.115,.075),.45,.25),'verdecanc':(None,1,(.012,.085,.045),.45,.3),'scurone':(None,1,(.020,.022,.035),.55,0),'brunoscuro':(None,1,(.085,.062,.052),.5,.2),'lamella':(None,1,(.82,.74,.58),.55,.05),'bordogiallo':(None,1,(.88,.78,.22),.5,0),
'vetrosp':(None,1,(.56,.66,.74),.06,.92),'ringhv':(None,1,(.13,.19,.10),.5,.25),'grata':(None,1,(.22,.22,.21),.5,.5),'portagr':(None,1,(.50,.49,.45),.55,.1),'tenda':(None,1,(.30,.31,.29),.5,0),'avviso':(None,1,(.85,.60,.02),.6,0),'piastre':('lastre',3,(.80,.78,.76),.9,0),'guaina':('neutro',4,(.42,.41,.39),.95,0)}
for k_,v_ in TINTI.items(): MAT[k_]=v_
_materiale=materiale
def materiale(n,luogo):
    if MAT.get(n) is not TINTI.get(n) or not TINTI[n][0]: return _materiale(n,luogo)   # se un altro script ridefinisce lo stesso nome in MAT vale il suo
    tr,lato,t,ru,me=TINTI[n]; m=bpy.data.materials.new(n); m.use_nodes=True; N=m.node_tree; b=N.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=ru; b.inputs['Metallic'].default_value=me; m.use_backface_culling=True
    im=lambda f:bpy.data.images.load(TR+f,check_existing=True); i=N.nodes.new('ShaderNodeTexImage'); i.image=im(tr+'_c.png')
    if min(t)<.999:
        x=N.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; x.inputs[7].default_value=(*t,1); N.links.new(i.outputs[0],x.inputs[6]); N.links.new(x.outputs[2],b.inputs['Base Color'])
    else: N.links.new(i.outputs[0],b.inputs['Base Color'])
    if os.path.exists(TR+tr+'_n.png'):
        j=N.nodes.new('ShaderNodeTexImage'); j.image=im(tr+'_n.png'); j.image.colorspace_settings.name='Non-Color'; k=N.nodes.new('ShaderNodeNormalMap'); N.links.new(j.outputs[0],k.inputs[1]); N.links.new(k.outputs[0],b.inputs['Normal'])
    return m
def _lati(path,chiuso): return [(i,path[i],path[(i+1)%len(path)]) for i in range(len(path) if chiuso else len(path)-1)]
def _mitra(path,chiuso):
    # direzione verso fuori (gia' allungata negli angoli) per ogni punto di una linea (x,z); fuori = destra di chi cammina
    n=len(path); P=[V((a[0],0,a[1])) for a in path]; R=[]
    for i in range(n):
        n1=(P[i]-P[i-1]).normalized().cross(SU) if i or chiuso else None; n2=(P[(i+1)%n]-P[i]).normalized().cross(SU) if i<n-1 or chiuso else None; d=n2 if n1 is None else n1 if n2 is None else n1+n2
        R.append(d if n1 is None or n2 is None else d/max(d.length_squared/2,.25))
    return P,R
def strato(B,path,prof,mat,chiuso=False,passo=5,tono=1):
    """profilo [(sporgenza,quota)] tirato lungo una linea; mat = nome oppure funzione (i,a,b) che da' il nome del materiale di quel lato (None = salta)"""
    P,R=_mitra(path,chiuso)
    for i,a,b in _lati(path,chiuso):
        m=mat(i,a,b) if callable(mat) else mat
        if not m: continue
        j=(i+1)%len(P); L=(P[j]-P[i]).length; k=1 if B.lod else max(1,round(L/passo)); dd=(P[j]-P[i]).normalized()
        for (w0,h0),(w1,h1) in zip(prof,prof[1:]):
            nn=dd.cross(SU)*(h1-h0)+SU*(-(w1-w0)); A0,B0,A1,B1=P[i]+R[i]*w0+SU*h0,P[j]+R[j]*w0+SU*h0,P[i]+R[i]*w1+SU*h1,P[j]+R[j]*w1+SU*h1
            for q in range(k): t0,t1=q/k,(q+1)/k; B.f([A0.lerp(B0,t0),A0.lerp(B0,t1),A1.lerp(B1,t1),A1.lerp(B1,t0)],m,nn,None,tono)
def nastro(B,path,y0,y1,mt='verdetel',dentro=.14,passo=1.0,salta=None,chiuso=False,vetro='vetrosp',tende=.16,trav=()):
    """finestra a nastro: vetri uno per uno, telaio e montanti, lungo i lati di una linea; il muro sopra e sotto lo fa strato()"""
    P,R=_mitra(path,chiuso)
    for i,a,b in _lati(path,chiuso):
        if salta and salta(i,a,b): continue
        j=(i+1)%len(P); d=(P[j]-P[i]); L0=d.length; d/=L0; n=d.cross(SU); A=P[i]-R[i]*dentro; E=P[j]-R[j]*dentro; L=(E-A).length; q=lambda u,v,w=0:A+d*u+SU*v+n*w
        if B.lod:
            B.f([q(0,y0),q(L,y0),q(L,y1),q(0,y1)],vetro,n); B.f([q(0,y0,.02),q(L,y0,.02),q(L,y0+.12,.02),q(0,y0+.12,.02)],mt,n); continue
        k=max(1,round(L/passo)); g=.055
        for c in range(k): B.f([q(L*c/k,y0),q(L*(c+1)/k,y0),q(L*(c+1)/k,y1),q(L*c/k,y1)],'tenda' if B.rnd.random()<tende else vetro,n,None,B.rnd.uniform(.7,1.25))
        for v0,v1 in [(y0,y0+.08),(y1-.08,y1)]+[(t-.03,t+.03) for t in trav]: B.f([q(0,v0,.05),q(L,v0,.05),q(L,v1,.05),q(0,v1,.05)],mt,n); B.f([q(0,v1 if v0==y0 else v0,0),q(L,v1 if v0==y0 else v0,0),q(L,v1 if v0==y0 else v0,.05),q(0,v1 if v0==y0 else v0,.05)],mt,SU if v0==y0 else -SU)
        for c in range(k+1):
            u=L*c/k; e=g if 0<c<k else .09; u0,u1=max(0,u-e/2 if 0<c<k else u-(e if c else 0)),min(L,u+e/2 if 0<c<k else u+(e if not c else 0))
            B.f([q(u0,y0,.06),q(u1,y0,.06),q(u1,y1,.06),q(u0,y1,.06)],mt,n); B.f([q(u0,y0,0),q(u0,y0,.06),q(u0,y1,.06),q(u0,y1,0)],mt,-d); B.f([q(u1,y0,0),q(u1,y0,.06),q(u1,y1,.06),q(u1,y1,0)],mt,d)
        # davanzale e architrave: la profondita' del muro
        for v,s,m in ((y0,SU,None),(y1,-SU,None)): B.f([A+SU*v,E+SU*v,P[j]+SU*v,P[i]+SU*v],mt,s,None,.9)
def greche(P,u0,u1,v0,v1,m,passo=.38,spo=.12,pieno=.5,tono=1):
    """lamiera a greche grandi, vere, su una Parete: denti verticali sporgenti"""
    B=P.B
    if B.lod: P.box(u0,u1,v0,v1,0,spo,m); return
    k=max(1,round((u1-u0)/passo)); p=(u1-u0)/k; s=.10*p
    for i in range(k):
        a=u0+i*p; x=[(a,0),(a+p*(1-pieno)/2,0),(a+p*(1-pieno)/2+s,spo),(a+p*(1+pieno)/2-s,spo),(a+p*(1+pieno)/2,0),(a+p,0)]
        for (q0,w0),(q1,w1) in zip(x,x[1:]): B.f([P.p(q0,v0,w0),P.p(q1,v0,w1),P.p(q1,v1,w1),P.p(q0,v1,w0)],m,P.n*(q1-q0)-P.d*(w1-w0),None,tono)
        B.f([P.p(q,v0,w) for q,w in x[1:5]],m,-SU,None,.8)
def cancellata(B,a,b,y,h=1.6,m='verdecanc',passo=.14,campo=2.0):
    """recinzione di tubolari: montanti grossi ogni campo, due correnti e stecche"""
    P=Parete(B,a,b,y); k=1 if B.lod else max(1,round(P.L/campo)); 
    for v in (.12,h*.52,h-.06): P.box(0,P.L,v,v+.05,-.02,.02,m); B.f([P.p(0,v,-.02),P.p(P.L,v,-.02),P.p(P.L,v+.05,-.02),P.p(0,v+.05,-.02)],m,-P.n)
    if B.lod: return
    for i in range(k+1): u=P.L*i/k; P.box(u-.035,u+.035,-.05,h+.05,-.035,.035,m); B.f([P.p(u-.035,0,-.035),P.p(u+.035,0,-.035),P.p(u+.035,h,-.035),P.p(u-.035,h,-.035)],m,-P.n)
    n=round(P.L/passo)
    for i in range(1,n):
        u=P.L*i/n
        for w,q in ((.013,P.n),(-.013,-P.n)): B.f([P.p(u-.013,.1,w),P.p(u+.013,.1,w),P.p(u+.013,h,w),P.p(u-.013,h,w)],m,q)
        for e,q in ((.013,P.d),(-.013,-P.d)): B.f([P.p(u+e,.1,-.013),P.p(u+e,.1,.013),P.p(u+e,h,.013),P.p(u+e,h,-.013)],m,q)
def condizionatore(P,u,v,w=0):
    P.box(u-.42,u+.42,v,v+.56,w+.05,w+.34,'bianco',.02)
    if not P.B.lod: P.B.f([P.p(u-.1+.2*math.cos(t),v+.28+.2*math.sin(t),w+.345) for t in [2*pi*i/12 for i in range(12)]],'grata',P.n); P.box(u-.38,u-.34,v-.12,v,w,w+.3,'grata'); P.box(u+.34,u+.38,v-.12,v,w,w+.3,'grata')
# ---- Piazza De Gasperi (chiesa San Pietro, porta dell'Orologio, castello): trame di luoghi_trame_piazza.py e attrezzi in comune
MAT.update({'concio':('concio',3,(1,1,1),.86,0),'castel':('castel',3,(1,1,1),.92,0),'muraglia':('muraglia',3,(1,1,1),.94,0),'roccia':('roccia',2.4,(1,1,1),.95,0),'calce':('calce',4,(1,1,1),.9,0),'marrone':(None,1,(.20,.075,.045),.6,0),'profilo':(None,1,(.70,.60,.45),.85,0),'mattone':(None,1,(.33,.10,.055),.7,0)})
import os as _os; PIANTA=_os.path.join(_os.path.dirname(_os.path.abspath(__file__)),'../mondo/pianta.json')
def terreno_vero():
    """quota del terreno del gioco (metri), letta dalla pianta vera"""
    T=json.load(open(PIANTA))['terra']; nx,nz,h=T['nx'],T['nz'],T['h']
    def q(x,z):
        fx=min(max((x-T['x0'])/T['passo'],0),nx-1.001); fz=min(max((z-T['z0'])/T['passo'],0),nz-1.001); i,j=int(fx),int(fz); u,w=fx-i,fz-j; k=j*nx+i
        return ((h[k]*(1-u)+h[k+1]*u)*(1-w)+(h[k+nx]*(1-u)+h[k+nx+1]*u)*w)/100
    return q
def telaio(ori,rot):
    """da mondo a locale e ritorno"""
    c,s=math.cos(rot),math.sin(rot); return (lambda x,z:((x-ori[0])*c-(z-ori[1])*s,(x-ori[0])*s+(z-ori[1])*c)),(lambda x,z:(ori[0]+x*c+z*s,ori[1]-x*s+z*c))
def scatolone(B,x0,x1,z0,z1,y0,h,m,fori={},senza='',tetto='lastre',para=.0,tono=1):
    """corpo di fabbrica rettangolare: fori = {'s|n|e|o':[...]}; restituisce le pareti. para = parapetto sopra il tetto piano"""
    P={'s':((x0,z1),(x1,z1)),'e':((x1,z1),(x1,z0)),'n':((x1,z0),(x0,z0)),'o':((x0,z0),(x0,z1))}; W={}
    for k,(a,b) in P.items():
        W[k]=w=Parete(B,a,b)
        if k in senza: continue
        w.muro([(0,y0),(w.L,y0),(w.L,h+para),(0,h+para)],m,fori.get(k,[]),tono)
    if tetto:
        if para:
            s=.28; B.piano([(x0+s,z1-s),(x1-s,z1-s),(x1-s,z0+s),(x0+s,z0+s)],h,tetto,passo=6); ce=((x0+x1)/2,(z0+z1)/2); e=[(x0,z1),(x1,z1),(x1,z0),(x0,z0)]; i=[(x0+s,z1-s),(x1-s,z1-s),(x1-s,z0+s),(x0+s,z0+s)]
            for k in range(4):
                j=(k+1)%4; B.f([(e[k][0],h+para,e[k][1]),(e[j][0],h+para,e[j][1]),(i[j][0],h+para,i[j][1]),(i[k][0],h+para,i[k][1])],m,(0,1,0)); B.f([(i[k][0],h,i[k][1]),(i[j][0],h,i[j][1]),(i[j][0],h+para,i[j][1]),(i[k][0],h+para,i[k][1])],m,(ce[0]-(i[k][0]+i[j][0])/2,0,ce[1]-(i[k][1]+i[j][1])/2))
        else: B.piano([(x0,z1),(x1,z1),(x1,z0),(x0,z0)],h,tetto,passo=6)
    return W
def pezzo_scritta(W,u0,u1,v0,v1,w,q,m='scritta'):
    """rettangolo dell'atlante scritte: q = u0,v0,u1,v1 in frazioni (v dal basso)"""
    W.B.f([W.p(u0,v0,w),W.p(u1,v0,w),W.p(u1,v1,w),W.p(u0,v1,w)],m,W.n,[(q[0],q[1]),(q[2],q[1]),(q[2],q[3]),(q[0],q[3])])
# ---- edifici pubblici: rifiniture
def occlusione_fine(B,terra=None,raggi=20,lung=5.):
    """come occlusione(), ma gli ostacoli a meno di 12 cm (cornici, davanzali, scossaline appoggiate al muro) non anneriscono i triangoli grandi del muro. Si accende con luoghi_base.occlusione=occlusione_fine"""
    vs=[];fs=[]
    for m,L in B.F.items():
        if m in('foglie','vetrob','ferro','rete','reteverde','grata','ringhv','verdecanc','zinco'): continue
        for p,*_ in L: i=len(vs); vs+=p; fs.append(list(range(i,i+len(p))))
    t=BVHTree.FromPolygons(vs,fs); dirs=[(math.sqrt((i+.5)/raggi)*math.cos(i*2.39996),math.sqrt((i+.5)/raggi)*math.sin(i*2.39996),math.sqrt(1-(i+.5)/raggi)) for i in range(raggi)]; mem={}
    def ao(p,n,c):
        k=(round(p.x,2),round(p.y,2),round(p.z,2),round(n.x,1),round(n.y,1),round(n.z,1)); a=mem.get(k)
        if a is None:
            q=p+(c-p)*.03+n*.12; u=n.orthogonal().normalized(); w=n.cross(u); s=0
            for x,y,z in dirs:
                h=t.ray_cast(q,u*x+w*y+n*z,lung)
                if h[0] is not None: s+=1-(h[3]/lung)**.7
            a=mem[k]=1-s/raggi
        return a
    return ao
def toppa(B,poly,y0,m,su=.03,T=None):
    """pezza di pavimento che segue il terreno vero (poly in coordinate mondo, 4 punti in giro): copre il buco lasciato nel suolo da una casa della carta che qui non c'e'. y0 = quota del terreno all'origine del luogo"""
    a,b,c,d=[V((p[0],0,p[1])) for p in poly]; k=1 if B.lod else 3; T=T or (lambda x,z:(x,z))
    def P(u,v): q=a.lerp(b,u).lerp(d.lerp(c,u),v); x,z=T(q.x,q.z); return V((x,terra_vera(q.x,q.z)-y0+su,z))
    for i in range(k):
        for j in range(k): B.f([P(i/k,j/k),P((i+1)/k,j/k),P((i+1)/k,(j+1)/k),P(i/k,(j+1)/k)],m,SU)
