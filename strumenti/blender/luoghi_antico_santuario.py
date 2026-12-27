# Antico santuario della Madonna delle Grazie e Via Antico Santuario: parete di tufo a picco con le grotte, vecchia cava, chiesa addossata alla roccia, muretti, staccionata e massi. Misure prese dalle foto dell'utente e dalla carta regionale.
# Le linee della roccia stanno in strumenti/mondo/gravina.py (le usa anche il terreno). Coordinate del mondo, y = 0 al piazzale (144 m sul mare).
import sys,os; QUI=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[QUI,QUI+'/../mondo']
import numpy as np
import comune,gravina as GR; from comune import quota,LAV
from luoghi_base import *
MAT.update({'gradini':('gradini',4,(1,1,1),.82,0),'rupe':('rupe',7,(1,1,1),.95,0),'cava':('cava',7,(1,1,1),.95,0),'conci':('conci',4,(1,1,1),.88,0),'secco':('secco',3,(1,1,1),.95,0),'gariga':('gariga',5,(1,1,1),1,0),'modanatura':(None,1,(.66,.58,.45),.85,0),'legno':(None,1,(.155,.088,.042),.65,0),'palo':(None,1,(.15,.085,.05),.85,0),'bianco':(None,1,(.82,.82,.80),.6,0),'tetto':(None,1,(.40,.36,.29),.95,0),'bronzo':(None,1,(.10,.075,.04),.45,.7),'foglio':(None,1,(.72,.70,.64),.5,0)})
Y0=144.; ORI=(-236.,-735.); PARETI=[]
_o=np.load(LAV+'dtm.npz'); _H,_X,_Z,_S=_o['H'].astype(float),float(_o['X0']),float(_o['Z0']),float(_o['S'])
def vecchia(x,z): fx,fz=(x-_X)/_S,(z-_Z)/_S; i,j=int(fx),int(fz); u,w=fx-i,fz-j; return (_H[j,i]*(1-u)+_H[j,i+1]*u)*(1-w)+(_H[j+1,i]*(1-u)+_H[j+1,i+1]*u)*w
def nuova(x,z): return float(quota([x],[z])[0])-Y0
def cima(x,z): return GR.pianoro(x,z,vecchia(x,z))-Y0
_r=np.random.default_rng(7).normal(size=(64,64,4))
def rum(a,b,k=0): # rumore liscio
    i,j=math.floor(a),math.floor(b); u,w=a-i,b-j; u=u*u*(3-2*u); w=w*w*(3-2*w); g=lambda p,q:_r[p%64,q%64,k]; return (g(i,j)*(1-u)+g(i+1,j)*u)*(1-w)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*w
def smussa(P): # taglia gli spigoli della linea
    R=[P[0]]
    for a,b in zip(P,P[1:]): R+=[(a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25),(a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75)]
    return R+[P[-1]]
class Linea:
    def __init__(s,P): s.P=[np.array(p,float) for p in P]; s.s=[0]+list(np.cumsum([np.hypot(*(b-a)) for a,b in zip(s.P,s.P[1:])])); s.L=s.s[-1]
    def a(s,t):
        t=min(max(t,0),s.L-1e-6); i=max(j for j in range(len(s.s)-1) if s.s[j]<=t); return s.P[i]+(s.P[i+1]-s.P[i])*(t-s.s[i])/(s.s[i+1]-s.s[i])
    def fuori(s,t,e=2.5): d=s.a(t+e)-s.a(t-e); d/=np.hypot(*d); return np.array([d[1],-d[0]])  # verso la gravina quando si va da sud a nord
    def vicino(s,x,z): return min((np.hypot(*(s.a(t)-(x,z))),t) for t in np.arange(0,s.L,.25))[1]
RIGHE=[-1.6,0,.6,1.0,1.06,1.6,2.2,2.26,2.8,2.86,3.4,3.46,4.4,5.4,5.46,6.4,7.4,7.46,8.8,8.86,10,11.2,12.4,13.6,14.8,16,17.2,18.4,19.6,20.8,22,23.2]
def roccia(B,linea,grotte,alta,liscia,forza,cappello,passo=1.1):
    """grotte: (t, y0, larghezza, altezza, profondita, arco); cappello: metri di pianoro disegnati sopra il ciglio (numero o funzione di t)"""
    L=linea; g=2.6 if B.lod else passo; T=set(np.arange(0,L.L,g).round(2))|{round(L.L,2)}
    if B.lod: grotte=[q for q in grotte if q[2]>1.8]
    for t,y0,w,h,p,ar in grotte: 
        T={x for x in T if abs(x-t)>w/2+.12}|{round(t-w/2-.05,2),round(t+w/2+.05,2)}|{round(t-w/2+w*k/n,2) for n in [2 if B.lod else max(2,round(w/.55))] for k in range(n+1)}
    T=sorted(T); RG=RIGHE if not B.lod else RIGHE[:1]+RIGHE[1::2]; C=[]
    if B.lod: RG=sorted(set(RG)|{0,2.2,2.26,3.4,3.46})
    for t in T:
        p,n=L.a(t),L.fuori(t); fo=nuova(*(p+n*1.6)); q=p-n*2.2; su=max(alta(*q)+.12,fo+.3); li=liscia(t); gr=[q for q in grotte if abs(t-q[0])<=q[2]/2+.01]; col=[]
        for r in RG:
            y=r; de=0
            for tc,y0,w,h,pr,ar in gr:
                u=abs(t-tc)/(w/2); tt=h*(1-ar*u**2.4)
                if r>=y0-.001 and r<=y0+h+.001 and h>0: y=y0+(r-y0)*tt/h; de=pr*(.72+.28*(1-u**4))
                elif abs(r-(y0+h+.06))<.001: y=y0+tt+.06
            y=min(fo+y,su); yy=y*1.0; hh=su-fo
            stra=rum(t/22+3,yy*.95+.5*rum(t/9,3),1)*.42+rum(t/7,yy*2.1,2)*.16; d=(1.25*rum(t/13,yy/8)+stra+.24*rum(t/1.9,yy/1.5,3))*forza*(1-li)+li*(.10*rum(t/6,yy/9)+.05*rum(t/1.7,yy*3,2)); d*=min(1,hh/6)
            if r<2.4: d=min(d,.35)*(.35+.27*max(r,0)) # in basso resta vicino alla linea, li' si cammina
            d-=.5*max(0,(y-su+2.2)/2.2)**2*(1-li) # il ciglio si arrotonda
            if de: d=-de+.22*rum(t/1.2,yy/1.1,1)
            v=p+n*d; col.append((V((v[0],y,v[1])),de>0))
        C.append((t,p,n,col,su,li))
    for (t0,p0,n0,a,s0,l0),(t1,p1,n1,b,s1,l1) in zip(C,C[1:]):
        m='cava' if (l0+l1)/2>.5 else 'rupe'; n=V((n0[0]+n1[0],0,n0[1]+n1[1]))
        for i in range(len(a)-1):
            P=[a[i][0],b[i][0],b[i+1][0],a[i+1][0]]; dentro_=(a[i][1]+b[i][1]+a[i+1][1]+b[i+1][1])/4; to=(1-.12*dentro_)*(.93+.10*rum(t0/9,a[i][0].y/5,1)-.16*max(0,rum(t0/3.1,a[i][0].y/30,2)-.55)*(1.0 if (l0+l1)<1 else .8))
            for tr in ((0,1,2),(0,2,3)):
                q=[P[k] for k in tr]; nn=(q[1]-q[0]).cross(q[2]-q[0])
                if nn.length<1e-6: continue
                # verso giusto: il quadrilatero e' sempre percorso nello stesso senso
                s=(P[1]-P[0]).cross(V((0,1,0))); B.f(q,m,nn if giro(P,n)>0 else -nn,None,to)
        # il pianoro sopra la roccia
        cap=cappello((t0+t1)/2) if callable(cappello) else cappello; an=[k for k in ((0,1.2,3,6,9.5) if not B.lod else (0,6)) if k<cap]+[cap]; R0=[a[-1][0]];R1=[b[-1][0]]
        for k in an[1:]:
            for R,p,nq in ((R0,p0,n0),(R1,p1,n1)):
                x,z=p-nq*k; y=(cima(x,z)+.10+.10*rum(x/2,z/2)*(k<9)) if k<cap else nuova(x,z)-.35; y=min(y,max(cima(x,z),nuova(x,z))+.2) if k<cap else y; R.append(V((x,y if alta is cima else (GR.CAVA-Y0+.06+(.12*abs(rum(x,z)) if k<cap else -.3)),z)))
        for i in range(len(R0)-1): B.f([R0[i],R1[i],R1[i+1],R0[i+1]],'gariga',SU)
def giro(P,n): return 1 if (P[1]-P[0]).cross(P[3]-P[0] if (P[3]-P[0]).length>1e-6 else SU).dot(n)>0 or True and (P[1]-P[0]).cross(SU).dot(n)>0 else -1
def muretto(B,P,sotto,alto,larg=.42,m='secco',passo=2.2,urta=True,tappo=True):
    L=Linea(P); n=max(1,round(L.L/(passo if not B.lod else 6))); R=[]
    for i in range(n+1):
        t=L.L*i/n; p,o=L.a(t),L.fuori(t,.8); y=nuova(*(p-o*.9)); R.append((p,o,y+alto+(0 if B.lod else .05*rum(t/1.5,2)),y-sotto))
    for (p,o,a,b),(p1,o1,a1,b1) in zip(R,R[1:]):
        q=lambda p,o,w,y:V((p[0]+o[0]*w,y,p[1]+o[1]*w)); h=larg/2; nn=V((o[0],0,o[1]))
        B.quad(q(p,o,h+.12,b),q(p1,o1,h+.12,b1),q(p1,o1,h,a1),q(p,o,h,a),m,nn); B.quad(q(p,o,-h,b),q(p1,o1,-h,b1),q(p1,o1,-h,a1),q(p,o,-h,a),m,-nn)
        if tappo: B.quad(q(p,o,h,a),q(p1,o1,h,a1),q(p1,o1,-h,a1),q(p,o,-h,a),m,SU)
        if urta and not B.lod: PARETI.append([p[0],p[1],p1[0],p1[1],.24,min(b,b1),max(a,a1)+.1])
    for (p,o,a,b),d in ((R[0],-1),(R[-1],1)): q=lambda w,y:V((p[0]+o[0]*w,y,p[1]+o[1]*w)); B.quad(q(larg/2,b),q(-larg/2,b),q(-larg/2,a),q(larg/2,a),m,V((-o[1]*-d,0,o[0]*-d)))
def staccionata(B,P,croci=True,urta=True):
    L=Linea(P); n=max(1,round(L.L/2.3)); Q=[]
    for i in range(n+1): p=L.a(L.L*i/n); Q.append(V((p[0],nuova(*p),p[1])))
    for i,p in enumerate(Q): B.tubo(p-SU*.3,p+SU*1.12,.075,'palo',7)
    for p,q in zip(Q,Q[1:]):
        B.tubo(p+SU*1.05,q+SU*1.05,.06,'palo',6)
        if croci: B.tubo(p+SU*.16,q+SU*.94,.045,'palo',5); B.tubo(p+SU*.94,q+SU*.16,.045,'palo',5)
        else: B.tubo(p+SU*.55,q+SU*.55,.05,'palo',5)
        if urta and not B.lod: PARETI.append([p.x,p.z,q.x,q.z,.12,min(p.y,q.y)-.5,max(p.y,q.y)+1.15])
def masso(B,x,z,r):
    y=nuova(x,z); R=B.rnd; o=V((x,y+r*.22,z)); a0=R.uniform(0,6); sx,sy,sz=R.uniform(.8,1.35),R.uniform(.55,.95),R.uniform(.75,1.15); N=4 if B.lod else 7; anelli=[]
    for j,(f,h) in enumerate(((.55,-.8),(1,-.2),(.92,.42),(.45,.9))): anelli.append([o+V((math.cos(a0+2*pi*k/N)*f*r*sx*R.uniform(.82,1.12),h*r*sy*R.uniform(.85,1.1),math.sin(a0+2*pi*k/N)*f*r*sz*R.uniform(.82,1.12))) for k in range(N)])
    t=R.uniform(.82,1.08)
    for A,C in zip(anelli,anelli[1:]):
        for k in range(N):
            l=(k+1)%N
            for q in ([A[k],A[l],C[l]],[A[k],C[l],C[k]]): B.f(q,'rupe',sum(q,V((0,0,0)))/3-o,None,t)
    c=sum(anelli[-1],V((0,0,0)))/N+SU*r*.06
    for k in range(N): B.f([anelli[-1][k],anelli[-1][(k+1)%N],c],'rupe',SU,None,t)
class Facciata(Parete):
    def contorno(s,f,k=0,n=None):
        if f.get('arco')!='ogiva': return super().contorno(f,k,n)
        a,b=f['w']/2+k,f['h']-f.get('ritto',0)+k*1.25; r=(a*a+b*b)/(2*a); u,v=f['u'],f['v']+f.get('ritto',0); am=math.asin(min(1,b/r)); n=4 if s.B.lod else 8; D=[(u+a-r+r*math.cos(am*i/n),v+r*math.sin(am*i/n)) for i in range(n+1)]
        return [(u-a,f['v']),(u+a,f['v'])]+(D if f.get('ritto') else D[1:])+[(2*u-x,y) for x,y in reversed(D[:-1] if f.get('ritto') else D[1:-1])]
def anello(P,u,v,r,larg,w0,w1,m,n=14): P.curva([(u+r*math.cos(2*pi*i/n),v+r*math.sin(2*pi*i/n)) for i in range(n)],larg,w0,w1,m,True)
def chiesa(B):
    N,Su=(-235.2,-745.3),(-228.5,-725.5); giro_=[N,Su,(-220.6,-728.2),(-218.4,-730.8),(-220.4,-739),(-223.5,-742),(-225.2,-745),(-229,-747.4)]; H=8.7
    porta=lambda u:dict(u=u,v=.12,w=1.05,h=2.75,arco=.32,stile='porta',prof=.32,m1='legno')
    for i in range(len(giro_)):
        a,b=giro_[i],giro_[(i+1)%len(giro_)]; P=Facciata(B,a,b); f=[porta(3.55),porta(18.9)] if i==0 else [dict(u=P.L*.45,v=4.6,w=.8,h=2.0,arco='tondo',stile='buio',prof=.4),dict(u=P.L*.8,v=.1,w=.9,h=2.1,arco='tondo',stile='porta',prof=.3,m1='legno')] if i==1 else []
        P.muro(H,'conci',f,sotto=1.5); P.fascia(-.05,P.L+.05,H-.22,[(0,0),(.05,.02),(.07,.10),(.14,.14),(.14,.24),(-.3,.26)],'modanatura')
        if not B.lod: PARETI.append([a[0],a[1],b[0],b[1],.22,-1,H+1]); P.box(0,P.L,-.2,.32,0,.07,'conci',.02)
    B.piano(giro_,H-.05,'tetto'); P=Facciata(B,N,Su); F0,F1=6.95,16.05; W=F1-F0; ap=12.0; gr=8.75; spo=.36
    G=Facciata(B,tuple((P.p(F0,0,spo).x,P.p(F0,0,spo).z)),tuple((P.p(F1,0,spo).x,P.p(F1,0,spo).z))); m=W/2
    po=dict(u=m,v=.12,w=1.5,h=3.1,stile='porta',prof=.34,m1='legno'); lu=dict(u=m,v=3.42,w=1.95,h=1.75,arco='ogiva',stile='buio',prof=.3); qu=dict(u=m,v=7.35,w=.72,h=.72,stile='niente',prof=.3)
    G.muro([(0,-1.5),(W,-1.5),(W,gr),(m,ap),(0,gr)],'conci',[po,lu,qu],1.03); G.box(m-.4,m+.4,7.3,8.1,-.32,-.28,'conci')
    for u in (0,W): a,b=G.p(u,0),G.p(u,0,-spo); B.quad(a-SU,b-SU,b+SU*gr,a+SU*gr,'conci',G.d*(1 if u else -1))
    # tetto della navata, si perde nella roccia
    D=9.5; 
    for s in (-1,1):
        u=0 if s<0 else W; g0,g1=G.p(u-.25*-s,gr-.02,.42),G.p(u-.25*-s,gr-.02,-D); c0,c1=G.p(m,ap+.12,.42),G.p(m,ap+.12,-D); B.quad(g0,g1,c1,c0,'tetto',SU); B.quad(g0-SU*.16,c0-SU*.16,c1-SU*.16,g1-SU*.16,'tetto',-SU); q=G.p(u,0,0); q1=G.p(u,0,-D); B.quad(q+SU*(H-.1),q1+SU*(H-.1),q1+SU*gr,q+SU*gr,'conci',G.d*s)
    a,b,c=G.p(0,gr,-D),G.p(W,gr,-D),G.p(m,ap,-D); B.f([a,b,c],'conci',-G.n); B.quad(a,b,b-SU*.6,a-SU*.6,'conci',-G.n)
    # cornici del timpano e archetti
    for s in (-1,1):
        e=(m+s*(m+.22),gr-.02); k=(m,ap+.04)
        for la,dv,w1 in ((.30,-.10,.22),(.14,.10,.40),(.08,.20,.48)): G.curva([(e[0],e[1]+dv),(k[0],k[1]+dv)],la,-.05,w1,'modanatura')
        if B.lod: continue
        n=8; 
        for i in range(n):
            x0,x1=[m+s*(m-.95)*(1-j/n) for j in (i,i+1)]; y=lambda x:gr+(ap-gr)*(1-abs(x-m)/m)-.42; ym=min(y(x0),y(x1)); xm=(x0+x1)/2; g=abs(x1-x0)*.5; A=[(x0,y(x0)-.62),(x0+(xm-x0)*.12,y(x0)-.36),(x0+(xm-x0)*.5,y(xm)-.20),(xm,y(xm)-.04),(xm+(x1-xm)*.5,y(xm)-.20),(x1-(x1-xm)*.12,y(x0)-.36),(x1,y(x1)-.62)]
            G.curva(A,.09,0,.12,'modanatura'); G.box(min(x0,x0)-.06,x0+.06,y(x0)-.80,y(x0)-.58,0,.16,'modanatura',.03)
    # lesene con pinnacolo
    for u in (.42,W-.42):
        G.lesena(u,.84,0,gr+.05,.20,'conci',False); G.box(u-.50,u+.50,gr-.55,gr-.35,0,.30,'modanatura',.03); G.box(u-.56,u+.56,gr-.10,gr+.12,-.4,.40,'modanatura',.03); G.box(u-.46,u+.46,gr+.12,gr+.30,-.3,.30,'modanatura',.03); q=G.p(u,gr+.30,0); B.tornio((q.x,q.y,q.z),[(.26,0),(.20,.12),(.09,.20),(.08,.34),(.18,.42),(.21,.56),(.14,.70),(0,.76)],'modanatura',14)
        if not B.lod:
            for d in (-.16,.16): q=G.p(u+d,1.1,.22); B.tornio((q.x,q.y,q.z),[(.05,0),(.05,6.4)],'conci',7)
    # portale, lunetta con la grata e i riccioli di ferro bianco, quadrifoglio
    G.mostra(po,.26,.12,'modanatura',dav=False,sm=.03); G.mostra(lu,.30,.14,'modanatura',dav=False,sm=.04); G.box(m-1.35,m+1.35,3.26,3.44,0,.20,'modanatura',.03)
    for a,b in ((.95,m-1.3),(m+1.3,W-.95)): G.fascia(a,b,3.16,[(0,0),(.06,.03),(.08,.14),(.16,.18),(.16,.26),(0,.28)],'modanatura')
    if not B.lod:
        for i in range(-3,4): x=m+i*.24; t=[v for u_,v in G.contorno(lu) if abs(u_-x)<.16]; G.box(x-.014,x+.014,3.44,max(t) if t else 4.0,-.2,-.17,'ferro')
        for i in range(1,6): v=3.44+i*.26; G.box(m-.95+i*.09,m+.95-i*.09,v-.012,v+.012,-.2,-.17,'ferro')
        anello(G,m,4.12,.20,.05,.02,.07,'bianco',12); [anello(G,m+.42*math.cos(a),4.12+.42*math.sin(a),.24,.05,.02,.07,'bianco',12) for a in [pi/2+2*pi*k/6 for k in range(6)]]
        for s in (-1,1):
            for i,r in enumerate((.24,.21,.17,.12)): x=m+s*(1.75+i*.46); G.curva([(x+s*r*(1-.10*j)*math.cos(2.6-j*.62),3.46+r+r*(1-.10*j)*math.sin(2.6-j*.62)) for j in range(11)],.05,.03,.08,'bianco')
        for k in range(4): a=k*pi/2+pi/4; anello(G,m+.42*math.cos(a+pi/4),7.71+.42*math.sin(a+pi/4),.27,.11,0,.09,'modanatura',14)
    q=G.p(m,ap+.25,.1); B.tubo(q,q+SU*.95,.022,'ferro',5); B.tubo(q+SU*.62-G.d*.22,q+SU*.62+G.d*.22,.02,'ferro',5)
    # campanile a vela
    T=P.T; c=17.6; w=.95; B.scatola(c-w,c+w,H-.3,9.75,-1.5,-.25,'conci',.03,T=T); B.scatola(c-w-.08,c+w+.08,9.75,9.9,-1.58,-.17,'modanatura',.03,T=T)
    for s in (-1,1): B.scatola(min(c+s*w,c+s*.42),max(c+s*w,c+s*.42),9.9,11.7,-1.4,-.35,'conci',.02,T=T); B.scatola(min(c+s*(w+.05),c+s*.40),max(c+s*(w+.05),c+s*.40),11.0,11.14,-1.45,-.3,'modanatura',.02,T=T)
    nn=3 if B.lod else 8
    for i in range(nn):
        a0,a1=[pi*j/nn for j in (i,i+1)]; q=[(c+.42*math.cos(a),11.14+.42*math.sin(a)) for a in (a0,a1)]
        for z,d in ((-.35,1),(-1.4,-1)): B.f([T(*q[0],z),T(*q[1],z),T(q[1][0],11.75,z),T(q[0][0],11.75,z)],'conci',P.n*d)
        B.f([T(*q[0],-.35),T(*q[1],-.35),T(*q[1],-1.4),T(*q[0],-1.4)],'conci',P.p(c,11.14)-P.p((q[0][0]+q[1][0])/2,(q[0][1]+q[1][1])/2))
    B.scatola(c-w-.14,c+w+.14,11.75,11.95,-1.58,-.17,'modanatura',.03,T=T); A=[(c-w-.2,11.95),(c+w+.2,11.95),(c,12.75)]
    for z,d in ((-.15,1),(-1.6,-1)): B.f([T(*q,z) for q in A],'conci',P.n*d)
    for q,r in ((A[0],A[2]),(A[1],A[2])): B.quad(T(*q,-.1),T(*r,-.1),T(*r,-1.65),T(*q,-1.65),'modanatura',SU)
    q=T(c,10.55,-.87); B.tornio((q.x,q.y,q.z),[(.27,0),(.25,.05),(.17,.22),(.14,.42),(.06,.50),(0,.51)],'bronzo',12); B.tubo(T(c-.45,11.08,-.87),T(c+.45,11.08,-.87),.03,'ferro',5)
    # cartello del percorso, gradino, luci basse
    G.box(m-.95,m+.95,0,.12,0,.45,'conci',.02); q=G.p(m-2.1,0,.7); B.tubo(q,q+SU*1.0,.035,'ferro',6); Tq=lambda x,y,z:q+G.d*x+SU*y+G.n*z; B.scatola(-.32,.32,.95,2.15,-.04,.04,'ferro',.01,T=Tq); B.scatola(-.27,.27,1.05,2.08,.04,.046,'foglio',T=Tq)
    for u in (1.6,m+F0-2.9,m+F0+2.9,20.4): q=P.p(u,.12,1.5 if 5<u<18 else .9); B.tornio((q.x,q.y-.12,q.z),[(.10,0),(.10,.10),(.07,.12)],'ferro',8); B.tornio((q.x,q.y-.12,q.z),[(.07,.121),(0,.122)],'luce',8); B.luci.append([round(q.x,2),.9,round(q.z,2)])
def fronte(B,L,t,y0,w,h,porte=(),arco=0): # muretto di conci che chiude una grotta, con porta e finestrelle
    p,o=L.a(t),L.fuori(t); d=np.array([o[1],-o[0]])*-1; a,b=p-d*w/2+o*.12,p+d*w/2+o*.12; y=nuova(*(p+o*1.2))+y0; P=Facciata(B,tuple(a),tuple(b),y)
    if P.n.dot(V((o[0],0,o[1])))<0: P=Facciata(B,tuple(b),tuple(a),y)
    P.muro(h if not arco else [(0,-1),(w,-1)]+[(w/2+w/2*math.cos(pi*i/12),h-arco+arco*math.sin(pi*i/12)) for i in range(13)],'conci',[dict(q,stile=q.get('stile','buio'),prof=.35) for q in porte],sotto=1); a,b=P.p(0,h if not arco else h-arco),P.p(w,h if not arco else h-arco); g=P.n*-1.6
    if not arco: B.quad(a,b,b+g,a+g,'conci',SU)
def scala(B,C1,C2,pia):
    """la scala che dal piazzale porta all'anfiteatro (foto dall'alto 2016): prima rampa lungo il fianco della chiesa, pianerottolo sull'angolo, seconda rampa in diagonale dentro la roccia con un riposo a meta'"""
    a,b=np.array((-229.2,-724.1)),np.array((-219.3,-726.55)); c=np.array((-210.9,-715.6)); LA=1.95; P=.36; Y=lambda p:nuova(*p)
    y0=max(Y(a),Y(a+(1,0))); n1,n2=14,31; A=(pia+.03-y0)/(n1+n2); d1=(b-a)/np.hypot(*(b-a)); d2=(c-b)/np.hypot(*(c-b)); q=lambda o,d,t,w,y:V((o[0]+d[0]*t+d[1]*w,y,o[1]+d[1]*t-d[0]*w)) # w>0: a sinistra di chi sale (nord-est)
    L1=np.hypot(*(b-a))-.95; i1=L1-n1*P; T1=lambda k:i1+k*P; L2=np.hypot(*(c-b)); r=1.3; i2=.95; S2=lambda k:i2+k*P+(r if k>=16 else 0); fine=S2(n2)
    def rampa(o,d,ts,y,w0,w1):
        for k,t in enumerate(ts):
            ya,yb=y+k*A,y+(k+1)*A; to=B.rnd.uniform(.93,1.05)
            if B.lod: continue
            B.f([q(o,d,t,w0,ya),q(o,d,t,w1,ya),q(o,d,t,w1,yb-.03),q(o,d,t,w0,yb-.03)],'gradini',V((-d[0],0,-d[1])),None,to*.84); B.f([q(o,d,t-.02,w0,yb-.03),q(o,d,t-.02,w1,yb-.03),q(o,d,t-.02,w1,yb),q(o,d,t-.02,w0,yb)],'gradini',V((-d[0],0,-d[1])),None,to*1.04)
            e=(ts[k+1] if k+1<len(ts) else t+P); B.f([q(o,d,t-.02,w0,yb),q(o,d,t-.02,w1,yb),q(o,d,e,w1,yb),q(o,d,e,w0,yb)],'gradini',SU,None,to)
        if B.lod: B.f([q(o,d,ts[0],w0,y),q(o,d,ts[0],w1,y),q(o,d,ts[-1]+P,w1,y+len(ts)*A),q(o,d,ts[-1]+P,w0,y+len(ts)*A)],'gradini',SU)
    h=LA/2; rampa(a,d1,[T1(k) for k in range(n1)],y0,-h,h); ym=y0+n1*A; rampa(b,d2,[S2(k) for k in range(n2)],ym,-h,h)
    B.f([q(a,d1,L1,h,ym),q(a,d1,L1,-h,ym),V((-219.0,ym,-724.9)),q(b,d2,i2,-h,ym),q(b,d2,i2,h,ym),V((-217.7,ym,-727.9))],'lastre',SU) # pianerottolo
    B.f([q(b,d2,fine,-h,pia+.03),q(b,d2,fine+2.2,-h,pia+.03),q(b,d2,fine+2.2,h,pia+.03),q(b,d2,fine,h,pia+.03)],'lastre',SU)
    # pareti dello scavo e muretti di conci: seguono la rampa
    def lato(o,d,w,t0,t1,alto,verso,sotto=None):
        n=max(1,round((t1-t0)/1.2)) if not B.lod else 2
        for k in range(n):
            u,v=t0+(t1-t0)*k/n,t0+(t1-t0)*(k+1)/n; yy=[alto(t) for t in (u,v)]; g=.16*verso; n0=V((-d[1],0,d[0]))*verso
            zz=[sotto(t) if sotto else y0-.4 for t in (u,v)]
            B.f([q(o,d,u,w,zz[0]),q(o,d,v,w,zz[1]),q(o,d,v,w,yy[1]),q(o,d,u,w,yy[0])],'conci',n0); B.f([q(o,d,u,w+2*g,zz[0]),q(o,d,v,w+2*g,zz[1]),q(o,d,v,w+2*g,yy[1]),q(o,d,u,w+2*g,yy[0])],'conci',-n0)
            B.f([q(o,d,u,w-.03*verso,yy[0]+.06),q(o,d,v,w-.03*verso,yy[1]+.06),q(o,d,v,w+2*g+.03*verso,yy[1]+.06),q(o,d,u,w+2*g+.03*verso,yy[0]+.06)],'modanatura',SU)
            for ww,s in ((w-.03*verso,1),(w+2*g+.03*verso,-1)): B.f([q(o,d,u,ww,yy[0]-.02),q(o,d,v,ww,yy[1]-.02),q(o,d,v,ww,yy[1]+.06),q(o,d,u,ww,yy[0]+.06)],'modanatura',n0*s)
            if not B.lod: A_,B_=q(o,d,u,w+g,0),q(o,d,v,w+g,0); PARETI.append([A_.x,A_.z,B_.x,B_.z,.17,min(zz)-.5,max(yy)+.35])
        for t,s in ((t0,-1),(t1,1)): B.f([q(o,d,t,w,(sotto(t) if sotto else y0-.4)),q(o,d,t,w+2*g,(sotto(t) if sotto else y0-.4)),q(o,d,t,w+2*g,alto(t)+.06),q(o,d,t,w,alto(t)+.06)],'conci',V((d[0]*s,0,d[1]*s)))
    y1=lambda t:y0+A*min(n1,max(0,(t-i1)/P)); y2=lambda t:ym+A*(max(0,min(16,(t-i2)/P)) if t<S2(16) else min(n2,16+(t-S2(16))/P))
    lato(a,d1,-h,.2,L1+.55,lambda t:y1(t)+.78,-1)                            # verso il piazzale
    lato(b,d2,-h,1.35,fine+.2,lambda t:max(pia+.45,y2(t)+.80),-1); lato(b,d2,h,-.35,fine+.2,lambda t:max(pia+.45,y2(t)+.80),1)
    if not B.lod:
        for w in (-h+.10,h-.10): # corrimano
            pt=[q(b,d2,t,w,y2(t)+.92) for t in (i2+.1,S2(15)+P,S2(16),fine)]
            for p_,q_ in zip(pt,pt[1:]): B.tubo(p_,q_,.022,'ferro',6)
            for t in (i2+.1,i2+3,S2(15)+P,S2(16),S2(24),fine): B.tubo(q(b,d2,t,w,y2(t)-.05),q(b,d2,t,w,y2(t)+.92),.016,'ferro',5)
        # si cammina sui gradini: scatole no (la scala e' di sbieco), ci pensa risorse/mondo/suoli.json
    # sopra lo sperone: terra ed erba, col taglio della scala
    e=h+.30; bordo=[tuple(C1.a(t)-C1.fuori(t)*.95) for t in np.arange(0,C1.L-.6,1.1)]; fuori_=[(-204.6,-703.4),(-204.6,-714.0),(-209.3,-714.0)]
    sw=[(lambda p:(p.x,p.z))(q(b,d2,t,-e,0)) for t in (1.35,fine+.1)]; ne=[(lambda p:(p.x,p.z))(q(b,d2,t,e,0)) for t in (fine+.1,-.35)]
    B.piano(bordo+[sw[0],sw[1],(-209.3,-714.0)]+[(-204.6,-714.0),(-204.6,-703.4)],pia+.04,'gariga',passo=2.4)
    B.piano([tuple(C2.a(t)-C2.fuori(t)*.95) for t in np.arange(C2.L-.2,.2,-1.3)][::1]+[ne[1],ne[0],(-209.3,ne[0][1]),(-209.3,-749.0)],pia+.04,'gariga',passo=2.4)
def costruisci(B):
    PARETI.clear() if B.lod==0 else None
    A=smussa([(-229,-557)]+GR.A+[(-258,-822)]); L=Linea(A); Z=lambda x,z:L.vicino(x,z)
    qa,qb=Z(-214,-704.5),Z(-214,-749.5); a_=[Z(-240,-589),Z(-234,-621),Z(-224.6,-660),Z(-223.6,-667),Z(-222.4,-674),Z(-221.2,-688),Z(-226,-751),Z(-233.5,-754.8),Z(-238.5,-758.3),Z(-243,-763)]
    gr=[(a_[0]-3.9,2.2,3.3,3.2,3.6,.18),(a_[0],2.2,3.3,3.2,4.2,.22),(a_[0]+3.9,2.2,3.3,3.2,3.8,.30),(a_[1],0,5.2,2.8,4.5,.35),(a_[1]+9,0,1.1,2.2,3,.05),(a_[2]-6,0,2.4,2.2,3.5,.4),(a_[2],0,1.2,2.2,2.6,.02),(a_[3],0,1.3,2.2,2.6,.02),(a_[4],0,1.3,2.2,2.6,.02),(a_[5],0,7.4,2.8,5.2,.38),
        (a_[6],1.0,1.0,1.2,1.6,.05),(a_[7],0,2.6,3.4,2.2,.5),(a_[8],1.0,.9,1.2,1.4,.05),(a_[9],0,1.6,2.2,3,.4),(a_[7]-3.2,7.4,1.3,1.4,1.8,.05),(a_[7]-1.2,7.4,1.3,1.4,1.8,.05),(a_[3]+3,5.4,1.2,1.94,1.4,.1)]
    li=lambda t:GR.liscio((t-qa-2)/6)*GR.liscio((qb+9-t)/5)
    est=lambda t:(lambda p:15.6 if p[0]<-142 or p[1]>-688 else 5.2 if p[1]<-698.4 else 7.6)(L.a(t)) # a est subito dietro il ciglio ci sono strada e case
    roccia(B,L,gr,cima,li,1.0,est)
    # sperone fra la chiesa e la discesa: due pareti, in mezzo sale la scala dell'anfiteatro
    C1,C2=(Linea(P) for P in (smussa(GR.B[:5]),GR.B[5:])); pia=GR.CAVA-Y0; piatto=lambda x,z:pia-.05
    roccia(B,C1,[(11.5,0,6.0,2.8,4.6,.35),(4.2,0,1.2,2.2,2.4,.05)],piatto,lambda t:.55,.5,1.0,1.2); roccia(B,C2,[],piatto,lambda t:.55,.2,1.0,1.2)
    scala(B,C1,C2,pia)
    # il gradone ha davanti un muro basso di conci
    if not B.lod:
        for Li,e,r in ((L,3,.65),(C1,2.,.5),(C2,2.,.4)):
            n=int(Li.L/e)
            for i in range(n):
                p,q=Li.a(Li.L*i/n),Li.a(Li.L*(i+1)/n)
                if Li is L and GR._D.distance(GR.LineString((p,q)))<2.6 and p[0]>-136: continue # qui passa la discesa
                o=Li.fuori(Li.L*(i+.5)/n); p,q=p-o*.45,q-o*.45; y=nuova(*(p+o*2)); PARETI.append([p[0],p[1],q[0],q[1],r,y-3,(cima(*(p-o*2)) if Li is L else GR.CAVA-Y0)+1.1])
    # chiesa rupestre senza nome: pilastri di conci fra le tre campate, davanti un muro di roccia
    for k in (-1,1):
        t=a_[0]+k*1.95; p,o=L.a(t),L.fuori(t); y=nuova(*(p+o*1.6)); d=np.array([o[1],-o[0]]); T=lambda x,yy,z,p=p,o=o,d=d,y=y:V((p[0]+d[0]*x+o[0]*z,y+yy,p[1]+d[1]*x+o[1]*z)); B.scatola(-.34,.34,2.1,5.5,-.9,.42,'conci',.02,T=T)
    fronte(B,L,a_[7],0,2.7,3.5,[dict(u=1.0,v=0,w=.85,h=1.9),dict(u=2.05,v=1.0,w=.5,h=.55),dict(u=1.35,v=2.35,w=.6,h=.5)],1.3)
    for t in (a_[2],a_[3],a_[4]): fronte(B,L,t,0,2.6,2.75,[dict(u=1.3,v=0,w=1.0,h=2.05,stile='porta',m1='legno')])
    p=[C1.a(t)+C1.fuori(t)*1.6 for t in (6.5,9.5,13.5,17.5)]; muretto(B,[tuple(q) for q in p],.6,2.3,.4,'conci',tappo=True)
    W=GR.W; muretto(B,W[1:8]+[(-233.6,-694)],3.2,.78,.45)
    muretto(B,[(-234.3,-698.5)]+W[9:16],4.2,.16,.6,urta=False); staccionata(B,[(-233.9,-694.5),(-234.6,-698.5)]+W[9:13]+[(-250.6,-746)])
    p,q=L.a(a_[5]-4.4)+L.fuori(a_[5]-4.4)*1.3,L.a(a_[5]+4.4)+L.fuori(a_[5]+4.4)*1.3; muretto(B,[tuple(p),tuple(q)],.4,.5,.35,'conci',urta=False); staccionata(B,[tuple(p),tuple(q)])
    muretto(B,[(-236.6,-748.2),(-242.5,-749.6),(-250.2,-751)],.6,1.15,.45,'conci')      # l'orto a nord, un po' piu' su
    M=[L.a(t)-L.fuori(t)*13.2 for t in np.arange(8,L.vicino(-221,-690),4)]; 
    for a,b in zip(M,M[1:]):
        ya,yb=cima(*a),cima(*b); B.scatola(0,float(np.hypot(*(b-a)))+.05,-.8,1.05,-.2,.2,'secco',T=lambda x,y,z,a=a,b=b,ya=ya,yb=yb:V((a[0]+(b-a)[0]*x/np.hypot(*(b-a))-(b-a)[1]*z/np.hypot(*(b-a)),y+ya+(yb-ya)*x/np.hypot(*(b-a)),a[1]+(b-a)[1]*x/np.hypot(*(b-a))+(b-a)[0]*z/np.hypot(*(b-a)))))
        if not B.lod: PARETI.append([a[0],a[1],b[0],b[1],.25,min(ya,yb)-1,max(ya,yb)+1.1])
    M=[L.a(t)-L.fuori(t)*13.5 for t in np.arange(L.vicino(-221,-690),L.L,6)]
    if not B.lod: PARETI.extend([a[0],a[1],b[0],b[1],.25,min(cima(*a),cima(*b))-1,max(cima(*a),cima(*b))+1.4] for a,b in zip(M,M[1:]))
    # terrazze a secco e massi caduti sul pendio
    Wl=Linea(W)
    for t0,t1,d in ((150,172,9),(158,190,15),(176,204,22),(120,146,13),(165,186,30),(196,214,12),(90,112,16),(60,84,12)): muretto(B,[tuple(Wl.a(t)+Wl.fuori(t,6)*(d+1.2*rum(t/7,d))) for t in np.arange(t0,t1,5.5)],1.0,.55,.5,urta=False)
    R=random.Random(9); n=0
    while n<(300 if not B.lod else 150):
        t,d=R.uniform(12,Wl.L-6),5+abs(R.gauss(0,22)); r=min(3.3,.45+R.expovariate(1.15)); n+=1
        if d>62: continue
        p=Wl.a(t)+Wl.fuori(t,6)*d; masso(B,p[0],p[1],r)
        if r>.8 and not B.lod: y=nuova(*p); B.urto(p[0]-r*.7,p[0]+r*.7,p[1]-r*.7,p[1]+r*.7,y-1,y+r*.9)
    chiesa(B)
    # il modello e' in due pezzi (strada e chiesa), cosi' quello vicino si vede sempre bene: ognuno tiene le sue facce
    mio=lambda z:(z>TAGLIO)==(PARTE=='via')
    for m in list(B.F):
        B.F[m]=[q for q in B.F[m] if mio(sum(p.z for p in q[0])/len(q[0]))]
        if not B.F[m]: del B.F[m]
    B.urti=[u for u in B.urti if mio((u[2]+u[5])/2)]; PARETI[:]=[p for p in PARETI if mio((p[1]+p[3])/2)]; B.luci=[l for l in B.luci if mio(l[2])]
TAGLIO=-694.; PARTE='chiesa'
def main():
    global PARTE,ORI
    ex=dict(quota=Y0-100,fronte=-1.9,nota='mondo, y=0 al piazzale'); IMP=[[-236.8,-748],[-249.6,-750],[-248.6,-728],[-247.4,-713.5],[-240,-708.5],[-226.4,-709.6],[-225.4,-693.6],[-219.6,-693.6],[-217.6,-709.8],[-217.6,-740],[-224,-747],[-229,-748]]
    import luoghi_base as LB; dump=LB.json.dump
    def scrivi(luogo,meta,vero=LB.scrivi): meta['pareti']=[[round(float(v),2) for v in p] for p in PARETI]; vero(luogo,meta)
    LB.occlusione=LB.occlusione_fine # la roccia a facce non si macchia di triangoli scuri
    LB.scrivi=scrivi; produci('antico_santuario',costruisci,ORI,0,IMP,None,lung=6.,extra=ex)
    PARTE='via'; ORI=(-238.,-628.); produci('via_antico_santuario',costruisci,ORI,0,[],None,lung=6.,extra=dict(ex,nota='parete e muretti della strada, y=0 al piazzale'))
main()
