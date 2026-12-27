// I fili della luce: lungo le facciate del centro, da una casa all'altra sopra la strada, e fra i pali di campagna. Nastri sottili nella stessa tela delle case: nessun disegno in piu'.
import * as THREE from 'three';
import { S as ST } from './strati.js';
const NERO = [.13, .13, .14], caso = n => { const s = Math.sin(n * 91.7 + 13.1) * 43758.5453; return s - Math.floor(s); };
/** nastro visibile dai due lati, da A a B [x,y,z], con la pancia p (m) e largo l */
function nastro(t, A, B, p, l, ox, oz, n = 8) {
  const dx = B[0] - A[0], dz = B[2] - A[2], L = Math.hypot(dx, dz) || 1, nx = -dz / L, nz = dx / L, a = [], b = [];
  for (let i = 0; i <= n; i++) { const k = i / n, x = A[0] + dx * k - ox, z = A[2] + dz * k - oz, y = A[1] + (B[1] - A[1]) * k - p * 4 * k * (1 - k), V = (yy, s) => t.punto(x, yy, z, nx * s, 0, nz * s, k * L, 0, ST.guaina, NERO, 200); a.push(V(y - l / 2, 1), V(y + l / 2, 1)); b.push(V(y - l / 2, -1), V(y + l / 2, -1)); }
  for (let i = 0; i < n; i++) { const q = i * 2; t.quad(a[q], a[q + 2], a[q + 3], a[q + 1]); t.quad(b[q + 2], b[q], b[q + 1], b[q + 3]); }
}
/** fili fissati al muro sotto il primo solaio e una discesa verso il contatore */
export function filiMuro(t, c, ox, oz) {
  const u = c.u; if ((c.stile !== 'antico' && c.stile !== 'anni50') || u.piani < 1 || u.vera?.fili === 0 /* nelle foto i fili non ci sono */ || caso(u.id) < .3) return;
  for (const w of c.pareti) {
    if (w.k !== 3 || w.L < 3 || w.fori.some(f => f.locale)) continue; const alto = u.y + u.pt - .3, cima = w.fori.filter(f => f.y < alto - .4).reduce((m, f) => Math.max(m, f.y + f.h + .28), 0), y = Math.max(alto, cima); if (y > c.gronda - .4 || w.fori.some(f => f.y < y + .05 && f.y + f.h > y - .12)) continue;
    const P = (x, yy, o = .05) => [w.x + w.dx * x + w.nx * o, yy, w.z + w.dz * x + w.nz * o], n = Math.max(1, Math.round(w.L / 2.6)); for (const [dy, l] of [[0, .032], [-.07, .02]]) for (let i = 0; i < n; i++) nastro(t, P(w.L * i / n, y + dy), P(w.L * (i + 1) / n, y + dy), .035 + .03 * caso(u.id + i + dy), l, ox, oz, 2);
  }
}
/** un filo da questa casa a quella di fronte, sopra la strada. vicini = case dei pezzi attorno */
export function filiStrada(t, c, vicini, T, ox, oz) {
  const u = c.u; if ((c.stile !== 'antico' && c.stile !== 'anni50') || caso(u.id * 3.1) < .62) return;
  const w = c.pareti.filter(w => w.k === 3 && w.L > 3.4 && !w.fori.some(f => f.locale)).sort((a, b) => b.L - a.L)[0]; if (!w) return; const x = w.L * (.12 + .76 * caso(u.id * 7.7)), X = w.x + w.dx * x, Z = w.z + w.dz * x; let meglio = null;
  for (const d of vicini) { if (d === c || Math.abs(d.u.cx - X) > 40 || Math.abs(d.u.cz - Z) > 40) continue; for (const v of d.pareti) {
    const den = w.nx * v.dz - w.nz * v.dx; if (Math.abs(den) < .3 || v.nx * w.nx + v.nz * w.nz > -.6) continue; const ax = v.x - X, az = v.z - Z, s = (ax * v.dz - az * v.dx) / den, q = (ax * w.nz - az * w.nx) / den; if (s < 3.4 || s > 13 || q < .1 || q > v.L - .1) continue; if (!meglio || s < meglio.s) meglio = { s, q, v, d }; } }
  if (!meglio || meglio.v.k !== 3 || meglio.v.fori.some(f => f.locale)) return; const d = meglio.d, a = c.gronda - .5, b = Math.min(d.gronda - .5, a + 1.6), y1 = Math.min(a, b + 1.6), suolo = T.suolo(X + w.nx * meglio.s / 2, Z + w.nz * meglio.s / 2); if (Math.min(y1, b) - suolo < 5) return; /* mai ad altezza di camion */
  const A = [X + w.nx * .03, y1, Z + w.nz * .03], B = [X + w.nx * (meglio.s - .03), b, Z + w.nz * (meglio.s - .03)]; nastro(t, A, B, .22 + meglio.s * .018, .035, ox, oz); if (caso(u.id * 5.3) < .5) nastro(t, [A[0], A[1] - .1, A[2]], [B[0], B[1] - .16, B[2]], .3 + meglio.s * .02, .022, ox, oz);
}
/** cavi fra pali vicini della stessa strada: cose = Map(pezzo -> oggetti); ritorna Map(pezzo -> [[A,B]]) */
export function filiPali(cose, attacchi, T) {
  const per = new Map(), tratti = new Map(); for (const l of cose.values()) for (const o of l) if (o.n === 'palo_cemento' && o.arco !== undefined) (per.get(o.arco) || per.set(o.arco, []).get(o.arco)).push(o);
  const W = (o, p) => [o.x + Math.cos(o.r) * p[0] + Math.sin(o.r) * p[2], o.y + p[1], o.z - Math.sin(o.r) * p[0] + Math.cos(o.r) * p[2]];
  for (const l of per.values()) { l.sort((a, b) => a.d - b.d); for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i]; if (b.d - a.d > 90) continue; const id = T.pezzoDi((a.x + b.x) / 2, (a.z + b.z) / 2); let q = tratti.get(id); if (!q) tratti.set(id, q = []); for (const p of attacchi || []) q.push([W(a, p), W(b, p)]); } } return tratti;
}
/** tutti i fili lontani dalle case (pali di campagna e linea aerea del treno) in un disegno solo: righe vere, che da lontano restano intere invece di spezzettarsi */
export function filiSottili(tratti, F) {
  const v = [], arco = (A, B, p, n) => { let a = A; for (let i = 1; i <= n; i++) { const k = i / n, b = [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k - p * 4 * k * (1 - k), A[2] + (B[2] - A[2]) * k]; v.push(...a, ...b); a = b; } };
  for (const l of tratti.values()) for (const [A, B] of l) arco(A, B, .35 + Math.hypot(B[0] - A[0], B[2] - A[2]) * .012, 6);
  if (F) { const a = {}, P = (s, l, h) => { F.punto(s, a); return [a.x + a.dz * l, a.y + h, a.z - a.dx * l]; }; for (let s = 20; s < F.l - 50; s += 50) for (const l of [-2.1, 2.1]) { arco(P(s, l, 5.74), P(s + 50, l, 5.74), 0, 1); arco(P(s, l, 6.72), P(s + 50, l, 6.72), .75, 6); for (const k of [.2, .4, .6, .8]) v.push(...P(s + 50 * k, l, 5.74), ...P(s + 50 * k, l, 6.72 - .75 * 4 * k * (1 - k))); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); const m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#2b2c30', transparent: true, opacity: .62 })); m.frustumCulled = false; m.matrixAutoUpdate = false; m.name = 'fili'; return m;
}
