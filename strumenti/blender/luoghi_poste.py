# Ufficio postale come nella foto vera I_077: edificio basso bianco, fascia alta di lamiera a greche beige col bordo giallo, finestre a lamelle verticali, portico d'ingresso giallino nell'angolo a destra.
# Coordinate mondo; pianta vera 15,4 x 15,4 (case 2311, 2312, 2313 della carta). y=0 = terreno in (119.4,-289), cioe' 33.90. Insegna generica, nessun marchio.
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from luoghi_base import *
import luoghi_base; luoghi_base.occlusione=occlusione_fine
ORI=(119.4,-289); Q=[(111.6,-296.6),(112,-281.2),(127.2,-281.7),(126.7,-297.1)]   # ovest (via), sud, est, nord
Z,T,G,F1=.42,3.65,5.72,5.95   # piede del muro, sotto la fascia, bordo giallo, cima
UP=11.55; PR=3.3   # portico: da qui allo spigolo sud, profondo PR
def lamelle(P,u0,u1,v0=1.8,v1=T):
    B=P.B; f=dict(u=(u0+u1)/2,v=v0,w=u1-u0,h=v1-v0,prof=.2,stile='buio',mi='lamella')
    if B.lod: B.f([P.p(u0,v0,.02),P.p(u1,v0,.02),P.p(u1,v1,.02),P.p(u0,v1,.02)],'vetrosp',P.n); [P.box(u0+(u1-u0)*k/5-.12,u0+(u1-u0)*k/5+.0,v0,v1,.02,.1,'lamella') for k in range(1,6)]; P.box(u0-.05,u1+.05,v0-.35,v0,0,.12,'lamella'); return f
    B.f([P.p(u0,v0,-.17),P.p(u1,v0,-.17),P.p(u1,v1,-.17),P.p(u0,v1,-.17)],'vetrosp',P.n); n=round((u1-u0)/1.2); [P.box(u0+(u1-u0)*k/n-.03,u0+(u1-u0)*k/n+.03,v0,v1,-.17,-.12,'portagr') for k in range(n+1)]; P.box(u0,u1,v1-.5,v1-.45,-.17,-.12,'portagr')
    k=round((u1-u0)/.38); [P.box(u0+(u1-u0)*j/k-.05,u0+(u1-u0)*j/k+.05,v0,v1+.05,-.06,.13,'lamella',.012) for j in range(k+1)]; P.box(u0-.06,u1+.06,v0-.35,v0,0,.14,'lamella',.015); return f
def muro(P,u0,u1,fori=()): P.muro([(u0,Z),(u1,Z),(u1,T+.05),(u0,T+.05)],'muro',[f for f in fori if u0<f['u']<u1]); 
def costruisci(B):
    B.passo=4; W=Parete(B,Q[0],Q[1]); S=Parete(B,Q[1],Q[2]); E=Parete(B,Q[2],Q[3]); N=Parete(B,Q[3],Q[0])
    pt=dict(u=1.03,v=Z+.06,w=1.2,h=T-Z-.1,prof=.1,stile='buio'); a=lamelle(W,2.85,5.15); b=lamelle(W,6.4,10.0); muro(W,0,UP,[pt,a,b] if not B.lod else [])
    # porta di servizio marrone a lamelle
    W.box(.43,1.63,Z+.06,T-.05,-.1,-.03 if not B.lod else .02,'brunoscuro'); 
    if not B.lod: [W.box(.53,1.53,v,v+.05,-.03,.0,'brunoscuro',tono=1.5) for v in [Z+.25+.105*k for k in range(27)]]; W.box(.5,.56,1.4,1.52,-.02,.05,'grata')
    if not B.lod: [W.box(u-.008,u+.008,Z,1.45,.0,.012,'lamella',tono=.6) for u in (2.2,4.0,5.75,7.6,8.9,10.6)]
    # portico nell'angolo: pilastri, pavimento, soffitto, muri giallini, porta a vetri automatica
    fl=.76; po='portico'; P0=lambda u,w:W.p(u,0,-w); L=W.L
    W.box(UP-.02,UP+.86,Z,T,-.55,.0,po); 
    c=[(UP+.86,0),(UP+.86,.55)]; B.f([W.p(UP+.86,Z,0),W.p(UP+.86,Z,-.55),W.p(UP+.86,T,-.55),W.p(UP+.86,T,0)],po,W.d)
    for u0,u1,w0,w1 in ((L-1.45,L,0,.6),(L-.6,L,PR-.1,PR+.5)):
        for (p,q,n) in (((u0,w0),(u1,w0),W.n),((u1,w0),(u1,w1),W.d),((u1,w1),(u0,w1),-W.n),((u0,w1),(u0,w0),-W.d)): B.f([W.p(p[0],Z-.5,-p[1]),W.p(q[0],Z-.5,-q[1]),W.p(q[0],T,-q[1]),W.p(p[0],T,-p[1])],po,n)
    B.f([W.p(UP,fl,0),W.p(L,fl,0),W.p(L,fl,-PR),W.p(UP,fl,-PR)],'piastre',SU); B.f([W.p(UP,T,0),W.p(L,T,0),W.p(L,T,-PR),W.p(UP,T,-PR)],'muro',-SU); B.f([W.p(L,Z-1.2,0),W.p(L,Z-1.2,-PR),W.p(L,fl,-PR),W.p(L,fl,0)],'cementov',W.d)
    B.f([W.p(UP,fl,0),W.p(UP,fl,-PR),W.p(UP,T,-PR),W.p(UP,T,0)],po,W.d); D=Parete(B,tuple(W.p(UP,0,-PR).xz),tuple(W.p(L,0,-PR).xz))
    B.f([D.p(0,fl),D.p(D.L,fl),D.p(D.L,T),D.p(0,T)],po,D.n); D.box(.85,2.75,fl,3.15,0,.06,'portagr'); D.box(.93,2.67,fl+.05,3.07,.05,.075,'vetrosp')
    if not B.lod: [D.box(u-.03,u+.03,fl,2.7,.07,.1,'portagr') for u in (.93,1.8,2.67)]; D.box(.9,2.7,2.66,2.72,.07,.1,'portagr'); D.box(3.05,3.6,1.65,2.5,0,.05,'bianco'); C=Parete(B,tuple(W.p(UP,0,0).xz),tuple(W.p(UP,0,-PR).xz)); q=W.p(UP,1.9,-1.9); B.scatola(q.x-.25,q.x+.25,1.6,2.3,q.z,q.z+.22,'cassetta',.03)
    # insegna
    W.box(UP+.25,UP+2.95,3.95,4.46,.12,.24,'bianco',.01); B.f([W.p(UP+.28,3.97,.245),W.p(UP+2.92,3.97,.245),W.p(UP+2.92,4.44,.245),W.p(UP+.28,4.44,.245)],'scritta',W.n,[(0,0),(1,0),(1,1),(0,1)])
    # altri lati: muri bianchi con finestre a lamelle
    for P,ws,u0 in ((S,((6.0,8.4),(10.2,12.6)),PR+.5),(E,((1.6,4.0),(6.2,8.6),(11,13.4)),0),(N,((1.5,3.2),(12.0,14.0)),0)): muro(P,u0,P.L,[lamelle(P,*w) for w in ws] if not B.lod else [lamelle(P,*w) and None for w in ws][:0])
    strato(B,Q,[(0,-1.2),(0,Z)],lambda i,a,b:'cementov',True); strato(B,Q,[(.0,Z-.02),(-.02,Z+.03)],'brunoscuro',True)
    # fascia a greche, bordo giallo, tetto
    for P in (W,S,E,N): greche(P,0,P.L,T,G,'fasciab',.385,.13,.55); P.box(-.14,P.L+.14,G,F1,-.02,.17,'bordogiallo',.012)
    B.piano(Q,T+.0,'muro',su=False,passo=20); strato(B,Q,[(-.02,F1),(-.25,F1),(-.25,F1-.4)],'bordogiallo',True); B.piano(Q,F1-.38,'guaina',passo=9)
    B.scatola(119.5,121.5,F1-.4,F1+.45,-292.5,-291,'zinco',.02)
    # stanzino a nord con la tettoia marrone
    B.scatola(115.4,123.4,-1,3.1,-299.7,-296.7,'muro',senza='bz'); B.scatola(112.3,123.7,3.1,3.75,-300.1,-296.75,'brunoscuro',.02); 
    # marciapiede rialzato, gradini
    B.scatola(109.2,112,-1.4,.40,-296.9,-280.6,'cementov',.03,senza='bx' if 0 else 'b'); B.piani.append([109.2,-296.9,112,-280.6,.40]); B.scatola(108.6,109.25,-1.4,.03,-291,-280.6,'cementov',.03,senza='b'); B.piani.append([108.6,-291,109.25,-280.6,.03])
    B.scatola(109.2,112,-1.4,.02,-280.62,-279.9,'cementov',.03,senza='b'); B.piani.append([109.2,-280.62,112,-279.9,.02])
    for k,y in enumerate((.58,fl)): x=111.35-.0+.33*k; z0=Q[1][1]-(L-UP-.86); B.scatola(x,112.4,.3,y,z0,-281.25,'cementov',.015,senza='b'); B.piani.append([x,z0,112.4,-281.25,y])
    B.piani.append([111.7,-285.1,115.3,-281.2,fl]); v=W.p(1.03,0,.2); B.scatola(v.x-.25,v.x+.3,.3,.47,v.z-.68,v.z+.68,'cementov',.015,senza='b')
    if not B.lod: # cestino e portabici
        B.tubo((110.9,.4,-285.7),(110.9,1.35,-285.7),.03,'verdecanc',6); B.scatola(110.75,111.05,.75,1.3,-285.75,-285.35,'verdecanc',.03)
    # recinzione e cancello a nord dell'edificio
    for z in (-298.0,-301.9): B.scatola(111.45,111.75,-.6,2.35,z-.15,z+.15,'cementov',.02,senza='b'); B.urto(111.45,111.75,z-.15,z+.15,-1,2.35)
    cancellata(B,(111.6,-301.75),(111.6,-298.15),.40,1.75,'zinco',.12,1.8); P=Parete(B,(111.62,-301.7),(111.62,-298.2),.40); P.box(.03,P.L-.03,.08,.62,-.0,.03,'zinco'); 
    cancellata(B,(111.6,-297.85),(111.6,-296.7),.55,1.6,'zinco',.12,1.2)
    for a_,b_ in (((111.9,-305.2),(111.6,-302.05)),): B.scatola(111.6,111.84,-.6,.95,-305.2,-302.05,'muro',.02,senza='b'); cancellata(B,a_,b_,.95,1.25,'zinco',.12,1.9)
    B.urto(111.5,111.8,-305.2,-296.6,-1,2.2)
    x0=lambda z:111.62+(z+296.6)*.026
    B.urto(111.8,126.9,-296.9,-285.2,-1,5.9); B.urto(115.2,127,-285.2,-281.4,-1,5.9); B.urto(115.4,123.4,-299.7,-296.8,-1,3.2); p=W.p(L-.72,0,-.3); B.urto(p.x-.3,p.x+.3,p.z-.72,p.z+.72,-1,3.6); p=W.p(UP+.42,0,-.28); B.urto(p.x-.28,p.x+.28,p.z-.43,p.z+.43,-1,3.6)
    d=D.p(1.8,fl,0); B.porte=[dict(nome='poste',p=[d.x,fl,d.z],verso=round(math.atan2(D.n.x,D.n.z),3),larghezza=1.7)]; q=W.p(L-2,3.2,-1.6); B.luci=[[q.x,3.2,q.z]]
MAT['cassetta']=(None,1,(.45,.03,.03),.5,.1); MAT['fasciab']=(None,1,(.90,.86,.76),.6,.05); MAT['portico']=TINTI['portico']=('neutro',4,(.98,.82,.52),.9,0)
if __name__=='__main__': produci('poste',costruisci,ORI,0,[(111.6,-296.6),(112,-281.2),(119,-281.4),(127.2,-281.7),(126.9,-289.6),(126.7,-297.1),(123.5,-297),(123.4,-299.9),(115.4,-299.7),(115.5,-296.8),(112.4,-296.8),(112.4,-304.6),(111.3,-304.6),(111.3,-296.7)],None,extra=dict(fronte=-1.55,nota='Ufficio postale dalla foto vera I_077; facciata verso ovest; pavimento del portico a +0.76'))
