# Vecchia stazione com'e' oggi (foto vere C_065, C_066, C_068 e foto dall'alto): due corpi a due piani di mattoncini, intonaco crema e lamiera grecata, in mezzo sul lato di via Roma un corpo basso col terrazzo e le pareti gialle.
# Locale: +z = sud (lato della vecchia ferrovia), -z = via Roma. Impronta vera 22,7 x 10,5. y=0 = terreno al centro (31.55): su via Roma il terreno e' a +0.35.
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from luoghi_base import *
import luoghi_base; luoghi_base.occlusione=occlusione_fine
TINTI['mattoni']=MAT['mattoni']=('mattonrossi',1.95,(.88,1,1),.95,0) # mattoni bruni della foto 65, piu' chiari dei soliti rossi
ORI=(-112.35,-224.8); ROT=.022; hx,hz=11.35,5.25; W0,W1=-3.75,3.65; ZR=-hz+3.3; H=8.35; F0=7.75; HB=4.75   # rientro da W0 a W1, cima, fascia bianca, parapetto del terrazzo
def fin(B,P,u,v,w,h,aperta=0):
    # finestra alta con persiane nere chiuse (o mezze aperte)
    f=dict(u=u,v=v,w=w,h=h,prof=.16,stile='buio',mi='crema'); return f
def persiane(P,u,v,w,h):
    P.box(u-w/2-.06,u+w/2+.06,v-.09,v,-.02,.07,'muro')
    for k in (0,1):
        a=u-w/2+.02+k*w/2; b=a+w/2-.04; P.box(a,b,v+.02,v+h-.02,-.13,-.06,'scurone',tono=1)
        if not P.B.lod: [P.B.f([P.p(a+.07,v+.1+.11*j,-.055),P.p(b-.07,v+.1+.11*j,-.055),P.p(b-.07,v+.17+.11*j,-.035),P.p(a+.07,v+.17+.11*j,-.035)],'scurone',P.n+SU*.4,None,1.6) for j in range(int((h-.25)/.11))]
def bassa(P,u,v,w=.95,h=.52):
    if P.B.lod: return
    P.box(u-w/2-.04,u+w/2+.04,v+h,v+h+.04,0,.03,'zinco'); P.box(u-w/2-.04,u+w/2+.04,v-.05,v,0,.05,'zinco'); [P.box(u+s*(w/2+.02)-.02,u+s*(w/2+.035)+.02,v,v+h,0,.03,'zinco') for s in (-1,1)]
    [P.box(u-w/2+w*k/9-.008,u-w/2+w*k/9+.008,v,v+h,-.05,-.035,'grata') for k in range(1,9)]; [P.box(u-w/2,u+w/2,v+h*k/5-.008,v+h*k/5+.008,-.05,-.035,'grata') for k in range(1,5)]
def tratto(B,P,u0,u1,m,y0=-1.6,y1=F0,fori=(),spo=0):
    # pezzo di parete fra u0 e u1, con i suoi fori, sporgente di spo
    pol=[(u0,y0),(u1,y0),(u1,y1),(u0,y1)]; Q=Parete(B,tuple(P.p(0,0,spo).xz),tuple(P.p(P.L,0,spo).xz)); Q.muro(pol,m,list(fori))
    if spo and not B.lod: B.f([P.p(u0,y0),P.p(u0,y0,spo),P.p(u0,y1,spo),P.p(u0,y1)],m,-P.d); B.f([P.p(u1,y0),P.p(u1,y0,spo),P.p(u1,y1,spo),P.p(u1,y1)],m,P.d)
    return Q
def campata(B,P,u0,u1,fu,grata=True,vb=2.4,porta=False):
    # campata di intonaco con finestra alta, pannello di lamiera grecata fino a terra e finestrella con grata
    f=dict(u=fu,v=5.2,w=1.2,h=1.95,prof=.14,stile='buio'); tratto(B,P,u0,u1,'crema',5.05,F0,[f]); persiane(P,fu,5.2,1.2,1.95)
    if porta:
        d=dict(u=fu,v=porta,w=1.3,h=2.35,prof=.14,stile='buio'); tratto(B,P,u0,u1,'doghe',-1.6,5.05,[d]); portina(P,fu,porta,1.3,2.35)
    else: g=dict(u=fu,v=vb,w=.95,h=.52,prof=.12,stile='buio'); tratto(B,P,u0,u1,'doghe',-1.6,5.05,[g] if grata else []); grata and bassa(P,fu,vb)
    P.box(u0,u1,5.03,5.09,0,.03,'muro',tono=.8)
def portina(P,u,v,w,h):
    # porta di ferro grigia a due ante col vetro retinato
    for k in (0,1):
        a=u-w/2+k*w/2+.015; b=a+w/2-.03; P.box(a,b,v,v+h-.02,-.13,-.07,'portagr',.01)
        if not P.B.lod: P.box(a+.09,b-.09,v+h*.45,v+h-.16,-.07,-.062,'vetrosp'); P.box(a+.09,b-.09,v+.14,v+h*.40,-.07,-.058,'portagr',tono=.8)
def costruisci(B):
    B.semplice=True; B.passo=3
    N=Parete(B,(hx,-hz),(-hx,-hz)); X=lambda x:hx-x   # su via Roma si legge da est (0) a ovest (22.7)
    a,b=X(W1),X(W0)     # 7.7 .. 15.1
    # corpo ovest (specchiato a est): mattoni 2.3, campata 2.4, mattoni 2.9
    for s,u0,u1 in ((1,b,2*hx),(-1,0,a)):
        L=u1-u0; q=lambda t:u0+t if s>0 else u1-t; sg=lambda t0,t1:sorted((q(t0),q(t1)))
        for t0,t1 in ((0,2.3),(4.75,L)): tratto(B,N,*sg(t0,t1),'mattoni',spo=.05)
        campata(B,N,*sg(2.3,4.75),q(3.5))
    # corpo basso: grecata, intonaco scrostato color crema, porta grigia a rete, finestrelle; sopra il terrazzo
    fo=[dict(u=a+.95,v=2.0,w=.95,h=.45,prof=.12,stile='buio')]; tratto(B,N,a,a+3.0,'crema',-1.6,HB,fo); bassa(N,a+.95,2.0,.95,.45)
    fo=[dict(u=a+3.75,v=.42,w=1.25,h=2.15,prof=.14,stile='buio'),dict(u=a+6.5,v=2.35,w=.9,h=.45,prof=.12,stile='buio')]; tratto(B,N,a+3.0,b,'doghe',-1.6,HB,fo); portina(N,a+3.75,.42,1.25,2.15); bassa(N,a+6.5,2.35,.9,.45)
    N.box(a+4.75,a+5.0,1.6,1.95,0,.09,'grata'); N.box(a+2.45,a+2.8,1.15,1.7,0,.12,'lamella',.01)
    N.box(a-.0,b,HB,HB+.10,-.25,.05,'muro'); B.piano([(W0,-hz),(W1,-hz),(W1,ZR),(W0,ZR)],4.15,'guaina'); Q=Parete(B,(W1,-hz+.25),(W0,-hz+.25)); B.f([Q.p(0,4.1),Q.p(Q.L,4.1),Q.p(Q.L,HB),Q.p(0,HB)],'giallo',-Q.n)
    for p0,p1,fs in (((W1,ZR),(W0,ZR),(1.5,5.6)),((W0,ZR),(W0,-hz),(1.7,)),((W1,-hz),(W1,ZR),(1.6,))):
        R=Parete(B,p0,p1); fo=[dict(u=u,v=4.35 if u==1.5 else 5.15,w=1.0,h=2.2 if u==1.5 else 1.4,prof=.14,stile='buio') for u in fs]; R.muro([(0,4.1),(R.L,4.1),(R.L,F0),(0,F0)],'giallo',fo); [persiane(R,f['u'],f['v'],f['w'],f['h']) for f in fo]
    if not B.lod: [B.vaso(x,z,4.75,.16,.24,q,.34,.45) for x,z,q in ((2.2,-hz+.12,0),(-1.5,-hz+.12,2))]
    # lati corti: mattoni verso via Roma, poi crema con due finestre alte, insegna azzurra, porte
    for i,(p0,p1) in enumerate((((-hx,-hz),(-hx,hz)),((hx,hz),(hx,-hz)))):
        P=Parete(B,p0,p1); ovest=i==0; q=(lambda u:u) if ovest else (lambda u:P.L-u); sg=lambda t0,t1:sorted((q(t0),q(t1)))
        # lato della piazzetta (foto 6703): mattoni per 4,1 m, poi intonaco crema sopra e lamiera grecata sotto, senza mattoni in fondo; il quadro col cuore e' un arredo (murale_cuore)
        mu,fin_,uf,up,uc=(4.1,P.L,(6.05,8.9),6.0,7.55) if ovest else (2.7,P.L-1.2,(4.6,7.6),4.3,6.2)
        tratto(B,P,*sg(0,mu),'mattoni',spo=.05)
        if not ovest: tratto(B,P,*sg(P.L-1.2,P.L),'mattoni',spo=.05)
        fs=[dict(u=q(u),v=5.2,w=1.1 if ovest else 1.15,h=1.95,prof=.14,stile='buio') for u in uf]; po=dict(u=q(up),v=.12,w=1.15 if ovest else 1.3,h=2.45,prof=.16,stile='buio')
        if ovest: tratto(B,P,*sg(mu,fin_),'crema',4.72,F0,fs); tratto(B,P,*sg(mu,fin_),'doghe',-1.6,4.72,[po])
        else: f=dict(u=q(7.7),v=1.15,w=1.7,h=1.35,prof=.16,stile='buio'); tratto(B,P,*sg(mu,fin_),'crema',fori=fs+[po,f])
        [persiane(P,f_['u'],f_['v'],f_['w'],f_['h']) for f_ in fs]; portina(P,q(up),.12,po['w'],2.45)
        if not B.lod and not ovest: P.box(f['u']-.85,f['u']+.85,1.15,2.5,-.12,-.09,'vetrosp'); [P.box(f['u']+x-.03,f['u']+x+.03,1.15,2.5,-.1,-.05,'portagr') for x in (-.82,0,.82)]; P.box(f['u']-.95,f['u']+.95,1.07,1.15,-.05,.07,'muro')
        P.box(q(uc)-1.1,q(uc)+1.1,3.72,4.4,0,.14,'bianco',.01); B.f([P.p(q(uc)-1.07,3.75,.145),P.p(q(uc)+1.07,3.75,.145),P.p(q(uc)+1.07,4.37,.145),P.p(q(uc)-1.07,4.37,.145)],'scritta',P.n,[(0,0),(1,0),(1,1),(0,1)])
        P.box(*sg(mu,fin_),4.62,4.74,0,.04,'muro',tono=.85)
        if not B.lod and ovest: # bacheche bianche sui mattoni, una scura fra i mattoni e la porta
            for u,v0,v1 in ((2.05,1.15,2.25),(2.05,2.35,2.95),(3.15,1.15,2.2),(3.15,2.3,2.95)): P.box(u-.45,u+.45,v0,v1,.05,.12,'bianco',.01)
            P.box(4.55,5.15,1.2,2.7,0,.1,'lamella',.01)
        elif not B.lod:
            for u in (3.2,5.5): P.box(q(u)-.2,q(u)+.2,1.3,1.85,0,.14,'lamella',.01)
            condizionatore(P,q(6.1),2.75)
    # fronte sud: campate di mattoni e di intonaco, porta al centro
    S=Parete(B,(-hx,hz),(hx,hz)); bande=[(0,2.6),(5.0,7.5),(9.9,10.4),(12.3,12.8),(15.2,17.7),(20.1,22.7)]
    for u0,u1 in bande: tratto(B,S,u0,u1,'mattoni',spo=.05)
    for (u0,u1),p in zip(((2.6,5.0),(7.5,9.9),(10.4,12.3),(12.8,15.2),(17.7,20.1)),(0,.1,.1,.1,0)): campata(B,S,u0,u1,(u0+u1)/2,porta=p)
    # fascia bianca piana tutt'intorno (segue il rientro) e tetto
    T=[(-hx,hz),(hx,hz),(hx,-hz),(W1,-hz),(W1,ZR),(W0,ZR),(W0,-hz),(-hx,-hz)]
    strato(B,T,[(0,F0-.06),(.22,F0),(.24,F0+.03),(.24,H-.02),(.2,H),(-.22,H),(-.22,H-.45)],'muro',True); B.piano(T,H-.42,'guaina',passo=9)
    B.scatola(-7.6,-6.6,H-.5,H+.8,1.5,2.4,'muro',.02); B.scatola(6.4,7.4,H-.5,H+.8,1.5,2.4,'muro',.02)
    if not B.lod: B.tubo((-7.1,H+.8,2),(-7.1,H+3.0,2),.025,'grata',4); [B.tubo((-7.6+.12*k,H+2.9-.02*k,2),(-6.6-.12*k,H+2.9-.02*k,2),.01,'grata',3) for k in range(3)]
    # discendenti, marciapiede davanti alle porte a sud, soglie
    for P,u,m in ((N,b-.15,'grata'),(S,.25,'mattoni'),(S,22.4,'mattoni')): B.tubo(P.p(u,.0,.12),P.p(u,F0,.12),.05,m,6)
    B.scatola(-hx-.8,hx+.8,-1.3,.10,hz-.2,hz+2.2,'piastre',.02,senza='b'); B.scatola(-hx-1.2,hx+1.2,-1.3,-.08,hz-.2,hz+3.6,'piastre',.02,senza='b'); B.piani+=[[-hx-.8,hz-.2,hx+.8,hz+2.2,.10],[-hx-1.2,hz-.2,hx+1.2,hz+3.6,-.08]]
    v=N.p(a+3.75,.42); B.scatola(v.x-.8,v.x+.8,-.5,.42,-hz-.45,-hz+.05,'cementov',.02,senza='bz'); B.piani.append([v.x-.8,-hz-.45,v.x+.8,-hz,.42])
    for s in (-1,1):   # soglie delle porte sui lati corti
        z=-hz+4.3; B.scatola(min(s*hx,s*(hx+.45)),max(s*hx,s*(hx+.45)),-.6,.12,z-.8,z+.8,'cementov',.02,senza='b'); B.piani.append([min(s*hx,s*(hx+.45)),z-.8,max(s*hx,s*(hx+.45)),z+.8,.12])
    k=lambda x,z:((x-ORI[0])*math.cos(ROT)-(z-ORI[1])*math.sin(ROT),(x-ORI[0])*math.sin(ROT)+(z-ORI[1])*math.cos(ROT))   # mondo -> locale
    for r in ((-99.6,-96.6,-230.1,-223.2),(-96.6,-90.5,-226.9,-223.2)): toppa(B,[(r[0],r[3]),(r[1],r[3]),(r[1],r[2]),(r[0],r[2])],terra_vera(*ORI),'piastre',.03,k)
    B.urto(-hx,hx,-hz,hz,-1,8.3); B.porte=[dict(nome='stazione',p=[0,.10,hz],verso=0,larghezza=1.3),dict(nome='stazione',p=[round(v.x,2),.42,-hz],verso=pi,larghezza=1.25)]
    B.luci=[[-2.6,3.0,hz+.4],[2.6,3.0,hz+.4],[v.x,3.0,-hz-.4]]
# impronta: compresa la casa 1434 della carta, che dal vero (foto dall'alto) non c'e'
produci('stazione',costruisci,ORI,ROT,[[-100.9,-219.8],[-123.6,-219.3],[-123.8,-229.8],[-101.1,-230.3],[-90.4,-230.3],[-90.4,-223],[-100.95,-223]],None,extra=dict(fronte=0,nota='Vecchia stazione com\'e\' oggi, dalle foto vere: +z locale = sud, -z = via Roma. Niente binari ne\' pensilina'))
