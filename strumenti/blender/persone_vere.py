# Persone fatte da artisti su foto di persone vere: raccolta Microsoft Rocketbox (Copyright (c) 2020 Microsoft, licenza MIT). Prende il modello, unisce le trame in una sola e lo esporta con due livelli di dettaglio.
#   strumenti/blender.sh strumenti/blender/persone_vere.py <nome>     (elenco e ritocchi in persone_vere.json; la raccolta sta in $ROCKETBOX)
import bpy, bmesh, sys, os, glob, json, math
import numpy as np
QUI = os.path.dirname(os.path.abspath(__file__)); LAV = '/opt/lavoro/persone/lav/'; RB = os.environ.get('ROCKETBOX', '/home/user/microsoft/microsoft-rocketbox/Assets/Avatars')
nome = sys.argv[sys.argv.index('--') + 1]; C = json.load(open(QUI + '/../persone/persone_vere.json'))['persone'][nome]; mod = C['modello']; D = glob.glob(f'{RB}/*/{mod}')[0]; lato = C.get('lato', 1024)
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=glob.glob(f'{D}/Export/{mod}_facial.fbx')[0], use_image_search=False)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); pezzi = [o for o in bpy.data.objects if o.type == 'MESH']
for o in pezzi:
    if o.data.shape_keys: bpy.context.view_layer.objects.active = o; o.active_shape_key_index = 0; o.shape_key_clear()
o = max(pezzi, key=lambda x: len(x.data.polygons)); me = o.data; VR = C.get('vero'); DT = glob.glob(f"{RB}/*/{C['testa_da']}")[0] if C.get('testa_da') else None; VR and (sys.path.insert(0, QUI), __import__('persona_del_paese').forma(o, {**VR, **({'punti': None} if DT else {})}), DT and __import__('persona_del_paese').cambia_testa(o, arm, VR, DT)) # persone del paese: viso e corporatura
# ---------- una trama sola: corpo a sinistra, testa a destra in alto, capelli e ciglia (trasparenti) sotto la testa
def leggi(p, a=False):
    i = bpy.data.images.load(p); i.colorspace_settings.name = 'Non-Color'; w, h = i.size; v = np.empty(w * h * 4, 'f4'); i.pixels.foreach_get(v); return v.reshape(h, w, 4)
def riduci(v, w, h):
    H, W = v.shape[:2]
    if W < w or H < h: v = np.repeat(np.repeat(v, max(1, h // H), 0), max(1, w // W), 1); H, W = v.shape[:2]
    return v.reshape(h, H // h, w, W // w, v.shape[2]).mean((1, 3))
def riduci_a(v, w, h): # i capelli non devono portarsi dietro il colore del vuoto
    a = v[..., 3:]; q = v.copy(); q[..., :3] *= a; q = riduci(q, w, h); q[..., :3] /= np.maximum(q[..., 3:], .003); return q
def spandi(v, n=10): # il colore dei capelli continua oltre il bordo, senno' resta l'orlo chiaro
    c, a = v[..., :3].copy(), v[..., 3] > .25
    for _ in range(n):
        s = np.zeros_like(c); k = np.zeros(a.shape)
        for d, x in ((1, 0), (-1, 0), (1, 1), (-1, 1)): b = np.roll(a, d, x); s += np.roll(c, d, x) * b[..., None]; k += b
        m = ~a & (k > 0); c[m] = s[m] / k[m][:, None]; a = a | m
    v = v.copy(); v[..., :3] = c; return v
import re
pre = o.data.materials[0].name.split('_')[0] + '_' # in qualche cartella ci sono le trame di due persone
nomi_ = {re.sub(r'(_a)?\.tga$', '', os.path.basename(f).split('_', 1)[1]): f for f in glob.glob(f'{D}/Textures/{pre}*.tga')}; trova = lambda k: [nomi_[k]] if k in nomi_ else []
if DT: pt = VR['pre_testa']; [nomi_.pop(k) for k in list(nomi_) if not k.startswith('body')]; nomi_.update({k: f for k, f in ((re.sub(r'(_a)?\.tga$', '', os.path.basename(f).split('_', 1)[1]), f) for f in glob.glob(f'{DT}/Textures/{pt}*.tga')) if not k.startswith('body')}) # testa di un altro modello
T = {k: trova(k) for k in ('body_color', 'body_normal', 'body_specular', 'head_color', 'head_normal', 'head_specular', 'opacity_color')}
if VR: T.update({k + '_color': [VR[k]] for k in ('head', 'body') if VR.get(k)})
L = lato; celle = {'body': (0, 0, L, L), 'head': (L, 0, L, L)}; W, H = 2 * L, L # in pixel dal basso
op = leggi(T['opacity_color'][0]) if T['opacity_color'] else None
if op is not None and VR and VR.get('ciocche'): l_ = op[..., :3].mean(-1); op[..., :3] = np.array(VR['ciocche'], 'f4') * np.clip(l_ / np.median(l_[op[..., 3] > .5]), .35, 2.4)[..., None] ** VR.get('ciocche_forza', 1.2) # ciocche dello stesso colore della testa
if op is not None: celle['opacity'] = (W, 0, L // 2 if op.shape[1] < op.shape[0] else L, L); W += celle['opacity'][2]
altre = sorted(k[:-6] for k in nomi_ if k.endswith('_color') and k[:-6] not in ('body', 'head', 'opacity'))
for i, k in enumerate(altre): celle[k] = (W + (i // 2) * (L // 2), (i % 2) * (L // 2), L // 2, L // 2)
W += (len(altre) + 1) // 2 * (L // 2)
if VR and (any(VR.get(k) for k in ('grembiule', 'occhiali', 'zaino', 'frangia', 'cerchi', 'cravatta'))): celle['aggiunte'] = (W, 0, L // 2, L); W += L // 2
T.update({f'{k}_{t}': trova(f'{k}_{t}') or (trova(k.replace('_opacity', '') + '_' + t) if t != 'color' else []) for k in altre for t in ('color', 'normal', 'specular')})
col = np.ones((H, W, 4), 'f4'); nor = np.ones((H, W, 4), 'f4'); nor[..., :3] = (.5, .5, 1); spe = np.full((H, W, 1), .15, 'f4')
for k in ['body', 'head'] + altre:
    x, y, w, h = celle[k]; q = riduci(leggi(T[k + '_color'][0]), w, h); q[..., 3] = q[..., 3] if 'opacity' in k else 1; col[y:y + h, x:x + w] = q; 
    if T[k + '_normal']: nor[y:y + h, x:x + w, :3] = riduci(leggi(T[k + '_normal'][0]), w, h)[..., :3]
    if T[k + '_specular']: spe[y:y + h, x:x + w] = riduci(leggi(T[k + '_specular'][0]), w, h)[..., :3].mean(-1, keepdims=True)
if op is not None: x, y, w, h = celle['opacity']; col[y:y + h, x:x + w] = spandi(riduci_a(op, w, h))
if 'aggiunte' in celle: from persona_del_paese import trama_aggiunte; x, y, w, h = celle['aggiunte']; col[y:y + h, x:x + w], spe[y:y + h, x:x + w] = trama_aggiunte(VR, w, h)
np.savez_compressed(LAV + nome + '_vera.npz', spe=spe, celle=json.dumps(celle))
# ritocchi: rettangoli della trama (testa o corpo, coordinate 0..1 dal basso) coperti col colore di accanto, o ridipinti
for k, x0, y0, x1, y1, *c_ in C.get('copri', []):
    x, y, w, h = celle[k]; X0, X1, Y0, Y1 = (int(x + x0 * w), int(x + x1 * w), int(y + y0 * h), int(y + y1 * h)); n_ = X1 - X0
    if c_: g_ = col[Y0:Y1, X0:X1, :3].mean(-1, keepdims=True); col[Y0:Y1, X0:X1, :3] = np.array(c_[0]) * np.clip(g_ / max(.02, float(np.percentile(g_, 80))), .3, 1.2)
    else:
        a_, b_ = col[Y0:Y1, X0 - 3:X0, :3].mean(1, keepdims=True), col[Y0:Y1, X1:X1 + 3, :3].mean(1, keepdims=True); t_ = np.linspace(0, 1, n_)[None, :, None]; col[Y0:Y1, X0:X1, :3] = a_ * (1 - t_) + b_ * t_ + np.random.default_rng(1).normal(0, .008, (Y1 - Y0, n_, 1)); nor[Y0:Y1, X0:X1, :3] = (.5, .5, 1)
for k, x0, y0, x1, y1, c_ in C.get('strisce', []): # la riga chiara sul fianco dei pantaloni diventa una banda del colore dato
    x, y, w, h = celle[k]; X0, X1, Y0, Y1 = (int(x + x0 * w), int(x + x1 * w), int(y + y0 * h), int(y + y1 * h)); q_ = col[Y0:Y1, X0:X1, :3]; m_ = q_.mean(-1) > .38
    for i_ in range(9): m_ = m_ | np.roll(m_, 1, 1) | np.roll(m_, -1, 1)
    q_[m_] = np.array(c_)
def scrivi(v, n, k=1):
    v = riduci(v, W // k, H // k) if k > 1 else v; i = bpy.data.images.new(n, W // k, H // k, alpha=True); i.colorspace_settings.name = 'Non-Color'; i.alpha_mode = 'CHANNEL_PACKED'; i.pixels.foreach_set(np.ascontiguousarray(v, 'f4').ravel()); i.filepath_raw = LAV + n + '.png'; i.file_format = 'PNG'; i.save(); i.name = n; return i
tipo = [next((k for k in sorted(altre, key=len, reverse=True) + ['opacity', 'body', 'head'] if k in (m.name.lower() if m else '')), 'body') for m in me.materials]; uv = me.uv_layers.active.data; fuori = 0
for f in me.polygons:
    x, y, w, h = celle[tipo[f.material_index]]
    c = [uv[i].uv.copy() for i in f.loop_indices]; du, dv = math.floor(min(q[0] for q in c) + 1e-4), math.floor(min(q[1] for q in c) + 1e-4)
    for i, q in zip(f.loop_indices, c): u, v = q[0] - du, q[1] - dv; fuori += u > 1.002 or v > 1.002; uv[i].uv = ((x + min(1, u) * w) / W, (y + min(1, v) * h) / H)
print(nome, 'uv fuori', fuori, 'celle', celle)
# ---------- zone da ricolorare: maglia (rosso), pantaloni (blu) e capelli (trasparenza) in una maschera
rou = np.ones((H, W, 4), 'f4'); rou[..., 1:2] = np.clip(.92 - spe * 1.1, .38, 1); rou[..., 0] = rou[..., 2] = 0; mis = {}
if C.get('tinte'):
    mw = np.array(o.matrix_world); PV = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', PV); PV = PV.reshape(-1, 3) @ mw[:3, :3].T + mw[:3, 3]; PV[:, 2] -= PV[:, 2].min()
    pos = np.full((H, W, 3), np.nan, 'f4'); me.calc_loop_triangles()
    for t in me.loop_triangles:
        q = np.array([uv[i].uv[:] for i in t.loops]) * (W, H) - .5; p = PV[list(t.vertices)]; x0, y0 = np.floor(q.min(0)).astype(int) - 1; x1, y1 = np.ceil(q.max(0)).astype(int) + 2; x0, y0 = max(0, x0), max(0, y0); x1, y1 = min(W, x1), min(H, y1); (ax, ay), (bx, by), (cx, cy) = q; de = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(de) < 1e-6 or x1 <= x0 or y1 <= y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1), np.arange(y0, y1)); a = ((by - cy) * (X - cx) + (cx - bx) * (Y - cy)) / de; b_ = ((cy - ay) * (X - cx) + (ax - cx) * (Y - cy)) / de; g = 1 - a - b_; k = (a > -.06) & (b_ > -.06) & (g > -.06); pos[Y[k], X[k]] = (a[..., None] * p[0] + b_[..., None] * p[1] + g[..., None] * p[2])[k]
    for _ in range(9): # la zona continua un poco oltre il bordo dei pezzi, senno' restano le cuciture del colore vecchio
        v_ = np.isnan(pos[..., 0])
        for d, x_ in ((1, 0), (-1, 0), (1, 1), (-1, 1)): r_ = np.roll(pos, d, x_); k = v_ & ~np.isnan(r_[..., 0]); pos[k] = r_[k]; v_ &= ~k
    z = pos[..., 2]; testa_o = arm.matrix_world @ arm.data.bones['Bip01 Head'].head_local; terra = min((o.matrix_world @ v.co).z for v in me.vertices); occhi = [np.array(arm.matrix_world @ arm.data.bones[f'Bip01 {k}Eye'].head_local) - (0, 0, terra) for k in 'LR']
    hx, hy, hw, hh = celle['head']; bx0, by0, bw, bh = celle['body']; tc_ = col[hy:hy + hh, hx:hx + hw, :3]; ph = pos[hy:hy + hh, hx:hx + hw]
    guancia = [np.linalg.norm(ph - (e + np.array((0, -.02, -.035))), axis=-1) < .018 for e in occhi]; pelle = np.median(tc_[guancia[0] | guancia[1]], 0); cro = lambda v: v[..., :3] / np.maximum(v[..., :3].sum(-1, keepdims=True), .02); lum = lambda v: v[..., :3] @ np.array((.3, .59, .11), 'f4'); print('pelle', pelle)
    B = col[by0:by0 + bh, bx0:bx0 + bw]; zb = z[by0:by0 + bh, bx0:bx0 + bw]; pb = pos[by0:by0 + bh, bx0:bx0 + bw]; ePelle = (np.linalg.norm(cro(B) - cro(pelle), axis=-1) < C.get('pelle', .045)) & (lum(B) > lum(pelle) * .45) if C.get('pelle', 1) else np.zeros(zb.shape, bool)
    def liscia(k, n=2):
        k = k.astype('f4')
        for _ in range(n): k = (k + np.roll(k, 1, 0) + np.roll(k, -1, 0) + np.roll(k, 1, 1) + np.roll(k, -1, 1)) / 5
        return k
    lin = lambda v: np.where(v[..., :3] <= .04045, v[..., :3] / 12.92, ((np.maximum(v[..., :3], 0) + .055) / 1.055) ** 2.4) @ np.array((.3, .59, .11), 'f4'); rif = [1, 1, 1]
    vita = C.get('vita', .98); collo = C.get('collo', 1.66); ok = np.isfinite(zb) & ~ePelle & ~((np.abs(pb[..., 0]) > .3) & (zb < C.get('polso', 0))); LB = np.concatenate([cro(B) * 1.6, lum(B)[..., None] * .8], -1); lato_ = np.abs(pb[..., 0])
    cM = np.median(LB[ok & (zb > 1.15) & (zb < 1.4) & (lato_ < .2)], 0); cP = np.median(LB[ok & (zb > .45) & (zb < .8) & (lato_ < .3)], 0); dM, dP = (np.linalg.norm(LB - c, axis=-1) for c in (cM, cP)); fa = C.get('fascia', .16)
    banda = (zb > vita - fa) & (zb < vita + fa * .6); mano_ = lato_ > .33 # le maniche scendono fino al polso
    zone = {0: ok & (zb < collo) & ((zb >= vita + fa * .6) | (mano_ & (zb > .6)) | (banda & (dM < dP) & (dM < .4))), 2: ok & ~mano_ & (((zb <= vita - fa) & (zb > .17)) | (banda & (dP <= dM) & (dP < .3)) | ((zb <= .17) & (dP < .13)))}
    for ch, k in zone.items():
        if not C['tinte'].get('maglia' if ch == 0 else 'pantaloni'): continue
        if ch == 0 and C.get('solo'): k = k & (dM < C['solo'])
        k = liscia(liscia(k, 3) > .5, 1); rif[ch // 2] = float(np.percentile(lin(B)[k > .9], 80)); rou[by0:by0 + bh, bx0:bx0 + bw, ch] = k
    if C['tinte'].get('capelli'):
        vicino = np.min([np.linalg.norm(ph - e, axis=-1) for e in occhi], 0); alto = ph[..., 2] > occhi[0][2] - (.3 if C['sesso'] == 'f' else .11); ls = lum(pelle); k = np.clip((C.get('scuro', .74) * ls - lum(tc_)) / (.28 * ls), 0, 1) * (np.isfinite(ph[..., 2]) & alto) * np.clip((vicino - .02) / .012, 0, 1)
        k *= ~((ph[..., 1] < occhi[0][1] + .05) & (ph[..., 2] < occhi[0][2] - .03) & (np.abs(ph[..., 0]) < .05)) # la bocca no
        h = np.zeros((H, W), 'f4'); h[hy:hy + hh, hx:hx + hw] = liscia(k, 1)
        if 'opacity' in celle: x, y, w, q = celle['opacity']; h[y:y + q, x:x + w] = 1
        rif[2] = float(np.percentile(lin(col)[(h > .9) & (col[..., 3] > .5)], 75)); rou[..., 3] = 1 - h
    mis['rif'] = [round(r, 4) for r in rif]; print('rif', mis['rif'], 'colori', cM, cP)
ic, ino, iro = scrivi(col, nome + '_c'), scrivi(nor, nome + '_n', 2), scrivi(rou, nome + '_r', 2 if C.get('tinte') else 4)
m = bpy.data.materials.new('persona'); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; b = n['Principled BSDF']; tc = n.new('ShaderNodeTexImage'); tc.image = ic; ic.colorspace_settings.name = 'sRGB'; l.new(tc.outputs[0], b.inputs['Base Color']); l.new(tc.outputs[1], b.inputs['Alpha'])
tn = n.new('ShaderNodeTexImage'); tn.image = ino; nm = n.new('ShaderNodeNormalMap'); l.new(tn.outputs[0], nm.inputs[1]); l.new(nm.outputs[0], b.inputs['Normal'])
tr = n.new('ShaderNodeTexImage'); tr.image = iro; se = n.new('ShaderNodeSeparateColor'); l.new(tr.outputs[0], se.inputs[0]); l.new(se.outputs[1], b.inputs['Roughness']); l.new(se.outputs[2], b.inputs['Metallic'])
# ---------- mani rilassate per chi non ha le dita mobili: le dita si piegano verso il palmo e la posa diventa quella di riposo
if C.get('ossa') != 'piene':
    from mathutils import Matrix, Quaternion
    bpy.context.view_layer.objects.active = arm; bpy.context.view_layer.update()
    for l in 'LR':
        B_ = arm.data.bones; hd = B_[f'Bip01 {l} Hand'].head_local; k1, k4 = B_[f'Bip01 {l} Finger1'].head_local, B_[f'Bip01 {l} Finger4'].head_local; av = ((k1 + k4) / 2 - hd).normalized(); lat = (k4 - k1).normalized(); pol = B_[f'Bip01 {l} Finger0'].head_local
        palmo = av.cross(lat).normalized(); palmo = palmo if palmo.dot(pol - (k1 + hd) / 2) > 0 else -palmo
        for d in range(5):
            for j, q in enumerate(('', '1', '2')):
                pb_ = arm.pose.bones[f'Bip01 {l} Finger{d}{q}']; dr = (pb_.tail - pb_.head).normalized() if j < 2 or d else (pb_.head - arm.pose.bones[f'Bip01 {l} Finger{d}1'].head).normalized(); ax = av.cross(palmo).normalized(); an = math.radians((8, 10, 8)[j] if d == 0 else (16 + 3 * d, 26 + 2 * d, 16)[j])
                pb_.matrix = Matrix.Translation(pb_.head) @ Quaternion(ax, an).to_matrix().to_4x4() @ Matrix.Translation(-pb_.head) @ pb_.matrix; bpy.context.view_layer.update()
    md = next(x for x in o.modifiers if x.type == 'ARMATURE'); n_ = md.name; bpy.context.view_layer.objects.active = o
    if o.data.shape_keys: o.shape_key_clear()
    bpy.ops.object.modifier_apply(modifier=n_); bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='POSE'); bpy.ops.pose.armature_apply(selected=False); bpy.ops.object.mode_set(mode='OBJECT'); md = o.modifiers.new('Armature', 'ARMATURE'); md.object = arm
if C.get('via'): # oggettini da togliere (cartellini, penne): facce che pescano in un rettangolo della trama
    bm = bmesh.new(); bm.from_mesh(me); lu = bm.loops.layers.uv.active; R_ = [((celle[k][0] + a * celle[k][2]) / W, (celle[k][1] + b * celle[k][3]) / H, (celle[k][0] + c * celle[k][2]) / W, (celle[k][1] + d * celle[k][3]) / H) for k, a, b, c, d in C['via']]
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if any(all(a < l_[lu].uv.x < c and b < l_[lu].uv.y < d for l_ in f.loops) for a, b, c, d in R_)], context='FACES'); bm.to_mesh(me); bm.free()
if C.get('togli'):
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm, geom=[f for f in bm.faces if tipo[f.material_index] in C['togli']], context='FACES'); bm.to_mesh(me); bm.free()
ops = [k for k, t in enumerate(tipo) if t == 'opacity']; att = me.attributes.new('capello', 'INT', 'FACE')
for f in me.polygons: att.data[f.index].value = int(f.material_index in ops); f.material_index = 0
me.materials.clear(); me.materials.append(m); bpy.context.view_layer.objects.active = o; o.name = 'lod0'
if 'aggiunte' in celle: from persona_del_paese import aggiungi; aggiungi(o, arm, VR, celle['aggiunte'], W, H)
o1 = o.copy(); o1.data = o.data.copy(); o1.name = 'lod1'; bpy.context.scene.collection.objects.link(o1); bpy.context.view_layer.objects.active = o1; md = o1.modifiers.new('d', 'DECIMATE'); md.ratio = C.get('lod1', 1500) / len(o1.data.polygons); o1.modifiers.move(len(o1.modifiers) - 1, 0); bpy.ops.object.modifier_apply(modifier='d')
for x in list(bpy.data.objects):
    if x not in (o, o1, arm): bpy.data.objects.remove(x)
for x in (o, o1): x.data.name = x.name
if C.get('alto'):
    zz = [(o.matrix_world @ v.co).z for v in o.data.vertices]; k = C['alto'] / (max(zz) - min(zz))
    for x in (arm, o, o1):
        if x.parent is None: x.scale = x.scale * k; x.location = x.location * k
    bpy.context.view_layer.update()
arm.animation_data_clear(); [setattr(pb, 'matrix_basis', pb.matrix_basis.Identity(4)) for pb in arm.pose.bones]
bpy.ops.object.select_all(action='SELECT'); bpy.ops.export_scene.gltf(filepath=LAV + nome + '.glb', export_format='GLB', use_selection=True, export_animations=False, export_yup=True, export_skins=True, export_morph=False, export_image_format='AUTO')
z = np.array([o.matrix_world @ v.co for v in o.data.vertices])[:, 2]; json.dump({**mis, 'testa': round(L / W, 5), 'altezza': round(float(z.max() - z.min()), 3), 'triangoli': sum(len(f.vertices) - 2 for f in o.data.polygons), 'lod1': len(o1.data.polygons)}, open(LAV + nome + '_misure.txt', 'w')); print('FATTO', nome, z.max() - z.min())
