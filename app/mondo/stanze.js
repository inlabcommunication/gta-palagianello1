// Costruttore di stanze: muri con porte e vetrine, pavimenti e materiali veri, mobili tutti uniti per materiale (poche chiamate di disegno).
// La stanza e' centrata su (0,0): x a destra, z verso la strada (la porta sta sul muro +z), y in alto. Le misure sono metri.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { immagine } from '../motore/caricatore.js';
export const DENTRO = 1; // strato di disegno delle stanze: quando si e' dentro la telecamera vede solo questo
const _m = new THREE.Matrix4(), _n = new THREE.Matrix3(), _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), cl = THREE.MathUtils.clamp;
const LATI = { basole: 2.4, cemento: 2, intonaco: 2, intonaco_scrostato: 2, tufo: 2, pietra_liscia: 2, pietra_secco: 2, cotto: 2.15, legno: 1.8, ferro: 1, lamiera: 1.12, cementine: .8, marmo: 2, marciapiede: 1.8 };
/** accumula geometrie di un materiale in una sola */
class Impasto { constructor(mat, ombra) { this.mat = mat; this.ombra = ombra; this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; } }
export class Stanza {
  constructor(G, o) {
    this.G = G; this.o = o; this.l = o.l; this.p = o.p; this.h = o.h || 3.2; this.g = new THREE.Group(); this.g.position.set(o.x, o.y || 0, o.z); this.sacchi = new Map(); this.mat = new Map(); this.solidi = []; this.piedi = []; this.luci = []; this.proprie = []; this.aperture = o.aperture || []; this.vivi = []; this.sedute = []; this.pezzo = 'I' + o.nome;
  }
  /** posto nel mondo */
  W(x, z) { return [this.g.position.x + x, this.g.position.z + z]; }
  /** materiale con texture vera: M('legno',{c:'#5a3a22',r:.5}) o tinta unita: M(null,{c,r,m,e}) */
  M(nome, o = {}) {
    const k = nome + JSON.stringify(o.t ? { ...o, t: o.t.uuid } : o); let m = this.mat.get(k); if (m) return m; const C = { color: o.c || '#ffffff', roughness: o.r ?? (nome ? 1 : .6), metalness: o.m ?? (nome ? 1 : 0), envMapIntensity: o.env ?? 1 };
    if (nome) { const i = s => { const t = immagine(`materiali/${nome}_${s}.webp`, { colore: s === 'c', aniso: 8 }); return t; }; C.map = i('c'); C.normalMap = i('n'); C.normalScale = new THREE.Vector2(o.ns ?? 1, -(o.ns ?? 1)); const a = i('a'); C.roughnessMap = a; C.metalnessMap = a; C.metalness = o.m ?? (nome === 'ferro' || nome === 'lamiera' ? 1 : 0); }
    if (o.e) { C.emissive = o.e; C.emissiveIntensity = o.ei ?? 1; } if (o.t) { C.map = o.t; } if (o.op !== undefined) { C.transparent = true; C.opacity = o.op; C.depthWrite = false; } if (o.due) C.side = THREE.DoubleSide; if (o.v) C.vertexColors = true; if (o.taglio) C.alphaTest = o.taglio;
    m = new (o.luce ? THREE.MeshBasicMaterial : THREE.MeshStandardMaterial)(o.luce ? { color: o.c, map: o.t || null, toneMapped: o.tono ?? true, transparent: !!o.op, alphaTest: o.op ? .02 : 0, depthWrite: !o.op } : C); m.userData.lato = nome ? LATI[nome] || 2 : 1; m.userData.tex = nome; if (o.rip) m.userData.lato *= o.rip; this.mat.set(k, m); return m;
  }
  vetro(o = {}) { return this.M(null, { c: '#e8f2f2', r: .03, op: .14, env: 1.6, ...o }); }
  #sacco(mat, ombra) { const k = mat.uuid + (ombra ? 1 : 0); let s = this.sacchi.get(k); if (!s) this.sacchi.set(k, s = new Impasto(mat, ombra)); return s; }
  /** aggiunge una geometria (consumata). o: {r: giro su y, rx, rz, s: scala, uv: 'metri'|'sua', ruotaUV, ombra, col:[r,g,b]} */
  add(geo, mat, x = 0, y = 0, z = 0, o = {}) {
    const S = this.#sacco(mat, !this.minuti && (o.ombra ?? !mat.transparent)), P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv, b = S.p.length / 3, lato = mat.userData.lato || 1; if (o.m) _m.copy(o.m); else _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(o.rx || 0, o.r || 0, o.rz || 0, 'YXZ')), typeof o.s === 'object' ? _s.set(...o.s) : _s.setScalar(o.s || 1)); if (this.telaio) _m.premultiply(this.telaio); _n.getNormalMatrix(_m); const metri = (o.uv || (mat.userData.tex ? 'metri' : 'sua')) === 'metri', sx = typeof o.s === 'object' ? o.s : [o.s || 1, o.s || 1, o.s || 1];
    for (let i = 0; i < P.count; i++) {
      const px = P.getX(i), py = P.getY(i), pz = P.getZ(i), nx = N.getX(i), ny = N.getY(i), nz = N.getZ(i); _v.set(px, py, pz).applyMatrix4(_m); S.p.push(_v.x, _v.y, _v.z); _v.set(nx, ny, nz).applyMatrix3(_n).normalize(); S.n.push(_v.x, _v.y, _v.z);
      if (metri) { const X = px * sx[0] + x * (o.uvx ?? .37), Y = py * sx[1], Z = pz * sx[2] + z * .21, ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz); let u, v; if (ay > ax && ay > az) { u = X; v = Z; } else if (ax > az) { u = Z; v = Y; } else { u = X; v = Y; } if (o.ruotaUV) [u, v] = [v, u]; S.u.push(u / lato, -v / lato); } else S.u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0);
      const c = o.col; S.c.push(c ? c[0] : 1, c ? c[1] : 1, c ? c[2] : 1);
    }
    if (geo.index) { const I = geo.index; for (let i = 0; i < I.count; i++) S.i.push(b + I.getX(i)); } else for (let i = 0; i < P.count; i++) S.i.push(b + i); geo.dispose(); return this;
  }
  /** scatola con gli spigoli smussati, appoggiata a y (base) */
  box(mat, x, y, z, w, h, d, o = {}) { const r = this.minuti ? 0 : Math.min(o.sm ?? .012, w * .45, h * .45, d * .45); return this.add(r > .002 ? new RoundedBoxGeometry(w, h, d, o.seg || 1, r) : new THREE.BoxGeometry(w, h, d), mat, x, y + h / 2, z, o); }
  /** solido di rotazione: profilo [[raggio,altezza],..] */
  torn(mat, x, y, z, prof, o = {}) { return this.add(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(...p)), o.seg || 16), mat, x, y, z, o); }
  cil(mat, x, y, z, r, h, o = {}) { return this.add(new THREE.CylinderGeometry(o.r2 ?? r, r, h, o.seg || 16, 1, !!o.cavo), mat, x, y + h / 2, z, o); }
  tubo(mat, punti, r, o = {}) { return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punti.map(p => new THREE.Vector3(...p)), false, 'catmullrom', o.tens ?? .1), o.pezzi || punti.length * 5, r, o.seg || 7), mat, 0, 0, 0, o); }
  piano(mat, x, y, z, w, h, o = {}) { return this.add(new THREE.PlaneGeometry(w, h), mat, x, y, z, { uv: 'sua', ombra: false, ...o }); }
  /** ingombro solido: centro, mezze misure, altezza */
  solido(x, z, a, b, h = 1, o = {}) { if (this.telaio) { _v.set(x, 0, z).applyMatrix4(this.telaio); x = _v.x; z = _v.z; o = { ...o, r: (o.r || 0) + this.giro }; } this.solidi.push({ x, z, a, b, h, y0: o.y0 || 0, r: o.r || 0 }); if (!o.y0) this.piedi.push({ x, z, a, b, r: o.r || 0 }); return this; }
  /** punto e verso nel riferimento della stanza (per far sedere la gente) */
  posto(x, z, y = 0) { _v.set(x, y, z); if (this.telaio) _v.applyMatrix4(this.telaio); return { x: _v.x, z: _v.z, y: _v.y, r: this.giro || 0 }; }
  luce(x, y, z, i = 14, c = '#ffd7a0', d = 9) { if (this.telaio) { _v.set(x, y, z).applyMatrix4(this.telaio); x = _v.x; y = _v.y; z = _v.z; } this.luci.push({ x, y, z, i, c, d }); return this; }
  /** disegna un mobile nel suo riferimento: posto x,z e giro r */
  qui(x, z, r, f, y = 0) { const t = this.telaio, g = this.giro; const m = new THREE.Matrix4().makeRotationY(r).setPosition(x, y, z); this.telaio = t ? t.clone().multiply(m) : m; this.giro = (g || 0) + r; f(this); this.telaio = t; this.giro = g; return this; }
  // ---------- guscio: pavimento, soffitto, muri con aperture; le ombre morbide negli angoli stanno nei colori dei vertici
  guscio(o) {
    const { l, p, h } = this, X = l / 2, Z = p / 2, S = this, ang = d => 1 - .4 * Math.exp(-Math.max(0, d) / .32), MP = this.M(o.pav[0], { ...o.pav[1], v: 1 }), MM = this.M(o.muri[0], { ...o.muri[1], v: 1 }), MS = this.M(o.soff?.[0] ?? 'intonaco', { c: '#f4efe6', ...(o.soff?.[1] || {}), v: 1 });
    const griglia = (mat, nu, nv, f) => { const s = S.#sacco(mat, true), b = s.p.length / 3, L = mat.userData.lato; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f(i / nu, j / nv); s.p.push(...q.p); s.n.push(...q.n); s.u.push(q.u / L, q.v / L); s.c.push(q.a, q.a, q.a); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * (nu + 1) + i, d = a + nu + 1; s.i.push(a, a + 1, d + 1, a, d + 1, d); } };
    const mobili = (x, z) => { let a = 1; for (const q of S.piedi) { const c = Math.cos(q.r), s = Math.sin(q.r), dx = x - q.x, dz = z - q.z, u = Math.abs(dx * c - dz * s) - q.a, w = Math.abs(dx * s + dz * c) - q.b, d = Math.hypot(Math.max(0, u), Math.max(0, w)); if (d < .9) a *= u < 0 && w < 0 ? .5 : 1 - .45 * Math.exp(-d / .16); } return Math.max(.25, a); };
    griglia(MP, Math.ceil(l / .16), Math.ceil(p / .16), (u, v) => { const x = -X + u * l, z = Z - v * p; return { p: [x, 0, z], n: [0, 1, 0], u: x + 20, v: z + 20, a: ang(X - Math.abs(x)) * ang(Z - Math.abs(z)) * mobili(x, z) }; });
    griglia(MS, Math.ceil(l / .5), Math.ceil(p / .5), (u, v) => { const x = -X + u * l, z = -Z + v * p; return { p: [x, h, z], n: [0, -1, 0], u: x, v: z, a: ang((X - Math.abs(x)) * .8) * ang((Z - Math.abs(z)) * .8) }; });
    const muro = (ax, az, bx, bz, fori, mat = MM) => { // da a verso b con l'interno a sinistra della normale (nx,nz)
      const L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L, nx = -dz, nz = dx, us = new Set([0, L, .15, .4, .9, L - .15, L - .4, L - .9]), vs = new Set([0, .12, .35, .8, h - .5, h - .2, h]); for (const f of fori) { us.add(f.x - f.w / 2); us.add(f.x + f.w / 2); vs.add(f.y); vs.add(f.y + f.h); } const uu = [...us].filter(v => v >= 0 && v <= L).sort((a, b) => a - b), vv = [...vs].filter(v => v >= 0 && v <= h).sort((a, b) => a - b), s = S.#sacco(mat, true), La = mat.userData.lato;
      for (let i = 1; i < uu.length; i++) for (let j = 1; j < vv.length; j++) { const u0 = uu[i - 1], u1 = uu[i], v0 = vv[j - 1], v1 = vv[j], cu = (u0 + u1) / 2, cv = (v0 + v1) / 2; if (u1 - u0 < 1e-4 || v1 - v0 < 1e-4 || fori.some(f => Math.abs(cu - f.x) < f.w / 2 && cv > f.y && cv < f.y + f.h)) continue; const b = s.p.length / 3; for (const [u, v] of [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]) { s.p.push(ax + dx * u, v, az + dz * u); s.n.push(nx, 0, nz); s.u.push((u + ax * 3) / La, -v / La); const a = ang(u) * ang(L - u) * ang(v) * ang(h - v) * (1 + 0); s.c.push(a, a, a); } s.i.push(b, b + 1, b + 2, b, b + 2, b + 3); }
      for (const f of fori) { const sp = .3, P = (u, y, e) => [ax + dx * u - nx * e, y, az + dz * u - nz * e], q = (A, B, C, D, n) => { const b = s.p.length / 3; for (const v of [A, B, C, D]) { s.p.push(...v); s.n.push(...n); s.u.push((v[0] + v[2]) / La, -v[1] / La); s.c.push(.8, .8, .8); } s.i.push(b, b + 2, b + 1, b, b + 3, b + 2); }, u0 = f.x - f.w / 2, u1 = f.x + f.w / 2, y0 = f.y, y1 = f.y + f.h; if (f.cieco) continue; q(P(u0, y0, sp), P(u0, y0, 0), P(u0, y1, 0), P(u0, y1, sp), [dx, 0, dz]); q(P(u1, y0, 0), P(u1, y0, sp), P(u1, y1, sp), P(u1, y1, 0), [-dx, 0, -dz]); q(P(u0, y1, 0), P(u1, y1, 0), P(u1, y1, sp), P(u0, y1, sp), [0, -1, 0]); if (y0 > .01) q(P(u0, y0, sp), P(u1, y0, sp), P(u1, y0, 0), P(u0, y0, 0), [0, 1, 0]); }
      // solidi: pezzi di muro fra le aperture a tutta altezza
      const porte = fori.filter(f => f.passa).sort((a, b) => a.x - b.x); let u = 0; for (const f of [...porte, { x: L + 10, w: 20 - .0001 }]) { const a = u, b = Math.min(L, f.x - f.w / 2); if (b - a > .02) S.solidi.push({ s: 1, x1: ax + dx * a - nx * .1, z1: az + dz * a - nz * .1, x2: ax + dx * b - nx * .1, z2: az + dz * b - nz * .1, h, y0: 0 }); u = f.x + f.w / 2; }
      const zoc = o.zoccolo === null ? null : S.M(o.zoccolo?.[0] ?? 'legno', o.zoccolo?.[1] ?? { c: '#5b4433' }), corn = o.cornice; const r = Math.atan2(-dz, dx); u = 0; if (zoc) for (const f of [...fori.filter(f => f.y < .1).sort((a, b) => a.x - b.x), { x: L + 10, w: 20 }]) { const a = u, b = Math.min(L, f.x - f.w / 2); if (b - a > .05) S.box(zoc, ax + dx * (a + b) / 2 + nx * .01, 0, az + dz * (a + b) / 2 + nz * .01, b - a, .1, .022, { r, sm: .005 }); u = f.x + f.w / 2; } if (corn) S.box(S.M(corn[0], corn[1]), ax + dx * L / 2 + nx * .03, h - .1, az + dz * L / 2 + nz * .03, L, .1, .07, { r, sm: .02 });
    };
    this.muro = muro; const A = this.aperture; // muro davanti (+z), dietro, lati
    muro(X, Z, -X, Z, A.filter(a => a.lato === 'f').map(a => ({ ...a, x: X - a.x }))); muro(-X, -Z, X, -Z, A.filter(a => a.lato === 'd').map(a => ({ ...a, x: a.x + X }))); muro(-X, Z, -X, -Z, A.filter(a => a.lato === 's').map(a => ({ ...a, x: Z - a.x }))); muro(X, -Z, X, Z, A.filter(a => a.lato === 'r').map(a => ({ ...a, x: a.x + Z }))); return this;
  }
  /** infissi della facciata: porta a vetri e vetrine */
  infissi(col = '#1d1f22', legno = null) {
    const M = legno ? this.M('legno', { c: legno, r: .7 }) : this.M(null, { c: col, r: .42, m: .55 }), V = this.vetro(), Z = this.p / 2 + .12, ott = this.M(null, { c: '#b99a5e', r: .3, m: 1 });
    for (const a of this.aperture) { if (a.lato !== 'f' || a.senzaTelaio) continue; const t = .07, x0 = a.x - a.w / 2, x1 = a.x + a.w / 2; this.box(M, x0 + t / 2, a.y, Z, t, a.h, .09); this.box(M, x1 - t / 2, a.y, Z, t, a.h, .09); this.box(M, a.x, a.y + a.h - t, Z, a.w, t, .09); if (!a.passa) this.box(M, a.x, a.y, Z, a.w, t, .1); const n = a.ante || Math.max(1, Math.round(a.w / 1.5)); for (let i = 1; i < n; i++) this.box(M, x0 + a.w * i / n, a.y, Z, a.passa ? .12 : .045, a.h, .06); if (a.passa) { for (let i = 0; i < n; i++) { const w = a.w / n, cx = x0 + w * (i + .5); this.box(M, cx, 0, Z, w - .04, .22, .05); this.cil(ott, cx + (i === 0 && n > 1 ? w * .36 : -w * .36), .85, Z - .06, .014, .5); } } else if (a.y < 1) this.box(this.M('marmo', { c: '#efe9df', r: .35 }), a.x, a.y - .03, this.p / 2 + .02, a.w + .12, .035, .42); this.piano(V, a.x, a.y + a.h / 2, Z, a.w - .1, a.h - .1, { r: Math.PI }); }
    this.solidi.push({ s: 1, x1: -this.l / 2, z1: this.p / 2 + .22, x2: this.l / 2, z2: this.p / 2 + .22, h: 3, y0: 0 }); return this;
  }
  /** scritta su tela -> texture */
  scritta(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; this.proprie.push(t); return t; }
  /** una rete sola per ogni materiale */
  #cuci(sacchi, dove) {
    for (const s of sacchi.values()) { if (!s.i.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(s.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(s.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(s.u, 2)); if (s.mat.vertexColors) g.setAttribute('color', new THREE.Float32BufferAttribute(s.c, 3)); g.setIndex(s.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(s.i, 1) : new THREE.Uint16BufferAttribute(s.i, 1)); const m = new THREE.Mesh(g, s.mat); m.castShadow = s.ombra; m.receiveShadow = true; m.renderOrder = s.mat.transparent ? 2 : 0; dove.add(m); }
  }
  /** un mobile che si puo' cambiare mentre lo si guarda: sta in un gruppo suo e rifaParte lo ridisegna da capo (i solidi e le luci vere si aggiornano quando si rifa' la stanza) */
  parte(k, f) { const era = this.sacchi, p = { f, g: new THREE.Group(), sacchi: this.sacchi = new Map() }; try { f(this); } finally { this.sacchi = era; } this.g.add(p.g); (this.fatte ||= new Map()).set(k, p); return this; }
  rifaParte(k) { const p = this.fatte?.get(k); if (!p) return; const L = ['solidi', 'piedi', 'luci', 'sedute', 'vivi'], era = L.map(n => this[n]), s = this.sacchi; for (const n of L) this[n] = []; this.sacchi = new Map(); try { p.f(this); for (const m of p.g.children) m.geometry.dispose(); p.g.clear(); this.#cuci(this.sacchi, p.g); } finally { this.sacchi = s; L.forEach((n, i) => { this[n] = era[i]; }); } p.g.traverse(o => o.layers.set(DENTRO)); p.g.updateMatrixWorld(true); }
  /** unisce tutto e mette i solidi nel mondo */
  fine() {
    this.#cuci(this.sacchi, this.g); for (const p of this.fatte?.values() || []) { this.#cuci(p.sacchi, p.g); p.sacchi = null; } this.sacchi.clear();
    const U = this.G.citta.urti, y = this.g.position.y; this.messi = this.solidi.map(s => { if (s.s) { const [x1, z1] = this.W(s.x1, s.z1), [x2, z2] = this.W(s.x2, s.z2); return U.metti({ k: 's', x1, z1, x2, z2, r: .1, y0: y - .2, y1: y + s.h, senzaFisica: true }, this.pezzo); } const [x, z] = this.W(s.x, s.z); return U.metti({ k: 'b', x, z, ux: Math.cos(s.r), uz: -Math.sin(s.r), a: s.a, b: s.b, y0: y + s.y0 - .01, y1: y + s.h, cavo: true, senzaFisica: true }, this.pezzo); });
    this.g.traverse(o => o.layers.set(DENTRO)); this.G.scena.add(this.g); this.g.updateMatrixWorld(true); return this;
  }
  via() { this.G.citta.urti.togliPezzo(this.pezzo); this.g.removeFromParent(); this.g.traverse(o => { if (o.isMesh && !o.userData.condiviso) o.geometry.dispose(); }); for (const m of this.mat.values()) m.dispose(); for (const t of this.proprie) t.dispose(); this.mat.clear(); }
}
