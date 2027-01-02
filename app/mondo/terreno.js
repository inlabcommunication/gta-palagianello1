// Il terreno vero: quote, tipi di suolo, pezzi di strada e marciapiede. Tutto (disegno, ruote, piedi, urti) usa la stessa funzione di quota.
import * as THREE from 'three';
import { pacco, vettori } from '../motore/caricatore.js';
import { S as ST } from './strati.js'; import { tinta } from './vera.js'; import { QUOTE } from './veri/indice.js';
export const LATO = 120; // lato di un pezzo di mondo
const PX = .25, NR = LATO / PX; // mappa dei tipi di suolo: un punto ogni 25 cm
// strato e tinta di ogni tipo di suolo
const VESTE = { asfalto: [ST.asfalto, .7, .64, .55] /* grigio consumato: misurato su 78 foto a piedi (le foto sono molto piu' scure del vecchio .92-1.23) */, basole: [ST.basole, .82, .81, .795], cordolo: [ST.cordolo, 1.02, .97, .86] /* crema, come nelle foto 6688-6730 */, marciapiede: [ST.marciapiede, 1.13, 1.06, .93], piazza: [ST.basole, .87, .855, .84], vialetto: [ST.cotto, .98, .95, .92], sterrato: [ST.terra, 1.1, 1.05, .98], campo: [ST.erba, 1, 1, 1], prato: [ST.erba, 1, 1, .95], cemento: [ST.cemento, 1.05, 1.02, .96], orto: [ST.terra, 1, 1, 1], terra: [ST.terra, 1.42, 1.48, 1.5] /* piu' chiara e spenta: misurata sulle foto 94 e 108 */, erba_secca: [ST.erba_secca, 1.05, 1.02, .95], bordo: [ST.cordolo, .62, .61, .58],
  mattonelle: [ST.marciapiede, 2, 2, 2] /* mattonelle chiare del corso: la tinta della scheda e' il colore che si vede (foto 49, 53, 57) */, doghe: [ST.lamiera, 1, 1, 1] /* tavole di legno: scanalature strette, tinta dalla scheda */, lastre: [ST.lastre ?? ST.basole, 1, 1, 1], lastre_chiare: [ST.lastre ?? ST.basole, 1.6, 1.6, 1.6], masselli: [ST.masselli ?? ST.basole, 1, 1, 1], mattoncini: [ST.mattoncini ?? ST.cotto, 1, 1, 1], cubetti: [ST.cubetti ?? ST.basole, 1, 1, 1], ghiaia: [ST.ghiaia, 1, 1, 1], terra_rossa: [ST.terra_rossa, 1, 1, 1], rosso: [ST.asfalto, 1.5, .72, .62], secca: [ST.erba_secca, 1.12, 1.2, 1.5] /* erba secca meno gialla, come dall'alto */, gomma_verde: [ST.asfalto, .5, 1.3, .88] };
const GUAD = { mattonelle: 2.6, lastre_chiare: 1.6, terra: 1.3 }; // foto scure di partenza: quanto schiarirle perche' la tinta della scheda sia quella che si vede
/** le schede cambiano l'abito del suolo, non la natura: 'piazza@lastre#e8e0d0' resta una piazza (rialzata, ci si cammina) vestita di lastre di quel colore */
const nudo = c => c.split('@')[0], veste = c => { const [b, v] = c.split('@'); if (!v) return VESTE[b]; const [m, h] = v.split('#'), V = VESTE[m] || VESTE[b]; return h ? [V[0], ...tinta('#' + h).map(q => q * (GUAD[m] || 1))] : V; };
// avanzi di asfalto dentro il lastricato della piazza: si vestono come il resto [x0,z0,x1,z1]
const TOPPE = [[-217.6, -226.3, -212.9, -215.7], [-212.1, -231, -210.1, -229.5], [-187, -232.1, -172.9, -230.4]], inToppa = (x, z) => TOPPE.some(t => x > t[0] && x < t[2] && z > t[1] && z < t[3]);
export async function creaTerreno() {
  const scale = new Map(); // scalini delle porte, per caselle
  const [pt, ps] = await Promise.all([pacco('mondo/terreno'), pacco('mondo/suolo')]), [vt, vs] = await Promise.all([vettori(pt), vettori(ps)]);
  const { x0: X0, z0: Z0, passo: S, nx: NX, nz: NZ } = pt.meta, H = new Float32Array(NX * NZ);
  for (let j = 0, c0 = 0; j < NZ; j++) { c0 += vt.H[j * NX]; let h = c0; H[j * NX] = h / 100; for (let i = 1; i < NX; i++) { h += vt.H[j * NX + i]; H[j * NX + i] = h / 100; } }
  for (const q of QUOTE) q.righe.forEach((R, j) => R.forEach((h, i) => { if (h !== null) H[((q.z - Z0) / S + j) * NX + (q.x - X0) / S + i] = h; })); // dislivelli visti nelle foto
  const natura = vt.natura, M = ps.meta, NC = M.nc, tab = new Map(M.pezzi.map(p => [p[0], p])), CL = M.classi, NU = CL.map(nudo), VE = CL.map(veste), RIAL = new Set(NU.map((c, i) => ['cordolo', 'marciapiede', 'piazza'].includes(c) ? i : -1)), RI = M.rialzo;
  const T = {
    H, X0, Z0, S, NX, NZ, NC, classi: CL, rialzo: RI, ponti: [],
    /** quota del terreno nudo (m) */
    quota(x, z) {
      let fx = (x - X0) / S, fz = (z - Z0) / S; fx = fx < 0 ? 0 : fx > NX - 1.001 ? NX - 1.001 : fx; fz = fz < 0 ? 0 : fz > NZ - 1.001 ? NZ - 1.001 : fz;
      const i = fx | 0, j = fz | 0, u = fx - i, w = fz - j, k = j * NX + i, a = H[k], d = H[k + NX + 1];
      return u > w ? a + (H[k + 1] - a) * u + (d - H[k + 1]) * w : a + (H[k + NX] - a) * w + (d - H[k + NX]) * u;
    },
    normale(x, z, out = new THREE.Vector3(), e = 1) { const q = T.quota; return out.set((q(x - e, z) - q(x + e, z)) / (2 * e), 1, (q(x, z - e) - q(x, z + e)) / (2 * e)).normalize(); },
    /** tipo di suolo (nome) */
    tipo(x, z) { const c = indice(x, z); return c ? NU[c - 1] : 'natura'; },
    /** quota calpestabile: terreno + marciapiede */
    suolo(x, z) { const c = indice(x, z); return T.quota(x, z) + (c && RIAL.has(c - 1) ? RI : 0); },
    /** come suolo, ma conta anche ponti e solai: il piano piu alto sotto y+gradino */
    altezza(x, z, y = 1e9, gradino = .55) { let h = T.suolo(x, z); for (const p of T.ponti) { if (x < p.x0 || x > p.x1 || z < p.z0 || z > p.z1) continue; const q = p.alto(x, z); if (q !== null && q > h && q <= y + (p.scalino > gradino && gradino >= .5 ? p.scalino : gradino)) h = q; } const l = scale.get(Math.floor(x / 4) * 4096 + Math.floor(z / 4)); if (l) for (const { q, w } of l) { const X = x - q.x, Z = z - q.z, d = X * w.nx + Z * w.nz, s = X * w.dx + Z * w.dz; if (d < -.2 || d >= .3 * q.k || Math.abs(s) > q.a) continue; const a = q.g + q.h * (q.k - Math.floor(Math.max(0, d) / .3)) / q.k; if (a > h && a <= y + gradino) h = a; } return h; },
    scalini: () => [...scale.values()].flat(),
    /** scalini davanti a una porta (case.js), messi per caselle di 4 metri */
    gradino(q, w) { const o = { q, w }, r = Math.max(q.a, .3 * q.k), V = new Set(); for (const a of [-r, 0, r]) for (const b of [-r, 0, r]) V.add(Math.floor((q.x + a) / 4) * 4096 + Math.floor((q.z + b) / 4)); for (const k of V) { let l = scale.get(k); if (!l) scale.set(k, l = []); l.push(o); } },
    natura(x, z) { const i = Math.round((x - X0) / S), j = Math.round((z - Z0) / S); return i < 0 || j < 0 || i >= NX || j >= NZ ? 0 : natura[j * NX + i]; }, classiNatura: pt.meta.classi,
    pezzoDi: (x, z) => Math.floor((z - Z0) / LATO) * NC + Math.floor((x - X0) / LATO), righe: M.nr,
    origine: id => [X0 + (id % NC) * LATO, Z0 + Math.floor(id / NC) * LATO], geometria, triangoli, RIAL
  };
  // --- mappe dei tipi di suolo, fatte quando servono
  // all'avvio si gira tutto il paese piu' volte: le mappe gia' fatte si tengono arrotolate (righe di punti uguali) e si srotolano, invece di rifarle da capo. Cominciato il gioco si buttano
  let stretti = new Map(); T.finitoAvvio = () => { stretti = null; };
  function stringi(m) { let n = 0; for (let i = 1; i < m.length; i++) if (m[i] !== m[i - 1]) n++; const fine = new Uint32Array(n + 1), v = new Uint8Array(n + 1); let k = 0; for (let i = 1; i < m.length; i++) if (m[i] !== m[i - 1]) { fine[k] = i; v[k++] = m[i - 1]; } fine[k] = m.length; v[k] = m[m.length - 1]; return { fine, v }; }
  function allarga({ fine, v }) { const m = new Uint8Array(NR * NR); let da = 0; for (let k = 0; k < v.length; k++) { if (v[k]) m.fill(v[k], da, fine[k]); da = fine[k]; } return m; }
  const mappe = new Map(); let ultimoId = -1, ultima = null;
  function indice(x, z) {
    const cx = Math.floor((x - X0) / LATO), cz = Math.floor((z - Z0) / LATO); if (cx < 0 || cz < 0 || cx >= NC || cz >= M.nr) return 0; const id = cz * NC + cx;
    if (id !== ultimoId) { ultimoId = id; ultima = mappe.get(id); if (ultima === undefined) { ultima = stretti?.has(id) ? allarga(stretti.get(id)) : raster(id); mappe.set(id, ultima); if (mappe.size > 90) { const v = mappe.keys().next().value, m = mappe.get(v); if (m && stretti && !stretti.has(v)) stretti.set(v, stringi(m)); mappe.delete(v); } } }
    if (!ultima) return 0; const px = ((x - X0) - cx * LATO) / PX | 0, pz = ((z - Z0) - cz * LATO) / PX | 0; return ultima[pz * NR + px];
  }
  const sciolti = new Map();
  function pezzo(id) { // vertici e indici del pezzo, in chiaro
    let r = sciolti.get(id); if (r) return r; const p = tab.get(id); if (!p) return null; const [, v0, nv, i0, ni, fasce] = p, x = new Float32Array(nv), z = new Float32Array(nv), ix = new Uint16Array(ni); let a = 0, b = 0, c = 0;
    for (let i = 0; i < nv; i++) { a = (a + vs.x[v0 + i]) & 65535; b = (b + vs.z[v0 + i]) & 65535; x[i] = a * M.scala; z[i] = b * M.scala; } for (let i = 0; i < ni; i++) { c = (c + vs.i[i0 + i]) & 65535; ix[i] = c; }
    r = { x, z, y: vs.y.subarray(v0, v0 + nv), ix, fasce }; sciolti.set(id, r); if (sciolti.size > 60) sciolti.delete(sciolti.keys().next().value); return r;
  }
  function raster(id) {
    const p = pezzo(id); if (!p) return null; const m = new Uint8Array(NR * NR), { x, z, ix } = p, BO = CL.indexOf('bordo'), NA = CL.indexOf('natura'), AS = CL.indexOf('asfalto'), BA = CL.indexOf('basole'), [x0p, z0p] = T.origine(id);
    for (const [k, s, n] of p.fasce) { if (k === BO || k === NA) continue; for (let t = s; t < s + n; t += 3) {
      const a = ix[t], b = ix[t + 1], c = ix[t + 2], ax = x[a] / PX, az = z[a] / PX, bx = x[b] / PX, bz = z[b] / PX, cx = x[c] / PX, cz = z[c] / PX, x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(NR - 1, Math.ceil(Math.max(ax, bx, cx))), z0 = Math.max(0, Math.floor(Math.min(az, bz, cz))), z1 = Math.min(NR - 1, Math.ceil(Math.max(az, bz, cz)));
      const D = (bx - ax) * (cz - az) - (bz - az) * (cx - ax); if (Math.abs(D) < 1e-9) continue; const s1 = D > 0 ? 1 : -1;
      // per ogni riga si calcola dove comincia e dove finisce il triangolo (con un punto di margine), e solo li' si guarda: stesso risultato, molto meno lavoro
      const u0 = s1 * (bz - az), u1_ = s1 * (cz - bz), u2 = s1 * (az - cz), toppe = k === AS;
      for (let j = z0; j <= z1; j++) { const Z = j + .5, w0 = s1 * (bx - ax) * (Z - az), w1 = s1 * (cx - bx) * (Z - bz), w2 = s1 * (ax - cx) * (Z - cz); let lo = x0, hi = x1;
        if (u0 > 1e-9) hi = Math.min(hi, Math.ceil(ax + (w0 + .01) / u0)); else if (u0 < -1e-9) lo = Math.max(lo, Math.floor(ax + (w0 + .01) / u0) - 1); if (u1_ > 1e-9) hi = Math.min(hi, Math.ceil(bx + (w1 + .01) / u1_)); else if (u1_ < -1e-9) lo = Math.max(lo, Math.floor(bx + (w1 + .01) / u1_) - 1); if (u2 > 1e-9) hi = Math.min(hi, Math.ceil(cx + (w2 + .01) / u2)); else if (u2 < -1e-9) lo = Math.max(lo, Math.floor(cx + (w2 + .01) / u2) - 1);
        for (let i = lo; i <= hi; i++) { const X = i + .5; if (s1 * ((bx - ax) * (Z - az) - (bz - az) * (X - ax)) >= -.01 && s1 * ((cx - bx) * (Z - bz) - (cz - bz) * (X - bx)) >= -.01 && s1 * ((ax - cx) * (Z - cz) - (az - cz) * (X - cx)) >= -.01) m[j * NR + i] = (toppe && inToppa(x0p + i * PX, z0p + j * PX) ? BA : k) + 1; } }
    } } return m;
  }
  // pesi della terra di campagna in ogni nodo della maglia: [terra rossa, roccia, erba, terra chiara/ghiaia]; il resto e' erba secca
  const PESI = { incolto: [.12, .04, .1, .12], uliveto: [.62, .02, .06, .1], vigneto: [.66, 0, .1, .06], frutteto: [.3, 0, .5, .05], seminativo: [.5, 0, .02, .3], macchia: [.1, .25, .3, .1], bosco: [.12, .1, .4, .12], pineta: [.3, .05, .1, .3], roccia: [.04, .8, .05, .04], cava: [0, .55, 0, .45] }, PN = pt.meta.classi.map(k => PESI[k]);
  const caso = (i, j) => { const s = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return s - Math.floor(s); };
  function pesi(x, z, out, o) { // media dei nodi vicini con un po' di disordine
    const fx = (x - X0) / S, fz = (z - Z0) / S, i = Math.min(NX - 2, Math.max(0, fx | 0)), j = Math.min(NZ - 2, Math.max(0, fz | 0)), u = fx - i, w = fz - j; for (let c = 0; c < 4; c++) out[o + c] = 0;
    for (const [a, b, q] of [[0, 0, (1 - u) * (1 - w)], [1, 0, u * (1 - w)], [0, 1, (1 - u) * w], [1, 1, u * w]]) { if (q < .002) continue; const P = PN[natura[(j + b) * NX + i + a]], r = .75 + .5 * caso(i + a, j + b); for (let c = 0; c < 4; c++) out[o + c] += Math.min(1, P[c] * (c === 2 ? 2 - r * 1.1 : r)) * q; }
  }
  const nV = new THREE.Vector3();
  /** Geometria di un pezzo di suolo. attributi: position, normal, uv (metri), strato, tinta (rgb), pesi (vec4, solo campagna) */
  function geometria(id, { naturale = true } = {}) {
    const [ox, oz] = T.origine(id), p = pezzo(id), cx = id % NC, cz = Math.floor(id / NC), c0 = LATO / S; if (cx < 0 || cx >= NC || cz < 0 || cz >= M.nr) return null;
    const celle = []; if (naturale) for (let j = cz * c0; j < Math.min(NZ - 1, (cz + 1) * c0); j++) for (let i = cx * c0; i < Math.min(NX - 1, (cx + 1) * c0); i++) if (!vs.toccata[j * (NX - 1) + i]) celle.push(i, j);
    const nodi = new Map(); for (let k = 0; k < celle.length; k += 2) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const q = (celle[k + 1] + b) * NX + celle[k] + a; if (!nodi.has(q)) nodi.set(q, nodi.size); }
    const n1 = p ? p.x.length : 0, n = n1 + nodi.size, ni = (p ? p.ix.length : 0) + celle.length * 3; if (!n) return null;
    const pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), uv = new Float32Array(n * 2), str = new Float32Array(n), tin = new Uint8Array(n * 4), pes = new Uint8Array(n * 4), ix = n > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), pw = new Float32Array(4); let q = 0;
    const metti = (v, x, z, dy) => { pos[v * 3] = x - ox; pos[v * 3 + 1] = T.quota(x, z) + dy; pos[v * 3 + 2] = z - oz; uv[v * 2] = x - ox; uv[v * 2 + 1] = z - oz; };
    if (p) {
      ix.set(p.ix); q = p.ix.length;
      for (const [k, s, cnt] of p.fasce) {
        const nome = NU[k], V = VE[k];
        if (nome === 'bordo') { for (let t = s; t < s + cnt; t += 6) { const a = p.ix[t], b = p.ix[t + 1], c = p.ix[t + 2], d = p.ix[t + 5], dx = p.x[b] - p.x[a], dz = p.z[b] - p.z[a], l = Math.hypot(dx, dz) || 1; let e = 0; for (const v of [a, b, c, d]) { metti(v, ox + p.x[v], oz + p.z[v], p.y[v] / 100); nor[v * 4] = dz / l * 127; nor[v * 4 + 2] = -dx / l * 127; uv[v * 2] = (Math.abs(dx) > Math.abs(dz) ? p.x[v] : p.z[v]); uv[v * 2 + 1] = p.y[v] / 100; str[v] = V[0]; tin[v * 4] = V[1] * 200 * (e < 2 ? .72 : 1); tin[v * 4 + 1] = V[2] * 200 * (e < 2 ? .72 : 1); tin[v * 4 + 2] = V[3] * 200 * (e < 2 ? .72 : 1); e++; } for (const w of [t, t + 3]) { const v = ix[w + 1]; ix[w + 1] = ix[w + 2]; ix[w + 2] = v; } } /* faccia verso la strada */ continue; }
        for (let t = s; t < s + cnt; t++) { const v = p.ix[t]; if (nor[v * 4 + 1]) continue; const x = ox + p.x[v], z = oz + p.z[v]; metti(v, x, z, p.y[v] / 100); T.normale(x, z, nV); nor[v * 4] = nV.x * 127; nor[v * 4 + 1] = nV.y * 127; nor[v * 4 + 2] = nV.z * 127;
          if (nome === 'natura' || CL[k] === 'orto') { str[v] = -1; tin[v * 4] = tin[v * 4 + 1] = tin[v * 4 + 2] = 200; pesi(x, z, pw, 0); for (let c = 0; c < 4; c++) pes[v * 4 + c] = pw[c] * 255; } else { const W = nome === 'asfalto' && inToppa(x, z) ? VESTE.basole : V; str[v] = W[0]; const g = Math.min(2, Math.max(1, Math.max(W[1], W[2], W[3]) / 1.275)); tin[v * 4 + 3] = (g - 1) * 255; for (let c = 0; c < 3; c++) tin[v * 4 + c] = Math.min(255, W[1 + c] * 200 / g); } }
      }
    }
    for (const [k, v0] of nodi) { const v = n1 + v0, i = k % NX, j = k / NX | 0, x = X0 + i * S, z = Z0 + j * S; metti(v, x, z, 0); T.normale(x, z, nV, 5); nor[v * 4] = nV.x * 127; nor[v * 4 + 1] = nV.y * 127; nor[v * 4 + 2] = nV.z * 127; str[v] = -1; tin[v * 4] = tin[v * 4 + 1] = tin[v * 4 + 2] = 200; pesi(x, z, pw, 0); for (let c = 0; c < 4; c++) pes[v * 4 + c] = pw[c] * 255; }
    for (let k = 0; k < celle.length; k += 2) { const a = celle[k + 1] * NX + celle[k], A = n1 + nodi.get(a), B = n1 + nodi.get(a + 1), C = n1 + nodi.get(a + NX), D = n1 + nodi.get(a + NX + 1); ix[q++] = A; ix[q++] = C; ix[q++] = D; ix[q++] = A; ix[q++] = D; ix[q++] = B; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('strato', new THREE.BufferAttribute(str, 1)); g.setAttribute('tinta', new THREE.BufferAttribute(tin, 4, true)); g.setAttribute('pesi', new THREE.BufferAttribute(pes, 4, true)); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
  }
  /** triangoli del pezzo per la fisica: {v:Float32Array (coordinate mondo), i:Uint32Array} */
  function triangoli(id) { const g = geometria(id); if (!g) return null; const [ox, oz] = T.origine(id), v = g.attributes.position.array.slice(); for (let i = 0; i < v.length; i += 3) { v[i] += ox; v[i + 2] += oz; } const r = { v, i: Uint32Array.from(g.index.array) }; g.dispose(); return r; }
  return T;
}
