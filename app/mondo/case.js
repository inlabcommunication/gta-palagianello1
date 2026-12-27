// Costruisce le case dai dati veri: muri con i fori delle finestre, zoccoli, cornicioni, tetti, e l'elenco dei pezzi da montare.
// Funzioni pure: nessuna scena, cosi si provano anche fuori dal browser.
import * as THREE from 'three';
import { pacco, vettori } from '../motore/caricatore.js';
import { S as ST, LONTANO } from './strati.js'; import { localeDi, montaggio } from './locali.js';
import { attivitaDi, bottega } from './attivita.js'; import { abito, tinta as colora, descrivi, balcone, cornice, vano, piatta, cella, civico, INSEGNE, APERTO, MURI } from './vera.js'; // le case descritte guardando le foto vere
const lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
// colori dell'intonaco per zona del paese, presi guardando le foto vere: centro antico e Corso della Repubblica di calce bianca con qualche crema; Via Roma, il corso e i quartieri nuovi mescolano bianco, crema, giallo, ocra, arancio, salmone e rosa
const TINTE = {
  storico: ['#fbf9f4', '#f7f4ec', '#fdfbf6', '#f3eee2', '#f2e5c3', '#ebe8e1', '#f6f0e1', '#fbf8f0', '#f0dfb8', '#e2dfd8', '#faf7f0', '#f6ebd1'],
  griglia: ['#faf8f2', '#f2e0b4', '#efe7d2', '#edc79f', '#f8f5ec', '#edcdba', '#f2dea3', '#f7f3e9', '#e7c488', '#edbda7', '#f4efe2', '#eddcbd'],
  nuovo: ['#f6f2e8', '#f2ede1', '#f0d5a7', '#e3bbb4', '#f5f1e7', '#edc9a3', '#f1d9be', '#f2dca2', '#e2b29c', '#dad6cf', '#f3eee4', '#ebd4b4'],
  sud: ['#f7f3e9', '#efece4', '#f4f0e6', '#f1dcaf', '#f2d999', '#e9c798', '#e8ba9e', '#f2ede4', '#e2dac7', '#e2b0a3', '#cfdbe2', '#f6f2e8', '#edcdbe', '#ebd6b1', '#d6dcbd', '#f4efe3'],
  campagna: ['#f7f4eb', '#f4e7cf', '#efe5d1', '#f8f5ee', '#f2e0b6', '#edd4be', '#f5efe2']
};
const PERS = ['#4b3527', '#5b3f2a', '#3a2c22', '#6d4c33', '#7a3b2c', '#2f5d43', '#3f5a4c', '#5a2f24', '#83888a', '#3b5f86', '#6b5a48'].map(lin), TAPP = ['#cfcabd', '#b9b2a2', '#d9d5ca', '#8c7a63', '#a89c86'].map(lin), PORTE = ['#4a2f1e', '#5c3a24', '#2e4a3a', '#6b4630', '#3a2a20', '#7a5236', '#30464f'].map(lin);
const dado = s => { let t = (s * 2654435761) >>> 0; return () => { t = (t + 0x6D2B79F5) | 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; };
/** legge risorse/mondo/case.json -> elenco di case */
export async function leggiCase() {
  const p0 = await pacco('mondo/case'), M = p0.meta, v = await vettori(p0), N = M.n, C = M.campi, sc = M.scala, col = {}; const s16 = a => { const o = new Int32Array(a.length); let c = 0; for (let i = 0; i < a.length; i++) { c = (c + a[i]) & 65535; o[i] = c > 32767 ? c - 65536 : c; } return o; };
  C.forEach((k, i) => col[k] = s16(v.t.subarray(i * N, (i + 1) * N))); const s32 = a => { const o = new Int32Array(a.length); let c = 0; for (let i = 0; i < a.length; i++) o[i] = c += a[i]; return o; }, X = s32(v.x), Z = s32(v.z), Y = s16(v.y), out = []; let q = 0;
  for (let i = 0; i < N; i++) {
    const n = col.n[i], p = [], k = [], yb = []; let cx = 0, cz = 0; for (let j = 0; j < n; j++, q++) { p.push([X[q] * sc, Z[q] * sc]); k.push(v.k[q]); yb.push(Y[q] * sc); cx += X[q] * sc / n; cz += Z[q] * sc / n; }
    let A = 0; for (let j = 0; j < n; j++) { const a = p[j], b = p[(j + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; }
    out.push({ id: i, p, k, yb, area: Math.abs(A) / 2, giro: A > 0 ? 1 : -1, cx, cz, y: col.y[i] * sc, ymin: col.ymin[i] * sc, pt: col.pt[i] * sc, pi: col.pi[i] * sc, piani: col.piani[i], par: col.par[i] * sc, stile: M.stili[col.stile[i]], tetto: M.tetti[col.tetto[i]], zona: M.zone[col.zona[i]], tinta: col.tinta[i] / 255, princ: !!col.princ[i], via: col.via[i] });
  }
  return { case: out, vie: M.vie };
}

/** Raccoglitore di triangoli con gli attributi del materiale del paese */
export class Tela {
  constructor(n = 6000) { this.n = 0; this.m = 0; this.alloca(n); }
  alloca(n) { const v = { P: this.P, N: this.N, U: this.U, S: this.S, T: this.T, W: this.W, I: this.I }; this.max = n; this.P = new Float32Array(n * 3); this.N = new Int8Array(n * 4); this.U = new Float32Array(n * 2); this.S = new Float32Array(n); this.T = new Uint8Array(n * 4); this.W = new Uint8Array(n * 4); this.I = new Uint32Array(n * 3); if (v.P) for (const k in v) this[k].set(v[k]); }
  punto(x, y, z, nx, ny, nz, u, v, s, t, w0 = 0, w1 = 0) { if (this.n + 8 > this.max) this.alloca(this.max * 2); const i = this.n++; this.P[i * 3] = x; this.P[i * 3 + 1] = y; this.P[i * 3 + 2] = z; this.N[i * 4] = nx * 127; this.N[i * 4 + 1] = ny * 127; this.N[i * 4 + 2] = nz * 127; this.U[i * 2] = u; this.U[i * 2 + 1] = v; this.S[i] = s; this.T[i * 4] = Math.min(255, t[0] * 200); this.T[i * 4 + 1] = Math.min(255, t[1] * 200); this.T[i * 4 + 2] = Math.min(255, t[2] * 200); this.W[i * 4] = w0 < 0 ? 0 : w0 > 255 ? 255 : w0; this.W[i * 4 + 1] = w1; return i; }
  tri(a, b, c) { if (this.m + 9 > this.I.length) { const o = this.I; this.I = new Uint32Array(o.length * 2); this.I.set(o); } this.I[this.m++] = a; this.I[this.m++] = b; this.I[this.m++] = c; }
  quad(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); }
  /** geometria three; ox,oz = origine del pezzo */
  geometria() {
    const n = this.n, g = new THREE.BufferGeometry(); if (!n) return null; g.setAttribute('position', new THREE.BufferAttribute(this.P.slice(0, n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.N.slice(0, n * 4), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(this.U.slice(0, n * 2), 2)); g.setAttribute('strato', new THREE.BufferAttribute(this.S.slice(0, n), 1)); g.setAttribute('tinta', new THREE.BufferAttribute(this.T.slice(0, n * 4), 4, true)); g.setAttribute('pesi', new THREE.BufferAttribute(this.W.slice(0, n * 4), 4, true));
    g.setIndex(new THREE.BufferAttribute(n > 65535 ? this.I.slice(0, this.m) : Uint16Array.from(this.I.subarray(0, this.m)), 1)); g.computeBoundingBox(); g.computeBoundingSphere(); return g;
  }
}
const UNO = [1, 1, 1], PIETRA = [1.06, 1.02, .95];
/** Decide com'e' fatta una casa: pareti, fori, pezzi. M = meta.moduli del kit, T = terreno. Il risultato vale sia da vicino che da lontano. */
export function progetta(u, M, T, pronti = {}) {
  const r = dado(u.id + 11), casuale = (a, b) => a + (b - a) * r(), scegli = l => l[r() * l.length | 0], pareti = [], pezzi = [], n = u.p.length, st = u.stile, povera = ['baracca', 'tettoia', 'capannone', 'serra'].includes(st);
  const gronda = u.y + u.pt + (u.piani - 1) * u.pi, alto = gronda + u.par, pal = TINTE[u.zona] || TINTE.campagna, r2 = dado(u.id * 7 + 3) /* secondo dado: le aggiunte non cambiano le case gia' fatte */, tinta = lin(pal[Math.min(pal.length - 1, u.tinta * pal.length | 0)]);
  let strato = ST.intonaco; if (st === 'antico') strato = r() < .07 ? ST.tufo : r() < .16 ? ST.intonaco_scrostato : ST.intonaco; else if (st === 'rurale') strato = r() < .16 ? ST.pietra_secco : r() < .14 ? ST.tufo : r() < .2 ? ST.intonaco_scrostato : ST.intonaco; else if (st === 'baracca') strato = scegli([ST.cemento, ST.tufo, ST.lamiera, ST.intonaco_scrostato]); else if (st === 'tettoia' || st === 'serra') strato = ST.lamiera; else if (st === 'capannone') strato = scegli([ST.lamiera, ST.cemento]);
  let col = strato === ST.tufo ? [1.12, 1.08, 1.0] : strato === ST.pietra_secco ? [1.1, 1.06, 1] : strato === ST.lamiera ? [.95, .97, .95] : tinta, persiana = scegli(st === 'antico' || st === 'anni50' ? [PERS[0], PERS[1], PERS[4], PERS[5], PERS[2], PERS[7]] : PERS), tapp = scegli(TAPP), porta = scegli(st === 'antico' ? [PORTE[0], PORTE[2], PORTE[1], PORTE[6], PERS[0]] : PORTE);
  const V = u.vera; let sporco = povera ? 0 : st === 'antico' ? (r2() < .65 ? .12 + .45 * r2() : .05) : r2() < .4 ? .08 + .22 * r2() : 0; if (V) { const A = abito(V, { s: strato, col, sporco: st === 'antico' ? .25 : .1 }); strato = A.s; col = A.col; sporco = A.sporco; persiana = colora(V.persiana, persiana); tapp = colora(V.tapp, tapp); porta = colora(V.porta, porta); }
  for (let j = 0; j < n; j++) {
    if (!u.k[j]) continue; let a = u.p[j], b = u.p[(j + 1) % n]; if (u.giro > 0) [a, b] = [b, a]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .06) continue; const dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L;
    pareti.push({ x: a[0], z: a[1], dx, dz, nx: -dz, nz: dx, L, y0: u.yb[j], y1: alto, k: u.k[j], fori: [], j, ga: T.suolo(a[0] - dz * .3, a[1] + dx * .3), gb: T.suolo(b[0] - dz * .3, b[1] + dx * .3), D: V?.muri?.[j] });
  }
  const casa = { u, pareti, pezzi, strato, col, gronda, alto, tetto: u.tetto, stile: st, zoccolo: 0, marca: false, cornice: 0, cantonali: false, sporco, tinte: { persiana, tapp, porta }, porta: null, r: r(), pluviale: -1, manto: scegli([ST.guaina, ST.cemento, ST.cotto, ST.cemento]) };
  if ((povera && !V) || !pareti.length) { if (st === 'capannone' || st === 'baracca') { const w = pareti.filter(w => w.k > 1).sort((a, b) => b.k - a.k || b.L - a.L)[0]; if (w && w.L > 3.2 && u.pt > 2.75) { const m = st === 'capannone' ? 'saracinesca' : 'garage'; foro(w, m, w.L / 2, base(w, w.L / 2, 1), porta); } } return casa; }
  function base(w, x, stradale) { const g = T.suolo(w.x + w.dx * x + w.nx * .35, w.z + w.dz * x + w.nz * .35); return stradale || g > u.y ? g + .015 : u.y - g < .07 ? g + .015 : u.y; }
  function foro(w, m, x, y, t, o = {}) { const [l, h] = M[m].foro; w.fori.push({ x, y, l, h }); pezzi.push({ m, w, x, y, z: 0, t: t || UNO, foro: true, ...o }); return y; }
  function pezzo(w, m, x, y, z = 0, t = UNO, o = {}) { pezzi.push({ m, w, x, y, z, t, ...o }); }
  const strade = pareti.filter(w => w.k === 3 && w.L > 1.55), campagna = u.zona === 'campagna', fronti = strade.length ? strade : pareti.filter(w => w.k === 2 && w.L > 2.4), prin = [...fronti].sort((a, b) => b.L - a.L)[0], nobile = st === 'antico' || st === 'anni50';
  casa.zoccolo = nobile ? (r() < .72 ? casuale(.5, .85) : 0) : st === 'moderno' && r() < .4 ? .5 : 0; casa.marca = nobile && u.piani > 1 && r() < .6; casa.cornice = u.tetto === 'coppi' ? .5 : st === 'antico' ? 1 : st === 'anni50' ? (r() < .7 ? 1 : .5) : .35; casa.cantonali = st === 'antico' && strato !== ST.pietra_secco && r() < .5;
  if (V) { if (V.zoccolo !== undefined) casa.zoccolo = V.zoccolo; if (V.marca !== undefined) casa.marca = V.marca; if (V.cornicione !== undefined) casa.cornice = V.cornicione; casa.cantonali = V.cantonali || false; }
  const loc = localeDi(u); /** un foro solo, lo riempie la facciata del cliente */ const vetrinaVera = w => { const m = casa.locale = montaggio(loc.n, w, T); if (pronti[loc.n]) w.fori.push({ x: loc.x ?? w.L / 2, y: m.y, l: loc.l, h: loc.h, locale: 1 }); casa.porta = { x: m.davanti.x, z: m.davanti.z, y: m.y, r: m.r }; casa.negozio = loc.insegna; };
  // --- muri descritti dalle foto: si montano come dice la scheda, gli altri a caso con gli stessi colori
  if (V) for (const w of pareti) if (w.D) { if (loc && w.j === loc.muro) vetrinaVera(w); descrivi(w, { u, V, M, casa, pezzi, base }); }
  const negozio = false && !loc && u.princ /* spenti: le botteghe inventate hanno lasciato il posto a quelle vere di attivita.js */ && u.piani > 0 && r() < (u.zona === 'campagna' ? 0 : .42) && u.pt > 3.25, tipoCol = [];
  for (const w of fronti) {
    if (w.D || (V && V.auto === false)) { if (!w.D && loc && w.j === loc.muro) vetrinaVera(w); continue; }
    const princ = w === prin, passo = nobile ? 3.05 : 3.3, mg = w.L > 4 ? .4 : .15; let nb = Math.max(1, Math.round((w.L - 2 * mg) / passo)); while (nb > 1 && (w.L - 2 * mg) / nb < 2.35) nb--; const c = (w.L - 2 * mg) / nb, X = i => mg + c * (i + .5), terra = Array(nb).fill(null), H0 = u.pt;
    // --- piano terra (se qui c'e' il locale di un cliente: un foro solo, lo riempie la sua facciata)
    if (loc && w.j === loc.muro) vetrinaVera(w);
    const vuoto = loc && w.j === loc.muro;
    const larga = m => M[m].spazio[0] <= c + .12 && M[m].foro[1] + M[m].foro[2] < H0 - .22;
    if (negozio && (princ || r() < .5)) { const v = larga('vetrina') ? 'vetrina' : null, k = r() * nb | 0; for (let i = 0; i < nb; i++) { if (i === k && larga('vetrina_porta')) terra[i] = 'vetrina_porta'; else if (v && Math.abs(i - k) === 1 && r() < .85) terra[i] = 'vetrina'; else if (r() < .3 && larga('saracinesca')) terra[i] = 'saracinesca'; } if (nb === 1 && w.L > 4.55) { terra[0] = 'coppia'; } }
    if (vuoto) terra.fill(null); else if (princ || (r() < .22 && nb > 1)) { const lib = terra.map((t, i) => t ? -1 : i).filter(i => i >= 0); if (lib.length) { const i = nobile ? lib[lib.length >> 1] : scegli(lib), op = st === 'antico' ? ['portone_arco', 'portone_arco', 'portone_legno', 'portoncino_verde'] : st === 'anni50' ? ['portone_legno', 'portone_legno', 'portone_arco', 'portoncino_verde'] : ['portone_legno', 'porta_vetro', 'porta_vetro', 'portone_legno'], v = op.filter(larga); terra[i] = v.length ? scegli(v) : w.L > 1.35 && H0 > 2.55 ? 'portoncino_verde' : null; if (princ && terra[i]) casa.iPorta = i; } }
    for (let i = 0; i < nb; i++) { if (terra[i] || vuoto) continue; const q = r(); if (!nobile && q < .4 && larga('garage')) terra[i] = 'garage'; else if (st === 'anni50' && q < .22 && larga('garage')) terra[i] = 'garage'; else if (q < .5 && larga('finestra_inferriata')) terra[i] = 'finestra_inferriata'; else if (q < .72 && c > 2.1) terra[i] = nobile ? (c > 2.2 && r() < .5 ? 'finestra_persiane_aperte' : 'finestra_persiane_chiuse') : 'finestra_tapparella'; else if (q < .88) terra[i] = 'finestrino'; }
    for (let i = 0; i < nb; i++) {
      const m = terra[i]; if (!m) continue; const x = X(i);
      if (m === 'coppia') { const y = base(w, x, 1); foro(w, 'vetrina', w.L / 2 - .75, y, null, { ins: 1 }); foro(w, 'vetrina_porta', w.L / 2 + 1.55, y, null, { ins: 1 }); insegna(w, w.L / 2, y); continue; }
      const d = M[m].foro[2], strad = m === 'garage' || m === 'saracinesca' || m.startsWith('vetrina'), y = d ? Math.max(u.y, base(w, x)) + (m === 'finestrino' ? Math.min(d, H0 - 1) : d + .08) : base(w, x, strad); if (y + M[m].foro[1] > u.y + H0 - .12 && !d) continue;
      const t = m === 'garage' || m === 'saracinesca' ? scegli([TAPP[1], TAPP[4], PORTE[1], PORTE[5], [.62, .64, .62]]) : m.startsWith('porto') ? porta : m === 'finestra_tapparella' ? tapp : persiana; foro(w, m, x, y, t, m.startsWith('vetrina') ? { ins: 1 } : {});
      if (m === 'vetrina') insegna(w, x, y); if (m.startsWith('port') && !casa.porta && princ) { casa.porta = { x: w.x + w.dx * x + w.nx * .5, z: w.z + w.dz * x + w.nz * .5, y, r: Math.atan2(w.nx, w.nz) }; const l = M[m].spazio[0] / 2, lato = x + l + .55 < w.L ? 1 : -1; if (r() < .6) pezzo(w, 'numero_civico', x + lato * (l + .14), y + 1.75, 0, [(1 + (u.id * 7) % 60) / 64, 0, 0]); if (r() < .4) pezzo(w, 'contatore', x - lato * (l + .32), y + .75); if (nobile && r() < (u.zona === 'storico' ? .5 : .22)) pezzo(w, 'vaso_grande', x + lato * (l + .5), base(w, x + lato * (l + .5), 1), .5); }
    }
    function insegna(w, x, y) { if (casa.insegna) return; casa.insegna = 1; const q = r() * (INSEGNE.length - 1) | 0; casa.qn = q; casa.negozio = INSEGNE[q]; const yy = Math.min(y + 2.78, u.y + H0 - .75); if (yy > y + 2.7) { if (r() < .5) pezzo(w, 'insegna', x, yy, 0, [(q + .5) / 16, 0, 0]); else { const t = scegli([[.85, .8, .68], [.32, .1, .08], [.08, .2, .12], [.75, .72, .66]]); if (H0 > 3.6) pezzo(w, 'tenda', x, yy + .35, 0, t); } } }
    // --- piani alti: ogni colonna ha il suo tipo
    const tc = []; for (let i = 0; i < nb; i++) { const q = r(); let t; if (st === 'antico') t = q < .55 ? 'bal' : 'fin'; else if (st === 'anni50') t = q < .5 ? 'bal' : 'fin'; else t = q < .48 ? 'mur' : 'fin'; if (t === 'bal' && c < 2.36) t = 'fin'; if (t === 'mur' && c < 2.84) t = 'fin'; tc.push(t); } if (princ && !tc.some(t => t !== 'fin') && c >= 2.36 && r() < .8) tc[nb >> 1] = nobile || c < 2.84 ? 'bal' : 'mur'; const balc = scegli(['balcone_ferro', 'balcone_ferro', 'balcone_fiori', 'balcone_ferro']);
    for (let f = 1; f < u.piani; f++) { const y = u.y + u.pt + (f - 1) * u.pi, hp = u.pi; for (let i = 0; i < nb; i++) {
      const x = X(i), q = r(), sopraInsegna = f === 1 && loc && w.j === loc.muro /* niente balconi davanti all'insegna di un cliente */; if (!sopraInsegna && tc[i] === 'bal' && hp > 2.6) { const m = nobile ? (q < .52 && c > 2.25 ? 'portafinestra_persiane' : q < .85 ? 'portafinestra_persiane_chiuse' : 'portafinestra') : 'portafinestra'; foro(w, m, x, y + .02, persiana, { luce: 1 }); pezzo(w, q > .8 ? 'balcone_fiori' : balc, x, y + .02); }
      else if (!sopraInsegna && tc[i] === 'mur' && hp > 2.6) { foro(w, 'portafinestra', x, y + .02, null, { luce: 1 }); pezzo(w, st === 'anni70' && q < .25 && c > 3.95 ? 'balcone_ferro_lungo' : 'balcone_muratura', x, y + .02); }
      else { const m = nobile ? (q < .4 && c > 2.1 ? 'finestra_persiane_aperte' : q < .8 ? 'finestra_persiane_chiuse' : 'finestra') : q < .78 ? 'finestra_tapparella' : q < .9 ? 'finestra' : 'finestrino'; if (hp > 2.55) foro(w, m, x, y + M[m].foro[2], m === 'finestra_tapparella' ? tapp : persiana, { luce: 1 }); if (!nobile && r() < .16 && c > 2.9) pezzo(w, 'condizionatore', x + c / 2 - .15, y + .55); if ((((u.zona !== 'nuovo' ? r() : .5) * 1e4 | 0) + u.id * 7 + i * 31 + f * 17) % 100 < (u.zona === 'storico' ? 13 : u.zona !== 'nuovo' ? 9 : 5) && c > 2.4 && m !== 'finestra_persiane_aperte' && m !== 'finestrino' && pezzi.at(-1)?.m !== 'condizionatore') pezzo(w, 'panni_stesi', x, y + 1.0); } } }
    if (princ && u.zona === 'storico' && r() < .42 && w.L > 4) pezzo(w, 'lampione_muro', w.L - .6, Math.max(base(w, w.L - .6, 1) + 2.6, Math.min(u.y + 3.35, u.y + u.pt - .2)), 0, UNO, { lume: 1 }); if (princ && u.zona === 'storico' && r() < .035 && w.L > 6) pezzo(w, 'edicola_votiva', w.L - 1.6, u.y + 1.75);
  }
  // retro e fianchi liberi: poche finestre
  if (V?.auto !== false) for (const w of pareti) { if (fronti.includes(w) || w.D || w.k !== 2 || w.L < 3) continue; const nb = Math.max(1, Math.floor(w.L / 3.8)), c = w.L / nb; for (let f = 0; f < u.piani; f++) for (let i = 0; i < nb; i++) { const q = r(); if (q > .58) continue; const y = u.y + (f ? u.pt + (f - 1) * u.pi : 0), g = T.suolo(w.x + w.dx * (c * (i + .5)) + w.nx * .3, w.z + w.dz * (c * (i + .5)) + w.nz * .3); if (y + .9 < g + .5) continue; const m = q < .2 ? 'finestrino' : nobile ? 'finestra_persiane_chiuse' : 'finestra_tapparella'; foro(w, m, c * (i + .5), y + M[m].foro[2], nobile ? persiana : tapp, { luce: 1 }); if (q > .5 && f) pezzo(w, 'condizionatore', c * (i + .5) + 1.1, y + .7); } }
  // tetto: antenne, serbatoi, comignoli
  if (u.area > 34) { const nude = V?.tettoCose === 0, pq = (m, k, largo = .2) => { if (r() < k) { const a = r() * 6.283, d = Math.sqrt(u.area) * largo * Math.sqrt(r()); casa.pezzi.push({ m, tetto: 1, sc: m === 'antenna' ? 1.45 + r() * .7 : 1, wx: u.cx + Math.cos(a) * d, wz: u.cz + Math.sin(a) * d, r: r() * 6.283, y: u.tetto === 'coppi' ? gronda + 1.1 : gronda, t: UNO }); } }; /* nelle foto ogni tetto ha la sua antenna, spesso due */ pq('antenna', nude ? .55 : .85, .3); if (u.area > 90) pq('antenna', nude ? .3 : .5, .3); if (!nude) { if (u.tetto !== 'coppi') { pq('serbatoio', .36); pq('pannelli_solari', .12); pq('parabola', .4, .3); } pq('comignolo', .45); casa.torrino = u.tetto === 'piano' && u.area > 62 && u.piani > 1 && r() < .55; } }
  if (prin && !prin.D && r() < .7 && prin.L > 3) casa.pluviale = prin.j; if (V?.torrino !== undefined) casa.torrino = V.torrino;
  for (const a of attivitaDi(u) || []) { const w = pareti.find(w => w.j === a.muro); if (!w || !bottega(w, a, { u, M, casa, pezzi, base })) console.warn('attivita\' senza posto: ' + a.n); } return casa;
}
const TETTI = { [ST.guaina]: [.95, .94, .92], [ST.cemento]: [1.15, 1.12, 1.04], [ST.cotto]: [1, .97, .92] };
const cod = v => (v + 4) / 8 * 255; // altezza del muro sul suolo, per lo sporco in basso
/** muro con i buchi. w.tratti = rettangoli dello stesso muro con un altro materiale o colore: la griglia e' una sola, cosi' non restano fessure */
function parete(t, c, w, fori, y0, y1, ox, oz) {
  if (y1 - y0 < .02) return; const R = w.tratti?.length ? w.tratti : null, X = [0, w.L], Y = [y0, y1]; for (const f of R ? [...fori, ...R] : fori) { X.push(Math.max(0, f.x - f.l / 2), Math.min(w.L, f.x + f.l / 2)); Y.push(Math.min(y1, Math.max(y0, f.y)), Math.max(y0, Math.min(y1, f.y + f.h))); }
  const ord = a => { a.sort((p, q) => p - q); return a.filter((v, i) => !i || v - a[i - 1] > .003); }, xs = ord(X), ys = ord(Y), u0 = (w.j * 3.7 + c.u.id * 1.3) % 40, ny = ys.length, base = { s: w.s ?? c.strato, col: w.col ?? c.col, sporco: w.sporco ?? c.sporco ?? 0 }, id = new Map(), dentro = (f, x, y) => Math.abs(x - f.x) < f.l / 2 && y > f.y && y < f.y + f.h;
  const V = (k, i, j) => { const n = (k + 1) * 1e6 + i * ny + j; let v = id.get(n); if (v === undefined) { const x = xs[i], y = ys[j], g = w.ga + (w.gb - w.ga) * x / w.L, A = k < 0 ? base : R[k]; id.set(n, v = t.punto(w.x + w.dx * x - ox, y, w.z + w.dz * x - oz, w.nx, 0, w.nz, u0 + x, -(y - c.u.y), A.s, A.col, cod(c.u.y - g), A.sporco * 255)); } return v; };
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ny - 1; j++) { const mx = (xs[i] + xs[i + 1]) / 2, my = (ys[j] + ys[j + 1]) / 2; if (fori.some(f => dentro(f, mx, my))) continue; let k = -1; if (R) for (let q = R.length - 1; q >= 0; q--) if (dentro(R[q], mx, my)) { k = q; break; } t.quad(V(k, i, j), V(k, i + 1, j), V(k, i + 1, j + 1), V(k, i, j + 1)); }
}
/** fascia sporgente (zoccolo, marcapiano, cornicione) lungo la parete da xa a xb, da ya a yb, spessore sp */
function fascia(t, c, w, xa, xb, ya, yb, sp, ox, oz, s = ST.pietra_liscia, col = PIETRA, capi = true) {
  if (xb - xa < .05) return; const P = (x, y, z, nx, ny, nz, u, v) => { const g = w.ga + (w.gb - w.ga) * x / w.L; return t.punto(w.x + w.dx * x + w.nx * z - ox, y, w.z + w.dz * x + w.nz * z - oz, nx, ny, nz, u, v, s, col, cod(c.u.y - g)); }, n = w;
  t.quad(P(xa, ya, sp, n.nx, 0, n.nz, xa, -ya), P(xb, ya, sp, n.nx, 0, n.nz, xb, -ya), P(xb, yb, sp, n.nx, 0, n.nz, xb, -yb), P(xa, yb, sp, n.nx, 0, n.nz, xa, -yb));
  t.quad(P(xa, yb, sp, 0, 1, 0, xa, 0), P(xb, yb, sp, 0, 1, 0, xb, 0), P(xb, yb, 0, 0, 1, 0, xb, sp), P(xa, yb, 0, 0, 1, 0, xa, sp)); t.quad(P(xa, ya, 0, 0, -1, 0, xa, 0), P(xb, ya, 0, 0, -1, 0, xb, 0), P(xb, ya, sp, 0, -1, 0, xb, sp), P(xa, ya, sp, 0, -1, 0, xa, sp));
  if (capi) { t.quad(P(xa, ya, 0, -n.dx, 0, -n.dz, 0, -ya), P(xa, ya, sp, -n.dx, 0, -n.dz, sp, -ya), P(xa, yb, sp, -n.dx, 0, -n.dz, sp, -yb), P(xa, yb, 0, -n.dx, 0, -n.dz, 0, -yb)); t.quad(P(xb, ya, sp, n.dx, 0, n.dz, 0, -ya), P(xb, ya, 0, n.dx, 0, n.dz, sp, -ya), P(xb, yb, 0, n.dx, 0, n.dz, sp, -yb), P(xb, yb, sp, n.dx, 0, n.dz, 0, -yb)); }
}
/** i gradini davanti alle porte rialzate di una parete: centro sul muro, terra, dislivello, quanti, mezza larghezza. Servono per disegnarli e per salirci */
export function scalini(u, w) { const L = []; for (const f of w.fori) { if (f.l < .85 || f.locale || f.alto || (f.sotto === undefined ? f.y > u.y + .1 : f.sotto || f.y - w.ga > 1.8)) continue; const g = w.ga + (w.gb - w.ga) * f.x / w.L, h = f.y - g; if (h >= .1) L.push({ x: w.x + w.dx * f.x, z: w.z + w.dz * f.x, g, h, k: Math.min(6, Math.ceil(h / .19)), a: f.l / 2 + .18, col: f.scala }); } return L; }
function scatola(t, c, x, y, z, dx, dz, a, b, h, ox, oz, s, col, sotto = false) { // scatola: centro in basso, asse (dx,dz) mezza larghezza a, mezza profondita b
  const nx = -dz, nz = dx, V = (p, q, k, n, u, v) => t.punto(x + dx * p + nx * q - ox, y + k, z + dz * p + nz * q - oz, n[0], n[1], n[2], u, v, s, col, 200);
  const F = [[[nx, 0, nz], [-a, b], [a, b]], [[dx, 0, dz], [a, b], [a, -b]], [[-nx, 0, -nz], [a, -b], [-a, -b]], [[-dx, 0, -dz], [-a, -b], [-a, b]]]; for (const [n, p, q] of F) { const l = Math.hypot(p[0] - q[0], p[1] - q[1]); t.quad(V(p[0], p[1], 0, n, 0, 0), V(q[0], q[1], 0, n, l, 0), V(q[0], q[1], h, n, l, -h), V(p[0], p[1], h, n, 0, -h)); }
  const U = [0, 1, 0]; t.quad(V(-a, b, h, U, 0, 0), V(a, b, h, U, 2 * a, 0), V(a, -b, h, U, 2 * a, 2 * b), V(-a, -b, h, U, 0, 2 * b));
}
/** falde del tetto, se la pianta e' quasi un rettangolo */
function rettangolo(c) { const u = c.u, w = c.pareti.filter(w => w.k > 1).sort((a, b) => b.L - a.L)[0]; if (!w) return null; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const p of u.p) { const x = p[0] - w.x, z = p[1] - w.z, a = x * w.dx + z * w.dz, b = x * w.nx + z * w.nz; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); } return u.area / ((a1 - a0) * (b1 - b0)) > .87 && b1 - b0 < 16 ? { w, a0, a1, b0, b1 } : null; }
function tetto(t, c, ox, oz, vicino) {
  const u = c.u, R = c.tetto === 'coppi' ? rettangolo(c) : null, y = c.gronda; c.falde = !!R;
  if (R) {
    const { w, a0, a1, b0, b1 } = R, D = (b1 - b0) / 2, inc = .3, s = .36, col = [1, .98, .95], P = (a, b, yy, n, uu, v, st = ST.coppi, cc = col) => t.punto(w.x + w.dx * a + w.nx * b - ox, yy, w.z + w.dz * a + w.nz * b - oz, n[0], n[1], n[2], uu, v, st, cc, 220), m = (b0 + b1) / 2, colmo = y + .06 + D * inc, q = Math.hypot(1, inc), l = (D + s) * q;
    for (const f of [1, -1]) { const n = [w.nx * f * inc / q, 1 / q, w.nz * f * inc / q], bo = m + f * (D + s), yb = y + .06 - s * inc, A = f > 0 ? a0 : a1, B = f > 0 ? a1 : a0; t.quad(P(A, bo, yb, n, A, l), P(B, bo, yb, n, B, l), P(B, m, colmo, n, B, 0), P(A, m, colmo, n, A, 0));
      if (vicino) { const h = [w.nx * f, 0, w.nz * f], g = [0, -1, 0]; t.quad(P(A, bo, yb - .09, h, A, .1, ST.cotto), P(B, bo, yb - .09, h, B, .1, ST.cotto), P(B, bo, yb, h, B, 0, ST.cotto), P(A, bo, yb, h, A, 0, ST.cotto)); const bi = m + f * D; t.quad(P(A, bi, y - .03, g, A, 0, ST.intonaco, [.7, .66, .6]), P(B, bi, y - .03, g, B, 0, ST.intonaco, [.7, .66, .6]), P(B, bo, yb - .09, g, B, s, ST.intonaco, [.7, .66, .6]), P(A, bo, yb - .09, g, A, s, ST.intonaco, [.7, .66, .6])); } }
    for (const [a, f] of [[a0, -1], [a1, 1]]) { const n = [w.dx * f, 0, w.dz * f], K = (b, yy) => P(a, b, yy, n, b, -(yy - u.y), c.strato, c.col); const i = K(m + D * f, y - .02), j = K(m - D * f, y - .02), k = K(m, colmo - .03); t.tri(i, j, k); }
    return;
  }
  const s = c.stile === 'baracca' || c.stile === 'tettoia' || c.stile === 'capannone' ? ST.lamiera : c.tetto === 'coppi' ? ST.coppi : c.manto, col = TETTI[s] || [1, 1, 1], pt = u.p.map(p => new THREE.Vector2(p[0], p[1])), tr = THREE.ShapeUtils.triangulateShape(pt, []), id = u.p.map(p => t.punto(p[0] - ox, y, p[1] - oz, 0, 1, 0, p[0] % 60, p[1] % 60, s, col, 220));
  for (const [a, b, d] of tr) { const A = u.p[a], B = u.p[b], C = u.p[d]; if ((B[1] - A[1]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[1] - A[1]) > 0) t.tri(id[a], id[b], id[d]); else t.tri(id[a], id[d], id[b]); }
  if (c.alto - y < .2) return; const n = u.p.length, g = u.giro, sp = vicino ? .2 : 0, IN = []; // parapetto: faccia interna e cappello
  for (let j = 0; j < n; j++) { const p = u.p[(j + n - 1) % n], q = u.p[j], r = u.p[(j + 1) % n], l1 = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, l2 = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1, n1 = [-(q[1] - p[1]) / l1 * g, (q[0] - p[0]) / l1 * g], n2 = [-(r[1] - q[1]) / l2 * g, (r[0] - q[0]) / l2 * g], d = Math.max(.35, 1 + n1[0] * n2[0] + n1[1] * n2[1]); IN.push([q[0] + (n1[0] + n2[0]) / d * sp, q[1] + (n1[1] + n2[1]) / d * sp]); }
  for (let j = 0; j < n; j++) { let i = j, k = (j + 1) % n; if (g > 0) [i, k] = [k, i]; const a = IN[i], b = IN[k], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .05) continue; const nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L, V = (p, yy, N, uu, v, st, cc) => t.punto(p[0] - ox, yy, p[1] - oz, N[0], N[1], N[2], uu, v, st, cc, 220), I = [nx, 0, nz];
    t.quad(V(b, y, I, 0, 0, c.strato, c.col), V(a, y, I, L, 0, c.strato, c.col), V(a, c.alto, I, L, y - c.alto, c.strato, c.col), V(b, c.alto, I, 0, y - c.alto, c.strato, c.col));
    if (vicino) { const A = u.p[i], B = u.p[k], U = [0, 1, 0]; t.quad(V(A, c.alto, U, 0, sp, ST.pietra_liscia, PIETRA), V(B, c.alto, U, L, sp, ST.pietra_liscia, PIETRA), V(b, c.alto, U, L, 0, ST.pietra_liscia, PIETRA), V(a, c.alto, U, 0, 0, ST.pietra_liscia, PIETRA)); } }
  if (c.torrino) { const w = c.pareti[0]; scatola(t, c, u.cx, y, u.cz, w.dx, w.dz, 1.25, 1.7, 2.3, ox, oz, c.strato, c.col); }
}
/** zoccolo Z = altezza | {h, mat, tinta, sp} da xa a xb: si ferma attorno alle porte, passa sotto le finestre e sopra le porte se e' piu' alto di loro */
function zoccolo(t, c, w, Z, xa, xb, ox, oz, piatto) {
  const q = typeof Z === 'object' ? Z : { h: Z }, u = c.u, y0 = Math.min(w.ga, w.gb) - .1, yt = Math.max(u.y, (w.ga + w.gb) / 2) + q.h, s = q.mat ? ST[MURI[q.mat]] ?? ST.pietra_liscia : q.tinta ? ST.intonaco : ST.pietra_liscia, col = colora(q.tinta, PIETRA), F = (a, b, p, r, capi) => { if (b - a > .03 && r - p > .03) { if (piatto) piatta(t, w, a, b, p, r, .02, s, col, ox, oz); else fascia(t, c, w, a, b, p, r, q.sp ?? .045, ox, oz, s, col, capi); } }; let x = xa; if (piatto) return F(xa, xb, y0, yt);
  for (const f of w.fori.filter(f => f.y < yt - .02 && f.x + f.l / 2 > xa && f.x - f.l / 2 < xb).sort((a, b) => a.x - b.x)) { const m = f.c ? f.c.l : f.bordo ?? .16, a = Math.max(xa, f.x - f.l / 2 - m), b = Math.min(xb, f.x + f.l / 2 + m); F(x, a, y0, yt); if (f.sotto) F(a, b, y0, f.y - .08, false); F(a, b, f.y + f.h + m, yt, false); x = Math.max(x, b); } F(x, xb, y0, yt);
}
/** zoccolo della casa, del muro o dei suoi tratti: vale il piu' preciso */
function zoccoli(t, c, w, ox, oz, piatto) { const Z = w.D?.zoccolo ?? c.zoccolo, R = (w.tratti || []).filter(q => q.zoccolo !== undefined), X = [0, w.L]; for (const q of R) X.push(q.x - q.l / 2, q.x + q.l / 2); X.sort((a, b) => a - b); for (let i = 1; i < X.length; i++) { if (X[i] - X[i - 1] < .03) continue; const m = (X[i] + X[i - 1]) / 2, q = R.find(q => Math.abs(m - q.x) < q.l / 2), z = q ? q.zoccolo : Z; if (z) zoccolo(t, c, w, z, X[i - 1], X[i], ox, oz, piatto); } }
/** piano scuro dietro ai vetri: niente cielo dentro le case. Si apre dove c'e' un negozio vero o un vano profondo */
function fondo(t, w, y0, y1, ox, oz) { const d = .62, V = (x, y) => t.punto(w.x + w.dx * x - w.nx * d - ox, y, w.z + w.dz * x - w.nz * d - oz, w.nx, 0, w.nz, x, -y, ST.intonaco, [.2, .18, .16], 200), Q = (a, b, p, q) => { if (b - a > .05 && q - p > .05) t.quad(V(a, p), V(b, p), V(b, q), V(a, q)); }; const F = w.fori.filter(f => f.locale || f.vano?.prof > .58).map(f => [f.x - f.l / 2 - .02, f.x + f.l / 2 + .02, f.vano ? f.y - .02 : y0, f.y + f.h + .02]).sort((a, b) => a[0] - b[0]), Y = [...new Set([y0, y1, ...F.flatMap(f => [f[2], f[3]])].map(y => Math.min(y1, Math.max(y0, y))))].sort((a, b) => a - b); // a strisce: due logge su piani diversi possono stare una sopra l'altra
  for (let i = 1; i < Y.length; i++) { const p = Y[i - 1], q = Y[i], m = (p + q) / 2; let x = .1; for (const f of F) if (f[2] < m && f[3] > m) { Q(x, f[0], p, q); x = Math.max(x, f[1]); } Q(x, w.L - .1, p, q); } }
/** muri veri con i fori, zoccoli, cornicioni, cantonali, pluviali e tetto, per chi guarda da vicino */
export function vicino(t, c, M, ox, oz) {
  tetto(t, c, ox, oz, true); const cima = c.falde ? c.gronda : c.alto;
  for (const w of c.pareti) {
    parete(t, c, w, w.fori, w.y0, cima, ox, oz); if (w.k < 2 || w.L < .5) continue; const u = c.u, sv = w.k === 3 || c.u.zona === 'campagna';
    fondo(t, w, w.y0, cima - .1, ox, oz); if (sv) zoccoli(t, c, w, ox, oz);
    const marca = w.D?.marca ?? c.marca, corn = [w.D?.cornicione ?? c.cornice].flat(), canto = w.D?.cantonali ?? c.cantonali, cc = colora(corn[1], corn[0] >= 1 ? PIETRA : c.col.map(v => v * 1.03)), cs = corn[0] >= 1 && !corn[1] ? ST.pietra_liscia : corn[1] ? ST.intonaco : c.strato, tm = colora(marca, PIETRA), sm = typeof marca === 'string' ? ST.intonaco : ST.pietra_liscia;
    if (marca && sv) for (let i = 1; i < u.piani; i++) fascia(t, c, w, 0, w.L, u.y + u.pt + (i - 1) * u.pi - .2, u.y + u.pt + (i - 1) * u.pi - .02, .07, ox, oz, sm, tm, false);
    if (sv && !c.falde && corn[0]) { const y = c.gronda; if (corn[0] >= 1) { fascia(t, c, w, -.02, w.L + .02, y - .34, y - .2, .08, ox, oz, cs, cc); fascia(t, c, w, -.02, w.L + .02, y - .2, y - .08, .17, ox, oz, cs, cc); fascia(t, c, w, -.02, w.L + .02, y - .08, y + .02, .27, ox, oz, cs, cc); if (corn[0] >= 2) for (let k = 0, n = Math.max(1, Math.round(w.L / .42)); k < n; k++) { const x = w.L * (k + .5) / n; fascia(t, c, w, x - .07, x + .07, y - .52, y - .2, .15, ox, oz, cs, cc); } } else fascia(t, c, w, -.02, w.L + .02, y - .14, y + .02, corn[0] * .5, ox, oz, cs, cc); }
    if (sv && !c.falde) fascia(t, c, w, -.03, w.L + .03, c.alto - .06, c.alto + .02, .04, ox, oz, ST.pietra_liscia, PIETRA, false);
    if (canto && w.k === 3 && w.L > 2.5) for (const lato of [0, 1]) { const y0 = Math.min(lato ? w.gb : w.ga, u.y) , H = c.gronda - .34; for (let k = 0, y = y0; y < H - .1; k++, y += .34) { const l = (k + (lato ? 0 : 1)) % 2 ? .5 : .3, a = lato ? w.L - l : 0; fascia(t, c, w, a, a + l, y + .012, Math.min(H, y + .328), .03, ox, oz, typeof canto === 'string' ? ST.intonaco : ST.pietra_liscia, colora(canto, PIETRA), true); } }
    if (c.pluviale === w.j) { const x = w.L - .12, dx = w.dx, dz = w.dz; scatola(t, c, w.x + dx * x + w.nx * .08, w.gb - .05, w.z + dz * x + w.nz * .08, dx, dz, .045, .045, c.gronda - w.gb, ox, oz, ST.lamiera, [[.3, .25, .21], [.6, .58, .55], [.85, .83, .78], [.36, .2, .14]][c.u.id % 4]); }
    // gradini davanti alle porte rialzate
    for (const q of scalini(u, w)) for (let i = 0; i < q.k; i++) { const d = .3 * (q.k - i); scatola(t, c, q.x + w.nx * d / 2, q.g - .1, q.z + w.nz * d / 2, w.dx, w.dz, q.a, d / 2, .1 + q.h * (i + 1) / q.k, ox, oz, ST.pietra_liscia, q.col || PIETRA); }
    if (w.D) { for (const f of w.fori) { if (f.c) cornice(t, c, w, f, ox, oz, fascia); if (f.vano) vano(t, w, f, ox, oz); } for (const b of w.balconi) balcone(t, w, b, ox, oz, true); for (const q of w.fasce) fascia(t, c, w, q.x0, q.x1, q.y0, q.y1, q.sp, ox, oz, q.s, q.col); for (const q of w.pluviali) scatola(t, c, w.x + w.dx * q.x + w.nx * .07, w.ga + (w.gb - w.ga) * q.x / w.L - .05, w.z + w.dz * q.x + w.nz * .07, w.dx, w.dz, .045, .045, c.gronda - Math.min(w.ga, w.gb), ox, oz, ST.lamiera, q.col); }
  }
}
/** la stessa casa vista da lontano: muri pieni + un rettangolo dipinto per ogni finestra (q = tela dei rettangoli, con trasparenza) */
export function lontano(t, q, c, M, ox, oz) {
  tetto(t, c, ox, oz, false); const cima = c.falde ? c.gronda : c.alto; for (const w of c.pareti) { parete(t, c, w, [], w.y0, cima, ox, oz); if (!w.D) continue; const Z = w.D.zoccolo ?? c.zoccolo; if (Z && typeof Z === 'object') zoccoli(t, c, w, ox, oz, true); for (const f of w.fori) if (f.c) piatta(t, w, f.x - f.l / 2 - f.c.l, f.x + f.l / 2 + f.c.l, f.y, f.y + f.h + f.c.l, .025, ST.intonaco, f.c.col, ox, oz); for (const b of w.balconi) balcone(t, w, b, ox, oz, false); for (const q of w.fasce) if (q.sp > .25) fascia(t, c, w, q.x0, q.x1, q.y0, q.y1, q.sp, ox, oz, q.s, q.col); else piatta(t, w, q.x0, q.x1, q.y0, q.y1, .03, q.s, q.col, ox, oz); }
  for (const p of c.pezzi) { if (!p.w) continue; const d = M[p.m]; if (!d?.lontano || (!p.foro && !p.bal && !p.m.startsWith('balcone') && p.m !== 'tenda')) continue; const w = p.w, [a, b] = d.limiti, [u0, v0, u1, v1] = d.lontano, z = p.foro ? .05 : p.bal ? p.z : .3, acc = p.luce && accesa(c, p) ? 255 : p.ins ? 230 : 0, t3 = d.tingi && p.t ? p.t : UNO, sx = p.sx || 1, sy = p.sy || 1, co = Math.cos(p.a || 0), si = Math.sin(p.a || 0), N = [w.dx * si + w.nx * co, w.dz * si + w.nz * co], V = (x, y, u, v) => { const lx = p.x + co * x * sx, lz = z - si * x * sx; return q.punto(w.x + w.dx * lx + w.nx * lz - ox, p.y + y * sy, w.z + w.dz * lx + w.nz * lz - oz, N[0], 0, N[1], u, v, LONTANO, t3, 200, acc); }; q.quad(V(a[0], a[1], u0, v1), V(b[0], a[1], u1, v1), V(b[0], b[1], u1, v0), V(a[0], b[1], u0, v0)); }
}
/** le finestre con la luce accesa di sera sono sempre le stesse */
const accesa = (c, p) => ((c.u.id * 31 + p.x * 17 + p.y * 7) % 10 + 10) % 10 < 3.6;
const _M = new THREE.Matrix4(), _C = new THREE.Color(), _S = new THREE.Vector3();
/** mette i pezzi della casa nei lotti; ritorna le luci dei lampioni a muro */
export function monta(c, lotti, M, chiave) {
  const lumi = []; for (const p of c.pezzi) {
    if (p.tetto) { _M.makeRotationY(p.r); if (p.sc > 1) _M.scale(_S.set(p.sc, p.sc, p.sc)); _M.setPosition(p.wx, p.y, p.wz); lotti.metti(p.m, _M, _C.setRGB(1, 1, 1), chiave); continue; } const w = p.w; _M.makeRotationY(Math.atan2(w.nx, w.nz) + (p.a || 0)); if (p.sx) _M.scale(_S.set(p.sx, p.sy ?? 1, p.bal ? 1 : Math.min(1.3, Math.max(.8, p.sx)))); _M.setPosition(w.x + w.dx * p.x + w.nx * p.z, p.y, w.z + w.dz * p.x + w.nz * p.z);
    let t = p.t || UNO; if (p.m === 'numero_civico') t = civico(p.n ?? 1 + (c.u.id * 7) % 60); else if (M[p.m].scritta) t = cella(p.k ?? (p.m === 'vetrina_porta' ? APERTO : c.qn ?? APERTO));
    const acc = p.luce && accesa(c, p) ? 1 : p.ins ? .9 : 0; _C.setRGB(t[0], t[1], t[2]); lotti.metti(p.m, _M, _C, chiave, acc); if (p.lume) { const l = M[p.m].luce; lumi.push([w.x + w.dx * p.x + w.nx * l[2], p.y + l[1], w.z + w.dz * p.x + w.nz * l[2]]); }
  } return lumi;
}
