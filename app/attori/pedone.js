// Una persona del paese che pensa e si muove: segue i marciapiedi, attraversa guardando, scansa chi incontra, sta in compagnia.
import * as THREE from 'three';
import { movimento } from './persona.js';
export const cl = THREE.MathUtils.clamp, giro = a => Math.atan2(Math.sin(a), Math.cos(a)), rnd = Math.random, fra = (a, b) => a + (b - a) * rnd(), uno = l => l[rnd() * l.length | 0];
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _q = new THREE.Quaternion(), _p = new THREE.Quaternion(), _m = new THREE.Matrix4();
const STRADA = { asfalto: 1, basole: 1 }, PROVE = [0, -.42, .42, -.85, .85, -1.35, 1.35, -1.9, 1.9]; let numero = 1;
/** cambia movimento senza mescolare col precedente: serve quando i due clip hanno origini diverse */
export function netto(per, nome, o = {}) { for (const a of per.az.values()) { a.w = 0; a.v = 0; } per.fai(nome, { ...o, subito: true, fade: .01 }); }
/** fino a dove arriva un raggio prima di un'auto (rettangoli) */
export function raggioAuto(auto, x, z, dx, dz, L, sp, no) {
  let m = L; for (const v of auto) { if (v === no || v.morta) continue; const ox = x - v.pos.x, oz = z - v.pos.z, R = L + v.meta.lunghezza / 2 + 1; if (ox * ox + oz * oz > R * R) continue; const s = Math.sin(v.r), c = Math.cos(v.r), a = ox * c - oz * s, b = ox * s + oz * c, da = dx * c - dz * s, db = dx * s + dz * c, A = v.meta.larghezza / 2 + sp, B = v.meta.lunghezza / 2 + sp; let t0 = 0, t1 = m;
    if (Math.abs(da) < 1e-6) { if (Math.abs(a) > A) continue; } else { let p = (-A - a) / da, q = (A - a) / da; if (p > q) [p, q] = [q, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, q); } if (Math.abs(db) < 1e-6) { if (Math.abs(b) > B) continue; } else { let p = (-B - b) / db, q = (B - b) / db; if (p > q) [p, q] = [q, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, q); } if (t1 >= t0 && t0 < m) m = t0; } return m;
}
export class Pedone {
  constructor(M, persona, x, z, r = 0) {
    this.M = M; this.G = M.G; this.id = numero++; this.persona = persona; this.pos = new THREE.Vector3(x, M.quota(x, z), z); this.r = r; this.vel = { x: 0, z: 0 }; this.v = 0; this.raggio = .26; this.salute = 100; this.stato = 'cammina'; this.donna = persona.donna; this.anziano = persona.anziano; this.eta = persona.meta.eta || 'adulto'; this.nomeP = persona.nome;
    const B = movimento(persona.base.cammina); this.passo = B.velocita * (this.anziano ? fra(1, 1.35) : fra(.92, 1.12)); this.corsa = this.anziano ? 2.1 : this.donna ? fra(4, 4.6) : fra(4.4, 5.2); this.vm = 0; this.dir = { x: Math.sin(r), z: Math.cos(r) }; this.occhi = null; this.lato = fra(.1, .42); this.t = 0; this.tP = rnd() * .3; this.tS = 0; this.dt = 0; this.dist = 0; this.fermoDa = 0; this.vuoto = 0; this.ax = x; this.az = z; this.px = x; this.pz = z; this.tProg = 1; this.noia = fra(8, 40); this.fastidio = 0; this.mani = []; this.forza = this.donna ? .75 : this.eta === 'giovane' ? 1.1 : 1;
    const k = rnd(); this.carattere = this.anziano ? (k < .6 ? 'chiama' : 'fugge') : this.donna ? (k < .14 ? 'difende' : k < .45 ? 'chiama' : 'fugge') : k < .44 ? 'difende' : k < .62 ? 'chiama' : 'fugge'; persona.g.position.copy(this.pos); persona.g.rotation.set(0, r, 0);
  }
  /** quota del pavimento: di solito quella del paese; in una stanza lontana dal terreno resta quella data */
  quota(x, z, y) { return this.piano ?? this.M.quota(x, z, y); }
  quotaData(y) { this.piano = null; if (y === undefined) return; if (Math.abs(this.M.quota(this.pos.x, this.pos.z, y) - y) > .12) this.piano = y; this.pos.y = y; }
  get ko() { return this.stato === 'terra' || this.stato === 'cade' || this.stato === 'vola' || this.stato === 'alza' || this.morto; }
  get libero() { return this.stato === 'cammina' || this.stato === 'aspetta' || this.stato === 'sosta' || this.stato === 'siede' || this.stato === 'guarda'; }
  get giu() { return this.stato === 'terra' || this.stato === 'cade' || this.stato === 'vola'; }
  voce(tipo) { const M = this.M; if (this.zitto > M.ora || M.voci > 3) return; this.zitto = M.ora + 2.2; M.voci++; M.G.bus.di('voce', { tipo, p: this.pos, donna: this.donna, eta: this.eta, chi: this }); }
  /** mette un oggetto in mano; sparisce quando la persona cambia attivita */
  tiene(nome, lato = 'r', pos, rot) { const o = this.M.oggetto(nome); if (!o) return; this.mani.push(this.persona.inMano(o, lato, pos, rot)); this.presa = { o, nome, mano: this.persona.ossa.get('hand_' + lato), testa: this.persona.ossa.get('head') }; }
  /** tiene l'oggetto come si deve: il bicchiere dritto (si inclina alla bocca), lo schermo verso gli occhi, il telefono all'orecchio */
  impugna() {
    const { o, nome, mano, testa } = this.presa; if (nome === 'macchina_foto' || !mano || !testa) return; testa.updateWorldMatrix(true, false); mano.updateWorldMatrix(true, false); _a.setFromMatrixPosition(testa.matrixWorld); _a.y += .07; mano.getWorldQuaternion(_q); o.position.set(0, -.09, .02); _b.copy(o.position).applyMatrix4(mano.matrixWorld); const s = Math.sin(this.r), c = Math.cos(this.r), clip = this.persona.sopraA?.nome || this.persona.azione?.nome;
    if (nome === 'smartphone') { if (clip === 'telefona') { if (_b.distanceTo(_a) < .3) { const l = (_b.x - _a.x) * c - (_b.z - _a.z) * s > 0 ? 1 : -1; _z.set(-c * l, 0, s * l); _y.set(-s * .45, .9, -c * .45).normalize(); _b.copy(_a).addScaledVector(_z, -.098).addScaledVector(_y, -.045); _b.x += s * .02; _b.z += c * .02; o.position.copy(mano.worldToLocal(_b)); } else { _z.subVectors(_a, _b).normalize(); _y.set(0, 1, 0); } } else { _z.subVectors(_a, _b).normalize(); if (clip === 'foto') _y.set(c, 0, -s); else _y.set(0, 1, 0); } }
    else { const k = cl((.34 - _b.distanceTo(_a)) / .14, 0, 1) * .75; _y.set(-s * k, 1, -c * k).normalize(); _z.set(s, 0, c); }
    _x.crossVectors(_y, _z).normalize(); if (nome === 'smartphone') _y.crossVectors(_z, _x); else _z.crossVectors(_x, _y); _m.makeBasis(_x, _y, _z); _p.setFromRotationMatrix(_m); o.quaternion.copy(_q.invert().multiply(_p)); }
  posaTutto() { for (const f of this.mani) f(); this.mani.length = 0; this.presa = null; }
  /** lascia la compagnia, la panchina, il telefono: torna una persona libera */
  sciogli(alza = true) {
    const s = this.scena; this.scena = null; this.capo = null; this.meta = null; this.occhi = null; this.persona.guarda = null; this.posaTutto(); if (this.stato === 'siede' && alza) this.#inPiedi(); this.persona.smetti(.2, true); this.persona.smetti(.22); this.persona.guardia = false; if (s) this.M.escono(s, this);
  }
  #inPiedi() { const s = this.sedile; if (!s) return; /* gia' in piedi: panchina travolta e poi spavento */ const a = s.r; this.pos.set(s.x + Math.sin(a) * .5, 0, s.z + Math.cos(a) * .5); this.pos.y = this.M.quota(this.pos.x, this.pos.z, s.y + .3); this.r = a; s.preso = null; this.sedile = null; const g = this.persona.g; g.position.copy(this.pos); netto(this.persona, this.persona.base.fermo); this.persona.smetti(.05); }
  // ---------- sedersi
  siede(s, clip, subito) {
    this.sedile = s; s.preso = this; this.stato = 'siede'; this.vel.x = this.vel.z = 0; this.vm = 0; this.r = s.r; this.clipSeduto = clip; const P = this.persona, a = s.r, o = [s.x + Math.sin(a) * .414, s.z + Math.cos(a) * .414]; this.pos.set(s.x, s.y - .47, s.z); P.muovi(0);
    if (subito) { this.#seduto(clip); return; } P.g.position.set(o[0], this.M.quota(o[0], o[1], s.y), o[1]); P.g.rotation.set(0, a, 0); this.siedendo = true; P.fai('si_siede', { fade: .25, tieni: true, poi: () => { if (this.stato === 'siede') this.#seduto(clip); } });
  }
  #seduto(clip) { const s = this.sedile, P = this.persona; this.siedendo = false; netto(P, clip, { ciclo: true, da: rnd() * 5 }); P.g.position.set(s.x, s.y + .2, s.z); P.g.rotation.set(0, s.r, 0); }
  seduta(clip) { if (this.stato !== 'siede' || this.siedendo || this.clipSeduto === clip) return; this.clipSeduto = clip; this.persona.fai(clip, { ciclo: true, fade: .5 }); }
  /** si alza con calma e poi riprende */
  alzati(poi) { if (this.stato !== 'siede') return poi?.(); const s = this.sedile, P = this.persona, a = s.r, x = s.x + Math.sin(a) * .414, z = s.z + Math.cos(a) * .414; P.g.position.set(x, this.M.quota(x, z, s.y), z); netto(P, 'si_alza_da_seduto', { tieni: true, poi: () => { if (this.stato !== 'siede') return; this.sedile.preso = null; this.sedile = null; this.pos.set(x, P.g.position.y, z); this.stato = 'cammina'; P.smetti(.2); poi?.(); } }); this.siedendo = true; }
  // ---------- strada da fare
  /** prende un arco dei marciapiedi partendo dal nodo n */
  prende(e, n) { this.e = e; this.n0 = n; this.n1 = e.a === n ? e.b : e.a; this.k = 1; this.meta = null; this.attesa = 0; if (this.traversa(e)) { this.stato = 'aspetta'; this.tA = 0; } else this.stato = 'cammina'; }
  /** certi tratti segnati come marciapiede tagliano la strada: vanno trattati da attraversamento */
  traversa(e) { if (e.t) return true; if (e.taglia !== undefined) return e.taglia; e.taglia = false; if (e.l > 24) return false; for (let i = 1; i < e.p.length; i++) { const [a, b] = e.p[i - 1], [c, d] = e.p[i], L = Math.hypot(c - a, d - b); if (L < 2.5) continue; for (let k = 1; k < L; k += 1.2) { const x = a + (c - a) * k / L, z = b + (d - b) * k / L; if (!STRADA[this.M.T.tipo(x, z)]) continue; const n = [[1.7, 0], [-1.7, 0], [0, 1.7], [0, -1.7]]; if (n.every(([u, v]) => STRADA[this.M.T.tipo(x + u, z + v)])) return e.taglia = true; } } return false; }
  #v(j) { const e = this.e; return e.a === this.n0 ? e.p[j] : e.p[e.p.length - 1 - j]; }
  /** mette la persona a meta di un arco (alla nascita) */
  suArco(e, n, t) { const V = j => e.a === n ? e.p[j] : e.p[e.p.length - 1 - j]; this.e = e; this.n0 = n; this.n1 = e.a === n ? e.b : e.a; let d = e.l * t, i = 1; for (; i < e.p.length - 1; i++) { const a = V(i - 1), b = V(i), l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < l) break; d -= l; } this.k = i; const a = V(i - 1), b = V(i), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l; d = Math.min(d, l); this.stato = 'cammina'; return { x: a[0] + x * d - z * this.lato, z: a[1] + z * d + x * this.lato, r: Math.atan2(x, z) }; }
  scegliArco(n) {
    const pn = this.G.rete.pn, L = pn[n].v, da = this.e, f = this.G.fuoco, N = pn[n]; let tot = 0, best = null; const lontano = Math.hypot(N.x - f.x, N.z - f.z) > this.M.R * .45;
    for (const e of L) { if (e === da && L.length > 1) continue; const m = pn[e.a === n ? e.b : e.a], dx = m.x - N.x, dz = m.z - N.z, l = Math.hypot(dx, dz) || 1; let w = e.t === 0 ? this.traversa(e) ? .22 : 1 : e.t === 1 ? .1 : .4; w *= 1.25 + (dx * this.dir.x + dz * this.dir.z) / l; if (lontano) w *= 1.3 + ((f.x - N.x) * dx + (f.z - N.z) * dz) / l / (Math.hypot(f.x - N.x, f.z - N.z) || 1); if (e.l < 1.2 && !e.t) w *= .8; if (this.M.povera && !lontano) { const q = e.p[e.p.length >> 1], x = e.p.length > 2 ? q[0] : N.x + dx * .4, z = e.p.length > 2 ? q[1] : N.z + dz * .4; w *= this.M.siVede(x, z) ? 3 : .6; } tot += w; if (rnd() * tot < w) best = e; }
    this.prende(best || da, n);
  }
  /** il punto cade sull'asfalto ma li' accanto c'e' il marciapiede: di quanto spostarsi di lato */
  #marciapiede(x, z, dx, dz) { if (this.traversa(this.e)) return 0; const T = this.M.T, f = o => !STRADA[T.tipo(x - dz * o, z + dx * o)] && (!o || this.M.U.raggio(x, z, -dz * Math.sign(o), dx * Math.sign(o), Math.abs(o) + .3, this.pos.y + .5, .1) >= Math.abs(o) + .3) /* dietro un muro non e' un marciapiede */; if (f(0)) return this.scarto = 0; if (this.scarto && f(this.scarto)) return this.scarto; for (const o of [.7, -.7, 1.4, -1.4, 2.2, -2.2, 3, -3]) if (f(o)) return this.scarto = o + Math.sign(o) * .25; return this.scarto = 0; }
  /** sulla carta certi marciapiedi finiscono in mezzo alla strada: ci si ferma sul bordo, e da li' si sceglie dove andare */
  #finisceInStrada(x, z) { const T = this.M.T, p = this.pos, n = this.G.rete.pn[this.n1]; return !this.capo && !this.traversa(this.e) && STRADA[T.tipo(n.x, n.z)] && !STRADA[T.tipo(p.x, p.z)] && !!STRADA[T.tipo(p.x + x * .7, p.z + z * .7)]; }
  /** direzione verso il punto un po' piu avanti sulla strada */
  #segue() {
    for (let g = 0; g < 4; g++) { const a = this.#v(this.k - 1), b = this.#v(this.k), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-3, x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l, d = (this.pos.x - a[0]) * x + (this.pos.z - a[1]) * z, off = this.e.t ? this.lato * .8 : this.lato, fine = this.k >= this.e.p.length - 1;
      if (l - d < (fine ? this.M.pieno(this.n1) ? 1.5 : this.fermoDa > 1 ? 1.4 /* c'e' gia' qualcuno fermo all'angolo */ : .35 : this.fermoDa > 1.5 ? 1.2 : .5)) { if (fine) return false; this.k++; continue; } if (fine && l - d < 3.4 && this.#finisceInStrada(x, z)) return false; const q = Math.min(l, Math.max(0, d) + 1.9), dd = this.#marciapiede(a[0] + x * q - z * off, a[1] + z * q + x * off, x, z), tx = a[0] + x * q - z * (off + dd) - this.pos.x, tz = a[1] + z * q + x * (off + dd) - this.pos.z, L = Math.hypot(tx, tz) || 1; this.dir.x = tx / L; this.dir.z = tz / L; return true; } return false;
  }
  /** la strada da attraversare e' libera? */
  libera() {
    const pn = this.G.rete.pn, a = pn[this.n0], b = pn[this.n1], mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, T = this.e.l / 1.5 + .8; let occ = null; for (const v of this.M.auto) { const vv = v.v; if (Math.abs(vv) < .8) continue; const s = Math.sin(v.r) * Math.sign(vv), c = Math.cos(v.r) * Math.sign(vv), dx = mx - v.pos.x, dz = mz - v.pos.z, al = dx * s + dz * c, la = Math.abs(dx * c - dz * s), q = Math.abs(vv); if (al < -4 || al > q * T + 5 || la > this.e.l / 2 + 1) continue; if (this.e.t === 2 && al / q > 2.6 && this.tA > 1.4) continue; occ = v; break; } return occ;
  }
  // ---------- pensiero (qualche volta al secondo)
  pensa(dt) {
    const M = this.M; this.t -= dt;
    if (this.stato === 'cammina') {
      if (this.capo) return this.#affianca(); if (this.meta && this.passaggio(this.meta.v || this.passo)) return; if (this.meta) { const m = this.meta, dx = m.x - this.pos.x, dz = m.z - this.pos.z, d = Math.hypot(dx, dz); if (d < (m.R || .35)) { this.meta = null; this.vm = 0; if (m.poi) m.poi(); else this.dopo(); return; } this.dir.x = dx / d; this.dir.z = dz / d; this.vm = m.v || this.passo; if (d < .8 && !m.v) this.vm = Math.min(this.vm, .5 + d); }
      else if (this.e) { if (!this.#segue()) { this.scegliArco(this.n1); return; } this.vm = this.e.t || this.e.taglia ? this.passo * 1.22 : this.passo; if (this.zoppo) this.vm *= .75; if ((this.e.t || this.e.taglia) && this.M.pericolo(this, 2)) this.vm = Math.min(3.6, this.corsa); } else return M.riprendi(this);
      this.#sterza(); if ((this.noia -= dt) < 0) { this.noia = fra(14, 50); if (!this.compagno && !this.e?.t && !this.mani.length) M.capriccio(this); }
    } else if (this.stato === 'aspetta') { this.vm = 0; this.tA += dt; const a = this.G.rete.pn[this.n0], b = this.G.rete.pn[this.n1], r = Math.atan2(b.x - a.x, b.z - a.z); this.giraA = r; const f = Math.floor(this.tA / .55) % 2 ? 1 : -1; this.sguardo ||= new THREE.Vector3(); this.sguardo.set(this.pos.x + Math.sin(r + f * 1.25) * 8, this.pos.y + 1, this.pos.z + Math.cos(r + f * 1.25) * 8); this.persona.guarda = this.sguardo; if (this.tA > fra(.9, 1.5) && !this.libera()) { this.stato = 'cammina'; this.giraA = null; this.persona.guarda = null; } else if (this.tA > 14 && this.e.t !== 2) { this.giraA = null; this.persona.guarda = null; this.scegliArco(this.n0); } }
  }
  #affianca() { // il compagno: sta accanto, dietro se non c'e' posto
    const c = this.capo, M = this.M, s = Math.sin(c.r), k = Math.cos(c.r), w = .68 * this.fianco; let x = c.pos.x + k * w, z = c.pos.z - s * w; const stretto = !c.e?.t && !STRADA[M.T.tipo(c.pos.x, c.pos.z)] && STRADA[M.T.tipo(x, z)] || M.U.raggio(c.pos.x, c.pos.z, k * Math.sign(w), -s * Math.sign(w), .95, c.pos.y + .5, .1) < .95; if (stretto) { x = c.pos.x - s * .95 + k * w * .25; z = c.pos.z - k * .95 - s * w * .25; }
    const dx = x - this.pos.x + c.vel.x * .4, dz = z - this.pos.z + c.vel.z * .4, d = Math.hypot(dx, dz); if (d < .07 || (c.v < .12 && d < .35)) { this.vm = 0; this.giraA = c.stato === 'aspetta' ? c.giraA : null; return; } this.giraA = null; this.dir.x = dx / d; this.dir.z = dz / d; this.vm = Math.min(d * 2.4, c.passo * 1.7 + .4); if (d > 1.6) this.#sterza();
  }
  /** corregge la direzione per non sbattere: poche prove, la prima quasi sempre basta */
  #sterza(L = 1.7) {
    const { M, pos: p } = this, U = M.U, a0 = Math.atan2(this.dir.x, this.dir.z), y = p.y + .42, sulla = STRADA[M.T.tipo(p.x, p.z)] || this.e?.t || this.stato !== 'cammina'; let best = 1e9, ba = 0; for (const da of PROVE) { const x = Math.sin(a0 + da), z = Math.cos(a0 + da); let c = Math.abs(da) * .9 + (da > 0 ? .06 : 0); if (c >= best) break; let d = U.raggio(p.x, p.z, x, z, L, y, .27); if (d < L) c += (L - d) * 3; d = raggioAuto(M.auto, p.x, p.z, x, z, L + .6, .3); if (d < L + .6) c += (L + .6 - d) * 3;
      for (const q of this.vicini) { if (q === this.capo || q.capo === this || q.giu && q.stato !== 'terra') continue; const qx = q.pos.x - p.x, qz = q.pos.z - p.z, av = qx * x + qz * z; if (av < 0 || av > 2.6) continue; const la = Math.abs(qx * z - qz * x); if (la > .66) continue; const verso = -(q.vel.x * x + q.vel.z * z); if (verso < -this.v * .8 && av > 1) continue; c += (2.6 - av) * (verso > .3 ? 1.7 : 1.2); }
      if (!sulla && STRADA[M.T.tipo(p.x + x * .9, p.z + z * .9)]) c += 2.6; if (c < best) { best = c; ba = da; } } if (this.sfinge > 0) { this.sfinge -= .15; ba = this.sfA; } this.dir.x = Math.sin(a0 + ba); this.dir.z = Math.cos(a0 + ba); if (best > 6 && this.vm < 2.5) this.vm *= .35;
  }
  /** sta girando attorno a un ostacolo (sentiero.js): va al prossimo punto del giro. Falso se non c'e' nessun giro in corso */
  passaggio(v) { const L = this.giro; while (L?.length && Math.hypot(L[0][0] - this.pos.x, L[0][1] - this.pos.z) < (L.length > 1 ? .4 : .3)) L.shift(); if (!L?.length || (this.tGiro -= .1) < 0) { this.giro = null; return false; } const x = L[0][0] - this.pos.x, z = L[0][1] - this.pos.z, l = Math.hypot(x, z) || 1; this.dir.x = x / l; this.dir.z = z / l; this.vm = Math.min(v, 3); return true; }
  /** corre in una direzione evitando gli ostacoli */
  corre(x, z, v) { const l = Math.hypot(x, z) || 1; this.dir.x = x / l; this.dir.z = z / l; this.vm = v; this.#sterza(2.6); }
  /** finita una commissione */
  dopo() { this.M.riprendi(this); }
  // ---------- movimento
  muovi(dt) {
    const { pos: p, vel: w, M } = this, acc = this.vm > 2.5 || this.v > 2.5 ? 11 : 5, vx = this.dir.x * this.vm, vz = this.dir.z * this.vm, k = this.vm || this.v > .02 ? 1 : 0; if (this.spinta) { const f = Math.exp(-dt * 6); w.x = this.spinta.x; w.z = this.spinta.z; this.spinta.x *= f; this.spinta.z *= f; if (Math.hypot(this.spinta.x, this.spinta.z) < .15) this.spinta = null; } else if (k) { const dx = vx - w.x, dz = vz - w.z, l = Math.hypot(dx, dz), m = acc * dt; if (l > m) { w.x += dx / l * m; w.z += dz / l * m; } else { w.x = vx; w.z = vz; } }
    const vv = Math.hypot(w.x, w.z), n = Math.max(1, Math.ceil(vv * dt / .16)), x0 = p.x, z0 = p.z; for (let i = 0; i < n; i++) { p.x += w.x * dt / n; p.z += w.z * dt / n; this.solido(); }
    const dx = p.x - x0, dz = p.z - z0, vero = dt > 0 ? Math.hypot(dx, dz) / dt : 0; this.v = Math.min(vv, vero * 1.05 + .05); const y = this.quota(p.x, p.z, p.y); p.y += (y - p.y) * Math.min(1, dt * 14);
    let a = this.giraA; if (a == null && vv > .15 && !this.spinta) a = Math.atan2(w.x, w.z); if (a != null) { const d = giro(a - this.r); this.r = giro(this.r + cl(d * 7, -6, 6) * dt); }
    if (this.persona.guardia) { const s = Math.sin(this.r), c = Math.cos(this.r); this.persona.muovi(w.x * s + w.z * c, w.x * c - w.z * s); } else this.persona.muovi(this.spinta ? 0 : this.v > .06 ? this.v : 0);
    if (this.stato === 'segue' && this.vm > .3) { if ((this.tProg -= dt) < 0) { this.tProg = .7; if (Math.hypot(p.x - this.px, p.z - this.pz) < .3) M.giraAttorno(this, this.segue.pos); this.px = p.x; this.pz = p.z; } }
    else if (this.stato === 'cammina' && this.vm > .3) { if ((this.tProg -= dt) < 0) { this.tProg = 1; const m = Math.hypot(p.x - this.px, p.z - this.pz); this.px = p.x; this.pz = p.z; if (m < .28 && this.meta && this.personaggio && M.giraAttorno(this, this.meta)) return; if (Math.hypot(p.x - this.ax, p.z - this.az) > .8) { this.ax = p.x; this.az = p.z; this.vuoto = 0; } else if (++this.vuoto > 1 && !this.capo) this.#gira(); if (m < .28) this.#bloccato(); else this.fermoDa = Math.max(0, this.fermoDa - 1); } } else { this.px = this.ax = p.x; this.pz = this.az = p.z; this.vuoto = 0; this.tProg = 1; }
  }
  /** fuori da muri, auto e altre persone */
  solido() {
    const { pos: p, M } = this, r = this.raggio; M.U.respingi(p, r, p.y, p.y + 1.7, .34, 2); const a = this.G.veicoli.respingi(p, r, p.y, this.scende); if (a) { M.U.respingi(p, r, p.y, p.y + 1.7, .34, 2); if (Math.abs(a.v) > .6 && this.libero) M.toccato(this, a); }
    for (const q of this.vicini) { if (q === this || q.morto || q.stato === 'legato' || q.stato === 'vola') continue; const R = r + (q.raggio || .26), dx = p.x - q.pos.x, dz = p.z - q.pos.z, d2 = dx * dx + dz * dz; if (q.giu || q.stato === 'alza') { M.lotta.fuoriDaDisteso(p, r, q); continue; } if (d2 >= R * R || d2 < 1e-8 || Math.abs(p.y - q.pos.y) > 1.8) continue; const io = this.stato === 'sosta', lui = q.stato === 'sosta', d = Math.sqrt(d2), e = (R - d) * (q.eGiocatore ? 1 : io === lui ? .5 : io ? 0 : 1); /* chi e' fermo a parlare non viene spinto da chi passa */ p.x += dx / d * e; p.z += dz / d * e; }
  }
  /** cammina ma resta dov'e': la meta e' a ridosso di un ostacolo e la schivata lo riporta indietro (da fuori sembra che tremi). Si considera arrivato e va oltre */
  #gira() { const n = this.vuoto; if (this.meta || !this.e) { if (n === 2 || n > 4) this.M.riprendi(this); return; } if (n < 4) { if (this.k < this.e.p.length - 1) this.k++; else this.scegliArco(this.n1); } else if (n === 4) { [this.n0, this.n1] = [this.n1, this.n0]; this.k = Math.max(1, this.e.p.length - this.k); } else { this.vuoto = 0; if (!this.G.vede(this.pos.x, this.pos.z)) this.via(); else this.M.riprendi(this); } }
  #bloccato() { const n = ++this.fermoDa; if (this.capo) { if (n > 3) { /* ha perso il compagno dietro un ostacolo: va per conto suo invece di camminare sul posto */ this.capo.compagno = null; this.capo = null; this.compagno = null; this.fermoDa = 1; this.M.riprendi(this); } else if (n > 1) { this.sfinge = 1; this.sfA = (n === 2 ? 1 : -1) * 1.5; } return; } if (n === 2 || n === 3) { this.sfinge = 1; this.sfA = (n === 2 ? 1 : -1) * 1.5; } else if (n === 4 && this.meta?.nodo && Math.hypot(this.meta.x - this.pos.x, this.meta.z - this.pos.z) < 2.6) { /* sull'angolo c'e' un'auto ferma: basta esserci arrivati accanto */ const m = this.meta; this.meta = null; this.fermoDa = 0; m.poi(); } else if (n === 4) { if (this.meta || !this.e) this.M.riprendi(this); else { [this.n0, this.n1] = [this.n1, this.n0]; this.k = Math.max(1, this.e.p.length - this.k); } } else if (n > 6) { this.fermoDa = 0; if (!this.G.vede(this.pos.x, this.pos.z)) this.via(); else this.M.riprendi(this); } }
  /** copia la posa sul corpo, con un filo di morbidezza */
  posa(dt) { if (this.stato === 'siede' || this.stato === 'legato' || this.stato === 'vola') return; const g = this.persona.g, k = this.dist < 45 ? Math.min(1, dt * 22) : 1; g.position.x += (this.pos.x - g.position.x) * k; g.position.y += (this.pos.y - g.position.y) * k; g.position.z += (this.pos.z - g.position.z) * k; if (Math.hypot(this.pos.x - g.position.x, this.pos.z - g.position.z) > .6) g.position.copy(this.pos); g.rotation.set(0, this.r, 0); }
  via() { this.M.togli(this); }
}
