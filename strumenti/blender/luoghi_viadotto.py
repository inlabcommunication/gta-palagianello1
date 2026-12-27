# Ponte di Santo Stefano: vecchio viadotto ferroviario in pietra, 7 arcate, oggi passeggiata. Coordinate mondo; y=0 = piano del camminamento.
# Dopo averlo ricostruito: node strumenti/ritocca_viadotto.mjs (lo adagia sulle due strade)
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from luoghi_base import *
ORI=(-360,-198.4); LG=2.75   # mezza larghezza
ASSE=[(-462,-200.2),(-440,-199.6),(-420.5,-198.9),(-403,-198.4),(-385.5,-198.1),(-368,-198.2),(-350.5,-198.7),(-333,-199.6),(-315.5,-200.9),(-298,-202.6),(-284,-203.9)]
def asse(x):
    for a,b in zip(ASSE,ASSE[1:]):
        if a[0]<=x<=b[0]: t=(x-a[0])/(b[0]-a[0]); return a[1]+(b[1]-a[1])*t
    return ASSE[-1][1]
PILE=[-420.5,-403,-385.5,-368,-350.5,-333,-315.5,-298]
MAT.update({'viad':('viadoro',3,(1,1,1),.94,0),'mattoni':('mattoni',1.2,(1,1,1),.95,0),'legnogrigio':(None,1,(.215,.195,.17),.9,0),'ferrozinco':(None,1,(.25,.26,.26),.5,.5)})
def costruisci(B):
    B.passo=3.4; m='viad'; SP=3.4; FO=-45; imp=-12.2  # imposta degli archi
    X0,X1=ASSE[0][0],ASSE[-1][0]
    for i in range(7):
        a,b=PILE[i],PILE[i+1]
        for s in (1,-1): # facciata sud (+z) e nord
            pa,pb=(a,asse(a)+s*LG),(b,asse(b)+s*LG); W=Parete(B,pa,pb) if s>0 else Parete(B,pb,pa); L=W.L; r=(L-SP)/2; f=dict(u=L/2,v=imp-8,w=2*r,h=8+r,arco='tondo')
            c=W.contorno(f,n=8 if B.lod else 30); arc=[p for p in c[2:]]   # da destra a sinistra
            pol=[(0,imp),(0,-1.0),(L,-1.0),(L,imp)]+[(L/2+r,imp)]+arc[1:-1]+[(L/2-r,imp)]
            for t in triangola(pol[::-1],[],B.passo if not B.lod else 99): B.f([W.p(*q) for q in t],m,W.n)
            if not B.lod: # ghiera a conci
                n=31; R=r+.95; q=lambda rr,an,w:W.p(L/2-rr*math.cos(an),imp+rr*math.sin(an),w)
                for k in range(n):
                    a0,a1=pi*k/n+.003,pi*(k+1)/n-.003; sp=.13; t=B.rnd.uniform(.88,1.12)*1.05; am=(a0+a1)/2; cc=q((r+R)/2,am,0)
                    for P in ([q(r,a0,sp),q(r,a1,sp),q(R,a1,sp),q(R,a0,sp)],[q(R,a0,0),q(R,a1,0),q(R,a1,sp),q(R,a0,sp)],[q(r,a0,-.1),q(r,a1,-.1),q(r,a1,sp),q(r,a0,sp)]): B.f(P,'pietra',sum(P,V((0,0,0)))/4-cc,None,t)
            if s>0: SU1=(W,L,r)
            else: # intradosso
                W1,L1,r1=SU1; n=8 if B.lod else 24
                for k in range(n):
                    a0,a1=pi*k/n,pi*(k+1)/n; q=lambda W_,L_,r_,an,seg:W_.p(L_/2-seg*r_*math.cos(an),imp+r_*math.sin(an)); P=[q(W1,L1,r1,a0,1),q(W1,L1,r1,a1,1),q(W,L,r,a1,-1),q(W,L,r,a0,-1)]; am=(a0+a1)/2; B.f(P,m,V((math.cos(am),-math.sin(am),0)),None,.95)
    # pile rastremate con imposta e zoccolo; spalle alle estremita'
    for i,x in enumerate(PILE):
        z=asse(x); est=i in(0,7); dx=(asse(x+3)-asse(x-3))/6; T=lambda X,Y,Z,x=x,z=z,dx=dx:V((x+X-Z*dx,Y,z+Z+X*dx))
        def tronco(h0,h1,w0,d0,w1,d1,mt):
            n=1 if B.lod else max(1,round((h0-h1)/4))
            for k in range(n):
                t0,t1=k/n,(k+1)/n; y0,y1=h0+(h1-h0)*t0,h0+(h1-h0)*t1; a,b,c,d=w0+(w1-w0)*t0,d0+(d1-d0)*t0,w0+(w1-w0)*t1,d0+(d1-d0)*t1
                for q,n_ in (([(-a,y0,b),(a,y0,b),(c,y1,d),(-c,y1,d)],(0,0,1)),([(-a,y0,-b),(a,y0,-b),(c,y1,-d),(-c,y1,-d)],(0,0,-1)),([(a,y0,-b),(a,y0,b),(c,y1,d),(c,y1,-d)],(1,0,0)),([(-a,y0,-b),(-a,y0,b),(-c,y1,d),(-c,y1,-d)],(-1,0,0))): B.f([T(*p) for p in q],mt,n_)
        w=SP/2; tronco(imp,FO,w+.02,LG+.02,w+1.25,LG+1.55,m)
        B.scatola(-w-.22,w+.22,imp-.5,imp-.02,-LG-.24,LG+.24,'pietra',.06,T)
        if not est:
            for s in (1,-1): B.scatola(-.95,.95,imp,-1.35,min(s*(LG-.1),s*(LG+.42)),max(s*(LG-.1),s*(LG+.42)),m,.04,T); B.scatola(-1.1,1.1,-1.35,-1.05,min(s*(LG-.1),s*(LG+.6)),max(s*(LG-.1),s*(LG+.6)),'pietra',.05,T)
            if not B.lod: [B.scatola(sx*(w+.02)-.35,sx*(w+.02)+.35,-23.0,-22.3,-LG-1,LG+1,'pietra',.05,T) for sx in ()]
    for a,b in ((X0,PILE[0]),(PILE[-1],X1)): # muri di spalla
        xs=[p[0] for p in ASSE if a<=p[0]<=b]
        for x0,x1 in zip(xs,xs[1:]):
            for s in (1,-1): W=Parete(B,(x0,asse(x0)+s*LG),(x1,asse(x1)+s*LG)) if s>0 else Parete(B,(x1,asse(x1)-LG),(x0,asse(x0)-LG)); W.muro([(0,-22 if abs(x0+440)<30 or x0>-300 else -22),(W.L,-22),(W.L,-1.0),(0,-1.0)],m)
    # cornicione con mensole, parapetto, camminamento chiaro
    N=[(x,asse(x)-LG) for x,_ in ASSE][::-1]; S=[(x,asse(x)+LG) for x,_ in ASSE]
    for path in (S,N):
        B.cornicione(path,-1.05,[(0,0),(.10,.02),(.16,.18),(.42,.42),(.46,.46),(.46,.80),(.36,.86),(.0,.88)],'pietra')
        B.cornicione(path,-.2,[(.14,0),(.14,.30),(-.28,.30),(-.28,.0)],'pietra'); B.cornicione(path,.72,[(.12,0),(.20,.03),(.21,.17),(.12,.26),(-.24,.26),(-.33,.17),(-.32,.03),(-.24,0)],'pietra',tono=1.04)   # zoccolo e copertina: in mezzo mattoni
        for (x0,z0),(x1,z1) in zip(path,path[1:]):
            L=math.dist((x0,z0),(x1,z1)); W=Parete(B,(x0,z0),(x1,z1)); n=round(L/1.7); [B.f([W.p(0,.08,w),W.p(L,.08,w),W.p(L,.74,w),W.p(0,.74,w)],'viad' if g>0 else 'mattoni',W.n*g) for w,g in ((.11,1),(-.25,-1))]
            if not B.lod:
                for k in range(n): u=(k+.5)*L/n; W.box(u-.14,u+.14,-.98,-.62,.05,.40,'pietra')
                for k in range(round(L/5.8)): W.box(k*5.8+.1,k*5.8+.6,-.2,.96,.06,.26,'pietra'); B.scatola(k*5.8+.1,k*5.8+.62,-.02,.96,-.38,-.2,'pietra',0,W.T); q=W.p(k*5.8+.35,.0,-.33); B.scatola(q.x-.05,q.x+.05,.35,.47,q.z-.03,q.z+.03,'luce') if k%2==0 and path is S else None
            for y in (1.28,1.62): B.scatola(0,L,y-.055,y+.055,-.10,-.03,'legnogrigio',0,W.T)   # staccionata di legno sopra il parapetto
            for k in range(round(L/2.9) if not B.lod else 0): u=(k+.5)*L/round(L/2.9); B.scatola(u-.055,u+.055,.96,1.72,-.03,.07,'legnogrigio',0,W.T)
            B.urti.append([round(min(x0,x1),2),0,round(min(z0,z1)-.25,2),round(max(x0,x1),2),1.7,round(max(z0,z1)+.25,2)])
    B.piano([(x,z-.2) for x,z in S]+[(x,z+.2) for x,z in N],0,'ghiaia',passo=5)
    B.luci=[[x,.5,round(asse(x)+LG-.4,1)] for x in range(-455,-285,24)]
    B.piani=[[a[0],min(a[1],b[1])-LG,b[0],max(a[1],b[1])+LG,0] for a,b in zip(ASSE,ASSE[1:])]
produci('viadotto',costruisci,ORI,0,[],None,8.,extra=dict(asse=[[x-ORI[0],round(z-ORI[1],2)] for x,z in ASSE],larghezza=5.0,quota=31.0,nota='y=0 = piano di cammino; quota consigliata 31 (metri del gioco) = bordi della gravina; pile lunghe 45 m, le taglia il terreno; urti dei parapetti per tratti lunghi, meglio usare asse+larghezza'))
