# La Madonna all'incrocio nord (Via Mottola, Via Martiri di Portella della Ginestra), dalle foto dell'utente 6674-6677: gradoni di travertino smussati, dado con le due preghiere, cippo e statua bianca.
# La statua e' "Our Lady of Grace statue Virgin Mary SCAN" di Austin.Beaulier (CC BY 4.0), alleggerita e senza la sua trama. Il resto e' disegnato qui. Locale: +z = davanti (sud), x = est.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from luoghi_base import *
UID='a1e63357f3fa4a8d9a310db3ae35c2fb'
MAT.update({'traver':(None,1,(.80,.77,.70),.85,0),'marmo':(None,1,(.83,.81,.76),.5,0),'incisa':(None,1,(.045,.04,.035),.7,0),'terra':(None,1,(.22,.15,.09),1,0)})
STATUA=None
def statua(facce):
    """punti e triangoli della statua, piede a 0, alta 1, faccia verso +z"""
    global STATUA
    pre=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath='/opt/lavoro/obj/glb/%s.glb'%UID); nuovi=[o for o in bpy.data.objects if o not in pre]; bpy.context.view_layer.update(); V0=[]; F0=[]
    import bmesh
    bm=bmesh.new()
    for o in nuovi:
        if o.type!='MESH': continue
        t=o.data.copy(); t.transform(o.matrix_world); bm.from_mesh(t)
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0004); m=bpy.data.meshes.new('mad'); bm.to_mesh(m); bm.free(); ob=bpy.data.objects.new('mad',m); bpy.context.collection.objects.link(ob); d=ob.modifiers.new('d','DECIMATE'); d.ratio=min(1,facce/max(1,len(m.polygons))); bpy.context.view_layer.update()
    me=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); me.calc_loop_triangles(); P=[v.co.copy() for v in me.vertices]; a=min(p.z for p in P); b=max(p.z for p in P); k=1/(b-a); cx=(min(p.x for p in P)+max(p.x for p in P))/2; cy=(min(p.y for p in P)+max(p.y for p in P))/2
    P=[V(((p.x-cx)*k,(p.z-a)*k,-(p.y-cy)*k)) for p in P]; T=[tuple(t.vertices) for t in me.loop_triangles]
    for o in nuovi+[ob]: bpy.data.objects.remove(o)
    return P,T
def scritta(B,W,righe,m,alto=.105):
    """preghiera in corsivo sulla faccia W (parete u,v)"""
    for r,t in enumerate(righe):
        c=bpy.data.curves.new('t','FONT'); c.body=t; c.size=1; c.shear=.3; c.resolution_u=1; o=bpy.data.objects.new('t',c); bpy.context.collection.objects.link(o); bpy.context.view_layer.update(); me=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); me.calc_loop_triangles()
        for q in me.loop_triangles: B.f([W.p(.34+me.vertices[i].co.x*alto,1.05-r*.155+me.vertices[i].co.y*alto,.004) for i in q.vertices],m,W.n)
        bpy.data.objects.remove(o)
# pianta dei gradoni (x,z): davanti largo e smussato, dietro si stringe verso la punta dell'isola
BASE=[(-2.9,4.0),(2.7,4.0),(4.1,2.6),(3.6,-.6),(2.5,-4.2),(1.7,-6.2),(.3,-6.2),(-1.9,-3.6),(-4.2,.4),(-4.4,2.4)]
def dentro_di(P,d):
    """poligono convesso ristretto di d"""
    n=len(P); A=sum(P[i][0]*P[(i+1)%n][1]-P[(i+1)%n][0]*P[i][1] for i in range(n)); s=1 if A>0 else -1; L=[]
    for i in range(n):
        (x0,z0),(x1,z1)=P[i],P[(i+1)%n]; l=math.hypot(x1-x0,z1-z0); nx,nz=-(z1-z0)/l*s,(x1-x0)/l*s; L.append((x0+nx*d,z0+nz*d,(x1-x0)/l,(z1-z0)/l))
    O=[]
    for i in range(n):
        a=L[i-1]; b=L[i]; den=a[2]*b[3]-a[3]*b[2]; t=((b[0]-a[0])*b[3]-(b[1]-a[1])*b[2])/den; O.append((a[0]+a[2]*t,a[1]+a[3]*t))
    return O
def costruisci(B):
    y=.0; H=.168; P=BASE
    for g in range(6): # cordolo e cinque gradoni
        alto=H if g else .15; Q=dentro_di(BASE,0 if g==0 else .62+.36*(g-1)); n=len(Q); y1=y+alto; S=dentro_di(BASE,.62+.36*g) if g<5 else None
        for i in range(n):
            a,b=Q[i],Q[(i+1)%n]; nn=(b[1]-a[1],0,-(b[0]-a[0])); c=((a[0]+b[0])/2,(a[1]+b[1])/2); nn=nn if nn[0]*c[0]+nn[2]*c[1]>0 else (-nn[0],0,-nn[2]); y0=-.6 if g==0 else y-.02
            l=math.hypot(b[0]-a[0],b[1]-a[1]); k=max(1,round(l/1.1)) if not B.lod else 1
            for j in range(k):
                p,q=[(a[0]+(b[0]-a[0])*t/k,a[1]+(b[1]-a[1])*t/k) for t in (j,j+1)]; t=B.rnd.uniform(.80,1.06)
                B.quad((p[0],y0,p[1]),(q[0],y0,q[1]),(q[0],y1,q[1]),(p[0],y1,p[1]),'traver',nn,t)
                if S:
                    r,s=[(S[i][0]+(S[(i+1)%n][0]-S[i][0])*u/k,S[i][1]+(S[(i+1)%n][1]-S[i][1])*u/k) for u in (j,j+1)]; B.quad((p[0],y1,p[1]),(q[0],y1,q[1]),(s[0],y1,s[1]),(r[0],y1,r[1]),'traver',SU,t*.98)
        if not S: B.f([(a,y1,b) for a,b in Q],'traver',SU)
        xs=[p[0] for p in Q]; B.piani.append((min(xs)*.86,-3.4+.36*g if g else -4.6,max(xs)*.86,max(p[1] for p in Q),y1)); y=y1
    # dado, cippo e statua: girati di 22 gradi verso Via Mottola
    G=-math.radians(22); c,s=math.cos(G),math.sin(G); T=lambda a,b,d:V((a*c+d*s,b,-a*s+d*c)); L=1.02; Y=y
    B.scatola(-L,L,Y-.02,Y+1.32,-L,L,'marmo',.015,T); B.scatola(-.60,.60,Y+1.32,Y+1.94,-.60,.60,'marmo',.01,T); B.scatola(-.62,.62,Y+1.96,Y+2.66,-.62,.62,'marmo',.02,T); B.scatola(-.55,.55,Y+1.93,Y+1.97,-.55,.55,'incisa',0,T)
    if not B.lod:
        class F: pass
        for ang,righe in ((0,['O Maria','benedici le nostre famiglie','liberaci da ogni male','portaci con te al cielo']),(1,['O Maria','Vergine Immacolata','Madre di Grazia','Regina della vittoria','Madre dei credenti','prega per noi'])):
            f=F(); f.n=T(0,0,1)-T(0,0,0) if ang==0 else T(1,0,0)-T(0,0,0); d=T(1,0,0)-T(0,0,0) if ang==0 else T(0,0,-1)-T(0,0,0); o=T(-L,Y,L) if ang==0 else T(L,Y,L); f.p=(lambda o,d,n:lambda u,v,w:o+d*u+SU*v+n*w)(o,d,f.n); scritta(B,f,righe,'incisa')
    P,Q=statua(1100 if B.lod else 9000); h=1.28
    for t in Q: B.f([T(P[i].x*h,Y+2.655+P[i].y*h,P[i].z*h) for i in t],'marmo',tono=1.06)
    B.urto(-1.25,1.25,-1.25,1.25,Y,Y+4)
ORI=(-65.6,-508.4)
produci('statua_madonna',costruisci,ORI,0.0001,[[round(ORI[0]+x,2),round(ORI[1]+z,2)] for x,z in BASE],0,extra=dict(nome='Madonna di Via Mottola'))
