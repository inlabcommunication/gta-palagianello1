# Trama del corpo di una persona vera: pelle del tono del viso, vestiti ritinti, tatuaggi presi dall'immagine, orologio e bracciali. python -I corpo_vero.py conf.json (parte "corpo"); coordinate della trama 0..1 dal basso
import sys, json, numpy as np, cv2
from PIL import Image
J = json.load(open(sys.argv[1])); C = J['corpo']; t = np.asarray(Image.open(C['trama']).convert('RGB'), 'f4') / 255; H, W = t.shape[:2]; lum = lambda v: v @ np.array((.3, .59, .11), 'f4'); vv, uu = np.mgrid[0:H, 0:W]; uu = (uu + .5) / W; vv = 1 - (vv + .5) / H; l = lum(t); cro = t / np.maximum(t.sum(-1, keepdims=True), .02)
zona = lambda R: np.any([(uu > a) & (uu < c) & (vv > b) & (vv < d) for a, b, c, d in R], 0); pel = zona(C['pelle_zone']) & (l > .4) & (cro[..., 0] > .36); m = np.median(t[pel], 0); mira = np.array(J.get('opzioni', {}).get('pelle', [.80, .585, .46]), 'f4')
sfuma = lambda k, s=2: cv2.GaussianBlur(k.astype('f4'), (0, 0), s)[..., None]; k = sfuma(cv2.morphologyEx((zona(C['pelle_zone']) & (l > .33) & (cro[..., 0] > .36)).astype('u1'), cv2.MORPH_OPEN, np.ones((5, 5)))); fin = t * (1 - k) + t / m * mira * k; print('pelle', m)
for z in C['stoffe']: # {zone, colore, togli_pelle}
    zo = zona(z['zone'])
    if z.get('piede'): # tutta la scarpa, trovata dal modello: le facce vicino a terra
        D = np.load(z['piede'], allow_pickle=True); b_ = np.array(['body' in str(n) for n in D['nomi']])[D['mat']]; f_ = D['V'][D['F'][b_]][..., 2].max(1) < z.get('fin', .10); u_ = D['UV'][b_][f_]; u_ = u_ - np.floor(u_.min(1, keepdims=True) + 1e-4); c_ = np.abs(u_[..., 0].mean(1) - .5); u_ = u_[(c_ < .30) & (c_ > .04) & (u_[..., 1].max(1) < .5)]; g_ = np.zeros((H, W), 'u1'); [cv2.fillConvexPoly(g_, np.round(np.c_[t_[:, 0] * W, (1 - t_[:, 1]) * H]).astype(int), 1) for t_ in u_]; zo = zo | (cv2.dilate(g_, np.ones((5, 5))) > 0)
    q = zo & (~(pel) if z.get('togli_pelle', 1) else True); md = np.median(l[q & (l > .02)]); c = np.array(z['colore'], 'f4') * np.clip((l / md) ** z.get('contrasto', .7), .45, 1.9)[..., None]; q = sfuma(cv2.morphologyEx(q.astype('u1'), cv2.MORPH_CLOSE, np.ones((5, 5)))) * (1 - k * (1 if z.get('togli_pelle', 1) else 0)); fin = fin * (1 - q) + c * q
for z in C.get('tatuaggi', []): # {immagine, ritaglio [x0,y0,x1,y1] in pixel, uv [u0,v0,u1,v1], forza}
    i = np.asarray(Image.open(z['immagine']).convert('RGB'), 'f4') / 255; x0, y0, x1, y1 = z['ritaglio']
    if z.get('bordi'): b_ = np.array(z['bordi'], 'f4'); yy = np.linspace(y0, y1 - 1, (y1 - y0) * 3, dtype='f4')[:, None]; xl, xr = (np.interp(yy, b_[:, 0], b_[:, k]) for k in (1, 2)); i = cv2.remap(i, (xl + (xr - xl) * np.linspace(0, 1, (x1 - x0) * 3)[None]).astype('f4'), np.repeat(yy, (x1 - x0) * 3, 1), cv2.INTER_CUBIC) # il braccio si raddrizza: ogni riga da un bordo all'altro
    else: i = i[y0:y1, x0:x1]
    a, b, c, d = z['uv']; w, h = int((c - a) * W), int((d - b) * H); q = lum(i); s = i.shape[1]; largo = cv2.GaussianBlur(cv2.dilate(q, np.ones((max(3, int(s * .22)),) * 2)), (0, 0), s * .16); ink = np.clip(q / np.maximum(largo * .92, .05), .16, 1); ink = 1 - (1 - ink) * z.get('forza', 1.0); ink = cv2.resize(ink, (w, h), interpolation=cv2.INTER_CUBIC)
    x = np.linspace(0, 1, w)[None]; y = np.linspace(0, 1, h)[:, None]; bo = np.clip(np.minimum(x, 1 - x) / .10, 0, 1) * np.clip(np.minimum(y, 1 - y) / .06, 0, 1); ink = (1 - (1 - ink) * bo)[..., None]; X, Y = int(a * W), int((1 - d) * H); r = fin[Y:Y + h, X:X + w]; fin[Y:Y + h, X:X + w] = r * ink + np.array([.16, .17, .19], 'f4') * (1 - ink) * .55
for z in C.get('fasce', []): # {uv, colore, perline, quadrante [u,v,ru,rv]}
    a, b, c, d = z['uv']; q = (uu > a) & (uu < c) & (vv > b) & (vv < d); r = np.clip(1 - np.abs((vv - (b + d) / 2) / ((d - b) / 2)) ** 3, .3, 1); g = np.where(np.sin((uu - a) * W * .55) > -.5, 1, .35) if z.get('perline') else .85 + .15 * np.sin(vv * H * 1.4); fin[q] = (np.array(z['colore'], 'f4') * (r * g)[..., None])[q]
    if z.get('quadrante'): u, v, ru, rv = z['quadrante']; e = np.maximum(np.abs(uu - u) / ru, np.abs(vv - v) / rv); fin[e < 1] = (.62, .62, .63); fin[e < .84] = (.03, .03, .035)
for x0, y0, x1, y1, r, c in C.get('linee', []): # cuciture e catenine: da un punto all'altro, mezza larghezza r
    d = np.array([x1 - x0, y1 - y0]); k = np.clip(((uu - x0) * d[0] + (vv - y0) * d[1]) / (d @ d), 0, 1); q = np.clip(1.5 - np.hypot(uu - x0 - k * d[0], vv - y0 - k * d[1]) / r, 0, 1)[..., None]; fin = fin * (1 - q) + np.array(c, 'f4') * q
for x, y, r in C.get('bottoni', []): d = np.hypot(uu - x, vv - y) / r; q = np.clip((1 - d) * 6, 0, 1)[..., None]; fin = fin * np.where(d < 1.5, .6, 1)[..., None] * (1 - q) + (np.array([.19, .19, .20], 'f4') * np.clip(1.1 - (uu - x + y - vv) / r * -.5, .4, 1.8)[..., None]) * q
Image.fromarray((np.clip(fin, 0, 1) * 255).astype('u1')).save(J['uscita'] + '_corpo.png')
