# Musica del trailer: 16 battute a 128 = 30 secondi esatti. Pizzica (tamburello, organetto, violino) che esplode in elettronica. Tutto sintetizzato qui. trailer.py uscita.wav
import sys; sys.argv, OUT = [sys.argv[0]], (sys.argv[1] if len(sys.argv) > 1 else 'trailer.wav')
from musica import *; import musica
p = Pezzo(128, 18); b_ = p.b; u = 1 / 3; S_ = SR  # due battute in piu' per le code
def viol(f, d): n = int(d * SR * .97); x = sega(f, n, 8, 3, .006); e = adsr(n, .02, .25, .85, .05); return np.pad(x, (0, len(e) - n), 'edge') * e
def org(f, d): n = int(d * SR * .9); x = sega(f, n, 14, 3) * .6 + sega(f * 2, n, 10, 2) * .35; e = adsr(n, .01, .2, .75, .04); return np.pad(x, (0, len(e) - n), 'edge') * e
def pad(f, d): n = int(d * SR); x = sega(f, n, 24, 5); e = adsr(n, .25, .5, .9, .4); return np.pad(x, (0, len(e) - n), 'reflect') * e
def sub(f, d): n = int(d * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t) * adsr(n, .004, .1, .85, .02)[:n]
def ringhio(f, d, w=6): n = int(d * SR * .92); t = np.arange(n) / SR; x = sega(f, n, 16, 4) + .5 * np.sign(sega(f * 2.003, n)); m = .5 + .5 * np.sin(2 * np.pi * w * t - 1.3); y = fil(x, 'low', 420) * (1 - m) + fil(x, 'low', 2600) * m; return np.tanh(2.2 * y) * adsr(n, .003, .1, .8, .01)[:n]
def boom(d=2.2): n = int(d * SR); t = np.arange(n) / SR; return np.tanh(2 * np.sin(2 * np.pi * np.cumsum(34 + 90 * np.exp(-t / .06)) / SR) * np.exp(-t / .6)) + .5 * fil(rumore(n), 'low', 900) * np.exp(-t / .18)
def sale(q):
    n = int(q * b_ * SR); t = np.linspace(0, 1, n); k = 20; o = np.zeros(n); x = rumore(n)
    for i in range(k): a, z = i * n // k, (i + 1) * n // k; o[a:z] = fil(x, 'band', [300 + 260 * i, 900 + 420 * i])[a:z]
    f = 220 * 2 ** (2 * t); return (o * .8 + .5 * sega(1, n) * 0 + .35 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * t ** 1.8
n = int(.5 * SR); tt = np.arange(n) / SR; pelle = np.sin(2 * np.pi * np.cumsum(82 + 60 * np.exp(-tt / .02)) / SR) * np.exp(-tt / .11) + .3 * fil(rumore(n), 'band', [300, 1800]) * np.exp(-tt / .02); sch = fil(rumore(n), 'band', [500, 3500]) * np.exp(-tt / .018)
def son(): return sum(np.sin(2 * np.pi * q * R.uniform(.99, 1.01) * tt + R.random() * 6) for q in (5200, 6150, 7340, 8420, 9870)) / 5 * np.exp(-tt / .035) + .5 * fil(rumore(n), 'high', 6000) * np.exp(-tt / .02)
def tamb(q0, q1, v=1.):
    for q in range(q0, q1):
        for k, w in ((0, 1), (1, .5), (2, .75)):
            p.metti('sonagli', q + k * u, son(), v * w * R.uniform(.75, 1))
            if k == 0: p.metti('tamb', q, pelle, v * (1 if q % 2 == 0 else .7))
            if k == 2: p.metti('tamb', q + 2 * u, sch, v * .5)
# 0-8: titolo e drone — botta, accordi larghi, il violino chiama
p.metti('boom', 0, boom(3)); p.metti('boom', 1, boom(1.2), .5)
for t, a in ((0, 'am'), (4, 'f')):
    for f in acc(a, 3): p.metti('pad', t, pad(f, 4 * b_)); p.metti('pad', t, pad(f * 2, 4 * b_), .5)
scrivi(p, 'viol', 0, '.:3 e5 d5 e5 a5:4 g5 a5 | f5 e5 d5 c5 d5 c5 b4 c5 b4 a4:3', u, viol, .8); tamb(4, 8, .55)
# 8-16: cartoline — organetto, cassa, rullo che sale
A = ['e5 e5 d5 c5 d5 c5 b4 c5 b4 a4:2 a4', 'b4 c5 d5 c5 b4 a4 g#4 a4 b4 c5 d5 e5']; scrivi(p, 'org', 8, A[0], u, org); scrivi(p, 'org', 12, A[1], u, org); tamb(8, 16)
for q in range(8, 15): p.metti('cassa', q, cassa(50, 170, .13), .9)
for q in range(8, 14, 2): p.metti('basso', q, sub(55 if q < 12 else 41.2, 2 * b_), .8)
k = 12.
while k < 15.5: d = .5 if k < 14 else .25; p.metti('rull', k, rullante(210, .09, .5, 1300), .25 + .75 * (k - 12) / 3.5); k += d
p.metti('sale', 12, sale(3.6))
# 16-54: la corsa — quattro in cassa, basso che ringhia, violino da pizzica
GIRO = ['am', 'am', 'f', 'g', 'am', 'am', 'dm', 'e', 'am', 'f']; RAD = dict(am=55., f=43.65, g=49., dm=36.71, e=41.2)
B = ['a5:2 a5 g5 a5 g5 f5 g5 f5 e5:2 e5', 'e5 e5 d5 c5 d5 c5 b4 c5 b4 a4:2 a4', 'f5:2 f5 e5 f5 e5 d5 e5 d5 c5:2 c5', 'd5:2 d5 c5 d5 e5 f5 e5 d5 b4:2 d5', 'a5:2 a5 g5 a5 g5 f5 g5 f5 e5:2 e5', 'c5 c5 d5 e5 d5 c5 b4 c5 d5 e5:3', 'f5:2 f5 e5 f5 e5 d5 e5 d5 a5:2 a5', 'g#5 g#5 e5 b4 e5 g#5 b5:3 g#5:3', 'a5:2 a5 g5 a5 g5 f5 g5 f5 e5:2 e5']
p.metti('boom', 16, boom(2)); p.metti('crash', 16, piatto(.6, 3800))
for i in range(10):
    t = 16 + 4 * i
    if t >= 54: break
    f = RAD[GIRO[i]]; pausa = t == 24  # la spallata: tutto si ferma per due quarti
    for q in range(4):
        if t + q >= 54: break
        vuoto = pausa and q in (0, 1)
        if vuoto:
            if q == 0: p.metti('boom', t, boom(1.6), 1.1); p.metti('crash', t, piatto(.7, 3500))
            continue
        p.metti('cassa', t + q, cassa(50, 185, .15, .5)); p.metti('sub', t + q + .5, sub(f if f > 40 else f * 2, .45 * b_), .8)
        for h, w in ((.0, 3), (.5, 6), (.75, 6)): p.metti('ringhio', t + q + h, ringhio(f * (2 if f < 60 else 1) * (2 if h == .75 and q % 2 else 1), (.48 if h == 0 else .23) * b_, w / b_ / 2), 1 if h else .7)
        for h in range(4): p.metti('piatti', t + q + h / 4, piatto(.05 if h == 2 else .018, 6500), 1 if h == 2 else .45)
        if q % 2: p.metti('rull', t + q, rullante(205, .16, .7, 1100), 1.15); p.metti('rull', t + q, fil(rumore(int(.2 * SR)), 'band', [900, 3200]) * np.exp(-np.arange(int(.2 * SR)) / SR / .05), .5)
    if not pausa and i < 9: scrivi(p, 'viol', t, B[i], u, viol); (scrivi(p, 'org', t, B[i], u, lambda f, d: org(f / 2, d), .8) if i >= 4 else None)
    if pausa: scrivi(p, 'viol', t, '.:6 d5 e5 f5 e5 g#5 b5', u, viol)
    for a in acc(GIRO[i], 3): p.metti('pad', t, pad(a, (4 if t < 52 else 2) * b_), .5)
    if i % 2 == 1:
        for h in range(4): p.metti('rull', t + 3 + h / 4, rullante(230 - 12 * h, .08, .7), .35 + .12 * h)
tamb(26, 54, .9); p.metti('crash', 36, piatto(.6, 3800)); p.metti('boom', 36, boom(1.6), .8); p.metti('sale', 32, sale(4), .6)
for h in range(16): p.metti('rull', 50 + h / 4, rullante(205 + 4 * h, .08, .6, 1300), .35 + .04 * h)
p.metti('sale', 50, sale(4))
# 54-64: titolo finale
p.metti('boom', 54, boom(3.5), 1.25); p.metti('crash', 54, piatto(.8, 3500))
for f in (55, 110, 164.8, 220, 329.6, 440): p.metti('pad', 54, pad(f, 7 * b_), 1.1)
scrivi(p, 'viol', 54, 'a5:6 g5 f5 e5 d5 c5 b4 a4:9', u, viol, .75); tamb(56, 60, .5); p.metti('boom', 62, boom(1.5), .6)
t = np.arange(p.L) / SR / b_; pompa = np.where((t >= 16) & (t < 54), .35 + .65 * np.minimum(1, (t % 1) / .55), 1)
for q in ('pad', 'sub', 'ringhio'): p.bus[q] *= pompa
p.bus['pad'] = fil(fil(p.bus['pad'], 'low', 3000), 'high', 160); p.bus['viol'] = fil(p.bus['viol'], 'low', 5200); p.eco('viol', .75, .22, 3); p.riverbero('viol', 1.1, .45); p.riverbero('org', .6, .3); p.riverbero('boom', 1.6, .35); p.riverbero('pad', 1.2, .4); p.riverbero('rull', .5, .35); p.riverbero('crash', 1.2, .4); p.riverbero('tamb', .4, .25)
picco = dict(boom=1.0, cassa=.85, sub=.42, basso=.45, ringhio=.34, rull=.42, piatti=.12, crash=.22, sonagli=.1, tamb=.5, viol=.34, org=.24, pad=.2, sale=.3)
o = sum(p.bus[k] / (np.percentile(abs(p.bus[k][abs(p.bus[k]) > 1e-5]), 99.7) + 1e-9) * v for k, v in picco.items()); o = fil(o, 'high', 30); o = np.tanh(o * .95); o = o[:int(30.6 * SR)]; o[-int(.9 * SR):] *= np.linspace(1, 0, int(.9 * SR)); o = o / abs(o).max() * .9; wavfile.write(OUT, SR, (o * 32767).astype(np.int16)); print(OUT, len(o) / SR)
for a in range(0, 30, 2): print(a, round(20 * np.log10(o[a * SR:(a + 2) * SR].std() + 1e-9), 1), end=' | ')
