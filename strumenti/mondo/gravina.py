"""Il ciglio della gravina lungo Via Antico Santuario. La carta ha un punto ogni 5 m e la parete a picco diventa una collina: qui si rifa' il ripiano della strada, il piazzale, la vecchia cava e il pianoro.
La parete di roccia vera e' il modello 'antico_santuario' (strumenti/blender/luoghi_antico_santuario.py), che usa queste stesse linee. Quote in metri sul mare."""
import numpy as np
from shapely.geometry import LineString,Polygon,Point
# parete alta, da sud a nord (la roccia sta a est): strada, vecchia cava dietro la chiesa, poi il lato nord
# dopo la chiesa la vecchia cava si apre a est nell'anfiteatro (forme prese dalle foto dall'alto 2016, 2019 e 2023): la parete passa a sud della discesa, la scavalca, gira attorno al prato dietro il palco e torna lungo il giardino a nord
A=[(-243.5,-563),(-241,-583),(-235.6,-612),(-229.8,-638),(-224.6,-660),(-222,-676),(-221,-690),(-220,-698),(-214,-703.9),(-204,-703.0),(-198.6,-701.6),(-193.6,-699.7),(-180,-697.2),(-165,-694.4),(-153.4,-693.6),(-141,-694.6),(-134,-695.0),(-131.2,-696.2),(-130,-698),(-129.7,-700.5),(-130.2,-707),(-130.4,-723),(-131.8,-725.2),(-138.6,-725.8),(-139.4,-727.9),(-144.6,-728.1),(-146.4,-726.4),(-152.6,-727.4),(-160,-728.9),(-172,-731),(-184.5,-733.2),(-186.8,-736),(-187.9,-746),(-191,-748.6),(-222,-749.5),(-231,-753),(-239,-758.5),(-246.5,-767),(-252.5,-777),(-257,-789),(-261,-800),(-265,-810)]
I0,I1=8,A.index((-222,-749.5)) # tratto della parete che gira attorno alla cava
# sperone di roccia fra la chiesa e la discesa: sopra c'e' il piano della cava, la scala ci sale dentro (SCALA)
B=[(-214,-703.9),(-217.6,-708),(-220.6,-713),(-221,-718.5),(-220.2,-723.4),(-217.9,-727.6),(-218.3,-730.8),(-220.2,-739),(-222.8,-745.5),(-222,-749.5)]
# ciglio verso la gravina
W=[(-256.5,-545),(-255,-560),(-252,-583),(-246.4,-612),(-243,-626),(-236.6,-660),(-234,-676),(-233.4,-690),(-234.5,-699),(-241,-707),(-248,-714),(-249.5,-728),(-250.5,-745),(-253,-755),(-258,-765),(-263,-777),(-267.5,-791),(-273,-812)]
# casupole della carta che sul posto non ci sono: il terreno sotto va richiuso, o resta il buco della pianta
VIA=[(-222,-698),(-222,-705),(-242,-717)]
# discesa da sopra (l'asse e' quello della carta): scende dal pianoro al piano della cava. (x, z, quota)
DISCESA=[(-121,-701.0),(-127,-699.9),(-140,-698.3),(-153.4,-697.4),(-165,-698.6),(-180,-701.4),(-194,-704.2),(-201,-706.4)]; ALTA=164.7; LARGA=4.2
CAVA=51.6+100; FONDO=7.6
_A,_B,_W=map(LineString,(A,B,W)); _D=LineString(DISCESA); ROCCIA=Polygon(A+[(-100,-808),(-100,-563)]); PIT=Polygon(A[I0:I1+1]+B[::-1]); OVEST=Polygon(W+[(-420,-812),(-420,-545)])
liscio=lambda t:(lambda u:u*u*(3-2*u))(min(1,max(0,t)))
def strada(z): return 151.6-7.6*min(1,max(0,(-z-562)/158)) if z>-748 else 144+1.2*liscio((-748-z)/14) # scende piano fino al piazzale; oltre la chiesa l'orto e' un po' piu' su
def quota_discesa(t): return ALTA+(CAVA-ALTA)*min(1,max(0,t/_D.length)) # t = metri dall'alto
def fondo(x,z): return 4.5 if x>-142 and z<-688 else FONDO # a est la strada e le case stanno subito dietro il ciglio
def scasso(x,z): p=Point(x,z); return quota_discesa(_D.project(p))-.6+.9*max(0,p.distance(_D)-6) # attorno alla discesa il pianoro sta sotto la strada
def pianoro(x,z,h): return min(_pianoro(x,z,h),scasso(x,z)) if x>-132 and z<-680 else _pianoro(x,z,h) # solo dove la discesa attraversa il pianoro: piu' a ovest passa sotto la parete
def _pianoro(x,z,h): # cima della roccia: la carta sbava, qui il pianoro resta alto attorno alla cava
    if -212<x<-134 and -703.9<z<-684: h=max(h,162.7) # sopra la discesa la carta sbava: le case stanno sul piano
    k=liscio((-z-700)/8)*liscio((x+232)/8); return max(h,163-1.6*max(0,x+165)-1.0*max(0,-z-754)) if k>.99 else h+(max(h,162.5)-h)*k
def accorcia(l): # la strada della carta si ferma dove comincia la discesa a piedi
    if l.distance(Point(-140,-698))>4: return l
    r=l.difference(Polygon([(-122,-735),(-122,-690),(-215,-690),(-215,-735)])); r=max(getattr(r,'geoms',[r]),key=lambda q:q.length); return r if r.length>2 else l
def rimodella(H,X0,Z0,S):
    H=H.copy(); O=H.copy()
    for j in range(int((-822-Z0)/S),int((-540-Z0)/S)+1):
        for i in range(int((-300-X0)/S),int((-104-X0)/S)+1):
            x,z=X0+i*S,Z0+j*S; p=Point(x,z); h0=O[j,i]; k=liscio((-z-556)/14)*liscio((z+815)/16)
            if k<=0: continue
            h=strada(z); da=p.distance(_A); s=_A.project(p); incava=_A.project(Point(A[I0]))+3<s<_A.project(Point(A[I1]))-3
            if ROCCIA.contains(p):
                if da>fondo(x,z): n=pianoro(x,z,h0)
                else: n=CAVA if incava else h
            elif PIT.contains(p) and p.distance(_B)>FONDO: n=CAVA
            elif OVEST.contains(p):
                dw=p.distance(_W); n=h if dw<1.2 else min(h0,h-2.2-.62*(dw-1.2)) if dw<16 else h0
                if dw>10: n=n+(h0-n)*min(1,(dw-10)/12)
            else: n=h
            H[j,i]=h0+(n-h0)*k
    return H
