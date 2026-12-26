# Il viso di una persona vera su un modello della raccolta: sposta i punti della testa finche' coincidono con le immagini, poi stende sul viso i colori dell'immagine buona (senza occhiali: quelli si mettono in 3D).
# python -I viso_vero.py conf.json   → <uscita>_punti.npz (spostamenti di tutti i punti del modello) e <uscita>_testa.png (trama della testa) + anteprime
import sys, json, numpy as np, cv2
from PIL import Image
from scipy.optimize import least_squares
from scipy.sparse import lil_matrix
from scipy.sparse.linalg import lsqr
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation as Ro
from scipy.interpolate import RBFInterpolator
import mediapipe as mp
C = json.load(open(sys.argv[1])); D = np.load(C['dati'], allow_pickle=True); V, F, UV, mat = D['V'].astype(float), D['F'], D['UV'].astype(float), D['mat']; nomi = [str(x) for x in D['nomi']]; osso = dict(zip([str(x) for x in D['ossa']], D['pos'])); OUT = C['uscita']; O = {'peso_simm': 1.2, 'peso_vicini': 3., 'peso_base': .12, **C.get('opzioni', {})}
tst = np.array(['head' in nomi[m] for m in mat]); F, UV = F[tst], UV[tst]; UV = UV - np.floor(UV.min(1, keepdims=True) + 1e-4); tex0 = np.asarray(Image.open(C['trama']).convert('RGB'), 'f4') / 255; cu = UV.mean(1); BU = np.array(C.get('buchi', [[0, 0, .21, .42], [.2, 0, .36, .17]])); dentro = np.zeros(len(F), bool) # bocca interna e occhi: pezzi della trama da non toccare
for x0, y0, x1, y1 in BU: dentro |= (cu[:, 0] > x0) & (cu[:, 0] < x1) & (cu[:, 1] > y0) & (cu[:, 1] < y1)
cy, cz = osso['Bip01 Head'][1], osso['Bip01 LEye'][2]; CEN = np.array([0, cy, cz]); usati = np.unique(F); lisci = lambda V, F=F: (lambda n: n / (np.linalg.norm(n, axis=1)[:, None] + 1e-12))(sum((lambda N: (np.add.at(N, F[:, k], np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])), N)[1])(np.zeros_like(V)) for k in range(3)))
_, sald = np.unique(np.round(V, 5), axis=0, return_inverse=True)
def salda(n): s = np.zeros((sald.max() + 1, 3)); np.add.at(s, sald, n); s = s[sald]; return s / (np.linalg.norm(s, axis=1)[:, None] + 1e-12)
def tela(p, z, W, H, F=F, dietro=True):
    Z, I, B = np.full((H, W), 1e9), np.full((H, W), -1), np.zeros((H, W, 3))
    for k, t in enumerate(F):
        a, b, c = p[k] if p.ndim == 3 else p[t]; d = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
        if abs(d) < 1e-9 or (dietro and d >= 0): continue
        x0, x1 = max(0, int(min(a[0], b[0], c[0]))), min(W, int(max(a[0], b[0], c[0])) + 2); y0, y1 = max(0, int(min(a[1], b[1], c[1]))), min(H, int(max(a[1], b[1], c[1])) + 2)
        if x1 <= x0 or y1 <= y0: continue
        xx, yy = np.meshgrid(np.arange(x0, x1), np.arange(y0, y1)); w1 = ((xx - a[0]) * (c[1] - a[1]) - (yy - a[1]) * (c[0] - a[0])) / d; w2 = ((b[0] - a[0]) * (yy - a[1]) - (b[1] - a[1]) * (xx - a[0])) / d; w0 = 1 - w1 - w2; e = -1e-6 if dietro else -.03; zz = w0 * z[t[0]] + w1 * z[t[1]] + w2 * z[t[2]]; q = (w0 >= e) & (w1 >= e) & (w2 >= e) & (zz < Z[y0:y1, x0:x1])
        Z[y0:y1, x0:x1][q] = zz[q]; I[y0:y1, x0:x1][q] = k; B[y0:y1, x0:x1][q] = np.stack([w0, w1, w2], -1)[q]
    return I, B, Z
def proietta(c, X): X = (X - CEN) @ Ro.from_rotvec(c[:3]).as_matrix().T; z = np.exp(c[6]) + X[:, 1]; s = c[3] * np.exp(c[6]); return np.c_[c[4] + s * X[:, 0] / z, c[5] - s * X[:, 2] / z], z
def campiona(t, u, v):
    t = np.asarray(t, 'f4'); h, w = t.shape[:2]; u = np.clip(u, 0, w - 1.001); v = np.clip(v, 0, h - 1.001); a, b = u.astype(int), v.astype(int); x, y = (u - a).astype('f4'), (v - b).astype('f4')
    if t.ndim == 3: x, y = x[..., None], y[..., None]
    return (t[b, a] * (1 - x) + t[b, a + 1] * x) * (1 - y) + (t[b + 1, a] * (1 - x) + t[b + 1, a + 1] * x) * y
def resa(V, tex, cam, W, H, luce=True):
    p, z = proietta(cam, V); I, B, _ = tela(p, z, W, H); s = I >= 0; im = np.full((H, W, 3), .3, 'f4'); k = I[s]; uv = np.einsum('ni,nic->nc', B[s], UV[k]); h, w = tex.shape[:2]; c = campiona(tex, uv[None, :, 0] * w - .5, (1 - uv[None, :, 1]) * h - .5)[0]
    if luce: n = np.einsum('ni,nic->nc', B[s], salda(lisci(V))[F[k]]); c = c * (.5 + .6 * np.clip(n @ np.array([.35, -.8, .48]), 0, 1))[:, None]
    im[s] = c; return im.clip(0, 1), I, B
FM = mp.solutions.face_mesh.FaceMesh(static_image_mode=True, max_num_faces=1, refine_landmarks=True, min_detection_confidence=.2)
FRONTE = np.array([0, 0, 0, 2600., 350, 380, .1])
def aggancia(V):
    im, I, B = resa(V, tex0, FRONTE, 700, 760); im8 = (im * 255).astype('u1'); r = FM.process(im8).multi_face_landmarks
    if not r: Image.fromarray(im8).save(OUT + '_base.png'); raise SystemExit('viso base non trovato')
    p = np.array([(q.x * 700, q.y * 760) for q in r[0].landmark])[:468]; ys, xs = np.nonzero(I >= 0); d, j = cKDTree(np.c_[xs, ys]).query(p); return F[I[ys[j], xs[j]]], B[ys[j], xs[j]]
OVALE = [10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]
OCCHI = [33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246,362,382,381,380,374,373,390,249,263,466,388,387,386,385,384,398]
LAB = [61,146,91,181,84,17,314,405,321,375,291,409,270,269,267,0,37,39,40,185,78,95,88,178,87,14,317,402,318,324,308,415,310,311,312,13,82,81,80,191]
foto = []
for f in C['foto']: J = json.load(open(f['punti'])); q = np.array(J['p'])[:468, :2]; foto.append({**f, 'w': J['w'], 'h': J['h'], 'y': q, 's': np.linalg.norm(np.ptp(q, 0))})
tr, ba = aggancia(V); P0 = np.einsum('ni,nic->nc', ba, V[tr]); spec = cKDTree(P0).query(P0 * [-1, 1, 1])[1]; vic = cKDTree(P0).query(P0, k=7)[1][:, 1:]; Dl = np.zeros((468, 3)); cam = [None] * len(foto)
for giro in range(12):
    X = P0 + Dl; r_, w_, J_ = [], [], []
    for i, f in enumerate(foto):
        pe = np.full(468, .8); pe[OVALE] = f.get('ovale', .35); pe[OCCHI] = 1.6 * f.get('occhi', 1); pe[LAB] = 1.6 * f.get('bocca', 1); giu = P0[:, 2] < P0[LAB, 2].max(); pe[giu] *= f.get('bocca', 1); pe *= f.get('peso', 1); k = 300 / f['s']
        c0 = cam[i] if cam[i] is not None else np.r_[0, 0, 0, f['s'] / .23, f['y'].mean(0), .3]
        cam[i] = least_squares(lambda c: np.r_[((proietta(c, X)[0] - f['y']) * (pe * k)[:, None]).ravel(), (c[6] - f.get('dist', .4)) * 30], c0, loss='soft_l1', f_scale=4., x_scale=[.1, .1, .1, 500, 50, 50, .1]).x
        y0 = proietta(cam[i], X)[0]; h = 1e-4; J_.append(np.stack([(proietta(cam[i], X + h * np.eye(3)[a])[0] - y0) / h for a in range(3)], -1) * k); r_.append((f['y'] - y0) * k); w_.append(pe)
    n = 468; A = lil_matrix((len(foto) * n * 2 + 9 * n, 3 * n)); b = np.zeros(A.shape[0]); q = 0; S = 300 / .23 # millimetri → le stesse unita' dei pixel normalizzati
    for i in range(len(foto)):
        for j in range(n):
            for a in range(2): A[q, 3 * j:3 * j + 3] = J_[i][j, a] * w_[i][j]; b[q] = (r_[i][j, a] + J_[i][j, a] @ Dl[j]) * w_[i][j]; q += 1
    for j in range(n):
        for a in range(3):
            A[q, 3 * j + a] = S * O['peso_base'] * (1 if a != 1 else 2); q += 1
            A[q, 3 * j + a] = S * O['peso_vicini']; A[q, 3 * vic[j] + a] = -S * O['peso_vicini'] / 6; q += 1
            if spec[j] != j: A[q, 3 * j + a] = S * O['peso_simm']; A[q, 3 * spec[j] + a] = -S * O['peso_simm'] * (-1 if a == 0 else 1)
            else: A[q, 3 * j + a] = S * O['peso_simm'] * (a == 0)
            q += 1
    Dl = lsqr(A.tocsr(), b, iter_lim=400)[0].reshape(-1, 3)
for f, c, r in zip(foto, cam, r_): print(f['punti'].split('/')[-1], 'giro', np.degrees(c[:3]).round(1), 'errore medio (viso = 300)', np.abs(r).mean().round(2))
print('spostamento medio mm', (np.linalg.norm(Dl, axis=1).mean() * 1000).round(1), 'max', (np.linalg.norm(Dl, axis=1).max() * 1000).round(1))
# ---------- dai 468 punti a tutta la testa: nuca e cranio seguono in proporzione, il collo resta attaccato al corpo
lar = lambda P, s: np.ptp(P[s][:, 0]); tempie = [234, 454, 127, 356, 93, 323]; sx = lar(P0 + Dl, tempie) / lar(P0, tempie); mento = P0[152, 2]; cima = V[usati][:, 2].max(); print('testa piu larga di', round(sx, 3)); sx = O.get('largo', sx)
ph = V[usati]; dietro = ph[(ph[:, 1] > cy + .035) & (ph[:, 2] > mento + .02)]; alto = ph[(ph[:, 2] > P0[10, 2] + .035)]; anc = np.r_[dietro[::3], alto[::3]]; danc = np.c_[anc[:, 0] * (sx - 1), (anc[:, 1] - cy) * (O.get('nuca', 1.0) - 1), np.maximum(0, anc[:, 2] - cz) * (O.get('cranio', 1.0) - 1)]
def riporta(c, P, px): # il punto del modello che, alla stessa distanza, cade sul pixel dato
    R = Ro.from_rotvec(c[:3]).as_matrix(); q = (np.atleast_2d(P) - CEN) @ R.T; d = np.exp(c[6]); z = d + q[:, 1]; px = np.atleast_2d(px); q[:, 0] = (px[:, 0] - c[4]) * z / (c[3] * d); q[:, 2] = (c[5] - px[:, 1]) * z / (c[3] * d); return q @ R + CEN
for f, c in zip(foto, cam): # punti in piu' scritti a mano (orecchie, cima dei capelli): valgono per tutti e due i lati
    for x, y, z, u, v in f.get('extra', []):
        a = np.array([x, y, z]); d_ = (riporta(c, a, [u, v])[0] - a) * f.get('extra_forza', 1); print('extra', a, (d_ * 1000).round(1)); d_[0] *= abs(x) > .005; anc = np.r_[anc, [a, a * [-1, 1, 1]]]; danc = np.r_[danc, [d_, d_ * [-1, 1, 1]]]
togli = cKDTree(np.array([e[:3] for f in foto for e in f.get('extra', [])] or [[9, 9, 9]])); lontano = np.r_[togli.query(anc[:len(anc)] * [1, 1, 1])[0]]; lontano = np.minimum(lontano, togli.query(anc * [-1, 1, 1])[0]); tieni = (lontano > .03) | (lontano < 1e-6); anc, danc = anc[tieni], danc[tieni]
base = ph[ph[:, 2] < mento - .075]; k_ = np.r_[[True] * 468]; pu, iu = np.unique(np.round(np.r_[P0, anc, base], 5), axis=0, return_index=True); du = np.r_[Dl, danc, base * 0][iu]
ORE = O.get('orecchio'); qo = np.zeros(len(F), bool); u_ = np.minimum(cu[:, 0], 1 - cu[:, 0])
if ORE: # [spostamento mm x,y,z], scala, rettangolo della trama
    a0, b0_, a1, b1 = ORE['uv']; qo = (u_ > a0) & (u_ < a1) & (cu[:, 1] > b0_) & (cu[:, 1] < b1); vo = np.unique(F[qo]); vo = vo[np.abs(V[vo][:, 0]) > ORE.get('da', .066)]; dv_ = np.array(ORE['mm']) / 1000; sg = np.sign(V[vo][:, 0]); cen = np.array([[V[vo][sg > 0].mean(0)[0] * t, *V[vo][sg > 0].mean(0)[1:]] for t in sg]); do = np.c_[dv_[0] * sg, dv_[1] + sg * 0, dv_[2] + sg * 0] + (V[vo] - cen) * (ORE.get('scala', 1) - 1); vicini = cKDTree(V[vo]).query(anc)[0] > .025; anc = np.r_[anc[vicini], V[vo]]; danc = np.r_[danc[vicini], do]
ciuffi = np.setdiff1d(np.unique(D['F'][np.array(['opacity' in nomi[m] for m in mat], bool)]), usati); rb = RBFInterpolator(pu, du, kernel='linear', smoothing=1e-4, neighbors=120); nuova = V.copy(); nuova[usati] += rb(V[usati]); nuova[ciuffi] += rb(V[ciuffi]) * np.clip((V[ciuffi][:, 2] - mento + .12) / .1, 0, 1)[:, None] if len(ciuffi) else 0
occ = np.unique(F[(cu[:, 0] > BU[1][0]) & (cu[:, 0] < BU[1][2]) & (cu[:, 1] < BU[1][3])]) # gli occhi si spostano interi, senza deformarsi
for s in (1, -1):
    q = occ[V[occ][:, 0] * s > 0]; pal = [i for i in OCCHI if P0[i, 0] * s > 0]; nuova[q] = V[q] + Dl[pal].mean(0) + [0, O.get('occhi_dentro', 0), 0]
np.savez(OUT + '_punti0.npz', V=nuova, cam=np.array(cam), P=P0 + Dl)
# ---------- trama
g = next(i for i, f in enumerate(foto) if f.get('trama')); G = foto[g]; cg = cam[g]; IM = np.asarray(Image.open(G['trama']).convert('RGB'), 'f4') / 255; lum = lambda v: v @ np.array((.3, .59, .11), 'f4')
if G.get('occhiali'): # via la montatura dipinta: linee scure nella fascia degli occhi, fuori dalle palpebre e dalle sopracciglia
    m = cv2.imread(G['occhiali'], 0) > 127; lt = cv2.GaussianBlur((cv2.imread(G['lenti'], 0) > 127).astype('f4'), (0, 0), 5) if G.get('lenti') else None; IM = IM if lt is None else np.clip(IM * (1 + lt * G.get('lenti_chiare', .2))[..., None], 0, 1); m = cv2.dilate(m.astype('u1'), np.ones((G.get('allarga', 7),) * 2)); ti = cv2.inpaint((IM * 255).astype('u1'), m * 255, 9, cv2.INPAINT_TELEA).astype('f4') / 255
    GP_ = np.array(json.load(open(G['punti']))['p']); md_ = np.median(np.array([IM[int(y), int(x)] for x, y in GP_[[50, 280, 101, 330, 151, 9, 205, 425], :2]]), 0); sorg = ((1 - cv2.dilate(m, np.ones((13, 13)))) * (lum(IM) > lum(md_) * .84)).astype('f4'); den_ = cv2.GaussianBlur(sorg, (0, 0), 30); pelle0 = cv2.GaussianBlur(IM * sorg[..., None], (0, 0), 30) / np.maximum(den_, 1e-4)[..., None]; pelle0 += cv2.GaussianBlur(np.random.default_rng(2).normal(0, 1, m.shape).astype('f4'), (0, 0), 1.3)[..., None] * .03 # pelle liscia presa da intorno, non le righe della montatura
    oc_ = np.zeros(m.shape, 'f4'); [cv2.fillConvexPoly(oc_, cv2.convexHull(GP_[k, :2].astype('f4')).astype(int), 1.) for k in (OCCHI[:16], OCCHI[16:])]; yy_ = np.arange(m.shape[0])[:, None]; ys_ = np.array(json.load(open(G['punti']))['p']); ys_ = ys_[[105, 334], 1].mean() + .25 * (ys_[[33, 263], 1].mean() - ys_[[105, 334], 1].mean()); sotto_ = np.maximum(np.clip((yy_ - ys_) / 14, 0, 1), (np.arange(m.shape[1])[None] > GP_[107, 0]) & (np.arange(m.shape[1])[None] < GP_[336, 0])) * np.clip(den_ / .02, 0, 1); fill = ti * (1 - sotto_[..., None]) + pelle0 * sotto_[..., None]; mm = np.clip(cv2.GaussianBlur(cv2.dilate(m, np.ones((9, 9))).astype('f4'), (0, 0), 5) * (1 - cv2.dilate(oc_, np.ones((5, 5)))) + m * .3, 0, 1)[..., None]; IM = IM * (1 - mm) + fill * mm; Image.fromarray((IM * 255).astype('u1')).save(OUT + '_senza.png')
if G.get('sfondo', 1): # via lo sfondo dello studio e i vestiti: dove non c'e' persona l'immagine non conta
    SG = mp.solutions.selfie_segmentation.SelfieSegmentation(model_selection=0).process((np.asarray(Image.open(G['trama']).convert('RGB')))).segmentation_mask; per = cv2.erode((SG > .6).astype('u1'), np.ones((17, 17))).astype('f4'); GP = np.array(json.load(open(G['punti']))['p']); su_ = GP[152, 1] + .02 * G['h']; pe_ = (lum(IM) > .30) & (IM[..., 0] / np.maximum(IM.sum(-1), .05) > .385); pe_ = cv2.erode(cv2.morphologyEx(pe_.astype('u1'), cv2.MORPH_CLOSE, np.ones((9, 9))), np.ones((15, 15))); yy_ = np.arange(G['h'])[:, None]
    per = per * np.where(yy_ > su_, pe_, 1); PER = cv2.GaussianBlur(per.astype('f4'), (0, 0), 5)
    if G.get('solo_viso'): q_ = np.zeros(per.shape, 'u1'); cv2.fillPoly(q_, [np.round(GP[OVALE, :2]).astype(int)], 1); PER *= cv2.GaussianBlur(cv2.dilate(q_, np.ones((G['solo_viso'],) * 2)).astype('f4'), (0, 0), 9)
else: PER = np.ones(IM.shape[:2], 'f4')
if O.get('sopracciglia'): # la montatura le copriva: tornano scure
    GP = np.array(json.load(open(G['punti']))['p']); q_ = np.zeros(IM.shape[:2], 'f4'); [cv2.fillConvexPoly(q_, cv2.convexHull(GP[k, :2].astype('f4')).astype(int), 1.) for k in ([70, 63, 105, 66, 107, 55, 65, 52, 53, 46], [300, 293, 334, 296, 336, 285, 295, 282, 283, 276])]; q_ = cv2.GaussianBlur(q_, (0, 0), 6)[..., None] * np.clip((lum(IM) - .22) / .2, 0, 1)[..., None]; IM = IM * (1 - q_ * O['sopracciglia'])
L = C.get('lato', 2048); fu = F[~dentro]; pt = np.stack([UV[~dentro][..., 0] * L - .5, (1 - UV[~dentro][..., 1]) * L - .5], -1); I, B, _ = tela(pt, np.zeros(len(V)), L, L, fu, False); s = I >= 0; N = salda(lisci(nuova))
if O.get('barba_mm'): # la barba ha un suo spessore: dove l'immagine e' scura sotto il naso la pelle sporge
    p, _ = proietta(cg, nuova); nz = nuova[usati]; ps, _ = proietta(cg, nuova * [-1, 1, 1]); f1 = N @ (Ro.from_rotvec(cg[:3]).as_matrix().T @ [0, -1, 0]); lu = cv2.GaussianBlur(lum(IM), (0, 0), 9); a, b_ = (campiona(lu, q[None, :, 0], q[None, :, 1])[0] for q in (p, ps)); sc = np.where(V[:, 0] > 0, a, b_); P_ = P0 + Dl
    q = np.zeros(len(V)); q[usati] = 1; sotto = np.clip((P_[164, 2] - .004 - nuova[:, 2]) / .012, 0, 1) * np.clip((nuova[:, 2] - (P_[152, 2] - .03)) / .02, 0, 1) * np.clip((.03 - (nuova[:, 1] - cy)) / .03, 0, 1); lab = np.clip((cKDTree(P_[LAB]).query(nuova)[0] - .004) / .012, 0, 1); q *= sotto * lab * np.clip((.36 - sc) / .16, 0, 1); q[np.unique(F[dentro])] = 0
    qs = np.zeros(sald.max() + 1); np.maximum.at(qs, sald, q); q = qs[sald]; mv = np.clip((P_[17, 2] - nuova[:, 2]) / .03, 0, 1); nuova = nuova + N * (q * O['barba_mm'] * (.45 + .55 * mv) / 1000)[:, None]; N = salda(lisci(nuova))
np.savez(OUT + '_punti.npz', V=nuova, cam=np.array(cam), P=P0 + Dl)
pos = np.zeros((L, L, 3)); nrm = np.zeros((L, L, 3)); pos[s] = np.einsum('ni,nic->nc', B[s], nuova[fu[I[s]]]); nrm[s] = np.einsum('ni,nic->nc', B[s], N[fu[I[s]]]); vista = Ro.from_rotvec(cg[:3]).as_matrix().T
pv, zv = proietta(cg, nuova); _, _, Zb = tela(pv, zv, G['w'], G['h'])
def prendi(P, Nn):
    q, z = proietta(cg, P); d = np.exp(cg[6]); dirv = (P - CEN) @ vista.T; occhio = vista @ np.array([0, -d, 0]) + CEN; e = occhio - P; e /= np.linalg.norm(e, axis=1)[:, None]; f = (Nn * e).sum(1); vis = campiona(np.where(Zb > 1e8, 0, Zb), q[None, :, 0], q[None, :, 1])[0]; ok = (z < vis + .006) & (q[:, 0] > 2) & (q[:, 1] > 2) & (q[:, 0] < G['w'] - 3) & (q[:, 1] < G['h'] - 3)
    return campiona(IM, q[None, :, 0], q[None, :, 1])[0], np.clip((f - .22) / .4, 0, 1) * ok * campiona(PER, q[None, :, 0], q[None, :, 1])[0]
c1, w1 = prendi(pos[s], nrm[s]); c2, w2 = prendi(pos[s] * [-1, 1, 1], nrm[s] * [-1, 1, 1]); lato = pos[s][:, 0] * np.sign(G.get('lato', 1)); m = np.clip(.5 + lato / .012, 0, 1); w1 = w1 * (.02 + m); w2 = w2 * (.02 + 1 - m); w = w1 + w2; col = (c1 * w1[:, None] + c2 * w2[:, None]) / np.maximum(w, 1e-6)[:, None]
b0 = np.asarray(Image.fromarray((tex0 * 255).astype('u1')).resize((L, L), 3), 'f4') / 255; T = np.zeros((L, L, 3), 'f4'); T[s] = col; Wt = np.zeros((L, L), 'f4'); Wt[s] = np.clip(w * 1.6, 0, 1)
np.savez_compressed(OUT + '_trama0.npz', T=T.astype('f2'), W=Wt.astype('f2'), pos=pos.astype('f4'), nrm=nrm.astype('f4'), s=s, P=P0 + Dl)
def scrivi(v, n): Image.fromarray((np.clip(v, 0, 1) * 255).astype('u1')).save(OUT + n)
# ---------- colori: via la luce dello studio, il resto della testa prende gli stessi toni, capelli e barba continuano dove l'immagine non arriva
ore_ = np.zeros((L, L), 'f4')
for a in np.nonzero(qo)[0]: q = UV[a] * L; cv2.fillConvexPoly(ore_, np.round(np.c_[q[:, 0], L - q[:, 1]]).astype(int), 1.)
zp, xp, yp = pos[..., 2], pos[..., 0], pos[..., 1]; ment = (P0 + Dl)[152, 2]; Wt *= np.clip((zp - (ment - O.get('collo', .034))) / .022, 0, 1) * (1 - cv2.GaussianBlur(ore_, (0, 0), 6)); lT = lum(T); pelle_ = (Wt > .5) & (lT > .36) & s & (zp > ment + .01)
def sfere(n): x, y, z = n[..., 0], n[..., 1], n[..., 2]; return np.stack([x * 0 + 1, np.abs(x), y, z, np.abs(x) * y, y * z, np.abs(x) * z, z * z - 1 / 3, y * y - 1 / 3], -1)
A_ = sfere(nrm[pelle_]); y_ = np.log(lT[pelle_]); w_ = np.ones(len(y_))
for _ in range(8): c_ = np.linalg.solve((A_ * w_[:, None]).T @ A_ + np.eye(9) * len(y_) * .003, (A_ * w_[:, None]).T @ y_); r = y_ - A_ @ c_; w_ = 1 / (1 + (r / .1) ** 2)
luce_ = sfere(nrm) @ c_; luce_ -= np.median(luce_[pelle_]); T = T * np.exp(-np.clip(luce_, -.45, .35) * O.get('via_luce', .8))[..., None].astype('f4')
sk = np.median(T[pelle_ & (np.abs(xp) > .025) & (zp < (P0 + Dl)[OCCHI, 2].min())], 0); mira = np.array(O.get('pelle', [.80, .585, .46]), 'f4'); T = T * (mira / sk); print('pelle', sk.round(3), '->', mira)
lb = lum(b0); q_ = pelle_ & (np.abs(xp) > .025); q_ = q_ & (lb > .36) if (q_ & (lb < .2)).sum() > .2 * q_.sum() else q_; sb = np.median(b0[q_], 0); # la frangia del modello non e' pelle
capb = np.clip((lum(sb) * .80 - lb) / .16, 0, 1) * (zp > cz - .075) * ~((zp < cz + .06) & (yp < cy - .05)); capb = cv2.GaussianBlur(capb.astype('f4') * (1 - cv2.dilate(ore_, np.ones((15, 15)))), (0, 0), 3)
cl = O.get('calotta')
if cl: g_ = lambda v: np.clip(v, 0, 1); capb = np.maximum(capb, cv2.GaussianBlur((np.maximum(g_((zp - cz - cl[0]) / .012), g_((yp - cy - cl[1]) / .02) * g_((zp - cz - cl[2]) / .02)) * (1 - cv2.dilate(ore_, np.ones((9, 9))))).astype('f4'), (0, 0), 4)) # capelli anche dove il modello di partenza li ha chiari o non li ha: [sopra gli occhi, dietro le orecchie, giu' sulla nuca]
if cl and O.get('tempie'): t_ = cv2.GaussianBlur((np.clip((zp - cz + .012) / .012, 0, 1) * np.clip((np.abs(xp) - .048) / .008, 0, 1) * (1 - ore_)).astype('f4'), (0, 0), 5)[..., None]; b0 = b0 * (1 - t_) + sb * np.clip(lb / np.maximum(cv2.GaussianBlur(lb, (0, 0), 7), .02), .8, 1.2)[..., None] * t_ # tempie rasate: niente capelli chiari del modello
if O.get('pelle_uv'): # capelli chiari quanto la pelle: li dice la trama, tutto quello che sta fuori dal pezzo della pelle [punti 0..1 dall'alto], meno bocca e occhio
    q_ = np.ones(lb.shape, 'f4'); cv2.fillPoly(q_, [np.round(np.array(O['pelle_uv']) * [q_.shape[1], q_.shape[0]]).astype(int)], 0); [q_.__setitem__((slice(int(b * L), int(d * L)), slice(int(a * L), int(c * L))), 0) for a, b, c, d in O.get('non_capelli', [])]; capb = cv2.GaussianBlur(q_, (0, 0), 2)
if O.get('capelli_chiari'): # ricolorati da scuri a chiari: niente macchie nere intorno all'orecchio, e i capelli presi dall'immagine hanno la stessa tinta delle ciocche
    g_ = lambda v: np.clip(v, 0, 1); fu_ = np.maximum(np.maximum(g_((np.abs(xp) - .052) / .008), g_((zp - cz - .035) / .01)), g_((yp - cy + .01) / .02)); capb = np.maximum(capb, cv2.GaussianBlur((np.clip((lum(sb) * .72 - lb) / .12, 0, 1) * fu_ * s).astype('f4'), (0, 0), 3)); lT = lum(T); q_ = np.clip((.13 - (T[..., 0] - T[..., 2])) / .06, 0, 1) * fu_ * (Wt > .05); hT = np.median(lT[(q_ > .8) & (lT > .15)]); q_ = np.maximum(q_, np.clip((.30 - lT) / .1, 0, 1) * fu_); q_ = cv2.GaussianBlur(q_.astype('f4'), (0, 0), 2)[..., None]; T = T * (1 - q_) + np.array(O['capelli'], 'f4') * np.clip((np.maximum(lT, .02) / hT) ** .8, .45, 1.5)[..., None] * q_
hm = np.median(lb[(capb > .9) & s]); capelli = np.array(O.get('capelli', [.115, .10, .09]), 'f4') * np.clip((lb / hm) ** O.get('capelli_forza', 1.4), .35, 1.45 if O.get('capelli_chiari') else 2.4)[..., None]; pel = b0 / sb * mira
barba = np.clip((-nrm[..., 2] - .25) / .3, 0, 1) * np.clip((zp - (ment - .035)) / .02, 0, 1) * (yp < cy + .01) if O.get('barba_mm') else 0 * zp # sotto il mento
rng = np.random.default_rng(3); gr = cv2.GaussianBlur(rng.normal(0, 1, (L, L)).astype('f4'), (0, 0), 1.2); gr = cv2.blur(gr, (1, 9)) * 3; fondo = pel * (1 - capb[..., None]) + capelli * capb[..., None]; fondo = fondo * (1 - barba[..., None]) + np.array(O.get('barba', [.13, .105, .09]), 'f4') * np.exp(gr * .35)[..., None] * barba[..., None]
W_ = np.where(s, Wt, 0); sf = lambda v, q: cv2.GaussianBlur(v.astype('f4'), (0, 0), q); chiaro = (W_ > .6) & (lum(T) > .4) & (lum(fondo) > .4) # il tono della pelle sfuma dal viso al collo e alle orecchie
den = sf(chiaro.astype('f4'), 60) + 1e-3; rap = np.stack([sf(np.where(chiaro, np.log(np.maximum(T[..., k], .02) / np.maximum(fondo[..., k], .02)), 0), 60) / den for k in range(3)], -1) * np.clip(den * 4, 0, 1)[..., None]; fondo = fondo * np.exp(rap * (1 - capb[..., None]) * (1 - barba[..., None]))
det = np.clip(lb / np.maximum(sf(lb, 5), .02), .8, 1.25) ** O.get('pori', .7); T = T * np.where(lum(T) > .35, det, 1)[..., None]
sop = (P0 + Dl)[[105, 334, 66, 296], 2].max(); att = np.clip((zp - sop - O.get('attacco', .04)) / .012, 0, 1) * np.clip((O.get('attacco_l', .60) - lum(T)) / .12, 0, 1); att = cv2.GaussianBlur(att.astype('f4'), (0, 0), 1.5)[..., None]; T = T * (1 - att) + np.minimum(T * .55, np.array(O.get('capelli', [.115, .10, .09]), 'f4') * 1.6) * att # i capelli chiari per la luce tornano scuri
if O.get('attaccatura'): # la riga dei capelli davanti: [quota sopra gli occhi, stempiatura]
    a_ = O['attaccatura']; z0_ = cz + a_[0] + a_[1] * np.exp(-((np.abs(xp) - .043) / .016) ** 2) + gr * .0022; q = cv2.GaussianBlur(np.clip((zp - z0_) / .004, 0, 1).astype('f4'), (0, 0), 1.2)[..., None] * (yp < cy + .03)[..., None]; h_ = np.array(O['capelli'], 'f4') * np.exp(gr * .3)[..., None]; T = T * (1 - q) + np.where((lum(T) < .3)[..., None], T, h_) * q; fondo = fondo * (1 - q) + np.where((lum(fondo) < .3)[..., None], fondo, h_) * q
k = np.clip((W_ - .12) / .5, 0, 1)[..., None]; fin = T * k + fondo * (1 - k); sm = O.get('sfumatura')
if sm: # capelli rasati ai lati: [z0, z1 sopra gli occhi, y0, y1 dall'osso della testa, scuro]
    q = np.clip((zp - cz - sm[0]) / .03, 0, 1) * np.clip((cz + sm[1] - zp) / .02, 0, 1) * np.clip((yp - cy - sm[2]) / .03, 0, 1) * np.clip((cy + sm[3] - yp) / .02, 0, 1) * (np.abs(xp) > .045) * (1 - ore_) * np.clip((lum(fin) - .25) / .2, 0, 1); q = cv2.GaussianBlur(q.astype('f4'), (0, 0), 5)[..., None]; fin = fin * (1 - q * (1 - np.array([.92, .97, 1.02], 'f4') * sm[4]))
fin = np.where(s[..., None], fin, b0); v_ = ~s; f_ = fin.copy()
for _ in range(26): # un po' oltre i bordi
    n_ = np.zeros_like(f_); q_ = np.zeros((L, L), 'f4')
    for d, x in ((1, 0), (-1, 0), (1, 1), (-1, 1)): b = np.roll(~v_, d, x); n_ += np.roll(f_, d, x) * b[..., None]; q_ += b
    m = v_ & (q_ > 0); f_[m] = n_[m] / q_[m][:, None]; v_ &= ~m
fin = np.where((~s & ~v_)[..., None], f_, fin)
for a in np.nonzero(dentro)[0]: # bocca e occhi come nel modello, con l'iride del colore giusto
    q = UV[a] * L; cv2.fillConvexPoly(s_ := np.zeros((L, L), 'u1') if a == np.nonzero(dentro)[0][0] else s_, np.round(np.c_[q[:, 0], L - q[:, 1]]).astype(int), 1)
s_ = cv2.dilate(s_, np.ones((9, 9))) > 0; fin = np.where((s_ & ~s)[..., None], b0, fin); ir = O.get('iride')
if ir:
    yy, xx = np.mgrid[0:L, 0:L]; x_, y_, r_ = (q * L for q in ir['dove']); d = np.hypot(xx - x_, yy - y_); q = np.clip((r_ - d) / 3, 0, 1)[..., None]; g_ = lum(b0)[..., None]; fin = fin * (1 - q) + np.clip(g_ * np.array(ir['colore'], 'f4') * ir.get('luce', 1.25), 0, 1) * q
scrivi(fin, '_testa.png'); scrivi(T * k, '_presa.png')
if O.get('capelli_mm'): # i capelli hanno spessore
    k_ = np.zeros(sald.max() + 1); n_ = np.zeros(sald.max() + 1); lf = cv2.GaussianBlur(lum(fin).astype('f4'), (0, 0), 6)
    for a in range(3): v_ = lf[np.clip(((1 - UV[~dentro][:, a, 1]) * L).astype(int), 0, L - 1), np.clip((UV[~dentro][:, a, 0] * L).astype(int), 0, L - 1)]; np.add.at(k_, sald[fu[:, a]], v_); np.add.at(n_, sald[fu[:, a]], 1)
    q = np.clip((.42 - (k_ / np.maximum(n_, 1))[sald]) / .2, 0, 1) * (n_[sald] > 0) * np.clip((nuova[:, 2] - sop - .02) / .05, 0, 1); q[np.unique(F[qo])] = 0; nuova = nuova + N * (q * O['capelli_mm'] / 1000)[:, None]
np.savez(OUT + '_punti.npz', V=nuova, cam=np.array(cam), P=P0 + Dl)
# anteprima: immagine, modello nella stessa posa, modello di fronte
IG = np.asarray(Image.open(G['trama']).convert('RGB'), 'f4') / 255; a = resa(nuova, fin, cg, G['w'], G['h'])[0]; H_ = G['h']; k = H_ / 760; viste = [resa(nuova, fin, np.r_[Ro.from_euler('z', g_, degrees=True).as_rotvec(), FRONTE[3] * k * .92, 350 * k, 360 * k, .1], int(700 * k), H_)[0] for g_ in (0, 50, 90, 180)]
scrivi(np.concatenate([IG, a] + viste, 1), '_confronto.png')
