"""Scrive i pacchetti del mondo in game/risorse/mondo/. Uso: esporta.py terreno|suolo|case|rete|verde (anche piu di uno)"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from comune import *; import pickle,shapely,zlib,base64,time
from shapely.strtree import STRtree
from collections import defaultdict
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../risorse/mondo/'); os.makedirs(OUT,exist_ok=True)
X0,Z0,S,NX,NZ=-1300.,-1500.,5.,561,841; T=120.; BASE=100. # maglia, pezzo da 120 m, quota zero del gioco
def scrivi(nome,vie,meta):
    TIP={'float32':'f32','int16':'i16','uint16':'u16','int8':'i8','uint8':'u8','uint32':'u32','int32':'i32'}; b=bytearray(); V={}
    for k,a in vie.items():
        a=np.ascontiguousarray(a); 
        while len(b)%4: b.append(0)
        V[k]={'t':TIP[str(a.dtype)],'o':len(b),'n':int(a.size)}; b+=a.tobytes()
    z=zlib.compressobj(9,zlib.DEFLATED,-15); z=z.compress(bytes(b))+z.flush(); s=json.dumps(dict(tipo='numeri',nome=nome,meta=meta,vie=V,compresso='deflate-raw',dati=base64.b64encode(z).decode()),ensure_ascii=False,default=lambda o:o.item(),separators=(',',':')); open(OUT+nome+'.tmp','w').write(s); os.replace(OUT+nome+'.tmp',OUT+nome+'.json'); print(nome,len(b)//1000,'KB ->',len(s)//1000,'KB',flush=True)
def delta(a): return np.diff(a.astype(np.int64),prepend=0).astype(np.int64)
def d32(a): return delta(np.asarray(a)).astype('int32')
def d16(a): return (delta(a)&0xffff).astype('uint16')
def terreno():
    d=np.load(LAV+'dtm.npz'); from gravina import rimodella; H=rimodella(d['H'].astype(float),X0,Z0,S)-BASE; h=np.round(H*100).astype(int); dd=h.copy(); dd[:,1:]-=h[:,:-1]; dd[1:,0]-=h[:-1,0]
    v=pickle.load(open(LAV+'verde.pkl','rb')); scrivi('terreno',dict(H=dd.astype('int16'),natura=v['raster'].astype('uint8')),dict(x0=X0,z0=Z0,passo=S,nx=NX,nz=NZ,base=BASE,classi=v['classi']))
CL=['asfalto','basole','cordolo','marciapiede','piazza','vialetto','sterrato','campo','prato','cemento','orto','natura','bordo']; RIAL={'cordolo','marciapiede','piazza'}; ALT=12
def suolo():
    global CL,RIAL; t0=time.time(); fin,BU,PO=pickle.load(open(LAV+'suolo.pkl','rb')); CL=CL[:-2]+[k for k in fin if '@' in k]+CL[-2:]; RIAL={k for k in CL if k.split('@')[0] in RIAL} # classi vestite dalle foto
    # tutte le mezze celle toccate da qualche poligono
    P=[];K=[]
    for k in CL[:-2]:
        for p in pezzi(fin[k]): P.append(p);K.append(k)
    for p in pezzi(BU): P.append(p);K.append('CASA')
    P=np.array(P,dtype=object); K=np.array(K)
    i,j=np.meshgrid(np.arange(NX-1),np.arange(NZ-1)); i=i.ravel();j=j.ravel(); x=X0+i*S;z=Z0+j*S
    cel=shapely.box(x,z,x+S,z+S); tr=STRtree(cel); q=tr.query(P,predicate='intersects'); tocc=np.unique(q[1]); toccata=np.zeros((NZ-1,NX-1),'uint8'); toccata[j[tocc],i[tocc]]=1
    xt,zt=x[tocc],z[tocc]; v=lambda a,b:np.stack([xt+a*S,zt+b*S],1); A=np.stack([v(0,0),v(0,1),v(1,1),v(0,0)],1);B=np.stack([v(0,0),v(1,1),v(1,0),v(0,0)],1) # diagonale 00-11
    mez=shapely.polygons(np.concatenate([A,B])); tm=STRtree(mez); print('mezze celle',len(mez),round(time.time()-t0,1),flush=True)
    # spezzo i poligoni grandi in riquadri di 40 m per andare veloci
    Q=[];KQ=[]
    for p,k in zip(P,K):
        b=p.bounds
        if (b[2]-b[0])*(b[3]-b[1])<3000: Q.append(p);KQ.append(k);continue
        gx=np.arange(math.floor(b[0]/40)*40,b[2],40);gz=np.arange(math.floor(b[1]/40)*40,b[3],40); bx=[box(a,c,a+40,c+40) for a in gx for c in gz]; shapely.prepare(p); bx=[c for c in bx if p.intersects(c)]; r=shapely.intersection(p,np.array(bx,dtype=object))
        for g in r:
            for y in pezzi(g): Q.append(y);KQ.append(k)
    Q=np.array(Q,dtype=object);KQ=np.array(KQ); qi,mi=tm.query(Q,predicate='intersects'); g=shapely.intersection(Q[qi],mez[mi]); ar=shapely.area(g); ok=ar>1e-4; g,mi,kq=g[ok],mi[ok],KQ[qi[ok]]; g=np.array([x if x.geom_type in('Polygon','MultiPolygon') else MultiPolygon(pezzi(x)) for x in g],dtype=object); print('pezzi',len(g),round(time.time()-t0,1),flush=True)
    # natura = mezza cella meno tutto il resto
    cop=defaultdict(float); 
    np.add.at(s:=np.zeros(len(mez)),mi,shapely.area(g)); resto=np.where(s<12.5-.02)[0]; per=defaultdict(list)
    for a,b in zip(mi,g): per[a].append(b)
    ng=[];nm=[]
    for r in resto:
        n=shapely.difference(mez[r],shapely.union_all(per[r],grid_size=.001),grid_size=.001) if r in per else mez[r]
        if n.area>.02: ng.append(n);nm.append(r)
    print('natura parziale',len(ng),round(time.time()-t0,1),flush=True)
    g=list(g)+ng; mi=np.concatenate([mi,nm]).astype(int); kq=list(kq)+['natura']*len(ng)
    # triangoli per pezzo di mondo
    nc=int(math.ceil(2800/T)); nr=int(math.ceil(4200/T)); CH=defaultdict(lambda:defaultdict(list)); cc=shapely.centroid(mez[mi]); cxs=((shapely.get_x(cc)-X0)//T).astype(int); czs=((shapely.get_y(cc)-Z0)//T).astype(int)
    import mapbox_earcut as ec
    ear=getattr(ec,'triangulate_float64')
    for G_,k,cx,cz in zip(g,kq,cxs,czs):
        if k=='CASA': continue
        for p in pezzi(G_):
            if p.area<.004: continue
            c=np.array(p.exterior.coords)[:-1]
            if len(c)==3 and not p.interiors: CH[cz*nc+cx][k].append(c[None]); continue
            r=[c]+[np.array(h.coords)[:-1] for h in p.interiors]; vv=np.concatenate(r); t=ear(vv,np.cumsum([len(a) for a in r]).astype('uint32')); CH[cz*nc+cx][k].append(vv[np.array(t).reshape(-1,3)])
    print('triangolato',round(time.time()-t0,1),flush=True)
    # bordo verticale dei rialzi
    rial=shapely.union_all([fin[k] for k in RIAL],grid_size=.01); bd=shapely.difference(rial.boundary,BU.buffer(.06)); seg=[]
    for l in (bd.geoms if hasattr(bd,'geoms') else [bd]): c=np.array(l.coords); seg+=[LineString([a,b]) for a,b in zip(c[:-1],c[1:]) if np.hypot(*(b-a))>.02]
    seg=np.array(seg,dtype=object); si,ti=tm.query(seg,predicate='intersects'); w=shapely.intersection(seg[si],mez[ti]); L_=shapely.length(w); ok=(L_>.01)&(shapely.get_type_id(w)==1); shapely.prepare(rial); visti=set(); nb=0
    cd=shapely.get_coordinates(w[ok]).reshape(-1,2,2); mm=cd.mean(1); d=cd[:,1]-cd[:,0]; ln=np.hypot(d[:,0],d[:,1])[:,None]; n=np.stack([d[:,1],-d[:,0]],1)/ln; dentro=shapely.contains_xy(rial,*(mm+n*.03).T); 
    for (a,b),n_in,mz in zip(cd,dentro,mm):
        key=(round(mz[0],2),round(mz[1],2))
        if key in visti: continue
        visti.add(key); 
        if n_in: a,b=b,a # normale verso fuori = (dz,-dx) di a->b
        cx,cz=int((mz[0]-X0)//T),int((mz[1]-Z0)//T); CH[cz*nc+cx]['bordo'].append((a,b)); nb+=1
    # scrittura
    VX=[];VZ=[];VY=[];IX=[];tab=[];nt=0
    for ch in sorted(CH):
        ox,oz=X0+(ch%nc)*T,Z0+(ch//nc)*T; dz={};vx=[];vz=[];vy=[];ix=[];fas=[]
        def vert(x,z,y,k):
            q=(min(65535,max(0,round((x-ox)*500))),min(65535,max(0,round((z-oz)*500))),y); kk=q+(k,)
            if kk not in dz: dz[kk]=len(vx);vx.append(q[0]);vz.append(q[1]);vy.append(q[2])
            return dz[kk]
        for ki,k in enumerate(CL):
            if k not in CH[ch]: continue
            s0=len(ix)
            if k=='bordo':
                for a,b in CH[ch][k]:
                    n=len(vx)
                    for (x,z),y in((a,0),(b,0),(b,ALT),(a,ALT)): vert(x,z,y,('b',n,y,x,z))
                    ix+=[n,n+1,n+2,n,n+2,n+3]
            else:
                y=ALT if k in RIAL else 0
                for tt in np.concatenate(CH[ch][k]):
                    a,b,c=tt; ar=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]); 
                    if abs(ar)<1e-4: continue
                    q=[vert(*p,y,ki) for p in ((a,c,b) if ar>0 else (a,b,c))]
                    if len(set(q))==3: ix+=q
            if len(ix)>s0: fas.append([ki,s0,len(ix)-s0])
        assert len(vx)<65536; tab.append([ch,sum(map(len,VX)),len(vx),sum(map(len,IX)),len(ix),fas]); VX.append(vx);VZ.append(vz);VY.append(vy);IX.append(d16(np.array(ix))); nt+=len(ix)//3
    print('pezzi mondo',len(tab),'triangoli',nt,'vertici',sum(map(len,VX)),'bordi',nb,round(time.time()-t0,1))
    fl=lambda l,t:np.concatenate([np.array(a,t) for a in l]); vx=np.concatenate([d16(np.array(a)) for a in VX]);vz=np.concatenate([d16(np.array(a)) for a in VZ])
    scrivi('suolo',dict(toccata=toccata.astype('uint8'),x=vx,z=vz,y=fl(VY,'uint8'),i=fl(IX,'uint16')),dict(classi=CL,rialzo=ALT/100,lato=T,nc=nc,nr=nr,pezzi=tab,scala=1/500))
STI=['antico','anni50','anni70','moderno','rurale','baracca','tettoia','capannone','serra']; TE=['piano','coppi','lamiera']; ZO=['storico','griglia','nuovo','sud','campagna']
def case():
    U=pickle.load(open(LAV+'case.pkl','rb')); T_=[];PX=[];PZ=[];LK=[];LY=[];vie=[];iv={}
    for u in U:
        F=u['fronti']; k0=len(PX)
        for (a,b,_),(k,y) in zip(F,u['lati']): PX.append(round(a[0]*50));PZ.append(round(a[1]*50));LK.append(k);LY.append(round((y-BASE)*50) if k else 0)
        n=u.get('via') or ''; 
        if n not in iv: iv[n]=len(vie);vie.append(n)
        T_.append([len(F),round((u['y']-BASE)*50),round((u['ymin']-BASE)*50),round(u['pt']*50),round(u.get('pi',3.1)*50),u['piani'],round(u['par']*50),STI.index(u['stile']),TE.index(u['tetto']),ZO.index(u['zona']),round(u['tinta']*255),int(bool(u.get('princ'))),iv[n]])
    T_=np.array(T_); scrivi('case',dict(t=np.concatenate([d16(c) for c in T_.T]),x=d32(PX),z=d32(PZ),k=np.array(LK,'uint8'),y=d16(np.array(LY))),dict(n=len(U),campi=['n','y','ymin','pt','pi','piani','par','stile','tetto','zona','tinta','princ','via'],stili=STI,tetti=TE,zone=ZO,vie=vie,scala=1/50))
def discesa(): # la strada che scende all'anfiteatro si ferma in cima, sotto si va a piedi: si corregge rete.json gia' scritto
    R=json.load(open(OUT+'rete.json')); D=lambda x,z:-215<x<-122 and -735<z<-690; pn=[R['pn'][i:i+2] for i in range(0,len(R['pn']),2)]; fuori=lambda m:[c for q in zip(m[::2],m[1::2]) if not D(*q) for c in q]
    for a in R['archi']: a[2]=fuori(a[2])
    R['nodi']=[[-122.4-(.8 if z<-712 else 0),-701.6] if D(x,z) else [x,z] for x,z in R['nodi']]; n0=len(R['pe']); R['pe']=[e for e in R['pe'] if not (D(*pn[e[0]]) or D(*pn[e[1]]))]; R['posti']=[q for q in R['posti'] if not D(q[0],q[1])]
    json.dump(R,open(OUT+'rete.json','w'),ensure_ascii=False,separators=(',',':')); print('discesa: marciapiedi tolti',n0-len(R['pe']))
def salvemini(): # Via Salvemini ha lo spartitraffico (zona-sv.js): una carreggiata per lato, larga 4 m. Si corregge rete.json gia' scritto
    R=json.load(open(OUT+'rete.json')); M=[(-120,185.5),(-108,182.9),(-96,180.4),(-84,177.7),(-75,175.5),(-60,171.95),(-48,169.4),(-36,166.75),(-24,164.15),(-18,162.9)]
    for a in R['archi']:
        if a[8]!='Via Gaetano Salvemini' or a[3]<9: continue
        A,B=R['nodi'][a[0]],R['nodi'][a[1]]; ov=B[0]<A[0]; s=-1 if ov else 1; x0,x1=sorted((A[0],B[0])); q=[[round(x+.21*2.7*s,2),round(z+.978*2.7*s,2)] for x,z in M if x0+4<x<x1-4]; q=q[::-1] if ov else q
        a[2]=[c for p in q for c in p]; a[3]=4; a[6]=0
    for a in R['archi']: # Via Salvo D'Acquisto: si passa a est dei posti auto e delle due aiuole
        if a[8].startswith('Via Salvo D'): a[2]=[203,45,203.2,65.6,203.5,95.7,204.8,124]; a[3]=5.2; a[6]=0
    json.dump(R,open(OUT+'rete.json','w'),ensure_ascii=False,separators=(',',':')); print('salvemini: corsie separate')
def rete():
    R=pickle.load(open(LAV+'rete.pkl','rb')); r=lambda v:round(float(v),2)
    json.dump(dict(nodi=R['nodi'],archi=[[a['a'],a['b'],[c for p in a['p'][1:-1] for c in p],a['c'],a['m'],a['ow'],a['so'],r(a['v']),a['n'],int(a['ponte']),a['k'][:3],a['cl'][:3]] for a in R['archi']],pn=[c for p in R['pn'] for c in p],pe=[[a,b,[c for p in (q[1:-1] if len(q)>2 else []) for c in p],t,i] for a,b,q,t,i in R['pe']],zebre=[[*a,*b,an,c] for a,b,an,c in R['zebre']],posti=R['posti']),open(OUT+'rete.json','w'),ensure_ascii=False,default=lambda o:o.item(),separators=(',',':')); print('rete',os.path.getsize(OUT+'rete.json')//1000,'KB')
def verde():
    v=pickle.load(open(LAV+'verde.pkl','rb')); SP=sorted({a[0] for a in v['alberi']}); W=[];pt=[]
    for t,h,l in v['muri']: W.append([t,round(h*100),len(l)]);pt+=l
    al=np.array([[SP.index(a[0]),a[1],a[2],a[3]] for a in v['alberi']]); o=np.lexsort((al[:,1],(al[:,2]//60))); al=al[o]; W=np.array(W);pt=np.array(pt)
    CO=['uliveto','vigneto','frutteto']; cp=[[CO.index(c),a,p1,p2,[q for p in pol for q in p]] for c,a,p1,p2,pol in v['campi']]
    scrivi('verde',dict(as_=al[:,0].astype('uint8'),ax=d32(np.round(al[:,1]*20).astype(int)),az=d32(np.round(al[:,2]*20).astype(int)),ag=np.round(al[:,3]*100).astype('uint8'),mt=W[:,0].astype('uint8'),mh=W[:,1].astype('uint8'),mn=W[:,2].astype('uint16'),mx=d32(np.round(pt[:,0]*20).astype(int)),mz=d32(np.round(pt[:,1]*20).astype(int))),dict(specie=SP,muri=['intonaco','secco','sostegno','rete','siepe'],colture=CO,campi=cp,ferrovia=v['ferrovia'],scala=1/20))
if __name__=='__main__':
    for a in sys.argv[1:]: globals()[a]()
