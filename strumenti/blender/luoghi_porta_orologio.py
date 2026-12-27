# Porta dell'Orologio: arco fra Piazza De Gasperi e Corso Repubblica, sulla casa 781 della pianta; misurata sulle foto 3, 5, 6, 8, 87 dell'utente.
# Origine: centro del fornice sul lato piazza (nord), y=0 = piazza. -z locale = verso la piazza, +z = verso il corso (la strada scende di 1,2 m).
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from luoghi_base import *
ORI=(-210.3,-378.78); ROT=-.083; LO,MO=telaio(ORI,ROT); TV=terreno_vero(); Y0=TV(*ORI); qt=lambda x,z:TV(*MO(x,z))-Y0
C='concio'; ZS=7.3; MAT['opalino']=(None,1,(.40,.54,.49),.35,0)
LN,LS=(0,1.52,2.3),(.33,1.75,1.75)     # fornice: centro x, raggio, quota d'imposta (lato piazza, lato corso)
CO=[(0,0),(.05,.02),(.08,.08),(.18,.14),(.18,.22),(0,.24)]
def arco(cx,r,y,n,w=0): return [(cx-(r+w)*math.cos(pi*i/n),y+(r+w)*math.sin(pi*i/n)) for i in range(n+1)]
def costruisci(B):
    B.passo=2.4; B.semplice=True; n=8 if B.lod else 16; G=-1.7
    xo,xe=-1.95,1.89; f=lambda z:z/ZS; mz=lambda a,b,t:a+(b-a)*t; TW=1.42; TX=.05; TT=8.75; cx=TX
    # --- facciate con il foro dell'arco: N = parete vista dalla piazza (va da est a ovest), S = vista dal corso
    N=Parete(B,(xe,0),(xo,0)); S=Parete(B,(-2.18,ZS),(2.89,ZS))
    def faccia(W,sag,a,giro):
        u=(lambda x:xe-x) if giro else (lambda x:x+2.18); cx,r,y=a; F=[(u(cx-r),G),(u(cx+r),G)] if not giro else [(u(cx+r),G),(u(cx-r),G)]
        p=[(u(x),v) for x,v in arco(cx,r,y,n)]; p=p if giro else p[::-1]     # da destra a sinistra di chi guarda
        fo=[F[0],F[1]]+p if not giro else [F[0],F[1]]+p
        for t in triangola([(0,G-.0)]+[F[0]]+list(reversed(p))+[F[1]]+[(W.L,G)]+sag,[],B.passo if not B.lod else 99): B.f([W.p(*q) for q in t],C,W.n)
    # sul lato piazza il muro sale fino al timpano tondo; sopra, la torre un poco arretrata
    faccia(N,[(N.L,4.3),(0,4.3)],LN,True); faccia(S,[(S.L,5.0),(0,5.0)],LS,False)
    # anelli dell'arco in rilievo, imposte, cornicetta
    if not B.lod:
        for W,(ax,r,y),g in ((N,LN,1),(S,LS,0)):
            u=(lambda x:xe-x) if g else (lambda x:x+2.18); lar=.34 if g else .30
            W.curva([(u(ax)+(r+.03+lar/2)*math.cos(pi*i/20),y+(r+.03+lar/2)*math.sin(pi*i/20)) for i in range(21)],lar,0,.07,C); W.curva([(u(ax)+(r+.05+lar)*math.cos(pi*i/20),y+(r+.05+lar)*math.sin(pi*i/20)) for i in range(21)],.07,0,.11,'profilo')
    # volta a botte rastremata e fianchi del passaggio
    A,Z=arco(*LN,n),arco(*LS,n); K=1 if B.lod else 3
    for k in range(K):
        t0,t1=k/K,(k+1)/K; P=lambda i,t:V((mz(A[i][0],Z[i][0],t),mz(A[i][1],Z[i][1],t),ZS*t))
        for i in range(n): m=P(i,(t0+t1)/2); B.f([P(i,t0),P(i+1,t0),P(i+1,t1),P(i,t1)],C,V((mz(LN[0],LS[0],(t0+t1)/2),mz(LN[2],LS[2],(t0+t1)/2)-.4,m.z))-m,None,.93)
        for i,s in ((0,1),(n,-1)): a,b=P(i,t0),P(i,t1); B.f([V((a.x,G,a.z)),V((b.x,G,b.z)),b,a],C,(s,0,0),None,.95)
    # pavimento del passaggio (sotto la casa il terreno del gioco ha un buco): chianche sulla quota vera della strada
    for k in range(5):
        t0,t1=k/5,(k+1)/5; z0,z1=-.35+(ZS+.6)*t0,-.35+(ZS+.6)*t1; X=lambda z,s:LN[0]+(LS[0]-LN[0])*f(z)+s*(1.6+.3*f(z)); B.f([(X(z0,-1),qt(X(z0,-1),z0)+.03,z0),(X(z0,1),qt(X(z0,1),z0)+.03,z0),(X(z1,1),qt(X(z1,1),z1)+.03,z1),(X(z1,-1),qt(X(z1,-1),z1)+.03,z1)],'lastre',SU)
    # porticina chiusa sul fianco est
    if not B.lod: x=lambda z:mz(1.52,2.08,f(z)); B.f([(x(4.2)-.02,-1.2,4.2),(x(5.1)-.02,-1.3,5.1),(x(5.1)-.02,.85,5.1),(x(4.2)-.02,.95,4.2)],'cotto',(-1,0,0))
    # --- lato piazza: timpano tondo a mezza cupola sopra una cornice
    N.fascia(0,N.L,4.12,CO,'profilo'); R=1.68; cy=4.35; k=8 if B.lod else 18; e=[(N.L/2+R*math.cos(pi*i/k),cy+R*.86*math.sin(pi*i/k)) for i in range(k+1)]
    z1=.06; 
    for i in range(k): B.f([N.p(N.L/2,cy,z1),N.p(*e[i],z1),N.p(*e[i+1],z1)],C,N.n)
    # il guscio della mezza cupola va all'indietro fino alla torre
    for i in range(k):
        q=[N.p(*e[i],z1),N.p(*e[i+1],z1),N.p(N.L/2+(e[i+1][0]-N.L/2)*.90,cy+(e[i+1][1]-cy)*.96,-1.0),N.p(N.L/2+(e[i][0]-N.L/2)*.90,cy+(e[i][1]-cy)*.96,-1.0)]; B.f(q,'lastre',N.d*((e[i][0]+e[i+1][0])/2-N.L/2)+SU*((e[i][1]+e[i+1][1])/2-cy+.01))
    if not B.lod: N.curva(e,.16,z1-.02,z1+.10,'profilo')
    # terrazzino e fianchi della parte bassa
    B.f([(-2.18,5.0,ZS),(2.89,5.0,ZS),(xe,4.3,.05),(xo,4.3,.05)],'lastre',SU)
    for x0_,x1_,g in ((-2.18,xo,-1),(2.89,xe,1)): B.f([(x0_,3.5,ZS),(x0_,5.0,ZS),(x1_,4.3,0),(x1_,3.5,0)],C,(g,0,0))
    # --- torre
    a0,a1,b0,b1=cx-TW,cx+TW,.55,3.75; tr=lambda x,z:(x+z*.045,z); Q=[(cx-TW,3.75),(cx+TW,3.75),(cx+TW,.55),(cx-TW,.55)]
    ws=[Parete(B,Q[i],Q[(i+1)%4]) for i in range(4)]     # sud est nord ovest: la faccia sud col quadrante sta sul filo del corso
    Q=[(cx-TW+.28,ZS-.02),(cx+TW+.28,ZS-.02),(cx+TW,.55),(cx-TW,.55)]; ws=[Parete(B,Q[i],Q[(i+1)%4]) for i in range(4)]
    for i,W in enumerate(ws):
        W.muro([(0,4.3),(W.L,4.3),(W.L,TT),(0,TT)],C)
        if not B.lod:
            if i in(0,2):
                for a in (0,W.L-.5):       # cantonali bugnati a fasce
                    for j in range(16): v=4.3+j*.28; W.box(a,a+.5,v+.02,v+.27,0,.05,C,0,B.rnd.uniform(.92,1.03))
            if i==2:
                for u in (-.35,0,.35): W.box(W.L/2+u-.05,W.L/2+u+.05,7.2,7.33,0,.012,'buio')
        W.box(.0,W.L,TT-.36,TT-.30,0,.05,'profilo')
    B.cornicione(Q,TT-.02,[(0,0),(.06,.0),(.09,.08),(.20,.14),(.20,.24),(0,.28)],'profilo',True); B.piano(Q,TT+.26,'lastre',passo=9)
    # quadrante a numeri romani sul lato del corso
    W=ws[0]; r=.62; vc=7.62; u=W.L/2; k=10 if B.lod else 28; c=[(math.cos(2*pi*i/k),math.sin(2*pi*i/k)) for i in range(k)]
    B.f([W.p(u+a*r,vc+b*r,.09) for a,b in c],'scritta',W.n,[(.25+a*.242,.75+b*.242) for a,b in c])
    if not B.lod: W.curva([(u+a*(r+.05),vc+b*(r+.05)) for a,b in c],.13,0,.13,'profilo',True)
    # parapetto basso e campaniletto a vela di taglio (lo si vede sottile dal corso, largo dalla piazza)
    y=TT+.26; vx=.02; z0,z1=3.0,4.35; hv=1.5
    for s,W in ((1,Parete(B,(vx+.2,z1),(vx+.2,z0))),(-1,Parete(B,(vx-.2,z0),(vx-.2,z1)))):
        m=W.L/2; W.muro([(0,y),(W.L,y),(W.L,y+hv),(m,y+hv+.42),(0,y+hv)],C,[dict(u=m,v=y+.38,w=.66,h=1.05,arco='tondo',prof=.2,stile='niente')])
    for z_,n_ in ((z0,-1),(z1,1)): B.quad((vx-.2,y,z_),(vx+.2,y,z_),(vx+.2,y+hv,z_),(vx-.2,y+hv,z_),C,(0,0,n_))
    for z_,g in ((z0-.09,-1),(z1+.09,1)): B.f([(vx-.28,y+hv-.02,z_),(vx+.28,y+hv-.02,z_),(vx+.28,y+hv+.5,(z0+z1)/2),(vx-.28,y+hv+.5,(z0+z1)/2)],'profilo',(0,1,g*.6)); B.f([(vx-.28,y+hv-.10,z_),(vx+.28,y+hv-.10,z_),(vx+.28,y+hv-.02,z_),(vx-.28,y+hv-.02,z_)],'profilo',(0,0,g))
    if not B.lod:
        for s in (-1,1): B.f([(vx+s*.28,y+hv-.10,z0-.09),(vx+s*.28,y+hv-.10,z1+.09),(vx+s*.28,y+hv-.02,z1+.09),(vx+s*.28,y+hv+.5,(z0+z1)/2),(vx+s*.28,y+hv-.02,z0-.09)],'profilo',(s,0,0))
        B.tornio((vx,y+.62,(z0+z1)/2),[(.24,0),(.21,.05),(.16,.2),(.13,.36),(.08,.43),(0,.45)],'cornice',12); B.tubo((vx,y+1.09,z0+.36),(vx,y+1.09,z1-.36),.025,'ferro',5)
        for a,b in (((-1.3,.7),(1.4,.7)),((-1.1,ZS-.15),(1.65,ZS-.15))): B.scatola(a[0],b[0],y,y+.32,a[1]-.09,a[1]+.09,C,.02,senza='b')
        B.tubo((vx,y+hv+.45,(z0+z1)/2),(vx,y+hv+1.15,(z0+z1)/2),.012,'ferro',4)
        # cornice ad arco ribassato sul lato del corso, sopra l'anello
        S.curva([(2.18+LS[0]+2.35*math.sin(a),3.05+2.35*math.cos(a)) for a in [(-1.05+2.1*i/20) for i in range(21)]],.10,-.03,.10,'profilo')
        # festone di centrini all'uncinetto teso sotto l'arco
        zf=ZS+.12; X=[LS[0]-1.48+i*.592 for i in range(6)]; yf=lambda x:1.85-.16*(1-((x-LS[0])/1.75)**2); P=[(LS[0]-1.78+i*.356) for i in range(11)]
        for a,b in zip(P,P[1:]): B.tubo((a,yf(a)+.29,zf),(b,yf(b)+.29,zf),.008,'ferro',3)
        for i,x in enumerate(X):
            r=.27; g=[(math.cos(2*pi*j/18),math.sin(2*pi*j/18)) for j in range(18)]; U=((.625,.875),(.875,.875),(.625,.625),(.875,.625),(.125,.375),(.375,.375))[i]; yc=yf(x); dz=.05*(-1)**i
            for s in (-1,1): B.f([(x+a*r,yc+b*r,zf+dz*b+s*.004) for a,b in g],'scritta',(0,0,s),[(U[0]+a*.12,U[1]+b*.12) for a,b in g])
            for j in (-1,0,1):
                for h in range(2): c0=((i*3+j+h*2)%6+.5)*40/512; yy=yc-r-.02-h*.1-(.06 if j==0 else 0); xx=x+j*.09; w=.035; Pp=[(xx,yy,zf),(xx-w,yy-.05,zf),(xx,yy-.1,zf),(xx+w,yy-.05,zf)]; [B.f(Pp,'scritta',(0,0,s),[(c0,.18)]*4) for s in (-1,1)]
        for s in (-1,1): B.tubo((LS[0]+s*1.70,2.12,ZS),(LS[0]+s*1.70,2.12,zf+.02),.02,'ferro',4)
    # --- le due case ai lati (stesso corpo nella pianta): intonaco di calce, porte rosso mattone su Via Sansonetti
    def casa(pol,h,m,fori,par=.45):
        for i in range(len(pol)):
            a,b=pol[i],pol[(i+1)%len(pol)]
            if fori.get(i)==0: continue
            W=Parete(B,a,b); W.muro([(0,G),(W.L,G),(W.L,h+par),(0,h+par)],m,fori.get(i) or [])
            if W.L>3: W.fascia(0,W.L,h+par-.22,[(0,0),(.05,.0),(.08,.07),(.17,.13),(.17,.2),(0,.22)],m,.95)
            if h==6.05 and W.n.z>.7 and not B.lod: # foto 5: a sinistra il muro grigiastro col condizionatore, a destra la porta coi vetri opachi
                for q in ((0,1.0,G,3.0),(2.0,3.7,G,3.0),(1.0,2.0,1.22,3.0)): W.box(*q,0,.012,'calce',0,.74)
                # BARBERUDE, il barbiere: portoncino coi riquadri e l'arco in rilievo, nome sul vetro in alto, striscia di vetro colorato a sinistra
                z=-.13; u0,u1,v0,v1=1.0,2.0,-1.38,1.22; W.B.quad(W.p(u0,v0,z),W.p(u1,v0,z),W.p(u1,v1,z),W.p(u0,v1,z),'legno',W.n,.8)
                for q in ((u0,u0+.06,v0,v1),(u1-.06,u1,v0,v1),(u0+.06,u1-.06,v1-.05,v1),(u0+.06,u1-.06,v1-.36,v1-.30),(1.17,1.21,v0,v1-.36),(1.06,1.17,-.30,-.18),(1.06,1.17,v0,-1.2)): W.box(*q,z,z+.05,'legno',.006)
                for q in ((1.30,1.53,-1.10,-.80),(1.63,1.86,-1.10,-.80),(1.30,1.53,-.70,-.36),(1.63,1.86,-.70,-.36)): W.box(*q,z,z+.03,'legno',.03,1.12)
                W.box(1.30,1.86,-.05,.50,z,z+.03,'legno',.03,1.12); W.curva([(1.58+.28*math.cos(pi-pi*i/14),.48+.26*math.sin(pi-pi*i/14)) for i in range(15)],.03,z,z+.035,'legno')
                f_=lambda a,b,c,e,U:W.B.f([W.p(a,c,z+.02),W.p(b,c,z+.02),W.p(b,e,z+.02),W.p(a,e,z+.02)],'scritta',W.n,[(U[0],U[2]),(U[1],U[2]),(U[1],U[3]),(U[0],U[3])])
                f_(u0+.06,u1-.06,v1-.30,v1-.05,(.502,.998,.377,.498)); f_(1.065,1.165,-.18,v1-.36,(.505,.557,.18,.353)); f_(1.065,1.165,-1.2,-.30,(.505,.557,.004,.17))
                W.box(1.40,1.74,-.22,-.18,z+.05,z+.10,'ferro'); W.box(1.27,1.30,-.24,-.16,z,z+.04,'ferro')
                # pietre lasciate a vista intorno alla porta, finestrella col bordo di pietra
                for a,b,c,e in ((2.04,2.30,1.02,1.18),(2.04,2.38,.84,1.0),(2.2,2.42,-1.0,-.76),(2.42,2.66,-1.16,-.96),(2.66,2.9,-1.08,-.84),(2.24,2.40,-1.18,-1.02),(.70,.94,-.86,-.66),(.46,.80,-1.06,-.88),(.60,.95,-1.26,-1.08),(.18,.36,.32,.80),(.62,.80,.32,.80),(.36,.62,.66,.82),(.36,.62,.30,.42)): W.box(a,b,c,e,0,.022,'tufo',.008,W.B.rnd.uniform(.9,1.1))
                W.box(.36,.62,.42,.66,0,.016,'buio')
                for v0,v1 in ((-1.22,-.26),(-.10,.86)):
                    for u0 in (4.56,5.04): W.box(u0,u0+.40,v0,v1,-.19,-.075,'opalino')
                W.box(4.6,5.4,-.21,-.15,-.17,-.05,'ferro'); condizionatore(W,2.75,1.35,.035); W.box(3.2,3.46,-.15,.27,.035,.13,'verdecanc'); W.box(5.72,5.86,-.05,.2,0,.04,'bianco'); W.box(5.0,5.45,1.02,1.18,0,.02,'bianco')
            if fori.get(i) and not B.lod:
                for q in fori[i]:
                    if q.get('stile') not in('porta','niente'): W.mostra(q,.12,.04,m)
                if any(q.get('stile') in('porta','niente') for q in fori[i]):
                    d=0; X=sorted((q['u']-q['w']/2-.02,q['u']+q['w']/2+.02) for q in fori[i] if q.get('stile') in('porta','niente')); X=[(-1,0)]+X+[(W.L,W.L+1)]
                    for (_,a_),(b_,_) in zip(X,X[1:]):
                        if b_-a_>.1 and not(h==6.05 and W.n.z>.7): W.box(a_,b_,G,-.55,0,.03,'profilo')
        B.piano(pol,h,'lastre',passo=9)
        for i in range(len(pol)):
            a,b=pol[i],pol[(i+1)%len(pol)]; d=V((b[0]-a[0],0,b[1]-a[1])); n_=d.cross(SU)
            if d.length>1.2 and fori.get(i)!=0: B.f([(a[0],h,a[1]),(b[0],h,b[1]),(b[0],h+par,b[1]),(a[0],h+par,a[1])],m,-n_)
    prima={k:len(B.F.get(k,[])) for k in ('legno','persiana')}
    D=lambda u,w=.95,h=2.3,v=-1.38,m1='mattone':dict(u=u,v=v,w=w,h=h,prof=.18,stile='porta',m1=m1); Fi=lambda u,v=3.4,p=1,w=.95,h=1.45:dict(u=u,v=v,w=w,h=h,prof=.2,pers=p,nu=2)
    ov=[(-2.18,ZS),(-2.73,13.96),(-8.77,14.04),(-8.85,7.44)]; es=[(2.92,13.4),(2.89,ZS),(10.78,6.8),(10.82,13.31)]
    giro=lambda p:p if sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p)))<0 else p[::-1]
    casa(giro([(-2.73,13.96),(-2.18,ZS),(-8.85,7.44),(-8.77,14.04)]),6.05,'calce',LATO(giro([(-2.73,13.96),(-2.18,ZS),(-8.85,7.44),(-8.77,14.04)]),{'s':[{**D(1.5,1.0,2.6),'stile':'niente','m1':'legno'},D(5.0,1.05,2.35),Fi(1.6),Fi(4.6)],'e':[Fi(3.4,3.5,0,.7,1.0),D(4.9,.9,2.2,-1.36)],'n':[]}))
    casa(giro([(2.92,13.4),(2.89,ZS),(10.78,6.8),(10.82,13.31)]),5.85,'intonaco',LATO(giro([(2.92,13.4),(2.89,ZS),(10.78,6.8),(10.82,13.31)]),{'s':[D(2.0),D(6.0,1.1,2.4),Fi(2.0),Fi(5.9)],'o':[D(3.3,1.0,2.3,-1.05),Fi(1.9,.25,0,.35,.5),Fi(2.3,3.3,0,.8,1.1)],'n':[]}))
    for k,i in prima.items():      # infissi e persiane di queste case: rosso mattone, come nelle foto
        if k in B.F: B.F.setdefault('mattone',[]).extend(B.F[k][i:]); B.F[k]=B.F[k][:i]
        if not B.F.get(k): B.F.pop(k,None)
    # corpi di raccordo dietro le case di piazza: solo muri verso l'alto e tetti
    for p,h in (([(-3.71,-.01),(xo,0),(-2.18,ZS),(-8.85,7.44),(-9.2,7.0),(-5.84,4.6),(-3.74,3.8)],5.9),([(xe,0),(1.89,3.6),(3.97,3.8),(6.78,4.75),(8.88,6.1),(10.78,6.8),(2.89,ZS)],4.5)):
        p=giro(p); 
        for i in range(len(p)): W=Parete(B,p[i],p[(i+1)%len(p)]); W.muro([(0,G),(W.L,G),(W.L,h),(0,h)],'calce',[dict(u=W.L*.55,v=3.35,w=.6,h=1.0,prof=.18,nu=2,dav=1)] if W.n.z<-.9 and h>5 and W.L<2.5 else []) if W.L>.3 and not (abs(W.d.z)>.9 and abs(W.p(W.L/2,0).x)<2.3 and h<5) else None
        B.piano(p,h,'lastre',passo=9)
    if not B.lod: # gradini e pensilina della porta sulla parete est del corso
        for i in range(2): B.scatola(2.35+i*.27,2.92,-1.75,-1.3+i*.17,9.8,11.4,'lastre',.02,senza='b')
        for i in range(6): a,b=[pi/2*j/6 for j in (i,i+1)]; q=lambda t:(2.9-.95*math.sin(t),1.55+.32*math.cos(t)); B.f([(q(a)[0],q(a)[1],9.9),(q(b)[0],q(b)[1],9.9),(q(b)[0],q(b)[1],11.3),(q(a)[0],q(a)[1],11.3)],'cotto',(-.3,1,0)); B.f([(q(a)[0],q(a)[1]-.03,9.9),(q(b)[0],q(b)[1]-.03,9.9),(q(b)[0],q(b)[1]-.03,11.3),(q(a)[0],q(a)[1]-.03,11.3)],'ferro',(.3,-1,0))
        for z in (9.95,11.25): B.tubo((1.98,1.56,z),(2.9,1.15,z),.018,'ferro',4)
    # urti: solo i due lati del passaggio
    for u in ((-3.7,-1.52,0,ZS,-3,9),(1.55,3.0,0,3.7,-3,9),(1.8,3.0,3.7,ZS,-3,9),(-8.8,-2.45,ZS,14,-3,6.4),(-9,-3.6,4.7,ZS,-3,6),(2.9,10.8,6.8,13.35,-3,6.3),(2.9,8.6,4.6,6.8,-3,4.5)): B.urto(*u)
    B.luci=[[-1.2,1.9,3.6],[1.75,1.7,ZS+.6]]
    if not B.lod:
        for x,y_,z,s in ((-1.40,2.0,3.6,1),(2.62,2.0,ZS+.1,0)): B.scatola(x-.05,x+.05,y_-.12,y_+.08,z-.05,z+.05,'luce',.01)
def LATO(pol,F):
    o={}
    for i in range(len(pol)):
        a,b=pol[i],pol[(i+1)%len(pol)]; d=V((b[0]-a[0],0,b[1]-a[1])).normalized().cross(SU); k='s' if d.z>.7 else 'n' if d.z<-.7 else 'e' if d.x>0 else 'o'
        if k in F: o[i]=F[k]
    return o
IMP=[[-208.42,-378.62],[-214,-379.1],[-214.34,-375.28],[-216.5,-374.64],[-220.08,-372.54],[-220.2,-365.52],[-214.18,-365.1],[-213.08,-371.68],[-208.02,-371.28],[-208.5,-365.18],[-200.62,-364.62],[-200.14,-371.28],[-203.94,-373.48],[-208.72,-375.02]]
if __name__=='__main__': produci('porta_orologio',costruisci,ORI,ROT,IMP,None,2.2,extra=dict(nota='passaggio voltato: sotto si cammina e si guida sulla strada vera; quadrante sul lato del corso'))
