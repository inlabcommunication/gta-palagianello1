# Atlante di rametti con trasparenza (2048x2048) e atlante delle cortecce (1024x1024) per alberi.json.
# Uso: <python ov> -I verde_foglie.py   -> /opt/lavoro/verde/atlas/{foglie.png,corteccia_c.png,corteccia_n.png}
import numpy as np, math, random
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
SRC = '/opt/lavoro/verde/mat/'; OUT = '/opt/lavoro/verde/atlas/'

def foglie_vere(nome):
    """ritaglia le foglie singole da un LeafSet, asse lungo verticale, picciolo in basso"""
    c = Image.open(f'{SRC}{nome}/c.jpg').convert('RGB'); o = Image.open(f'{SRC}{nome}/o.jpg').convert('L')
    a = np.asarray(o) > 128; lab, n = ndimage.label(a); aree = ndimage.sum(a, lab, range(1, n + 1)); out = []
    for i in np.argsort(aree)[::-1][:9]:
        if aree[i] < aree.max() * .3: break
        ys, xs = np.nonzero(lab == i + 1)
        P = np.stack([xs - xs.mean(), ys - ys.mean()]); w, v = np.linalg.eigh(np.cov(P)); asse = v[:, 1]
        if asse[1] > 0: asse = -asse
        ang = math.degrees(math.atan2(asse[0], -asse[1]))
        box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
        m = Image.fromarray(((lab[box[1]:box[3], box[0]:box[2]] == i + 1) * 255).astype(np.uint8))
        im = c.crop(box).convert('RGBA'); im.putalpha(m); im = im.rotate(ang, Image.BICUBIC, expand=True); im = im.crop(im.getbbox())
        if abs(ang) < 75: out.append(im)
    return out

def tingi(im, col, forza=1.0):
    """colora una foglia tenendo venature e chiaroscuro"""
    a = np.asarray(im, np.float32); L = a[..., :3] @ np.array([.3, .6, .1]); m = a[..., 3] > 100
    k = 1 + (L / max(L[m].mean(), 1) - 1) * forza
    rgb = np.clip(np.array(col, np.float32) * k[..., None], 0, 255)
    return Image.fromarray(np.dstack([rgb, a[..., 3]]).astype(np.uint8), 'RGBA')

def var(col, r, v=.14, h=.06):
    k = 1 + r.uniform(-v, v); g = r.uniform(-h, h)
    return tuple(int(max(0, min(255, c * k * s))) for c, s in zip(col, (1 + g, 1, 1 - g)))

def metti(tela, foglia, x, y, ang, lung, largo=None):
    """incolla la foglia con il picciolo in (x,y), rivolta ad angolo ang (0 = su, orario)"""
    w = largo or lung * foglia.width / foglia.height
    f = foglia.resize((max(2, int(w)), max(2, int(lung))), Image.LANCZOS)
    q = Image.new('RGBA', (f.width, f.height * 2)); q.paste(f, (0, 0))
    q = q.rotate(-ang, Image.BICUBIC, expand=True)
    tela.alpha_composite(q, (int(x - q.width / 2), int(y - q.height / 2)))

def curva(d, pts, w0, w1, col):
    for i in range(len(pts) - 1):
        d.line([pts[i], pts[i + 1]], fill=col, width=max(1, int(w0 + (w1 - w0) * i / len(pts))))

def rametto(x, y, ang, lung, r, piega=.5, n=8):
    pts = [(x, y)]; a = ang
    for i in range(n):
        a += r.uniform(-piega, piega) * .5; x += math.sin(a) * lung / n; y -= math.cos(a) * lung / n; pts.append((x, y))
    return pts

def ciuffo(S, foglie, colori, seme, lung, larg, nrami=14, perramo=12, raggio=.47, legno=(92, 80, 62), fiori=None, apertura=math.pi, scuro=.5, quadro=False):
    """rametti che partono dal centro e riempiono il riquadro; quelli dietro piu scuri"""
    r = random.Random(seme); T = Image.new('RGBA', (S, S)); d = ImageDraw.Draw(T); c = S / 2
    for strato in range(3):
        k = scuro + (1 - scuro) * strato / 2
        for i in range(nrami):
            a = (i + r.uniform(-.4, .4)) / nrami * 2 * apertura - apertura
            L = S * raggio * r.uniform(.55, 1.0) * (1.25 if quadro and abs(math.sin(a * 2)) > .7 else 1)
            x0 = c + r.uniform(-.14, .14) * S; y0 = c + r.uniform(-.14, .14) * S
            pts = rametto(x0, y0, a, L * .82, r, .7)
            curva(d, pts, S * .012, S * .003, tuple(int(v * k) for v in legno) + (255,))
            for j in range(perramo):
                t = (j + r.random()) / perramo; p = pts[min(int(t * (len(pts) - 1)), len(pts) - 2)]; p2 = pts[min(int(t * (len(pts) - 1)), len(pts) - 2) + 1]
                base = math.atan2(p2[0] - p[0], -(p2[1] - p[1])); la = base + (1 if j % 2 else -1) * r.uniform(.4, 1.15)
                col = var(r.choice(colori), r); l = S * lung * r.uniform(.7, 1.15)
                metti(T, tingi(r.choice(foglie), tuple(v * k for v in col), .8), p[0], p[1], math.degrees(la), l, l * larg * r.uniform(.8, 1.2))
            metti(T, tingi(r.choice(foglie), tuple(v * k for v in var(colori[0], r)), .8), *pts[-1], math.degrees(a), S * lung, S * lung * larg)
            if fiori and strato and r.random() < fiori[0]: fiori[1](T, d, pts[-1], r, k)
    return T

def fiore_oleandro(T, d, p, r, k):
    for n in range(r.randint(7, 12)):
        x = p[0] + r.uniform(-36, 36); y = p[1] + r.uniform(-30, 30); R = r.uniform(22, 30); a0 = r.uniform(0, 6)
        base = var(r.choice([(226, 92, 140), (240, 130, 165), (214, 70, 122)]), r, .08, .03)
        for i in range(5):
            a = a0 + i * 1.2566
            pts = [(x, y), (x + math.cos(a - .55) * R, y + math.sin(a - .55) * R), (x + math.cos(a) * R * 1.18, y + math.sin(a) * R * 1.18), (x + math.cos(a + .55) * R, y + math.sin(a + .55) * R)]
            d.polygon(pts, fill=tuple(int(v * k * (1 if i % 2 else .9)) for v in base) + (255,))
        d.ellipse([x - 4, y - 4, x + 4, y + 4], fill=(int(250 * k), int(215 * k), int(150 * k), 255))

def aghi(S, seme):
    r = random.Random(seme); T = Image.new('RGBA', (S, S)); d = ImageDraw.Draw(T); c = S / 2
    for strato in range(3):
        k = .55 + .22 * strato
        for i in range(38):
            a = r.uniform(0, 6.283); q = r.random() ** .6 * S * .31; x = c + math.cos(a) * q; y = c + math.sin(a) * q * .85
            d.line([(c + r.uniform(-60, 60), c + r.uniform(-30, 80)), (x, y)], fill=(int(96 * k), int(74 * k), int(50 * k), 255), width=5)
            col = var(r.choice([(82, 108, 46), (96, 122, 50), (68, 96, 42), (112, 128, 58)]), r, .15)
            fuori = math.atan2(y - c, x - c)
            for j in range(46):
                b = fuori + r.gauss(0, 1.15); l = S * r.uniform(.08, .15)
                d.line([(x, y), (x + math.cos(b) * l * .55 + r.uniform(-4, 4), y + math.sin(b) * l * .55 - 3), (x + math.cos(b) * l, y + math.sin(b) * l - r.uniform(0, 16))], fill=tuple(int(v * k * r.uniform(.85, 1.2)) for v in col) + (255,), width=3)
    return T

def cipresso(S, seme):
    r = random.Random(seme); T = Image.new('RGBA', (S, S)); d = ImageDraw.Draw(T)
    def spruzzo(x, y, a, l, w, col, liv):
        x1 = x + math.sin(a) * l; y1 = y - math.cos(a) * l
        d.line([(x, y), (x1, y1)], fill=col, width=max(3, int(w)))
        if liv:
            for i in range(9):
                t = (i + .5) / 9; spruzzo(x + (x1 - x) * t, y + (y1 - y) * t, a + (1 if i % 2 else -1) * r.uniform(.35, .75), l * (.55 - .3 * t) * r.uniform(.8, 1.2), w * .65, col, liv - 1)
    for strato in range(3):
        k = .55 + .22 * strato
        for i in range(16):
            x = S * (.5 + r.gauss(0, .12)); y = S * r.uniform(.42, .97)
            col = var((66, 92, 52), r, .18)
            spruzzo(x, y, r.gauss(0, .5), S * r.uniform(.22, .4) * (1 - abs(x / S - .5)), 8, tuple(int(v * k) for v in col) + (255,), 2)
    return T

def fronda(W, H, seme):
    r = random.Random(seme); T = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(T); c = H / 2; n = 74
    for i in range(n):
        t = (i + .5) / n; x = W * (.07 + .9 * t)
        for s in (-1, 1):
            l = H * .50 * math.sin(math.pi * min(.93, .12 + .8 * t)) * r.uniform(.82, 1.0); incl = .75 - .2 * t + r.uniform(-.08, .08)
            ex = x + math.cos(incl) * l * 1.25; ey = c + s * math.sin(incl) * l * 1.22
            col = var((104, 122, 56) if r.random() > .08 else (158, 138, 72), r, .18)
            if s < 0: col = tuple(int(v * .82) for v in col)
            w = H * .022
            d.polygon([(x - w, c), ((x + ex) / 2 - w * .9, (c + ey) / 2), (ex, ey), ((x + ex) / 2 + w * .9, (c + ey) / 2), (x + w, c)], fill=col + (255,))
            d.line([(x, c), (ex, ey)], fill=tuple(int(v * 1.25) for v in col) + (255,), width=2)
    d.polygon([(0, c - H * .035), (W * .98, c - 2), (W * .98, c + 2), (0, c + H * .035)], fill=(150, 140, 84, 255))
    return T

def lama(d, x, y, a, l, w, col, curva_=.6, r=None):
    pts = []; px, py = x, y; n = 10; sx = []; dx = []
    for i in range(n + 1):
        t = i / n; ww = w * (1 - t ** 1.6) * (.6 + .4 * min(1, t * 4)); ca, sa = math.cos(a), math.sin(a)
        sx.append((px - ca * ww, py - sa * ww)); dx.append((px + ca * ww, py + sa * ww))
        px += math.sin(a) * l / n; py -= math.cos(a) * l / n; a += curva_ / n * (1 + 2 * t * t)
    d.polygon(sx + dx[::-1], fill=col + (255,))

def erba(W, H, seme, n, alta):
    r = random.Random(seme); T = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(T)
    for i in range(n):
        x = W * (.5 + r.gauss(0, .11)); a = (x / W - .5) * 1.6 + r.gauss(0, .2); k = .6 + .45 * i / n
        col = var(r.choice([(108, 128, 54), (128, 142, 62), (92, 112, 46), (164, 150, 84)] if not alta else [(150, 146, 78), (178, 158, 90), (120, 130, 60), (196, 172, 104)]), r, .15)
        col = tuple(int(min(255, v * k)) for v in col)
        lama(d, x, H, a, H * r.uniform(.45, .97), W * .011 * r.uniform(.7, 1.4), col, (1 if a > 0 else -1) * r.uniform(.1, 1.1))
        if alta and i % 9 == 0:
            ex = x + math.sin(a) * H * .8; ey = H - math.cos(a) * H * .85
            d.line([(x, H), (ex, ey)], fill=col + (255,), width=3)
            for j in range(16):
                gx = ex + r.gauss(0, 7); d.ellipse([gx - 4, ey + j * 6 - 40, gx + 4, ey + j * 6 - 26], fill=(196, 172, 110, 255))
    return T

def canna(W, H, seme):
    r = random.Random(seme); T = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(T)
    for s in range(3):
        x = W * (.3 + .2 * s); top = H * r.uniform(.08, .2); k = .7 + .15 * s
        d.line([(x, H), (x + r.uniform(-30, 30), top)], fill=(int(150 * k), int(146 * k), int(82 * k), 255), width=11)
        for j in range(11):
            y = H - (H - top) * (j + .7) / 11.5; a = (1 if j % 2 else -1) * r.uniform(.45, .9)
            col = var((112, 134, 60) if j > 0 else (150, 140, 84), r, .15)
            lama(d, x, y, a, H * r.uniform(.18, .3), W * .028, tuple(int(v * k) for v in col), (1 if a > 0 else -1) * r.uniform(.6, 1.8))
        for j in range(140):
            yy = top - r.uniform(-40, 70); d.line([(x, yy + 30), (x + r.gauss(0, 24), yy)], fill=(int(208 * k), int(188 * k), int(150 * k), 255), width=3)
    return T

def pala(S, seme):
    r = random.Random(seme); g = np.random.default_rng(seme)
    n = ndimage.zoom(g.standard_normal((32, 32)), S / 32, order=3); n2 = ndimage.zoom(g.standard_normal((128, 128)), S / 128, order=1)
    a = np.array((106, 128, 82), np.float32) * (1 + .09 * n[..., None] + .05 * n2[..., None])
    T = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert('RGBA'); d = ImageDraw.Draw(T)
    for j in range(9):
        for i in range(8):
            x = (i + .5 * (j % 2)) * S / 7 + r.uniform(-5, 5); y = j * S / 8.5 + r.uniform(-5, 5) + 16
            d.ellipse([x - 4, y - 4, x + 4, y + 4], fill=(150, 130, 86, 255)); d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=(214, 200, 160, 255))
    # campioni pieni per i frutti (angoli): arancio, rosso-viola, giallo
    for (x, y, col) in [(0, 0, (232, 128, 24)), (S - 48, 0, (84, 28, 60)), (0, S - 48, (222, 160, 40))]:
        q = np.clip(np.array(col, np.float32) * (1 + .07 * g.standard_normal((48, 48, 1))), 0, 255).astype(np.uint8); T.paste(Image.fromarray(q), (x, y))
    return T

def pulisci(im):
    """colore sotto il trasparente = colore del punto pieno piu vicino (niente bordi scuri da lontano)"""
    a = np.asarray(im).copy(); m = a[..., 3] > 110
    if m.all(): return a
    _, (iy, ix) = ndimage.distance_transform_edt(~m, return_indices=True)
    a[..., :3] = a[iy, ix, :3]; return a

ellit = foglie_vere('LeafSet022'); piccole = foglie_vere('LeafSet024'); tonde = foglie_vere('LeafSet001'); vite = foglie_vere('LeafSet010'); cuore = foglie_vere('LeafSet004'); rosse = foglie_vere('LeafSet015')
print('foglie', len(ellit), len(piccole), len(tonde), len(vite), len(cuore), len(rosse))
def brattee(T, d, p, r, k):
    for n in range(r.randint(9, 16)):
        x = p[0] + r.gauss(0, 34); y = p[1] + r.gauss(0, 34); col = var(r.choice([(198, 30, 128), (220, 52, 140), (170, 24, 118)]), r, .12, .02)
        for i in range(3): metti(T, tingi(r.choice(rosse), tuple(v * min(1, k + .08) for v in col), .6), x, y, i * 120 + r.uniform(-25, 25), r.uniform(32, 46), r.uniform(26, 36))
A = Image.new('RGBA', (2048, 2048))
def posa(im, x, y, w, h): A.paste(Image.fromarray(pulisci(im.resize((w, h), Image.LANCZOS)), 'RGBA'), (x, y))
posa(ciuffo(1024, ellit, [(130, 138, 86), (146, 154, 100), (112, 122, 70), (128, 134, 82), (166, 172, 132)], 3, .105, .25, 15, 16), 0, 0, 512, 512)
posa(ciuffo(1024, piccole, [(64, 92, 40), (80, 106, 46), (52, 80, 36)], 4, .085, .58, 15, 15), 512, 0, 512, 512)
posa(aghi(1024, 5), 1024, 0, 512, 512)
posa(cipresso(1024, 6), 1536, 0, 512, 512)
posa(ciuffo(1024, ellit, [(74, 108, 50), (92, 126, 56), (62, 92, 46)], 7, .17, .2, 13, 10, fiori=(1.0, fiore_oleandro)), 0, 512, 512, 512)
posa(ciuffo(1024, ellit, [(48, 92, 30), (68, 112, 36), (40, 76, 28)], 8, .145, .50, 14, 11), 512, 512, 512, 512)
posa(ciuffo(1024, cuore, [(72, 112, 42), (92, 128, 46)], 9, .09, .7, 13, 7, fiori=(.95, brattee)), 1024, 512, 512, 512)
posa(ciuffo(1024, vite, [(102, 132, 44), (128, 150, 52), (84, 116, 40), (158, 148, 56)], 10, .19, .95, 11, 6, scuro=.55), 1536, 512, 512, 512)
posa(ciuffo(1024, tonde, [(92, 114, 56), (112, 130, 66), (76, 98, 48), (130, 138, 90)], 11, .085, .55, 16, 14), 0, 1024, 512, 512)
posa(ciuffo(1024, piccole, [(66, 100, 38), (86, 118, 44), (54, 84, 34)], 12, .09, .62, 18, 15, raggio=.45, quadro=True), 512, 1024, 512, 512)
posa(fronda(2048, 512, 13), 1024, 1024, 1024, 256)
posa(erba(1024, 1024, 14, 130, False), 1024, 1280, 256, 256)
posa(erba(1024, 1280, 15, 120, True), 1280, 1280, 256, 256)
posa(canna(512, 1024, 16), 1536, 1280, 256, 256)
posa(pala(256, 17), 1792, 1280, 256, 256)
A.save(OUT + 'foglie.png')

C = Image.new('RGB', (1024, 1024)); Nn = Image.new('RGB', (1024, 1024))
for i, (nome, tono, sat) in enumerate([('bark_willow_02', (108, 98, 84), .55), ('pine_bark', (102, 84, 70), .5), ('bark_brown_02', (100, 86, 72), .6), ('palm_bark', (118, 98, 76), .8)]):
    c = np.asarray(Image.open(SRC + nome + '/c.jpg').convert('RGB').resize((256, 256), Image.LANCZOS), np.float32)
    L = c @ np.array([.3, .6, .1]); c = L[..., None] + (c - L[..., None]) * sat; c = np.clip(c * (np.array(tono) / c.reshape(-1, 3).mean(0)), 0, 255).astype(np.uint8)
    n = Image.open(SRC + nome + '/n.jpg').convert('RGB').resize((256, 256), Image.LANCZOS)
    for k in range(4): C.paste(Image.fromarray(c), (i * 256, k * 256)); Nn.paste(n, (i * 256, k * 256))
C.save(OUT + 'corteccia_c.png'); Nn.save(OUT + 'corteccia_n.png')
v = Image.new('RGBA', (2048, 2048), (150, 170, 200, 255)); v.alpha_composite(A); v.convert('RGB').resize((1400, 1400)).save(OUT + 'vedi.jpg', quality=85)
