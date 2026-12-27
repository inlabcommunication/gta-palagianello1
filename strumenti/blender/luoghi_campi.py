# I campi dietro la chiesa di Madonna delle Grazie, a fianco del Pala Padel, dalle foto dall'alto 2019 e 2023: calcetto in erba finta con la rete alta, tribunetta in cemento, tennis verde e rosso, corsia di bocce, campo di sabbia.
# Locale: u lungo il lato lungo dei campi (x), v verso la strada (z); origine nell'angolo nord-ovest del calcetto; y=0 al piano del tennis (Q0), il calcetto sta PC metri piu' su.
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from luoghi_base import *
import luoghi_base as LB
Q0=55.8; ORI=(77.7,-557.7); ROT=-.055; PC=1.7
MAT.update({'retealta':('retealta',.8,(1,1,1),.8,0),'erbafinta':('erbafinta',2,(1,1,1),1,0),'rete':('rete',1,(1,1,1),.6,0),'reteverde':('reteverde',1,(1,1,1),.6,0),'telaio':(None,1,(.33,.35,.36),.5,.4),'verdeferro':(None,1,(.03,.10,.055),.5,.2),'tennisv':('neutro',4,(1,1,1),.95,0),'tv':(None,1,(.115,.215,.135),.95,0),'tr':(None,1,(.355,.135,.095),.95,0),'cem':('ch_cemento',4,(1,1,1),.95,0),'rosato':(None,1,(.42,.33,.30),.95,0),'corda':(None,1,(.03,.12,.42),.8,0)})
def rete(B,a,b,y0,y1,m='reteverde'):
    a,b=V((a[0],0,a[1])),V((b[0],0,b[1])); l=(b-a).length; n=(b-a).normalized().cross(SU); u=l/.8; B.f([a+SU*y0,b+SU*y0,b+SU*y1,a+SU*y1],m,n,[(0,0),(u,0),(u,(y1-y0)/.8),(0,(y1-y0)/.8)])
def cinta(B,P,y,h,passo=4,m='telaio',spess=.04,trav=(),r='retealta'): # rete coi pali lungo una linea di punti
    for a,b in zip(P,P[1:]):
        d=math.dist(a,b); n=max(1,round(d/passo)); rete(B,a,b,y+.05,y+h,r)
        for i in range(n+1): x,z=a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n; B.tubo((x,y-.3,z),(x,y+h+.05,z),spess,m,6)
        for t in (h,*trav): B.tubo((a[0],y+t,a[1]),(b[0],y+t,b[1]),spess*.6,m,5)
        x=sorted((a[0],b[0])); z=sorted((a[1],b[1])); B.urto(x[0]-.06,x[1]+.06,z[0]-.06,z[1]+.06,y-.2,y+min(h,3.2))
def striscia(B,P,y,l=.08,m='bianco',chiusa=False): # riga per terra larga l lungo P
    Q=P+P[:1] if chiusa else P
    for a,b in zip(Q,Q[1:]):
        d=math.dist(a,b); ux,uz=(b[0]-a[0])/d,(b[1]-a[1])/d; e=l/2; A,C=(a[0]-ux*e,a[1]-uz*e),(b[0]+ux*e,b[1]+uz*e); B.f([(A[0]-uz*e,y,A[1]+ux*e),(C[0]-uz*e,y,C[1]+ux*e),(C[0]+uz*e,y,C[1]-ux*e),(A[0]+uz*e,y,A[1]-ux*e)],m,SU)
arco=lambda cx,cz,r,a0,a1,n:[(cx+r*math.cos(a0+(a1-a0)*i/n),cz+r*math.sin(a0+(a1-a0)*i/n)) for i in range(n+1)]
ret=lambda a,b,c,d:[(a,b),(c,b),(c,d),(a,d)]
def faro(B,x,z,y,dz,h=8.5): # palo coi due proiettori rivolti al campo
    B.tubo((x,y-.3,z),(x,y+h,z),.075,'telaio',8); B.scatola(x-.8,x+.8,y+h-.05,y+h+.05,z-.04,z+.04,'telaio'); B.urto(x-.1,x+.1,z-.1,z+.1,y,y+3)
    for s in (-.5,.5): B.scatola(x+s-.24,x+s+.24,y+h+.06,y+h+.44,z+min(0,dz*.16),z+max(0,dz*.16),'ferro',.02); B.quad((x+s-.2,y+h+.1,z+dz*.17),(x+s+.2,y+h+.1,z+dz*.17),(x+s+.2,y+h+.4,z+dz*.17),(x+s-.2,y+h+.4,z+dz*.17),'luce',(0,0,dz))
def porta(B,x,z,y,s): # porta da calcetto 3x2 aperta verso il campo (s=+1: campo a destra)
    for k in (-1.5,1.5): B.tubo((x,y,z+k),(x,y+2,z+k),.045,'bianco',8); B.tubo((x,y+2,z+k),(x-s*.8,y+2,z+k),.025,'bianco',5); B.tubo((x-s*.8,y+2,z+k),(x-s*1.1,y,z+k),.025,'bianco',5); rete(B,(x-s*1.0,z+k),(x,z+k),y,y+2,'rete')
    B.tubo((x,y+2,z-1.5),(x,y+2,z+1.5),.045,'bianco',8); B.tubo((x-s*1.1,y+.03,z-1.5),(x-s*1.1,y+.03,z+1.5),.025,'bianco',5); rete(B,(x-s*.95,z-1.5),(x-s*.95,z+1.5),y,y+2,'rete'); a,b=sorted((x,x-s*1.1)); B.urto(a,b,z-1.55,z+1.55,y,y+2)
def calcetto(B):
    y=PC; W,D=43.4,23.4; B.piano(ret(0,0,W,D),y,'erbafinta',passo=5)
    for a,b,n in (((0,0),(W,0),(0,0,-1)),((W,0),(W,D),(1,0,0)),((W,D),(0,D),(0,0,1)),((0,D),(0,0),(-1,0,0))): B.quad((a[0],y-2.4,a[1]),(b[0],y-2.4,b[1]),(b[0],y,b[1]),(a[0],y,a[1]),'cem',n)
    for x0,x1,z0,z1 in ((-.25,W+.25,-.25,0),(-.25,W+.25,D,D+.25),(-.25,0,0,D),(W,W+.25,0,D)): B.scatola(x0,x1,y-.5,y+.04,z0,z1,'cem',.02)
    Y=y+.012; a,b,c,d=2.1,1.7,41.7,21.9; m=(b+d)/2; h=(a+c)/2; striscia(B,ret(a,b,c,d),Y,chiusa=True); striscia(B,[(h,b),(h,d)],Y); n=8 if B.lod else 28; striscia(B,arco(h,m,3,0,2*pi,n),Y)
    k=3 if B.lod else 9
    for x,s in ((a,1),(c,-1)):
        A=arco(x,m-1.5,6,-pi/2,0,k); E=arco(x,m+1.5,6,0,pi/2,k); P=A+E; striscia(B,[(x+s*(p[0]-x),p[1]) for p in P],Y); striscia(B,[(x+s*6,m-.05),(x+s*6,m+.05)],Y,.2); porta(B,x,m,y,s)
    # rete alta tutt'intorno, due entrate: a ponente dalla ghiaia, a sud-est dalla tribuna
    cinta(B,[(0,3.6),(0,0),(W,0),(W,D),(41.2,D)],y,5,4.35,trav=(1.1,)); cinta(B,[(39.6,D),(0,D),(0,5.2)],y,5,4.35,trav=(1.1,))
    for a,b in (((0,3.6),(0,5.2)),((41.2,D),(39.6,D))): rete(B,a,b,y+2.2,y+5,'retealta'); B.tubo((a[0],y+2.2,a[1]),(b[0],y+2.2,b[1]),.03,'telaio',5)
    for x in (13.3,21.2,30.3): faro(B,x,-.6,y,1)
    for x in (12,31): faro(B,x,D+.1,y,-1)
    if not B.lod:
        for x in (15.5,26): B.scatola(x,x+2.4,y+.4,y+.46,.35,.7,'legno',.01); [B.scatola(x+q,x+q+.06,y,y+.4,.38,.68,'telaio') for q in (.2,2.1)]
def tribuna(B): # quattro gradoni che guardano il calcetto, il piano in cima, la scala a levante
    u0,u1,z0,p,h=2.7,32.2,24.3,.85,.4; y=PC; D=31.35
    B.piano(ret(-.2,23.65,36.6,z0),y,'cem',passo=5); B.quad((-.2,-.1,23.65),(-.2,-.1,z0),(-.2,y,z0),(-.2,y,23.65),'cem',(-1,0,0))
    for i in range(5):
        a=z0+i*p; b=a+p if i<4 else D; Y=y+(i+1)*h; B.quad((u0,Y-h,a),(u1,Y-h,a),(u1,Y,a),(u0,Y,a),'cem',(0,0,-1)); B.piano(ret(u0,a,u1,b),Y,'cem',passo=4)
        if not B.lod: B.piani.append((u0,a,u1,b,Y)) # ci si cammina sopra
        for x,n in ((u0,-1),(u1,1)): B.quad((x,-.1,a),(x,-.1,b),(x,Y,b),(x,Y,a),'cem',(n,0,0))
        if i<4 and not B.lod:
            for x in (u0+7,17.45,u1-7): B.scatola(x-.6,x+.6,Y,Y+h/2,a+p/2,a+p,'cem',.01) # mezzi scalini
    if not B.lod: [B.scatola(x-.6,x+.6,y,y+h/2,z0-.32,z0,'cem',.01) for x in (u0+7,17.45,u1-7)]
    T=y+5*h; B.quad((u0,-.1,D),(u1,-.1,D),(u1,T,D),(u0,T,D),'intonaco',(0,0,1)); B.scatola(u0-.05,u1+.05,T-.22,T+.02,D,D+.12,'cem',.02)
    P=[(u0+.1,z0+4*p),(u0+.1,D-.1),(u1-.1,D-.1),(u1-.1,z0+4*p)]
    for a,b in zip(P,P[1:]):
        d=math.dist(a,b); n=max(2,round(d/2))
        for i in range(n+1): x,z=a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n; B.tubo((x,T,z),(x,T+1.05,z),.022,'telaio',6)
        for q in (.4,.72,1.05): B.tubo((a[0],T+q,a[1]),(b[0],T+q,b[1]),.02,'telaio',5)
        x=sorted((a[0],b[0])); z=sorted((a[1],b[1])); B.urto(x[0]-.05,x[1]+.05,z[0]-.05,z[1]+.05,T,T+1.1)
    B.urto(u0,u1,D-.05,D+.1,-.2,T-.1)
    # dal piano del calcetto si scende al vialetto rosato con dieci scalini
    n=10; q=.32; s0=24.3; a0,a1=36.6,39.6
    B.piano(ret(36.6,23.65,43.6,s0),y,'cem',passo=4)
    for i in range(n): Y=y-(i+1)*PC/n; a=s0+i*q; B.quad((a0,Y,a),(a1,Y,a),(a1,Y+PC/n,a),(a0,Y+PC/n,a),'cem',(0,0,1)); B.piano(ret(a0,a,a1,a+q),Y,'cem') if i<n-1 else None
    e=s0+(n-1)*q; f=lambda z:y-(z-s0)/(e-s0)*PC*.9
    for x,s in ((a0,-1),(a1,1)):
        B.f([(x,-.3,s0),(x,y,s0),(x,-.0,e+q),(x,-.3,e+q)],'cem',(s,0,0)); B.tubo((x,y+.9,s0),(x,.95,e),.022,'telaio',6)
        for z in (s0,(s0+e)/2,e): B.tubo((x,f(z),z),(x,f(z)+.92,z),.02,'telaio',6)
    B.quad((36.6,-.3,s0),(33.2,-.3,s0),(33.2,y,s0),(36.6,y,s0),'cem',(0,0,1)); B.quad((39.6,-.3,s0),(43.6,-.3,s0),(43.6,y,s0),(39.6,y,s0),'cem',(0,0,1))
    B.quad((33.2,-.3,s0),(32.2,-.3,s0),(32.2,y,s0),(33.2,y,s0),'cem',(0,0,1))
    for a,b in ((32.25,36.6),(39.6,43.5)):
        m=max(1,round((b-a)/2)); [B.tubo((a+(b-a)*i/m,y,s0-.08),(a+(b-a)*i/m,y+1.05,s0-.08),.022,'telaio',6) for i in range(m+1)]; [B.tubo((a,y+t,s0-.08),(b,y+t,s0-.08),.02,'telaio',5) for t in (.4,.72,1.05)]; B.urto(a,b,s0-.12,s0-.03,y,y+1.1)
    B.scatola(43.45,43.6,y-2.2,y,23.65,s0,'cem')
def tennis(B):
    a,b,c,d=-.4,31.7,36.1,50.0; B.piano(ret(a,b,c,d),0,'tv',passo=5); x0,z0,x1,z1=6.3,35.35,30.07,46.32; B.piano(ret(x0,z0,x1,z1),.006,'tr',passo=5); Y=.014; m=(z0+z1)/2; h=(x0+x1)/2
    for x0_,x1_,z0_,z1_,n in ((a,c,b,b,-1),(a,c,d,d,1)): B.quad((x0_,-.9,z0_),(x1_,-.9,z1_),(x1_,0,z1_),(x0_,0,z0_),'cem',(0,0,n))
    for x,n in ((a,-1),(c,1)): B.quad((x,-.9,b),(x,-.9,d),(x,0,d),(x,0,b),'cem',(n,0,0))
    striscia(B,ret(x0,z0,x1,z1),Y,.07,chiusa=True); [striscia(B,[(x0,z),(x1,z)],Y,.05) for z in (z0+1.37,z1-1.37)]; [striscia(B,[(x,z0+1.37),(x,z1-1.37)],Y,.05) for x in (h-6.4,h+6.4)]; striscia(B,[(h-6.4,m),(h+6.4,m)],Y,.05)
    rete(B,(h,z0-.9),(h,z1+.9),.06,.95,'rete'); B.scatola(h-.03,h+.03,.9,1.0,z0-.9,z1+.9,'bianco'); [B.tubo((h,0,z),(h,1.08,z),.045,'verdeferro',8) for z in (z0-.95,z1+.95)]; B.urto(h-.06,h+.06,z0-.9,z1+.9,0,1)
    cinta(B,[(c,38.6),(c,b),(a,b),(a,d),(c,d),(c,40.0)],0,3.2,3.05,'verdeferro',.03,(1.6,)); rete(B,(c,38.6),(c,40),2.15,3.2,'retealta')
    for x in (8.5,26): faro(B,x,b-.0+.35,0,1,7.5); faro(B,x,d+.45,0,-1,7.5)
def bocce(B): # vialetto rosato e corsia verde coi bordi bassi bianchi, fino alla rete del padel
    B.piano([(36.1,31.4),(39.6,31.4),(39.6,27.6),(41.6,27.6),(41.6,31.4),(38.6,50),(36.1,50)],-.004,'rosato',passo=4)
    B.piano([(32.2,24.4),(36.6,24.4),(36.6,31.4),(32.2,31.4)],-.004,'rosato',passo=4)
    P=[(38.75,26.6),(41.75,26.6),(41.75,51.3),(38.75,51.3)]; B.piano(P,.012,'erbafinta',passo=4)
    for a,b in zip(P,P[1:]+P[:1]): x=sorted((a[0],b[0])); z=sorted((a[1],b[1])); B.scatola(x[0]-.05,x[1]+.05,-.3,.2,z[0]-.05,z[1]+.05,'bianco',.012); B.urto(x[0]-.05,x[1]+.05,z[0]-.05,z[1]+.05,-.1,.2)
def sabbia(B): # il campo di sabbia dopo il padel: bordo di tavole, rete, righe di corda blu
    P=ret(78.9,29.2,92.4,51.6)
    for a,b in zip(P,P[1:]+P[:1]): x=sorted((a[0],b[0])); z=sorted((a[1],b[1])); B.scatola(x[0]-.06,x[1]+.06,-.4,.16,z[0]-.06,z[1]+.06,'cem',.02)
    x0,z0,x1,z1=81.6,32.4,89.6,48.4; m=(z0+z1)/2
    for a,b in (((x0,z0),(x1,z0)),((x1,z0),(x1,z1)),((x1,z1),(x0,z1)),((x0,z1),(x0,z0))): striscia(B,[a,b],.045,.06,'corda')
    for x in (x0-1,x1+1): B.tubo((x,-.3,m),(x,2.5,m),.05,'telaio',8); B.urto(x-.07,x+.07,m-.07,m+.07,0,2.5)
    rete(B,(x0-.6,m),(x1+.6,m),1.45,2.4,'rete'); [B.scatola(x0-.6,x1+.6,y,y+.06,m-.01,m+.01,'bianco') for y in (1.42,2.38)]; B.tubo((x0-1,2.43,m),(x1+1,2.43,m),.008,'telaio',4)
    cinta(B,[(87.4,29.2),(92.4,29.2),(92.4,51.6),(78.9,51.6),(78.9,29.2),(85.2,29.2)],0,3,4.5,'telaio',.03) # si entra dal parcheggio, di fronte ai tavolini
def costruisci(B): calcetto(B); tribuna(B); tennis(B); bocce(B); sabbia(B)
def mondo(L): r=ROT; return [[round(ORI[0]+x*math.cos(r)+z*math.sin(r),2),round(ORI[1]-x*math.sin(r)+z*math.cos(r),2)] for x,z in L]
if __name__=='__main__':
    LB.occlusione=LB.occlusione_fine
    produci('campi',costruisci,ORI,ROT,mondo([(-.6,-.6),(44,-.6),(44,23.6),(41.8,25),(41.8,51.4),(38,50.4),(-.8,50.4),(-.8,31),(-.6,25)]),None,extra=dict(quota=Q0,fronte=0,
      spiana2=[dict(p=mondo(ret(-.3,-.3,43.7,13.5)),y=Q0+PC-.12,m=5,s=9),dict(p=mondo(ret(-1,27,42,51)),y=Q0-.12,m=1.5,s=4),dict(p=mondo(ret(78.5,29,92.8,52)),y=Q0-.02,m=1.5,s=5)]))
