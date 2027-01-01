# Tabella dei mezzi: per ognuno la fonte, le regole pezzo -> materiale/nodo e i lavori speciali. Letta da mezzi_fai.py. y negativa = davanti.
ROSSI=['#b01217','#8d0f14']; COMUNI=['#e9e8e4','#c9ccce','#8f9498','#3c4247','#17191c','#7d1519','#1f3b63','#5d7f97','#4b5a45','#c8b98f']
con=lambda **k:(lambda p:np.all([(np.array([bool(re.search(v,str(x))) for x in getattr(p,n)]) if n!='ob' else np.array([bool(re.search(v,x)) for x in p.nob]+[False])[p.ob]) for n,v in k.items()],0))

def magg_prima(p):
    c=p.v[p.f].mean(1); O=lambda n:np.array([x==n for x in p.nob])[p.ob]; Y=-.415; b=O('Object_27'); q4=O('Object_4')
    k=(b|q4)&(p.hi[p.cp][:,2]>1.35)                                   # fianchi, tetto, cornici: via tutto dietro il parabrezza e sopra la cintura
    p=taglia(p,k,(0,Y,1),(0,1,0)); O=lambda n:np.array([x==n for x in p.nob])[p.ob]; k=(O('Object_27')|O('Object_4'))&(p.hi[p.cp][:,2]>1.35)
    p=taglia(p,k&(p.v[p.f].mean(1)[:,1]>Y),(0,0,1.035),(0,0,1)); O=lambda n:np.array([x==n for x in p.nob])[p.ob]; c=p.v[p.f].mean(1); k=(O('Object_27')|O('Object_4'))&(p.hi[p.cp][:,2]>1.35)
    tetto=k&O('Object_27')&(c[:,1]<=Y)&(c[:,2]>1.05); via=k&(c[:,1]>Y)&(c[:,2]>1.035)
    # arco del parabrezza: lati liberi sul taglio, ordinati da un fianco all'altro
    V=p.v[np.unique(p.f[tetto])]; V=V[np.abs(V[:,1]-Y)<.004]; V=V[V[:,2]>1.2]; V=V[np.argsort(V[:,0])]; x=np.linspace(-1,1,25)*np.abs(V[:,0]).max(); z=np.array([V[np.argmin(np.abs(V[:,0]-a)),2] for a in x]); z=(z+z[::-1])/2; z=np.convolve(np.pad(z,2,'edge'),np.ones(5)/5,'valid')
    # montanti e traversa: pelle interna nera
    d=p.prendi(tetto); d.f=d.f[:,::-1]; d.uv=d.uv[:,::-1]; d.nn=-d.nn[:,::-1]; V2=d.v.copy(); us=np.unique(d.f); nv=np.zeros_like(V2); np.add.at(nv,d.f.ravel(),d.nn.reshape(-1,3)); nv/=np.linalg.norm(nv,axis=1,keepdims=True)+1e-9; V2[us]+=nv[us]*.022; d.v=V2; d.d=np.full(len(d.f),'plastica',object)
    p=unisci([p.prendi(~via),d,tubo(p,[(a,Y+.004,b-.014) for a,b in zip(x,z)],[(math.cos(t)*.020,math.sin(t)*.017) for t in np.arange(8)*math.pi/4],'plastica',ang=60)])
    return p
def magg_dopo(p):
    # capote ripiegata dietro i sedili, bordo dell'abitacolo, tappeti, leva, targhe
    # la coda e' alta 1.03 a y 1.6 e si stringe: la via segue il bordo
    pt=[(.735,.62),(.735,.86),(.715,1.10),(.655,1.31),(.53,1.455),(.34,1.53),(.14,1.555)]; pt=pt+[(-x,y) for x,y in pt[::-1]]; pt=np.array(pt); via=[(x*.90,y*.985,1.078+.012*math.cos(i)*0) for i,(x,y) in enumerate(pt)]
    L=[p,capote(p,via,.21,.165)]
    # cinghia e bottoni della capote, fregio lungo la cintura
    for x in (-.33,.33): L.append(tubo(p,[(x,1.40,1.05),(x,1.42,1.158),(x,1.52,1.170),(x,1.615,1.12),(x,1.62,1.03)],[(-.016,-.003),(.016,-.003),(.016,.003),(-.016,.003)],'plastica',ang=70,su=(1,0,0)))
    # la guarnizione dei vetri segue la portiera; il fianchetto davanti resta alla carrozzeria
    gu=lambda p:(p.d=='plastica')&(p.nd=='corpo')&(np.abs(p.v[p.f].mean(1)[:,0])>.6)&(p.v[p.f].max(1)[:,2]<1.13)&(p.v[p.f].min(1)[:,2]>.93)
    for y in(-.77,.408): p=taglia(p,gu(p),(0,y,0),(0,1,0),lambda a,b:True)
    c=p.v[p.f].mean(1); k=gu(p)&(c[:,1]>-.77)&(c[:,1]<.408); p.nd=p.nd.copy(); p.nd[k]=np.where(c[k,0]>0,'porta_as','porta_ad')
    p.nd[(p.d=='pelle')&np.isin(p.nd,('porta_as','porta_ad'))]='corpo'; j=(p.d=='vernice')&(p.nd=='corpo')&(c[:,1]>-.77)&(c[:,1]<.4)&(np.abs(c[:,0])>.7)&(c[:,2]>1)&(c[:,2]<1.04); p.nd[j]=np.where(c[j,0]>0,'porta_as','porta_ad')
    p.nd[(p.d=='interni')&np.isin(p.nd,('porta_as','porta_ad'))&(c[:,1]<-.60)&(np.abs(c[:,0])<.735)&(c[:,2]<.79)]='corpo'
    L[0]=p
    for x in (-.37,.37): L.append(scatola(p,(x,-.30,.302),(.21,.26,.008),'tappeto',smusso=.006)); L.append(scatola(p,(x,.68,.345),(.20,.14,.008),'tappeto',smusso=.006))
    # profilo morbido sulla cintura, dal montante alla capote
    for e in (1,-1): L.append(tubo(p,[(e*.755,y,1.036) for y in(.415,.55,.70,.85,1.0)],cerchio(.017,8,.8),'plastica',ang=70)); L.append(tubo(p,[(e*.755,y,1.036) for y in(-.76,-.45,-.1,.2,.405)],cerchio(.017,8,.8),'plastica','porta_as' if e>0 else 'porta_ad',ang=70))
    L+=[targa(p,-2.079,.575,True),targa(p,2.070,.61,False)]; return unisci(L)
TAB={
'maggiolina':dict(uid='4bd4',L=4.13,nome='Maggiolina Cabrio',rarita='speciale',tinte=['#a80c12'],massa=1330,capote=True,dsed=.52,scarico=(-.5,.27),cintura=1.03,alto_m=1.49,
  R=[('togli','corpo',dict(ob=r'^Object_(3|16|10x|18|17|19)$',c=lambda c:~((np.abs(c[:,0])<.13)&(c[:,1]<-.5)&(c[:,2]>1.36)))),
     ('togli','corpo',dict(ob=r'^Object_5$',box=(-.8,.8,.4,1.7,1,1.5))),('togli','corpo',dict(ob='^Object_5$',box=(.6,.8,-.7,.3,1,1.5))),('vetro','corpo',dict(ob='^Object_5$')),
     ('togli','corpo',dict(ob='^Object_2$',box=(-.6,.6,-.5,.8,1.4,1.6))),('togli','corpo',dict(ob='^Object_4$',box=(-.6,.6,.7,1.7,1,1.5))),('togli','corpo',dict(ob='^Object_27$',box=(-.65,.65,-.6,.9,1.4,1.6))),('togli','corpo',dict(ob='^Object_23$',box=(-.1,.1,.5,1,1.5,1.8))),('togli','corpo',dict(ob='^Object_23$',box=(-.3,.3,-2.1,-2,.5,.7))),
     ('cerchio','ruota',dict(ob='^Object_26$')),('gomma','ruota',dict(ob='^Object_25$')),('cromo','ruota',dict(ob='^Object_15$',box=(.85,.95,-1.4,1.4,.3,.42))),('cerchio','corpo',dict(ob='^Object_15$')),
     ('vernice','porta',dict(ob='^Object_27$',box=(.70,.95,-.80,.43,.36,1.0),min=300)),('vernice','porta',dict(ob='^Object_27$',box=(.70,.95,.1,.4,.8,1.0))),('vernice','porta',dict(ob='^Object_27$',box=(.75,.96,-.9,-.6,1.0,1.2),min=300)),
     ('specchio','porta',dict(ob='^Object_24$',box=(.75,.96,-.8,-.5,1,1.2))),('specchio','corpo',dict(ob='^Object_24$')),('plastica','porta',dict(ob='^Object_23$',box=(.7,.9,-.8,-.6,1,1.1))),('cromo','porta',dict(ob='^Object_14$')),
     ('pelle','corpo',dict(ob='^Object_22$')),('plastica','volante',dict(ob='^Object_23$',box=(.2,.6,-.85,-.55,.7,1.1),due=0)),('fondo','corpo',dict(ob='^Object_2$')),('interni','corpo',dict(ob='^Object_21$')),
     ('luci_ant','corpo',dict(ob='^Object_9$',min=60)),('freccia','corpo',dict(ob='^Object_9$')),('luci_ant','corpo',dict(ob='^Object_8$',max=20)),('luci_ant','corpo',dict(ob='^Object_(7|8)$')),('freccia','corpo',dict(ob='^Object_(10|12)$')),('luci_post','corpo',dict(ob='^Object_13$')),('luci_post','corpo',dict(ob='^Object_11$')),('freccia','corpo',dict(ob='^Object_6$')),('plastica','corpo',dict(ob='^Object_(4|20|23)$')),('vernice','corpo',dict(ob='^Object_27$'))],
  prima=magg_prima,dopo=magg_dopo,bordo=.06,bordofin=lambda a:a[2]<.99,
  porta=[(-.785,.36),(.408,.36),(.408,1.06),(-.60,1.06),(-.785,.98)],xest=9,xint=.60,riduci=[(con(ob='^Object_22$'),.24),(con(ob='^Object_26$'),.2),(con(ob='^Object_25$'),.45),(con(ob='^Object_15$'),.5),(con(ob='^Object_23$'),.22),(con(ob='^Object_27$'),.55)],
  volante=((.395,-.665,.925),-27),rvol=.185,campioni={'pelle':(2,(.50,.36,.23),0,.55,.08),'interni':(1,(.050,.047,.045),0,.8,.15)}),
}

# ---- attrezzi per i modelli con la vernice nella texture
def campiona(p,b):
    """colore medio (0..1, come nel file) di ogni triangolo nella texture b"""
    H,W=b.shape[:2]; r=0
    for w in ((1/3,1/3,1/3),(.7,.15,.15),(.15,.7,.15),(.15,.15,.7)): u=(p.uv*np.array(w)[None,:,None]).sum(1)%1; r=r+b[np.minimum(((1-u[:,1])*H).astype(int),H-1),np.minimum((u[:,0]*W).astype(int),W-1),:3]
    return r/4
def tappa(b,*R):
    """copre una scritta o uno stemma con il colore che le sta intorno"""
    for x0,y0,x1,y1 in R: z=np.concatenate([b[y0-2:y0,x0:x1].reshape(-1,b.shape[2]),b[y1:y1+2,x0:x1].reshape(-1,b.shape[2])]); b[y0:y1,x0:x1]=np.median(z,0)
    return b
VERDE=lambda c:liscio(c[...,1]/(np.maximum(c[...,0],c[...,2])+.02),1.12,1.35)*(c[...,1]>.08)
GIALLO=lambda c:liscio((c[...,0]-c[...,2])/(c[...,0]+.02),.45,.65)*(c[...,0]>.25)
CHIARO=lambda c:liscio(c.min(-1),.45,.6)*(np.ptp(c,axis=-1)<.12)
def vernicetex(m,cosa,lato=1024,nrm=True,forza=.7,copri=None,sporco=0):
    def f(IM):
        b=IM[m]['base'].copy(); b=copri(b) if copri else b; a=neutra(b,cosa)
        if sporco: u=b[...,:3]; g=((np.ptp(u,axis=-1)<.17)&(u.max(-1)<.62))|(cosa(u)>.3); a[...,:3]=np.where(g[...,None],np.maximum(a[...,:3].max(-1,keepdims=True),sporco),a[...,:3])
        r={'c':scrivi('vernice_c',ridim(a,lato,lato),True),'f':forza}
        if nrm and 'nrm' in IM[m]: r['n']=scrivi('vernice_n',ridim(IM[m]['nrm'],512,512),False)
        return r
    return f
def vetrata(p,corners,n=5,bombata=.03,nodo='corpo',dest='vetro',aggancia=.16):
    """vetro curvo fra quattro angoli (basso-sx, basso-dx, alto-dx, alto-sx visti da fuori), agganciati alla lamiera piu vicina"""
    V=p.v[np.unique(p.f[p.d=='vernice'])]; C=[]
    for c in corners: c=np.array(c,float); d=np.linalg.norm(V-c,axis=1); C.append(V[d.argmin()] if d.min()<aggancia else c)
    a,b,c,d=C; N=np.cross(b-a,d-a); N/=np.linalg.norm(N); G=[]
    for i in range(n+1):
        for j in range(n+1): u,v=i/n,j/n; q=(a*(1-u)+b*u)*(1-v)+(d*(1-u)+c*u)*v; G.append(q+N*(bombata*4*u*(1-u)*(.6+.4*4*v*(1-v))-.006))
    return nuovo(p,G,quadri([(i*(n+1)+j,(i+1)*(n+1)+j,(i+1)*(n+1)+j+1,i*(n+1)+j+1) for i in range(n) for j in range(n)]),dest,nodo,80)
def innesta(p,uid,giro,L,scegli,sposta,scala=(1,1,1)):
    q=carica(uid,giro,L); q=q.prendi(np.array([bool(re.search(scegli,x)) for x in q.nob])[q.ob]); q.v=q.v*np.array(scala)+np.array(sposta); q.ob=q.ob+len(p.nob); q.ma=q.ma+len(p.nma); q.cp=q.cp+len(p.lo); q.d=np.full(len(q.f),'plastica',object); q.nd=np.full(len(q.f),'corpo',object)
    nob,nma=p.nob+q.nob,p.nma+q.nma; r=unisci([p,q]); r.nob,r.nma=nob,nma; C=q.cp.max()+1; lo=np.full((C+1,3),0.); hi=lo.copy(); lo[:len(p.lo)]=p.lo; hi[:len(p.hi)]=p.hi; r.lo,r.hi=lo,hi; return r
def nomeob(p,rx): return np.array([bool(re.search(rx,x)) for x in p.nob]+[False])[p.ob]

# ---- le rare
def sport_prima(p):
    k=nomeob(p,'Game_Porsche911_0'); c=campiona(p,IMG['Porsche911']['base']); G=(VERDE(c)>.45)|(c[:,1]>c[:,0]*1.04)&(c[:,1]>c[:,2]*1.04)&(c.max(1)>.1); y=p.v[p.f].mean(1)
    dentro=np.isin(p.cp,[i for i in range(len(p.lo)) if p.lo[i][0]>-.74 and p.hi[i][0]<.74 and p.lo[i][1]>-.9 and p.hi[i][1]<1.4 and p.lo[i][2]>.3 and p.hi[i][2]<1.31])
    p=cambia(p,k,'img:Porsche911'); p=cambia(p,k&dentro,'int:Porsche911'); p=cambia(p,k&G&~dentro,'vernice'); p=cambia(p,k&(c[:,0]>.35)&(c[:,1]<.25*c[:,0]+.03)&(y[:,1]>1.8),'luci_post:Porsche911'); return p
def toro_prima(p):
    k=nomeob(p,'^Body'); c=campiona(p,IMG['Lamborginhi_base_phong']['base']); G=GIALLO(c)>.45; y=p.v[p.f].mean(1); T=':Lamborginhi_base_phong'
    dentro=np.isin(p.cp,[i for i in range(len(p.lo)) if p.lo[i][0]>-.80 and p.hi[i][0]<.80 and p.lo[i][1]>-1.15 and p.hi[i][1]<.75 and p.lo[i][2]>.12])
    p=cambia(p,k,'img'+T); p=cambia(p,k&dentro,'int'+T); p=cambia(p,k&G,'vernice'); p=cambia(p,k&(c.min(1)>.62)&(y[:,1]<-1.2),'luci_ant'+T); p=cambia(p,k&(c[:,0]>.25)&(c[:,1]<.4*c[:,0])&(y[:,1]>1.6),'luci_post'+T); return p
aggiungi=lambda *T:(lambda p:unisci([p]+[targa(p,*t) for t in T]))
ORIG=('interni','pelle')
TAB['sportiva']=dict(incvol=8,uid='e5d5',L=4.24,nome='Stoccarda Turbo',rarita='rarissima',tinte=['#c9ccd0','#9b0f14','#173a26','#d8d2c2','#1d2f4f'],massa=1080,cintura=.86,scarico=(.5,.33),
  R=[('luci_ant','corpo',dict(ob='Windows',box=(-.75,.75,-2,-1.8,.5,.85),due=0)),('luci_ant','corpo',dict(ob='Windows',box=(.45,.75,-2,-1.8,.5,.85))),('vetro','corpo',dict(ob='Windows')),('img:Porsche911','ruota',dict(ob='Wheel')),
     ('int:Porsche911','volante',dict(ob='Game_Porsche911_0',box=(.10,.53,-.68,-.30,.55,.96),due=0,min=500,max=520)),('togli','corpo',dict(ob='Game',box=(-.25,.25,-2.13,-2.07,.28,.43))),('img:Porsche911','corpo',{})],
  tex={'Porsche911':(0,0,1024,896)},ritocca={'Porsche911':lambda b:tappa(b,(882,918,1012,953),(872,976,1014,1016))},vtex=vernicetex('Porsche911',VERDE,sporco=.80,copri=lambda b:tappa(b,(650,906,744,938),(676,880,712,902),(922,478,950,505))),
  prima=sport_prima,dopo=aggiungi((-2.128,.37,True),(2.085,.505,False,0,.50,-12)),riduci=[(lambda p:nomeob(p,'Wheel'),.6),(lambda p:np.array([str(d).startswith('i') for d in p.d])&nomeob(p,'Game'),.62)],
  porta=[(-.645,.861),(-.707,.781),(-.728,.658),(-.728,.552),(-.719,.313),(.318,.318),(.389,.375),(.459,.507),(.521,.702),(.548,.861),(.64,1.152),(.52,1.205),(.3,1.222),(-.07,1.232),(-.19,1.150),(-.43,.89)],xest=.50,xint=.60,vern=(.0,.2))
TAB['toro']=dict(uid='888e',L=4.84,nome='Toro Furioso',rarita='rarissima',tinte=['#f2a900','#3e8f1f','#e2570f','#e8e8e6','#1a1b1d'],massa=1575,cintura=.8,cabina=(-.9,1.0),scarico=(0,.33),alto_m=1.14,
  R=[('togli','corpo',dict(ob='^Glass',box=(-1,1,-2.5,-1.3,.3,.9))),('vetro','corpo',dict(ob='^Glass')),('img:Lamborginhi_base_phong','ruota',dict(ob='^Wheel')),('int:Lamborginhi_base_phong','volante',dict(ob='^Body',box=(.25,.65,-.70,-.5,.5,.95),due=0,min=150)),('img:Lamborginhi_base_phong','corpo',{})],
  tex={'Lamborginhi_base_phong':(0,0,1024,896)},mr=0,mrtex={'Lamborginhi_base_phong':(.1,.42)},vtex=vernicetex('Lamborginhi_base_phong',GIALLO,nrm=False,copri=lambda b:tappa(b,(232,956,262,986))),prima=toro_prima,dopo=aggiungi((-2.425,.235,True),(2.23,.50,False)),
  porta=[(-.877,.6375),(-.807,.27),(.272,.305),(.4336,.819),(.383,.875),(.282,.869),(.298,1.05),(-.08,1.075),(-.403,1.055),(-.706,.945),(-1.06,.80),(-.877,.748)],xest=.55,xint=.62,vern=(.0,.18),dsed=.52)

# ---- il traffico di paese
def util_prima(p): return p
B='T188S_ucb_bottom'
TAB['utilitaria']=dict(uid='f57b',giro=90,L=3.84,nome='Virgola',tinte=COMUNI,massa=930,cintura=.85,scarico=(.42,.2),
  R=[('togli','corpo',dict(ob='^(brakes|headlight_glass|suspension)')),('gomma','ruota',dict(ob='^tire',c=lambda c:c[:,0]>99)),('img:T188S_tier_1t','ruota',dict(ob='^tire')),('cerchio','ruota',dict(ob='^rim')),('int:T188S_ucb_interior','volante',dict(ob='^interior',box=(.15,.6,-.62,-.38,.55,1.0),due=0,min=60,max=90)),
     ('vetro','porta',dict(ob='^door_glass')),('vernice','porta',dict(ob='^(door|sidemirror)',ma='body')),('int:T188S_ucb_interior','porta',dict(ob='^door_interior')),('img:'+B,'porta',dict(ob='^door_trim')),('specchio','porta',dict(ob='^sidemirror_glass')),
     ('luci_ant:T188S_headlights','corpo',dict(ob='^headlight')),('luci_post:T188S_backlights','corpo',dict(ob='^backlights')),('cromo','corpo',dict(ob='^exhaust')),('int:T188S_ucb_interior','corpo',dict(ma='interior')),('img:T188S_ucb_grill','corpo',dict(ma='grill')),('img:'+B,'corpo',dict(ma='bottom')),('vetro','corpo',dict(ma='glass$')),('vetroscuro','corpo',dict(ma='glassrim')),('vernice','corpo',dict(ma='body'))],
  tex={B:(0,0,512,512),'T188S_ucb_interior':(512,0,512,512),'T188S_tier_1t':(0,512,384,384),'T188S_backlights':(384,512,256,256),'T188S_headlights':(640,512,256,256),'T188S_ucb_grill':(384,768,256,128)},mrtex={B:(0,.62),'T188S_ucb_interior':(0,.8),'T188S_tier_1t':(0,.88),'T188S_backlights':(0,.2),'T188S_headlights':(.1,.2),'T188S_ucb_grill':(.2,.5)},
  ritocca={'T188S_headlights':lambda b:np.clip(b*2.1+.03,0,1),'T188S_backlights':lambda b:np.clip(b*np.array([1.75,1.3,1.3,1]),0,1)},riduci=[(lambda p:nomeob(p,'^rim'),.42),(lambda p:nomeob(p,'^exhaust'),.4)],dopo=aggiungi((-1.925,.36,True),(1.922,.40,False)),bordo=0)
def clas_media(p):
    k=nomeob(p,'MODERNHATCH_body')&~nomeob(p,'^wheel'); c=campiona(p,IMG['MODERNHATCH_body']['base']); y=p.v[p.f].mean(1)[:,1]; W=(c.min(1)>.42); lam=nomeob(p,'^headlights'); p=cambia(p,k&W&~lam,'vernice'); p=cambia(p,k&(c[:,0]>.12)&(c[:,1]<.55*c[:,0])&(y>1.4),'luci_post:MODERNHATCH_body'); p=cambia(p,lam,'luci_ant:MODERNHATCH_body'); return p
MB,MI='img:MODERNHATCH_body','int:MODERNHATCH_INTERIOR'
TAB['media']=dict(uid='055f',giro=90,L=4.10,nome='Sestante',tinte=['#e9e8e4','#a9adb0','#33383d','#6d1417','#27476b','#8b9099'],massa=1250,cintura=1.02,scarico=(.5,.25),
  R=[('togli','corpo',dict(ob='^headlights_GLASS')),(MB,'ruota',dict(ob='^wheel')),(MI,'volante',dict(ob='INTERIOR',box=(.15,.6,-.52,-.28,.78,1.2),due=0,min=300)),('vetro','porta',dict(ob='^door_f._GLASS')),(MI,'porta',dict(ob='^door_f._.*INTERIOR')),(MB,'porta',dict(ob='^door_f')),('vetro','corpo',dict(ob='GLASS')),(MI,'corpo',dict(ob='INTERIOR')),(MB,'corpo',{})],
  tex={'MODERNHATCH_body':(0,0,512,896),'MODERNHATCH_INTERIOR':(512,0,512,512)},ritocca={'MODERNHATCH_body':lambda b:b},vtex=vernicetex('MODERNHATCH_body',CHIARO,512,forza=.6),prima=clas_media,dopo=aggiungi((-2.065,.42,True),(1.985,.80,False)),bordo=0)
CB,CI='img:UCB_BOTTOM','int:GEN4DR_INTERIOR'
TAB['cittadina']=dict(uid='122a',giro=90,L=3.76,nome='Grillo',tinte=COMUNI,massa=900,cintura=.87,scarico=(.4,.24),ruota='ps',
  R=[('togli','corpo',dict(ob='^(Engine|Suspension|Numberplate|Hood_badge|Trunkdoor_badges|Hood_inner)')),('img:RB3_StampedEuro_chrome','ruota',dict(ob='^Wheel_R')),('gomma','ruota',dict(ob='^Wheel_F')),(CI,'volante',dict(ob='^Steering')),
     ('vetro','porta',dict(ob='^Door_Glass')),('vernice','porta',dict(ob='^Door_F._body')),(CB,'porta',dict(ob='^Door_inner')),(CI,'porta',dict(ob='^Doorcard')),('luci_ant:krmlgtbdy85_headlights','corpo',dict(ob='^Headlights_glass')),('luci_post:krmlgtbdy85_headlights','corpo',dict(ob='^Taillights_glass')),('vetro','corpo',dict(ma='GLASS')),(CI,'corpo',dict(ma='INTERIOR')),('vernice','corpo',dict(ma='^body')),(CB,'corpo',{})],
  tex={'UCB_BOTTOM':(0,0,512,512),'GEN4DR_INTERIOR':(512,0,512,512),'RB3_StampedEuro_chrome':(0,512,384,384),'krmlgtbdy85_headlights':(384,512,256,256)},ritocca={'krmlgtbdy85_headlights':lambda b:np.clip(b*1.35,0,1)},riduci=[(lambda p:nomeob(p,'^(Seats|Exhaust|Bottom)'),.6)],dopo=aggiungi((-1.888,.41,True),(1.79,.745,False)),bordo=0)
def sedili(p):
    k=nomeob(p,'^interior'); s=np.isin(p.cp,[i for i in range(len(p.lo)) if max(abs(p.lo[i][0]),abs(p.hi[i][0]))<.71 and p.lo[i][1]>-.62 and p.hi[i][1]<1.45 and p.hi[i][2]<1.40 and p.hi[i][2]-p.lo[i][2]>.05]); return cambia(p,k&s&(p.nd=='corpo'),'pelle')
STOFFA={'pelle':(2,(.085,.085,.09),0,.9,.35),'interni':(1,(.036,.036,.038),0,.8,.2)}
SB='img:dust_bottom'
TAB['suv']=dict(incvol=28,uid='2866',giro=90,L=4.34,nome='Murgia',tinte=['#e6e5e1','#6b5a41','#3a3f3c','#8f9498','#17191c','#5a1a16'],massa=1290,cintura=1.05,scarico=(-.45,.3),campioni=STOFFA,
  R=[('cerchio','ruota',dict(ob='^wheels_dust')),('img:WX220_tier_1t','ruota',dict(ob='^wheels_WX')),('plastica','volante',dict(ob='^interior',box=(.2,.62,-.95,-.5,.8,1.2),due=0,max=100)),('vetro','corpo',dict(ob='^glass_dust',box=(-.8,.8,-1.4,2.1,.95,1.6))),('togli','corpo',dict(ob='^glass_dust')),('vetroscuro','corpo',dict(ob='^glass_rim_dust_glass')),('interni','corpo',dict(ma='void')),('vernice','corpo',dict(ma='body')),('luci_ant:dust_headlights','corpo',dict(ma='headlights',box=(-1,1,-2.3,0,0,2))),('luci_post:dust_headlights','corpo',dict(ma='headlights')),(SB,'corpo',{})],
  tex={'dust_bottom':(0,0,512,512),'dust_headlights':(512,0,512,512),'WX220_tier_1t':(0,512,384,384)},mrtex={'dust_bottom':(0,.6),'dust_headlights':(.1,.2),'WX220_tier_1t':(0,.88)},ritocca={'dust_headlights':lambda b:np.clip(b*1.4,0,1)},prima=sedili,
  porta=[(-.882,1.109),(-.937,.72),(-.889,.384),(-.834,.355),(.109,.359),(.128,.887),(.205,1.45),(-.16,1.455),(-.41,1.375)],xest=.5,xint=.70,riduci=[(lambda p:nomeob(p,'^bottom'),.75),(lambda p:p.nd=='ruota',.75)],dopo=aggiungi((-2.20,.56,True),(2.165,.87,False)))
BB='img:solar_bottom'
def livrea(p):
    k=p.d=='vernice'; q=p.v[p.f[k]]; s=np.sign(q[...,0].mean(1))[:,None]; p.uv=p.uv.copy(); p.uv[k]=np.stack([.5+s*q[...,1]/4.9,q[...,2]/2.45],-1); return p
def gazzella(p):
    p=livrea(p); L=[p]; z=1.525
    L.append(scatola(p,(0,-.02,z+.012),(.50,.13,.018),'plastica','lampeggianti',.012))
    for e in(1,-1): L.append(scatola(p,(e*.335,-.02,z+.075),(.155,.115,.052),'lampeggiante','lampeggianti',.03)); L.append(tubo(p,[(e*.42,-.02,z-.04),(e*.42,-.02,z+.02)],cerchio(.02,8),'plastica','lampeggianti',su=(1,0,0)))
    L.append(scatola(p,(0,-.02,z+.055),(.165,.10,.032),'bianco','lampeggianti',.02)); L+=[targa(p,-2.325,.47,True),targa(p,2.315,.62,False)]; return unisci(L)
TAB['carabinieri']=dict(incvol=28,uid='7fd6',giro=90,L=4.62,nome='Gazzella',rarita='servizio',tinte=[],massa=1450,cintura=.98,scarico=(-.5,.25),campioni={**STOFFA,'extra':(15,(.02,.10,.75),0,.15,0)},
  R=[('cerchio','ruota',dict(ob='^wheels_solar_bottom')),('img:solar_tier','ruota',dict(ob='^wheels_solar_tier')),('plastica','volante',dict(ob='^interior',box=(.25,.65,-.9,-.45,.8,1.2),due=0,max=100)),('vetro','corpo',dict(ob='^glass_solar')),('togli','corpo',dict(ma='solar_glass$')),('vetroscuro','corpo',dict(ma='glass_rim')),('interni','corpo',dict(ma='void')),('vernice','corpo',dict(ma='body')),('luci_ant:solar_headlights','corpo',dict(ma='headlights',box=(-1,1,-2.4,0,.4,2))),('luci_ant','corpo',dict(ob='07 - Default')),('luci_post:solar_headlights','corpo',dict(ob='^stoplights_solar_headlights')),(BB,'corpo',{})],
  tex={'solar_bottom':(0,0,512,512),'solar_headlights':(512,0,512,512),'solar_tier':(0,512,384,384)},mrtex={'solar_bottom':(0,.6),'solar_headlights':(.1,.2),'solar_tier':(0,.88)},ritocca={'solar_headlights':lambda b:np.clip(b*1.4,0,1)},prima=sedili,vtex=lambda IM:{'c':(lambda im:(setattr(im,'name','livrea'),im.pack(),im)[2])(bpy.data.images.load('/opt/lavoro/mezzi/tex/livrea.png'))},
  porta=[(-.976,.959),(-1.0,.578),(-.976,.266),(.121,.30),(.138,.99),(.24,1.425),(0,1.435),(-.346,1.325),(-.80,1.12)],xest=.5,xint=.68,riduci=[(lambda p:p.nd=='ruota',.75)],dopo=gazzella)
TAB['berlina']={**TAB['carabinieri'],'nome':'Marchesa','rarita':'comune','tinte':['#c9ccce','#8f9498','#2b3036','#17191c','#e9e8e4','#5b1216'],'vtex':None,'dopo':aggiungi((-2.325,.47,True),(2.315,.62,False))}
def furg_dopo(p):
    p=unisci([p,targa(p,-2.505,.50,True),targa(p,2.485,.93,False,.50,.46)]); return p
TAB['furgone']=dict(uid='8a65',L=5.1,nome='Fatica 35',tipo='furgone',tinte=['#eeeeec','#eeeeec','#d9dbdc','#b9bcc0','#2f4a78'],massa=2000,cintura=1.25,cabina=(-1.35,2.4),scarico=(-.5,.3),dsed=.55,campioni={'pelle':(2,(.05,.055,.065),0,.9,.3)},
  R=[('togli','corpo',dict(ma='chrome|metal|black',box=(-.10,.10,-2.6,-2.2,.70,.95))),('togli','corpo',dict(ma='chrome|metal|black',box=(-.7,.7,2.2,2.6,1.0,1.45),max=700)),('togli','ruota',dict(ob='wheel_brakes|wheel_metal_dark|_wheel_chrome')),('gomma','ruota',dict(ob='wheel_wheel_rubber')),('cerchio','ruota',dict(ob='.._wheel_metal')),('plastica','ruota',dict(ob='.._wheel_black')),('plastica','volante',dict(ob='driving_wheel_sits')),('plastica','corpo',dict(ob='driving_wheel')),
     ('togli','corpo',dict(ob='frontlights_(chrome|black)|frontlamps|backlights_(chrome|black)|blinker')),('luci_ant','corpo',dict(ob='frontlights_glass')),('luci_post','corpo',dict(ob='brakelights|backlights_glass')),('bianco','corpo',dict(ob='rearlamps')),('specchio','porta',dict(ob='exterior_mirror')),('togli','corpo',dict(ob='exterior_glass',box=(-1.3,1.3,-3,-1.5,.2,.8))),('togli','corpo',dict(ob='exterior_glass',box=(-1.3,1.3,2.2,3,.2,3))),('vetro','corpo',dict(ob='exterior_glass')),
     ('pelle','corpo',dict(ob='interior_sits')),('interni','corpo',dict(ob='interior_')),('cromo','corpo',dict(ma='chrome')),('scuro','corpo',dict(ma='metal')),('vernice','corpo',dict(ma='varnish')),('plastica','corpo',{})],
  porta=[(-1.557,1.26),(-1.484,.928),(-1.152,.822),(-1.045,.545),(-1.016,.409),(-.5,.409),(-.356,1.141),(-.356,2.036),(-.85,2.036),(-1.2,1.70)],xest=.6,xint=.86,dopo=furg_dopo,bordo=.09,ang=28,
  riduci=[(lambda p:nomeob(p,'exterior_black'),.26),(lambda p:nomeob(p,'wheel_metal'),.28),(lambda p:nomeob(p,'wheel_(black|wheel)'),.5),(lambda p:nomeob(p,'exterior_varnish'),.62),(lambda p:nomeob(p,'driving|interior_|chrome|brakelights'),.45)])
NOPAN='^Text|^Cube|^Plane.09[02]|^Plane.041|^Plane.043'
def panda_prima(p):
    p=innesta(p,'122a',90,3.8,r'^(Seats|Dashboard|interior_)',(0,.02,.03),(.93,.95,1)); n=nomeob(p,'^(Seats|Dashboard|interior_GEN)'); p=cambia(p,n,CI); y=p.v[p.f].mean(1); p=p.prendi(~(n&nomeob(p,'^interior_')&(y[:,2]>1.02)))
    L=[p]
    for e,s in((1,'porta_as'),(-1,'porta_ad')):
        q=[(e*.68,-.40,.905),(e*.68,.392,.915),(e*.60,.398,1.275),(e*.60,-.17,1.262)]; r=[(e*.68,.49,.935),(e*.68,1.178,.935),(e*.60,1.06,1.275),(e*.60,.488,1.282)]
        L+=[vetrata(p,q if e>0 else [q[1],q[0],q[3],q[2]],4,.012,s),vetrata(p,r if e>0 else [r[1],r[0],r[3],r[2]],4,.012)]
        t=[(e*.68,-.54,.95),(e*.68,-.40,.905),(e*.60,-.17,1.262),(e*.605,-.19,1.268)]; L.append(vetrata(p,t if e>0 else [t[1],t[0],t[3],t[2]],3,.0,s))
    L.append(vetrata(p,[(-.62,-.62,.945),(.62,-.62,.945),(.55,-.21,1.33),(-.55,-.21,1.33)],7,.035)); L.append(vetrata(p,[(.58,1.60,.965),(-.58,1.60,.965),(-.53,1.25,1.335),(.53,1.25,1.335)],7,.02))
    return unisci(L)
TAB['compatta']=dict(altri=['122a'],lontmin=.30,cuci=.012,doppi=True,uid='72669',giro=90,L=3.42,nome='Orsetta',tinte=['#e9e8e2','#7c1417','#c9b98a','#3f5d3a','#7fa0b4','#d9d9d6','#23364f'],massa=720,liscia=(4,38),cintura=.93,scarico=(-.4,.22),alto_m=1.40,ang=26,rvol=.18,volante=((.33,-.24,.86),-30),dsed=.46,larga=.94,
  R=[('togli','corpo',dict(ob=NOPAN)),('gomma','ruota',dict(ob=r'^Cylinder(|\.002|\.004|\.006)_')),('cerchio','ruota',dict(ob='^Cylinder')),('vernice','porta',dict(ma=r'\.169$')),('plastica','porta',dict(ma=r'\.(054|162)$')),('vernice','corpo',dict(ma=r'\.168$')),('luci_post','corpo',dict(ob=r'^Plane\.00[13]_')),('arancio','corpo',dict(ob=r'^Plane\.(002_0|004_1|096)')),('luci_ant:faroq','corpo',dict(ob=r'^Plane\.004_0')),('plastica','corpo',{})],
  tex={'GEN4DR_INTERIOR':(0,0,512,512)},prima=panda_prima,riduci=[(lambda p:nomeob(p,'^Cylinder(|.002|.004|.006)_'),.2),(lambda p:nomeob(p,'^Cylinder.00[1357]'),.45),(lambda p:nomeob(p,'^Seats'),.7)],dopo=aggiungi((-1.735,.40,True),(1.715,.42,False)),bordo=.06)
def cinq_prima(p):
    L=[p,vetrata(p,[(-.475,-.725,.90),(.475,-.725,.90),(.40,-.43,1.205),(-.40,-.43,1.205)],7,.035,aggancia=.0),vetrata(p,[(.325,1.035,.965),(-.325,1.035,.965),(-.30,.84,1.165),(.30,.84,1.165)],5,.02,aggancia=0)]
    for e,s in((1,'porta_as'),(-1,'porta_ad')):
        o=lambda q:q if e>0 else [q[1],q[0],q[3],q[2]]
        L+=[vetrata(p,o([(e*.545,-.50,.855),(e*.545,.215,.855),(e*.49,.19,1.165),(e*.49,-.27,1.165)]),4,.012,s,aggancia=0),vetrata(p,o([(e*.553,.31,.845),(e*.553,.79,.85),(e*.512,.56,1.12),(e*.507,.32,1.13)]),4,.012,aggancia=0)]
    return unisci(L)
TAB['cinquecento']=dict(uid='0d15',L=2.97,nome='Cinquina',rarita='rara',tinte=['#bfdcd8','#e8e0c8','#9c1a1c','#e9e8e4','#5f87a3','#d9b43a'],massa=500,cintura=.80,scarico=(-.23,.24),dsed=.42,campioni={'pelle':(2,(.30,.045,.03),0,.55,.1)},
  R=[('togli','corpo',dict(ob=r'Object_(12|13|14|15|16|23)$')),('togli','corpo',dict(ob='Object_29$',box=(-.3,.4,-.64,-.6,.8,.84))),('togli','corpo',dict(ob='Object_18$',box=(-.1,.1,-1.5,-1.3,.5,.62))),
     ('cromo','ruota',dict(ob='Object_11$',box=(.55,.70,-1.2,1.05,.1,.4))),('gomma','ruota',dict(ob='Object_(20|21)$')),('cerchio','ruota',dict(ob='Object_22$')),('plastica','volante',dict(ob='Object_3$',box=(.05,.4,-.56,-.36,.65,1.0),due=0)),
     ('vernice','porta',dict(ob='Object_18$',box=(.45,.68,-.7,.3,.27,1.22),min=400)),('interni','porta',dict(ob='Object_18$',box=(.5,.6,-.62,.2,.37,.8))),('cromo','porta',dict(ob='Object_11$',box=(.46,.66,-.45,.28,.5,.9))),('plastica','porta',dict(ob='Object_24$')),
     ('luci_ant','corpo',dict(ob='Object_(9|10)$',box=(-.6,.6,-1.5,-1.2,.3,.7))),('luci_ant','corpo',dict(ob='Object_31$',box=(-.6,.6,-1.5,-1.2,.3,.8))),('luci_post','corpo',dict(ob='Object_(17|18|31|9)$',box=(.33,.62,1.15,1.5,.28,.68))),
     ('vetro','corpo',dict(ob='Object_(8|23)$')),('pelle','corpo',dict(ob='Object_18$',box=(.05,.52,0,.3,.3,.82))),('capote','corpo',dict(ob='Object_(6|30)$')),('vernice','corpo',dict(ob='Object_(17|18)$')),('interni','corpo',dict(ob='Object_(11|2|22|26)$',box=(-.6,.6,-.66,1.3,.3,1.4))),('cromo','corpo',dict(ob='Object_(2|11|22|26)$')),('fondo','corpo',dict(ob='Object_(19|29)$')),('interni','corpo',dict(ob='Object_(27|28|30|4|5)$')),('plastica','corpo',{})],
  prima=cinq_prima,dopo=aggiungi((-1.47,.235,True,0,.40),(1.455,.47,False,0,.34,-14)),bordo=0,riduci=[(lambda p:nomeob(p,'Object_(24|25)$'),.32),(lambda p:nomeob(p,'Object_(11|6|30|28|3)$'),.42),(lambda p:nomeob(p,'Object_(21|22)$'),.6),(lambda p:nomeob(p,'Object_(17|18)$'),.75)])

# ---- due ruote, ape, bicicletta
def base2(nome,C):
    bpy.ops.wm.read_factory_settings(use_empty=True); IM=immagini(C['uid']); IMG.update(IM); p=carica(C['uid'],C.get('giro',0),C['L']); return p
def finisci(nome,p,C,A,O,extra,immv=None):
    if C['tipo'] in('moto','bici'): C.setdefault('piu',{'inclinazioneFerma':-.10})
    """centra a meta passo, mette a terra, scrive la meta e consegna"""
    a,b,r,w=extra['a'],extra['p'],extra['r'],extra['w']; m0=(a[1]+b[1])/2; sp=np.array([0,-m0,0]); p.v=p.v+sp; O={k:((np.array(v[0])+sp,*v[1:]) if not(k[:6]=='ruota_' and k[6:7]=='p' and k!='ruota_p' or k=='ruota') else np.array(v[0])+sp) for k,v in O.items()}
    H=p.v[np.unique(p.f)]; y0,y1=H[:,1].min(),H[:,1].max(); W=C.get('W',.42); g2=lambda v:g(np.array(v)+sp); gu=np.array(C['guid'])
    meta={'nome':C['nome'],'tipo':C['tipo'],'rarita':C.get('rarita','comune'),'tinte':C['tinte'],'lunghezza':round(y1-y0,3),'larghezza':round(np.ptp(H[:,0]),3),'altezza':round(H[:,2].max(),3),'passo':round(b[1]-a[1],3),'carreggiata':extra.get('car',0),'raggioRuota':round(r,3),'larghezzaRuota':w,'massa':C['massa'],
      'ruote':{k[6:]:g(v[0] if isinstance(v,tuple) else v) for k,v in O.items() if k.startswith('ruota_')},'guidatore':g2(gu),'passeggero':g2(C['pass']),**({'posa':C['posa']} if C.get('posa') else {}),'mani':[g2(x) for x in C['mani']],'piedi':[g2(x) for x in C['piedi']],'volante':g2(C['vol']),'inclinazioneSterzo':round(math.radians(extra.get('rake',0)),3),'uscita':{'s':[round(W+.45,2),0,round(-(gu+sp)[1],2)],'d':[round(-W-.45,2),0,round(-(gu+sp)[1],2)]},
      'fari':[g2(x) for x in C['fari']],'stop':[g2(x) for x in C['stop']],'scarico':g2(C['scar']),'scatole':C['scatole'],'capote':False,**C.get('piu',{})}
    esporta(nome,p,C,A,meta,O,immv)
def ruotaasse(p,k,c,asse,gradi):
    R=np.array(Matrix.Rotation(gradi,3,Vector(asse))); vi=np.unique(p.f[k]); m=np.unique(p.f[~k]); 
    comuni=np.intersect1d(vi,m)
    if len(comuni): b=len(p.v); mappa=np.arange(len(p.v)); mappa[vi]=b+np.arange(len(vi)); p.v=np.concatenate([p.v,p.v[vi]]); p.f=p.f.copy(); p.f[k]=mappa[p.f[k]]; vi=mappa[vi]
    p.v=p.v.copy(); p.v[vi]=(p.v[vi]-c)@R.T+c; p.nn=p.nn.copy(); p.nn[k]=p.nn[k]@R.T; return p
def piano(P):
    q=P-P.mean(0); n=np.linalg.svd(q,full_matrices=False)[2][2]; return n*np.sign(n[0])
def raddrizza(p,ta,tp,avanti):
    """toglie inclinazione e sterzata: tp, ta = triangoli delle gomme dietro e davanti; avanti = triangoli che sterzano"""
    n=piano(p.v[np.unique(p.f[tp])]); ax=np.cross(n,[1,0,0]); s=np.linalg.norm(ax); p=ruotaasse(p,np.ones(len(p.f),bool),np.zeros(3),ax/s,math.asin(s)); return p
def moto(nome):
    C=dict(uid='15e6',L=2.35,nome='Milwaukee Custom',tipo='moto',rarita='rara',tinte=['#7d0f16','#101114','#1c3557','#d8d5cc','#b8520f'],massa=290,W=.45,lonttri=600,lontmin=.2,cuci=.02,posa='moto_custom',guid=(0,.45,.77),mani=[(.33,-.20,1.12),(-.33,-.20,1.12)],piedi=[(.22,-.25,.40),(-.22,-.25,.40)],vol=(0,-.30,1.10),fari=[(0,-.62,.93)],stop=[(0,1.17,.69)],scar=(-.17,1.05,.35),scatole=[{'c':[0,.55,0],'m':[.32,.45,1.12]}])
    C['pass']=(0,.80,.86); p=base2(nome,C); T='img:texture1gloss'; M=dict(Mirror='specchio',black_chrome='scuro',black_mate='plastica',black_plastic='plastica',body_color='vernice',brakedisc=T,brakelight='luci_post:texture1gloss',chrome='cromo',headlight='luci_ant',reflectors=T,seat=T,spdglass='togli',texture1gloss=T,texture2mate=T,texture3aluminium=T,tire=T,wingblackmate='plastica')
    p=regole(p,[(d,'corpo',dict(ma='^'+m+'$')) for m,d in M.items()]); G=np.array([x.startswith('tire') for x in p.nma])[p.ma]; c=p.v[p.f].mean(1); p=raddrizza(p,G&(c[:,1]<0),G&(c[:,1]>0),None)
    # sterzata: gruppo davanti alla linea della forcella
    def giu(p):
        n=p.cp.max()+1; q=p.v[p.f]; lo=np.full((n,3),1e9); hi=-lo
        for k in range(3): np.minimum.at(lo,p.cp,q[:,k]); np.maximum.at(hi,p.cp,q[:,k])
        return lo,hi
    lo,hi=giu(p); e=(lo+hi)/2; av=(e[:,1]<-.385+.44*(e[:,2]-1.0))|((e[:,2]>1.045)&(e[:,1]<.0)&(hi[:,2]>1.09))|((e[:,2]>.95)&(np.abs(e[:,0])>.14)&(e[:,1]<.05)); G=np.array([x.startswith('tire') for x in p.nma])[p.ma]; S=av[p.cp]
    P=p.v[np.unique(p.f[G&S])]; n=piano(P); ca=(P.min(0)+P.max(0))/2; rk=math.atan(.44); asse=np.array([0,math.sin(rk),math.cos(rk)]); per=ca+asse*.75+np.array([0,.10,0]); per[0]=0
    # asse di sterzo: parallelo ai tubi, passa per il canotto
    can=np.array([0,-.33,1.0]); t=np.cross(asse,[1,0,0]); ang=math.atan2(np.dot(n,t),n[0]); p=ruotaasse(p,S,can,asse,-ang); P=p.v[np.unique(p.f[G&S])]; ca=(P.min(0)+P.max(0))/2
    sel=S.copy(); p=ruotaasse(p,sel,can,(0,0,1),0); vi=np.unique(p.f[S]); D=p.v[np.unique(p.f[G&~S])]; cp_=(D.min(0)+D.max(0))/2; p.v[:,0]-=cp_[0]; p.v[vi,0]-=ca[0]-cp_[0]; ca[0]=0; cp_[0]=0
    lo,hi=giu(p); e=(lo+hi)/2; ra,rp=np.ptp(P[:,2])/2,np.ptp(D[:,2])/2
    for cen,nd,ok in((ca,'ruota_a',av),(cp_,'ruota_p',~av)):
        k=(np.hypot(e[:,1]-cen[1],e[:,2]-cen[2])<.05)&((hi-lo)[:,2]<2*ra+.02)|((np.hypot(e[:,1]-cen[1],e[:,2]-cen[2])<rp*.8)&((hi-lo)[:,2]<.05)&((hi-lo)[:,1]<.05)&(np.abs(e[:,0])<.03)); p=cambia(p,k[p.cp]&ok[p.cp],nd=nd)
    p=cambia(p,S&(p.nd=='corpo'),nd='sterzo'); cv=(lo[:,2]<.07)&(np.abs(e[:,1])<.45); p=cambia(p,cv[p.cp]&(p.nd=='corpo'),nd='cavalletto'); print('nota cavalletto',cv.sum(),'ruote',ca,cp_,ra,rp,'sterzata',math.degrees(ang))
    zt=min(p.v[np.unique(p.f[G])][:,2].min(),9); z0=min(ca[2]-ra,cp_[2]-rp); p.v[:,2]-=z0; ca[2]-=z0; cp_[2]-=z0; can[2]-=z0
    tr=lambda n:np.array([x==n for x in p.nma])[p.ma]
    fermi=lambda p:~np.isin(p.nd,('cavalletto','ruota_a','ruota_p')); p=semplifica(p,tr('chrome')&fermi(p),.145,40); tr=lambda n:np.array([x==n for x in p.nma])[p.ma]; p=semplifica(p,tr('chrome')&(p.nd=='ruota_a'),.42,40); tr=lambda n:np.array([x==n for x in p.nma])[p.ma]; p=semplifica(p,tr('chrome')&(p.nd=='ruota_p'),.55,40); p=semplifica(p,np.array([x in('texture1gloss','texture2mate','reflectors') for x in p.nma])[p.ma]&fermi(p),.215,40); p=semplifica(p,np.array([x in('wingblackmate','black_chrome') for x in p.nma])[p.ma],.6)
    A=Atlante(1024,1024); A.metti('texture1gloss',np.clip(IMG['texture1gloss']['base']*1.15,0,1),(.25,.42),(0,0,1024,896)); p=unisci([p,targa(p,1.158,.575,False,0,.24,-10)])
    R=np.array(Matrix.Rotation(-rk,3,'X')); finisci(nome,p,C,A,{'sterzo':(can,R),'ruota_a':(ca,),'ruota_p':(cp_,),'cavalletto':((.0,-.12,.27),)},dict(a=ca,p=cp_,r=rp,w=.16,rake=math.degrees(rk)))
def vespa(nome):
    C=dict(uid='eada',giro=180,L=1.77,nome='Calabrone 125',tipo='moto',tinte=['#b3161b','#e8e0c8','#9fc3bd','#e9e8e4','#d9a514','#2c4a3a'],massa=105,W=.38,guid=(0,.18,.80),mani=[(.30,-.24,.95),(-.30,-.24,.95)],piedi=[(.14,-.18,.27),(-.14,-.18,.27)],vol=(0,-.28,.98),fari=[(0,-.42,1.02)],stop=[(0,.86,.48)],scar=(-.12,.70,.18),scatole=[{'c':[0,.5,0],'m':[.24,.42,.86]}])
    C['pass']=(0,.50,.82); p=base2(nome,C); p=regole(p,[('gomma','ruota_p',dict(ob='Cylinder.005_0',min=3000,c=lambda c:np.hypot(c[:,1]-.558,c[:,2]-.215)>.128)),('cerchio','ruota_p',dict(ob='Cylinder.005_0')),('togli','corpo',dict(ob='^Plane.002')),('gomma','ruota_a',dict(ma='Rubber',ob='Cylinder')),('cerchio','ruota_a',dict(ob='Cylinder.002')),
      ('vernice','sterzo',dict(ma='Lego',box=(-.3,.3,-1,-.34,.2,.62))),('vernice','sterzo',dict(ma='Lego',box=(-.3,.3,-.45,-.2,.86,1.2))),('luci_ant','sterzo',dict(ma='PBR',box=(-.12,.12,-.46,-.36,.95,1.1))),('gomma','sterzo',dict(ma='Rubber',box=(-.4,.4,-.3,-.15,.9,1.0))),('cromo','sterzo',dict(ma='PBR',box=(-.4,.4,-.45,-.15,.92,1.1))),('cromo','sterzo',dict(ma='PBR',box=(-.15,.15,-.82,-.50,.4,.66))),('scuro','sterzo',dict(ma='Steel',box=(-.2,.2,-.85,-.55,.1,.6))),
      ('vernice','corpo',dict(ma='Lego')),('cromo','corpo',dict(ma='PBR')),('luci_post','corpo',dict(ma='Material.003')),('pelle','corpo',dict(ma='Leather',box=(-.15,.15,0,.7,.6,.9))),('plastica','corpo',dict(ma='Leather|Rubber')),('cerchio','corpo',dict(ma='Steel')),('plastica','corpo',{})])
    q=lambda nd:p.v[p.f[(p.nd==nd)&(p.d=='gomma')]].reshape(-1,3); a,b=q('ruota_a'),q('ruota_p'); ca,cb=(a.min(0)+a.max(0))/2,(b.min(0)+b.max(0))/2; r=np.ptp(b[:,2])/2; z0=b[:,2].min(); p.v[:,2]-=z0; ca[2]-=z0; cb[2]-=z0; rk=math.radians(24); can=np.array([0,-.30,.92-z0])
    dz=ca[2]-r; k=np.isin(p.nd,('ruota_a',)); p.v=p.v.copy(); p.v[np.unique(p.f[k]),2]-=dz; ca[2]-=dz
    L=[p]
    for e in(1,-1): L.append(tubo(p,[(e*.07,.10,.22),(e*.12,.13,.10),(e*.17,.15,.012),(e*.20,.15,.008)],cerchio(.011,7),'cromo','cavalletto',su=(1,0,0)))
    L.append(targa(p,.875,.33,False,0,.20,-18)); p=unisci(L)
    p=semplifica(p,p.d=='cerchio',.15,40); p=semplifica(p,p.d=='gomma',.40,45); p=semplifica(p,p.d=='cromo',.45,45); p=semplifica(p,p.d=='vernice',.75,45)
    A=Atlante(1024,256,{'pelle':(2,(.022,.021,.021),0,.45,.1)}); C['lonttri']=950; C['cuci']=.01; finisci(nome,p,C,A,{'sterzo':(can,np.array(Matrix.Rotation(-rk,3,'X'))),'ruota_a':(ca,),'ruota_p':(cb,),'cavalletto':((0,.10,.22),)},dict(a=ca,p=cb,r=r,w=.09,rake=math.degrees(rk)))
def bicicletta(nome):
    C=dict(uid='08d2',giro=180,L=1.85,nome='Bicicletta',tipo='bici',tinte=[],massa=15,W=.3,guid=(0,.35,.98),mani=[(.25,-.25,1.02),(-.25,-.25,1.02)],piedi=[(.12,.1,.3),(-.12,.1,.3)],vol=(0,-.4,1.0),fari=[(0,-.5,.9)],stop=[(0,.9,.5)],scar=(0,0,0),scatole=[{'c':[0,.5,0],'m':[.22,.5,.9]}])
    C['pass']=(0,.7,.8); p=base2(nome,C); m=p.nma[0]; p=regole(p,[('img:'+m,'corpo',{})]); i=IMG[m]; A=Atlante(1024,1024); A.metti(m,i['base'],i['mr'],(0,0,1024,896)); q=p.v[np.unique(p.f)]; r=.34; lo,hi=q.min(0),q.max(0); L=[p]
    k=(q[:,2]<.02); ys=q[k][:,1]; a,b=ys[ys<0].mean(),ys[ys>0].mean(); L.append(tubo(p,[(.03,.12,.27),(.13,.17,.10),(.20,.20,.006)],cerchio(.009,6),'scuro',su=(1,0,0))); p=unisci(L); C['lonttri']=1200; C['lontmin']=.1
    finisci(nome,p,C,A,{'ruota_a':((0,a,r),),'ruota_p':((0,b,r),)},dict(a=(0,a,r),p=(0,b,r),r=r,w=.04))
def ritaglia(p,sel,q,ax=(0,2)):
    """taglia i triangoli scelti lungo il poligono q nel piano dato e dice quali stanno dentro; sel(p) -> maschera"""
    a,b=ax; q=[np.array(z,float) for z in q]
    for i in range(len(q)):
        u,v=q[i],q[(i+1)%len(q)]; t=v-u; L=np.linalg.norm(t); t=t/L; n=np.zeros(3); n[a],n[b]=-t[1],t[0]; o=np.zeros(3); o[a],o[b]=u
        def tocca(P0,P1): w=sorted(((P0[a]-u[0])*t[0]+(P0[b]-u[1])*t[1],(P1[a]-u[0])*t[0]+(P1[b]-u[1])*t[1])); return w[1]>-.002 and w[0]<L+.002
        p=taglia(p,sel(p),o,n,tocca)
    c=p.v[p.f].mean(1); return p,sel(p)&in_poli(c[:,list(ax)],q)
def sfera(p,c,r,dest,nodo):
    import bmesh; bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=r); V=[tuple(np.array(v.co)+c) for v in bm.verts]; F=[[v.index for v in f.verts] for f in bm.faces]; bm.free(); return nuovo(p,V,F,dest,nodo,80)
def ape(nome):
    C=dict(uid='f07c',L=2.66,nome='Lapa 50',tipo='ape',tinte=['#7fa39a','#8fb0c4','#e8e2cc','#4f6b45','#9b2a22','#c9ccce'],massa=300,W=.47,guid=(.0,-.40,.60),mani=[(.24,-.70,.86),(-.24,-.70,.86)],piedi=[(.14,-.78,.24),(-.14,-.78,.24)],vol=(0,-.68,.86),fari=[(.008,-1.05,.70)],stop=[(.40,1.17,.50),(-.40,1.17,.50)],scar=(-.2,.75,.25),scatole=[{'c':[0,.45,.1],'m':[.47,.30,1.2]},{'c':[0,1.05,.78],'m':[.42,.36,.42]}],lonttri=1150)
    C['pass']=(-.2,-.38,.60); X0=.0085; p=base2(nome,C); b=lambda *t:dict(box=t,due=0)
    p=regole(p,[('gomma','ruota_a',b(-.04,.08,-1.3,-.94,.04,.42)|{'min':700}),('cerchio','ruota_a',b(-.06,.1,-1.25,-1.0,.1,.35)),('gomma','ruota',b(.35,.50,.25,.65,-.01,.4)|{'min':700}),('cerchio','ruota',b(.35,.50,.33,.57,.07,.3)),('togli','corpo',b(-.5,-.35,.25,.65,-.01,.4)|{'min':400}),
      ('vernice','sterzo',b(0,.19,-1.34,-.85,.23,.51)),('vernice','sterzo',b(-.03,.22,-1.10,-.82,.35,.52)),('plastica','corpo',b(-.01,.22,-.92,-.78,.2,.4)),
      ('vernice','porta_as',b(.34,.47,-.76,-.21,.16,1.33)),('cromo','porta_as',b(.42,.47,-.37,-.24,.77,.84)),('togli','corpo',b(-.45,-.32,-.76,-.21,.16,1.33)),('freccia','corpo',b(-.5,.5,-1.0,-.88,.77,.83)),('togli','corpo',b(-.5,.52,0,1.4,.55,.81)),
      ('vernice','corpo',b(-.55,-.30,.16,.75,.2,.54)),('vernice','corpo',b(.29,.55,.16,.75,.2,.54)),('fondo','corpo',b(-.45,.46,-.2,.5,.33,.76)),('togli','corpo',b(-.1,.1,-1.1,-.7,.9,1.35)|{'max':12}),('vernice','corpo',{})])
    p.v=p.v-[X0,0,0]; k=p.d=='vernice'; p.nn=p.nn.copy(); p.nn[k]=normali(p.v,p.f[k],44); p=ammorbidisci(p,p.d=='vernice',3,36)
    # il parafango nasce a meta: si specchia
    k=(p.nd=='sterzo'); q=p.v[p.f[k]].reshape(-1,3)
    par=lambda p:(p.nd=='corpo')&(p.d=='vernice')&(np.abs(p.v[p.f].mean(1)[:,0])<.215)&(p.v[p.f].mean(1)[:,1]<-.80); Y0=lambda x,z:(-.7+(x-350)*.002714,.75+(280-z)*.002714); p,m=ritaglia(p,par,[Y0(*z) for z in [(108,445),(120,400),(165,366),(212,372),(296,462),(290,474),(262,470),(212,430),(160,446)]],(1,2)); c=p.v[p.f].mean(1); p=p.prendi(~(m&(c[:,0]<.02)))
    d=p.prendi((p.nd=='sterzo')); d.v=d.v*[-1,1,1]; d.nn=d.nn[:,::-1]*[-1,1,1]; d.f=d.f[:,::-1]; d.uv=d.uv[:,::-1]; p=unisci([p,d])
    F=lambda x,z:((x-350)*.002714-X0,.72+(280-z)*.002714); Y=lambda x,z:(-.7+(x-350)*.002714,.75+(280-z)*.002714); cab=lambda p:(p.d=='vernice')&(p.nd=='corpo')&(p.v[p.f].mean(1)[:,1]<-.60)&(p.nn.mean(1)[:,1]<-.15)
    for pol in ([(214,201),(344,201),(344,73),(238,73),(206,166)],[(361,201),(492,201),(501,166),(476,73),(361,73)]): p,m=ritaglia(p,cab,[F(*z) for z in pol]); p=cambia(p,m,'vetro')
    por=lambda p:(p.d=='vernice')&(p.nd=='porta_as')
    for pol in ([(391,207),(430,207),(430,97),(400,97)],[(437,207),(478,207),(477,97),(437,97)]): p,m=ritaglia(p,por,[Y(*z) for z in pol],(1,2)); p=cambia(p,m,'vetro')
    # lunotto
    ret=lambda p:(p.d=='vernice')&(p.nd=='corpo')&(p.v[p.f].mean(1)[:,1]>-.35)&(p.v[p.f].mean(1)[:,1]<-.1)&(p.nn.mean(1)[:,1]>.5); p,m=ritaglia(p,ret,[(-.24,1.0),(.24,1.0),(.21,1.24),(-.21,1.24)]); p=cambia(p,m,'vetro')
    # portiera destra uguale alla sinistra, specchiata
    d=p.prendi(p.nd=='porta_as'); d.v=d.v*[-1,1,1]; d.nn=d.nn[:,::-1]*[-1,1,1]; d.f=d.f[:,::-1]; d.uv=d.uv[:,::-1]; d.nd=np.full(len(d.f),'porta_ad',object); L=[p,d]
    # fodera della cabina e delle portiere
    for nd,sel in (('corpo',(p.d=='vernice')&(p.nd=='corpo')&(p.v[p.f].mean(1)[:,1]<-.12)),('porta_as',(p.d=='vernice')&(p.nd=='porta_as')),('porta_ad',None)):
        z=(p if nd!='porta_ad' else d); z=z.prendi(sel if sel is not None else z.d=='vernice'); z=semplifica(z,np.ones(len(z.f),bool),.22,44); V=z.v.copy(); u=np.unique(z.f); N=np.zeros_like(V); np.add.at(N,z.f.ravel(),z.nn.reshape(-1,3)); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9; V[u]-=N[u]*.014; z.v=V; z.f=z.f[:,::-1]; z.uv=z.uv[:,::-1]; z.nn=-z.nn[:,::-1]; z.d=np.full(len(z.f),'extra',object); L.append(z)
    S=lambda c,m,de,nd='corpo',sm=.01:L.append(scatola(p,c,m,de,nd,sm))
    S((0,-.52,.215),(.37,.36,.012),'tappeto'); S((0,-.30,.36),(.33,.16,.13),'plastica',sm=.03); S((0,-.32,.52),(.34,.18,.05),'pelle',sm=.04); L.append(tubo(p,[(0,-.165,.62),(0,-.15,.90)],[(-.32,-.03),(.32,-.03),(.33,0),(.32,.035),(-.32,.035),(-.33,0)],'pelle',ang=40,su=(0,1,0)))
    # manubrio
    H=[(-.30,-.62,.90),(-.20,-.68,.89),(-.07,-.72,.86),(.07,-.72,.86),(.20,-.68,.89),(.30,-.62,.90)]; L.append(tubo(p,H,cerchio(.012,8),'plastica','volante',ang=60)); L.append(tubo(p,[(0,-.72,.86),(0,-.86,.40)],cerchio(.022,8),'plastica','volante',su=(1,0,0))); L.append(scatola(p,(0,-.735,.875),(.075,.05,.04),'plastica','volante',.02))
    for e in(1,-1): L.append(tubo(p,[(e*.20,-.68,.89),(e*.30,-.62,.90)],cerchio(.018,8),'gomma','volante'))
    # faro tondo, specchi, tergi
    from mathutils.bvhtree import BVHTree
    B=BVHTree.FromPolygons(p.v.tolist(),p.f[p.d=='vernice'].tolist()); h=B.ray_cast((0,-3,.70),(0,1,0))[0]; yf=h.y if h else -1.0
    L.append(tubo(p,[(0,yf+.05,.70),(0,yf-.028,.70),(0,yf-.034,.70)],[cerchio(.082,20),cerchio(.082,20),cerchio(.072,20)],'cromo',ang=35)); a=np.arange(20)*math.pi/10; V=[(math.cos(t)*.072,yf-.036,.70+math.sin(t)*.072) for t in a]+[(0,yf-.052,.70)]; L.append(nuovo(p,V,[(i,(i+1)%20,20) for i in range(20)],'luci_ant',ang=80))
    for e in(1,-1): L.append(tubo(p,[(e*.415,-.80,.93),(e*.50,-.86,1.0),(e*.53,-.86,1.03)],cerchio(.007,6),'plastica')); L.append(scatola(p,(e*.545,-.865,1.075),(.045,.014,.07),'plastica',smusso=.012)); L.append(nuovo(p,[(e*.545+x*.037,-.850,1.075+z*.06) for x,z in((1,-1),(-1,-1),(-1,1),(1,1))],[(0,1,2),(0,2,3)],'specchio'))
    # cassone a nervature
    y0,y1,z0,z1,x1=.0,1.16,.56,.86,.485; T=.018; n=3; pr=[(0,0)]; hh=z1-z0
    for i in range(n): a0=.05+i*(hh-.05)/n; w=(hh-.05)/n; pr+=[(0,a0),(.016,a0+w*.18),(.016,a0+w*.55),(0,a0+w*.73)]
    pr+=[(0,hh-.012),(.014,hh-.010),(.014,hh+.012),(-T,hh+.012),(-T,0)]
    def sponda(a,b): L.append(tubo(p,[a,b],[(x,z) for x,z in pr],'vernice',ang=30)); 
    sponda((x1,y0,z0),(x1,y1,z0)); sponda((-x1,y1,z0),(-x1,y0,z0)); sponda((x1,y1,z0),(-x1,y1,z0)); sponda((-x1,y0,z0),(x1,y0,z0)); L[-1:]; 
    S((0,(y0+y1)/2,z0+.012),(x1-.005,(y1-y0)/2,.012),'extra')
    for e in(1,-1):
        for y in(y0,y1): S((e*x1,y,z0+hh/2+.004),(.022,.022,hh/2+.012),'vernice',sm=.008)
        for y in(.35,.80): S((e*(x1+.012),y,z0+.13),(.010,.022,.15),'scuro',sm=.004)
        S((e*.24,.52,z0-.035),(.022,.62,.035),'fondo'); S((e*.40,1.165,.50),(.058,.022,.034),'luci_post',sm=.008); S((e*.40,1.14,.50),(.066,.02,.042),'plastica',sm=.008); L.append(tubo(p,[(e*.10,.25,.40),(e*.42,.45,.20)],[(-.02,-.03),(.02,-.03),(.02,.03),(-.02,.03)],'fondo'))
    S((0,.30,.36),(.17,.22,.12),'fondo',sm=.03); L.append(tubo(p,[(-.18,.35,.27),(-.20,.62,.25),(-.20,.80,.25)],cerchio(.024,8),'scuro')); L.append(targa(p,1.172,.50,False,0,.26))
    # cassette di clementine
    rng=np.random.RandomState(7)
    for cx,cy in((-.22,.26),(.22,.27),(-.21,.68)):
        zz=z0+.03
        for e in(1,-1):
            for q_ in range(3): S((cx+e*.17,cy,zz+.035+q_*.062),(.006,.24,.024),'bianco','carico',.0); S((cx,cy+e*.24,zz+.035+q_*.062),(.17,.006,.024),'bianco','carico',.0)
        for i in range(3):
            for j in range(4): L.append(sfera(p,np.array([cx-.108+i*.108+rng.uniform(-.012,.012),cy-.165+j*.11+rng.uniform(-.012,.012),zz+.165+rng.uniform(-.015,.02)]),.052,'arancio','carico'))
        S((cx,cy,zz+.10),(.165,.235,.03),'arancio','carico',.0)
    p=unisci(L); k=p.nd=='ruota'; q=p.v[p.f[k]].reshape(-1,3); lo,hi=q.min(0),q.max(0); r=(hi[2]-lo[2])/2; xw=(lo[0]+hi[0])/2; k=(p.nd=='ruota_a'); q=p.v[p.f[k&(p.d=='gomma')]].reshape(-1,3); ca=(q.min(0)+q.max(0))/2; ra=np.ptp(q[:,2])/2
    k2=np.isin(p.nd,('ruota_a','sterzo')); us=np.unique(p.f[k2]); oth=np.unique(p.f[~k2]); assert not len(np.intersect1d(us,oth)); p.v[us,2]+=lo[2]-(ca[2]-ra); ca[2]=lo[2]+ra; p.v[us,0]-=ca[0]; ca[0]=0; p.v[:,2]-=lo[2]; ca[2]-=lo[2]
    p=semplifica(p,(p.d=='gomma')&np.isin(p.nd,('ruota','ruota_a')),.45,45); p=semplifica(p,(p.d=='cerchio'),.55,40)
    b_=(0,(q_y:=(lo[1]+hi[1])/2),r); rk=math.radians(17); y=lambda s:np.array([s*xw,q_y,r])
    dor=lambda e:((e*.40,-.74,.7),)
    A=Atlante(1024,256,{'extra':(15,(.10,.105,.10),0,.6,.12),'bianco':(10,(.42,.27,.13),0,.8,.3),'arancio':(13,(.82,.21,.015),0,.42,.10),'pelle':(2,(.03,.03,.032),0,.6,.1)})
    finisci(nome,p,C,A,{'sterzo':((0,-.98,.45),np.array(Matrix.Rotation(-rk,3,'X'))),'ruota_a':(ca,),'ruota':(y(1),),'ruota_ps':(y(1),),'ruota_pd':(y(-1),),'porta_as':dor(1),'porta_ad':dor(-1),'volante':((0,-.72,.86),np.array(Matrix.Rotation(-rk,3,'X')))},dict(a=ca,p=b_,r=r,w=.09,car=round(2*xw,3),rake=17))
DEST_CROSS={'bianco':'bianco','alluminio':'cerchio','oro':'pelle','acciaio':'scuro'}
def salda(p,tol):
    """cuce i vertici vicini (tol in metri per materiale) e butta i triangoli schiacciati: i modelli CAD hanno ogni faccia per conto suo"""
    L=[]
    for d,t in tol.items():
        k=p.d==d
        if not k.any(): continue
        z=p.prendi(k); q=np.round(z.v/t).astype(np.int64)*8+0; q=np.concatenate([q],1); u,ix,inv=np.unique(q,axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); n=np.bincount(inv); v=np.stack([np.bincount(inv,z.v[:,i])/n for i in range(3)],1); f=inv[z.f]; ok=(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2]); _,pr=np.unique(np.sort(f,1),axis=0,return_index=True); un=np.zeros(len(f),bool); un[pr]=True; ok&=un
        z.v=v; z.f=f; z=z.prendi(ok); z.nn=normali(z.v,z.f,38); L.append(z)
    return unisci(L+[p.prendi(~np.isin(p.d,list(tol)))])
def cross(nome):
    """moto da cross senza marca: blu, sella alta, tassellate"""
    C=dict(uid='703c',giro=-90,L=2.16,nome='Gravina 250',tipo='moto',rarita='non comune',tinte=['#1d4fb8','#c81e1e','#1f8a3b','#e07a10','#e9c40f'],massa=112,W=.38,lonttri=900,lontmin=.16,cuci=.012,guid=(0,.16,1.02),mani=[(.33,-.24,1.165),(-.33,-.24,1.165)],piedi=[(.15,.10,.42),(-.15,.10,.42)],vol=(0,-.25,1.15),fari=[(0,-.42,1.0)],stop=[(0,.93,.92)],scar=(.09,.70,.74),scatole=[{'c':[0,.62,0],'m':[.22,.42,.98]}])
    C['pass']=(0,.52,1.0); p=base2(nome,C)
    M=dict(color_4634441='vernice',color_2828838='gomma',color_15277357='cerchio',color_16448250='bianco',color_0='scuro',color_2829873='plastica',color_10988977='alluminio',color_12561038='oro',color_6383466='acciaio',color_14077624='alluminio'); p=regole(p,[(DEST_CROSS.get(d,d),'corpo',dict(ma='^'+m+'$')) for m,d in M.items()])
    n=p.cp.max()+1; q=p.v[p.f]; lo=np.full((n,3),1e9); hi=-lo
    for k in range(3): np.minimum.at(lo,p.cp,q[:,k]); np.maximum.at(hi,p.cp,q[:,k])
    e=(lo+hi)/2; ma=np.array(p.nma)[p.ma]; go=[ (c,np.where(p.cp==c)[0].size) for c in np.unique(p.cp[ma=='color_2828838'])]; gr=sorted([c for c,_ in go],key=lambda c:-np.ptp([lo[c],hi[c]],axis=0)[1])[:2]; av,di=sorted(gr,key=lambda c:e[c][1]); ca,cb=e[av].copy(),e[di].copy(); ra,rb=(hi[av]-lo[av])[2]/2,(hi[di]-lo[di])[2]/2; ca[0]=cb[0]=0
    sterza=e[:,1]<-(2.1-.57*(e[:,2]/.3557-.85)-.42)*.3557
    for c,r,nd in((ca,ra,'ruota_a'),(cb,rb,'ruota_p')):
        d=np.hypot(e[:,1]-c[1],e[:,2]-c[2]); g=np.maximum(np.hypot(np.maximum(abs(lo[:,1]-c[1]),abs(hi[:,1]-c[1])),0),np.maximum(abs(lo[:,2]-c[2]),abs(hi[:,2]-c[2]))); gir=(g<r*1.03)&((d<.02)|((d<r*.9)&((hi-lo).max(1)<.03))); p=cambia(p,gir[p.cp],nd=nd)
    p=cambia(p,sterza[p.cp]&(p.nd=='corpo'),nd='sterzo'); z0=min(ca[2]-ra,cb[2]-rb); p.v=p.v.copy(); p.v[:,2]-=z0; ca[2]-=z0; cb[2]-=z0; rk=math.atan(.57); can=np.array([0,-.36,.95-z0])
    p=salda(p,dict(pelle=.006,scuro=.003,gomma=.002,cerchio=.0035,plastica=.0035,vernice=.0015,bianco=.0015))
    for d,n in(('pelle',1500),('scuro',3200),('gomma',5200),('cerchio',7000),('plastica',3600),('vernice',4200)): k=p.d==d; print('saldati',d,k.sum()); p=semplifica(p,k,min(1,n/max(1,k.sum())),40)
    A=Atlante(1024,256,{'pelle':(2,(.50,.30,.07),.9,.3,.04)}); print('ruote',ca,cb,ra,rb); finisci(nome,p,C,A,{'sterzo':(can,np.array(Matrix.Rotation(-rk,3,'X'))),'ruota_a':(ca,),'ruota_p':(cb,)},dict(a=ca,p=cb,r=rb,w=.1,rake=math.degrees(rk)))
DUE={'moto':moto,'cross':cross,'vespa':vespa,'bicicletta':bicicletta,'ape':ape}
