# Anfiteatro Madonna delle Grazie, nella vecchia cava dietro il santuario. Non ci sono foto da terra: forme e misure prese dalle foto dall'alto della Regione (2016, 2019, 2023); le altezze dalle ombre.
# Tribuna DRITTA a ovest (terrazza bianca e otto gradoni color tufo), spiazzo di ghiaia chiara, palco rosso-bruno a est, camerini col tetto grigio, prato incassato dietro il muro bianco, rampa lungo il muro sud, discesa d'asfalto sotto la parete.
# Coordinate del mondo, y = 0 al piano della cava (51,6 nel gioco).
import sys,os; QUI=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[QUI,QUI+'/../mondo']
import numpy as np
import gravina as GR; from comune import quota,LAV
from luoghi_base import *
MAT.update({'gradone':('gradone',3,(1,1,1),.9,0),'conci':('conci',4,(1,1,1),.88,0),'secco':('secco',3,(1,1,1),.95,0),'gariga':('gariga',5,(1,1,1),1,0),'calce':('calce',4,(1,1,1),.9,0),'cementovista':('cementovista',3,(1,1,1),.9,0),'terrapini':('terrapini',3,(1,1,1),1,0),
    'tavole':(None,1,(.205,.118,.092),.7,0),'fuga':(None,1,(.10,.05,.04),.9,0),'fianco':(None,1,(.13,.10,.09),.9,0),'legno':(None,1,(.20,.085,.03),.6,0),'asfalto':(None,1,(.17,.17,.175),.95,0),'tettogrigio':(None,1,(.36,.36,.35),.95,0),'copertina':(None,1,(.70,.66,.57),.85,0)})
Q0=51.6; ORI=(-172.,-714.); PARETI=[]
def terra(x,z): return float(quota([x],[z])[0])-100-Q0
lerp=lambda a,b,t:(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
def quadro(NO,NE,SE,SO): return lambda u,v:lerp(lerp(NO,NE,u),lerp(SO,SE,u),v) # u da ovest a est, v da nord a sud
# ---- tribuna
TR=quadro((-199.3,-727.5),(-182.2,-724.8),(-184.0,-708.6),(-199.7,-709.2)); HT=3.2; NG=8; UT=.555
CORSIE=((.30,.365),(.66,.725))
def faccia(B,a,b,y0,y1,m,verso=1,tono=1,passo=3.): # parete verticale fra due punti; verso 1 = guarda a destra di chi va da a a b
    n=1 if B.lod else max(1,round(math.dist(a,b)/passo)); d=V((b[0]-a[0],0,b[1]-a[1])).normalized(); nn=V((-d.z,0,d.x))*verso; f=lambda y,t:y(t) if callable(y) else y
    for i in range(n):
        p,q=lerp(a,b,i/n),lerp(a,b,(i+1)/n); B.f([(p[0],f(y0,i/n),p[1]),(q[0],f(y0,(i+1)/n),q[1]),(q[0],f(y1,(i+1)/n),q[1]),(p[0],f(y1,i/n),p[1])],m,nn,None,tono)
def piatto(B,P,y,m,tono=1): B.f([(p[0],y(p) if callable(y) else y,p[1]) for p in P],m,SU,None,tono)
def muro(B,a,b,y0,y1,sp,m,capo='copertina',passo=3.,urto=True,tono=1): # muro dritto con copertina; y0,y1 numeri o funzioni di t
    d=V((b[0]-a[0],0,b[1]-a[1])).normalized(); o=(-d.z*sp/2,d.x*sp/2); f=lambda y,t:y(t) if callable(y) else y; s=lambda p,k:(p[0]+o[0]*k,p[1]+o[1]*k)
    faccia(B,s(a,1),s(b,1),y0,y1,m,1,tono,passo); faccia(B,s(a,-1),s(b,-1),y0,y1,m,-1,tono,passo)
    for p,t,k in ((a,0,-1),(b,1,1)): e0,e1=s(p,1),s(p,-1); B.f([(e0[0],f(y0,t),e0[1]),(e1[0],f(y0,t),e1[1]),(e1[0],f(y1,t),e1[1]),(e0[0],f(y1,t),e0[1])],m,d*k,None,tono)
    g=1.0 if not capo else 1.18; n=1 if B.lod else max(1,round(math.dist(a,b)/passo)); c=capo or m; al=.07 if capo else .001
    for i in range(n):
        t0,t1=i/n,(i+1)/n; p,q=lerp(a,b,t0),lerp(a,b,t1); y=[f(y1,t0),f(y1,t1)]; A=[s(p,g),s(q,g),s(q,-g),s(p,-g)]
        B.f([(A[0][0],y[0]+al,A[0][1]),(A[1][0],y[1]+al,A[1][1]),(A[2][0],y[1]+al,A[2][1]),(A[3][0],y[0]+al,A[3][1])],c,SU)
        if capo and not B.lod:
            for j,k in ((0,1),(3,-1)): u,v=A[j],A[1 if j==0 else 2]; B.f([(u[0],y[0]-.01,u[1]),(v[0],y[1]-.01,v[1]),(v[0],y[1]+al,v[1]),(u[0],y[0]+al,u[1])],c,V((o[0],0,o[1]))*k)
        if urto and not B.lod: PARETI.append([p[0],p[1],q[0],q[1],sp/2,min(f(y0,t0),f(y0,t1))-.3,max(y)+.1])
def tribuna(B):
    R=B.rnd; T=TR; A=HT/NG; us=[1-(1-UT)*k/NG for k in range(NG+1)] # us[0] = piede dei gradoni
    tagli=[0]+[v for c in CORSIE for v in c]+[1]
    for k in range(NG):
        u0,u1=us[k],us[k+1]; y0,y1=k*A,(k+1)*A; ult=k==NG-1; m='gradone'
        for i,(v0,v1) in enumerate(zip(tagli,tagli[1:])):
            nn=V((1,0,-.1)).normalized(); corsia=i%2==1
            if B.lod: 
                if k==0: P=[T(u,v) for u,v in ((1,v0),(UT,v0),(UT,v1),(1,v1))]; B.f([(P[0][0],.02,P[0][1]),(P[1][0],HT,P[1][1]),(P[2][0],HT,P[2][1]),(P[3][0],.02,P[3][1])],m,SU,None,.93)
                continue
            n=max(1,round((v1-v0)*16.5/2.0)) if not corsia else 1
            for j in range(n):
                a,b=v0+(v1-v0)*j/n,v0+(v1-v0)*(j+1)/n; to=(1.0 if not corsia else 1.07)*R.uniform(.95,1.05)
                p,q=T(u0,a),T(u0,b); faccia(B,q,p,y0-.02,y1-.05,m,1,to*.80); e=.035/17; p,q=T(u0+e,a),T(u0+e,b); faccia(B,q,p,y1-.05,y1,m,1,to*1.02); B.f([(p[0],y1,p[1]),(q[0],y1,q[1]),(T(u1,b)[0],y1,T(u1,b)[1]),(T(u1,a)[0],y1,T(u1,a)[1])],m,SU,None,to*(1.0 if not ult else 1.02))
            if corsia: # mezzo gradino davanti a ogni gradone
                w=.40/17.; p,q,r,s=T(u0+w,v0),T(u0+w,v1),T(u0,v1),T(u0,v0); ym=y0+A/2; faccia(B,q,p,y0,ym,m,1,.86); piatto(B,[p,q,r,s],ym,m,1.08); faccia(B,p,s,y0,ym,m,-1,.85); faccia(B,q,r,y0,ym,m,1,.85)
    # fianco nord a scala, fianco sud contro la rampa
    if not B.lod:
        for k in range(NG): faccia(B,T(us[k],0),T(us[k+1],0),-.3,(k+1)*A,'conci',1,.95)
        for k in range(NG): faccia(B,T(us[k],1),T(us[k+1],1),-.3,(k+1)*A,'conci',-1,.95)
    else: 
        for v,s in ((0,1),(1,-1)): a,b=T(1,v),T(UT,v); B.f([(a[0],-.3,a[1]),(b[0],-.3,b[1]),(b[0],HT,b[1]),(a[0],.05,a[1])],'conci',(0,0,-s))
    # terrazza bianca
    n,mz=(1,1) if B.lod else (5,8)
    for i in range(n):
        for j in range(mz): piatto(B,[T(UT*u,v) for u,v in ((i/n,j/mz),((i+1)/n,j/mz),((i+1)/n,(j+1)/mz),(i/n,(j+1)/mz))],HT,'calce',R.uniform(.97,1.03))
    faccia(B,T(0,0),T(UT,0),-.3,HT,'conci',-1); faccia(B,T(0,1),T(0,0),-.3,HT,'conci',-1); faccia(B,T(UT,1),T(0,1),-.3,HT,'conci',-1)
    for a,b in ((T(.004,1),T(.004,.003)),(T(.004,.003),T(UT-.01,.003)),(T(.004,.997),T(.345,.997))):
        muro(B,a,b,HT-.02,HT+.32,.22,'calce',None,urto=False); d=V((b[0]-a[0],0,b[1]-a[1])).normalized()
        if not B.lod: ringhiera_salita(B,(a[0],HT+.32,a[1]),(b[0],HT+.32,b[1]),.78,'ferro',.14,.009,9,.024); PARETI.append([a[0],a[1],b[0],b[1],.14,-.3,HT+1.15])
    for v in (.004,.996): # corrimano sui fianchi dei gradoni
        a,b=T(.985,v),T(UT,v)
        if not B.lod: ringhiera_salita(B,(a[0],.35,a[1]),(b[0],HT+.02,b[1]),.95,'ferro',.9,.016,4,.024); [PARETI.append([*T(us[k],v),*T(us[k+1],v),.10,-.3,(k+1)*A+1.0]) for k in range(NG)]
    # pedana per la rampa, sull'angolo sud-est della terrazza
    P=[(-193.7,-709.0),(-188.9,-708.85),(-188.9,-706.55),(-193.7,-706.9)]; piatto(B,P,HT,'calce'); faccia(B,P[3],P[0],-.3,HT,'conci',-1); muro(B,(-193.7,-706.9),(-188.9,-706.55),-.3,HT+.85,.2,'conci'); muro(B,(-193.7,-708.8),(-193.7,-706.95),HT,HT+.85,.2,'conci')
# ---- rampa: scende dalla terrazza allo spiazzo lungo il muro sud
RA,RB=(-188.9,-707.7),(-158.6,-704.15)
def rampa(B):
    d=V((RB[0]-RA[0],0,RB[1]-RA[1])).normalized(); w=1.12; o=(d.z*w,-d.x*w); n=1 if B.lod else 10; h=lambda t:HT*(1-t); s=lambda p,k:(p[0]+o[0]*k,p[1]+o[1]*k) # k=1: verso lo spiazzo (nord)
    for i in range(n): t0,t1=i/n,(i+1)/n; p,q=lerp(RA,RB,t0),lerp(RA,RB,t1); B.f([(s(p,1)[0],h(t0),s(p,1)[1]),(s(q,1)[0],h(t1)+.015,s(q,1)[1]),(s(q,-1)[0],h(t1)+.015,s(q,-1)[1]),(s(p,-1)[0],h(t0),s(p,-1)[1])],'gradone',SU,None,B.rnd.uniform(.97,1.05))
    muro(B,s(RA,1),s(RB,1),-.3,lambda t:h(t)+.92,.22,'conci'); muro(B,s(RA,-1),s(RB,-1),-.3,lambda t:h(t)+.92,.22,'conci')
    # striscia di terra fra la rampa e la discesa
    n=2 if B.lod else 9; a,b=s(RA,-1.1),s((-146.8,-704.9),-.0)
    P=[lerp(a,s(RB,-1.1),i/n) for i in range(n+1)]+([lerp(s(RB,-1.1),(-146.6,-703.6),i/3) for i in (1,2,3)] if not B.lod else [(-146.6,-703.6)]); y=lambda x:2.3-1.5*min(1,max(0,(x+189)/32))
    for p,q in zip(P,P[1:]): B.f([(p[0],y(p[0]),p[1]),(q[0],y(q[0]),q[1]),(q[0],y(q[0])+.5,lane(q[0])[1]-2.1),(p[0],y(p[0])+.5,lane(p[0])[1]-2.1)],'gariga',SU)
    muro(B,(-158.4,-702.95),(-146.6,-703.6),-.3,lambda t:y(-158.4+11.8*t)+.35,.25,'conci')
# ---- discesa d'asfalto
D_=GR.DISCESA; LU=[0]+list(np.cumsum([math.dist(a,b) for a,b in zip(D_,D_[1:])])); TOT=LU[-1]
def asse(t):
    t=min(max(t,0),TOT-1e-6); i=max(j for j in range(len(D_)-1) if LU[j]<=t); return lerp(D_[i],D_[i+1],(t-LU[i])/(LU[i+1]-LU[i]))
def lane(x): # punto dell'asse con quella x
    for a,b in zip(D_,D_[1:]):
        if b[0]<=x<=a[0]: return lerp(a,b,(x-a[0])/(b[0]-a[0]))
    return D_[0] if x>D_[0][0] else D_[-1]
yl=lambda t:GR.quota_discesa(t)-100-Q0+.03
def lato(t,w): # w>0 a sinistra di chi scende (sud)
    a,b=asse(t-1.5),asse(t+1.5); l=math.dist(a,b) or 1; d=((b[0]-a[0])/l,(b[1]-a[1])/l); p=asse(t); return (p[0]+d[1]*w,p[1]-d[0]*w)
def discesa(B):
    n=6 if B.lod else 30; ts=[TOT*i/n for i in range(n+1)]; h=GR.LARGA/2; A=LineString_(GR.A)
    for a,b in zip(ts,ts[1:]):
        ya,yb=yl(a),yl(b); p=lambda t,w,y:(lato(t,w)[0],y,lato(t,w)[1]); to=B.rnd.uniform(.95,1.05)
        for w0,w1 in ((-h,0),(0,h)): B.f([p(a,w0,ya),p(a,w1,ya),p(b,w1,yb),p(b,w0,yb)],'asfalto',SU,None,to)
        # cunetta e terra fino alla roccia, a sud
        for w0,w1,m,y in ((h,h+.5,'cementovista',.03),): B.f([p(a,w0,ya+y),p(a,w1,ya+y),p(b,w1,yb+y),p(b,w0,yb+y)],m,SU,None,.9)
        if a>9: B.f([p(a,h+.5,ya+.03),p(a,h+4.6,ya+.5),p(b,h+4.6,yb+.5),p(b,h+.5,yb+.03)],'gariga',SU)
    # muro di sostegno a nord con parapetto
    for a,b in zip(ts,ts[1:]):
        p,q=lato(a,-h-.12),lato(b,-h-.12); base=lambda t,a=a,b=b:-.4 if (asse(a+(b-a)*t)[0]<-129.4) else yl(a+(b-a)*t)-1.2
        if a<4.5: continue
        if yl(b)>.0: muro(B,p,q,base(0) if base(0)>base(1) else -.4,lambda t,a=a,b=b:yl(a+(b-a)*t)+.85,.28,'conci',passo=6)
_o=np.load(LAV+'dtm.npz'); _H,_X,_Z,_S=_o['H'].astype(float),float(_o['X0']),float(_o['Z0']),float(_o['S'])
def alto(x,z): fx,fz=(x-_X)/_S,(z-_Z)/_S; i,j=int(fx),int(fz); u,w=fx-i,fz-j; h=(_H[j,i]*(1-u)+_H[j,i+1]*u)*(1-w)+(_H[j+1,i]*(1-u)+_H[j+1,i+1]*u)*w; return GR.pianoro(x,z,h)-100-Q0
def angolo(B): # il pianoro sull'angolo della casa in cima alla discesa: li' la maglia del terreno fa una buca
    B.piano([(-141.5,-694.3),(-134.0,-694.75),(-131.5,-695.6),(-130.2,-697.2),(-129.8,-697.9),(-124.6,-698.4),(-124.6,-688.6),(-141.5,-688.6)],lambda x,z:max(alto(x,z),terra(x,z) if x>-125.5 or z>-690.5 else -99)+.17,'gariga',passo=2.2)
def LineString_(P):
    from shapely.geometry import LineString; return LineString(P)
# ---- palco, camerini, muri bianchi, prato dietro
def palco(B):
    P=[(-156.6,-719.6),(-150.6,-721.8),(-145.0,-719.6),(-146.6,-706.3),(-157.4,-706.0)]; Y=1.0
    piatto(B,P,Y,'tavole')
    if not B.lod: # fughe fra le tavole, da nord a sud
        for i in range(1,38):
            x=-157.4+i*.32; za=max(-721.8,-719.6-2.2*min(1,max(0,(x+156.6)/6)) if x<-150.6 else -721.8+2.2*(x+150.6)/5.6); 
            if -156.5<x<-146.7: B.f([(x-.008,Y+.004,za+.04),(x+.008,Y+.004,za+.04),(x+.008,Y+.004,-706.2),(x-.008,Y+.004,-706.2)],'fuga',SU)
    for a,b in zip(P,P[1:]+P[:1]): faccia(B,a,b,-.1,Y-.05,'fianco',-1); faccia(B,a,b,Y-.05,Y,'tavole',-1,.8)
    if not B.lod:
        o=lambda z:-157.4+.8*(-706.0-z)/13.6 # x del bordo davanti: qui si sale dalle due scalette
        for a,b in list(zip(P,P[1:]+P[:1]))[:-1]+[((o(z0),z0),(o(z1),z1)) for z0,z1 in ((-719.6,-718.9),(-717.5,-708.4),(-707.0,-706.0))]: PARETI.append([*a,*b,.12,-.3,Y-.06])
    # scalette ai due capi del palco
    for z0,z1 in ((-718.9,-717.5),(-708.4,-707.0)):
        for k in range(4): x1=-156.75-(.30 if k<3 else .3)*(3-k)-.02*(z0+718.9)*.6; B.scatola(x1-.30,-156.2,-.1,(k+1)*.2,z0,z1,'tavole',.005,None,.9)
def camerini(B):
    N,E,S,O=(-159.7,-728.2),(-153.2,-727.0),(-153.9,-723.2),(-160.3,-724.3); H=2.95; C=[N,E,S,O]
    P=Parete(B,O,S); P=P if P.n.z>0 else Parete(B,S,O); L=P.L
    P.muro(H,'intonaco',[dict(u=1.3,v=.08,w=.95,h=2.1,stile='porta',prof=.18,m1='legno'),dict(u=3.3,v=.08,w=.95,h=2.1,stile='porta',prof=.18,m1='legno'),dict(u=5.2,v=1.35,w=.9,h=.7,stile='buio',prof=.16)],sotto=.3)
    for a,b in ((E,S),(O,N),(N,E)): faccia(B,a,b,-.3,H,'intonaco',-1)
    piatto(B,C,H,'tettogrigio'); k=.12
    for a,b in zip(C,C[1:]+C[:1]): muro(B,a,b,H-.02,H+.22,.24,'intonaco',urto=False); PARETI.append([*a,*b,.14,-.3,H+.3]) if not B.lod else None
    for a in (.15,L-.15): q=P.p(a,2.5,.12); B.scatola(q.x-.09,q.x+.09,q.y,q.y+.16,q.z-.06,q.z+.06,'luce'); B.luci.append([round(q.x,2),2.6,round(q.z+.3,2)])
def muri(B):
    muro(B,(-153.0,-726.9),(-144.3,-725.6),-.3,2.2,.25,'calce'); muro(B,(-144.3,-725.6),(-145.9,-706.6),-.3,3.0,.25,'calce')     # dietro il palco
    # corridoio di cemento, vasca e ripostiglio basso; oltre il muretto il prato incassato
    n=1 if B.lod else 6
    for i in range(n): f=lambda v:(lerp((-144.1,-725.4),(-145.7,-704.6),v),lerp((-138.9,-725.4),(-140.2,-704.6),v)); a,b=f(i/n); c,d=f((i+1)/n); piatto(B,[a,b,d,c],.05,'cementovista',B.rnd.uniform(.95,1.04))
    muro(B,(-138.8,-725.2),(-140.1,-704.6),-.3,1.1,.22,'calce')
    B.scatola(-142.0,-139.35,0,1.0,-721.0,-713.6,'cementovista',.03); B.urto(-142.0,-139.35,-721.0,-713.6,-.2,1.05)
    E=[(-144.0,-727.2),(-138.9,-727.2),(-138.9,-725.4),(-141.3,-723.7),(-144.0,-725.2)]
    for a,b in zip(E,E[1:]+E[:1]): muro(B,a,b,-.1,.62,.2,'calce',None)
    B.piano(E,.5,'terrapini'); [B.cespuglio(c,r,h,q,k) for c,r,h,q,k in (((-141.6,.45,-725.8),1.2,1.9,0,42),((-140.1,.45,-726.2),.8,1.3,1,28),((-143.0,.45,-726.1),.8,1.2,0,28))]
    B.piano([(-138.7,-725.0),(-130.6,-725.0),(-130.0,-706.0),(-130.0,-703.2),(-139.9,-703.2)],.06,'prato',passo=4)
def piazzale(B): # cemento fra la discesa, la scala e la tribuna, con l'aiuola lunga ai piedi della tribuna
    P=[(-209.6,-713.6),(-206.8,-729.2),(-199.7,-728.2),(-200.4,-709.6),(-200.6,-704.0),(-205.2,-703.8),(-208.2,-710.0)]; B.piano(P,.09,'cementovista',passo=4,tono=.93)
    if not B.lod:
        for a,b in zip(P,P[1:]+P[:1]): faccia(B,a,b,-.25,.09,'cementovista',-1,.9)
    muro(B,(-202.5,-725.4),(-202.9,-711.0),-.1,.55,.32,'secco',None); muro(B,(-202.9,-711.0),(-200.6,-709.6),-.1,.55,.32,'secco',None); muro(B,(-202.5,-725.4),(-199.9,-725.4),-.1,.55,.32,'secco',None)
    B.piano([(-202.4,-725.3),(-199.8,-725.3),(-200.1,-709.8),(-202.7,-711.0)],.42,'gariga')
    if not B.lod:
        for i in range(6): B.cespuglio((-201.3+B.rnd.uniform(-.4,.4),.38,-723.5+i*2.3),B.rnd.uniform(.35,.6),B.rnd.uniform(.4,.8),i%2,16)
def costruisci(B):
    PARETI.clear() if B.lod==0 else None
    tribuna(B); rampa(B); discesa(B); angolo(B); palco(B); camerini(B); muri(B); piazzale(B)
def main():
    import luoghi_base as LB
    IMP=[[-200,-729],[-188,-748],[-187.6,-737],[-184,-733.5],[-160,-729.5],[-146,-727],[-131,-726],[-129,-707],[-129,-696.5],[-141,-695],[-153,-694],[-180,-698],[-204,-703],[-209,-712],[-207,-729]]
    def scrivi(luogo,meta,vero=LB.scrivi): meta['pareti']=[[round(float(v),2) for v in p] for p in PARETI]; vero(luogo,meta)
    LB.occlusione=LB.occlusione_fine; LB.scrivi=scrivi; produci('anfiteatro',costruisci,ORI,0,IMP,None,lung=5.,extra=dict(quota=Q0,fronte=0,nota='mondo, y=0 al piano della cava; forme dalle foto dall\'alto 2016-2023'))
if __name__=='__main__': main()
