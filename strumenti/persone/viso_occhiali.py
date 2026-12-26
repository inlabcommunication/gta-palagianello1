# La montatura dipinta nell'immagine: due contorni (centro, mezze misure, quanto e' squadrato, giro in gradi) e qualche linea → maschera da cancellare e zona delle lenti. python -I viso_occhiali.py montature.json nome…
import sys, json, numpy as np, cv2
M = json.load(open(sys.argv[1]))
for n in sys.argv[2:]:
    m = M[n]; d = f'/opt/lavoro/persone/visi/{n}/'; i = cv2.imread(d + n + '_g.png'); o, l = np.zeros(i.shape[:2], 'u1'), np.zeros(i.shape[:2], 'u1')
    for cx, cy, a, b, e, g in m['lenti']:
        t = np.linspace(0, 2 * np.pi, 120); c, s = np.cos(t), np.sin(t); x, y = np.sign(c) * np.abs(c) ** (2 / e) * a, np.sign(s) * np.abs(s) ** (2 / e) * b; g = np.radians(g); q = np.round(np.c_[cx + x * np.cos(g) - y * np.sin(g), cy + x * np.sin(g) + y * np.cos(g)]).astype(int); cv2.fillPoly(l, [q], 255); cv2.polylines(o, [q], True, 255, m['spesso']); sotto = q[(q[:, 1] > cy + b * .35)]; sotto = sotto[np.argsort(sotto[:, 0])] + [0, m.get('ombra', 14)]; cv2.polylines(o, [sotto], False, 255, m['spesso']) # sotto la montatura c'e' la sua ombra
    for x, y, u, v, s in m.get('linee', []): cv2.line(o, (x, y), (u, v), 255, s)
    p = json.load(open(d + n + '_g.json'))['p']; occ = np.zeros_like(o)
    for k in ([33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246], [362,382,381,380,374,373,390,249,263,466,388,387,386,385,384,398]): cv2.fillConvexPoly(occ, cv2.convexHull(np.array(p)[k, :2].astype('f4')).astype(int), 255)
    sop = np.zeros_like(o) # la linea scura vera, dove il contorno a mano e' un po' fuori: si aggiunge, ma non occhi e sopracciglia
    for k in ([70,63,105,66,107,55,65,52,53,46], [300,293,334,296,336,285,295,282,283,276]): cv2.fillConvexPoly(sop, cv2.convexHull(np.array(p)[k, :2].astype('f4')).astype(int), 255)
    lu = cv2.cvtColor(i, cv2.COLOR_BGR2GRAY); nero = cv2.morphologyEx(lu, cv2.MORPH_BLACKHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (61, 61))) > m.get('soglia', 38); yy = np.arange(o.shape[0])[:, None]; nero &= (yy < max(c[1] + c[3] for c in m['lenti']) + 26) & (cv2.dilate(o, np.ones((m.get('intorno', 27),) * 2)) > 0) & (cv2.dilate(occ, np.ones((25, 25))) == 0) & (cv2.erode(sop, np.ones((5, 5))) == 0)
    o[cv2.dilate(cv2.morphologyEx(nero.astype('u1'), cv2.MORPH_OPEN, np.ones((5, 5))), np.ones((11, 11))) > 0] = 255; o[cv2.dilate(occ, np.ones((9, 9))) > 0] = 0; l[o > 0] = 0; cv2.imwrite(d + 'occ.png', o); cv2.imwrite(d + 'lenti.png', l); j = cv2.inpaint(i, o, 9, cv2.INPAINT_TELEA); r = i.copy(); r[o > 0] = r[o > 0] // 2 + np.array([0, 0, 127], 'u1'); cv2.imwrite(d + 'occ_p.jpg', np.hstack([r, j])[150:950])
