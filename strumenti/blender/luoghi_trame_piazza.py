# Trame di Piazza De Gasperi (chiesa San Pietro, porta dell'Orologio, castello): conci chiari sbiaditi, muraglia del castello, calce, lapidi, quadrante e centrini.
# Tutto disegnato da noi sopra i fondi CC0 gia' usati da luoghi_trame.py. Python con numpy, scipy, PIL. Uscita in /opt/lavoro/luoghi/trame
import os,sys,math
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'luoghi_trame.py')).read()
exec(src.split('# tufo della masseria')[0]); exec('N=1024\n'+src[src.index('def intonaco('):src.index("intonaco('intonaco'")])
R=np.random.default_rng(21)
def patina(nome,forza,verticale=True,grigio_=(.52,.50,.45)):  # sporco e colature: vira verso il grigio, piu' vero del solo scuro
    p=O+nome+'_c.png'; a=np.asarray(Image.open(p).convert('RGB'),float)/255; n=a.shape[0]
    m=gf(R.normal(size=(n,n)),(n/9,n/50) if verticale else n/16,mode='wrap'); m/=m.std(); f=gf(R.normal(size=(n,n)),n/90,mode='wrap'); f/=f.std()
    w=(np.clip(m*.6+f*.35-.35,0,1.6)*forza)[...,None]; a=a*(1-w)+np.array(grigio_)*a.mean(-1,keepdims=True)*1.45*w; Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).save(p)
if 'conci' in sys.argv or len(sys.argv)<2:
    conci('concio',11,.20,[.945,.855,.70],.030,1.0,[.83,.74,.59],4,512,512,macchie=.03); patina('concio',.04,True,(.62,.56,.46))      # chiesa e porta: conci piccoli e lisci (3 m)
    conci('castel',11,.19,[.915,.795,.605],.038,1.0,[.79,.68,.51],4,512,512,macchie=.05); patina('castel',.05,True,(.60,.54,.44))        # castello: tufo sbiadito (3 m)
    conci('muraglia',8,.17,[.95,.845,.68],.07,2.4,[.68,.58,.44],13,512,512,macchie=.09); patina('muraglia',.05,False,(.60,.55,.46))  # muro di contenimento (3 m)
    intonaco('calce',[.965,.935,.875],1.1); patina('calce',.03)
    for n in ('concio','castel','calce'):
        a=np.asarray(Image.open(O+n+'_n.png').resize((256,256),Image.LANCZOS),float); a[...,:2]=127.5+(a[...,:2]-127.5)*.55; Image.fromarray(a.astype('uint8')).save(O+n+'_n.png')   # rilievo leggero: da lontano i giunti quasi spariscono
# piede della muraglia: roccia consumata e imbiancata, senza corsi regolari
g1=grigio(foto('Travertine009')); g1=(g1-g1.mean())/g1.std(); a=rumore(N,26); b=rumore(N,9); c3=np.abs(rumore(N,20)); cr=np.exp(-c3*9); h=.55*a+.35*b+.12*g1-1.0*cr
salva('roccia',np.array([.95,.875,.74])*(1+.045*a+.04*b+.03*g1-.30*cr)[...,None]*np.array([1,1,1]),h,2.2,512,256)
S1='/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'; S2='/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'
def righe(d,x0,y0,w,h,L,car=S2,tinta=(120,104,84)):
    H=h/(len(L)+1)
    for i,t in enumerate(L):
        k=int(H*.8)
        while d.textlength(t,font=ImageFont.truetype(car,k))>w*.86: k-=1
        d.text((x0+w/2,y0+H*(i+1)),t,font=ImageFont.truetype(car,k),fill=tinta,anchor='mm')
# lapidi: a sinistra 256x192, a destra 256x256
im=Image.new('RGB',(512,256),(232,229,222)); d=ImageDraw.Draw(im); righe(d,0,0,256,192,['CHIESA DI','SAN PIETRO','APOSTOLO','PALAGIANELLO'],S1); righe(d,256,0,256,256,['IL POPOLO','DI PALAGIANELLO','QUESTA CHIESA','CON FEDE','RESTAURO','E CONSERVA'])
for r in ((3,3,252,188),(259,3,508,252)): d.rectangle(r,outline=(196,190,178),width=3)
im.save(O+'scritta_chiesa_madre_c.png')
# quadrante a numeri romani e centrini all'uncinetto
k=4; im=Image.new('RGB',(512*k,512*k),(214,204,184)); d=ImageDraw.Draw(im); c=128*k; r=124*k
d.ellipse((c-r,c-r,c+r,c+r),fill=(236,233,224)); d.ellipse((c-r,c-r,c+r,c+r),outline=(70,64,56),width=4*k); d.ellipse((c-r*.72,c-r*.72,c+r*.72,c+r*.72),outline=(120,112,100),width=1*k)
for i in range(60):
    a=i*math.pi/30; l=.90 if i%5 else .86; d.line((c+math.sin(a)*r*l,c-math.cos(a)*r*l,c+math.sin(a)*r*.95,c-math.cos(a)*r*.95),fill=(40,38,36),width=(1 if i%5 else 3)*k)
for i,t in enumerate(['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']):
    f=ImageFont.truetype(S1,21*k); b=Image.new('L',(80*k,40*k),0); ImageDraw.Draw(b).text((40*k,20*k),t,font=f,fill=255,anchor='mm'); b=b.rotate(-i*30,expand=True,resample=Image.BICUBIC); a=i*math.pi/6; im.paste((34,32,32),(int(c+math.sin(a)*r*.77-b.width/2),int(c-math.cos(a)*r*.77-b.height/2)),b)
def lancetta(a,l,w): s,q=math.sin(a),-math.cos(a); d.polygon([(c-q*w-s*l*.18,c+s*w-q*l*.18),(c+s*l,c+q*l),(c+q*w-s*l*.18,c-s*w-q*l*.18)],fill=(24,24,26))
lancetta(math.radians(130),r*.50,5.5*k); lancetta(math.radians(78+0),r*.74,4*k); d.ellipse((c-7*k,c-7*k,c+7*k,c+7*k),fill=(24,24,26))
C=[('#b3262e','#f0e6d8','#c9474f'),('#2f8f86','#efe7d6','#6fb5a4'),('#d0406a','#f4ece0','#e98aa4'),('#5b5f63','#d8a3b0','#8c9194'),('#c22a30','#e9d9b0','#d95c56'),('#3a7f78','#c9ccc6','#8a8f90')]
for i,(a,b,e) in enumerate(C):
    x0,y0=((256+(i%2)*128),(i//2)*128) if i<4 else ((i-4)*128,256); x,y=(x0+64)*k,(y0+64)*k; g=62*k; d.rectangle((x0*k,y0*k,(x0+128)*k,(y0+128)*k),fill=a)
    for j,(q,t) in enumerate(((1,a),(.86,b),(.80,a),(.62,e),(.56,b),(.42,a),(.24,b),(.14,a))): d.ellipse((x-g*q,y-g*q,x+g*q,y+g*q),fill=t)
    for j in range(24):
        w=j*math.pi/12; d.line((x+math.cos(w)*g*.24,y+math.sin(w)*g*.24,x+math.cos(w)*g*.97,y+math.sin(w)*g*.97),fill=b,width=int(1.6*k)); q=g*.93; d.ellipse((x+math.cos(w+.13)*q-4*k,y+math.sin(w+.13)*q-4*k,x+math.cos(w+.13)*q+4*k,y+math.sin(w+.13)*q+4*k),fill=b)
for i,t in enumerate(('#e2a92b','#2c4f9e','#c22a30','#2f8f86','#e8e0cc','#d0406a')): d.rectangle((i*40*k,400*k,(i*40+40)*k,440*k),fill=t)   # tinte dei fiocchi
# il barbiere di Via Sansonetti (foto 5): nome a pennarello sul vetro sopra la porta, striscia di vetro colorato di lato
d.rectangle((256*k,256*k,512*k,320*k),fill=(104,124,128))
f=ImageFont.truetype('/usr/share/fonts/truetype/freefont/FreeSansBold.ttf',50*k); X=268*k; L=232*k/9
for i,t in enumerate('BARBERUDE'):
    b=Image.new('L',(60*k,70*k),0); ImageDraw.Draw(b).text((30*k,35*k),t,font=f,fill=255,anchor='mm',stroke_width=int(1.2*k)); b=b.resize((int(48*k),int(76*k))).rotate((-5,4,-3,6,-4,3,-6,4,-3)[i],resample=Image.BICUBIC); im.paste((14,16,20),(int(X+(i+.5)*L-b.width/2),int((288+(-2,2,0,3,-2,1,-3,2,0)[i])*k-b.height/2)),b)
V=((0,(92,196,96)),(.40,(150,205,80)),(.52,(214,214,92)),(.60,(40,110,120)),(.80,(34,96,160)),(.90,(40,150,90)),(1,(70,190,70)))
for y in range(330*k,512*k):
    q=(y/k-330)/182
    for (q0,c0),(q1,c1) in zip(V,V[1:]):
        if q0<=q<=q1: g=(q-q0)/(q1-q0); d.line((256*k,y,288*k,y),fill=tuple(int(m+(n-m)*g) for m,n in zip(c0,c1))); break
im.resize((512,512),Image.LANCZOS).save(O+'scritta_porta_orologio_c.png')
L=['roccia'] if 0 else ['concio','castel','muraglia','calce','scritta_chiesa_madre','scritta_porta_orologio']; s=Image.new('RGB',(6*300,600))
for i,n in enumerate(L):
    im=Image.open(O+n+'_c.png'); im.thumbnail((296,296)); s.paste(im,(i*300,0))
    if os.path.exists(O+n+'_n.png'): im=Image.open(O+n+'_n.png').resize((296,296)); s.paste(im,(i*300,300))
s.save('/opt/lavoro/luoghi/trame_piazza.jpg')
