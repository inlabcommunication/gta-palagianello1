# Secondo atlante (1024x2048) per le piante viste nelle foto del paese: rami di conifera, aghi d'Aleppo, arancio, salice, banano, yucca...
# Uso: <python ov> -I verde_foglie2.py   -> /opt/lavoro/verde/atlas/foglie2.png   (riusa le funzioni di verde_foglie.py)
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'verde_foglie.py')).read().split('\nellit = foglie_vere')[0])
ellit = foglie_vere('LeafSet022'); piccole = foglie_vere('LeafSet024'); tonde = foglie_vere('LeafSet001')

def sc(col, k): return tuple(int(max(0, min(255, v * k))) for v in col)

def ramo_conifera(W, H, seme, tinte, passo, ang, ago, spesso, arcua, fitto=1.0):
    """ramo piatto visto da sopra: asse lungo x, rametti laterali coperti di aghi"""
    r = random.Random(seme); T = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(T); c = H / 2
    for strato in (0, 1):
        k0 = .55 + .45 * strato; n = int(passo * fitto)
        for i in range(n):
            t = (i + r.random() * .6) / n; x = W * (.02 + .95 * t)
            for s in (-1, 1):
                l = H * .49 * min(1, .55 + t * 2.2) * (1 - max(0, t - .45) / .55 * .8) * r.uniform(.72, 1.0); a = ang + r.uniform(-.13, .13); px, py = x, c; m = 16
                col = var(r.choice(tinte), r, .16)
                for j in range(m):
                    a2 = a - arcua * j / m; nx = px + math.cos(a2) * l / math.sin(ang) / m; ny = py + s * math.sin(a2) * l / math.sin(ang) / m
                    d.line([(px, py), (nx, ny)], fill=sc((88, 70, 46), k0) + (255,), width=3)
                    for q in range(3):
                        for z in (-1, 1):
                            b = math.atan2(ny - py, nx - px) + z * r.uniform(.45, 1.0); L = ago * r.uniform(.7, 1.15) * (1 - .35 * j / m)
                            d.line([(px, py), (px + math.cos(b) * L, py + math.sin(b) * L)], fill=sc(col, k0 * r.uniform(.8, 1.2) * (.82 + .36 * j / m)) + (255,), width=spesso)
                    px, py = nx, ny
    d.line([(0, c), (W * .9, c)], fill=(92, 72, 50, 255), width=7)
    return T

def pennelli(S, seme, tinte, N, lung, largo, aghi, spesso, orlo=.4, su=1.0, legno=.12):
    """tanti pennelli piccoli di aghi che guardano in su: da vicino si vedono gli aghi, da lontano una chioma fitta con l'orlo sfrangiato (pini delle foto 73, 94 e 111)"""
    r = random.Random(seme); T = Image.new('RGBA', (S, S)); d = ImageDraw.Draw(T); c = S / 2; P = []
    for i in range(N):
        a = i * 2.39996; q = ((i + .5) / N) ** .55 * orlo * S * r.uniform(.9, 1.1); P.append((c + math.cos(a) * q, c + math.sin(a) * q * .92 + .05 * S, r.random()))
    P.sort(key=lambda p: p[2])
    for i, (x, y, _) in enumerate(P):
        k = .74 + .3 * i / N; col = var(r.choice(tinte), r, .13); fuori = math.atan2(x - c, (c - y) + .55 * S * su); L = S * lung * r.uniform(.8, 1.2)
        if r.random() < legno: d.line([(c + (x - c) * .3, c + (y - c) * .3 + .12 * S), (x, y)], fill=sc((104, 84, 62), k * .8) + (255,), width=max(3, spesso + 2))
        for n in range(aghi):
            b = fuori + r.gauss(0, largo); l = L * r.uniform(.55, 1.1) * (.55 + .45 * math.cos(b - fuori)); m = (x + math.sin(b) * l * .5, y - math.cos(b) * l * .5)
            d.line([(x, y), m], fill=sc(col, k * r.uniform(.68, .9)) + (255,), width=spesso + 1); d.line([m, (x + math.sin(b) * l, y - math.cos(b) * l)], fill=sc(col, k * r.uniform(.95, 1.3)) + (255,), width=spesso)
    return T

def ventaglio(S, seme, tinte, giu=0.0, rotta=.0):
    """foglia a ventaglio della palma Washingtonia: il gambo arriva dal basso, le lame si aprono a raggio e le punte cadono"""
    r = random.Random(seme); T = Image.new('RGBA', (S, S)); d = ImageDraw.Draw(T); c = (S / 2, S * .62); n = 46
    d.line([(S / 2, S), c], fill=sc(tinte[0], .8) + (255,), width=int(S * .02))
    for g in range(2):
        for i in range(n):
            if r.random() < rotta: continue
            a = (i + .5 * g) / (n - 1) * 4.5 - 2.25; L = S * r.uniform(.43, .5) * (1 - .16 * abs(a) / 2.25); col = var(r.choice(tinte), r, .1); k = .72 + .33 * g; x, y = c; w = S * .017; b = a; m = 9
            for j in range(m):
                t = j / m
                if t > .55: b += (r.uniform(.05, .13) if math.sin(a) > 0 else -r.uniform(.05, .13)) * (1 + giu)
                nx, ny = x + math.sin(b) * L / m, y - math.cos(b) * L / m; ww = w * min(1, .35 + t * 2.4) * (1 if t < .5 else (1 - t) * 1.7 + .15)
                d.line([(x, y), (nx, ny)], fill=sc(col, k * (.8 + .4 * t) * (1.08 if i % 2 else .9)) + (255,), width=max(3, int(ww * 1.6))); x, y = nx, ny
    return T

def pepe(S, seme):
    """rami del falso pepe: fili che pendono con foglioline sottili a piuma, piu' ariosi del salice"""
    r = random.Random(seme); T = Image.new('RGBA', (S, S)); d = ImageDraw.Draw(T); n = 15
    for i in range(n):
        x = S * (.08 + .84 * ((i * 4) % n + r.random() * .6) / n); y = S * r.uniform(0, .1); fine = S * r.uniform(.6, .98); k = .6 + .5 * i / n; col0 = r.choice([(124, 146, 84), (142, 162, 98), (108, 130, 72)]); a = r.uniform(-.12, .12)
        while y < fine:
            t = y / fine; x2 = x + math.sin(a) * 30; y2 = y + 30; a = a * .9 + r.uniform(-.07, .07); d.line([(x, y), (x2, y2)], fill=sc((112, 104, 66), k) + (255,), width=3)
            for s in (-1, 1): # ogni foglia e' una piuma: gambo sottile e tante foglioline
                b = s * r.uniform(.55, .95); l = S * .085 * r.uniform(.8, 1.15) * (1 - .35 * t); ux, uy = math.sin(b), math.cos(b); col = sc(var(col0, r, .14), k)
                for j in range(9):
                    q = (j + 1) / 9 * l; px, py = x + ux * q, y + uy * q + q * q / l * .25
                    for z in (-1, 1): e = b + z * .75; d.line([(px, py), (px + math.sin(e) * S * .021, py + math.cos(e) * S * .021)], fill=col + (255,), width=4)
            x, y = x2, y2
    return T

def salice(S, seme):
    """fili di foglie strette che pendono dall'alto"""
    r = random.Random(seme); T = Image.new('RGBA', (S, S)); d = ImageDraw.Draw(T); n = 26
    for i in range(n):
        x = S * (.07 + .86 * ((i * 7) % n + r.random() * .7) / n); y = S * r.uniform(0, .13); fine = S * r.uniform(.55, .99); k = .55 + .5 * i / n; col0 = r.choice([(134, 160, 72), (156, 178, 88), (116, 142, 62)]); a = r.uniform(-.1, .1)
        while y < fine:
            t = y / fine; x2 = x + math.sin(a) * 13; y2 = y + 13; a = a * .9 + r.uniform(-.05, .05)
            d.line([(x, y), (x2, y2)], fill=sc((120, 112, 58), k) + (255,), width=3)
            for s in (-1, 1):
                if r.random() < .12: continue
                b = s * r.uniform(.3, .75); l = 50 * r.uniform(.7, 1.15) * (1 - .4 * t); ex = x + math.sin(b) * l; ey = y + math.cos(b) * l; w = 4.6; col = sc(var(col0, r, .16), k)
                d.polygon([(x, y), ((x + ex) / 2 + w, (y + ey) / 2 - s * w * .5), (ex, ey), ((x + ex) / 2 - w, (y + ey) / 2 + s * w * .5)], fill=col + (255,))
            x, y = x2, y2
    return T

def foglia_banano(W, H, seme):
    r = random.Random(seme); g = np.random.default_rng(seme); X, Y = np.meshgrid(np.arange(W) / W, (np.arange(H) + .5) / H * 2 - 1)
    lar = np.clip(np.sin(np.pi * np.clip(X * .93 + .065, 0, 1)) ** .55, 0, 1) * .93; dentro = np.abs(Y) < lar
    u = X - np.abs(Y) * .10                                   # vene oblique verso la punta
    vene = .5 + .5 * np.sin(u * 420); onde = np.interp(u, np.linspace(-.2, 1.1, 60), g.normal(1, .07, 60))
    base = np.array((98, 134, 46), np.float32) * onde[..., None] * (.88 + .16 * vene[..., None]); base[Y > 0] *= .86
    bordo = np.clip((np.abs(Y) / np.maximum(lar, .01) - .93) / .07, 0, 1)[..., None]; base = base * (1 - bordo * .6) + np.array((150, 128, 66)) * bordo * .6
    cost = np.abs(Y) < .05 * (1.15 - X); base[cost] = (164, 176, 98)
    A = dentro.copy()
    for s in (-1, 1):                                         # strappi del vento
        for _ in range(9):
            x0 = r.uniform(.14, .9); pro = r.uniform(.25, .8); w = r.uniform(.004, .016); q = np.clip((s * Y - (1 - pro)) / pro, 0, 1); A &= ~((s * Y > 0) & (np.abs(u - x0) < w * q) & (q > 0))
    return Image.fromarray(np.dstack([np.clip(base, 0, 255), A * 255]).astype(np.uint8), 'RGBA')

def foglia_yucca(W, H, seme):
    g = np.random.default_rng(seme); X, Y = np.meshgrid(np.arange(W) / W, (np.arange(H) + .5) / H * 2 - 1); lar = .92 * np.minimum(1, .6 + X * 2) * (1 - np.clip((X - .45) / .55, 0, 1) ** 1.6)
    righe = np.interp(Y, np.linspace(-1, 1, 34), g.normal(1, .09, 34)); base = np.array((92, 116, 58), np.float32) * righe[..., None] * (1.12 - .3 * (np.abs(Y) < .12))[..., None] * (.75 + .35 * X)[..., None]
    b = np.abs(Y) > lar - .13; base[b] = np.array((146, 154, 92)); p = X > .95; base[p] = (120, 92, 54)
    return Image.fromarray(np.dstack([np.clip(base, 0, 255), (np.abs(Y) < lar) * 255]).astype(np.uint8), 'RGBA')

def fiore_tromba(T, d, p, r, k):
    for n in range(r.randint(3, 6)):
        x = p[0] + r.uniform(-40, 40); y = p[1] + r.uniform(-40, 40); a = r.uniform(-2.4, 2.4); L = r.uniform(48, 66); w = r.uniform(17, 23); col = var(r.choice([(224, 78, 26), (236, 104, 34), (206, 56, 24)]), r, .08, .03); dx, dy = math.sin(a), -math.cos(a)
        ex, ey = x + dx * L, y + dy * L; d.polygon([(x - dy * 4, y + dx * 4), (ex - dy * w * .6, ey + dx * w * .6), (ex + dy * w * .6, ey - dx * w * .6), (x + dy * 4, y - dx * 4)], fill=sc(col, k * .85) + (255,))
        for i in range(5): q = i * 1.2566 + a; X, Y = ex + math.cos(q) * w * .62, ey + math.sin(q) * w * .62; d.ellipse([X - w * .55, Y - w * .55, X + w * .55, Y + w * .55], fill=sc(col, k * (1.05 if i % 2 else .95)) + (255,))
        d.ellipse([ex - 6, ey - 6, ex + 6, ey + 6], fill=sc((250, 180, 60), k) + (255,))

def boccioli(T, d, p, r, k):
    for n in range(r.randint(4, 9)):
        x = p[0] + r.uniform(-24, 24); y = p[1] + r.uniform(-24, 24); R = r.uniform(7, 13); d.ellipse([x - R, y - R, x + R, y + R], fill=sc(var((222, 132, 150), r, .1, .03), k) + (255,))

A = Image.new('RGBA', (1024, 2048))
def posa(im, x, y, w, h): A.paste(Image.fromarray(pulisci(im.resize((w, h), Image.LANCZOS)), 'RGBA'), (x, y))
posa(ramo_conifera(2048, 512, 31, [(52, 74, 54), (64, 88, 62), (44, 64, 48)], 25, .8, 27, 5, .25), 0, 0, 512, 128)
posa(ramo_conifera(2048, 512, 32, [(82, 106, 48), (98, 122, 56), (70, 94, 42)], 25, .62, 25, 6, -.1), 0, 128, 512, 128)
PINO = [(78, 98, 58), (90, 110, 64), (68, 88, 52), (102, 118, 70)]
posa(pennelli(1024, 33, [(90, 108, 58), (106, 124, 68), (78, 96, 52), (122, 134, 80)], 120, .082, .62, 26, 3, .39, .8, .3), 0, 1024, 512, 512)
posa(pennelli(1024, 41, PINO, 210, .078, .5, 26, 3, .4, 1.1, .1), 512, 1280, 512, 512)
VENT = [(84, 106, 52), (100, 122, 58), (72, 92, 44)]; SEC = [(118, 98, 72), (102, 86, 64), (134, 114, 86), (88, 74, 56)]
posa(ventaglio(1024, 42, VENT), 512, 1024, 256, 256)
posa(ventaglio(1024, 43, SEC, 1.6, .25), 768, 1024, 256, 256)
posa(pepe(1024, 44), 512, 0, 256, 256)
posa(ciuffo(1024, piccole, [(112, 152, 44), (138, 172, 58), (90, 130, 38), (72, 108, 34)], 34, .115, .5, 17, 13, fiori=(.11, fiore_tromba), scuro=.45), 768, 0, 256, 256)
posa(ciuffo(1024, ellit, [(72, 94, 30), (98, 114, 38), (54, 78, 26), (134, 140, 54)], 35, .19, .46, 14, 9, scuro=.42), 0, 256, 256, 256)
posa(ciuffo(1024, ellit, [(92, 116, 48), (76, 102, 40), (118, 130, 62)], 36, .25, .15, 14, 9, fiori=(.18, boccioli), scuro=.5), 256, 256, 256, 256)
posa(salice(1024, 37), 512, 256, 256, 256)
posa(ciuffo(1024, piccole, [(62, 82, 44), (84, 102, 54), (48, 66, 38), (112, 118, 66)], 38, .115, .6, 9, 7, scuro=.6, legno=(110, 88, 66)), 768, 256, 256, 256)
posa(foglia_banano(1024, 256, 39), 0, 896, 512, 128)
posa(foglia_yucca(1024, 128, 40), 512, 896, 512, 64)
g = np.random.default_rng(5)
for i, col in enumerate([(236, 124, 22), (222, 160, 40), (224, 78, 26), (120, 100, 70)]):   # campioni pieni: arancia, giallo, rosso, secco
    n = ndimage.gaussian_filter(g.standard_normal((64, 64)), 1.2); A.paste(Image.fromarray(np.clip(np.array(col, np.float32) * (1 + .16 * n[..., None]), 0, 255).astype(np.uint8)), (512 + i * 64, 960))
A.save(OUT + 'foglie2.png')
v = Image.new('RGBA', (1024, 2048), (150, 170, 200, 255)); v.alpha_composite(A); v.convert('RGB').save(OUT + 'vedi2.jpg', quality=88)
