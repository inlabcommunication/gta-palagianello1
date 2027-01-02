// Una persona vera: corpo, vestiti tinti, movimenti registrati mescolati fra loro (fermo, cammina, corre, scatta) e azioni.
import * as THREE from 'three'; import { applica } from '../motore/lucistrada.js'; import { gesti } from './mani.js';
import { modello, copia } from '../motore/caricatore.js';
/** oltre questa distanza le persone non fanno piu ombra (lo decide la qualita') */
export const OMBRA = { lontano: 60 };
const cl = THREE.MathUtils.clamp, SFERA = new THREE.Sphere(new THREE.Vector3(0, .95, 0), 1.7), SU = /spine_0[23]|neck|head|clavicle|arm_|hand_|thumb|index|middle|ring|pinky/;
let ANIM = null; const tagliate = new Map(), GAMBE = new Map();
export async function preparaMovimenti() { if (ANIM) return ANIM; const m = await modello('persone/animazioni'); ANIM = { clip: new Map(m.animazioni.map(c => [c.name, c])), meta: m.meta.clip }; return ANIM; }
export const movimento = n => ANIM?.meta[n];
/** le rotazioni di ogni osso in un movimento, da leggere a un istante qualsiasi senza muovere nessuno */
export const tracce = (n, p) => new Map((clipPer(n, p.ossa, p.tipo)?.tracks || []).filter(t => t.name.endsWith('.quaternion')).map(t => [t.name.slice(0, -11), t.createInterpolant()]));
/** la stessa animazione adatta allo scheletro (i passanti non hanno le dita); su=true tiene solo dalla vita in su */
function clipPer(nome, ossa, tipo, su) {
  const k = nome + '|' + tipo + '|' + (su ? 1 : 0); let c = tagliate.get(k); if (c) return c; const o = ANIM.clip.get(nome); if (!o) { console.warn('movimento mancante', nome); return null; }
  c = new THREE.AnimationClip(k, o.duration, o.tracks.filter(t => { const b = t.name.slice(0, t.name.lastIndexOf('.')); return ossa.has(b) && (!su || SU.test(b)); })); tagliate.set(k, c); return c;
}
export function tingi(m, t = {}) {
  const u = m.userData.tinte = { uMaglia: { value: new THREE.Color(t.maglia || '#fff') }, uPantaloni: { value: new THREE.Color(t.pantaloni || '#fff') }, uCapelli: { value: new THREE.Color(t.capelli || '#fff') } };
  m.onBeforeCompile = s => { applica(s); Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uMaglia,uPantaloni,uCapelli;').replace('#include <color_fragment>', '#ifdef USE_COLOR\n vec3 qT=step(.5,vColor.rgb); diffuseColor.rgb*=mix(vec3(1.),uMaglia,qT.r)*mix(vec3(1.),uPantaloni,qT.g)*mix(vec3(1.),uCapelli,qT.b);\n#elif defined(USE_COLOR_ALPHA)\n vec3 qT=step(.5,vColor.rgb); diffuseColor.rgb*=mix(vec3(1.),uMaglia,qT.r)*mix(vec3(1.),uPantaloni,qT.g)*mix(vec3(1.),uCapelli,qT.b);\n#endif'); };
  m.customProgramCacheKey = () => 'persona-tinte'; return m;
}
/** le persone vere hanno la maschera dei colori dentro la trama della ruvidita': rosso maglia, blu pantaloni, trasparenza capelli */
export function tingiMaschera(m, t = {}, rif = [1, 1, 1]) {
  // ogni zona si ridipinge tenendo le ombre e la trama della stoffa vera; senza tinta resta il colore d'origine
  const c = v => { const q = { value: new THREE.Color(v || '#000') }; return q; }, u = m.userData.tinte = { uMaglia: c(t.maglia), uPantaloni: c(t.pantaloni), uCapelli: c(t.capelli) }; u.uSi = { get value() { return SI.set(+(u.uMaglia.value.getHex() > 0), +(u.uPantaloni.value.getHex() > 0), +(u.uCapelli.value.getHex() > 0)); } }; const SI = new THREE.Vector3(), R = new THREE.Vector3(...rif); u.uRif = { value: R }; m.metalness = 0;
  m.onBeforeCompile = s => { applica(s); Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uMaglia,uPantaloni,uCapelli,uSi,uRif;').replace('#include <color_fragment>', '#include <color_fragment>\n#ifdef USE_ROUGHNESSMAP\n { vec4 qM=texture2D(roughnessMap,vRoughnessMapUv); vec3 k=vec3(qM.r,qM.b,1.-qM.a)*uSi,l=vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11)))/uRif; k.x*=1.-smoothstep(6.,12.,l.x); l=min(l,vec3(1.35)); diffuseColor.rgb=mix(diffuseColor.rgb,uMaglia*l.x,k.x); diffuseColor.rgb=mix(diffuseColor.rgb,uPantaloni*l.y,k.y); diffuseColor.rgb=mix(diffuseColor.rgb,uCapelli*l.z,k.z); }\n#endif'); };
  m.customProgramCacheKey = () => 'persona-maschera'; return m;
}
/** chi nasce lontano ma in campo affiora a puntini invece di comparire di colpo (velo.value da 0 a 1) */
function vela(m, velo) {
  const prima = m.onBeforeCompile, k = (m.userData.tinte ? m.customProgramCacheKey() : 'persona') + '-velo'; m.onBeforeCompile = function (s, r) { prima?.call(m, s, r); s.uniforms.uVelo = velo; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uVelo;').replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\n if (uVelo < .99 && fract(52.98 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711, .00584)))) > uVelo) discard;'); };
  m.customProgramCacheKey = () => k; return m;
}
const scegli = (l, f) => l?.length ? l[Math.floor(f() * l.length) % l.length] : undefined;
/** quanto cresce ogni parte, in metri, al massimo dell'allenamento: [all'attacco dell'osso, a meta', in fondo] */ const MUSCOLI = { upperarm: [.041, .050, .020], lowerarm: [.020, .028, .004], clavicle: [.010, .024, .044], spine_03: [.036, .042, .016], spine_02: [.005, .014, .031], neck_01: [.016, .014, .005], thigh: [.016, .024, .013], calf: [.013, .016, .003] };
export class Persona {
  static async crea(nome, o = {}) { const [m] = await Promise.all([modello('persone/' + nome), preparaMovimenti()]); return new Persona(nome, m, o); }
  constructor(nome, m, o = {}) {
    this.velo = { value: 1 }; this.nome = nome; this.meta = m.meta; this.g = copia(m); if (m.meta.scala) this.g.scale.setScalar(m.meta.scala); /* chi e' piu' basso del suo modello */ this.donna = m.meta.sesso === 'f'; this.anziano = m.meta.eta === 'anziano'; const ossa = this.ossa = new Map(), caso = o.caso || Math.random; this.lod = [null, null]; const T = m.meta.tinte || {}, tinte = this.tinte = o.tinte || { maglia: scegli(T.maglia, caso), pantaloni: scegli(T.pantaloni, caso), capelli: scegli(T.capelli, caso) }; const mat = new Map();
    this.g.traverse(n => { if (n.isBone || (!n.isMesh && n.name)) ossa.set(n.name, n); if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; n.boundingSphere = SFERA; n.frustumCulled = !o.sempre; let x = mat.get(n.material); if (!x) { x = n.material.clone(); x.alphaTest = x.alphaTest || .5; x.transparent = false; if (m.meta.maschera) tingiMaschera(x, tinte, m.meta.maschera); else if (x.vertexColors) tingi(x, tinte); vela(x, this.velo); mat.set(n.material, x); } n.material = x; let p = n, l = 0; while (p && p !== this.g) { if (p.name === 'lod1') l = 1; p = p.parent; } this.lod[l] = n; } });
    this.materiali = [...mat.values()]; this.tipo = ossa.has('index_01_l') ? 'piene' : 'ridotte'; this.mx = new THREE.AnimationMixer(this.g); this.az = new Map(); this.vel = 0; this.lato = 0; this.fase = caso(); this.corrente = null; this.sopraN = null; this.tempoA = 0; this.accumulo = 0; this.vedi = 0; this.livello(0); this.g.userData.persona = this;
    const D = this.donna, A = this.anziano; this.base = { fermo: o.fermo || (D ? 'fermo_donna' : caso() < .5 ? 'fermo' : 'fermo_2'), cammina: o.cammina || (A ? 'cammina_anziano' : D ? 'cammina_donna' : caso() < .25 && o.passante ? 'cammina_tasche' : 'cammina'), corri: D ? 'corri_donna' : 'corri', scatta: 'scatta' }; this.guardia = false;
    this.bacino = ossa.get('pelvis'); this.gamba = GAMBE.get(nome) ?? this.#misuraGamba(nome); this.yBacino = null;
  }
  livello(l) { if (this.vedi === l && this.pronto) return; this.pronto = true; this.vedi = l; if (this.lod[0]) this.lod[0].visible = l === 0 || (l === 1 && !this.lod[1]); if (this.lod[1]) this.lod[1].visible = l === 1; this.g.visible = l < 2; }
  /** i muscoli di chi si allena: k da 0 (com'era) a 1 (allenatissimo). La pelle si allarga attorno all'asse di ogni osso (braccia, spalle, petto, dorso, un po' le gambe): cosi' i vestiti a due strati, tipo il colletto, restano insieme. La sagoma e' una copia solo di questa persona */
  muscoli(k) {
    k = Math.round(cl(k, 0, 1) * 40) / 40; if (k === (this.forte || 0)) return; this.forte = k;
    for (const n of this.lod) {
      if (!n?.skeleton) continue; let M = n.userData.muscoli;
      if (!M) { const g = n.geometry = n.geometry.clone(), p = g.attributes.position, J = g.attributes.skinIndex, W = g.attributes.skinWeight, base = new Float32Array(p.count * 3), sp = new Float32Array(p.count * 3), v = new THREE.Vector3(), q = new THREE.Vector3(), u = this.donna ? .5 : 1;
        const B = n.skeleton.bones.map((b, i) => { const m = MUSCOLI[b.name.replace(/_[lr]$/, '')]; if (!m) return null; const f = (b.name === 'spine_03' && b.children.find(c => c.name === 'neck_01')) || b.children.find(c => c.isBone); if (!f) return null; const verso = n.skeleton.boneInverses[i]; return { m, verso, torna: new THREE.Matrix3().setFromMatrix4(verso).invert(), asse: f.position.clone().normalize(), l: f.position.length() }; });
        for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).toArray(base, i * 3); for (let j = 0; j < 4; j++) { const w = W.getComponent(i, j), b = w > .01 && B[J.getComponent(i, j)]; if (!b) continue; q.copy(v).applyMatrix4(b.verso); const a = q.dot(b.asse), t = cl(a / b.l, 0, 1) * 2; q.addScaledVector(b.asse, -a); const r = q.length(); if (r < 1e-4) continue; const quanto = t < 1 ? b.m[0] + (b.m[1] - b.m[0]) * t : b.m[1] + (b.m[2] - b.m[1]) * (t - 1); q.multiplyScalar(quanto * u * w * Math.min(1, r / .035) / r).applyMatrix3(b.torna); sp[i * 3] += q.x; sp[i * 3 + 1] += q.y; sp[i * 3 + 2] += q.z; } }
        g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(base), 3)); M = n.userData.muscoli = { base, sp }; }
      const p = n.geometry.attributes.position, a = p.array; for (let i = 0; i < a.length; i++) a[i] = M.base[i] + M.sp[i] * k; p.needsUpdate = true;
    }
  }
  /** i movimenti hanno il bacino all'altezza di un modello solo: chi ha le gambe piu' corte resterebbe sospeso (fino a 28 cm). Una volta per modello si misura quanto manca fra le suole e terra, e il bacino scende in proporzione */
  #misuraGamba(nome) {
    let k = 1; const c = clipPer(this.donna ? 'fermo_donna' : 'fermo', this.ossa, this.tipo), n = this.lod[1] || this.lod[0], b = this.bacino; if (c && n?.skeleton && b) { const mx = new THREE.AnimationMixer(this.g); mx.clipAction(c).play(); mx.update(.001); this.g.updateMatrixWorld(true); const y = b.position.y, p = n.geometry.attributes.position, v = new THREE.Vector3(); let m = 9; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); n.applyBoneTransform(i, v); m = Math.min(m, v.applyMatrix4(n.matrixWorld).y); } if (y > .5 && m < .5) k = cl((y - m + .01) / y, .6, 1.1); mx.stopAllAction(); mx.uncacheRoot(this.g); } GAMBE.set(nome, k); return k;
  }
  #a(nome, su) { const k = nome + (su ? '^' : ''); let a = this.az.get(k); if (a) return a; const c = clipPer(nome, this.ossa, this.tipo, su); if (!c) return null; const x = this.mx.clipAction(c); x.enabled = true; x.play(); x.weight = 0; x.timeScale = 0; a = { x, w: 0, v: 0, r: 8, m: ANIM.meta[nome], d: c.duration, nome, su }; this.az.set(k, a); return a; }
  /** fa un'azione. o: {fade, ritmo, da, ciclo, tieni (resta sull'ultima posa), poi: f(), su: solo dalla vita in su} */
  fai(nome, o = {}) {
    const a = this.#a(nome, o.su); if (!a) { o.poi?.(); return 0; } if (o.su) { if (this.sopraA && this.sopraA !== a) this.sopraA.v = 0; this.sopraA = a; } else { if (this.azione && this.azione !== a) { this.azione.v = 0; } this.azione = a; }
    a.t = o.da ?? 0; a.ritmo = o.ritmo ?? 1; a.ciclo = o.ciclo ?? a.m.ciclo; a.tieni = !!o.tieni; a.poi = o.poi || null; a.v = 1; a.r = 1 / Math.max(.01, o.fade ?? .18); a.finita = false; a.pesoSu = o.su ? 24 : 1; a.eventi = o.eventi ? o.eventi.map(e => ({ ...e, fatto: false })) : null; if (o.subito) a.w = 1; return a.d / a.ritmo;
  }
  /** torna a camminare/stare fermo */
  smetti(fade = .2, su = false) { const a = su ? this.sopraA : this.azione; if (a) { a.v = 0; a.r = 1 / Math.max(.01, fade); a.poi = null; } if (su) this.sopraA = null; else this.azione = null; }
  facendo(n) { return n ? this.azione?.nome === n || this.sopraA?.nome === n : !!this.azione; }
  get tempo() { return this.azione ? this.azione.t : 0; }
  /** velocita in avanti e di lato (m/s) decidono il passo */
  muovi(v, lato = 0) { this.vel = v; this.lato = lato; }
  aggiorna(dt, d = 0) {
    const om = d < OMBRA.lontano; if (om !== this.ombra) { this.ombra = om; this.g.traverse(n => { if (n.isMesh) n.castShadow = om; }); }
    // chi e' lontano si aggiorna meno spesso
    this.accumulo += dt; const ogni = d > 60 ? .12 : d > 30 ? .06 : 0; if (this.accumulo < ogni) return; dt = this.accumulo; this.accumulo = 0; const B = this.base, pesi = {}, v = Math.abs(this.vel), L = Math.abs(this.lato), via = this.azione && this.azione.v ? 1 : 0; let f = 0, S = 0;
    if (this.carico) pesi[v < .08 && L < .08 ? 'porta_fermo' : 'porta_cammina'] = 1; /* con una cassa fra le braccia */ else if (v < .08 && L < .08) pesi[this.guardia ? 'guardia' : B.fermo] = 1; else if (L > v) { pesi[this.lato > 0 ? 'passo_sx' : 'passo_dx'] = 1; } else if (this.vel < 0) pesi.indietro = 1; else { const vc = ANIM.meta[B.cammina].velocita, vr = ANIM.meta[B.corri].velocita, vs = ANIM.meta[B.scatta].velocita; if (v < vc * .45) { const k = cl(v / (vc * .45), 0, 1); pesi[this.guardia ? 'guardia' : B.fermo] = 1 - k; pesi[B.cammina] = k; } else if (v < vc * 1.25) pesi[B.cammina] = 1; else if (v < vr * .85) { const k = (v - vc * 1.25) / (vr * .85 - vc * 1.25); pesi[B.cammina] = 1 - k; pesi[B.corri] = k; } else if (v < vr * 1.12) pesi[B.corri] = 1; else { const k = cl((v - vr * 1.12) / (vs - vr * 1.12), 0, 1); pesi[B.corri] = 1 - k; pesi[B.scatta] = k; } }
    for (const n in pesi) { const m = ANIM.meta[n]; if (m.velocita) { f += pesi[n] * cl((L > v ? L : v) / m.velocita, .35, 2.2) / m.durata; S += pesi[n]; } } const fPrima = this.fase; if (S > .01) this.fase += dt * f / S; if (S > .5 && this.suPasso && Math.floor(fPrima * 2) !== Math.floor(this.fase * 2)) this.suPasso(this, v); this.fase %= 1;
    for (const n in pesi) { const a = this.#a(n); if (a && a !== this.azione) { a.v = pesi[n] * (via ? 0 : 1); a.r = 7; a.base = true; } } for (const a of this.az.values()) if (a.base && !(a.nome in pesi) && a !== this.azione) a.v = 0;
    for (const a of this.az.values()) {
      a.w += cl(a.v - a.w, -dt * a.r, dt * a.r); if (a.base && a !== this.azione && a !== this.sopraA) { const m = a.m; if (m.velocita) a.x.time = (((this.fase + (m.passi?.[0] || 0) / m.durata) % 1 + 1) % 1) * a.d; else { a.t = ((a.t || 0) + dt) % a.d; a.x.time = a.t; } if (this.azione === a) a.base = false; }
      else if (a.t !== undefined && (a.w > 0 || a.v > 0)) { a.base = false; const p = a.t; a.t += dt * a.ritmo; if (a.eventi) for (const e of a.eventi) if (!e.fatto && a.t >= e.t) { e.fatto = true; e.f(); } if (a.t >= a.d) { if (a.ciclo) a.t %= a.d; else { a.t = a.d - 1e-4; if (!a.finita) { a.finita = true; const g = a.poi; a.poi = null; if (!a.tieni) { if (this.azione === a) this.smetti(.22); else if (this.sopraA === a) this.smetti(.22, true); } g?.(); } } } a.x.time = Math.max(0, a.t); }
      a.x.weight = a.w * (a.su ? a.pesoSu : 1); a.x.enabled = a.w > .002; }
    this.mx.update(dt); { const b = this.bacino; if (b && b.position.y !== this.yBacino) { if (b.position.y > 0) b.position.y *= this.gamba; this.yBacino = b.position.y; } } if (this.guarda) this.#testa(dt); if (this.azione && (this.dopo || this.vedi === 0 && d < 16) || this.posata) gesti(this, dt); if (d < 40) this.regge?.(dt); this.scala?.(dt); this.arma?.(dt);
  }
  /** gira la testa verso un punto del mondo (Vector3) */
  #testa(dt) { const h = this.ossa.get('head') || this.ossa.get('neck_01'); if (!h) return; const p = this.guarda.isVector3 ? this.guarda : this.guarda.pos; if (!p) return; const dx = p.x - this.g.position.x, dz = p.z - this.g.position.z; let a = Math.atan2(dx, dz) - this.g.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); const d = Math.hypot(dx, dz), giu = cl(((p.y ?? this.g.position.y) - this.g.position.y) / Math.max(1, d), -.5, .5), ok = Math.abs(a) < 1.9 && d < 14; this.tg = (this.tg || 0) + (cl(ok ? a : 0, -1.15, 1.15) - (this.tg || 0)) * Math.min(1, dt * 6); this.tp = (this.tp || 0) + ((ok ? -giu : 0) - (this.tp || 0)) * Math.min(1, dt * 6); h.rotation.y += this.tg * .75; h.rotation.x += this.tp * .6; }
  /** mette un oggetto in mano; ritorna una funzione per toglierlo */
  /** una cassa tenuta davanti con tutte e due le mani, anche camminando; ritorna una funzione per posarla */ porta(o) { const [x, y, z] = ANIM.meta.porta_fermo.oggetto; o.position.set(x, y * this.gamba, z); o.rotation.set(0, 0, 0); this.g.add(o); this.carico = o; return () => { if (this.carico === o) this.carico = null; o.removeFromParent(); }; }
  inMano(o, lato = 'r', pos = [0, -.09, .02], rot = [0, 0, 0]) { const m = this.ossa.get('hand_' + lato); if (!m) return () => { }; o.position.set(...pos); o.rotation.set(...rot); m.add(o); return () => o.removeFromParent(); }
  via() { this.mx.stopAllAction(); this.mx.uncacheRoot(this.g); this.g.removeFromParent(); for (const m of this.materiali) m.dispose(); this.g.traverse(n => { if (n.isSkinnedMesh) n.skeleton.dispose(); }); }
}
