# alberi che nelle viste ci sono e nel gioco no -> app/mondo/veri/alberi-visti.js (solo paese, tolti campi sportivi, tendoni, ombre)
import json,re,subprocess,numpy as np
from shapely.geometry import Point,box,Polygon
T=json.load(open('/tmp/gta/mancanti.json')); C=[Polygon(c['p']).buffer(0) for c in json.load(open('/tmp/gta/tetti_gioco.json'))]
from shapely import STRtree; K=STRtree(C)
NO=[box(*b) for b in((80,-560,142,-528),(114,-8,142,40),(-62,-102,-48,-82),(118,-532,168,-496),(56,-224,136,-196),(146,-224,330,-199),(-220,-600,-130,-470),(330,50,420,140),(300,118,336,168),(-76,-160,66,-68),(150,-18,171,37),(370,-345,450,-200),(296,-45,320,120),(215,-466,335,-434))]
paese=Polygon([(-330,-770),(150,-770),(250,-640),(420,-600),(450,-330),(450,60),(330,330),(-250,440),(-430,120),(-330,-250)])
O=[]
for x,z,r,s in sorted(T,key=lambda t:-t[2]):
    P=Point(x,z)
    if s or r<1.1 or not paese.contains(P) or any(b.contains(P) for b in NO): continue
    if len(K.query(P.buffer(.7),'intersects')): continue
    if any((x-a)**2+(z-b)**2<(1.1*(r+q))**2 for a,b,q in O): continue
    O.append((x,z,r))
print(len(O), np.histogram([o[2] for o in O],[1,1.5,2,2.5,3,4,9]))
json.dump(O,open('/tmp/gta/sparsi.json','w'))
D={}
for x,z,r in O:
    if r<1.25: continue
    h=(int(x*10)*7919+int(z*10)*104729)%100/100
    if r<1.6: s,q=('arancio',1.5) if h<.4 else ('palla',1.85) if h<.6 else ('ulivo',2.9) if h<.8 else ('leccio',2.5)
    elif r<2.3: s,q=('leccio',2.5) if h<.5 else ('ulivo',3) if h<.78 else ('arancio',1.5) if h<.88 else ('falso_pepe',2.9)
    else: s,q=('leccio',2.5) if h<.62 else ('pino_domestico',5.2) if h<.82 else ('falso_pepe',2.9)
    D.setdefault(s,[]).append((x,z,round(min(1.7,r*1.2/q),2)))
n=sum(map(len,D.values())); print(n,{k:len(v) for k,v in D.items()})
f=lambda v:format(v,'g')
open('/home/user/chatbotai/app/mondo/veri/alberi-visti.js','w').write("// Alberi dei giardini e dei cortili del paese che la carta non aveva: posizione e chioma misurate sulle viste dall'alto (strumenti/aerea/sparsi.py), la specie e' una scelta. x, z, grandezza\nconst V = {\n"+''.join(f"  {k}: [{', '.join(f(c) for t in v for c in t)}],\n" for k,v in D.items())+"};\nexport const SPARSI = Object.entries(V).flatMap(([n, l]) => Array.from({ length: l.length / 3 }, (_, i) => [n, l[i * 3], l[i * 3 + 1], l[i * 3 + 2]]));\n")
