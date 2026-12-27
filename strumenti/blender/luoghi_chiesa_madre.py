# Chiesa di San Pietro, Piazza De Gasperi: piccola, in conci chiari, misurata sulle foto dell'utente (1, 14, 87) e sulla casa 721 della pianta.
# Origine: centro della facciata sud, y=0 = piazza. +z locale = verso la piazza. Il file si chiama ancora chiesa_madre perche' la storia usa quel nome.
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from luoghi_base import *
ORI=(-207.15,-418.15); ROT=-.1135; LO,MO=telaio(ORI,ROT); TV=terreno_vero(); Y0=TV(*ORI); q=lambda x,z:TV(*MO(x,z))-Y0
C='concio'; S=2.08; FX=3.976
CORN=[(0,0),(.05,.0),(.07,.08),(.16,.14),(.24,.18),(.26,.30),(.31,.33),(.31,.40),(0,.42)]
SOTTO=[(0,0),(.05,.02),(.08,.08),(.12,.10),(.12,.18),(0,.2)]
def croce(B,x,y,z,h,r=.028):
    B.scatola(x-r,x+r,y,y+h,z-r,z+r,'ferro',.004); B.scatola(x-h*.27,x+h*.27,y+h*.64,y+h*.64+2*r,z-r,z+r,'ferro',.004)
def campana(B,x,y,z,r=.24):
    if not B.lod: B.tornio((x,y,z),[(r*1.08,0),(r*.98,.05),(r*.72,.2),(r*.6,.36),(r*.42,.44),(0,.46)],'cornice',12); B.scatola(x-.32,x+.32,y+.46,y+.56,z-.05,z+.05,'legno')
def costruisci(B):
    B.passo=2.6; B.semplice=True
    # --- facciata
    W=Parete(B,(-FX,0),(FX,0)); L=W.L; m=L/2; H=7.5; COL=9.72
    porta=dict(u=m,v=S,w=1.42,h=2.95,prof=.42,stile='niente'); lun=dict(u=m,v=8.02,w=1.4,h=.7,arco='tondo',prof=.22,stile='niente')
    W.muro([(0,-.8),(L,-.8),(L,H+.42),(m,COL),(0,H+.42)],C,[porta,lun])
    if B.lod: W.B.f([W.p(m-.71,S,.03),W.p(m+.71,S,.03),W.p(m+.71,S+2.95,.03),W.p(m-.71,S+2.95,.03)],'marrone',W.n)
    else:
        B.f([W.p(*p,-.22) for p in W.contorno(lun)],C,W.n,None,.62)
        # portone a due ante, a riquadri
        z=-.36; B.f([W.p(m-.71,S,z),W.p(m+.71,S,z),W.p(m+.71,S+2.95,z),W.p(m-.71,S+2.95,z)],'marrone',W.n); W.box(m-.03,m+.03,S,S+2.95,z,z+.07,'marrone',.01)
        for k in (-1,1):
            for i in range(3):
                for j in range(7): x=m+k*(.10+i*.2); a,b=min(x,x+k*.17),max(x,x+k*.17); W.box(a,b,S+.10+j*.405,S+.10+j*.405+.35,z,z+.035,'marrone',.02,1.25)
            W.box(m+k*.09-.015,m+k*.09+.015,S+1.05,S+1.25,z+.03,z+.09,'ferro')
        W.box(m-.95,m+.95,S-.04,S+.03,-.42,.12,'profilo',.02)
    # cornice del portone, fregio e architrave sporgente
    W.mostra(dict(porta,arco=None),.26,.10,'profilo',dav=False); W.box(m-.97,m+.97,S+3.2,S+3.5,0,.07,C); W.fascia(m-1.16,m+1.16,S+3.5,[(0,0),(.08,.0),(.10,.07),(.22,.12),(.27,.14),(.27,.24),(0,.28)],'profilo')
    # riquadro liscio in leggero rilievo ai bordi, lapidi, lunetta
    if not B.lod:
        for a,b in ((0,.78),(L-.78,L)): W.box(a,b,-.2,7.22,0,.055,C,.01)
        W.box(.78,L-.78,6.98,7.22,0,.055,C,.01,senza='')
        W.mostra(lun,.13,.05,'profilo',dav=False); W.box(m-.86,m+.86,7.94,8.02,0,.06,'profilo')
        for a,b,c,d,Q in ((1.92,2.72,4.08,4.68,(0,.25,.5,1)),(5.16,5.84,4.2,4.9,(.5,0,1,1))): W.box(a,b,c,d,0,.035,'profilo'); pezzo_scritta(W,a+.02,b-.02,c+.02,d-.02,.038,Q)
    B.cornicione([(-FX,-.6),(-FX,0),(FX,0),(FX,-.6)],H,CORN,'profilo')
    # spioventi del timpano
    r=(COL-H-.42)/m
    for a,b in ((0,m),(L,m)):
        s=1 if a==0 else -1; Y=lambda u:H+.42+r*(u if a==0 else L-u); pr=[(.0,-.28),(.10,-.24),(.22,-.10),(.31,-.02),(.31,.08),(-.45,.10)]
        A=[W.p(a-s*.31,Y(a)+v-.31*r,w) for w,v in pr]; D=[W.p(b,Y(b)+v,w) for w,v in pr]
        for i in range(len(pr)-1): B.f([A[i],D[i],D[i+1],A[i+1]],'profilo',W.n*(pr[i+1][1]-pr[i][1])+SU*-(pr[i+1][0]-pr[i][0]) if i else W.n-SU)
        B.f([A[k] for k in range(len(pr))],'profilo',-W.d*s)
    B.f([W.p(0,H+.42,-.42),W.p(L,H+.42,-.42),W.p(m,COL,-.42)],C,-W.n)
    B.scatola(-.13,.13,COL-.02,COL+.22,-.24,.02,'profilo',.03); croce(B,0,COL+.2,-.1,1.3)
    # --- navata: muri, gronda, tetto basso a due falde di chianche
    zn=-18.0; T=7.55; K=8.75
    for a,b in (((FX-.05,0),(FX-.05,-9.6)),((-FX+.05,-9.2),(-FX+.05,0))): w=Parete(B,a,b); w.muro([(0,-.8),(w.L,-.8),(w.L,T),(0,T)],C,[dict(u=w.L*.5,v=5.2,w=.75,h=1.3,arco=.25,prof=.35,nu=2)]); w.fascia(0,w.L,T-.25,SOTTO,'profilo')
    for s in (-1,1): B.f([(s*FX,T,-.4),(s*FX,T,zn),(0,K,zn),(0,K,-.4)],'lastre',(s*.3,1,0))
    B.f([(-FX,T,zn),(FX,T,zn),(0,K,zn)],C,(0,0,-1)); B.scatola(-.12,.12,K-.05,K+.08,zn,-.4,'profilo',.03)
    # --- ala sinistra: piu' bassa, finestrella vicino alla facciata, pluviale
    w=scatolone(B,-8.98,-FX,-15.2,-9.22,-.4,7.75,C,{'s':[dict(u=3.42,v=5.85,w=.52,h=1.15,prof=.3,nu=1,telaio='ferro')],'n':[dict(u=2.4,v=5.4,w=.8,h=1.1,prof=.3,nu=2)],'o':[dict(u=3,v=5.6,w=.7,h=1.1,prof=.3,nu=2)]},'e',para=.25)
    for k in 'son': w[k].fascia(0,w[k].L,7.86,[(0,0),(.07,.02),(.07,.14),(0,.14)],'profilo')
    scatolone(B,-11.0,-8.98,-12.9,-11.1,-.2,2.6,C,{'s':[dict(u=1,v=.35,w=.8,h=1.9,prof=.2,stile='porta')]},'e')
    if not B.lod: B.tubo((-8.55,.2,-9.13),(-8.55,7.8,-9.13),.05,'mattone',6)
    # --- campanile tozzo: corpo basso, cella con due archi per lato, edicola con campana e tettuccio
    x0,x1,z0,z1=5.42,8.57,-10.45,-7.33; base=7.42; cel=9.38
    scatolone(B,FX-.05,x0,-10.5,-9.62,-.4,7.35,C,{},'eon'); scatolone(B,FX-.05,8.5,-15.02,z0,-.4,7.3,C,{'e':[dict(u=2.2,v=4.9,w=.55,h=1.0,prof=.3,nu=1,telaio='ferro')]},'on',para=.0)
    scatolone(B,x0,x1,z0,z1,-.4,base,C,{},'n',tetto=None); B.cornicione([(x0,z1),(x1,z1),(x1,z0),(x0,z0)],base-.1,[(0,0),(.05,.02),(.10,.08),(.10,.16),(0,.18)],'profilo',True)
    if B.lod: scatolone(B,x0,x1,z0,z1,base,cel,C,{k:[dict(u=u,v=base+.2,w=.46,h=1.3,arco='tondo',stile='buio') for u in (1.1,2.0)] for k in 'sneo'},tetto=None)
    else:
        sp=.5
        for k,w in scatolone(B,x0,x1,z0,z1,base,cel,C,{k:[dict(u=u,v=base+.2,w=.46,h=1.3,arco='tondo',prof=sp,stile='niente') for u in (1.12,2.02)] for k in 'sneo'},tetto=None).items():
            W2=Parete(B,(w.p(w.L-sp,0,-sp).x,w.p(w.L-sp,0,-sp).z),(w.p(sp,0,-sp).x,w.p(sp,0,-sp).z)); W2.muro([(0,base+.06),(W2.L,base+.06),(W2.L,cel),(0,cel)],C,[dict(u=u,v=base+.2,w=.46,h=1.3,arco='tondo',prof=.001,stile='niente') for u in (W2.L-(1.12-sp),W2.L-(2.02-sp))],.72)
        B.piano([(x0+sp,z1-sp),(x1-sp,z1-sp),(x1-sp,z0+sp),(x0+sp,z0+sp)],base+.1,'lastre',passo=9); B.piano([(x0+sp,z1-sp),(x1-sp,z1-sp),(x1-sp,z0+sp),(x0+sp,z0+sp)],cel,C,passo=9,su=False)
        campana(B,(x0+x1)/2-.45,base+.75,(z0+z1)/2,.22); campana(B,(x0+x1)/2+.45,base+.75,(z0+z1)/2,.22)
    B.cornicione([(x0,z1),(x1,z1),(x1,z0),(x0,z0)],cel,[(0,0),(.06,.0),(.10,.08),(.22,.15),(.22,.26),(0,.30)],'profilo',True); B.piano([(x0,z1),(x1,z1),(x1,z0),(x0,z0)],cel+.3,'lastre',passo=9)
    cx,cz=6.9,-8.55; y=cel+.3; a=.86; hv=2.05
    vela={k:[dict(u=a,v=y+.42,w=.62,h=1.42,arco='tondo',prof=.26,stile='niente')] for k in 'sneo'}
    B.scatola(cx-a-.12,cx+a+.12,y,y+.3,cz-a-.12,cz+a+.12,C,.04,senza='b')
    if B.lod: scatolone(B,cx-a,cx+a,cz-a,cz+a,y,y+hv,C,{k:[dict(f[0],stile='buio')] for k,f in vela.items()},tetto=None)
    else:
        for w in scatolone(B,cx-a,cx+a,cz-a,cz+a,y,y+hv,C,vela,tetto=None).values(): W2=Parete(B,(w.p(w.L-.26,0,-.26).x,w.p(w.L-.26,0,-.26).z),(w.p(.26,0,-.26).x,w.p(.26,0,-.26).z)); W2.muro([(0,y+.3),(W2.L,y+.3),(W2.L,y+hv),(0,y+hv)],C,[dict(u=W2.L/2,v=y+.42,w=.62,h=1.42,arco='tondo',prof=.001,stile='niente')],.75)
        campana(B,cx,y+.95,cz,.21)
    e=.2; y+=hv; B.cornicione([(cx-a,cz+a),(cx+a,cz+a),(cx+a,cz-a),(cx-a,cz-a)],y-.1,[(0,0),(.08,.02),(.2,.1),(.2,.2),(0,.2)],'profilo',True); Q=[(cx-a-e,cz+a+e),(cx+a+e,cz+a+e),(cx+a+e,cz-a-e),(cx-a-e,cz-a-e)]
    for i in range(4): p0,p1=Q[i],Q[(i+1)%4]; B.f([(p0[0],y+.1,p0[1]),(p1[0],y+.1,p1[1]),(cx,y+.58,cz)],'profilo',((p0[0]+p1[0])/2-cx,1.2,(p0[1]+p1[1])/2-cz),None,.9)
    croce(B,cx,y+.55,cz,.85,.02)
    # --- corpo dietro il campanile (sacrestia alta), con monofora
    w=scatolone(B,3.12,8.5,-20.42,-15.0,1,9.25,C,{'e':[dict(u=2.35,v=6.8,w=.55,h=1.5,arco='tondo',prof=.35,nu=1,telaio='ferro'),dict(u=2.5,v=4.55,w=.75,h=.55,prof=.3,nu=2)]},'n',para=.3); w['n'].muro([(0,1),(w['n'].L,1),(w['n'].L,9.55),(0,9.55)],C)
    # --- canonica: blocco alto intonacato, tetto basso, marcapiano, zoccolo
    k='calce'; X0,X1,Z0,Z1=-4.42,3.12,-27.8,-18.0; top=10.55
    fo={'n':[],'o':[dict(u=2.2,v=6.9,w=.95,h=1.5,prof=.22,pers=1),dict(u=6.2,v=6.9,w=.95,h=1.5,prof=.22,pers=1),dict(u=3.0,v=3.3,w=.8,h=1.0,prof=.22,nu=2)],'e':[dict(u=1.1,v=7.05,w=.8,h=1.75,prof=.25,stile='porta'),dict(u=4.3,v=7.05,w=.8,h=1.75,prof=.25,stile='porta'),dict(u=6.0,v=7.4,w=.7,h=.9,prof=.25,nu=2)]}
    w=scatolone(B,X0,X1,Z0,Z1,1.2,top,k,fo,para=.35,tetto='cotto',tono=.93)
    for f in 'nos': w[f].fascia(0,w[f].L,5.75,[(0,0),(.05,.0),(.06,.08),(0,.1)],k,.9)
    for f in 'no': w[f].box(0,w[f].L,1.2,3.0,0,.05,C)
    for f in 'sneo': w[f].box(-.04,w[f].L+.04,top+.3,top+.38,-.3,.05,'profilo')
    if not B.lod: B.scatola(1.6,2.3,top,top+1.1,-26.6,-26.0,k,.03); B.scatola(1.5,2.4,top+1.1,top+1.2,-26.7,-25.9,'profilo',.02); B.tubo((2.98,1.6,-27.86),(2.98,top,-27.86),.045,'mattone',6)
    # scala esterna e loggia coperta di tegole sul lato est
    xe=5.2; zl=-21.55; pl=7.0
    b=scatolone(B,X1,xe,Z0,zl,1.2,pl,k,{'e':[dict(u=2.35,v=2.15,w=.86,h=2.05,prof=.2,stile='porta'),dict(u=1.2,v=3.1,w=.42,h=.5,prof=.2,nu=1),dict(u=4.4,v=3.5,w=.45,h=.45,prof=.2,nu=1)]},'o',para=.0); b['e'].box(0,b['e'].L,1.2,3.0,0,.045,C); b['n'].box(0,b['n'].L,1.2,3.0,0,.045,C)
    if not B.lod: u=2.35; b['e'].box(u-.62,u+.62,4.35,4.42,0,.55,'cotto'); b['e'].box(u-.43,u+.43,2.15,4.2,-.13,-.1,'mattone')
    y1=lambda x:7.0-(x-xe)*(2.45/3.3)
    for zz,nn in ((zl,(0,0,-1)),(zl+.16,(0,0,1))): B.f([(xe,1.2,zz),(8.5,1.2,zz),(8.5,y1(8.5)+.55,zz),(xe,pl+.55,zz)],k,nn)
    B.f([(xe,pl+.55,zl),(8.5,y1(8.5)+.55,zl),(8.5,y1(8.5)+.55,zl+.16),(xe,pl+.55,zl+.16)],k,(0,1,0)); B.f([(8.5,1.2,zl),(9.65,1.2,zl),(9.65,5.1,zl),(8.5,5.1,zl)],k,(0,0,-1))
    n=1 if B.lod else 13
    for i in range(n): a,b_=8.5-3.3*i/n,8.5-3.3*(i+1)/n; h=4.55+2.45*(i+1)/n; B.scatola(b_,a,1.2,h,zl+.16,-20.42,'lastre',.01,senza='bz')
    B.scatola(8.5,9.65,1.0,4.55,zl,-20.42,k,.01,senza='b'); n=1 if B.lod else 13
    for i in range(n): a,b_=-20.42+3.6*i/n,-20.42+3.6*(i+1)/n; B.scatola(8.5,9.5,.9,4.55-2.6*(i+1)/n,a,b_,'lastre',.01,senza='b')
    B.ringhiera([(9.6,-20.45),(9.6,zl+.06),(8.5,zl+.06)],4.55,.95)
    if not B.lod:
        for i in range(9): z=-20.42+3.6*i/8; h=4.55-2.6*i/8; B.tubo((9.45,h,z),(9.45,h+.9,z),.012,'ferro',4)
        B.tubo((9.45,5.45,-20.42),(9.45,2.85,-16.82),.02,'ferro',5)
    for z in (Z0+.15,Z0+1.9,Z0+3.9,zl-.15): B.scatola(xe-.3,xe-.02,pl,8.3,z-.14,z+.14,k,.01)
    B.scatola(xe-.18,xe-.02,pl,pl+.55,Z0,zl,k,.01); B.scatola(X1,xe-.02,pl,8.3,Z0,Z0+.16,k)
    B.coppi_fini=False; B.falda((xe+.35,8.3,zl+.25),(xe+.35,8.3,Z0-.1),(X1,8.95,Z0-.1),(X1,8.95,zl+.25),.12)
    # --- scalinata fra due ali di muro che scendono allargandosi
    zp,zf=1.5,5.6; la=lambda z:2.5+.24*max(0,z-zp)/(zf-zp); N=12; pr=(zf-zp)/N; y0=q(0,zf)-.14
    B.scatola(-2.5,2.5,0,S,0,zp,'lastre',.02,senza='bz',tono=.86); B.piani.append([-2.6,-.35,2.6,zp,S])
    for i in range(N):
        z=zp+pr*i; h=S-(S-y0)*(i+1)/(N+0); l=la(z+pr)
        if not B.lod: B.scatola(-l,l,max(-.4,h-.5),h,z,z+pr+.02,'lastre',.018,senza='bz',tono=B.rnd.uniform(.66,.9)); 
        if i<N-1: B.piani.append([-l,z,l,z+pr,round(h,2)])
    if B.lod: B.f([(-2.5,S,zp),(2.5,S,zp),(la(zf),0,zf),(-la(zf),0,zf)],'lastre',(0,1,1))
    B.piani.reverse(); sp=.42
    for s in (-1,1):
        Z=[0,zp,zp+1.1,zf-.75,zf]; HH=[S+1.08,S+1.0,S+.62,1.12,1.12]; X=[la(z) for z in Z]
        for i in range(len(Z)-1):
            a,b_=Z[i],Z[i+1]; xa,xb=X[i],X[i+1]; ha,hb=HH[i],HH[i+1]; P=lambda x,h,z:(s*x,h,z)
            B.f([P(xa,-.5,a),P(xb,-.5,b_),P(xb,hb,b_),P(xa,ha,a)],C,(-s,0,0)); B.f([P(xa+sp,-.5,a),P(xb+sp,-.5,b_),P(xb+sp,hb,b_),P(xa+sp,ha,a)],C,(s,0,0)); o=.03
            B.f([P(xa-o,ha,a),P(xb-o,hb,b_),P(xb+sp+o,hb,b_),P(xa+sp+o,ha,a)],C,(0,1,.3)); 
            for x_,g in ((-o,-s),(sp+o,s)): B.f([P(xa+x_,ha-.12,a),P(xb+x_,hb-.12,b_),P(xb+x_,hb,b_),P(xa+x_,ha,a)],C,(g,0,0))
        x=X[-1]; B.scatola(min(s*(x-.07),s*(x+sp+.07)),max(s*(x-.07),s*(x+sp+.07)),-.5,1.05,zf-.6,zf+.06,C,.03,senza='b'); B.scatola(min(s*(x-.13),s*(x+sp+.13)),max(s*(x-.13),s*(x+sp+.13)),1.05,1.2,zf-.66,zf+.1,C,.03)
        # sotto le ali il muro piega verso i fianchi della facciata
        B.scatola(min(s*(2.5+sp),s*FX),max(s*(2.5+sp),s*FX),-.5,.55,0,.35,C,.03,senza='bz')
        B.urto(min(s*2.54,s*2.95),max(s*2.54,s*2.95),0,2.9,-1,S+1); B.urto(min(s*2.6,s*3.08),max(s*2.6,s*3.08),2.9,4.3,-1,1.9); B.urto(min(s*2.7,s*3.2),max(s*2.7,s*3.2),4.3,zf+.1,-1,1.2)
    # --- prati ai due lati con cordolo basso di pietra
    for pol in ([(-10.0,-8.9),(-4.7,-8.9),(-4.7,-.2),(-4.35,.6),(-4.35,5.4),(-10.0,5.4)],[(4.5,-7.0),(9.6,-7.0),(9.6,.35),(4.5,.35)],[(3.75,.85),(9.6,.85),(9.6,5.7),(3.75,5.7)]):
        B.piano(pol,lambda x,z:q(x,z)+.10,'prato',passo=2)
        for a,b_ in zip(pol,pol[1:]+pol[:1]):
            w=Parete(B,b_,a); n=1 if B.lod else max(1,round(w.L/2.4))
            for i in range(n):
                u0,u1=w.L*i/n,w.L*(i+1)/n; h0,h1=[q(w.p(u,0).x,w.p(u,0).z)+.17 for u in (u0,u1)]
                for t in ((0,.0),): B.f([w.p(u0,h0-.4,.13),w.p(u1,h1-.4,.13),w.p(u1,h1,.13),w.p(u0,h0,.13)],'profilo',w.n); B.f([w.p(u0,h0,-.04),w.p(u1,h1,-.04),w.p(u1,h1,.13),w.p(u0,h0,.13)],'profilo',SU); B.f([w.p(u0,h0-.1,-.04),w.p(u1,h1-.1,-.04),w.p(u1,h1,-.04),w.p(u0,h0,-.04)],'profilo',-w.n)
    # faretti a terra che accendono la facciata la sera
    for s in (-1,1):
        x=s*4.9 if s<0 else 5.0; y=q(x,3)+.1; B.scatola(x-.14,x+.14,y,y+.22,2.86,3.0,'ferro',.01); B.quad((x-.11,y+.05,2.855),(x+.11,y+.05,2.855),(x+.11,y+.2,2.855),(x-.11,y+.2,2.855),'luce',(0,0,-1)); B.luci.append([x,y+.5,2.4])
    for u in ((-FX,FX,-18,-.38,-1,8),(-FX,-.75,-.4,0,-1,8),(.75,FX,-.4,0,-1,8),(-.75,.75,-.45,-.36,-1,8),(-9,-FX,-15.2,-9.2,-1,8),(-11,-9,-12.9,-11.1,-1,2.6),(FX,x0,-15,-9.6,-1,8),(x0,x1,-15.02,z1,-1,9),(3.1,8.5,-20.4,-15,-1,9),(X0,X1,Z0,-18,-1,10),(X1,xe,Z0,-20.4,-1,8),(xe,9.65,zl,-20.4,-1,5.5),(8.5,9.5,-20.4,-16.9,-1,3.4)): B.urto(*u)
    B.porte=[dict(nome='chiesa',p=[0,S,.1],verso=0,larghezza=1.42)]
IMP=[[-203.0,-417.3],[-202,-426.6],[-199.9,-426.6],[-199.9,-424.3],[-197.5,-424.1],[-196,-437.8],[-201.4,-438.4],[-200.6,-445.9],[-208.8,-446.6],[-209.9,-434.4],[-216.9,-432.5],[-217.1,-429.8],[-215.3,-427.9],[-210.6,-427.4],[-211.5,-418.4]]
if __name__=='__main__': produci('chiesa_madre',costruisci,ORI,ROT,IMP,None,2.2,extra=dict(fronte=0,nota='chiesa di San Pietro; y=0 = piazza, soglia a %.2f'%S))
