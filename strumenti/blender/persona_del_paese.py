# Aggiunte per le persone vere del paese (usato da persone_vere.py): viso e corporatura, grembiule, occhiali. Misure in metri; x = sinistra della persona, y = dietro, z = alto.
import bpy, bmesh, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
def punti(o): M = np.array(o.matrix_world); v = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', v); return v.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3], M
def normali(V, F):
    _, s = np.unique(np.round(V, 5), axis=0, return_inverse=True); n = np.zeros((s.max() + 1, 3)); f = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); [np.add.at(n, s[F[:, k]], f) for k in range(3)]; n = n[s]; return n / (np.linalg.norm(n, axis=1)[:, None] + 1e-12)
def triangoli(me): me.calc_loop_triangles(); return np.array([t.vertices[:] for t in me.loop_triangles])
def forma(o, VR):
    V, M = punti(o); F = triangoli(o.data); N = normali(V, F); S = np.zeros(len(V)); A = np.abs(V[:, 0]); D = np.zeros_like(V)
    if VR.get('punti'): D = np.load(VR['punti'])['V'] - V
    for x, y, z, rx, ry, rz, mm in VR.get('gonfia', []): S += mm / 1000 * np.exp(-((A - x) / rx) ** 2 - ((V[:, 1] - y) / ry) ** 2 - ((V[:, 2] - z) / rz) ** 2) # rigonfiamenti a campana, uguali sui due lati
    V2 = V + D + N * S[:, None]; I = np.linalg.inv(M); o.data.vertices.foreach_set('co', (V2 @ I[:3, :3].T + I[:3, 3]).ravel()); o.data.update()
def cambia_testa(o, arm, VR, DT): # testa e capelli di un altro modello della raccolta sul corpo di questo: combaciano le ossa del collo
    import glob, os; prima = set(bpy.data.objects); bpy.ops.import_scene.fbx(filepath=glob.glob(DT + '/Export/*_facial.fbx')[0], use_image_search=False); nuovi = [x for x in bpy.data.objects if x not in prima]; a2 = next(x for x in nuovi if x.type == 'ARMATURE'); t = max((x for x in nuovi if x.type == 'MESH'), key=lambda x: len(x.data.polygons))
    if t.data.shape_keys: bpy.context.view_layer.objects.active = t; t.active_shape_key_index = 0; t.shape_key_clear()
    forma(t, {'punti': VR['punti'], 'gonfia': VR.get('gonfia_testa', [])}); osso = lambda a: np.array(a.matrix_world @ a.data.bones['Bip01 Neck'].head_local); d = osso(arm) - osso(a2) + np.array(VR.get('testa_mm', [0, 0, 0])) / 1000; VR['sposta'] = list(d); VR['pre_testa'] = t.data.materials[0].name.split('_')[0] + '_'; print('testa spostata di mm', (d * 1000).round(1))
    def via(x, f): bm = bmesh.new(); bm.from_mesh(x.data); M = x.matrix_world; ms = [m.name.lower() if m else '' for m in x.data.materials]; uv = bm.loops.layers.uv.active; pelle = lambda q: (lambda a, b: abs(a - .5) < .46 - 1.3 * max(0, .493 - b) and b < .5)(*(sum(l[uv].uv[i] for l in q.loops) / len(q.loops) % 1 for i in (0, 1))); bmesh.ops.delete(bm, geom=[q for q in bm.faces if f(ms[q.material_index], M @ q.calc_center_median(), pelle(q))], context='FACES'); bm.to_mesh(x.data); bm.free()
    via(o, lambda m, c, p: 'body' not in m); taglio = VR.get('taglia', -9); via(t, lambda m, c, p: 'body' in m or ('head' in m and c.z + d[2] < taglio and (p or not VR.get('solo_pelle'))) or ('opacity' in m and (c.z + d[2] > VR.get('senza_ciocche_sopra', 9) or any(a[0] < abs(c.x) < a[3] and a[1] < c.y + d[1] < a[4] and a[2] < c.z + d[2] < a[5] for a in VR.get('via_ciocche', [])))))
    V, M = punti(t); V = V + d; g = VR.get('allunga') # capelli piu' lunghi: sotto quota g[0] si stirano di g[1] volte
    if g: ms = [m.name.lower() for m in t.data.materials]; ci = np.unique([v for f in t.data.polygons if 'opacity' in ms[f.material_index] for v in f.vertices]); q = V[ci]; giu = np.maximum(0, g[0] - q[:, 2]); dav = np.clip((.09 - q[:, 1]) / .05, 0, 1); q[:, 2] -= giu * (g[1] - 1) * dav; q[:, 1] -= .3 * dav * np.minimum(giu, .3) * g[2]; V[ci] = q
    if VR.get('ciuffi_fuori'): ms = [m.name.lower() for m in t.data.materials]; ci = np.unique([v for f in t.data.polygons if 'opacity' in ms[f.material_index] for v in f.vertices]); q = V[ci] - (osso(a2) + d + [0, -.01, .13]); V[ci] += q / np.linalg.norm(q, axis=1)[:, None] * VR['ciuffi_fuori'] / 1000
    t.data.update(); I = np.linalg.inv(M); t.data.vertices.foreach_set('co', (V @ I[:3, :3].T + I[:3, 3]).ravel()); t.data.uv_layers.active.name = o.data.uv_layers.active.name
    for x in list(t.modifiers): t.modifiers.remove(x)
    m = t.matrix_world.copy(); t.parent = None; t.matrix_world = m; bpy.ops.object.select_all(action='DESELECT'); t.select_set(True); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.join(); bpy.data.objects.remove(a2)
def trama_aggiunte(VR, w, h): # colonna sinistra (0..8%): sotto montatura lucida, sopra nastro del grembiule; il resto e' il grembiule
    c = np.ones((h, w, 4), 'f4'); s = np.full((h, w, 1), .12, 'f4'); y, x = np.mgrid[0:h, 0:w]; u, v = (x + .5) / w, (y + .5) / h; r = np.random.default_rng(5)
    def rumore(k): q = r.normal(0, 1, (h // k + 2, w // k + 2)); Y, X = y / k, x / k; a, b = Y.astype(int), X.astype(int); f, g = Y - a, X - b; f, g = f * f * (3 - 2 * f), g * g * (3 - 2 * g); return (q[a, b] * (1 - g) + q[a, b + 1] * g) * (1 - f) + (q[a + 1, b] * (1 - g) + q[a + 1, b + 1] * g) * f
    G = VR.get('grembiule') or {}; tela = np.array(G.get('colore', VR.get('tela', [.15, .145, .145])), 'f4'); k = 1 + .05 * rumore(40) + .045 * rumore(9) + .05 * r.normal(0, 1, (h, w)) + .05 * (((x + y) % 4) < 2); c[..., :3] = tela * k[..., None]
    U = (u - .08) / .92; bordo = np.minimum(np.minimum(U, 1 - U) * .92, np.minimum(v, 1 - v) * 1.4); cuc = (np.abs(bordo - .018) < .0022) & (((x + y) // 5) % 3 > 0); c[cuc & (U > 0), :3] = tela * 2.4
    if G.get('tasca'): # [u0,v0,u1,v1], colore
        a, b, d, e = G['tasca']; q = (U > a) & (U < d) & (v > b + .02 * (1 - np.abs((U - (a + d) / 2) / ((d - a) / 2)))) & (v < e); cu = np.array(G.get('tasca_colore', [.50, .36, .25]), 'f4') * (1 + .10 * rumore(26) + .05 * rumore(5) + .02 * r.normal(0, 1, (h, w)))[..., None]; m = np.minimum(np.minimum(U - a, d - U) * .92, np.minimum(v - b, e - v) * 1.4); cu *= np.where(m < .005, .6, 1)[..., None]; cu = np.where(((np.abs(m - .013) < .002) & (((x + y) // 5) % 3 > 0))[..., None], (.80, .70, .55), cu); c[q, :3] = cu[q]; s[q] = .22
    if VR.get('frangia'): f_ = np.array(VR['frangia'], 'f4') * (1 + .45 * r.normal(0, 1, (1, w)) * np.ones((h, 1)))[..., None].clip(.4, 2); q = (u < .5) & (v > .85) if not G else (u < .07) & (v > .85); c[q, :3] = f_[q]
    if VR.get('toppa'): q = (u > .10) & (u < .98) & (v > .55) & (v < .65); c[q] = (.95, .95, .94, 0) # scritta ritagliata: intorno resta la stoffa
    if VR.get('cerchi'): q = (u > .6) & (u < .7) & (v > .9); c[q, :3] = VR['cerchi'].get('colore', [.83, .62, .26]); s[q] = .75
    if VR.get('cravatta'): q = (u > .75) & (v > .55); c[q, :3] = (np.array(VR['cravatta']['colore'], 'f4') * (1 + .05 * rumore(30) + .10 * (((x + y) % 8) < 3))[..., None])[q]; s[q] = .35
    n = (u < .07) & (v <= .85); mo = VR.get('occhiali') or {}; c[n & (v > .5), :3] = np.array(G.get('nastro', VR.get('tela', [.12, .115, .115]))) ; c[n & (v <= .5), :3] = np.array(mo.get('colore', [.045, .045, .05])); s[n & (v <= .5)] = .5; return c, s
def aggiungi(o, arm, VR, cella, W, H):
    V, _ = punti(o); F = triangoli(o.data); N = normali(V, F); gruppi = [g.name for g in o.vertex_groups]; G = {n: i for i, n in enumerate(gruppi)}; P = np.zeros((len(V), len(gruppi)), 'f4'); cx, cy, cw, ch = cella
    for v in o.data.vertices:
        for g in v.groups: P[v.index, g.group] = g.weight
    vs, fs, uvs, ps = [], [], [], []
    def nastro(p, n, l, uv0, peso, lung=.3): # striscia larga l lungo i punti p, appoggiata sulla normale n
        p, n = np.array(p), np.array(n); t = np.gradient(p, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; b = np.cross(t, n); b /= np.linalg.norm(b, axis=1)[:, None]; k0 = len(vs)
        for i in range(len(p)):
            for s in (-1, 1): vs.append(p[i] + b[i] * (l[i] if np.ndim(l) else l) / 2 * s); uvs.append((uv0[0] + .02 * s, uv0[1] + lung * i / len(p))); ps.append(peso[i])
        for i in range(len(p) - 1): a = k0 + 2 * i; fs.extend([(a, a + 1, a + 3, a + 2), (a + 2, a + 3, a + 1, a)])
    vicini = lambda q, k=14: (lambda d, j: (P[j] * (1 / (d[j] + .012) ** 2)[:, None]).sum(0) / (1 / (d[j] + .012) ** 2).sum())(*(lambda d: (d, np.argpartition(d, k)[:k]))(np.linalg.norm(V - q, axis=1)))
    if VR.get('grembiule'):
        g = VR['grembiule']; brac = np.array([any(s in n for s in ('Arm', 'Hand', 'Finger', 'Forearm', 'Clavicle')) for n in gruppi]); corpo = P[:, brac].sum(1) < .35; fc = F[corpo[F].all(1)]; B = np.concatenate([V[corpo]] + [V[fc] .transpose(1, 0, 2)[a] * w + V[fc].transpose(1, 0, 2)[b] * (1 - w) for a, b in ((0, 1), (1, 2), (2, 0)) for w in (.25, .5, .75)]); su, giu, vita = g.get('alto', 1.335), g.get('basso', .52), g.get('vita', 1.10); nr, nc = 26, 25; zz = np.linspace(su, giu, nr); ang = np.radians(np.linspace(-180, 180, 145)); R = np.zeros((nr, 145))
        def inviluppo(z): # guscio convesso della fetta di corpo a quella quota
            q = B[np.abs(B[:, 2] - z) < .035][:, :2]; q = q[np.lexsort((q[:, 1], q[:, 0]))]; m = lambda L: [h for h in __import__('functools').reduce(lambda h, p: ([h.pop() for _ in iter(lambda: len(h) > 1 and (h[-1][0] - h[-2][0]) * (p[1] - h[-2][1]) - (h[-1][1] - h[-2][1]) * (p[0] - h[-2][0]) <= 0, False)], h.append(p), h)[2], L, [])]; return np.array(m(list(q))[:-1] + m(list(q[::-1]))[:-1])
        for i, z in enumerate(zz):
            q = inviluppo(z); e = np.roll(q, -1, 0) - q
            for j, a in enumerate(ang): d = np.array([np.sin(a), -np.cos(a)]); de = d[0] * e[:, 1] - d[1] * e[:, 0]; de = np.where(np.abs(de) < 1e-9, 1e-9, de); t = (q[:, 0] * e[:, 1] - q[:, 1] * e[:, 0]) / de; s = (q[:, 0] * d[1] - q[:, 1] * d[0]) / de; ok = (t > 0) & (s >= -.001) & (s <= 1.001); R[i, j] = t[ok].max() if ok.any() else .12
        RP = R.copy(); anca = np.argmin(np.abs(zz - .88)); R[anca:] = np.maximum(R[anca:], R[anca] * np.linspace(1, .93, nr - anca)[:, None]) # la gonna cade dritta dai fianchi
        for _ in range(3): R[1:-1] = R[1:-1] * .5 + (R[:-2] + R[2:]) * .25; R[:, 1:-1] = R[:, 1:-1] * .5 + (R[:, :-2] + R[:, 2:]) * .25
        R = np.maximum(R, RP) + g.get('stacco', .009); lp, lv = g.get('petto', .125), np.radians(g.get('giro', 98)); k0 = len(vs); prof = lambda i, a: np.interp(a, ang, R[i])
        for i, z in enumerate(zz):
            t = np.clip((su - z) / (su - vita), 0, 1); x = lp + .05 * t ** 2.2; am = next((a for a in np.linspace(.1, 1.6, 200) if prof(i, a) * np.sin(a) >= x), 1.6); f = np.clip((t - .72) / .28, 0, 1); f = f * f * (3 - 2 * f); am = am * (1 - f) + lv * f
            for j in range(nc):
                s = j / (nc - 1) * 2 - 1; a = s * am; r = prof(i, a) + .014 * np.clip((.95 - z) / .2, 0, 1) + (.006 * np.sin(s * 9 + 1) * np.clip((.9 - z) / .3, 0, 1)); q = np.array([np.sin(a) * r, -np.cos(a) * r, z]); vs.append(q); uvs.append((.08 + .92 * (s + 1) / 2, 1 - i / (nr - 1)))
                w = vicini(q, 24) * ~brac; w = w / max(w.sum(), 1e-6); u = np.clip((.93 - z) / .22, 0, 1); c_ = np.clip(.5 + q[0] / .22, 0, 1); w2 = np.zeros(len(gruppi)); w2[G['Bip01 L Thigh']] = c_ * .84; w2[G['Bip01 R Thigh']] = (1 - c_) * .84; w2[G['Bip01 Pelvis']] = .16; ps.append(w * (1 - u) + w2 * u)
        for i in range(nr - 1):
            for j in range(nc - 1): a = k0 + i * nc + j; f = (a, a + nc, a + nc + 1, a + 1); fs.extend([f, f[::-1]])
        alb = BVHTree.FromPolygons([Vector(v) for v in V], [tuple(f) for f in F])
        def posa(q, s=.0095): p_, n_, *_ = alb.find_nearest(Vector(q)); return np.array(p_) + np.array(n_) * s, np.array(n_)
        angolo = lambda s: np.array(vs[k0 + (nc - 1 if s > 0 else 0)])
        giro = [angolo(1) + [-.014, .0, -.012]] + [posa((x, y, z)) for x, y, z in g.get('bretella', [[.112, -.10, 1.39], [.112, -.05, 1.45], [.105, 0, 1.485], [.085, .04, 1.505], [.045, .075, 1.515]])]; p1 = [giro[0]] + [q[0] for q in giro[1:]]; n1 = [np.array([.2, -.95, .1])] + [q[1] for q in giro[1:]]; c0, cn = posa((0, .085, 1.518))
        p_ = p1 + [c0] + [q * [-1, 1, 1] for q in p1[::-1]]; n_ = n1 + [cn] + [q * [-1, 1, 1] for q in n1[::-1]]; nastro(p_, n_, .024, (.035, .52), [vicini(q) for q in p_])
        iv = int(np.argmin(np.abs(zz - (vita - .035)))); aa = np.linspace(lv - .1, 2 * np.pi - lv + .1, 22); q = [np.array([np.sin(a) * r, -np.cos(a) * r, zz[iv]]) for a in aa for r in [np.interp((a + np.pi) % (2 * np.pi) - np.pi, ang, R[iv]) - .002]]; nastro(q, [np.array([np.sin(a), -np.cos(a), 0]) for a in aa], .026, (.035, .52), [vicini(k) for k in q])
    if VR.get('frangia'): # frangia a tendina: ciocche dalla riga in mezzo verso le tempie
        alb = BVHTree.FromPolygons([Vector(v) for v in V], [tuple(f) for f in F]); L = np.load(VR['punti'])['P'] + np.array(VR.get('sposta', [0, 0, 0])); zs = L[[105, 334], 2].mean(); za = L[10, 2]; testa = np.zeros(len(gruppi)); testa[G['Bip01 Head']] = 1
        def fronte(x, z, o_): p_, n_, *_ = alb.ray_cast(Vector((x, -.4, z)), Vector((0, 1, 0))); return np.array(p_) + np.array([0, -1, 0]) * o_, np.array([x * 6, -1, .3])
        for s in (1, -1):
            for k in range(9):
                a = k / 8; C_ = [(s * .003, za + .030 - .004 * a), (s * (.010 + .012 * a), za + .016 - .010 * (1 - a)), (s * (.022 + .022 * a), zs + .030 + .006 * a), (s * (.030 + .032 * a), zs + .008 - .010 * a), (s * (.036 + .034 * a), zs - .008 - .030 * a)]; t = np.linspace(0, 4, 11); X = np.interp(t, range(5), [q[0] for q in C_]); Z = np.interp(t, range(5), [q[1] for q in C_]); X, Z = (np.convolve(np.r_[A[0], A, A[-1]], [.25, .5, .25], 'valid') for A in (X, Z)); q = [fronte(x, z, .0035 + .0012 * (k % 3) + .006 * np.sin(i / 10 * np.pi)) for i, (x, z) in enumerate(zip(X, Z))]; nastro([v[0] for v in q], [v[1] / np.linalg.norm(v[1]) for v in q], .013 * np.array([.6, .9, 1, 1, 1, 1, .95, .85, .7, .45, .08]), (.04 + .05 * k, .87), [testa] * 11, .1)
    if VR.get('zaino'): # zaino sottile dietro la schiena, una bretella sola sulla spalla destra
        alb = BVHTree.FromPolygons([Vector(v) for v in V], [tuple(f) for f in F]); sp2 = np.zeros(len(gruppi)); sp2[G['Bip01 Spine2']] = .75; sp2[G['Bip01 Spine1']] = .25; k0 = len(vs); n1, n2 = 18, 9; xc, zc, lx, lz, pr = VR['zaino']; yb = max(V[(np.abs(V[:, 0] - xc) < lx * .6) & (np.abs(V[:, 2] - zc) < lz)][:, 1]) - .012
        for j in range(n2): # strati dal dorso all'esterno
            f = j / (n2 - 1); r = 1 - .28 * f ** 3.5; 
            for i in range(n1): t = 2 * np.pi * i / n1; cs, sn = np.cos(t), np.sin(t); vs.append(np.array([xc + np.sign(cs) * abs(cs) ** .45 * lx * r, yb + f * pr * (1 - .10 * sn), zc + np.sign(sn) * abs(sn) ** .55 * lz * r])); uvs.append((.12 + .8 * i / n1, .05 + .4 * f)); ps.append(sp2)
        for j in range(n2 - 1):
            for i in range(n1): a, b = k0 + j * n1 + i, k0 + j * n1 + (i + 1) % n1; fs.append((a, b, b + n1, a + n1))
        fs.append(tuple(k0 + (n2 - 1) * n1 + i for i in range(n1))); zi = [alb.find_nearest(Vector(q)) for q in [(-.115, .10, 1.36), (-.12, .07, 1.44), (-.125, .02, 1.485), (-.128, -.04, 1.46), (-.135, -.10, 1.38), (-.15, -.12, 1.29), (-.175, -.09, 1.20), (-.18, -.01, 1.13), (-.15, .09, 1.10)]]
        pz = [np.array(p) + np.array(n) * .008 for p, n, *_ in zi]; nz = [np.array(n) for p, n, *_ in zi]; q = 25; tt = np.linspace(0, len(pz) - 1, q); I3 = lambda A: np.array([np.interp(tt, np.arange(len(A)), np.array(A)[:, k]) for k in range(3)]).T; nastro(I3(pz), I3(nz), .042, (.035, .52), [vicini(p) for p in I3(pz)])
    if VR.get('toppa'): # scritta sul petto, nitida anche da vicino: [x, z, larga]
        xc, zc, la = VR['toppa']; alb = BVHTree.FromPolygons([Vector(v) for v in V], [tuple(f) for f in F]); k0 = len(vs); al = la * .10 / .88 * 2; nx, nz = 9, 3
        for j in range(nz):
            for i in range(nx): a, b = i / (nx - 1), j / (nz - 1); p, n, *_ = alb.ray_cast(Vector((xc + (a - .5) * la, -.5, zc + (b - .5) * al)), Vector((0, 1, 0))); vs.append(np.array(p) + np.array([0, -.0022, 0])); uvs.append((.10 + .88 * a, .55 + .10 * b)); ps.append(vicini(np.array(p)))
        for j in range(nz - 1):
            for i in range(nx - 1): a = k0 + j * nx + i; fs.append((a, a + 1, a + nx + 1, a + nx))
    if VR.get('cerchi'): # orecchini a cerchio: {dove [x, y, z], raggio}
        g = VR['cerchi']; testa = np.zeros(len(gruppi)); testa[G['Bip01 Head']] = 1; ra, fi, nn, mm = g.get('raggio', .017), g.get('filo', .0016), 18, 5
        for s in (1, -1):
            k0 = len(vs); x_, y_, z_ = g['dove']
            for i in range(nn):
                for j in range(mm): a, b = 2 * np.pi * i / nn, 2 * np.pi * j / mm; R_ = ra + fi * np.cos(b); vs.append(np.array([s * (x_ + fi * np.sin(b) + .002 * (1 - np.cos(a))), y_ + R_ * np.sin(a), z_ - ra + R_ * np.cos(a)])); uvs.append((.63 + .04 * i / nn, .93 + .04 * j / mm)); ps.append(testa)
            fs.extend([(k0 + i * mm + j, k0 + (i + 1) % nn * mm + j, k0 + (i + 1) % nn * mm + (j + 1) % mm, k0 + i * mm + (j + 1) % mm)[::s] for i in range(nn) for j in range(mm)])
    if VR.get('cravatta'): # nodo sotto il colletto e gamba che scende sul petto: {alto, basso, x}
        g = VR['cravatta']; alb = BVHTree.FromPolygons([Vector(v) for v in V], [tuple(f) for f in F]); za, zb_, x0 = g.get('alto', 1.43), g.get('basso', 1.08), g.get('x', 0); zz = np.concatenate([np.linspace(za, za - .038, 4), np.linspace(za - .044, zb_ + .03, 14), [zb_]]); la = np.concatenate([[.036, .044, .038, .028], np.linspace(.034, .086, 14), [.006]]); fu = np.concatenate([[.016, .022, .020, .013], np.linspace(.010, .008, 14), [.007]]); toc = []
        for z in zz: q, *_ = alb.ray_cast(Vector((x0, -.5, z)), Vector((0, 1, 0))); toc.append(q[1] if q else toc[-1])
        toc = np.array(toc); toc[3:] = np.minimum(toc[3:], np.convolve(np.r_[toc[3], toc[3:], toc[-1]], [1 / 3] * 3, 'valid')); pp = [np.array([x0, y - f, z]) for y, f, z in zip(toc, fu, zz)]
        k0 = len(vs); C_ = [(-.5, -.75), (-.47, -.1), (0, .25), (.47, -.1), (.5, -.75)] # un pezzo solo: bordi girati verso la camicia, al centro un filo di pancia
        for i, (p, l, f_) in enumerate(zip(pp, la, fu)):
            for a, b in C_: vs.append(p + np.array([a * l, -b * f_, 0])); uvs.append((.79 + .16 * (a + .5), .60 + .3 * i / len(pp))); ps.append(vicini(p))
        fs.extend([(k0 + i * 5 + j, k0 + i * 5 + 5 + j, k0 + i * 5 + 6 + j, k0 + i * 5 + 1 + j) for i in range(len(pp) - 1) for j in range(4)])
    if VR.get('occhiali'):
        g = VR['occhiali']; L = np.load(VR['punti'])['P'] + np.array(VR.get('sposta', [0, 0, 0])); ce = [L[[33, 133]].mean(0), L[[362, 263]].mean(0)]; ox = (np.abs(ce[0][0]) + np.abs(ce[1][0])) / 2 + g.get('largo_centro', .002); oz = (ce[0][2] + ce[1][2]) / 2 + g.get('su', -.003); y0 = min(L[[168, 6, 105, 334, 66, 296]][:, 1]) - g.get('avanti', .004); a, b, e = g.get('mezza', [.027, .0205, 4.2]); sp = g.get('spessore', [.0055, .0032]); pr = .0042; testa = np.zeros(len(gruppi)); testa[G['Bip01 Head']] = 1; nn = 28; q_ = V[(np.abs(V[:, 1] - .002) < .02) & (np.abs(V[:, 2] - (ce[0][2] + ce[1][2]) / 2 - .007) < .02) & (np.abs(V[:, 0]) < .12)]; auto = np.abs(q_[:, 0]).max() + g.get('tempia', .0015); curva = lambda x: y0 + 2.2 * np.maximum(0, np.abs(x) - .012) ** 2
        def pezzo(q, f): k = len(vs); vs.extend(q); uvs.extend([(.02 + .03 * (i % 2), .1 + .3 * i / len(q)) for i in range(len(q))]); ps.extend([testa] * len(q)); fs.extend([tuple(k + i for i in t) for t in f])
        def scatola(c0, c1, l, h): # asta fra due punti, larga l e alta h
            c0, c1 = np.array(c0), np.array(c1); t = c1 - c0; t /= np.linalg.norm(t); s = np.cross(t, [0, 0, 1]); s /= np.linalg.norm(s); u = np.cross(s, t); q = [c + s * i * l / 2 + u * j * h / 2 for c in (c0, c1) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; pezzo(q, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (3, 2, 1, 0), (4, 5, 6, 7)])
        for s in (1, -1):
            q = []
            for i in range(nn):
                t = 2 * np.pi * i / nn; cs, sn = np.cos(t), np.sin(t); X, Z = np.sign(cs) * abs(cs) ** (2 / e) * a, np.sign(sn) * abs(sn) ** (2 / e) * b; X += .0018 * sn * np.sign(cs) * abs(cs); g_ = sp[1] + (sp[0] - sp[1]) * np.clip(sn * 1.5 + .3, 0, 1); n = np.array([cs / a, sn / b]); n /= np.linalg.norm(n)
                for k, d in ((0, 0), (1, 0), (1, 1), (0, 1)): x = s * (ox + X + n[0] * g_ * k); q.append([x, curva(x) + d * pr - .001, oz + Z + n[1] * g_ * k])
            f = [((i * 4 + k), (i * 4 + (k + 1) % 4), ((i + 1) % nn * 4 + (k + 1) % 4), ((i + 1) % nn * 4 + k)) for i in range(nn) for k in range(4)]; pezzo(q, f if s > 0 else [t[::-1] for t in f]); xo = s * (ox + a + sp[0] * .6); zo = oz + b * g.get('asta_alta', .55); ear = np.array(g.get('orecchio') or [auto, .004, ce[0][2] / 2 + ce[1][2] / 2 + .007]) * [s, 1, 1]
            scatola([xo - s * .003, curva(xo) + .001, zo], [xo + s * .004, curva(xo) + .012, zo], .0075, .0085); scatola([xo + s * .0025, curva(xo) + .010, zo], ear, .0032, .0075); scatola(ear, ear + [-s * .003, .022, -.022], .0032, .006)
        scatola([-(ox - a) , y0, oz + b * .42], [ox - a, y0, oz + b * .42], .0042, .0055)
    me = bpy.data.meshes.new('aggiunte'); me.from_pydata([list(v) for v in vs], [], fs); n = bpy.data.objects.new('aggiunte', me); bpy.context.scene.collection.objects.link(n); u = me.uv_layers.new(name=o.data.uv_layers.active.name).data
    for l in me.loops: a, b = uvs[l.vertex_index]; u[l.index].uv = ((cx + a * cw) / W, (cy + (b * .998 + .001) * ch) / H)
    for q in gruppi: n.vertex_groups.new(name=q)
    for i, w in enumerate(ps):
        w = np.asarray(w); j = np.argsort(w)[-4:]; t = w[j].sum()
        for k in j:
            if w[k] > .01: n.vertex_groups[int(k)].add([i], float(w[k] / t), 'REPLACE')
    me.materials.append(o.data.materials[0]); me.attributes.new('capello', 'INT', 'FACE')
    # punti gia' in metri: stesso posto del corpo
    n.matrix_world.identity(); I = np.linalg.inv(np.array(o.matrix_world)); from mathutils import Matrix; me.transform(Matrix(I.tolist())); bpy.context.view_layer.update(); n.parent = o.parent; n.matrix_world = o.matrix_world.copy()
    for f in me.polygons: f.use_smooth = True
    bpy.ops.object.select_all(action='DESELECT'); n.select_set(True); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.join(); print('aggiunte', len(vs), 'punti', len(fs), 'facce')
