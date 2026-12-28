# Le macchie rosa delle foto di buchi.mjs diventano poligoni: python3 buchi.py cartella [scrivi]  (scrivi = aggiunge i piu' grandi a strumenti/mondo/buchi.json, poi si rifa' il terreno)
import glob,re,json,numpy as np; from PIL import Image; from scipy import ndimage as N; from shapely.geometry import box; from shapely.ops import unary_union
import sys; D=sys.argv[1]; R=[]
for f in sorted(glob.glob(D+'/*.png')):
    x,z=map(float,re.findall(r'r_(-?[\d.]+)_(-?[\d.]+)\.png',f)[0]); a=np.asarray(Image.open(f).convert('RGB')).astype(int); s=100/a.shape[0]
    m=(a[...,0]>190)&(a[...,1]<80)&(a[...,2]>190); l,n=N.label(m,np.ones((3,3)))
    for i,o in enumerate(N.find_objects(l)):
        q=l[o]==i+1
        if q.sum()*s*s<.25: continue
        g=unary_union([box(x-50+(o[1].start+c)*s,z-50+(o[0].start+r)*s,x-50+(o[1].start+c+1)*s,z-50+(o[0].start+r+1)*s) for r,c in zip(*np.nonzero(q))]); w=(g.area/g.buffer(.1).length*2); R.append((round(g.area,1),round(w,2),[round(v,1) for v in g.bounds],g))
R.sort(key=lambda r:-r[0]); print(len(R)); 
for r in R[:70]: print(*r[:3])
if 'scrivi' in sys.argv:
    import os; F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../mondo/buchi.json'); o=json.load(open(F)) if os.path.exists(F) else []
    u=unary_union([r[3].buffer(.45,join_style='mitre') for r in R if r[0]>1.45])
    for g in getattr(u,'geoms',[u]):
        if not g.is_empty: o.append([[round(x,2),round(z,2)] for x,z in g.simplify(.12).exterior.coords[:-1]])
    json.dump(o,open(F,'w'),separators=(',',':'))
