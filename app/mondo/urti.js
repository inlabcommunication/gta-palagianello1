// Tutto cio' che e' solido e fermo: muri, pali, tronchi, panchine. Una griglia sola, usata sia dalle persone sia (tramite fisica.js) dalle auto.
const C = 6, chiave = (i, j) => (i + 4096) * 8192 + (j + 4096);
export class Urti {
  constructor() { this.g = new Map(); this.pezzi = new Map(); this.giro = 0; this.nuovi = []; this.tolti = []; }
  #celle(o, f) { const [x0, z0, x1, z1] = o.box; for (let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++) for (let j = Math.floor(z0 / C); j <= Math.floor(z1 / C); j++) f(chiave(i, j)); }
  /** o: {k:'s',x1,z1,x2,z2,r,y0,y1} parete | {k:'c',x,z,r,y0,y1} cilindro | {k:'b',x,z,ux,uz,a,b,y0,y1} scatola (ux,uz = asse della mezza larghezza a) */
  metti(o, pezzo = 0) {
    if (o.k === 's') { o.box = [Math.min(o.x1, o.x2) - o.r, Math.min(o.z1, o.z2) - o.r, Math.max(o.x1, o.x2) + o.r, Math.max(o.z1, o.z2) + o.r]; const dx = o.x2 - o.x1, dz = o.z2 - o.z1; o.l = Math.hypot(dx, dz) || 1e-6; o.dx = dx / o.l; o.dz = dz / o.l; }
    else if (o.k === 'c') o.box = [o.x - o.r, o.z - o.r, o.x + o.r, o.z + o.r];
    else { const ex = Math.abs(o.ux) * o.a + Math.abs(o.uz) * o.b, ez = Math.abs(o.uz) * o.a + Math.abs(o.ux) * o.b; o.box = [o.x - ex, o.z - ez, o.x + ex, o.z + ez]; }
    o.pezzo = pezzo; this.#celle(o, k => { let l = this.g.get(k); if (!l) this.g.set(k, l = []); l.push(o); }); let p = this.pezzi.get(pezzo); if (!p) this.pezzi.set(pezzo, p = new Set()); p.add(o); this.nuovi.push(o); return o;
  }
  togli(o) { this.#celle(o, k => { const l = this.g.get(k), i = l ? l.indexOf(o) : -1; if (i >= 0) { l.splice(i, 1); if (!l.length) this.g.delete(k); } }); this.pezzi.get(o.pezzo)?.delete(o); this.tolti.push(o); }
  togliPezzo(p) { const s = this.pezzi.get(p); if (s) for (const o of [...s]) this.togli(o); this.pezzi.delete(p); }
  /** chiama f(o) una volta per ogni solido vicino al rettangolo */
  vicini(x0, z0, x1, z1, f) { const s = ++this.giro; for (let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++) for (let j = Math.floor(z0 / C); j <= Math.floor(z1 / C); j++) { const l = this.g.get(chiave(i, j)); if (l) for (const o of l) if (o.s !== s) { o.s = s; f(o); } } }
  /** spinge fuori un cerchio (persona) di raggio r alto da y0 a y1. p={x,z}. ritorna quanto e' stato spinto; gradino = altezza che si puo scavalcare camminando; pali = quanto si gira piu' largo attorno ai pali sottili (chi corre allarga braccia e gambe) */
  respingi(p, r, y0, y1, gradino = .32, giri = 3, pali = 0) {
    let tot = 0; const S = this; for (let g = 0; g < giri; g++) { let mosso = false;
      const v = r + pali + .05; S.vicini(p.x - v, p.z - v, p.x + v, p.z + v, o => {
        if (o.y1 <= y0 + gradino || o.y0 >= y1) return; let qx, qz, R = r;
        if (o.k === 's') { let t = (p.x - o.x1) * o.dx + (p.z - o.z1) * o.dz; t = t < 0 ? 0 : t > o.l ? o.l : t; qx = o.x1 + o.dx * t; qz = o.z1 + o.dz * t; R += o.r; }
        else if (o.k === 'c') { qx = o.x; qz = o.z; R += o.r + (o.r < .3 ? pali : 0); }
        else { const ax = p.x - o.x, az = p.z - o.z, u = ax * o.ux + az * o.uz, v = -ax * o.uz + az * o.ux, cu = u < -o.a ? -o.a : u > o.a ? o.a : u, cv = v < -o.b ? -o.b : v > o.b ? o.b : v; if (cu === u && cv === v) { const pu = o.a - Math.abs(u), pv = o.b - Math.abs(v); let nu = 0, nv = 0, d; if (pu < pv) { nu = u < 0 ? -1 : 1; d = pu + r; } else { nv = v < 0 ? -1 : 1; d = pv + r; } p.x += (o.ux * nu - o.uz * nv) * d; p.z += (o.uz * nu + o.ux * nv) * d; tot += d; mosso = true; return; } qx = o.x + o.ux * cu - o.uz * cv; qz = o.z + o.uz * cu + o.ux * cv; }
        let dx = p.x - qx, dz = p.z - qz, d = Math.hypot(dx, dz); if (d >= R) return; if (d < 1e-5) { if (o.k === 's') { dx = -o.dz; dz = o.dx; } else { dx = 1; dz = 0; } d = 0; } else { dx /= d; dz /= d; } p.x += dx * (R - d); p.z += dz * (R - d); tot += R - d; mosso = true;
      }); if (!mosso) break; } return tot;
  }
  /** distanza a cui un raggio orizzontale (a quota y) incontra un solido; Infinity se niente */
  raggio(x, z, dx, dz, max, y, spess = 0) {
    let m = max; const x1 = x + dx * max, z1 = z + dz * max; this.vicini(Math.min(x, x1) - spess, Math.min(z, z1) - spess, Math.max(x, x1) + spess, Math.max(z, z1) + spess, o => {
      if (o.y0 > y || o.y1 < y) return; if (o.k === 'c') { const R = o.r + spess, ax = o.x - x, az = o.z - z, t = ax * dx + az * dz, d2 = ax * ax + az * az - t * t; if (d2 < R * R) { const q = t - Math.sqrt(R * R - d2); if (q > 0 && q < m) m = q; } return; }
      let ox, oz, ux, uz, a, b; if (o.k === 's') { ox = (o.x1 + o.x2) / 2; oz = (o.z1 + o.z2) / 2; ux = o.dx; uz = o.dz; a = o.l / 2; b = o.r; } else ({ x: ox, z: oz, ux, uz, a, b } = o); a += spess; b += spess;
      const rx = x - ox, rz = z - oz, pu = rx * ux + rz * uz, pv = -rx * uz + rz * ux, du = dx * ux + dz * uz, dv = -dx * uz + dz * ux; let t0 = 0, t1 = m; for (const [p, d, h] of [[pu, du, a], [pv, dv, b]]) { if (Math.abs(d) < 1e-9) { if (Math.abs(p) > h) return; continue; } let A = (-h - p) / d, B = (h - p) / d; if (A > B) [A, B] = [B, A]; t0 = Math.max(t0, A); t1 = Math.min(t1, B); if (t0 > t1) return; } if (t0 < m) m = t0;
    }); return m >= max ? Infinity : m;
  }
  /** come raggio, ma in tre dimensioni (d lungo 1): dove una sfera larga spess incontra un solido. I pali e i tronchi piu sottili di magri non contano (la telecamera ci passa accanto); cio' che tocca gia' in partenza conta solo col suo corpo vero */
  raggio3(x, y, z, dx, dy, dz, max, spess = 0, magri = 0) {
    let m = max; const x1 = x + dx * max, z1 = z + dz * max; this.vicini(Math.min(x, x1) - spess, Math.min(z, z1) - spess, Math.max(x, x1) + spess, Math.max(z, z1) + spess, o => {
      if (magri && o.k !== 's' && (o.k === 'c' ? o.r : Math.min(o.a, o.b) * (o.cosa ? 1 : 2)) < magri) return; for (let s = spess; s >= 0; s = s > 0 ? 0 : -1) { let t0 = -1e9, t1 = m; const lato = (p, d, a, b) => { if (Math.abs(d) < 1e-9) return p >= a && p <= b; let A = (a - p) / d, B = (b - p) / d; if (A > B) { const q = A; A = B; B = q; } if (A > t0) t0 = A; if (B < t1) t1 = B; return t0 <= t1; }; if (!lato(y, dy, o.y0 - s, o.y1 + s)) return;
        if (o.k === 'c') { const R = o.r + s, ax = x - o.x, az = z - o.z, A = dx * dx + dz * dz, B = ax * dx + az * dz, D = B * B - A * (ax * ax + az * az - R * R); if (A < 1e-9) { if (ax * ax + az * az > R * R) return; } else { if (D < 0) return; const q = Math.sqrt(D); t0 = Math.max(t0, (-B - q) / A); t1 = Math.min(t1, (-B + q) / A); } }
        else { let ox, oz, ux, uz, a, b; if (o.k === 's') { ox = (o.x1 + o.x2) / 2; oz = (o.z1 + o.z2) / 2; ux = o.dx; uz = o.dz; a = o.l / 2; b = o.r; } else ({ x: ox, z: oz, ux, uz, a, b } = o); const rx = x - ox, rz = z - oz; if (!lato(rx * ux + rz * uz, dx * ux + dz * uz, -a - s, a + s) || !lato(-rx * uz + rz * ux, -dx * uz + dz * ux, -b - s, b + s)) return; }
        if (t0 > t1 || t1 < 0) return; if (t0 > 0) { if (t0 < m) m = t0; return; } } }); return m;
  }
  /** la cima del solido in quel punto (con un margine), cercata fra y e su: serve per scavalcare. -1e9 se non c'e' niente, 1e9 se e' piu alto */
  cima(x, z, y, su, marg = .06) { let h = -1e9; this.vicini(x - marg, z - marg, x + marg, z + marg, o => { if (o.y1 < y || o.y0 > su || o.y1 < h) return; let d; if (o.k === 'c') d = Math.hypot(x - o.x, z - o.z) < o.r + marg; else if (o.k === 's') { const t = (x - o.x1) * o.dx + (z - o.z1) * o.dz; d = t > -marg && t < o.l + marg && Math.abs(-(x - o.x1) * o.dz + (z - o.z1) * o.dx) < o.r + marg; } else { const ax = x - o.x, az = z - o.z; d = Math.abs(ax * o.ux + az * o.uz) < o.a + marg && Math.abs(-ax * o.uz + az * o.ux) < o.b + marg; } if (d) h = o.y1 > su ? 1e9 : o.y1; }); return h; }
  /** altezza del solido calpestabile piu alto sotto y (panchine, muretti, tetti di auto no) */
  sopra(x, z, y) { let h = -1e9; this.vicini(x - .1, z - .1, x + .1, z + .1, o => { if (o.y1 > y + .4 || o.y1 < h || o.cavo) return; let d; if (o.k === 'c') d = Math.hypot(x - o.x, z - o.z) < o.r; else if (o.k === 's') { const t = (x - o.x1) * o.dx + (z - o.z1) * o.dz, q = Math.abs(-(x - o.x1) * o.dz + (z - o.z1) * o.dx); d = t > -.05 && t < o.l + .05 && q < o.r + .1; } else { const ax = x - o.x, az = z - o.z; d = Math.abs(ax * o.ux + az * o.uz) < o.a && Math.abs(-ax * o.uz + az * o.ux) < o.b; } if (d) h = o.y1; }); return h; }
}
