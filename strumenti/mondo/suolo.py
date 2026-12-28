"""Divide il terreno in poligoni (asfalto, basole, marciapiedi, cordoli, piazze, prati, cortili) senza buchi ne sovrapposizioni.
Scrive /opt/lavoro/mondo/suolo.pkl : {classe: geometria}, cordoli = linee fra strada e marciapiede"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from comune import *; import pickle,time
from shapely.strtree import STRtree
from shapely import set_precision
from shapely.ops import linemerge
import shapely
GS=.01
def val(g):
    if not g.is_valid: g=shapely.make_valid(g)
    if g.geom_type in('Polygon','MultiPolygon'): return g
    p=pezzi(g); return MultiPolygon(p) if p else Polygon()
class Z: # geometria con operazioni robuste su griglia di 1 cm
    pass
_un=unary_union
def unary_union(l): l=[val(g) for g in l if g is not None and not g.is_empty]; return shapely.union_all(l,grid_size=GS) if l else Polygon()
def dif(a,b): return shapely.difference(val(a),val(b),grid_size=GS)
def inter(a,b): return shapely.intersection(val(a),val(b),grid_size=GS)
def uni(*g): return unary_union(g)
import gravina; from shapely.geometry import Point
t0=time.time(); archi,nuovo=pickle.load(open(LAV+'archi.pkl','rb')); B,BU,cor=pickle.load(open(LAV+'edifici.pkl','rb')); nd,W=osm()
G=.02; pr=lambda g:set_precision(g,G) # griglia di 2 cm: tutto combacia
BU=pr(unary_union([p for p in pezzi(BU) if not gravina.PIT.contains(p.centroid) and (p.area>60 or not any(p.distance(Point(q))<1.5 for q in gravina.VIA))]).simplify(.08)); AREA=box(-717,-887,1141,2552)
CENTRO=Polygon([(-330,-565),(-163,-565),(-163,-232),(-300,-228)]) # lastricato chiaro
PONTI=[a for a in archi if a['t'].get('bridge') or a['t'].get('tunnel')]; vie=[a for a in archi if not a['t'].get('tunnel') and not a['t'].get('bridge')]
for a in vie: a['l']=gravina.accorcia(a['l']) # la discesa dell'anfiteatro e' un modello, non asfalto
def classe(a):
    k=a['t']['highway']; s=a['t'].get('surface','')
    if k in('living_street','pedestrian','steps'): return 'basole'
    if k=='track' or s in('gravel','compacted','earth','ground','dirt') : return 'sterrato'
    if k=='path': return 'sterrato'
    if k in('footway','cycleway'): return 'vialetto'
    p=a['l'].interpolate(.5,normalized=True)
    if CENTRO.contains(p) and k in('residential','service','unclassified'): return 'basole'
    return 'asfalto'
forma={}
for a in vie:
    c=a['classe']=classe(a); g=a['l'].buffer(a['c']/2,cap_style='flat',join_style='round',quad_segs=3); e=a['l'].coords
    g=uni(uni(g,Point(e[0]).buffer(a['c']/2,quad_segs=3)),Point(e[-1]).buffer(a['c']/2,quad_segs=3)); forma.setdefault(c,[]).append(g)
F={k:unary_union(v) for k,v in forma.items()}
# case tolte fuori paese (dove c'e' il distributore nuovo): il terreno torna intero, senza buchi
import subprocess,json,os
_SJ=json.loads(subprocess.run(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'schede_json.mjs')],capture_output=True,text=True,check=True).stdout); _PC={c['id']:c['p'] for c in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'pianta.json')))['case']}
_VT=[Polygon(_PC[i]).buffer(0) for i in _SJ['tolte'] if i in _PC and _PC[i][0][1]>1230]
if _VT: _VT=unary_union(_VT).buffer(1); BU=pr(unary_union([p for p in pezzi(BU) if p.intersection(_VT).area<.5*p.area]))
# case tolte dentro il paese perche' nelle foto non ci sono: anche li' il terreno torna intero, senza toccare quelle accanto. Sotto un corpo nuovo il buco non si vede e resta: si richiude solo quello che avanza
_NV=unary_union([Polygon(v['p']).buffer(0) for v in _SJ['nuove'] if len(v['p'])>2]); _VD=[p for i in _SJ['tolte'] if i in _PC and _PC[i][0][1]<=1230 for p in [Polygon(_PC[i]).buffer(0).difference(_NV)] if p.area>1]
if _VD: _VD=unary_union(_VD).buffer(.45,join_style='mitre'); _TO=set(_SJ['tolte']); BU=pr(unary_union([p for p in pezzi(dif(BU,dif(_VD,unary_union([Polygon(q).buffer(.1) for i,q in _PC.items() if i not in _TO and Polygon(q).distance(_VD)<2])))) if p.area>1]))
# dove il modello di un monumento e' piu' piccolo della casa della carta restava un buco (si vedeva il cielo): i punti vengono da strumenti/aerea/buchi.mjs, che fotografa il gioco da sopra col vuoto rosa
_BC=unary_union([Polygon(q).buffer(0) for q in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'buchi.json')))]); BU=pr(unary_union([p for p in pezzi(dif(BU,_BC)) if p.area>1]))
# raccordo gli angoli degli incroci e tolgo le case
def raccorda(g,r): return g.buffer(r,quad_segs=3).buffer(-r,quad_segs=3)
guid=unary_union([F.get('asfalto'),F.get('basole')]); lim=BU.buffer(.35,join_style='mitre')
guidT=dif(raccorda(guid,2.4),lim)
bas=uni(inter(F['basole'].buffer(.05),guidT),inter(guidT,CENTRO)); asf=dif(guidT,bas)
# aree con nome dalla mappa
def aree(f): 
    r=[]
    for t,ref in W:
        if ref[0]==ref[-1] and len(ref)>3 and f(t): r.append(Polygon([nd[n] for n in ref]).buffer(0))
    return unary_union(r) if r else Polygon()
piazze=aree(lambda t:t.get('highway')=='pedestrian' and t.get('area')=='yes'); prati=aree(lambda t:t.get('leisure') in('park','playground','garden')); posti=aree(lambda t:t.get('amenity') in('parking','fuel')); campi=aree(lambda t:t.get('leisure')=='pitch')
PCH=Polygon([(-229,-463),(-184.5,-459),(-189,-383),(-235,-387)]) # sagrato della chiesa madre (dalla foto aerea)
piazze=uni(piazze,PCH)
# --- suoli visti nelle foto (zone in app/mondo/veri/): {tipo, p, base?, tinta?, su?}. base cambia la natura del suolo (piazza, marciapiede = rialzati; asfalto, basole, vialetto, prato, cemento = a livello), tipo il materiale
import subprocess,json
SCH=json.loads(subprocess.run(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'schede_json.mjs')],capture_output=True,text=True,check=True).stdout); SUO=[{**s,'g':val(Polygon(s['p']).buffer(0))} for s in SCH['suoli']]; EX={k:Polygon() for k in('asfalto','basole','marciapiede','piazza','vialetto','prato','cemento')}
for s in SUO:
    b=s.get('base'); 
    if not b: continue
    if b not in EX and b not in('natura','terra','campo','orto','sterrato','ghiaia','erba_secca'): raise SystemExit('base sconosciuta: '+b) # quelle di campagna non hanno cordoli ne' corsie: tolgono solo quel che c'era, il colore lo mette la voce stessa
    for k in EX: EX[k]=uni(EX[k],s['g']) if k==b else dif(EX[k],s['g'])
RIF=unary_union(list(EX.values())) # dove comandano le foto
guidT=uni(dif(guidT,RIF),dif(uni(EX['asfalto'],EX['basole']),BU)); asf=uni(dif(asf,RIF),dif(EX['asfalto'],BU)); bas=uni(dif(bas,RIF),dif(EX['basole'],BU)); piazze=uni(dif(piazze,RIF),EX['piazza']); posti=dif(posti,RIF)
strada=uni(dif(guidT,piazze.buffer(-.01)),dif(posti,BU))
asf=uni(dif(asf,piazze),dif(dif(posti,BU),bas)); bas=dif(bas,piazze)
# marciapiedi
mar=unary_union([a['l'].buffer(a['c']/2+a['m'],cap_style='flat',join_style='round',quad_segs=3) for a in vie if a['m']>0 and a['classe'] in('asfalto','basole')])
mar=dif(raccorda(uni(mar,guidT),1.5),guidT); mar=uni(dif(dif(mar,posti),RIF),dif(EX['marciapiede'],BU))
pieno=unary_union([strada,mar,BU]); buchi=dif(dif(raccorda(pieno,1.7),pieno),RIF) # intercapedini strette fra marciapiede e casa
mar=dif(dif(uni(mar,buchi),BU),strada); mar=unary_union([p for p in pezzi(mar.buffer(-.12).buffer(.12,join_style='mitre')) if p.area>1.2])
piazze=dif(dif(piazze,BU),strada)
rial=unary_union([mar,piazze]) # tutto cio che e' rialzato
vial=dif(dif(dif(uni(dif(F.get('vialetto',Polygon()),RIF),EX['vialetto']),BU),strada),rial); ster=dif(F.get('sterrato',Polygon()),unary_union([BU,strada,rial,vial]))
prati=dif(uni(dif(prati,RIF),EX['prato']),unary_union([BU,strada,rial,vial,ster]))
cord=dif(inter(rial,strada.buffer(.2,join_style='mitre')),strada)
mar=dif(mar,cord); piazze=dif(dif(piazze,cord),mar)
# cortili: resti chiusi fra le case
occ=unary_union([BU,strada,mar,piazze,cord,vial,ster,prati,campi]); BV=BU.buffer(.3); vic=dif(BU.buffer(9,quad_segs=2),occ); cort=[];orti=[]
paese=Polygon([(-330,-880),(250,-880),(420,-600),(420,-330),(330,60),(300,330),(-250,440),(-430,120),(-330,-250)])
for p in pezzi(vic):
    q=inter(p,paese)
    for x in pezzi(q):
        if x.area<3: cort.append(x); continue
        c=x.length and x.boundary.intersection(BV).length/x.length; (cort if (c>.5 or x.area<260) else orti).append(x)
cort=unary_union(cort) if cort else Polygon(); orti=unary_union(orti) if orti else Polygon(); cort=uni(dif(cort,RIF),dif(dif(EX['cemento'],BU),unary_union([strada,rial,vial,ster,prati]))); orti=dif(orti,RIF)
S=dict(asfalto=asf,basole=bas,marciapiede=mar,piazza=piazze,cordolo=cord,vialetto=vial,sterrato=ster,prato=prati,cemento=cort,orto=orti,campo=dif(campi,unary_union([BU,strada,rial])))
# precisione e taglio in ordine, cosi non resta alcuna sovrapposizione
fin={};gia=BU
for k in('asfalto','basole','cordolo','marciapiede','piazza','vialetto','sterrato','campo','prato','cemento','orto'):
    g=dif(inter(pr(unary_union(pezzi(S[k])).simplify(.04)),AREA),gia); g=unary_union([p for p in pezzi(pr(g)) if p.area>.25]); fin[k]=g; gia=uni(gia,g)
# l'abito: 'piazza@lastre#e8e0d0' = una piazza vestita di lastre di quel colore
NORM={'asfalto','basole','cordolo','marciapiede','piazza','vialetto','sterrato','campo','prato','cemento','orto'}
for s in SUO:
    if not s.get('tipo'): continue
    ab=s['tipo']+(('#'+s['tinta'].lstrip('#')) if s.get('tinta') else ''); su=set(s.get('su') or NORM-{'cordolo'})
    for k in list(fin):
        b=k.split('@')[0]
        if b not in su or fin[k].is_empty: continue
        q=inter(fin[k],s['g']); q=unary_union([p for p in pezzi(pr(q)) if p.area>.05])
        if q.is_empty: continue
        fin[k]=dif(fin[k],q); n=b+'@'+ab if s['tipo']!=b or s.get('tinta') else b; fin[n]=uni(fin.get(n,Polygon()),q)
print({k:(round(g.area),len(pezzi(g)),sum(len(p.exterior.coords)+sum(len(i.coords) for i in p.interiors) for p in pezzi(g))) for k,g in fin.items()},round(time.time()-t0,1),'s')
pickle.dump((fin,BU,PONTI),open(LAV+'suolo.pkl','wb'))
