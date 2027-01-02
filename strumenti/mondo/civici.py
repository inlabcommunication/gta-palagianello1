# I numeri civici ufficiali di Palagianello, per la scelta della casa. Fonte: ANNCSU (Agenzia delle Entrate e Istat, dati aperti). Il Comune NON ha caricato le coordinate:
# si sa quali numeri ha ogni via, non dove stanno. Dove si conosce il capo della via (o il civico di un negozio messo al posto giusto) la posizione si stima, altrimenti no.
# python3 -I strumenti/mondo/civici.py [elenco.csv dell'archivio] scrive civici-tutti.json (i numeri di ogni via) e app/gioco/civici-dati.js
import re,sys,os,csv,json,math,collections; QUI=os.path.dirname(os.path.abspath(__file__)); BASE=QUI+'/../../'
TUTTI=QUI+'/civici-tutti.json'
D=json.load(open(QUI+'/pianta.json')); R=json.load(open(BASE+'risorse/mondo/rete.json'))
liscio=lambda t: re.sub(r'[^a-z0-9]','',t.lower().translate(str.maketrans('àèéìòù','aeeiou')))
nomi=sorted({u['via'] for u in D['case'] if u.get('via')}|{a[8] for a in R['archi'] if a[8]})
if len(sys.argv)>1:
    T=collections.defaultdict(set); per={liscio(n):n for n in nomi}; no=set()
    UG=json.load(open(QUI+'/civici-nomi.json',encoding='utf8')) if os.path.exists(QUI+'/civici-nomi.json') else {}
    for r in csv.DictReader(open(sys.argv[1],encoding='utf8')):
        o=r['odonimo'].replace('`',"'"); n=UG.get(o) or per.get(liscio(o))
        if not n: no.add(o); continue
        if r['civico']: T[n].add((int(r['civico']),re.sub('ZZZ','',r['esponente'].upper())))
    print('vie dell\'archivio senza via nel gioco:',sorted(no)); print('vie del gioco senza civici:',[n for n in nomi if n not in T])
    json.dump({k:[f'{a}{"/"+b if b else ""}' for a,b in sorted(v)] for k,v in sorted(T.items())},open(TUTTI,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':')); print(len(T),sum(map(len,T.values())))
# ---- dove dovrebbero stare: si spargono sul lato giusto (dispari a sinistra, pari a destra partendo dal capo) fra i punti sicuri
from shapely.geometry import LineString,Point; from shapely.ops import linemerge
T=json.load(open(TUTTI,encoding='utf8')); g=collections.defaultdict(list)
for a in R['archi']:
    if a[8]: p=a[2]; g[a[8]].append(LineString([R['nodi'][a[0]][:2],*zip(p[::2],p[1::2]),R['nodi'][a[1]][:2]]))
src=open(QUI+'/attivita.py',encoding='utf8').read(); i=src.index('CIVICI={'); j=src.index('RIGHE='); amb={}; exec(src[i:j],amb); CIVICI=amb['CIVICI']
RIGHE=list(csv.DictReader(open(QUI+'/attivita.csv',encoding='utf8'),delimiter=';')); P=lambda x,z:Point(x,z)
def linea(via,capo):
    q=linemerge(g[via]) if len(g[via])>1 else g[via][0]; L=list(q.geoms) if q.geom_type=='MultiLineString' else [q]; c=P(*capo)
    l=min(L,key=lambda l:min(P(*l.coords[0]).distance(c),P(*l.coords[-1]).distance(c))+(0 if l.length>40 else 50)); return l if P(*l.coords[0]).distance(c)<P(*l.coords[-1]).distance(c) else LineString(list(l.coords)[::-1])
M=[]
for u in D['case']:
    if u['stile'] in ('serra','tettoia'): continue
    n=len(u['p'])
    for j in range(n):
        if u['k'][j]!=3: continue
        a,b=u['p'][j],u['p'][(j+1)%n]
        if u['giro']>0: a,b=b,a
        L=math.dist(a,b)
        if L<2.3: continue
        dx,dz=(b[0]-a[0])/L,(b[1]-a[1])/L; M.append(dict(a=a,dx=dx,dz=dz,nx=-dz,nz=dx,L=L))
num=lambda s:int(s.split('/')[0]); out={}; prova=[]
for via,v in T.items():
    N=sorted({num(s) for s in v}); pos=None
    if via in CIVICI and g[via]:
        capo,A0,k,fila=CIVICI[via]; ln=linea(via,capo); G=[]
        for r in RIGHE:
            n=int(re.sub(r'\D.*','',r['civico']) or 0)
            if r['via']==via and r['sicuro'] and n>1:
                q=P(*map(float,r['punto'].split()))
                if ln.distance(q)<25: G.append((n,ln.project(q)))
        def stima(A,n):
            L=[x for x in N if fila or x%2==n%2]; rk=lambda n:sum(x<n for x in L)+.5; sl=-1 if fila or n%2 else 1; E=[]
            for w in M:
                m=P(w['a'][0]+w['dx']*w['L']/2,w['a'][1]+w['dz']*w['L']/2)
                if ln.distance(m)>14: continue
                s=ln.project(m); q=ln.interpolate(s); a,b=ln.interpolate(max(0,s-1)),ln.interpolate(min(ln.length,s+1)); cr=(b.x-a.x)*(m.y-a.y)-(b.y-a.y)*(m.x-a.x)
                if (q.x-m.x)*w['nx']+(q.y-m.y)*w['nz']>.6*ln.distance(m) and (cr>0)==(sl>0): E.append((s-w['L']/2,s+w['L']/2))
            E.sort(); s0,s1=(max(0,E[0][0]),E[0][1]) if E else (0,ln.length)
            for a,b in E:
                if a-s1>60: break
                s1=min(ln.length,max(s1,b))
            Q=sorted([(0,s0)]+[(rk(a),s) for a,s in A if a>1 and (fila or a%2==n%2 or len(A)<3)]+[(len(L),max(s1,A[-1][1]))]); x=min(rk(n),len(L))
            for (r0,a),(r1,b) in zip(Q,Q[1:]):
                if x<=r1 and r1>r0: return a+(b-a)*(x-r0)/(r1-r0),sl
            return s1,sl
        def catena(G):
            B=[(1,0)]
            for n,s in sorted(G)+[a for a in A0 if a[0]>1]:
                if all((n-m)*(s-v)>0 for m,v in B if m==1 or fila or m%2==n%2): B.append((n,s))
            return sorted(B)
        for n,s in G: # quanto si sbaglia? si toglie un negozio sicuro e si prova a indovinarlo
            if n in N: prova.append((via,n,round(abs(stima(catena([q for q in G if q[0]!=n]),n)[0]-s))))
        A=catena(G); pos=[]
        for n in N:
            s,sl=stima(A,n); s=max(.5,min(ln.length-.5,s)); q=ln.interpolate(s); a,b=ln.interpolate(s-.5),ln.interpolate(s+.5); l=math.hypot(b.x-a.x,b.y-a.y) or 1; pos+=[round(q.x-(b.y-a.y)/l*sl*6),round(q.y+(b.x-a.x)/l*sl*6)]
    out[via]=[v]+([pos] if pos else [])
for via in {p[0] for p in prova if p[2]>90}: out[via]=out[via][:1]; print('troppo incerta, niente posizione:',via)
print('vie con la posizione stimata:',sum(len(o)>1 for o in out.values()),'su',len(out)); e=sorted(p[2] for p in prova); print('prova coi negozi sicuri: errore in metri',e,sorted(prova,key=lambda p:-p[2])[:8])
righe=',\n'.join(f'  {json.dumps(k,ensure_ascii=False)}: [{json.dumps(" ".join(o[0]),ensure_ascii=False)}{", "+json.dumps(o[1],separators=(",",":")) if len(o)>1 else ""}]' for k,o in sorted(out.items()))
open(BASE+'app/gioco/civici-dati.js','w',encoding='utf8').write('// Fatto da strumenti/mondo/civici.py: non si tocca a mano. via -> [i numeri civici ufficiali, x z stimati di ogni numero senza lettera (se si sa da che parte comincia la via)]. Fonte: ANNCSU, Agenzia delle Entrate e Istat.\nexport const CIVICI = {\n'+righe+'\n};\n')
