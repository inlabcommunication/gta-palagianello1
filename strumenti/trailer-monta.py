# Montaggio del trailer: tagli sul tempo (128 bpm, 30 s), colpi di zoom, strisciate, scosse, scritte ed effetti sonori.
# trailer-monta.py cartella(film/, scritte/, musica.wav) uscita.mp4 [scala=1] [da=0] [a=900]
import sys, os, glob, subprocess, json, numpy as np, cv2; from scipy.io import wavfile; from scipy.signal import butter, sosfilt, resample_poly
D, OUT = sys.argv[1], sys.argv[2]; K = dict(q.split('=') for q in sys.argv[3:]); SC = float(K.get('scala', 1)); W, H = int(1080 * SC) // 2 * 2, int(1920 * SC) // 2 * 2; FPS = 30; Q = 60 / 128 * FPS; DA, A = int(K.get('da', 0)), int(K.get('a', 900)); cv2.setNumThreads(2)
# scena, primo fotogramma, velocita', battuta d'inizio, zoom di base, specchio
S = [('volo', 0, 1.2, 0, 1), ('loco', 0, 2.05, 8, 1), ('chiesa', 0, 2.05, 10, 1), ('orologio', 0, 2.05, 12, 1), ('castello', 8, 2.6, 14, 1), ('viadotto', 8, 2.6, 15, 1),
     ('gara1', 0, 1.35, 16, 1.02), ('gara3', 24, 1.25, 20, 1.02), ('gara2', 0, None, 22, 1.04), ('nico', 0, 1.2, 28, 1), ('grazie', 0, 2.05, 32, 1), ('masseria', 0, 2.05, 34, 1), ('eli1', 0, 1.06, 36, 1.02), ('eli3', 0, 1.38, 42, 1.02), ('eli2', 0, 1.09, 45, 1.02),
     ('gara3', 40, 1.4, 50, 1.25), ('eli3', 46, 1.4, 50.5, 1.3), ('gara1', 58, 1.4, 51, 1.35), ('orologio', 44, 1.4, 51.5, 1.2), ('eli1', 70, 1.4, 52, 1.35), ('gara2', 26, 1.2, 52.5, 1.3), ('viadotto', 30, 1.6, 53, 1.25), ('eli2', 60, 1.2, 53.5, 1.3), ('finale', 0, 1.12, 54, 1)]
COLPO = float(K.get('colpo', 30))  # fotogramma della spallata dentro gara2
T = [round(s[3] * Q) for s in S] + [900]; F = {n: sorted(glob.glob(f'{D}/film/t_{n}_*.jpg')) for n in {s[0] for s in S}}
def sorgente(i, k):  # k = fotogrammi dal taglio -> fotogramma (con la virgola) della ripresa
    n, a, v, q, z = S[i]
    if v: return a + k * v
    q1 = 2 * Q  # la botta cade due quarti dopo il taglio... poi rallentatore, poi si riparte
    if k < q1: return max(0, COLPO - (q1 - k) * 1.05)
    return COLPO + (k - q1) * .55 if k < q1 + 2 * Q else COLPO + 2 * Q * .55 + (k - q1 - 2 * Q) * 1.15
MEM = {}
def leggi(n, k):
    L = F[n]
    if not L: return np.full((H, W, 3), (60, 45, 30), np.uint8)
    k = min(max(0, k), len(L) - 1); c = (n, k)
    if c not in MEM:
        if len(MEM) > 10: MEM.pop(next(iter(MEM)))
        im = cv2.imread(L[k]); MEM[c] = im if im.shape[1] == W else cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA)
    return MEM[c]
DIS = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST); GX, GY = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
def fotogramma(i, k):
    n, v = S[i][0], S[i][2]; x = sorgente(i, k); a = int(x); f = x - a; A_ = leggi(n, a)
    if f < .04: return A_
    B = leggi(n, a + 1); s = 4; g = DIS.calc(cv2.cvtColor(cv2.resize(A_, (W // s, H // s)), 6), cv2.cvtColor(cv2.resize(B, (W // s, H // s)), 6), None); g = cv2.resize(g, (W, H)) * s
    return cv2.addWeighted(cv2.remap(A_, GX - g[..., 0] * f, GY - g[..., 1] * f, 1, borderMode=1), 1 - f, cv2.remap(B, GX + g[..., 0] * (1 - f), GY + g[..., 1] * (1 - f), 1, borderMode=1), f, 0)
SCRITTE = {n: cv2.imread(f'{D}/scritte/{n}.png', -1) for n in 'logo p1 p2 p3 p4 sfida gira stelle scappa fine fine2'.split()}; SCRITTE = {k: cv2.resize(v, (W, H), interpolation=cv2.INTER_AREA) if v.shape[1] != W else v for k, v in SCRITTE.items()}
# scritta, da battuta, a battuta, altezza del centro (0-1)
C = [('logo', 0, 7.7, .29), ('p1', 8, 10, .71), ('p2', 10, 12, .71), ('p3', 12, 14, .71), ('p4', 14, 16, .7), ('sfida', 17, 21.8, .75), ('gira', 28.5, 32, .2), ('stelle', 37, 41.8, .75), ('scappa', 46, 49.8, .8), ('fine', 54.5, 64, .42), ('fine2', 57, 64, .68)]
def scala(im, z, dx=0, dy=0, cy=.5, rot=0): M = cv2.getRotationMatrix2D((W / 2, H * cy), rot, z); M[0, 2] += dx; M[1, 2] += dy; return cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT if im.shape[2] == 3 else cv2.BORDER_CONSTANT)
def striscia(im, px, vert=False):
    px = int(abs(px)) | 1
    return im if px < 3 else cv2.blur(im, (1, px) if vert else (px, 1), borderType=cv2.BORDER_REFLECT)
VX, VY = np.meshgrid(np.linspace(-1, 1, W), np.linspace(-1, 1, H)); VIG = (1 - .26 * np.clip(VX ** 2 * .7 + VY ** 2 * .75 - .25, 0, 1))[..., None].astype(np.float32)
LUT = np.arange(256) / 255; LUT = np.clip(LUT + .10 * (LUT - .5) * (1 - abs(2 * LUT - 1)) * 2.2, 0, 1); LUT = (LUT * 255).astype(np.uint8)
FORTI = {16: 1, 24: 1.6, 36: 1, 54: 1.2, 0: .8}  # battute con la botta: lampo e scossa
def rendi(f):
    i = max(j for j in range(len(S)) if T[j] <= f); k = f - T[i]; b = f / Q; im = fotogramma(i, k); az = 16 <= b < 54; ph = (b % 1) / 128 * 60; z = S[i][4] + (.045 * np.exp(-ph * 11) if az else 0); dx = dy = rot = 0.
    for q, w in FORTI.items():
        t = (f - round(q * Q)) / FPS
        if 0 <= t < .7: e = np.exp(-t * 6) * w * SC; dx += 34 * e * np.sin(t * 71); dy += 30 * e * np.sin(t * 57 + 1); rot += 1.3 * e / SC * np.sin(t * 49); z += .07 * np.exp(-t * 5) * w
    if 36 <= b < 50: dx += 4 * SC * np.sin(f * 1.7); dy += 4 * SC * np.sin(f * 2.3)
    lun = T[i + 1] - f; stacco = S[i][3] in (9, 10, 12, 14, 15, 20, 32, 34, 42, 45) ; prossimo = i + 1 < len(S) and S[i + 1][3] in (10, 12, 14, 15, 20, 32, 34, 42, 45)
    if i and stacco and k < 4: im = striscia(im, (4 - k) * 70 * SC); dx += (4 - k) ** 2 * 11 * SC * (1 if i % 2 else -1); z += .05 * (4 - k) / 4
    if prossimo and lun <= 3: im = striscia(im, (4 - lun) * 60 * SC); dx -= (4 - lun) ** 2 * 11 * SC * (1 if i % 2 == 0 else -1); z += .04
    if abs(dx) + abs(dy) + abs(rot) + abs(z - 1) > 1e-3: im = scala(im, max(z, 1.) + (abs(dx) + abs(dy)) / W * .6, dx, dy, .5, rot)
    im = cv2.LUT(im, LUT).astype(np.float32); g = im @ np.array([.114, .587, .299], np.float32); im = g[..., None] + (im - g[..., None]) * 1.13; im *= VIG
    if 53.5 <= b: im *= max(.74, 1 - (b - 54.5) * .3) if b >= 54.5 else 1
    lampo = max([w * np.exp(-(f - round(q * Q)) / 2.6) for q, w in FORTI.items() if q and f >= round(q * Q)] + [.55 * np.exp(-(f - T[i]) / 1.4) if b >= 50 and b < 54 else 0]); im += 215 * min(1, lampo * .75) if lampo > .01 else 0
    for n, a, z_, cy in C:
        if a <= b < z_:
            t = (f - a * Q) / FPS; e = np.exp(-t * 17) * (.35 if a == 0 else 1); zz = 1 + 1.1 * e + .012 * t; al = min(1, t * 14 + (.8 if a == 0 else .25)) * min(1, (z_ - b) * Q / 3 if z_ < 60 else 1); o = scala(SCRITTE[n], zz, 0, 0, cy, -2.2 * e); m = o[..., 3:].astype(np.float32) / 255 * al; im = im * (1 - m) + o[..., :3] * m
    if b > 62.6: im *= max(0, 1 - (b - 62.6) / 1.35)
    return np.clip(im, 0, 255).astype(np.uint8)
def suoni():
    R = 48000; n = int(30 * R); I = json.load(open('risorse/suoni/indice.json')); cache = {}; mix = np.zeros((n, 2)); rng = np.random.default_rng(3)
    def file(f):
        if f not in cache: cache[f] = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', 'risorse/suoni/' + f, '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
        return cache[f]
    def pezzo(v): f, a, d = v; return file(f)[int(a * R):int((a + d) * R)].astype(float)
    def uno(n_, k=0): x = pezzo(I['suoni'][n_][k]); return x / (abs(x).max() + 1e-9)
    def ciclo(n_, dur, tono=lambda t: 1 + 0 * t): x = pezzo(I['cicli'][n_]); x = x / (np.percentile(abs(x), 99) + 1e-9); t = np.arange(int(dur * R)) / R; p = np.cumsum(tono(t)) % len(x); return np.interp(p, np.arange(len(x) + 1), np.append(x, x[0]))
    def metti(q, x, v, pan=0., dentro=.01, fuori=.05):
        x = x.copy(); a, z = int(dentro * R), int(fuori * R); x[:a] *= np.linspace(0, 1, a); x[-z:] *= np.linspace(1, 0, z); s = int(q * 60 / 128 * R); x = x[:n - s]; l = np.array([min(1, 1 - pan), min(1, 1 + pan)]); mix[s:s + len(x)] += x[:, None] * v * l
    sec = lambda q: q * 60 / 128
    def fil(x, t, f): return sosfilt(butter(2, f, t, fs=R, output='sos'), x)
    def fruscio(d=.38): m = int(d * R); t = np.linspace(0, 1, m); return fil(rng.normal(0, 1, m), 'band', [500, 5200]) * np.sin(np.pi * t ** .7) ** 2 * .5
    for q in (8, 10, 12, 14, 15, 20, 32, 34, 42, 45): metti(max(0, q - .4), fruscio(), .30, rng.uniform(-.4, .4))
    metti(10, uno('campana'), .42); metti(0, ciclo('amb_vento', sec(8)), .10, 0, .5, .6); metti(15.2, uno('accende_sportiva'), .25)
    for nm, v, g in (('mot_sportiva_3', .20, 1.0), ('mot_sportiva_2', .16, .82)): metti(16, ciclo(nm, sec(8), lambda t, g=g: g * (.85 + .5 * ((t / 1.25) % 1) ** .7)), v, .2 if g < 1 else -.2); metti(26, ciclo(nm, sec(2), lambda t, g=g: g * (.8 + .5 * t / sec(2))), v)
    metti(20.6, ciclo('mot_sportiva_3', .8, lambda t: np.where(t < .4, 1.35, .98)) * np.exp(-((np.arange(int(.8 * R)) / R - .4) / .16) ** 2), .5); metti(22.6, uno('clacson_sportiva'), .28, -.3)
    metti(24, uno('urto_forte', 1), .85); metti(24.05, uno('vetro', 0), .35); metti(23.4, ciclo('stride', 1.5), .22, 0, .05, .5)
    metti(28, ciclo('amb_piazza', sec(8)), .16, 0, .2, .3); metti(35.5, ciclo('sirena', sec(14.5)), .17, .25, .3, .3)
    t = np.arange(int(sec(14.2) * R)) / R; r = rng.normal(0, 1, len(t)); r = fil(r, 'low', 900) * 2.2; kk = (t * 16 % 1) * .0625 / .0625; pale = r * (.35 + 1.9 * np.exp(-kk * 5)) * .5 + np.sin(6.2832 * 32 * t) * np.exp(-kk * 4) * .5; metti(36, pale * (.7 + .3 * np.sin(t * 1.1)), .26, 0, .4, .1)
    def sparo(): m = int(.3 * R); q = np.arange(m) / R; return np.tanh(3 * (fil(rng.normal(0, 1, m), 'low', 5200) * np.exp(-q / .035) + np.sin(2 * np.pi * np.cumsum(60 + 200 * np.exp(-q / .012)) / R) * np.exp(-q / .06)))
    for q in (38, 38.25, 38.5, 41, 41.25, 41.5, 47, 47.25, 47.5, 48.5, 48.75, 49, 49.25): metti(q, sparo(), .24, rng.uniform(-.5, .5), .001)
    metti(39.6, uno('cc_fermo', 0), .5); metti(45.2, uno('grido_f', 0), .20, -.5); [metti(50 + h / 2, fruscio(.2), .22) for h in range(8)]
    sr, m = wavfile.read(D + '/musica.wav'); m = resample_poly(m / 32768., 3, 2)[:n]; m = np.pad(m, (0, n - len(m))); q = int(.011 * R); lar = np.stack([m + .22 * fil(np.roll(m, q), 'high', 500), m - .22 * fil(np.roll(m, q), 'high', 500)], 1)
    amp = np.sqrt(np.convolve((mix ** 2).mean(1), np.ones(4800) / 4800, 'same')); lar *= (1 / (1 + 1.1 * amp))[:, None]; o = np.tanh((lar * .82 + mix) * 1.05); o[-int(.5 * R):] *= np.linspace(1, 0, int(.5 * R))[:, None]; o = o / abs(o).max() * .93; wavfile.write(D + '/audio.wav', R, (o * 32767).astype(np.int16))
if K.get('foto'):
    L = [rendi(int(x)) for x in K['foto'].split(',')]; c = int(K.get('colonne', 8)); L = [cv2.resize(x, (270, 480), interpolation=cv2.INTER_AREA) for x in L]; L += [np.zeros_like(L[0])] * (-len(L) % c); cv2.imwrite(OUT, np.vstack([np.hstack(L[r:r + c]) for r in range(0, len(L), c)]), [1, 88]); sys.exit()
if not K.get('muto'): suoni()
p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', '30', '-i', '-'] + ([] if K.get('muto') else ['-ss', str(DA / 30), '-i', D + '/audio.wav', '-c:a', 'aac', '-b:a', '256k', '-shortest']) + ['-c:v', 'libx264', '-preset', K.get('preset', 'slow'), '-crf', K.get('crf', '17'), '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
for f in range(DA, A): p.stdin.write(rendi(f).tobytes())
p.stdin.close(); p.wait(); print(OUT, A - DA, 'fotogrammi')
