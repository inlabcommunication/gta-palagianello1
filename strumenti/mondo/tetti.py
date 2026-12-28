# Colore dei tetti dalle viste dall'alto -> app/mondo/tetti.js. Una lettera per casa: 0 (scuro) ... 9 (bianco), r = tegole o cotto, . = non visto.
# Serve l'elenco misurato casa per casa: [id, area, tetto, stile, manto, R,G,B,rosso 2019, R,G,B,rosso 2016, R,G,B,rosso 2023]
import json,os,sys
V=json.load(open(sys.argv[1] if len(sys.argv)>1 else '/tmp/gta/tetti_vista.json')); D={}
for o in V:
    L=sum(o[5:8])/3; D[o[0]]='r' if o[8]>.35 or o[12]>.35 or (o[8]>.2 and o[16]>.35) else str(max(0,min(9,round((L-90)/16))))
n=max(i for i in D if i<9000)+1; s=''.join(D.get(i,'.') for i in range(n)); N={i:c for i,c in D.items() if i>=9000}
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../app/mondo/tetti.js'),'w').write("// Colore vero dei tetti, misurato dalle viste dall'alto (strumenti/mondo/tetti.py): una lettera per casa, 0 scuro ... 9 bianco, r tegole o cotto, . non visto\nconst T = '"+s+"', N = "+json.dumps(N,separators=(',',':')).replace('"','\'')+";\nexport const tettoVero = id => { const c = id < 9000 ? T[id] : N[id]; return c && c !== '.' ? c : null; };\n")
import collections; print(collections.Counter(D.values()))
