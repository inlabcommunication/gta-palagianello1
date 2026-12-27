// Genera risorse/verde/alberi.json (lod0, lod1, lontano) con rami e ciuffi di foglie. Prima: verde_foglie.py e verde_foglie2.py (atlanti).
// Uso: node strumenti/blender/verde_alberi.mjs   (vertice: COLOR_0 R = vento, G = occlusione, B = 1)
import { Document } from '@gltf-transform/core';
import { io, impacca } from '../impacca.mjs';
import { build } from 'esbuild'; import { apri, servi } from '../browser.mjs';
import { writeFileSync, readFileSync, mkdirSync, statSync } from 'node:fs'; import { execFileSync } from 'node:child_process';
const G = new URL('../..', import.meta.url).pathname.replace(/\/$/, ''), W = '/opt/lavoro/verde/atlas', PY = '/tmp/gta/ov/bin/python';

/* ---------- vettori ---------- */
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = a => Math.hypot(...a), nor = a => mul(a, 1 / (len(a) || 1)), lerp = (a, b, t) => add(mul(a, 1 - t), mul(b, t)), UP = [0, 1, 0], TAU = Math.PI * 2;
const caso = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const tra = (r, a, b) => a + r() * (b - a), dirCaso = r => { const z = r() * 2 - 1, a = r() * TAU, q = Math.sqrt(1 - z * z); return [q * Math.cos(a), z, q * Math.sin(a)]; };

/* ---------- riquadri dell'atlante (pixel) ---------- */
const R = { ulivo: [0, 0, 512, 512], leccio: [512, 0, 512, 512], pino: [1024, 0, 512, 512], cipresso: [1536, 0, 512, 512], oleandro: [0, 512, 512, 512], agrume: [512, 512, 512, 512], bouga: [1024, 512, 512, 512], vite: [1536, 512, 512, 512],
  cespuglio: [0, 1024, 512, 512], siepe: [512, 1024, 512, 512], palma: [1024, 1024, 1024, 256], erba: [1024, 1280, 256, 256], erbaAlta: [1280, 1280, 256, 256], canna: [1536, 1280, 256, 256], pala: [1808, 1328, 224, 160], arancio: [1800, 1288, 32, 32], viola: [1992, 1288, 32, 32], giallo: [1800, 1480, 32, 32] };
// secondo atlante (1024x2048) con le piante delle foto del paese: due = true
const R2 = { abete: [0, 0, 512, 128], araucaria: [0, 128, 512, 128], aleppo: [0, 1024, 512, 512], pinoF: [512, 1280, 512, 512], ventaglio: [512, 1024, 256, 256], ventaglioSecco: [768, 1024, 256, 256], pepe: [512, 3, 256, 256], pepeGiu: [512, 253, 256, -250], siepeF: [768, 0, 256, 256], arancio: [0, 256, 256, 256], oleandro: [256, 256, 256, 256], salice: [512, 256, 256, 256], rampicante: [768, 256, 256, 256],
  banano: [0, 896, 512, 128], yucca: [512, 896, 512, 64], arancia: [516, 964, 56, 56], rosso: [644, 964, 56, 56], secco: [708, 964, 56, 56] };
const cella2 = i => i >= 12 ? [(i - 12) % 4 * 128, 1536 + Math.floor((i - 12) / 4) * 256, 128, 256] : i < 4 ? [i * 256, 512, 256, 256] : [(i - 4) * 128, 768, 128, 128];
const due = r => { r.due = true; return r; }; Object.values(R2).forEach(due);
const cella = i => [(i % 8) * 256, 1536 + Math.floor(i / 8) * 256, 256, 256];
const uvr = (r, u, v) => { const L = r.due ? 1024 : 2048; return [(r[0] + 1.5 + u * (r[2] - 3)) / L, (r[1] + 1.5 + v * (r[3] - 3)) / 2048]; };

/* ---------- costruttore ---------- */
class Maglia {
  constructor() { const F2 = { p: [], n: [], t: [], c: [], i: [] }; this.m = { foglie2: F2, tronco: { p: [], n: [], t: [], c: [], i: [] }, foglie: { p: [], n: [], t: [], c: [], i: [] }, piatte: { p: [], n: [], t: [], c: [], i: [] } }; }
  v(m, p, n, t, vento, ao) { const a = this.m[m]; a.p.push(...p); a.n.push(...n); a.t.push(...t); a.c.push(Math.round(Math.max(0, Math.min(1, vento)) * 255), Math.round(Math.max(0, Math.min(1, ao)) * 255), 255); return a.p.length / 3 - 1; }
  tri(m, a, b, c) { this.m[m].i.push(a, b, c); }
  quad(m, a, b, c, d) { this.tri(m, a, b, c); this.tri(m, a, c, d); }
  get triangoli() { return (this.m.tronco.i.length + this.m.foglie.i.length + this.m.piatte.i.length + this.m.foglie2.i.length) / 3; }
  /** tubo lungo i punti; corteccia = colonna 0..3; costole = rilievi per i tronchi contorti */
  tubo(punti, raggi, lati, corteccia = 0, { vento = [0, 0], ao = [1, 1], costole = 0, giro = 0, seme = 1, punta = true, tile = 1.0 } = {}) {
    const r = caso(seme), fasi = [r() * TAU, r() * TAU, r() * TAU]; let s = 0, prima = null, x = null;
    for (let k = 0; k < punti.length; k++) {
      const t = k / (punti.length - 1), d = nor(sub(punti[Math.min(k + 1, punti.length - 1)], punti[Math.max(k - 1, 0)]));
      if (!x) x = nor(cr(d, Math.abs(d[2]) < .9 ? [0, 0, 1] : [1, 0, 0])); x = nor(sub(x, mul(d, dot(x, d)))); const y = cr(d, x);
      if (k) s += len(sub(punti[k], punti[k - 1]));
      const anello = [];
      for (let j = 0; j <= lati; j++) {
        const a = j / lati * TAU, tw = giro * t, q = 1 + costole * (.6 * Math.sin(3 * (a + tw) + fasi[0]) + .45 * Math.sin(5 * (a + tw * 1.4) + fasi[1] + s * 2.3) + .3 * Math.sin(2 * a + s * 5 + fasi[2]));
        const n = add(mul(x, Math.cos(a)), mul(y, Math.sin(a))), aoc = ao[0] + (ao[1] - ao[0]) * t;
        anello.push(this.v('tronco', add(punti[k], mul(n, raggi[k] * q)), n, [(corteccia + j / lati) * .25, s / tile * .25], vento[0] + (vento[1] - vento[0]) * t, aoc * (costole ? Math.min(1, .72 + .28 * q * q) : 1)));
      }
      if (prima) for (let j = 0; j < lati; j++) this.quad('tronco', prima[j], prima[j + 1], anello[j + 1], anello[j]);
      prima = anello;
    }
    if (punta && raggi.at(-1) > .02) { const d = nor(sub(punti.at(-1), punti.at(-2))), c = this.v('tronco', add(punti.at(-1), mul(d, raggi.at(-1))), d, [(corteccia + .5) * .25, s / tile * .25], vento[1], ao[1]); for (let j = 0; j < lati; j++) this.tri('tronco', prima[j], prima[j + 1], c); }
  }
  /** cartoncino di foglie: centro, assi mezzi (destra, su), riquadro; normale(p) gonfiata */
  carta(c, dx, su, riq, normale, vento, ao, fuori, mat = 'foglie') {
    if (riq.due) mat = 'foglie2';
    const f = cr(dx, su), gira = fuori && dot(f, fuori) < 0, X = gira ? mul(dx, -1) : dx;
    const q = [[-1, -1, 0, 1], [1, -1, 1, 1], [1, 1, 1, 0], [-1, 1, 0, 0]].map(([a, b, u, v]) => { const p = add(c, add(mul(X, a), mul(su, b))); return this.v(mat, p, normale(p), uvr(riq, u, v), vento, ao(p)); });
    this.quad(mat, ...q); if (mat === 'piatte') this.quad(mat, q[3], q[2], q[1], q[0]);
  }
  /** striscia piegata (fronde, canne, erba): punti della spina, lato, mezze larghezze */
  striscia(punti, lato, larghe, riq, { piega = 0, lungo = 'u', vento = [0, 1], ao = [1, 1], su = UP, piatte = false } = {}) {
    let prima = null; const n = punti.length - 1;
    punti.forEach((p, k) => {
      const t = k / n, L = typeof lato === 'function' ? lato(k) : lato, d = nor(sub(punti[Math.min(k + 1, n)], punti[Math.max(0, k - 1)])); let nn = nor(cr(L, d)); if (dot(nn, su) < 0) nn = mul(nn, -1);
      const alz = mul(nn, piega * larghe[k]), v = vento[0] + (vento[1] - vento[0]) * t, o = ao[0] + (ao[1] - ao[0]) * t, nm = piatte ? nor(add(mul(su, .35), UP)) : nor(add(mul(nn, .6), su)), mat = riq.due ? 'foglie2' : piatte ? 'piatte' : 'foglie';
      const col = piega ? [-1, 0, 1] : [-1, 1], riga = col.map(s => { const q = add(p, add(mul(L, s * larghe[k]), s ? alz : [0, 0, 0])), w = (s + 1) / 2; return this.v(mat, q, nm, uvr(riq, lungo === 'u' ? t : w, lungo === 'u' ? w : 1 - t), v, o); });
      if (prima) for (let j = 0; j < riga.length - 1; j++) { this.quad(mat, prima[j], prima[j + 1], riga[j + 1], riga[j]); if (piatte) this.quad(mat, riga[j], riga[j + 1], prima[j + 1], prima[j]); }
      prima = riga;
    });
  }
  /** pallina (frutti, grappoli) con il colore di un campione dell'atlante */
  pallina(c, r, riq, vento, ao = 1, sy = 1, tonda = false) {
    let P = [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]], F = [[0, 4, 2], [0, 2, 5], [0, 5, 3], [0, 3, 4], [1, 2, 4], [1, 5, 2], [1, 3, 5], [1, 4, 3]];
    if (tonda) { const t = 1.618; P = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(nor); F = [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]]; }
    const id = P.map((p, i) => this.v(riq.due ? 'foglie2' : 'foglie', add(c, [p[0] * r, p[1] * r * sy, p[2] * r]), p, uvr(riq, .25 + .5 * (i % 2), .25 + .5 * ((i >> 1) % 2)), vento, ao * (p[1] < -.5 ? .7 : 1)));
    for (const f of F) this.tri(riq.due ? 'foglie2' : 'foglie', id[f[0]], id[f[1]], id[f[2]]);
  }
  /** pala di fico d'india: disco bombato ovale */
  pala(base, su, faccia, h, w, sp, giri, lati, vento) {
    const x = nor(cr(su, faccia)), z = nor(cr(x, su)), c = add(base, mul(su, h / 2)), R0 = R.pala;
    for (const s of [1, -1]) {
      let prima = null;
      for (let k = 0; k <= giri; k++) {
        const f = k / giri, riga = [];
        for (let j = 0; j <= lati; j++) {
          const a = j / lati * TAU, cx = Math.sin(a) * f, cy = -Math.cos(a) * f, stretta = 1 - .22 * Math.max(0, -cy);
          const p = add(c, add(add(mul(x, cx * w / 2 * stretta), mul(su, cy * h / 2)), mul(z, s * sp / 2 * Math.sqrt(Math.max(0, 1 - f * f * .92)))));
          const n = nor(add(mul(z, s * (1.05 - f)), add(mul(x, cx), mul(su, cy))));
          riga.push(this.v('foglie', p, n, uvr(R0, .5 + cx * .48, .5 - cy * .48), vento, .65 + .35 * Math.min(1, (cy + 1) * .8)));
        }
        if (prima) for (let j = 0; j < lati; j++) { const q = [prima[j], riga[j], riga[j + 1], prima[j + 1]]; if (s < 0) q.reverse(); if (k === 1) this.tri('foglie', ...(s < 0 ? [q[1], q[2], q[0]] : [q[0], q[1], q[2]])); else this.quad('foglie', ...q); }
        prima = riga;
      }
    }
  }
}
/** punti di un ramo da a a b, con curvatura e nodi */
function ramo(a, b, n, r, storto, alza = .15) {
  const L = len(sub(b, a)), pts = [];
  const m1 = dirCaso(r), m2 = dirCaso(r);
  for (let k = 0; k <= n; k++) { const t = k / n, q = Math.sin(t * Math.PI); pts.push(add(lerp(a, b, t), add(add(mul(m1, q * storto * L), mul(m2, Math.sin(t * TAU) * storto * L * .5)), [0, q * alza * L, 0]))); }
  return pts;
}
const assottiglia = (n, a, b) => Array.from({ length: n + 1 }, (_, k) => a + (b - a) * Math.pow(k / n, .8));

/** foglie sparse nei mucchi della chioma. mucchi: [centro, raggi[3], quante] */
function chioma(M, lod, r, mucchi, riq, lato, centro, H, { k1 = 6, ingr = 2.2, verso = 0, appesi = .0, ombra = .48, frangia = 0 } = {}) {
  const tutte = [];
  for (const [c, rg, n] of mucchi) for (let i = 0; i < n; i++) {
    const d = dirCaso(r), q = Math.pow(r(), .33) * (frangia && i % 5 === 0 ? 1 + frangia : 1), p = add(c, [d[0] * rg[0] * q, d[1] * rg[1] * q, d[2] * rg[2] * q]);
    const fuori = nor(add(add(mul(d, 1), mul(nor(sub(p, centro)), .6)), [0, .35, 0]));
    const fn = nor(add(fuori, mul(dirCaso(r), 1.0))); let su = nor(add(dirCaso(r), [0, verso - appesi, 0])); su = nor(sub(su, mul(fn, dot(su, fn)))); const dx = cr(su, fn);
    tutte.push({ p, c, rg, dx, su, q, s: lato * tra(r, .75, 1.2) / 2, fuori: fn, peso: r() });
  }
  const passo = lod ? k1 : 1;
  tutte.forEach((f, i) => {
    if (i % passo) return;
    const s = f.s * (lod ? ingr : 1), normale = p => nor(add(add(mul(nor([(p[0] - f.c[0]) / f.rg[0], (p[1] - f.c[1]) / f.rg[1], (p[2] - f.c[2]) / f.rg[2]]), 1), mul(nor(sub(p, centro)), .8)), [0, .45, 0]));
    const ao = p => { const dc = Math.min(1, Math.hypot((p[0] - f.c[0]) / f.rg[0], (p[1] - f.c[1]) / f.rg[1], (p[2] - f.c[2]) / f.rg[2])); const sotto = Math.max(0, Math.min(1, (p[1] - f.c[1]) / f.rg[1] * .5 + .65)); return ombra + (1 - ombra) * dc * (.45 + .55 * sotto); };
    M.carta(f.p, mul(f.dx, s), mul(f.su, s), riq, normale, .45 + .5 * f.peso, ao, f.fuori);
  });
  return tutte;
}

/* ---------- specie ---------- */
function ulivo(M, lod, seme, vecchio, o) {
  const r = caso(seme), lati = lod ? 5 : 9;
  const Ht = o.tronco, cima = [tra(r, -.2, .2), Ht, tra(r, -.2, .2)];
  if (vecchio) {
    // fusto fatto di cordoni che si avvitano, con contrafforti alla base
    const nc = 3, a0 = r() * TAU;
    for (let c = 0; c < nc; c++) {
      const a = a0 + c / nc * TAU, n = lod ? 4 : 9, pts = [], rr = [];
      for (let k = 0; k <= n; k++) { const t = k / n, ang = a + t * o.giro + Math.sin(t * 5 + c) * .25, d = o.r * (.42 * Math.pow(1 - t, 2) + .3 + .3 * Math.max(0, t - .7)); pts.push([Math.cos(ang) * d + cima[0] * t + Math.sin(t * 7 + c * 2) * .05, -.08 + (Ht + .15) * t, Math.sin(ang) * d + cima[2] * t]); rr.push(o.r * (.6 - .17 * Math.sin(t * Math.PI) - .1 * t + .14 * Math.pow(1 - t, 3) + .07 * Math.sin(t * 9 + c * 2))); }
      M.tubo(pts, rr, lod ? 5 : 9, 0, { costole: .24, giro: 2.5, seme: seme + c, ao: [.7, .95], tile: 1.1, punta: false });
    }
    if (!lod) for (let k = 0; k < 4; k++) { const a = a0 + 1 + k * 1.6; M.tubo([[Math.cos(a) * o.r * .45, Ht * .3, Math.sin(a) * o.r * .45], [Math.cos(a) * o.r * 1.05, .08, Math.sin(a) * o.r * 1.05], [Math.cos(a + .35) * o.r * 1.75, -.09, Math.sin(a + .35) * o.r * 1.75]], [o.r * .28, o.r * .23, o.r * .07], 6, 0, { costole: .2, seme: seme + 20 + k, ao: [.95, .6], punta: false }); }
    M.tubo([[cima[0] * .5, Ht * .45, cima[2] * .5], [cima[0], Ht + .12, cima[2]]], [o.r * .5, o.r * .62], lati, 0, { costole: .2, seme: seme + 9, tile: 1.1 });
  } else M.tubo(ramo([0, -.05, 0], cima, lod ? 3 : 6, r, .06, 0), assottiglia(lod ? 3 : 6, o.r * 1.35, o.r * .8), lati, 0, { costole: .14, giro: 2, seme, tile: .8 });
  const mucchi = [], centro = [cima[0] * .5, o.centro, cima[2] * .5];
  const nl = o.rami, a1 = r() * TAU;
  for (let i = 0; i < nl; i++) {
    const a = a1 + i / nl * TAU + tra(r, -.35, .35), d = o.largo * tra(r, .45, .72), fine = [cima[0] + Math.cos(a) * d, o.centro + tra(r, -.35, .55), cima[2] + Math.sin(a) * d], n = lod ? 3 : 6;
    const pts = ramo([cima[0] + Math.cos(a) * o.r * .25, Ht - .12, cima[2] + Math.sin(a) * o.r * .25], fine, n, r, .13, .1);
    M.tubo(pts, assottiglia(n, o.r * (vecchio ? .42 : .55), .025), lod ? 4 : 7, 0, { costole: vecchio ? .16 : .08, seme: seme + i * 3, vento: [0, .35], tile: .9 });
    mucchi.push([fine, [o.mu, o.mu * .72, o.mu], o.n]);
    const s0 = pts[Math.round(n * .5)], f2 = add(s0, [Math.cos(a + tra(r, .7, 1.5) * (i % 2 ? 1 : -1)) * d * .6, tra(r, .3, .9), Math.sin(a + tra(r, .7, 1.5) * (i % 2 ? 1 : -1)) * d * .6]);
    if (!lod) M.tubo(ramo(s0, f2, 4, r, .14), assottiglia(4, o.r * .16, .012), 4, 0, { vento: [.1, .4] });
    mucchi.push([f2, [o.mu * .85, o.mu * .65, o.mu * .85], Math.round(o.n * .7)]);
  }
  const alto = [cima[0] * .3, o.centro + o.mu * .9, cima[2] * .3];
  M.tubo(ramo(cima, alto, lod ? 2 : 5, r, .1), assottiglia(lod ? 2 : 5, o.r * .3, .015), lod ? 4 : 6, 0, { vento: [0, .4], seme });
  mucchi.push([alto, [o.mu * 1.15, o.mu * .8, o.mu * 1.15], o.n]);
  chioma(M, lod, r, mucchi, R.ulivo, o.carta, centro, o.centro + o.mu * 2, { k1: 6, ingr: 2.1, ombra: .62 });
}
function pino(M, lod, seme, o) {
  const r = caso(seme), n = lod ? 4 : 10, cima = [o.piega, o.tronco, tra(r, -.3, .3)], fusto = ramo([0, -.1, 0], cima, n, r, .03, 0);
  M.tubo(fusto, assottiglia(n, o.r * 1.15, o.r * .62), lod ? 6 : 10, 1, { costole: .05, seme, tile: 1.6 });
  const mucchi = [], centro = [cima[0], o.tronco - .6, cima[2]];
  const giro = (quanti, da, alt, fase) => { for (let i = 0; i < quanti; i++) {
    const a = fase + i / quanti * TAU + tra(r, -.25, .25), d = o.largo * da * tra(r, .85, 1.1), f = [cima[0] + Math.cos(a) * d, alt + tra(r, -.25, .25), cima[2] + Math.sin(a) * d], k = lod ? 2 : 5;
    const p0 = fusto[Math.max(0, fusto.length - 1 - (i % 3))];
    M.tubo(ramo(p0, f, k, r, .06, -.08), assottiglia(k, o.r * .42, .03), lod ? 4 : 6, 1, { vento: [0, .35], seme: seme + i, tile: 1.4 });
    mucchi.push([add(f, [0, .25, 0]), [o.mu, o.mu * .74, o.mu], o.n]);
  } };
  giro(7, .8, o.tronco + .55, r()); giro(6, .66, o.tronco + 1.75, r()); giro(3, .32, o.tronco + 2.7, r()); mucchi.push([add(cima, [0, 3.15, 0]), [o.mu, o.mu * .7, o.mu], o.n]); // cupola alta, foto 73
  chioma(M, lod, r, mucchi, R2.pinoF, o.carta, centro, o.tronco + 3, { k1: 4, ingr: 1.75, verso: 1.8, ombra: .34, frangia: .16 });
}
function leccio(M, lod, seme, o) {
  const r = caso(seme), n = lod ? 3 : 6, cima = [tra(r, -.08, .08), o.tronco, tra(r, -.08, .08)];
  M.tubo(ramo([0, -.05, 0], cima, n, r, .025, 0), assottiglia(n, o.r * 1.25, o.r * .85), lod ? 6 : 10, 2, { costole: .06, seme });
  const centro = [0, o.centro, 0], mucchi = [[centro, [o.rx * .72, o.ry * .72, o.rx * .72], o.n * 3]];
  for (let i = 0; i < 12; i++) {
    const y = 1 - 2 * (i + .5) / 12 * .82, a = i * 2.4 + r(), q = Math.sqrt(1 - y * y), f = [Math.cos(a) * q * o.rx * .72, o.centro + y * o.ry * .72, Math.sin(a) * q * o.rx * .72], k = lod ? 2 : 5;
    if (i % 2 === 0 || !lod) M.tubo(ramo(add(cima, [0, -.1 * (i % 3), 0]), f, k, r, .1, .08), assottiglia(k, o.r * (i % 2 ? .28 : .48), .015), lod ? 4 : 5, 2, { vento: [0, .35], seme: seme + i, ao: [.9, .6] });
    mucchi.push([f, [o.rx * .4, o.ry * .36, o.rx * .4], o.n]);
  }
  chioma(M, lod, r, mucchi, R.leccio, o.carta, centro, o.centro + o.ry, { k1: 5, ingr: 1.9, ombra: .4 });
}
function cipresso(M, lod, seme) {
  const r = caso(seme), H = 9, RR = .85;
  M.tubo([[0, -.05, 0], [0, H * .45, 0], [0, H * .85, 0]], [.19, .11, .03], lod ? 5 : 8, 2);
  const N = lod ? 90 : 640, centro = y => [0, y, 0];
  for (let i = 0; i < N; i++) {
    const t = Math.pow((i + r()) / N, .95), y = .35 + t * (H - .7), rg = RR * Math.min(1, .55 + t * 2.2) * Math.pow(1 - Math.pow(Math.max(0, t - .35) / .65, 1.7), .75) + .06, a = i * 2.39996 + tra(r, -.2, .2), q = tra(r, .55, 1.0);
    const fuori = [Math.cos(a), 0, Math.sin(a)], p = [fuori[0] * rg * q, y, fuori[2] * rg * q], s = (lod ? 2.3 : 1) * tra(r, .24, .36) * Math.min(1, .45 + (1 - t) * 1.6);
    const su = nor(add(UP, mul(fuori, tra(r, .05, .3)))), fn = nor(add(fuori, mul(dirCaso(r), .35))), dx = nor(cr(su, fn));
    M.carta(p, mul(dx, s * .8), mul(su, s * 1.35), R.cipresso, v => nor(add([v[0], 0, v[2]], [0, rg * .45, 0])), .25 + t * .6, () => .45 + .55 * q * q, fn);
  }
  if (!lod) M.carta([0, H - .25, 0], [.2, 0, 0], [0, .45, 0], R.cipresso, () => nor([0, .5, 1]), 1, () => 1);
}
function palma(M, lod, seme) {
  const r = caso(seme), H = 5.6, n = lod ? 5 : 22, pts = [], rr = [];
  for (let k = 0; k <= n; k++) { const t = k / n; pts.push([Math.sin(t * 2) * .22, -.05 + H * t, 0]); rr.push((.3 - .07 * t + .08 * Math.pow(1 - t, 4)) * (lod ? 1 : (k % 2 ? 1.09 : .95))); }
  M.tubo(pts, rr, lod ? 7 : 11, 3, { costole: .03, tile: .8 });
  const c = [pts.at(-1)[0], H + .2, 0];
  M.tubo([add(c, [0, -.75, 0]), add(c, [0, -.3, 0]), add(c, [0, .15, 0])], [.25, .46, .22], lod ? 7 : 11, 3, { costole: .1, tile: .5, ao: [.6, .9] });
  const N = lod ? 18 : 34;
  for (let i = 0; i < N; i++) {
    const a = i * 2.39996, liv = i / N, el = 1.3 - liv * 1.75 + tra(r, -.1, .1), L = tra(r, 2.7, 3.4) * (liv > .85 ? .8 : 1), seg = lod ? 4 : 9, f = [Math.cos(a), 0, Math.sin(a)], p = [add(c, mul(f, .15))]; let e = el;
    for (let k = 1; k <= seg; k++) { e -= (1.1 + liv * .5) / seg * (k / seg) * 1.7; p.push(add(p.at(-1), mul(add(mul(f, Math.cos(e)), [0, Math.sin(e), 0]), L / seg))); }
    M.striscia(p, [-f[2], 0, f[0]], p.map((_, k) => .5 * (k === seg ? .35 : Math.min(1, .55 + k / seg * 2))), R.palma, { piega: lod ? 0 : .45, vento: [.2, 1], ao: [.45, 1] });
  }
  if (!lod) for (let g = 0; g < 4; g++) { const a = g * 1.6 + .4, q = add(c, [Math.cos(a) * .55, -.55, Math.sin(a) * .55]); for (let i = 0; i < 16; i++) M.pallina(add(q, [tra(r, -.14, .14), tra(r, -.3, .2), tra(r, -.14, .14)]), .055, R.giallo, .4, .85); }
}
function oleandro(M, lod, seme) {
  const r = caso(seme), mucchi = [];
  for (let i = 0; i < 11; i++) { const a = i * 2.4, d = tra(r, .15, .85), f = [Math.cos(a) * d, tra(r, 1.0, 2.0) - d * .35, Math.sin(a) * d], n = lod ? 2 : 4;
    if (!lod || i % 2 === 0) M.tubo(ramo([Math.cos(a) * .12, -.05, Math.sin(a) * .12], f, n, r, .08, .12), assottiglia(n, .035, .01), lod ? 3 : 5, 2, { vento: [0, .5] });
    mucchi.push([f, [.42, .4, .42], 24]); }
  mucchi.push([[0, .65, 0], [.75, .55, .75], 60]);
  chioma(M, lod, r, mucchi, R.oleandro, .52, [0, .9, 0], 2.3, { k1: 6, ingr: 2.1, ombra: .48 });
}
function agrume(M, lod, seme) {
  const r = caso(seme);
  M.tubo(ramo([0, -.05, 0], [.04, .95, 0], 4, r, .04, 0), assottiglia(4, .13, .09), lod ? 5 : 8, 2);
  const c = [0, 1.95, 0], mucchi = [[c, [1.05, .95, 1.05], 150]];
  for (let i = 0; i < 9; i++) { const d = dirCaso(r), f = add(c, [d[0] * .95, d[1] * .75, d[2] * .95]); if (!lod) M.tubo(ramo([.03, .9, 0], f, 4, r, .09), assottiglia(4, .05, .008), 4, 2, { vento: [0, .3] }); mucchi.push([f, [.55, .48, .55], 34]); }
  const F = chioma(M, lod, r, mucchi, R.agrume, .5, c, 3.1, { k1: 6, ingr: 2.1, ombra: .42 }).filter(f => f.q > .8 && len(sub(f.p, c)) > 1.05);
  for (let i = 0; i < (lod ? 18 : 60); i++) { const f = F[Math.floor(r() * F.length)]; M.pallina(add(f.p, add(mul(nor(sub(f.p, c)), .07), [0, -.04, 0])), lod ? .072 : .056, R.arancio, .5, .95, 1, !lod); }
}
function fico(M, lod, seme) {
  const r = caso(seme), giri = lod ? 2 : 3, lati = lod ? 6 : 9; let conta = 0;
  const pad = (base, su, faccia, h, liv) => {
    if (conta >= (lod ? 9 : 21)) return; conta++;
    M.pala(base, su, faccia, h, h * tra(r, .68, .8), h * .15, giri, lati, .1 + liv * .1);
    const x = nor(cr(su, faccia)), cima = add(base, mul(su, h * .9));
    if (liv < 3) for (const s of r() < .8 ? [-1, 1] : [r() < .5 ? -1 : 1]) { const su2 = nor(add(add(mul(su, .8), mul(x, s * tra(r, .35, .8))), mul(faccia, tra(r, -.35, .35)))); coda.push([add(base, add(mul(su, h * .83), mul(x, s * h * .2))), su2, nor(add(faccia, mul(x, tra(r, -.9, .9)))), h * tra(r, .78, .95), liv + 1]); }
    if (liv >= 2 && r() < .75 && !lod) for (let k = 0; k < 4; k++) M.pallina(add(cima, add(mul(x, (k - 1.5) * h * .14), mul(su, h * (.14 - Math.abs(k - 1.5) * .035)))), h * .07, k % 3 ? R.viola : R.arancio, .2, 1, 1.4);
  };
  const coda = [];
  for (let i = 0; i < 4; i++) { const a = i * 1.7 + r(); coda.push([[Math.cos(a) * .3, -.08, Math.sin(a) * .3], nor([Math.cos(a) * .25, 1, Math.sin(a) * .25]), [Math.cos(a + tra(r, .6, 2)), 0, Math.sin(a + tra(r, .6, 2))], tra(r, .55, .66), 0]); }
  while (coda.length) pad(...coda.shift());
}
function siepe(M, lod, seme) {
  const r = caso(seme), N = lod ? 75 : 620, c = [0, .55, 0], tond = v => Math.sign(v) * Math.pow(Math.abs(v), .45);
  for (let i = 0; i < N; i++) {
    const d = dirCaso(r), q = i < N * .18 ? tra(r, .2, .75) : tra(r, .84, 1.0), p = [tond(d[0]) * .9 * (i % 3 ? 1 : q) + (i % 3 ? 0 : 0), c[1] + tond(d[1]) * .45 * q, tond(d[2]) * .24 * q];
    p[0] = tra(r, -.93, .93); const fuori = nor([0, tond(d[1]) / .45, tond(d[2]) / .24]);
    const fn = nor(add(fuori, mul(dirCaso(r), .6))); let su = nor(cr(fn, dirCaso(r))); const dx = cr(su, fn), s = (lod ? .28 : .13) * tra(r, .8, 1.2);
    M.carta(p, mul(dx, s), mul(su, s), R.siepe, v => nor(add([0, (v[1] - c[1]) / .45, v[2] / .3], [Math.abs(v[0]) > .85 ? Math.sign(v[0]) : 0, .35, 0])), .15 + r() * .25, v => Math.min(1, .38 + .42 * q * q * q + .3 * v[1]), fn);
  }
  for (let i = -1; i <= 1; i++) M.tubo([[i * .6, -.03, 0], [i * .6 + .05, .55, 0]], [.035, .015], 4, 2);
}
function bouganville(M, lod, seme) {
  const r = caso(seme), mucchi = [];
  for (let i = 0; i < 3; i++) M.tubo(ramo([(i - 1) * .12, -.05, -.18], [(i - 1) * .75 + tra(r, -.2, .2), tra(r, 2.3, 3.0), -.15], lod ? 4 : 9, r, .09, 0), assottiglia(lod ? 4 : 9, .06, .012), lod ? 4 : 6, 2, { costole: .15, vento: [0, .5], seme: seme + i });
  for (const [x, y, s, n] of [[-.95, 2.75, .55, 42], [-.3, 3.0, .6, 48], [.4, 3.02, .6, 48], [1.05, 2.72, .5, 36], [-.7, 2.35, .52, 36], [.05, 2.5, .6, 40], [.78, 2.25, .52, 34], [-1.1, 1.95, .38, 22], [-.55, 1.8, .42, 24], [.45, 1.75, .42, 24], [1.15, 1.65, .36, 18], [-1.05, 1.3, .3, 14], [.95, 1.1, .3, 14], [-.6, .9, .26, 10], [.1, 2.0, .4, 22], [-.55, .42, .38, 26], [.5, .5, .4, 28], [0, 1.05, .42, 28], [-1.0, .7, .3, 14], [.95, .55, .32, 14], [.55, 1.35, .34, 18], [-.4, 1.45, .36, 18]]) mucchi.push([[x, y, tra(r, -.08, .1)], [s, s * .7, s * .42], n]);
  chioma(M, lod, r, mucchi, R.bouga, .46, [0, 2.2, -.9], 3.6, { k1: 6, ingr: 2.1, ombra: .55, appesi: .3 });
}
function vite(M, lod, seme) {
  const r = caso(seme), lati = lod ? 4 : 6;
  for (const x of [-1, 1]) M.tubo([[x * .98, -.1, 0], [x * .98, 1.75, 0]], [.045, .04], lati, 2, { tile: .4 });
  if (!lod) for (const y of [.95, 1.4]) M.tubo([[-.98, y, 0], [.98, y, 0]], [.005, .005], 3, 1, { punta: false });
  for (const x of [-.5, .5]) M.tubo(ramo([x, -.05, 0], [x + tra(r, -.08, .08), .92, 0], lod ? 3 : 7, r, .09, 0), assottiglia(lod ? 3 : 7, .05, .03), lati, 0, { costole: .2, giro: 3, vento: [0, .15], tile: .5 });
  M.tubo(ramo([-.95, .95, 0], [.95, .95, 0], lod ? 3 : 8, r, .025, 0), assottiglia(lod ? 3 : 8, .025, .022), lati, 0, { costole: .15, vento: [.1, .1] });
  const mucchi = []; for (let i = 0; i < 6; i++) mucchi.push([[-.82 + i * .33, tra(r, 1.22, 1.5), tra(r, -.06, .06)], [.27, .4, .24], 34]);
  chioma(M, lod, r, mucchi, R.vite, .34, [0, 1.3, 0], 1.9, { k1: 5, ingr: 1.9, ombra: .55, appesi: .25 });
  for (let g = 0; g < 7; g++) { const p = [-.8 + g * .26 + tra(r, -.06, .06), tra(r, .82, .92), tra(r, -.13, .13)]; if (lod) M.pallina(p, .06, R.viola, .3, .9, 1.6); else for (let i = 0; i < 12; i++) { const t = i / 12; M.pallina(add(p, [Math.cos(i * 2.4) * .045 * (1 - t), .07 - t * .17, Math.sin(i * 2.4) * .045 * (1 - t)]), .026, R.viola, .3, .9); } }
}
function cespuglio(M, lod, seme, basso) {
  const r = caso(seme), mucchi = basso ? [[[0, .34, 0], [.75, .36, .65], 90], [[-.55, .28, .2], [.42, .3, .4], 45], [[.55, .3, -.15], [.45, .34, .42], 55], [[.1, .55, .05], [.4, .3, .4], 40]] : [[[0, .62, 0], [.55, .6, .55], 110], [[.35, .45, .2], [.4, .42, .4], 50], [[-.35, .5, -.15], [.42, .45, .42], 55], [[0, 1.0, 0], [.35, .35, .35], 40]];
  for (let i = 0; i < (lod ? 3 : 7); i++) { const a = i * 2.4; M.tubo(ramo([0, -.04, 0], [Math.cos(a) * .35, basso ? .4 : .75, Math.sin(a) * .35], lod ? 2 : 3, r, .1), assottiglia(lod ? 2 : 3, .025, .006), 4, 2, { vento: [0, .4] }); }
  chioma(M, lod, r, mucchi, basso ? R.siepe : R.cespuglio, basso ? .3 : .38, [0, basso ? .1 : .4, 0], 1.3, { k1: 5, ingr: 2.0, ombra: .45 });
}
function ciuffi(M, lod, seme, riq, n, alto, largo, raggio, apri, seg) {
  const r = caso(seme);
  for (let i = 0; i < (lod ? Math.ceil(n * .4) : n); i++) {
    const a = i * 2.39996, d = raggio * Math.sqrt((i + .3) / n), o = [Math.cos(a) * d, -.03, Math.sin(a) * d], f = nor([Math.cos(a) + tra(r, -.4, .4), 0, Math.sin(a) + tra(r, -.4, .4)]), h = alto * tra(r, .58, 1), k = lod ? 2 : seg;
    const p = []; for (let j = 0; j <= k; j++) { const t = j / k; p.push(add(o, add(mul(f, apri * h * t * t), [0, h * (t - apri * .25 * t * t), 0]))); }
    M.striscia(p, [-f[2], 0, f[0]], p.map(() => largo / 2 * (lod ? 1.5 : 1)), riq, { lungo: 'v', su: f, piatte: true, vento: [0, 1], ao: [.55, 1] });
  }
}
/* ---------- piante delle foto del paese ---------- */
/** chioma potata: bozzi attorno a un ovale (non una palla liscia), guscio di foglie fitto e qualcuna dentro. o: {c, r:[x,y,z], N, lato, bozzi, forza, piatto, esce} */
function potata(M, lod, r, riq, o) {
  const B = Array.from({ length: o.bozzi }, (_, i) => { const y = 1 - 2 * (i + .5) / o.bozzi, a = i * 2.39996 + r() * .6, q = Math.sqrt(1 - y * y); return { d: [Math.cos(a) * q, y, Math.sin(a) * q], k: tra(r, 1 - o.forza * .5, 1 + o.forza * .5) }; });
  const N = lod ? Math.round(o.N / 6) : o.N, F = [];
  for (let i = 0; i < N; i++) {
    const d = dirCaso(r); let m = -1, b = null; for (const q of B) { const k = dot(d, q.d); if (k > m) { m = k; b = q; } }
    const orlo = Math.max(0, 1 - (1 - m) * 3.2), raggio = b.k * (1 - o.forza * (1 - orlo)), esce = r() < .06 ? tra(r, 1.02, 1 + (o.esce ?? .12)) : 0, q = i < N * .2 ? tra(r, .35, .75) : esce || tra(r, .8, 1);
    const p = add(o.c, [d[0] * o.r[0] * raggio * q, d[1] * o.r[1] * raggio * q * (d[1] < 0 ? o.piatto : 1), d[2] * o.r[2] * raggio * q]);
    const no = nor(add(add(d, mul(b.d, .7)), [0, .3, 0])), fn = nor(add(no, mul(dirCaso(r), .95))); let su = nor(sub(dirCaso(r), [0, -.35, 0])); su = nor(sub(su, mul(fn, dot(su, fn)))); const dx = cr(su, fn), s = o.lato * tra(r, .8, 1.2) / 2 * (lod ? 2.1 : 1) * (esce ? .8 : 1);
    const ao = (o.ombra ?? .36) + (1 - (o.ombra ?? .36)) * Math.min(1, q * q * (.45 + .55 * orlo)) * (.62 + .38 * Math.min(1, d[1] + .75));
    M.carta(p, mul(dx, s), mul(su, s), Array.isArray(riq[0]) ? riq[r() < .42 ? 1 : 0] : riq, v => nor(add(no, mul(sub(v, p), .8 / o.r[0]))), .3 + .4 * r(), () => ao, fn); F.push({ p, q, d, no });
  }
  return F;
}
/** arancio di strada come nelle foto 64 e 65: tronco scuro e storto, forca bassa, rami che finiscono ognuno col suo ciuffo; fra un ciuffo e l'altro si vede il cielo. o.ciuffi: [x, y, z, raggio] */
function arancio(M, lod, seme, o) {
  const r = caso(seme), n = lod ? 3 : 7, cima = [o.piega, o.tronco, tra(r, -.06, .06)], C = o.ciuffi, cm = mul(C.reduce((a, c) => add(a, c), [0, 0, 0]), 1 / C.length);
  M.tubo(ramo([0, -.08, 0], cima, n, r, .075, 0), Array.from({ length: n + 1 }, (_, k) => .07 + .035 * Math.pow(1 - k / n, 3) + .022 * Math.pow(k / n, 4)), lod ? 5 : 8, 2, { costole: .16, giro: 1.2, seme, tile: .6, ao: [.6, .45] });
  const FR = []; C.forEach(([x, y, z, R], i) => { const c = [x, y, z], b = ramo(add(cima, [0, -.07, 0]), c, lod ? 2 : 5, r, .12, .16); M.tubo(b, assottiglia(lod ? 2 : 5, .046, .012), lod ? 3 : 5, 2, { vento: [0, .3], seme: seme + i, ao: [.42, .3], punta: false });
    const mucchi = [[c, [R, R * .82, R], Math.round(o.N * R)]]; /* un ciuffo piu' piccolo che scappa fuori: rompe il contorno */ const a = Math.atan2(z - cm[2], x - cm[0]) + tra(r, -.7, .7), e = add(c, [Math.cos(a) * R * .95, tra(r, -.35, .6) * R, Math.sin(a) * R * .95]); mucchi.push([e, [R * .5, R * .42, R * .5], Math.round(o.N * R * .3)]);
    chioma(M, lod, r, mucchi, R2.arancio, .33, cm, y + R, { k1: 5, ingr: 1.9, verso: .25, ombra: .3, frangia: .22 }); if (i % 3 === 0) for (let k = 0; k < (lod ? 1 : 2); k++) { const d = nor([Math.cos(a + k), tra(r, -.8, .1), Math.sin(a + k)]); FR.push(add(c, mul(d, R * .92))); } });
  for (const f of FR) M.pallina(f, lod ? .055 : .042, R2.arancia, .4, .9, 1, !lod);
}
/** albero tondo di piazza (foto 8, 63): una chioma sola ma a gobbe, con rametti che scappano e sotto si vedono i rami */
function palla(M, lod, seme, o) {
  const r = caso(seme), n = lod ? 3 : 6, cima = [tra(r, -.1, .1), o.tronco, tra(r, -.1, .1)], c = [0, o.centro, 0];
  M.tubo(ramo([0, -.08, 0], cima, n, r, .04, 0), assottiglia(n, .13, .085), lod ? 5 : 9, 2, { costole: .08, seme, ao: [.75, .5] });
  const gobbe = []; for (let i = 0; i < o.gobbe; i++) { const y = tra(r, -.42, .8), a = i * 2.39996 + r() * .7, q = Math.sqrt(Math.max(0, 1 - y * y * .8)) * tra(r, .5, .78), R = tra(r, .34, .52); gobbe.push([add(c, [Math.cos(a) * q * o.r[0], y * o.r[1] * .72, Math.sin(a) * q * o.r[2]]), [R * o.r[0], R * o.r[1], R * o.r[2]], Math.round(o.N * R * R)]); }
  gobbe.forEach(([g], i) => { if (i % (lod ? 3 : 1) || i > 8) return; M.tubo(ramo(add(cima, [0, -.08, 0]), g, lod ? 2 : 4, r, .09, .12), assottiglia(lod ? 2 : 4, .055, .014), lod ? 3 : 5, 2, { vento: [0, .25], seme: seme + i, ao: [.45, .3], punta: false }); });
  const k = Math.round(gobbe.length * .24); chioma(M, lod, r, gobbe.slice(k), R.leccio, .5, c, o.centro + o.r[1], { k1: 5, ingr: 1.9, ombra: .3, frangia: .26 }); chioma(M, lod, r, gobbe.slice(0, k), R.cespuglio, .46, c, o.centro + o.r[1], { k1: 5, ingr: 1.9, ombra: .3, frangia: .2 });
}
/** pino d'Aleppo: fusto scuro e storto, branche a varie altezze, ognuna con la sua nuvola di aghi chiari */
function aleppo(M, lod, seme, o) {
  const r = caso(seme), n = lod ? 5 : 12, fusto = []; for (let k = 0; k <= n; k++) { const t = k / n; fusto.push([o.piega * t + Math.sin(t * 5 + seme) * .22 * Math.min(1, t * 3), -.12 + o.alto * .9 * t, Math.sin(t * 3.7 + seme * 2) * .24 * Math.min(1, t * 3)]); }
  M.tubo(fusto, assottiglia(n, o.r * 1.25, .05), lod ? 6 : 9, 2, { costole: .1, seme, tile: 1.5, ao: [.62, .35], vento: [0, .25] });
  const asse = [o.piega * .6, o.alto * .55, 0], P = t => { const x = t * n, i = Math.min(n - 1, Math.floor(x)); return lerp(fusto[i], fusto[i + 1], x - i); }, mucchi = [];
  o.nuvole.forEach(([t, ang, d, su, mu], i) => { d *= 1.36; su *= .8; mu *= 1.08; // chioma larga a ombrello, come i pini delle foto
    const b = P(t), a = ang * TAU, f = [b[0] + Math.cos(a) * d, b[1] + su, b[2] + Math.sin(a) * d];
    if (d > .3) M.tubo(ramo(b, f, lod ? 2 : 5, r, .09, -.1), assottiglia(lod ? 2 : 5, o.r * (.62 - .4 * t), .03), lod ? 3 : 6, 2, { vento: [0, .3], seme: seme + i, tile: 1.3, ao: [.5, .35], punta: false });
    const q = Math.round(mu * mu * o.n); mucchi.push([add(f, [0, mu * .2, 0]), [mu * 1.08, mu * .6, mu * 1.08], q]);
    mucchi.push([add(f, [Math.cos(a) * mu * .7, -.1 + mu * .1, Math.sin(a) * mu * .7]), [mu * .62, mu * .48, mu * .62], Math.round(q * .4)], [add(f, [Math.cos(a + 1.9) * mu * .6, mu * .55, Math.sin(a + 1.9) * mu * .6]), [mu * .6, mu * .5, mu * .6], Math.round(q * .4)]);
  });
  chioma(M, lod, r, mucchi, R2.aleppo, o.carta, asse, o.alto, { k1: 4, ingr: 1.75, verso: 1.7, ombra: .38, frangia: .4 });
}
/** ramo di conifera: due strisce incrociate (una a tetto, una di taglio) cosi' si vede da ogni lato */
function frasca(M, base, a, L, el0, el1, larg, riq, seg, r, ao, taglio, piega = .4) {
  const f = [Math.cos(a), 0, Math.sin(a)], lato = [-f[2], 0, f[0]], p = [base]; for (let k = 1; k <= seg; k++) { const e = el0 + (el1 - el0) * (k - .5) / seg; p.push(add(p.at(-1), mul(add(mul(f, Math.cos(e)), [0, Math.sin(e), 0]), L / seg))); }
  const w = p.map((_, k) => larg / 2 * (1 - .25 * k / seg)), su = nor(add(UP, mul(f, .9)));
  M.striscia(p, lato, w, riq, { piega: -piega, vento: [.02, .35], ao, su });
  if (taglio) M.striscia(p, nor(add(mul(UP, 1), mul(lato, tra(r, -.6, .6)))), w.map(q => q * taglio), riq, { vento: [.02, .35], ao: [ao[0] * .85, ao[1] * .9], su });
}
function abete(M, lod, seme) {   // cono folto verde scuro con i rami che scendono (F_024 a sinistra)
  const r = caso(seme), H = 7.6, N = lod ? 80 : 178; M.tubo([[0, -.05, 0], [.03, H * .5, 0], [0, H * .97, 0]], [.15, .07, .012], lod ? 4 : 7, 2, { ao: [.4, .0] });
  for (let i = 0; i < N; i++) { const t = Math.pow((i + .5) / N, .82), y = .45 + (H - .75) * t, L = (1.95 * Math.pow(1 - t, .85) + .22) * tra(r, .82, 1.12), e = .12 - .62 * (1 - t); frasca(M, [0, y, 0], i * 2.39996 + tra(r, -.25, .25), L, e, e + .5, Math.min(.95, L * .5 + .12) * (lod ? 1.6 : 1), R2.abete, lod ? 1 : 2, r, [.3, .8 + .2 * t], lod ? .9 : .8, lod ? 0 : .42); }
  frasca(M, [0, H - .55, 0], 0, .75, 1.5, 1.57, .3, R2.abete, 1, r, [.8, 1], 1, 0);
}
function araucaria(M, lod, seme) {   // piani larghi e distanti, punte all'insu' (F_025, F_102)
  const r = caso(seme), H = 8.8, piani = lod ? 14 : 18; M.tubo([[0, -.05, 0], [.04, H * .5, .02], [0, H * .985, 0]], [.17, .1, .012], lod ? 4 : 8, 2, { ao: [.8, .3] });
  for (let k = 0; k < piani; k++) { const t = k / (piani - 1), y = 1.15 + (H - 1.75) * Math.pow(t, .92), n = lod ? 5 : k > 13 ? 5 : 7, a0 = k * .55 + r(), L0 = 2.45 * Math.pow(1 - t, .9) + .28;
    for (let i = 0; i < n; i++) { const L = L0 * tra(r, .9, 1.08); frasca(M, [0, y + tra(r, -.05, .05), 0], a0 + i / n * TAU + tra(r, -.12, .12), L, -.1 + .25 * t, .38 + .35 * t, Math.min(1.05, L * .5 + .12) * (lod ? 1.3 : 1), R2.araucaria, lod ? 1 : 3, r, [.35, 1], lod && i % 2 ? 0 : .42, lod ? 0 : .3); } }
  frasca(M, [0, H - .5, 0], 0, .6, 1.5, 1.57, .22, R2.araucaria, 1, r, [.8, 1], 1, 0);
}
function palmaBassa(M, lod, seme) {
  const r = caso(seme), H = 2.1, n = lod ? 4 : 15, pts = [], rr = []; for (let k = 0; k <= n; k++) { const t = k / n; pts.push([Math.sin(t * 2) * .05, -.05 + H * t, 0]); rr.push((.36 - .05 * t + .08 * Math.pow(1 - t, 4) + .1 * Math.max(0, t - .7) / .3) * (lod ? 1 : k % 2 ? 1.035 : .98)); }
  M.tubo(pts, rr, lod ? 7 : 12, 3, { costole: .04, tile: .7, ao: [.85, .55] });
  const c = [pts.at(-1)[0], H + .1, 0], N = lod ? 30 : 46;
  if (!lod) for (let i = 0; i < 26; i++) { const a = i * 2.4, f = [Math.cos(a), 0, Math.sin(a)], b = add(c, [f[0] * .38, -.45 + tra(r, -.3, .22), f[2] * .38]); M.tubo([b, add(b, add(mul(f, .22), [0, .24, 0]))], [.055, .03], 3, 3, { ao: [.45, .8] }); }
  for (let i = 0; i < N; i++) {
    const a = i * 2.39996 + tra(r, -.12, .12), liv = i / N, el = 1.38 - liv * 1.5 + tra(r, -.09, .09), L = tra(r, 2.35, 2.95) * (liv > .85 ? .8 : 1), seg = lod ? 3 : 6, f = [Math.cos(a), 0, Math.sin(a)], p = [add(c, mul(f, .18))]; let e = el;
    for (let k = 1; k <= seg; k++) { e -= (.95 + liv * .45) / seg * (k / seg) * 1.7; p.push(add(p.at(-1), mul(add(mul(f, Math.cos(e)), [0, Math.sin(e), 0]), L / seg))); }
    M.striscia(p, [-f[2], 0, f[0]], p.map((_, k) => .44 * (lod ? 1.2 : 1) * (k === seg ? .35 : Math.min(1, .55 + k / seg * 2))), R.palma, { piega: .5, vento: [.1, .9], ao: [.4, 1 - .25 * liv] });
  }
}
function banano(M, lod, seme) {
  const r = caso(seme), N = lod ? 6 : 9;
  for (let i = 0; i < N; i++) {
    const a = i * 2.39996 + tra(r, -.3, .3), k0 = i / (N - 1), f = [Math.cos(a), 0, Math.sin(a)], lato0 = [-f[2], 0, f[0]], hs = 1.35 - .75 * k0 + tra(r, -.08, .08), ap = .1 + .34 * k0, L = 1.2 - .32 * k0, seg = lod ? 3 : 8;
    const b = [f[0] * .07, -.05, f[2] * .07], m = add(b, [f[0] * ap * .35, hs * .55, f[2] * ap * .35]), c = add(b, [f[0] * ap, hs, f[2] * ap]);
    M.striscia([b, m, c], lato0, [.055, .035, .018], R2.yucca, { piega: .8, vento: [0, .25], ao: [.45, .9], su: f }); M.striscia([b, m, c], f, [.045, .03, .015], R2.yucca, { vento: [0, .25], ao: [.45, .85], su: lato0 });
    let e = 1.42 - .5 * k0; const p = [c]; for (let k = 1; k <= seg; k++) { e -= (.75 + .75 * k0 + (i % 3 === 1 ? .7 : 0)) / seg * (.3 + 1.4 * k / seg); p.push(add(p.at(-1), mul(add(mul(f, Math.cos(e)), [0, Math.sin(e), 0]), L / seg))); }
    const torce = tra(r, -.5, .5); M.striscia(p, k => nor(add(mul(lato0, Math.cos(torce)), mul(UP, Math.sin(torce) * (.4 + .6 * k / seg)))), p.map(() => .21 * (1 - .2 * k0)), R2.banano, { piega: .42, vento: [.25, 1], ao: [.75, 1], su: nor(add(UP, mul(f, -.4))) });
  }
  const m = [[[0, .13, 0], [.3, .16, .3], lod ? 60 : 46]]; chioma(M, lod, r, m, R.cespuglio, .26, [0, 0, 0], .5, { k1: 5, ingr: 1.9, ombra: .4 });
}
const SALICE_GIU = due([512, 509, 256, -250]);   // capovolto: i fili pendono
function salice(M, lod, seme) {
  const r = caso(seme), cima = [.12, 2.0, -.05], n = lod ? 3 : 6, mucchi = []; M.tubo(ramo([0, -.1, 0], cima, n, r, .05, 0), assottiglia(n, .27, .19), lod ? 6 : 9, 0, { costole: .14, giro: 1, seme, ao: [.75, .5] });
  const tende = (c, L, i) => { c[1] -= .15 * (c[0] * c[0] + c[2] * c[2]) - .12; const a = Math.atan2(c[2], c[0]) + tra(r, -1.1, 1.1), f = [Math.cos(a), 0, Math.sin(a)], lato = [-f[2], 0, f[0]], w = tra(r, .25, .38) * (lod ? 1.9 : 1), g = f, basso = Math.max(.75 + r() * .8, c[1] - L), h = c[1] - basso, d = Math.hypot(c[0], c[2]), no = nor([c[0], 1.2, c[2]]);
    const q = [add(c, [g[0] * -.32, .1, g[2] * -.32]), add(c, [g[0] * .1, -.12, g[2] * .1]), add(c, [g[0] * .2, -h * .5, g[2] * .2]), add(c, [g[0] * .14, -h, g[2] * .14])]; q.splice(2, 1); M.striscia(q, lato, [w * .6, w, w * .9], SALICE_GIU, { lungo: 'v', vento: [.15, .95], ao: [.95, .5 + .3 * Math.min(1, d / 2.4)], su: no });
    if (!lod || i % 2) { const s = w * tra(r, .95, 1.25) * (lod ? 1.1 : 1), fn = nor(add(no, mul(dirCaso(r), .7))); let su = nor([-f[0] * .5, 1, -f[2] * .5]); su = nor(sub(su, mul(fn, dot(su, fn)))); M.carta(add(q[0], [f[0] * .2, -.08, f[2] * .2]), mul(cr(su, fn), s), mul(su, s), R2.oleandro, () => no, .25, () => .8, fn); } };
  const T = [], nl = 7; for (let i = 0; i < nl; i++) { const a = i / nl * TAU + tra(r, -.25, .25), d = tra(r, 1.2, 1.9), f = [cima[0] + Math.cos(a) * d, 5.75 - (d - 1.2) * 1.1 + tra(r, -.25, .25), cima[2] + Math.sin(a) * d], pts = ramo(cima, f, lod ? 3 : 6, r, .1, .16);
    M.tubo(pts, assottiglia(pts.length - 1, .11, .02), lod ? 4 : 6, 0, { costole: .08, vento: [0, .35], seme: seme + i, ao: [.5, .4], punta: false });
    for (let k = 0; k < 3; k++) { const g = add(f, [Math.cos(a + (k - 1) * .8) * tra(r, .35, .95), tra(r, -.45, .45), Math.sin(a + (k - 1) * .8) * tra(r, .35, .95)]); if (!lod && k !== 1) M.tubo(ramo(pts.at(-3), g, 2, r, .1, .2), assottiglia(2, .035, .01), 3, 0, { vento: [.2, .45], ao: [.45, .5], punta: false }); T.push(g); } T.push(f, pts.at(-2)); }
  T.push([.1, 6.15, 0], [-.5, 6.0, .4], [.6, 5.95, -.5]);
  const N = lod ? 54 : 212;
  for (let i = 0; i < N; i++) { const c = add(T[i % T.length], [tra(r, -.62, .62), tra(r, -.3, .28), tra(r, -.62, .62)]); tende(c, tra(r, 1.1, 3.4), i); }
  chioma(M, lod, r, [...T.map(t => [add(t, [0, .1 - .13 * (t[0] * t[0] + t[2] * t[2]), 0]), [.45, .28, .45], 2]), [[.1, 5.5, 0], [1.4, .6, 1.4], 30]], R2.oleandro, .62, [0, 3.6, 0], 6.4, { k1: 6, ingr: 1.9, appesi: .9, ombra: .78, frangia: .3 });
}
/** ulivo monumentale: un tronco solo, scavato a costoloni che si avvitano, con piede largo e nodi; chioma piccola e folta */
function ulivoAntico(M, lod, seme) {
  const r = caso(seme), H = 1.95, giri = lod ? 6 : 16, lati = lod ? 9 : 24, nodi_ = Array.from({ length: 9 }, () => [r() * TAU, tra(r, .1, 1), tra(r, .09, .2), tra(r, .25, .5)]), righe = [];
  const raggio = (a, t) => { const tw = a + t * 1.5, piede = Math.pow(1 - t, 3.2); let q = .5 + .33 * piede; q *= 1 + (.13 + .12 * piede) * Math.sin(5 * tw + 1) + .1 * Math.sin(3 * tw + 2 * t + 2) + .055 * Math.sin(9 * tw - t * 4) + .035 * Math.sin(14 * tw + t * 9); for (const [na, nt, nf, nl] of nodi_) { const da = Math.atan2(Math.sin(a - na), Math.cos(a - na)); q += nf * Math.exp(-(da * da + ((t - nt) * 1.9) ** 2) / (nl * nl)); } return q * (t > .78 ? Math.sqrt(Math.max(.12, 1 - Math.pow((t - .78) / .24, 2) * .85)) : 1); };
  const pos = (a, t) => { const q = raggio(a, t); return [Math.cos(a) * q * 1.12 + .18 * t * t, -.12 + (H + .12) * t, Math.sin(a) * q * .92 - .1 * t]; };
  for (let k = 0; k <= giri; k++) { const t = k / giri, riga = []; for (let j = 0; j <= lati; j++) { const a = j / lati * TAU, e = .05, p = pos(a, t), n = nor(cr(sub(pos(a, Math.min(1.02, t + e)), pos(a, Math.max(-.02, t - e))), sub(pos(a + e, t), pos(a - e, t)))), media = (raggio(a - .22, t) + raggio(a + .22, t)) / 2, ao = Math.max(.42, Math.min(1, .94 + (raggio(a, t) - media) * 4.5)); const u = j / lati * 3 % 2, uu = u > 1 ? 2 - u : u; riga.push(M.v('tronco', p, n, [(.02 + uu * .96) * .25, t * H * .3], 0, ao * (.75 + .25 * Math.min(1, t * 4)))); } righe.push(riga); }
  for (let k = 0; k < giri; k++) for (let j = 0; j < lati; j++) M.quad('tronco', righe[k][j], righe[k][j + 1], righe[k + 1][j + 1], righe[k + 1][j]);
  const cima = [.18, H - .05, -.1], mucchi = [], centro = [.1, 3.0, 0], rami = 6, c0 = M.v('tronco', add(cima, [0, .04, 0]), UP, [.12, .5], 0, .5); for (let j = 0; j < lati; j++) M.tri('tronco', righe[giri][j], c0, righe[giri][j + 1]);
  for (let i = 0; i < rami; i++) { const a = i / rami * TAU + tra(r, -.3, .3), d = tra(r, .95, 1.3), f = [cima[0] + Math.cos(a) * d, tra(r, 2.4, 3.25), cima[2] + Math.sin(a) * d], pts = ramo(add(cima, [Math.cos(a) * .2, -.28, Math.sin(a) * .2]), f, lod ? 2 : 5, r, .12, .12);
    M.tubo(pts, assottiglia(pts.length - 1, .23, .03), lod ? 4 : 7, 0, { costole: .15, seme: seme + i, vento: [0, .25], ao: [.6, .5], tile: .9, punta: false }); mucchi.push([f, [.66, .56, .66], 70]); }
  mucchi.push([[.1, 3.65, 0], [.66, .55, .66], 95], [[.2, 4.2, -.05], [.27, .36, .27], 26], [[-.35, 3.95, .2], [.3, .3, .3], 22], [centro, [.95, .6, .95], 70]);
  chioma(M, lod, r, mucchi, R.ulivo, .5, centro, 4.6, { k1: 6, ingr: 2.1, verso: .7, ombra: .56, frangia: .3 });
}
/** rampicante sul muro: fusti sottili, ciuffi radi, si vede il muro fra le foglie. Schiena a z = 0 */
function rampicante(M, lod, seme) {
  const r = caso(seme), F = []; const fusti = [[-.05, .1, 3.0], [.1, -.22, 2.6], [-.12, .3, 2.2], [0, .62, 1.5], [.05, -.62, 1.9], [.0, .55, 2.75]];
  fusti.forEach(([x0, x1, h], i) => { const n = lod ? 4 : 9, p = []; for (let k = 0; k <= n; k++) { const t = k / n; p.push([x0 + (x1 - x0) * Math.pow(t, i > 2 ? 2.2 : 1) + Math.sin(t * 9 + i * 2) * .05, -.04 + h * t, .035 + .02 * (i % 3) + .015 * Math.sin(t * 11 + i)]); } if (lod < 2) M.tubo(p, assottiglia(n, i < 3 ? .022 : .013, .005), lod ? 3 : 4, 2, { vento: [0, .05], seme: seme + i, ao: [.75, .85], punta: false });
    const q = i < 3 ? 30 : 17; for (let j = 0; j < q; j++) { const t = Math.pow((j + r()) / q, .85), x = t * n, k = Math.min(n - 1, Math.floor(x)), b = lerp(p[k], p[k + 1], x - k), s = .3 * (1 - .4 * t); F.push([b[0] + (r() + r() - 1) * s, b[1] + tra(r, -.06, .06), i]); } });
  if (lod < 2) for (let i = 0; i < (lod ? 2 : 11); i++) { const y = tra(r, .5, 2.8), s = i % 2 ? 1 : -1, L = tra(r, .3, .62); const e = [Math.max(-.76, Math.min(.76, s * (.15 + L))), y + tra(r, -.12, .3), .06]; M.tubo(ramo([s * .08, y, .04], e, 3, r, .06, .1), [.007, .006, .005, .003], 3, 2, { vento: [.05, .3], punta: false }); F.push([e[0], e[1], 9], [e[0] * .8, y + .08, 9], [e[0] * .55, y + .05, 9], [e[0] * .9, e[1] - .05, 9]); }
  const g = lod ? 1.75 : 1, passo = lod ? 4 : 1;
  F.forEach(([x, y, i], k) => { if (k % passo) return; const s = tra(r, .06, .12) * g, z = .045 + r() * (.07 + .06 * Math.max(0, 1 - y / 3)), X = Math.max(-.8 + s, Math.min(.8 - s, x)), Y = Math.max(s * .8, Math.min(3 - s, y)); const fn = nor([tra(r, -.55, .55), tra(r, -.15, .45), 1]); let su = nor([tra(r, -1, 1), tra(r, -.4, 1), 0]); su = nor(sub(su, mul(fn, dot(su, fn)))); const dx = cr(su, fn), zz = Math.max(z, .012 + s * (Math.abs(dx[2]) + Math.abs(su[2])));
    M.carta([X, Y, zz], mul(dx, s), mul(su, s), R2.rampicante, p => nor([(p[0] - X) * 1.5, .35, 1]), .12 + .2 * r(), p => Math.min(1, .55 + p[2] * 4), fn); });
}
/** siepe alta che trabocca dal muretto, con le trombette rosso-arancio: x da -1 a 1, si mettono in fila ogni 2 m */
function siepeFiorita(M, lod, seme) {
  const r = caso(seme), N = lod === 2 ? 26 : lod ? 95 : 580, g = lod === 2 ? 2.6 : lod ? 1.95 : 1;
  for (let i = 0; i < N; i++) {
    const x = tra(r, -.99, .99), b = .10 * Math.sin(x * Math.PI * 2 + 1) + .07 * Math.sin(x * Math.PI * 4) /* i bozzi si ripetono ogni metro: i pezzi in fila combaciano */, a = tra(r, -.55, Math.PI + .55), q = i < N * .16 ? tra(r, .3, .7) : r() < .1 ? tra(r, 1.02, 1.16) : tra(r, .84, 1.02), larg = .36 + b * .6 + (Math.sin(a) > .2 ? 0 : .05);
    const p = [x, Math.max(.1, .66 + b * .7 + Math.sin(a) * (Math.sin(a) > 0 ? .42 : .85) * q), Math.cos(a) * larg * q], fuori = nor([0, Math.sin(a) + .15, Math.cos(a) * 1.3]);
    const fn = nor(add(fuori, mul(dirCaso(r), .7))); let su = nor([tra(r, -.8, .8), tra(r, -.6, 1), Math.cos(a) * .5]); su = nor(sub(su, mul(fn, dot(su, fn)))); const dx = cr(su, fn), s = tra(r, .13, .2) * g; if (p[1] < s * .7) p[1] = s * .7;
    M.carta(p, mul(dx, s), mul(su, s), r() < (lod === 2 ? 1 : .5) ? R2.siepeF : R.siepe, v => nor(add(fuori, [(v[0] - p[0]) * 1.4, .3, 0])), .15 + r() * .35, v => Math.min(1, .3 + .4 * q * q + .34 * Math.min(1, v[1])), fn);
  }
  if (lod < 2) for (let i = -2; i <= 2; i++) M.tubo([[i * .42, -.05, 0], [i * .42 + .06, .4, .03], [i * .42 - .02, .85, -.02]], [.025, .018, .008], lod ? 3 : 4, 2, { ao: [.6, .4], punta: false });
}
function yucca(M, lod, seme) {
  const r = caso(seme), testa = (c, su, n, L, k) => { for (let i = 0; i < n; i++) { const t = (i + .5) / n, a = i * 2.39996 + tra(r, -.15, .15), f = [Math.cos(a), 0, Math.sin(a)], el = 1.45 - 2.15 * Math.pow(t, 1.15), l = L * tra(r, .85, 1.1) * (t > .85 ? .8 : 1), d = add(mul(f, Math.cos(el)), [0, Math.sin(el), 0]), b = add(c, add(mul(f, .035), [0, .16 - .3 * t, 0])), cade = .14 * l * (.3 + t), p = [b, add(b, add(mul(d, l * .5), [0, .02, 0])), add(b, add(mul(d, l), [0, -cade, 0]))];
    const lato = [-f[2], 0, f[0]]; M.striscia(p, lato, [.026 * k, .03 * k, .02 * k], R2.yucca, { piega: lod ? 0 : .35, vento: [.05, .5], ao: [.35, 1 - .25 * t], su: nor(add([0, 1, 0], mul(f, .35))) }); } };
  M.tubo(ramo([0, -.06, 0], [.05, 1.2, .02], lod ? 2 : 6, r, .03, 0), assottiglia(lod ? 2 : 6, .075, .05), lod ? 5 : 7, 3, { costole: .08, tile: .5, ao: [.8, .6], seme });
  M.tubo(ramo([.0, .28, 0], [-.24, .74, .1], lod ? 1 : 3, r, .06, -.1), assottiglia(lod ? 1 : 3, .045, .035), lod ? 4 : 6, 3, { tile: .5, ao: [.7, .6], punta: false });
  testa([.05, 1.24, .02], UP, lod ? 38 : 92, .56, lod ? 1.7 : 1); testa([-.25, .78, .1], UP, lod ? 16 : 44, .4, lod ? 1.7 : .9);
}
/** oleandro grande: base folta e scura fino a 1,2 m, sopra fusti alti con ciuffi radi e chiari */
function oleandroAlto(M, lod, seme) {
  const r = caso(seme), bassi = [[[0, .55, 0], [.76, .55, .72], 100], [[.4, .75, .2], [.42, .42, .42], 42], [[-.4, .7, -.15], [.42, .42, .42], 42]], alti = [];
  for (let i = 0; i < 15; i++) { const a = i * 2.4 + tra(r, -.3, .3), d = tra(r, .25, 1.1), f = [Math.cos(a) * d, 2.8 - d * .65 + tra(r, -.35, .25), Math.sin(a) * d], n = lod ? 2 : 5; if (!lod || i % 2 === 0) M.tubo(ramo([Math.cos(a) * .14, -.05, Math.sin(a) * .14], f, n, r, .05, .05), assottiglia(n, .034, .008), lod ? 3 : 4, 0, { vento: [0, .5], seme: seme + i, ao: [.45, .8], punta: false }); for (const [t, m, q] of [[1, .38, 13], [.8, .34, 9], [.62, .26, 4]]) alti.push([lerp([Math.cos(a) * .2, .55, Math.sin(a) * .2], f, t), [m, m * 1.15, m], q]); }
  chioma(M, lod, r, bassi, R2.oleandro, .5, [0, .4, 0], 1.4, { k1: 6, ingr: 2.1, verso: .6, ombra: .3 }); chioma(M, lod, r, alti, R2.oleandro, .35, [0, 1.6, 0], 3.2, { k1: 6, ingr: 2.2, verso: 1.8, ombra: .42, frangia: .5 });
  chioma(M, lod, r, alti.slice(0, 9).map(([c, g]) => [add(c, [0, .12, 0]), g, lod ? 6 : 2]), R.oleandro, .34, [0, 1.6, 0], 3.2, { k1: 6, ingr: 1.8, verso: 1, ombra: .6 });
}
const NUVOLE_A = [[.36, .02, 1.7, .5, 1.05], [.42, .42, 1.9, .7, 1.1], [.5, .72, 1.8, .7, 1.05], [.56, .22, 1.7, .8, 1.05], [.66, .55, 1.4, .8, 1.05], [.72, .9, 1.3, .7, 1.0], [.82, .3, .9, .7, .95], [.96, 0, .0, .1, 1.0]];
const NUVOLE_C = [[.42, .55, 1.7, 1.1, 1.05], [.5, .1, 1.5, 1.1, 1.1], [.55, .8, 1.6, .9, 1.05], [.66, .35, 1.5, .9, 1.1], [.75, .02, 1.5, .6, 1.05], [.85, .62, 1.1, .7, 1.05], [.98, 0, 0, .2, 1.05]];
const NUVOLE_B = [[.3, .55, 2.3, 1.5, 1.05], [.4, .5, 2.9, 2.0, 1.1], [.38, .05, 1.5, .4, 1.0], [.5, .28, 1.5, .6, 1.1], [.55, .8, 1.5, .6, 1.1], [.64, .08, 1.3, .6, 1.1], [.72, .52, 1.1, .6, 1.05], [.82, .2, .8, .5, 1.0], [.9, .7, .5, .5, .95], [.99, 0, 0, .1, .85]];
/** palma Washingtonia: tronco grosso, corona tonda di ventagli e sotto il gonnellino di foglie secche (foto 69 e 73) */
function washingtonia(M, lod, seme) {
  const r = caso(seme), H = 6, n = lod ? 4 : 14, pts = [], rr = []; for (let k = 0; k <= n; k++) { const t = k / n; pts.push([Math.sin(t * 2.2) * .12, -.05 + H * t, 0]); rr.push(.27 - .06 * t + .1 * Math.pow(1 - t, 5)); }
  M.tubo(pts, rr, lod ? 7 : 11, 3, { costole: .02, tile: .9 }); const c = pts.at(-1);
  const foglia = (y, a, el, gambo, S, riq, vento, ao) => { const f = [Math.cos(a), 0, Math.sin(a)], d = add(mul(f, Math.cos(el)), [0, Math.sin(el), 0]), b = add([c[0], y, c[2]], mul(f, .16)), p = add(b, mul(d, gambo + S * .42)), cade = nor(add(d, [0, -.28, 0])), lato = nor(add([-f[2], 0, f[0]], mul(dirCaso(r), .28))); // il gambo sta gia' nel disegno
    const su = nor(sub(cade, mul(lato, dot(cade, lato)))); if (!lod && gambo > .3) M.striscia([b, add(b, mul(d, gambo))], lato, [.03, .018], riq === R2.ventaglio ? VERDE_GAMBO : SECCO_GAMBO, { vento: [.1, vento * .6], ao: [.5, .8] }); M.carta(p, mul(lato, S * .5), mul(su, S * .5), riq, q => nor(add(mul(nor(sub(q, [c[0], H - .1, c[2]])), 1.3), [0, .25, 0])), vento, ao, nor(add(cr(lato, su), [0, .01, 0]))[1] < 0 ? mul(cr(lato, su), -1) : cr(lato, su)); };
  const N = lod ? 36 : 66; for (let i = 0; i < N; i++) { const t = i / N; foglia(H - .1 + .3 * (1 - t), i * 2.39996 + tra(r, -.2, .2), 1.4 - 2.25 * t + tra(r, -.12, .12), tra(r, .65, 1.05), tra(r, 1.3, 1.65) * (lod ? 1.22 : 1), R2.ventaglio, .8, () => .5 + .4 * (1 - t)); }
  const Q = lod ? 14 : 44; for (let i = 0; i < Q; i++) { const t = i / Q; foglia(H - .25 - 1.7 * t, i * 2.39996 + tra(r, -.3, .3), -.95 - .38 * t + tra(r, -.12, .12), tra(r, .08, .3) * (1 - .6 * t), tra(r, .95, 1.25) * (1 - .25 * t) * (lod ? 1.25 : 1), R2.ventaglioSecco, .25, () => .5 + .4 * r()); }
}
const VERDE_GAMBO = due([636, 1240, 8, 30]), SECCO_GAMBO = due([708 + 16, 964 + 16, 20, 20]);
/** cedro: tronco dritto e piani larghi e piatti di rami, piu' corti salendo (foto 75) */
function cedro(M, lod, seme) {
  const r = caso(seme), H = 8.6, piani = lod ? 10 : 15; M.tubo([[0, -.05, 0], [.08, H * .5, .04], [0, H * .98, 0]], [.24, .14, .015], lod ? 5 : 8, 2, { ao: [.8, .3] });
  for (let k = 0; k < piani; k++) { const t = k / (piani - 1), y = 1 + (H - 1.5) * Math.pow(t, .95), n = lod ? 6 : 9, a0 = k * .9 + r(), L0 = 3.9 * Math.pow(1 - t, .6) * (k ? 1 : .85) + .5;
    for (let i = 0; i < n; i++) { const L = L0 * tra(r, .72, 1.1), e = .06 + .3 * t + tra(r, -.08, .08), a = a0 + i / n * TAU + tra(r, -.2, .2), b = [0, y + tra(r, -.38, .38), 0], f = [Math.cos(a), 0, Math.sin(a)]; if (!lod && L > 1.4) M.tubo([b, add(b, [f[0] * L * .6, Math.sin(e) * L * .6, f[2] * L * .6])], [.05, .015], 4, 2, { ao: [.4, .35], punta: false });
      frasca(M, b, a, L, e, -.12, Math.min(2.1, L * .75 + .2) * (lod ? 1.35 : 1), R2.abete, lod ? 2 : 3, r, [.38, 1], lod ? 0 : .22, .1);
      if (!lod) for (const s of [-1, 1]) { const q = add(b, mul([f[0], Math.sin(e), f[2]], L * .42)); frasca(M, q, a + s * .75, L * .58, .1, -.15, Math.min(1.5, L * .55), R2.abete, 2, r, [.6, 1], 0, .1); } } }
  frasca(M, [0, H - .6, 0], 0, .8, 1.4, 1.2, .3, R2.abete, 1, r, [.8, 1], 1, 0);
}
/** pioppo cipressino: alto e stretto, verde chiaro (foto 98) */
function pioppo(M, lod, seme) {
  const r = caso(seme), H = 11.5, fusto = [[0, -.1, 0], [.05, H * .3, .03], [-.04, H * .62, 0], [0, H * .94, 0]]; M.tubo(fusto, [.22, .16, .09, .02], lod ? 5 : 8, 0, { ao: [.8, .4] }); const m = [];
  for (let k = 0; k < 13; k++) { const t = k / 12, a = k * 2.4, R1 = 1.15 * Math.sin(Math.PI * Math.min(1, .2 + t * .78)) + .22, f = [Math.cos(a) * R1 * .4, 1.7 + (H - 2.3) * t, Math.sin(a) * R1 * .4]; if (!lod) M.tubo(ramo([0, f[1] - .9, 0], f, 3, r, .06, 0), [.05, .04, .03, .015], 4, 0, { ao: [.5, .4], punta: false }); m.push([f, [R1, .95, R1], 52]); }
  chioma(M, lod, r, m, R.cespuglio, .62, [0, H * .5, 0], H, { k1: 5, ingr: 1.95, verso: 1.6, ombra: .45, frangia: .2 });
}
/** falso pepe: chioma tonda da cui scendono rami fini a piuma, quasi fino a terra (foto 94 e 6731) */
function pepe(M, lod, seme) {
  const r = caso(seme), cima = [-.15, 1.7, .1], T = []; M.tubo(ramo([0, -.1, 0], cima, lod ? 3 : 6, r, .06, 0), assottiglia(lod ? 3 : 6, .3, .2), lod ? 6 : 9, 0, { costole: .16, giro: 1, seme, ao: [.75, .5] });
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + tra(r, -.25, .25), d = tra(r, .9, 1.9), f = [cima[0] + Math.cos(a) * d, 4.9 - d * .55 + tra(r, -.3, .3), cima[2] + Math.sin(a) * d]; M.tubo(ramo(cima, f, lod ? 2 : 5, r, .1, .15), assottiglia(lod ? 2 : 5, .1, .02), lod ? 4 : 6, 0, { vento: [0, .35], seme: seme + i, ao: [.5, .4], punta: false }); T.push(f, lerp(cima, f, .75), add(f, [Math.cos(a) * .5, -.35, Math.sin(a) * .5])); }
  T.push([-.1, 5, 0], [.5, 4.8, .3], [-.6, 4.75, -.4]); const N = lod ? 84 : 300;
  for (let i = 0; i < N; i++) { const c = add(T[i % T.length], [tra(r, -.6, .6), tra(r, -.15, .45), tra(r, -.6, .6)]), a = Math.atan2(c[2], c[0]) + tra(r, -.9, .9), f = [Math.cos(a), 0, Math.sin(a)], w = tra(r, .3, .46) * (lod ? 1.65 : 1), giu = Math.min(c[1] - .5, tra(r, 1.1, 2.3)), no = nor([c[0], 1.1, c[2]]); M.striscia([add(c, [f[0] * -.3, .05, f[2] * -.3]), add(c, [f[0] * .12, -.15, f[2] * .12]), add(c, [f[0] * .3, -giu, f[2] * .3])], [-f[2], 0, f[0]], [w * .7, w, w], R2.pepeGiu, { lungo: 'v', vento: [.2, .9], ao: [.95, .55], su: no }); }
  chioma(M, lod, r, T.map(t => [t, [.7, .5, .7], 7]), R2.pepe, .85, [0, 3, 0], 5.4, { k1: 5, ingr: 1.8, appesi: 1.2, ombra: .55, frangia: .25 });
}
const NUOVE = {
  washingtonia: [(M, l) => washingtonia(M, l, 91)], cedro: [(M, l) => cedro(M, l, 92)], pioppo: [(M, l) => pioppo(M, l, 93)], falso_pepe: [(M, l) => pepe(M, l, 94)], // il pino basso e storto della stazione (foto 111)
  pino_storto: [(M, l) => aleppo(M, l, 95, { alto: 5.6, r: .23, piega: 2.6, n: 50, carta: .95, nuvole: NUVOLE_C })],
  arancio: [(M, l) => arancio(M, l, 71, { tronco: 1.2, piega: .12, N: 112, ciuffi: [[-.62, 1.86, .1, .4], [-.12, 2.2, -.3, .44], [.42, 2.12, .22, .46], [.86, 1.86, -.12, .36], [.1, 1.72, .62, .36], [.2, 1.8, -.72, .36], [-.42, 1.62, -.46, .3]] }),
    (M, l) => arancio(M, l, 72, { tronco: .98, piega: -.14, N: 108, ciuffi: [[-.52, 1.92, .2, .42], [.02, 2.42, .02, .36], [.42, 1.86, -.2, .42], [.68, 1.44, .22, .32], [-.1, 1.62, -.56, .36], [.02, 1.66, .6, .36], [-.7, 1.46, -.18, .28]] })],
  palla: [(M, l) => palla(M, l, 73, { tronco: 1.75, centro: 2.95, r: [1.45, 1.2, 1.45], gobbe: 19, N: 235 }), (M, l) => palla(M, l, 74, { tronco: 1.6, centro: 2.7, r: [1.32, 1.12, 1.36], gobbe: 17, N: 235 })],
  pino_aleppo: [(M, l) => aleppo(M, l, 75, { alto: 9.0, r: .185, piega: 1.1, n: 58, carta: .92, nuvole: NUVOLE_A }), (M, l) => aleppo(M, l, 76, { alto: 10.8, r: .205, piega: -.5, n: 46, carta: 1.02, nuvole: NUVOLE_B })],
  conifera: [(M, l) => abete(M, l, 77), (M, l) => araucaria(M, l, 78)], palma_bassa: [(M, l) => palmaBassa(M, l, 79)], banano: [(M, l) => banano(M, l, 80)], salice: [(M, l) => salice(M, l, 83)], ulivo_antico: [(M, l) => ulivoAntico(M, l, 84)],
  rampicante: [(M, l) => rampicante(M, l, 81)], siepe_fiorita: [(M, l) => siepeFiorita(M, l, 82)], yucca: [(M, l) => yucca(M, l, 85)], oleandro_alto: [(M, l) => oleandroAlto(M, l, 86)],
};
const TRONCHI2 = { washingtonia: .33, cedro: .26, pioppo: .24, falso_pepe: .3, pino_storto: .28, arancio: .1, palla: .13, pino_aleppo: .27, conifera: .18, palma_bassa: .45, banano: .25, salice: .28, ulivo_antico: .85, rampicante: 0, siepe_fiorita: .35, yucca: .08, oleandro_alto: .35 };

const SPECIE = {
  ulivo: [(M, l) => ulivo(M, l, 101, true, { tronco: 1.45, r: .5, giro: 2.2, rami: 4, largo: 3.1, centro: 2.95, mu: 1.0, n: 77, carta: .61 }), (M, l) => ulivo(M, l, 207, true, { tronco: 1.15, r: .58, giro: -2.8, rami: 5, largo: 3.0, centro: 2.6, mu: .9, n: 61, carta: .63 }), (M, l) => ulivo(M, l, 311, false, { tronco: 1.35, r: .11, rami: 4, largo: 1.6, centro: 2.45, mu: .62, n: 62, carta: .48 })],
  pino_domestico: [(M, l) => pino(M, l, 41, { tronco: 5.4, r: .27, piega: .5, largo: 4, mu: 1.5, n: 48, carta: 1.12 }), (M, l) => pino(M, l, 87, { tronco: 4.5, r: .24, piega: -.8, largo: 3.4, mu: 1.35, n: 46, carta: 1.02 })],
  leccio: [(M, l) => leccio(M, l, 12, { tronco: 2.3, r: .17, centro: 4.0, rx: 2.3, ry: 1.9, n: 44, carta: .68 }), (M, l) => leccio(M, l, 57, { tronco: 2.1, r: .15, centro: 3.7, rx: 1.9, ry: 1.9, n: 44, carta: .6 })],
  cipresso: [(M, l) => cipresso(M, l, 5)], palma: [(M, l) => palma(M, l, 8)], oleandro: [(M, l) => oleandro(M, l, 21)], agrume: [(M, l) => agrume(M, l, 33)], fico_dindia: [(M, l) => fico(M, l, 6)], siepe: [(M, l) => siepe(M, l, 15)],
  bouganvillea: [(M, l) => bouganville(M, l, 27)], vite: [(M, l) => vite(M, l, 19)], cespuglio: [(M, l) => cespuglio(M, l, 44, false), (M, l) => cespuglio(M, l, 45, true)],
  canne: [(M, l) => ciuffi(M, l, 61, R.canna, 24, 3.1, 1.05, .75, .36, 4)], erba_ciuffo: [(M, l) => ciuffi(M, l, 62, R.erba, 13, .48, .42, .14, .45, 3)], erba_alta: [(M, l) => ciuffi(M, l, 63, R.erbaAlta, 17, .95, .6, .26, .38, 3)],
  ...NUOVE,
};
const RAGGIO_TRONCO = { ulivo: .65, pino_domestico: .3, leccio: .18, cipresso: .3, palma: .33, oleandro: .35, agrume: .13, fico_dindia: .45, siepe: .3, bouganvillea: .2, vite: .08, cespuglio: .25, canne: .4, erba_ciuffo: 0, erba_alta: 0, ...TRONCHI2 };
const COTTI = ['ulivo_1', 'ulivo_2', 'ulivo_3', 'pino_domestico_1', 'pino_domestico_2', 'leccio_1', 'leccio_2', 'cipresso_1', 'palma_1', 'oleandro_1', 'agrume_1', 'fico_dindia_1', 'siepe_1', 'bouganvillea_1', 'cespuglio_1', 'cespuglio_2'];

const COTTI2 = ['pino_aleppo_1', 'pino_aleppo_2', 'conifera_1', 'conifera_2', 'arancio_1', 'palla_1', 'palma_bassa_1', 'banano_1', 'salice_1', 'ulivo_antico_1', 'yucca_1', 'oleandro_alto_1', 'washingtonia_1', 'cedro_1', 'pioppo_1', 'falso_pepe_1', 'pino_storto_1'], TUTTI = [...COTTI, ...COTTI2];
const COME = { arancio_2: 'arancio_1', palla_2: 'palla_1' };   // sagome lontane divise

/* ---------- glb ---------- */
function documento(nodi, atlante, atlante2) {
  const d = new Document(), buf = d.createBuffer(), scena = d.createScene();
  const tex = (n, f) => d.createTexture(n).setImage(readFileSync(f)).setMimeType('image/png');
  const mat = {
    tronco: d.createMaterial('tronco').setBaseColorTexture(tex('cortC', W + '/corteccia_c.png')).setNormalTexture(tex('cortN', W + '/corteccia_n.png')).setRoughnessFactor(.95).setMetallicFactor(0),
    foglie: d.createMaterial('foglie').setBaseColorTexture(tex('foglie', atlante)).setRoughnessFactor(.8).setMetallicFactor(0).setAlphaMode('MASK').setAlphaCutoff(.38).setDoubleSided(true),
  };
  mat.piatte = d.createMaterial('foglie').setBaseColorTexture(mat.foglie.getBaseColorTexture()).setRoughnessFactor(.85).setMetallicFactor(0).setAlphaMode('MASK').setAlphaCutoff(.38);
  mat.foglie2 = d.createMaterial('foglie').setBaseColorTexture(tex('foglie2', atlante2)).setRoughnessFactor(.72).setMetallicFactor(0).setAlphaMode('MASK').setAlphaCutoff(.38).setDoubleSided(true);
  const acc = (tipo, arr, norm) => d.createAccessor().setType(tipo).setArray(arr).setBuffer(buf).setNormalized(!!norm);
  for (const [nome, M] of nodi) {
    const mesh = d.createMesh(nome);
    for (const k of ['tronco', 'foglie', 'piatte', 'foglie2']) { const a = M.m[k]; if (!a.i.length) continue;
      mesh.addPrimitive(d.createPrimitive().setMaterial(mat[k]).setIndices(acc('SCALAR', new Uint16Array(a.i))).setAttribute('POSITION', acc('VEC3', new Float32Array(a.p))).setAttribute('NORMAL', acc('VEC3', new Float32Array(a.n))).setAttribute('TEXCOORD_0', acc('VEC2', new Float32Array(a.t))).setAttribute('COLOR_0', acc('VEC3', new Uint8Array(a.c), true))); }
    scena.addChild(d.createNode(nome).setMesh(mesh));
  }
  return d;
}

const nodi = [], tabella = [], meta = {}, misure = {};
for (const [sp, var_] of Object.entries(SPECIE)) {
  meta[sp] = { varianti: var_.length, alto: [], raggioTronco: RAGGIO_TRONCO[sp], raggioChioma: [] };
  var_.forEach((f, i) => {
    const nome = `${sp}_${i + 1}`, m = [0, 1].map(l => { const M = new Maglia(); f(M, l); return M; });
    const p = Object.values(m[0].m).flatMap(q => q.p); let y1 = 0, x0 = 0, x1 = 0, z0 = 0, z1 = 0; for (let k = 0; k < p.length; k += 3) { x0 = Math.min(x0, p[k]); x1 = Math.max(x1, p[k]); y1 = Math.max(y1, p[k + 1]); z0 = Math.min(z0, p[k + 2]); z1 = Math.max(z1, p[k + 2]); }
    misure[nome] = { m, y1, x0, x1, z0, z1 };
    meta[sp].alto.push(+y1.toFixed(2)); meta[sp].raggioChioma.push(+Math.max(-x0, x1, -z0, z1).toFixed(2));
    nodi.push([nome + '_lod0', m[0]], [nome + '_lod1', m[1]]); tabella.push(`${nome} ${m[0].triangoli}/${m[1].triangoli} h${y1.toFixed(1)}`);
  });
}
console.log(tabella.join(' | '));

/* ---------- cottura dei lontani dal lod0 ---------- */
mkdirSync(W + '/lontani', { recursive: true });
const x = await io(); await x.write(W + '/lod0.glb', documento(TUTTI.map(n => [n, misure[n].m[0]]), W + '/foglie.png', W + '/foglie2.png'));
const lab = `import * as THREE from 'three'; import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
window.cuoci = async (voci) => { const g = await new GLTFLoader().loadAsync('/lod0.glb'); const r = new THREE.WebGLRenderer({alpha:true, antialias:true, preserveDrawingBuffer:true, premultipliedAlpha:false}); r.setSize(512,512); r.setClearColor(0,0); const s = new THREE.Scene(), out = {};
 for (const v of voci) { const n = g.scene.getObjectByName(v.nome); n.traverse(o => { if (o.isMesh) { const c = o.geometry.attributes.color, nn = o.geometry.attributes.normal, a = new Float32Array(c.count*3); for (let i=0;i<c.count;i++) { const k = (.25 + .75*c.getY(i)) * (.73 + .18*nn.getY(i)); a[i*3]=a[i*3+1]=a[i*3+2]=k; } o.geometry.setAttribute('color', new THREE.BufferAttribute(a,3)); o.material = new THREE.MeshBasicMaterial({map:o.material.map, vertexColors:true, alphaTest:.38, side:THREE.DoubleSide}); } });
  s.clear(); s.add(n); const cam = new THREE.OrthographicCamera(-v.w/2, v.w/2, v.h, 0, .1, 100); cam.position.set(0,0,50); r.render(s, cam); out[v.nome] = r.domElement.toDataURL(); }
 return out; }; window.pronto = true;`;
const js = (await build({ stdin: { contents: lab, resolveDir: G }, bundle: true, write: false, format: 'esm', absWorkingDir: G })).outputFiles[0].contents;
const srv = await servi(W, { '/index.html': '<!doctype html><script type=module src=/lab.js></script>', '/lab.js': js }), br = await apri({ w: 600, h: 600 });
const larghezze = {};
try { await br.pagina.goto(srv.url); await br.pagina.waitForFunction('window.pronto', null, { timeout: 60000 });
  const voci = TUTTI.map(n => { const m = misure[n]; return { nome: n, w: larghezze[n] = 2 * Math.max(-m.x0, m.x1), h: m.y1 }; });
  const out = await br.pagina.evaluate(v => window.cuoci(v), voci);
  for (const [n, u] of Object.entries(out)) writeFileSync(`${W}/lontani/${n}.png`, Buffer.from(u.split(',')[1], 'base64'));
  if (br.errori.length) console.log(br.errori.slice(0, 4));
} finally { await br.chiudi(); srv.chiudi(); }
writeFileSync(W + '/componi.py', `from PIL import Image
import numpy as np
from scipy import ndimage
A=Image.open('${W}/foglie.png').convert('RGBA')
for i,n in enumerate(${JSON.stringify(COTTI)}):
    im=np.asarray(Image.open('${W}/lontani/%s.png'%n).convert('RGBA').resize((256,256),Image.LANCZOS)).copy()
    m=im[...,3]>100
    _,(y,x)=ndimage.distance_transform_edt(~m,return_indices=True)
    im[...,:3]=im[y,x,:3]
    im[...,3]=np.clip((im[...,3].astype(float)-90)*1.9+90,0,255)
    A.paste(Image.fromarray(im,'RGBA'),((i%8)*256,1536+(i//8)*256))
A.save('${W}/foglie_finale.png')
A=Image.open('${W}/foglie2.png').convert('RGBA')
for i,n in enumerate(${JSON.stringify(COTTI2)}):
    L=256 if i<4 else 128
    V=256 if i>=12 else L
    im=np.asarray(Image.open('${W}/lontani/%s.png'%n).convert('RGBA').resize((L,V),Image.LANCZOS)).copy()
    m=im[...,3]>100
    _,(y,x)=ndimage.distance_transform_edt(~m,return_indices=True)
    im[...,:3]=im[y,x,:3]
    im[...,3]=np.clip((im[...,3].astype(float)-90)*1.9+90,0,255)
    A.paste(Image.fromarray(im,'RGBA'),((i-12)%4*128,1536+(i-12)//4*256) if i>=12 else (i*256,512) if i<4 else ((i-4)*128,768))
A.save('${W}/foglie2_finale.png')
`);
execFileSync(PY, ['-I', W + '/componi.py']);

/* lontani: 2 piani incrociati */
for (const [sp, var_] of Object.entries(SPECIE)) var_.forEach((_, i) => {
  const nome = `${sp}_${i + 1}`, m = misure[nome], M = new Maglia(), i0 = COTTI.indexOf(nome), i2 = COTTI2.indexOf(COME[nome] || nome), h = m.y1;
  const riq = i2 >= 0 ? due(cella2(i2)) : i0 >= 0 ? cella(i0) : sp === 'vite' ? R.vite : sp === 'canne' ? R.canna : sp === 'erba_ciuffo' ? R.erba : R.erbaAlta;
  const w = larghezze[nome] ?? 2 * Math.max(-m.x0, m.x1);
  const piano = (c, ax, mw, y0, y1, r2 = riq) => M.carta(add(c, [0, (y0 + y1) / 2, 0]), mul(ax, mw / 2), [0, (y1 - y0) / 2, 0], r2, p => nor([p[0] / w * 1.1, .55 + (p[1] - h * .5) / h * .5, p[2] / w * 1.1]), .25, () => 1, null, 'piatte');
  // nel secondo atlante le due facce stanno a pochi centimetri l'una dall'altra, cosi' ognuna ha la sua luce giusta
  const doppio = (ax, fn, mw = w) => { for (const s of [1, -1]) M.carta(add([0, h / 2, 0], mul(fn, s * .03)), mul(ax, mw / 2), [0, h / 2, 0], riq, p => nor([p[0] / w * 1.1 + fn[0] * s * .5, .5 + (p[1] - h * .5) / h * .6, p[2] / w * 1.1 + fn[2] * s * .5]), .25, () => 1, mul(fn, s)); };
  if (i2 >= 0) { doppio([1, 0, 0], [0, 0, 1]); doppio([0, 0, 1], [1, 0, 0]); }
  else if (sp === 'rampicante') rampicante(M, 2, 81);
  else if (sp === 'siepe_fiorita') siepeFiorita(M, 2, 82);
  else if (sp === 'siepe') { piano([0, 0, .18], [1, 0, 0], w, 0, h); piano([0, 0, -.18], [1, 0, 0], w, 0, h); }
  else if (sp === 'bouganvillea') { piano([0, 0, 0], [1, 0, 0], w, 0, h); piano([0, 0, -.12], [1, 0, 0], w * .9, 0, h); }
  else if (sp === 'vite') { for (const x0 of [-.55, .05, .6]) piano([x0, 0, 0], [1, 0, 0], .85, .75, 1.85); M.tubo([[-.5, 0, 0], [-.5, .95, 0]], [.05, .03], 3, 0); M.tubo([[.5, 0, 0], [.5, .95, 0]], [.05, .03], 3, 0); }
  else { piano([0, 0, 0], [1, 0, 0], w, 0, h); piano([0, 0, 0], [0, 0, 1], w, 0, h); }
  nodi.push([nome + '_lontano', M]);
});
nodi.sort((a, b) => a[0].localeCompare(b[0]));
const info = await impacca(documento(nodi, W + '/foglie_finale.png', W + '/foglie2_finale.png'), G + '/risorse/verde/alberi.json', { tex: 2048, q: 76, bitPos: 13, meta });
writeFileSync(G + '/crediti/verde.json', JSON.stringify([
  ...['LeafSet001', 'LeafSet004', 'LeafSet010', 'LeafSet015', 'LeafSet022', 'LeafSet024'].map(n => ({ nome: n, autore: 'ambientCG', licenza: 'CC0', url: 'https://ambientcg.com/a/' + n, modifiche: 'foglie ritagliate, ricolorate e ricomposte in rametti', file: 'risorse/verde/alberi.json' })),
  ...['bark_willow_02', 'pine_bark', 'bark_brown_02', 'palm_bark'].map(n => ({ nome: n, autore: 'Poly Haven', licenza: 'CC0', url: 'https://polyhaven.com/a/' + n, modifiche: 'ridotta, ricolorata, in atlante', file: 'risorse/verde/alberi.json' })),
  { nome: 'forme degli alberi, aghi, cipresso, fronde, erbe, canne, fiori, pale, conifere, aghi d Aleppo, salice, banano, yucca', autore: 'fatti da noi', licenza: 'CC0', url: '', modifiche: '', file: 'strumenti/blender/verde_alberi.mjs' }], null, 1));
console.log(JSON.stringify(info), 'file', (statSync(G + '/risorse/verde/alberi.json').size / 1e6).toFixed(2), 'MB');
