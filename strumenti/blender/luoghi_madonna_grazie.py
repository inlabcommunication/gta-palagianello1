# Chiesa Madonna delle Grazie: dalle foto vere 90 e 91 (tarate) e dalla pianta (case 1690 e 1691). Coordinate mondo, quote vere: strada 54,5, terrazza 56,67, muro bianco 64,9, campanile 83.
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from luoghi_chiese_base import *
POS,ROT,Q=(4,-520),-.045,54.5; Y=56.67; YP=57.55; K=lambda x,z:(x,z+.045*x); p3=lambda q,y:V((q[0],y,q[1])); mix=lambda a,b,t:(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
A=(-10.5,-524.5); AU,AN=(.871,.491),(-.491,.871); FA=lambda u,s:(A[0]+AU[0]*u+AN[0]*s,A[1]+AU[1]*u+AN[1]*s)      # filo dell'ingresso
C,D,E_,G_=(-.75,-515.9),(5.55,-513.4),(7.75,-518.0),(1.3,-521.2)
def uv(x0,y0,x1,y1): return [(x0/1024,1-y1/1024),(x1/1024,1-y1/1024),(x1/1024,1-y0/1024),(x0/1024,1-y0/1024)]
RAGGI,ARCHI1,ARCHI2,PICC=uv(8,8,504,760),uv(520,8,760,760),uv(776,8,1016,760),uv(8,776,340,1016)
def costruisci(B):
    def trave(a,b,r,m='ch_traliccio'): # tubo quadro
        a,b=V(a),V(b); d=(b-a).normalized(); u=d.cross(SU); u=(u if u.length>.05 else d.cross(V((1,0,0)))).normalized()*r; w=d.cross(u).normalized()*r; c=[u+w,w-u,-u-w,u-w]
        for i in range(4): j=(i+1)%4; B.f([a+c[i],a+c[j],b+c[j],b+c[i]],m,c[i]+c[j])
        B.f([b+k for k in c],m,d)
    # ---- terrazza, muri di sostegno di cemento, scalinata larga
    N=10; al=.21; pe=.38; xd=-3.9; xs=lambda z:-12.9-(z+508.85)*.98; z0=lambda k:-508.85+pe*k   # k=0 bordo alto
    dS=[K(-19.6,-502.75+.0),K(-39.3,-502.6)]; dD=K(1.66,-503.02); fine=K(29.2,-502.9)
    scala_top=[K(xs(-508.85),-508.85),K(xd,-508.85)]; zb=z0(N-1); piede_s,piede_d=K(xs(zb),zb),K(xd,zb)
    ter=[dS[1],dS[0],piede_s,scala_top[0],scala_top[1],piede_d,dD,K(1.66,-505.1),K(29.2,-505.1),(29.2,-526.8),(24.2,-529.9),(20,-531.2),(17,-533),(10,-537.5),(-39.3,-538)]
    B.piano(ter,Y,'ch_lastre',passo=6)
    # dove si cammina: dietro la scala tutto intero, davanti a sinistra e a destra; in mezzo c'e' la scala (una striscia sola da muro a muro la copriva, e ai piedi dei gradini restava un muro invisibile)
    dietro=-508.85; B.calpesta([K(-39.3,dietro),K(29.2,dietro),(29.2,-526.8),(24.2,-529.9),(20,-531.2),(17,-533),(10,-537.5),(-39.3,-538)],Y); B.calpesta([dS[1],dS[0],piede_s,scala_top[0],K(-39.3,dietro)],Y,.4); B.calpesta([scala_top[1],piede_d,dD,K(1.66,-505.1),K(29.2,-505.1),K(29.2,dietro)],Y,.4)
    stri=[dD,fine,K(29.2,-505.1),K(1.66,-505.1)]; B.piano(stri,56.12,'ch_terra',passo=9); B.parete([K(1.66,-505.1),K(29.2,-505.1)],56.1,Y,'ch_cemento',verso=(15,-520))
    def sostegno(a,b,y0,y1a,y1b,dentro_v,sp=.28,m='ch_cemento'):
        n=V((-(b[1]-a[1]),0,b[0]-a[0])).normalized(); c=V((dentro_v[0]-a[0],0,dentro_v[1]-a[1])); n=-n if n.dot(c)<0 else n; o=(n.x*sp,n.z*sp); k=1 if B.lod else max(1,round(math.dist(a,b)/4)); ai,bi=(a[0]+o[0],a[1]+o[1]),(b[0]+o[0],b[1]+o[1])
        for i in range(k):
            t,s=i/k,(i+1)/k; p,q,r,w=mix(a,b,t),mix(a,b,s),mix(ai,bi,s),mix(ai,bi,t); yy=lambda t:y1a+(y1b-y1a)*t
            B.f([p3(p,y0),p3(q,y0),p3(q,yy(s)),p3(p,yy(t))],m,-n); B.f([p3(p,yy(t)),p3(q,yy(s)),p3(r,yy(s)),p3(w,yy(t))],m,SU,tono=1.06); B.f([p3(w,yy(t)-.6),p3(r,yy(s)-.6),p3(r,yy(s)),p3(w,yy(t))],m,n)
        for q,qi,yq,d in ((a,ai,y1a,-1),(b,bi,y1b,1)): B.f([p3(q,y0),p3(qi,y0),p3(qi,yq),p3(q,yq)],m,((b[0]-a[0])*d,0,(b[1]-a[1])*d))
    dn=(0,-520); sostegno(piede_d,dD,54,Y,Y,dn); sostegno(dD,fine,53.6,56.17,56.17,dn); sostegno(fine,(29.2,-526.8),53.6,56.17,Y+.1,dn); sostegno(piede_s,dS[0],53.8,Y,Y,dn); sostegno(dS[0],dS[1],53,Y,Y,dn); sostegno(dS[1],(-39.3,-538),53,Y,Y,dn)
    sostegno(K(1.66,-503.02),K(1.66,-505.1),55.8,Y,Y,dn)
    for k in range(N): # k-esimo gradino sotto la terrazza
        za,zb_=z0(k),z0(k+1); y=Y-al*(k+1); L_,R_=xs(za),xd; B.f([p3(K(L_-.0,za),y),p3(K(R_,za),y),p3(K(R_,za),y+al),p3(K(L_,za),y+al)],'ch_lastre',(0,0,1),tono=.62)
        if k<N-1:
            q=[K(xs(za),za),K(R_,za),K(R_,zb_),K(xs(zb_),zb_)]; n=1 if B.lod else 3
            for i in range(n): B.f([p3(mix(q[0],q[1],i/n),y),p3(mix(q[0],q[1],(i+1)/n),y),p3(mix(q[3],q[2],(i+1)/n),y),p3(mix(q[3],q[2],i/n),y)],'ch_lastre',SU)
    B.rampa(K(xs(z0(N-1)+.3),z0(N-1)+.3),K(xd,z0(N-1)+.3),K(xs(z0(0)),z0(0)),K(xd,z0(0)),Y-al*N,Y)
    for X in (0,1):
        for k in range(N-1): z,y=z0(k),Y-al*(k+1); q=[K(xd if X else xs(z0(k)),z0(k)),K(xd if X else xs(z0(k+1)),z0(k+1))]; B.f([p3(q[0],y),p3(q[1],y),p3(q[1],Y),p3(q[0],Y)],'ch_cemento',(-1 if X else 1,0,0))
    if not B.lod:
        for q0,q1 in ((K(xd-.09,-508.3),K(xd-.09,-505.2)),(K(xs(-508.3)+.12,-508.3),K(xs(-505.2)+.12,-505.2))): a,b=p3(q0,Y+.55),p3(q1,Y-1.05); [B.tubo(p_,q_,r_,'ch_traliccio',7) for p_,q_,r_ in ((a,b,.028),(b,b-SU*.28,.028),(a+(b-a)*.12,a+(b-a)*.12-SU*.55,.02),(a+(b-a)*.6,a+(b-a)*.6-SU*.62,.02))]
    # aiuole: terra e cordolo; le piante le mette la regia del paese
    for q in ([K(-3.55,-509.6),K(-3.55,-505.9),K(1.35,-503.4),K(1.35,-509.6)],[K(-13.3,-509.6),K(-18.6,-509.6),K(-18.6,-504.0),K(-16.9,-505.3)],[K(-39,-503.0),K(-20.2,-503.1),K(-20.2,-504.4),K(-39,-504.4)]):
        B.blocco(q,Y,Y+.14,'ch_cemento'); i=rientra(q,.12); B.piano(i,Y+.12,'ch_terra',passo=9)
        for k in range(len(q)): j=(k+1)%len(q); B.f([p3(q[k],Y+.14),p3(q[j],Y+.14),p3(i[j],Y+.14),p3(i[k],Y+.14)],'ch_cemento',SU)
    # ---- basamento della chiesa con gradini paralleli alla facciata
    for k in range(4):
        s=2.3-k*.55; y=Y+.22*(k+1); q=[FA(-.9+.1*k-s*.6,s),FA(12.4,s),FA(12.4,-2.5),FA(-.9+.1*k-s*.6,-2.5)]; B.blocco(q,y-.22,y,'ch_lastre'); q2=[q[0],q[1],FA(12.4,s-.6 if k<3 else -2.5),FA(-.9+.1*k-s*.6,s-.6 if k<3 else -2.5)]; B.piano(q2,y,'ch_lastre',passo=5); B.calpesta(q,y)
    # corpo che sale a punta, con lo spigolo svuotato e i pannelli scolpiti
    W_='ch_bianco'; hC,hD,hE,hG=64.35,64.9,64.55,64.1; T=lambda a,b,t:a+(b-a)*t; L=math.dist(C,D); u0=4.65; PF=Parete(B,C,D,0); PE=Parete(B,D,E_,0); LE=PE.L; nF=PF.n if PF.n.z>0 else -PF.n; nE=PE.n if PE.n.x>0 else -PE.n
    qf=lambda u,y,s=0:PF.p(u,y)+nF*s; qe=lambda u,y,s=0:PE.p(u,y)+nE*s; yF=lambda u:T(hC,hD,u/L); yE=lambda u:T(hD,hE,u/LE); w1=.95
    nn=1 if B.lod else 3
    for i in range(nn):
        a,b=u0*i/nn,u0*(i+1)/nn
        for y0,y1 in ((Y-.2,60.4),(60.4,None)): B.f([qf(a,y0),qf(b,y0),qf(b,y1 or yF(b)),qf(a,y1 or yF(a))],W_,nF)
    B.f([qf(u0,64.3),qf(L,64.3),qf(L,yF(L)),qf(u0,yF(u0))],W_,nF); B.f([qe(0,64.3),qe(w1,64.3),qe(w1,yE(w1)),qe(0,hD)],W_,nE); B.f([qe(w1,Y-.2),qe(LE,Y-.2),qe(LE,hE),qe(w1,yE(w1))],W_,nE)
    B.parete([E_,G_],Y-.2,hE-.2,W_,verso=(2,-517)); B.parete([G_,C],Y-.2,hG,W_,verso=(5,-517)); B.f([p3(C,hC-.12),p3(D,hD-.12),p3(E_,hE-.12),p3(G_,hG-.12)],'ch_guainarossa',SU)
    for a,b,ya,yb in ((C,D,hC,hD),(D,E_,hD,hE),(E_,G_,hE,hG),(G_,C,hG,hC)): # scossalina scura sottile
        n=V((-(b[1]-a[1]),0,b[0]-a[0])).normalized(); n=n if n.dot(V((a[0]-3.4,0,a[1]+517.2)))>0 else -n; o=n*.05; B.f([p3(a,ya)+o,p3(b,yb)+o,p3(b,yb)+o+SU*.07,p3(a,ya)+o+SU*.07],'ch_infissi',n); B.f([p3(a,ya)+o+SU*.07,p3(b,yb)+o+SU*.07,p3(b,yb)-n*.2+SU*.07,p3(a,ya)-n*.2+SU*.07],'ch_bianco',SU)
    # pannello alto (raggi), risvolto sul fianco, cornice
    B.f([qf(u0,61.13,-.05),qf(L,61.13,-.05),qf(L,64.3,-.05),qf(u0,64.3,-.05)],'ch_scolpito',nF,RAGGI); B.f([qe(0,61.13,-.05),qe(w1,61.13,-.05),qe(w1,64.3,-.05),qe(0,64.3,-.05)],'ch_scolpito',nE,ARCHI1)
    if not B.lod:
        for a,b in (((u0,61.13),(L,61.13)),((u0,64.3),(L,64.3)),((u0,61.13),(u0,64.3)),((L,61.13),(L,64.3)),(((u0+L)/2,61.13),((u0+L)/2,64.3))): trave(qf(*a),qf(*b),.045,'ch_bronzo')
        for a,b in (((0,61.13),(w1,61.13)),((w1,61.13),(w1,64.3))): trave(qe(*a),qe(*b),.045,'ch_bronzo')
    # sotto: zoccolo bianco, incavo con due pannelli ad archi, montante e ringhiera
    B.f([qf(u0,Y-.2),qf(L,Y-.2),qf(L,57.6),qf(u0,57.6)],W_,nF); B.f([qe(0,Y-.2),qe(w1,Y-.2),qe(w1,57.6),qe(0,57.6)],W_,nE)
    B.f([qf(u0,57.6),qf(L,57.6),qe(w1,57.6),qf(u0,57.6,-1.3)],W_,SU); B.f([qf(u0,61.13),qf(L,61.13),qe(w1,61.13),qf(u0,61.13,-1.3)],'ch_bronzo',-SU)
    B.f([qf(u0,57.6),qf(u0,57.6,-.15),qf(u0,61.13,-.15),qf(u0,61.13)],W_,PF.d); um=u0+1.05; B.f([qf(u0,57.6,-.15),qf(um,57.6,-.15),qf(um,61.13,-.15),qf(u0,61.13,-.15)],'ch_scolpito',nF,ARCHI1)
    B.f([qf(um,57.6,-.15),qf(um,57.6,-1.0),qf(um,61.13,-1.0),qf(um,61.13,-.15)],'ch_bronzo',PF.d); e2=qe(w1,0); e2=V((e2.x,0,e2.z)); a2=qf(um,0,-1.0); B.f([a2+SU*57.6,e2+SU*57.6,e2+SU*61.13,a2+SU*61.13],'ch_scolpito',nF,ARCHI2)
    if not B.lod:
        trave(qf(L-.06,57.6,-.06),qf(L-.06,61.13,-.06),.05,'ch_scolpito' if 0 else 'ch_bronzo'); r0,r1,r2=qf(u0+.05,0,-.05),qf(L-.05,0,-.05),qe(w1,0,-.05); B.ringhiera([(r0.x,r0.z),(r1.x,r1.z),(r2.x,r2.z)],57.6,.95,passo=.16)
    # muro basso a sinistra con il pannello d'angolo
    A2=(-10.8,-534.1); ali=[A,FA(5.0,0),FA(5.0,-7),(-6.6,-532.5),A2]; B.blocco(ali,Y-.2,63.93,W_); i=B.coperchio(ali,63.93,W_); B.piano(i,63.6,'ch_guainarossa',passo=9)
    B.f([p3(FA(.08,.05),60.7),p3(FA(1.7,.05),60.7),p3(FA(1.7,.05),63.5),p3(FA(.08,.05),63.5)],'ch_scolpito',(AN[0],0,AN[1]),PICC)
    if not B.lod:
        for a,b in (((.08,60.7),(1.7,60.7)),((.08,63.5),(1.7,63.5)),((.08,60.7),(.08,63.5)),((1.7,60.7),(1.7,63.5))): trave(p3(FA(a[0],.05),a[1]),p3(FA(b[0],.05),b[1]),.04,'ch_bronzo')
    # ingresso arretrato: parete, portone rosso a pannelli, solaio
    s=-1.3; a,b=FA(5.0,s),FA(11.6,s); PI=Parete(B,a,b,0); sg=1 if PI.n.x*AN[0]+PI.n.z*AN[1]>0 else -1; PI=PI if sg>0 else Parete(B,b,a,0); pu=(lambda u:u-5.0) if sg>0 else (lambda u:11.6-u); du=sorted((pu(6.35),pu(9.55))); um=sum(du)/2
    PI.muro([(0,YP-.2),(PI.L,YP-.2),(PI.L,63.4),(0,63.4)],W_,[dict(u=um,v=YP,w=3.2,h=3.75,prof=.22,stile='niente',m1='ch_porta')])
    z=-.2; B.f([PI.p(um-1.6,YP,z),PI.p(um+1.6,YP,z),PI.p(um+1.6,YP+3.75,z),PI.p(um-1.6,YP+3.75,z)],'ch_porta',PI.n,None,.8)
    if not B.lod:
        for k in range(4):
            for j in range(5): PI.box(um-1.52+k*.8,um-.88+k*.8+.04,YP+.12+j*.73,YP+.76+j*.73,z,z+.05,'ch_porta',.02,1.2)
        PI.box(um-.03,um+.03,YP,YP+3.7,z,z+.07,'ch_infissi'); 
        for k in (-1,1): PI.box(um+k*.16-.02,um+k*.16+.02,YP+1.0,YP+1.6,z+.05,z+.11,'ferro')
        for u in (5,): B.parete([FA(5.0,0),FA(5.0,s)],YP-.1,63.9,W_,verso=FA(4,s))
    d=PI.p(um,YP,.1); B.porte=[dict(nome='madonna_grazie',p=[d.x,YP,d.z],verso=round(math.atan2(AN[0],AN[1]),3),larghezza=3.0)]
    q=[FA(5.0,-.2),FA(11.7,-.2),FA(11.7,-6),FA(5.0,-6)]; B.piano(q,63.4,W_,su=False,passo=9); B.piano(q,63.65,'ch_guainarossa',passo=9); B.parete([q[0],q[1]],63.4,63.65,W_,verso=FA(8,-3)); g=p3(FA(8,-.9),63.2); B.luci.append([g.x,g.y,g.z])
    # telaio a triangolo: due capriate unite dal colmo
    ap=[]
    for s in (.12,-3.9):
        P=lambda u,y,s=s:p3(FA(u,s),y); trave(P(5.02,YP-.9 if s>0 else 63.6),P(5.02,65.0),.15); trave(P(5.02,64.9),P(12.0,64.9),.13); trave(P(4.95,64.95),P(8.68,69.0),.14); trave(P(8.68,69.0),P(12.25,65.0),.14); ap.append((P(8.68,69.0),P(5.02,64.9),P(12.0,64.9)))
    for i in range(3): trave(ap[0][i],ap[1][i],.12)
    # ---- navata a ventaglio con le volte di luce, ala est, casa parrocchiale
    nav=[FA(5.0,-6.5),(-6.6,-532.5),A2,(-8.1,-538.3),(-4.3,-546.9),(-4.1,-550.8),(10.6,-550),(14.8,-548.7),(15.8,-547.2),(15,-543.3),(13.8,-535.8),(10.9,-521.3),(3.9,-524.2),(3.4,-521.6),(1.0,-521.4)]
    B.blocco(nav,Y-.4,62.4,W_); i=B.coperchio(nav,62.4,W_); B.piano(i,62.05,'ch_guainarossa',passo=9)
    l0,l1,r0,r1=(-4.6,-527.6),(4.8,-548.5),(4.6,-523.8),(10.2,-547.5); nb=5
    for q0,q1 in ((l0,l1),(r0,r1)): a,b=p3(q0,62.0),p3(q1,62.0); d=(b-a).normalized(); w=V((-d.z,0,d.x))*.22; [B.f([a+w*k,b+w*k,b+w*k+SU*1.0,a+w*k+SU*1.0],W_,w*k) for k in (-1,1)]; B.f([a-w+SU,b-w+SU,b+w+SU,a+w+SU],W_,SU)
    for k in range(nb):
        t0,t1=.08+.17*k,.08+.17*k+.12; a,b,c,d=mix(l0,l1,t0),mix(r0,r1,t0),mix(r0,r1,t1),mix(l0,l1,t1); m=4 if B.lod else 8; S=[]
        for j in range(m+1): th=pi*j/m; t=(1-math.cos(th))/2; h=62.1+1.55*math.sin(th); S.append([p3(mix(a,d,t),h),p3(mix(b,c,t),h)])
        ce=(p3(a,60)+p3(c,60))/2; B.loft(S,'ch_crema',lambda q,ce=ce:q-ce)
    es=[(15,-543.3),(21.8,-539.7),(18.4,-532.8),(13.8,-535.8)]; B.blocco(es,Y-.4,61.0,W_); B.piano(rientra(es,.2),60.9,'ch_guainarossa',passo=9); B.coperchio(es,61.0,W_,.1,.2)
    can=[(-4.3,-546.9),(-7.2,-547.1),(-6.9,-568.4),(-9.6,-568.6),(-9.8,-570.6),(-38.6,-572.1),(-40.7,-563.4),(-36,-563.4),(-35.9,-558.8),(-21.6,-558),(-22,-546.8),(-23.8,-546.8),(-23.9,-545.4),(-21.5,-543.2),(-13.6,-541.3),(-8.1,-538.3)]; g=giro_(can)
    B.piano(can,62.3,'ch_guainarossa',passo=9); B.coperchio(can,62.6,W_,.3,.25)
    for a,b in zip(g,g[1:]+g[:1]):
        P=Parete(B,a,b,0); n=int(P.L/3.4) if P.L>5 else 0; P.muro([(0,56),(P.L,56),(P.L,62.6),(0,62.6)],W_,[dict(u=P.L*(k+.5)/n,v=59.9,w=1.0,h=1.4,prof=.18,telaio='ch_infissi',vetro='ch_vetro',m1='ch_vetro') for k in range(n)])
    # ---- campanile: base svasata, due lame, pianerottoli con le campane
    x0,x1,z0_,z1=22.2,28.8,-525.2,-519.0; R=lambda k,a=x0,b=x1,c=z0_,d=z1:[(a+k,d-k),(b-k,d-k),(b-k,c+k),(a+k,c+k)]; cc=(25.5,-522.1)
    B.blocco(R(.95),Y-.4,59.3,W_); lo,hi=R(1.0),R(-.15)
    for i in range(4): # mensole a piramide rovescia: tre per lato
        j=(i+1)%4; n=2 if B.lod else 3
        for k in range(n): a,b=mix(hi[i],hi[j],k/n),mix(hi[i],hi[j],(k+1)/n); m=mix(lo[i],lo[j],(k+.5)/n); nn_=V((m[0]-cc[0],-1,m[1]-cc[1])); B.f([p3(m,59.1),p3(a,60.8),p3(b,60.8)],W_,nn_); 
        for k in range(n+1): a=mix(hi[i],hi[j],k/n); m0,m1=mix(lo[i],lo[j],max(0,(k-.5)/n)),mix(lo[i],lo[j],min(1,(k+.5)/n)); B.f([p3(m0,59.1),p3(m1,59.1),p3(a,60.8)],W_,V((a[0]-cc[0],-1,a[1]-cc[1])),None,.8)
    B.blocco(hi,60.8,61.85,W_,W_); a0,a1=23.4,27.7
    def lama(za,zb,top,fess): # lama di cemento bianco con feritoie in cima
        q=[(a0,zb),(a1,zb),(a1,za),(a0,za)]; B.blocco(q,61.8,top-4.2,W_)
        if B.lod: B.blocco(q,top-4.2,top,W_,W_); return
        n=5; f=.2; w=(a1-a0-f*(n-1))/n
        for k in range(n): u=a0+k*(w+f); B.blocco([(u,zb),(u+w,zb),(u+w,za),(u,za)],top-4.2,top,W_,W_)
        B.f([V((a0,top-4.2,za)),V((a1,top-4.2,za)),V((a1,top-4.2,zb)),V((a0,top-4.2,zb))],W_,SU); B.f([V((a0+.1,top-4.2,(za+zb)/2)),V((a1-.1,top-4.2,(za+zb)/2)),V((a1-.1,top-.1,(za+zb)/2)),V((a0+.1,top-.1,(za+zb)/2))],'ch_infissi',(0,0,1)); 
    lama(-520.05,-519.2,83.2,1); lama(-523.75,-522.9,81.6,1)
    B.f([V((a1-.2,61.8,-522.9)),V((a1-.2,61.8,-520.05)),V((a1-.2,79.0,-520.05)),V((a1-.2,79.0,-522.9))],W_,(-1,0,0)); B.f([V((a1-.2,61.8,-522.9)),V((a1-.2,61.8,-520.05)),V((a1-.2,79.0,-520.05)),V((a1-.2,79.0,-522.9))],W_,(1,0,0))
    for y in (65.2,68.6,72.0,76.6,79.4): B.scatola(a0+.1,a1,y,y+.28,-522.9,-520.05,W_)
    for (x,y,z,r) in ((24.6,75.9,-521.4,.62),(26.2,75.7,-521.6,.5),(25.2,79.2,-521.5,.42)): B.tornio((x,y-r*1.75,z),[(r,0),(r*.93,r*.14),(r*.7,r*.6),(r*.6,r*1.2),(r*.4,r*1.6),(0,r*1.75)],'ferro' if 0 else 'ch_scolpito' if 0 else 'ch_infissi',16)
    if not B.lod:
        for y in (72.3,): # riquadro a griglia davanti alle campane
            for k in range(4): trave((a0+.05,y+.1+k*1.3,-522.85),(a0+.05,y+.1+k*1.3,-520.1),.05)
            for k in range(4): trave((a0+.05,y+.1,-522.8+k*.9),(a0+.05,y+4.0,-522.8+k*.9),.05)
        for z in (-521.7,-521.3): B.tubo((a1-.6,61.85,z),(a1-.6,79.2,z),.025,'ferro',4)
        for k in range(43): B.tubo((a1-.6,62.2+k*.4,-521.7),(a1-.6,62.2+k*.4,-521.3),.014,'ferro',3)
        for y in (68.88,72.28,79.68): B.ringhiera([(a0+.15,-522.85),(a0+.15,-520.1)],y,.95,passo=.3)
    # ---- paletti bianchi e rossi con catena davanti alla scala
    PA=[(-3.3,-502.4),(-9.4,-502.5),(-13.2,-502.6),(-16.9,-502.4),(-21.3,-501.9)]
    if not B.lod:
        for x,z in PA:
            y=54.42+(-502-z)*.07-(abs(x+3)*.006); 
            for k in range(5): B.tornio((x,y+k*.2-.05,z),[(.045,0),(.045,.2)]+([(0,.22)] if k==4 else []),'ch_rossob' if k%2==0 else 'bianco',8)
            B.solido([(x-.06,z-.06),(x+.06,z-.06),(x+.06,z+.06),(x-.06,z+.06)],y,y+1)
        for a,b in zip(PA,PA[1:]):
            y=55.2; P=[V((a[0]+(b[0]-a[0])*k/7,y-.02*0-1.6*(k/7)*(1-k/7)*.32*2.2,a[1]+(b[1]-a[1])*k/7)) for k in range(8)]; [B.tubo(p,q,.012,'ferro',3) for p,q in zip(P,P[1:])]
    # ---- urti
    B.solido([C,D,E_,G_],Y-.5,65); B.solido([A,FA(5,0),FA(5,-7),(-6.6,-532.5),A2],Y-.5,64); B.solido([FA(5,-1.35),FA(11.7,-1.35),FA(11.7,-6.5),FA(5,-6.5)],Y-.5,64); B.solido(nav,Y-.5,63,.9); B.solido(es,56,61,.9); B.solido(can,56,62.6,1.2); B.solido(R(.9),Y-.5,60.8); B.solido(R(-.1),59.4,62); B.solido([(a0,-523.7),(a1,-523.7),(a1,-519.2),(a0,-519.2)],62,82)
    sp=lambda a,b,ya,yb,k=.3:B.solido([a,b,(b[0]+(0 if abs(b[0]-a[0])>abs(b[1]-a[1]) else k),b[1]-(k if abs(b[0]-a[0])>abs(b[1]-a[1]) else 0)),(a[0]+(0 if abs(b[0]-a[0])>abs(b[1]-a[1]) else k),a[1]-(k if abs(b[0]-a[0])>abs(b[1]-a[1]) else 0))],ya,yb,.4)
    sp(piede_d,dD,53.5,Y-.1); sp(dD,fine,53.5,56.1); sp((28.9,-502),(28.9,-526),53.5,56.1); sp(piede_s,dS[0],53.5,Y-.1); sp(dS[0],dS[1],53,Y-.1); sp((-39.3,-504.4),(-39.3,-537),53,Y-.1)
MAT['ch_rossob']=(None,1,(.45,.03,.02),.5,0)
IMP=[(-41,-573),(-6.2,-570.8),(-5,-552),(11,-551.4),(16.6,-549),(16.6,-543.6),(22.5,-539.9),(19.6,-531.9),(24.2,-530.3),(29.5,-527.3),(30,-500.3),(1.8,-501.6),(-20,-502.2),(-40.4,-503.0),(-40.4,-538),(-24.3,-543.4),(-24.3,-547.3),(-22.3,-557.5),(-36.4,-558.3),(-41.2,-562.9)]   # chiesa, campanile, casa parrocchiale e terrazza
if __name__=='__main__': produci_mondo('madonna_grazie',costruisci,POS,ROT,Q,54.6,[list(p) for p in IMP],dict(nome='Chiesa Madonna delle Grazie',aiuole=[[[-3.5,-509.7],[1.3,-503.6]],[[-18.6,-510.4],[-13.4,-505.0]],[[2,-503.8],[29,-502.2]],[[-39,-505.9],[-20.3,-504.4]]],nota='alzato rilevato dalle foto vere 90 e 91, retro ricostruito'))
