# Le attivita' del paese al loro civico: legge attivita.csv (nome, insegna, tipo, via, civico, punto) e sceglie casa, muro e posto sul muro. Scrive app/mondo/attivita-dati.js
# $PY -I strumenti/mondo/attivita.py      civici.json = tutti i numeri che ogni via ha davvero (archivio nazionale ANNCSU, dati aperti dell'Agenzia delle Entrate; il Comune non ha caricato le coordinate): si spargono sul lato giusto della via, fra i punti sicuri (CIVICI).
import re,sys,os,csv,json,math,pickle,collections; QUI=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,QUI)
from comune import LAV; from shapely.geometry import LineString,Point; from shapely.ops import linemerge
R=pickle.load(open(LAV+'rete.pkl','rb')); g=collections.defaultdict(list)
for a in R['archi']:
    if a['n']: g[a['n']].append(LineString(a['p']))
P=lambda x,z:Point(x,z)
# via: (capo dei numeri, [(numero, metri dal capo)…], numeri al metro oltre l'ultima ancora, 'fila' = numeri di seguito su un lato solo / 'giro' = piazza)
CIVICI={'Corso Antonio Gramsci':((-212,-204),[(1,0),(13,77),(29,129),(72,232),(153,440),(182,520)],.42,''),'Via Roma':((-214,-227),[(1,8),(5,41)],.15,'fila'),'Corso Repubblica':((-214,-227),[(1,2),(46,104)],.44,''),'Via Giacomo Matteotti':((-257,-113),[(1,0),(91,318)],.286,''),
 'Via Giuseppe Garibaldi':((-121,-235),[(1,0),(71,190)],.35,''),'Via Fratelli Cairoli':((-324,-16),[(1,0),(70,240)],.29,''),'Via Gaetano Salvemini':((-128,189),[(1,0)],.35,''),'Via Mottola':((-146,-231),[(1,0)],.29,''),'Via Nicola Mignogna':((-18,-227),[(1,0)],.29,''),
 'Via Luigi Settembrini':((-171,-231),[(1,0),(72,225)],.32,''),'Via Giuseppe Mazzini':((-195,-232),[(1,0)],.29,''),'Via Giuseppe Pisanelli':((-68,-228),[(1,0)],.29,''),'Via Giovanni Paisiello':((-43,-228),[(1,0)],.29,''),'Via Burrone':((-258,-365),[(1,0)],.29,''),'Via Vito Sansonetti':((-258,-365),[(1,0)],.29,''),
 'Via Forno':((-128,-460),[(1,0)],.29,''),'Via Regina Margherita':((-388,42),[(1,0)],.29,''),'Via Giosuè Carducci':((-188,-88),[(1,0)],.29,''),'Via Alessandro Manzoni':((-144,-171),[(1,0)],.29,''),'Via Cavour':((-367,80),[(1,0)],.29,''),"Via Massimo D'Azeglio":((-193,-297),[(1,0)],.29,''),
 'Via Galileo Galilei':((-345,85),[(1,0)],.29,''),'Via Giulio Cesare':((-96,38),[(1,0)],.29,''),'Via Antico Santuario':((-250,-510),[(1,0)],.29,''),'Via Giuseppe Tateo':((-95,-234),[(1,0),(12,13)],.4,''),'Via Fratelli Bandiera':((-91,-170),[(1,0),(61,307)],.2,'')}
RIGHE=list(csv.DictReader(open(QUI+'/attivita.csv',encoding='utf8'),delimiter=';'))   # sicuro=1: punto preso dalla mappa, vale piu' del civico e fa da misura per i vicini
NUM=json.load(open(QUI+'/civici.json',encoding='utf8'))
def linea(via,capo=None):
    q=linemerge(g[via]) if len(g[via])>1 else g[via][0]; L=list(q.geoms) if q.geom_type=='MultiLineString' else [q]; c=P(*capo) if capo else None
    if c is None: return max(L,key=lambda l:l.length)
    l=min(L,key=lambda l:min(P(*l.coords[0]).distance(c),P(*l.coords[-1]).distance(c))+(0 if l.length>40 else 50)); return l if P(*l.coords[0]).distance(c)<P(*l.coords[-1]).distance(c) else LineString(list(l.coords)[::-1])
def ancore():
    for via,(capo,A,k,f) in list(CIVICI.items()):
        ln=linea(via,capo); G=[]
        for r in RIGHE:
            n=int(re.sub(r'\D.*','',r['civico']) or 0)
            if r['via']==via and r['sicuro'] and n>1:
                q=P(*map(float,r['punto'].split()))
                if ln.distance(q)<25: G.append((n,ln.project(q)))
        B=[(1,0)]
        for n,s in sorted(G)+[a for a in A if a[0]>1]:
            if all((n-m)*(s-v)>0 for m,v in B if m==1 or f or m%2==n%2): B.append((n,s))
        CIVICI[via]=(capo,sorted(B),k,f)
# il punto cade su una casa il cui muro giusto non e' segnato come 'su strada' nella pianta (piazzali, palazzine nel verde): per questi vale il muro piu' vicino al punto
SUL_PUNTO={'CHIOCCIOLA CAFFÈ','TEKNÈ','STUDIO DENTISTICO SERGIO','ENJOY FITNESS','AUTOFFICINA MEG','NEW LINE','FOCACCERIA CHIELLI','FARMACIA LOPERFIDO'}
def metri(via,n,ln):
    """metri dal capo della via: il posto del numero fra quelli del suo lato, su tutto il tratto dove ci sono case; i punti sicuri tirano la misura"""
    _,A,k,fila=CIVICI[via]; L=[x for x in NUM.get(via) or range(1,31) if fila or x%2==n%2]; r=lambda n:sum(x<n for x in L)+.5; sl=-1 if fila or n%2 else 1; E=[]
    for w in M:
        if not w['strada']: continue
        m=P(w['a'][0]+w['dx']*w['L']/2,w['a'][1]+w['dz']*w['L']/2)
        if ln.distance(m)>14: continue
        s=ln.project(m); q=ln.interpolate(s); a,b=ln.interpolate(max(0,s-1)),ln.interpolate(min(ln.length,s+1)); cr=(b.x-a.x)*(m.y-a.y)-(b.y-a.y)*(m.x-a.x)
        if (q.x-m.x)*w['nx']+(q.y-m.y)*w['nz']>.6*ln.distance(m) and (cr>0)==(sl>0): E.append((s-w['L']/2,s+w['L']/2))
    E.sort(); s0,s1=(max(0,E[0][0]),E[0][1]) if E else (0,ln.length)
    for a,b in E:
        if a-s1>60: break   # finito l'abitato
        s1=min(ln.length,max(s1,b)); Q=sorted([(0,s0)]+[(r(a),s) for a,s in A if a>1 and (fila or a%2==n%2 or len(A)<3)]+[(len(L),max(s1,A[-1][1]))]); x=min(r(n),len(L))
    for (r0,a),(r1,b) in zip(Q,Q[1:]):
        if x<=r1 and r1>r0: return a+(b-a)*(x-r0)/(r1-r0)
    return s1
D=json.load(open(QUI+'/pianta.json')); OCC={v['casa'] for v in D['locali'].values()}|{1415,991,326,1502,983,442,2180} # dalla terza: piano terra troppo basso per un'insegna, o casa coperta
M=[]
from shapely.geometry import Polygon
LU=[]
for l in D['luoghi'].values() if isinstance(D['luoghi'],dict) else D['luoghi']:
    p=l.get('p') or l.get('impronta') if isinstance(l,dict) else l
    try: LU.append(Polygon(p).buffer(1))
    except Exception: pass
for u in D['case']:
    if u['id'] in OCC or u['stile'] in ('serra','tettoia'): continue
    if any(l.contains(Polygon(u['p']).centroid) for l in LU): continue
    n=len(u['p'])
    for j in range(n):
        if u['k'][j] not in (2,3): continue
        a,b=u['p'][j],u['p'][(j+1)%n]
        if u['giro']>0: a,b=b,a
        L=math.dist(a,b)
        if L<2.3: continue
        dx,dz=(b[0]-a[0])/L,(b[1]-a[1])/L; M.append(dict(u=u,j=j,a=a,dx=dx,dz=dz,nx=-dz,nz=dx,L=L,pieno=[],strada=u['k'][j]==3))
LARGO={'supermercato':5.6,'officina':5.6,'fai_da_te':4.6,'arredo':4.6,'ristorante':4.4,'bar':4.4,'negozio':4.4,'banca':4.4,'macelleria':4.4,'caseificio':4.4,'poste':4.4,'palestra':4.4,'giochi':3.9}
def cerca(r,libera=False):
    tipo=r['tipo']; largo={'LA STREGA':7.6}.get(r['insegna']) or LARGO.get(tipo,3.2 if tipo!='alloggio' else 1.8); via=r['via']; n=int(''.join(c for c in r['civico'].split('/')[0] if c.isdigit()) or 0); q=None; lato=0; ln=None
    if r['punto']: q=P(*map(float,r['punto'].split()))
    elif via in CIVICI and n:
        ln=linea(via,CIVICI[via][0]); q=ln.interpolate(min(metri(via,n,ln),ln.length-1)); f=CIVICI[via][3]; lato=-1 if f=='fila' else (1 if n%2==0 else -1)   # pari a destra, dispari a sinistra; in fila = a sinistra
    if q is None: return None
    if libera: ln=None
    elif ln is None and via in g: ln=min((l for l in g[via]),key=lambda l:l.distance(q))
    B=None
    for w in M:
        if not (w['strada'] or r['insegna'] in SUL_PUNTO): continue
        libero=[]; t=.25
        for x0,x1 in sorted(w['pieno'])+[(w['L']-.25+.15,0)]: libero.append((t,x0-.15)); t=x1+.15
        for x0,x1 in libero:
            sp=x1-x0
            if sp<1.7: continue
            l=min(largo,sp); xq=(q.x-w['a'][0])*w['dx']+(q.y-w['a'][1])*w['dz']; x=min(max(xq,x0+l/2),x1-l/2); m=P(w['a'][0]+w['dx']*x,w['a'][1]+w['dz']*x); c=m.distance(q)
            if c>70: continue
            if ln is not None:
                s=ln.project(m); d=ln.distance(m)
                if d>14: continue
                p=ln.interpolate(s)
                if (p.x-m.x)*w['nx']+(p.y-m.y)*w['nz']<.6*d: continue    # guarda la via
                if lato:
                    a,b=ln.interpolate(max(0,s-1)),ln.interpolate(min(ln.length,s+1)); cr=(b.x-a.x)*(m.y-a.y)-(b.y-a.y)*(m.x-a.x)
                    if (1 if cr>0 else -1)!=lato: c+=25
            if l<largo-.4: c+=3*(largo-l)
            if w['u']['pt']<3: c+=6*(3-w['u']['pt'])+2
            if w['u']['piani']<1 or w['u']['stile']=='baracca': c+=12
            if B is None or c<B[0]: B=(c,w,x,l,m)
    return B
out=[]; 
ancore()
for r in sorted(RIGHE,key=lambda r:(not r['sicuro'],not r['punto'],r['tipo'] not in LARGO)):
    B=cerca(r,r['insegna'] in SUL_PUNTO)
    if r['sicuro'] and (not B or B[0]>22): B=min((b for b in (B,cerca(r,True)) if b),key=lambda b:b[0],default=None)   # il punto vale piu' del nome della via
    if not B: print('SENZA POSTO',r['insegna'],r['via'],r['civico']); continue
    c,w,x,l,m=B; w['pieno'].append((x-l/2,x+l/2)); out.append(dict(n=r['insegna'],t=r['tipo'],s=r['sotto'],civ=r['civico'],via=r['via'],casa=w['u']['id'],muro=w['j'],x=round(x,2),l=round(l,2),p=[round(m.x+w['nx'],1),round(m.y+w['nz'],1)],r=round(math.atan2(w['nx'],w['nz']),3)))
    if c>22: print('lontano',round(c),r['insegna'],r['via'],r['civico'])
# negozi sui corpi aggiunti a mano nelle schede (la pianta non li conosce): casa, muro, x, punto davanti, verso
AMANO={'IL COCCHIERE':dict(casa=713,muro=1,x=7.1,l=1.8,p=[-133.6,-461.0],r=-0.05),'OTTICA DETTOLI':dict(x=2.6,p=[-92,306.8]),'F.LLI SCHIAVONE':dict(casa=1588,muro=6,x=3.35,l=5,p=[-109.9,218.6],r=-1.345),'CENTRO SCOMMESSE':dict(x=3.45,l=2.9,p=[-135.9,177.5]),'MACELLERIA MANISI PAOLO':dict(x=2.75,l=5,p=[-138.1,167.9]),'TABACCHI N. 1':dict(x=2.1,p=[-148.2,122.4]),'FACILE.IT STORE':dict(x=7.25,l=1.8,p=[-160.8,57.5]),'ALEPH CAFFÈ':dict(casa=432,muro=2,x=4.2,l=3.9,p=[-226.3,-248.3],r=1.714),'ENJOY FITNESS':dict(casa=9901,muro=3,x=4.1,l=3.4,p=[508.4,16.1],r=-1.386),'AMARCORD CAFFÈ':dict(casa=1532,muro=2,x=1.95,l=1,p=[-151.4,57.9],r=-1.35),'SALA GIOCHI':dict(casa=888,muro=3,x=2.5,l=1.25,p=[-213.1,-248.9],r=-1.596),'BRACERIA U MASSAFRES':dict(casa=1534,muro=3,x=3.2,l=4.4,p=[-103.4,43.9],r=-2.912),'PANIFICIO SANTA LUCIA':dict(casa=1539,muro=6,x=5.4,l=2.2,p=[-116.7,47.4],r=-2.911),'SAPORI & TRADIZIONI':dict(casa=1529,muro=6,x=5.8,l=3.2,p=[-61.8,34.4],r=-2.925),'LA STREGA':dict(casa=9405,muro=2,x=6.35,l=12.4,p=[-31.3,129.6],r=1.801),'DIPAR':dict(casa=1565,muro=7,x=8.05,l=3.6,p=[-29.3, 114.5],r=1.774),'BANCA POPOLARE PUGLIA E BASILICATA':dict(casa=449,muro=1,x=2.77,l=5.4,p=[-211.0,-167.2],r=1.788),'MURGIANO':dict(casa=454,muro=1,x=1.9,l=3.2,p=[-213.0,-176.1],r=1.787),'IL GUSTO':dict(casa=9403,muro=0,x=3.6,l=1.7,p=[-193.1,-85.1],r=1.795),'ABBIGLIAMENTO MARIANI':dict(casa=1827,muro=4,x=1.85,l=3.4,p=[-6.4,-231.3],r=0.015),'SALUMERIA DI PIERRO':dict(casa=1827,muro=6,x=4.0,l=4.4,p=[2.3,-230.7],r=-0.02),'OTTICA DETTOLI':dict(casa=1604,muro=2,x=4.9,l=5.6,p=[-91.6,309.1],r=-1.36),'AUTOSCUOLA DIVISIONE M':dict(casa=1904,muro=3,x=4.2,l=4.6,p=[-23.6,96.2],r=-1.34),'CASA DELLA SALUTE':dict(casa=2955,muro=3,x=4.9,l=3.2,p=[398.4,-208.0],r=-1.68),'CIN CIN':dict(casa=455,muro=1,x=6.25,l=4.2,p=[-216.0,-189.9],r=1.788),'LA VENEZIANA':dict(casa=9200,muro=3,x=5.9,l=3.2,p=[-223.6,-232.4],r=1.712)}
out=[a for a in out if a['n']!='GIACAR']  # e' lo stesso negozio di DOK: sul palazzo vero c'e' solo DOK Supermercati
for a in out: a.update(AMANO.get(a['n'],{}))
out.sort(key=lambda a:a['n']); f=open(QUI+'/../../app/mondo/attivita-dati.js','w',encoding='utf8'); f.write('// Scritto da strumenti/mondo/attivita.py: non si tocca a mano. n insegna, t tipo, s seconda riga, casa/muro della pianta, x centro dal bordo sinistro, l larghezza, p punto a 1 m dal muro, r verso della strada\nexport const ATTIVITA = [\n'+''.join('  '+json.dumps(a,ensure_ascii=False)+',\n' for a in out)+'];\n'); print(len(out),'attivita')
