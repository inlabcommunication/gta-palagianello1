# Il distributore di Corso Gramsci com'e' davvero (foto 59 e foto dall'alto): tettoia bianca 6,7 x 7 col filo giallo sotto la fascia, un pilastro nel mezzo, un'isola con due erogatori e la colonnina automatica,
# il palo alto bianco con l'insegna a bandiera sull'aiuola verso il corso. Niente chiosco. Il marchio vero non c'e': la scritta e' CARBURANTI. Locale: +x = verso il corso, z = lungo il corso. y=0 = terreno.
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from luoghi_base import *
import luoghi_base; luoghi_base.occlusione=occlusione_fine
MAT.update({'lamiera':(None,1,(.90,.90,.88),.45,.05),'filo':(None,1,(.80,.72,.10),.5,0),'nero_o':(None,1,(.02,.02,.022),.5,.1),'giallo_c':(None,1,(.80,.55,.06),.85,0),'nero_c':(None,1,(.06,.06,.06),.9,0),'soffitto':(None,1,(.74,.73,.68),.6,.05)})
ORI=(-129,238); ROT=.22; X0,X1,Z0,Z1=-4.55,2.15,-2.2,4.8; CX=-1.2; Y0,Y1=3.95,4.75
def faccia(B,x0,x1,y0,y1,z,lato,q,asse='z'):
    a,b,c,d=q; P=(lambda u,v:(u,v,z)) if asse=='z' else (lambda u,v:(z,v,u))
    s=lato if asse=='z' else -lato; u0,u1=(x0,x1) if s>0 else (x1,x0); n=(0,0,lato) if asse=='z' else (lato,0,0); B.f([P(u0,y0),P(u1,y0),P(u1,y1),P(u0,y1)],'scritta',n,[(a,b),(c,b),(c,d),(a,d)])
def pompa(B,z):
    B.scatola(CX-.36,CX+.36,.15,.42,z-.55,z+.55,'grata',.01); B.scatola(CX-.32,CX+.32,.42,2.12,z-.52,z+.52,'lamiera',.02 if not B.lod else 0); B.scatola(CX-.35,CX+.35,2.12,2.2,z-.55,z+.55,'zinco',.01)
    for s in (-1,1):
        faccia(B,z-.44,z+.44,.95,2.02,CX+s*.325,s,(0,0,.25,.36),'x')
        if B.lod: continue
        for k in (-1,1): # pistole nei loro alloggi ai due fianchi e tubi che scendono
            B.scatola(CX+s*.12-.05,CX+s*.12+.05,1.0,1.34,z+k*.54-.05,z+k*.54+.05,'nero_o',.01)
            q=[(CX+s*.12,1.05,z+k*.60),(CX+s*.2,.62,z+k*.74),(CX+s*.14,.40,z+k*.70),(CX+s*.06,.62,z+k*.62),(CX,1.5,z+k*.56),(CX,2.0,z+k*.54)]; [B.tubo(a,b,.02,'nero_o',5) for a,b in zip(q,q[1:])]
    B.urto(CX-.36,CX+.36,z-.56,z+.56,0,2.2)
def costruisci(B):
    B.passo=6
    # tettoia: fascia bianca, filo giallo, soffitto di doghe chiare con sei fari
    B.scatola(X0,X1,Y0+.05,Y1,Z0,Z1,'lamiera',.01 if not B.lod else 0,senza='b'); B.scatola(X0+.02,X1-.02,Y0,Y0+.05,Z0+.02,Z1-.02,'filo',0,senza='b'); B.quad((X0+.02,Y0,Z0+.02),(X1-.02,Y0,Z0+.02),(X1-.02,Y0,Z1-.02),(X0+.02,Y0,Z1-.02),'soffitto',(0,-1,0))
    if not B.lod:
        for k in range(1,14): x=X0+(X1-X0)*k/14; B.scatola(x-.012,x+.012,Y0-.012,Y0,Z0+.05,Z1-.05,'lamella',0,senza='t')
        for x in (X0+1.5,X1-1.5):
            for z in (-.9,1.3,3.5): B.scatola(x-.24,x+.24,Y0-.05,Y0,z-.24,z+.24,'biancop',0,senza='t')
        for k in range(1,4): z=Z0+(Z1-Z0)*k/4; B.scatola(X1,X1+.004,Y0+.05,Y1,z-.006,z+.006,'zinco',0)
    for z in (-.75,3.35): B.scatola(CX-.16,CX+.16,-.4,Y0,z-.16,z+.16,'lamiera',.015 if not B.lod else 0); B.urto(CX-.16,CX+.16,z-.16,z+.16,-.4,Y0)
    # isola con cordolo, due erogatori, la colonnina automatica verso mezzogiorno
    B.scatola(CX-.62,CX+.62,-.5,.15,-1.35,4.85,'cementov',.03,senza='b'); B.urto(CX-.62,CX+.62,-1.35,4.85,-.5,.12); pompa(B,.35); pompa(B,2.2)
    B.scatola(CX-.27,CX+.27,.15,1.65,4.2,4.62,'lamiera',.02 if not B.lod else 0); B.scatola(CX-.29,CX+.29,1.65,1.74,4.18,4.66,'nero_o',.01); B.scatola(CX-.285,CX+.285,.15,.4,4.18,4.64,'giallo_c',.01); B.urto(CX-.28,CX+.28,4.2,4.62,0,1.75)
    for s in (-1,1): faccia(B,4.24,4.58,.62,1.6,CX+s*.274,s,(.26,0,.42,.36),'x')
    # aiuola del palo, cordolo dipinto a pezzi gialli e neri come nella foto
    A=[(2.75,.95),(2.95,-1.9),(5.0,-2.35),(5.35,-1.9),(5.2,1.9),(4.6,2.35),(3.2,2.2)]; B.f([(a,.15,b) for a,b in A],'cementov',SU); n=len(A)
    for i in range(n):
        a,b=A[i],A[(i+1)%n]; L=math.hypot(b[0]-a[0],b[1]-a[1]); k=max(1,round(L/1.1)); nn=(b[1]-a[1],0,-(b[0]-a[0])); c=((a[0]+b[0])/2-4,(a[1]+b[1])/2); nn=nn if nn[0]*c[0]+nn[2]*c[1]>0 else (-nn[0],0,-nn[2])
        for j in range(k):
            p,q=[(a[0]+(b[0]-a[0])*t/k,a[1]+(b[1]-a[1])*t/k) for t in (j,j+1)]; B.quad((p[0],-.4,p[1]),(q[0],-.4,q[1]),(q[0],.15,q[1]),(p[0],.15,p[1]),'giallo_c' if (i+j)%3==0 else 'nero_c',nn)
    B.piani.append([2.95,-1.9,5.1,1.9,.15]); PX,PZ=3.75,1.35
    B.scatola(PX-.08,PX+.08,.0,6.45,PZ-.06,PZ+.06,'lamiera',.01 if not B.lod else 0); B.scatola(PX-.2,PX+.2,.15,.2,PZ-.2,PZ+.2,'zinco',.01); B.urto(PX-.1,PX+.1,PZ-.1,PZ+.1,0,6.4)
    B.scatola(PX+.08,PX+2.6,4.75,6.35,PZ-.11,PZ+.11,'lamiera',.015 if not B.lod else 0); [faccia(B,PX+.14,PX+2.54,4.8,6.3,PZ+s*.113,s,(0,.375,1,1)) for s in (-1,1)]
    if not B.lod: B.vaso(3.35,.75,.15,.24,.42,2,.55,.7)
    else: B.scatola(3.12,3.58,.15,.57,.52,.98,'cementov')
    B.luci=[[X0+1.5,Y0-.1,1.3],[X1-1.5,Y0-.1,1.3],[PX+1.3,5.5,PZ]]
c,s=math.cos(ROT),math.sin(ROT); W=lambda a,b:[round(ORI[0]+c*a+s*b,2),round(ORI[1]-s*a+c*b,2)]
produci('benzina',costruisci,ORI,ROT,[W(X1,Z1),W(X1,Z0),W(X0,Z0),W(X0,Z1)],0,extra=dict(insegna=dict(y0=Y0,y1=Y1),pompe=[[round(CX+s_*1.0,2),0,z] for z in (.35,2.2) for s_ in (-1,1)],nota='Distributore di Corso Gramsci dalle foto vere, senza marchio'))
