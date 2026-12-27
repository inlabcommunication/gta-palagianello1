// Vie a gradoni che la carta segna come scale (Via Fornelli, l'inizio di Vico II Precipizio): si sale e si scende a piedi, le auto no.
// Voce di zona: scalinate: [{ p: [altoSx, altoDx, bassoDx, bassoSx] (x, z), n: gradoni, tinta, bordo }]
import { S as ST } from './strati.js'; import { SCALINATE } from './veri/indice.js'; import { tinta } from './vera.js';
const mis = (a, b, k) => a + (b - a) * k, pt = (a, b, k) => [mis(a[0], b[0], k), mis(a[1], b[1], k)];
export function creaScalinate(T, mesh) {
  const L = SCALINATE.map(S => { const [a, b, c, d] = S.p, n = S.n, q = (k, s) => pt(pt(a, d, k), pt(b, c, k), s), alto = [];
    // ogni gradone sta appena sopra il punto piu' alto del terreno che copre, a sinistra e a destra per conto suo: la via pende anche di traverso
    for (let i = 0; i < n; i++) { const Y = [0, 1].map(s => Math.max(...[0, .5, 1].flatMap(f => [0, .12, .3].map(g => T.suolo(...q((i + f) / n, s ? 1 - g : g))))) + .03); alto.push(i ? Y.map((y, s) => Math.min(y, alto[i - 1][s] - .02)) : Y); }
    const A = pt(a, b, .5), B = pt(d, c, .5), l = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / l, dz = (B[1] - A[1]) / l, xs = S.p.map(v => v[0]), zs = S.p.map(v => v[1]), h0 = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, h1 = Math.hypot(c[0] - d[0], c[1] - d[1]) / 2;
    T.ponti.push({ x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs), scalinata: true, alto: (x, z) => { const t = ((x - A[0]) * dx + (z - A[1]) * dz) / l; if (t < 0 || t >= 1) return null; const s = -(x - A[0]) * -dz - (z - A[1]) * dx, h = mis(h0, h1, t), e = Math.sign((b[0] - a[0]) * dz - (b[1] - a[1]) * dx) * s; if (Math.abs(e) > h) return null; const Y = alto[Math.min(n - 1, t * n | 0)]; return mis(Y[0], Y[1], (e / h + 1) / 2); } });
    for (let i = 0; i < n; i++) { const Y = alto[i], P = [q(i / n, 0), q(i / n, 1), q((i + 1) / n, 1), q((i + 1) / n, 0)]; mesh({ v: new Float32Array(P.flatMap(([x, z], k) => [x, Y[k === 1 || k === 2 ? 1 : 0], z])), i: new Uint32Array([0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2]) }); }
    return { S, n, q, alto, dx, dz, x: (A[0] + B[0]) / 2, z: (A[1] + B[1]) / 2, l }; });
  /** disegna quelle che cadono nel pezzo di mondo */
  return { elenco: L, disegna(t, x0, z0, lato) { for (const { S, n, q, alto, dx, dz, x, z, l } of L) { if (x < x0 || x >= x0 + lato || z < z0 || z >= z0 + lato) continue; const col = tinta(S.tinta, [1.7, 1.66, 1.58]), bor = tinta(S.bordo, [1.25, 1.22, 1.14]), giu = (S.p[1][0] - S.p[0][0]) * dz - (S.p[1][1] - S.p[0][1]) * dx > 0, quad = (...v) => giu ? t.quad(...v) : t.quad(...[...v].reverse());
    for (let i = 0; i < n; i++) { const Y = alto[i], G = i < n - 1 ? alto[i + 1] : null, kb = 1 - .32 * n / l, k = 4;
      for (let j = 0; j < k; j++) { const s0 = j / k, s1 = (j + 1) / k, V = (f, s, st, c) => { const [X, Z] = q((i + f) / n, s); return t.punto(X - x0, mis(Y[0], Y[1], s), Z - z0, 0, 1, 0, X - Math.round(x), Z - Math.round(z), st, c, 235); };
        quad(V(0, s1, ST.lastre, col), V(0, s0, ST.lastre, col), V(kb, s0, ST.lastre, col), V(kb, s1, ST.lastre, col)); quad(V(kb, s1, ST.pietra_liscia, bor), V(kb, s0, ST.pietra_liscia, bor), V(1, s0, ST.pietra_liscia, bor), V(1, s1, ST.pietra_liscia, bor));
        // alzata: fino al gradone sotto, l'ultima fino al terreno
        const F = (s, su) => { const [X, Z] = q((i + 1) / n, s), y = mis(Y[0], Y[1], s), b = G ? mis(G[0], G[1], s) - .02 : T.suolo(X + dx * .1, Z + dz * .1) - .1; return t.punto(X - x0, su ? y : b, Z - z0, dx, 0, dz, s * 10, su ? 0 : y - b, ST.pietra_liscia, bor.map(v => v * .86), su ? 235 : 170); };
        quad(F(s1, true), F(s0, true), F(s0, false), F(s1, false)); }
      // i fianchi, fino al terreno: si vedono dove la scala non sta fra due muri
      for (const s of [0, 1]) { const e = s ? 1 : -1, g = giu ? 1 : -1, nx = -dz * e * g, nz = dx * e * g, W = (f, su) => { const [X, Z] = q((i + f) / n, s), y = Y[s], b = Math.min(y, T.suolo(X + nx * .1, Z + nz * .1) - .08); return t.punto(X - x0, su ? y : b, Z - z0, nx, 0, nz, f * l / n, su ? 0 : y - b, ST.pietra_liscia, bor.map(v => v * .86), su ? 235 : 170); }; const v = [W(0, true), W(1, true), W(1, false), W(0, false)]; t.quad(...v); t.quad(...v.reverse()); } } } } };
}
