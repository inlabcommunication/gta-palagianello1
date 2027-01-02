// Le mani vicino al viso: la forchetta arriva alla bocca, lo spazzolino ai denti, i palmi si appoggiano sulle guance e niente attraversa la faccia.
// I movimenti registrati valgono per un corpo solo; qui, dopo il movimento, il braccio si piega quel che serve per il viso di ognuno, misurato sul suo modello.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Qn = () => new THREE.Quaternion(), cl = THREE.MathUtils.clamp, sm = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const A = V(), B = V(), E = V(), t1 = V(), t2 = V(), t3 = V(), t4 = V(), t5 = V(), q1 = Qn(), q2 = Qn(), q3 = Qn(), SU = V(0, 1, 0), DITA = ['thumb', 'index', 'middle', 'ring', 'pinky'], visi = new Map();
/** gira un osso di dq (nel mondo) */
function gira(o, dq) { o.parent.getWorldQuaternion(q2); q3.copy(q2).invert().multiply(dq).multiply(q2); o.quaternion.premultiply(q3); o.updateWorldMatrix(false, true); }
/** porta polso (o caviglia) in T, nel mondo, piegando gomito e spalla; il gomito resta dalla sua parte. q = come sta la mano, se no resta com'era */
export function arto(p, tipo, s, T, q = null) {
  const [a, b, e] = (tipo === 'gamba' ? ['thigh_', 'calf_', 'foot_'] : ['upperarm_', 'lowerarm_', 'hand_']).map(n => p.ossa.get(n + s)); if (!a || !b || !e) return; const qm = e.getWorldQuaternion(Qn()); A.setFromMatrixPosition(a.matrixWorld); B.setFromMatrixPosition(b.matrixWorld); E.setFromMatrixPosition(e.matrixWorld);
  const l1 = A.distanceTo(B), l2 = B.distanceTo(E), td = t1.copy(T).sub(A); let L = cl(td.length(), Math.abs(l1 - l2) + .02, (l1 + l2) * .997); td.normalize(); const ce = t2.copy(E).sub(A).normalize(), pd = t3.copy(B).sub(A); pd.addScaledVector(ce, -pd.dot(ce)); if (pd.length() < .01) pd.set(0, -1, 0); pd.applyQuaternion(q1.setFromUnitVectors(ce, td)); pd.addScaledVector(td, -pd.dot(td)).normalize();
  const co = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), G = t4.copy(A).addScaledVector(td, l1 * co).addScaledVector(pd, l1 * Math.sqrt(Math.max(0, 1 - co * co))), F = t5.copy(A).addScaledVector(td, L);
  gira(a, q1.setFromUnitVectors(B.sub(A).normalize(), t2.copy(G).sub(A).normalize())); B.setFromMatrixPosition(b.matrixWorld); E.setFromMatrixPosition(e.matrixWorld); gira(b, q1.setFromUnitVectors(E.sub(B).normalize(), t2.copy(F).sub(B).normalize()));
  e.parent.getWorldQuaternion(q2); e.quaternion.copy(q2.invert().multiply(q || qm)); e.updateWorldMatrix(false, true);
}
/** com'e' fatta la mano a riposo: verso le dita, verso il palmo, centro del palmo. Chi non ha le dita usa quelle di tutti */
function mano(p, s) {
  const k = '_mano' + s; if (p[k]) return p[k]; const u = s === 'l' ? 1 : -1, P = (n, d) => p.ossa.get(n + '_' + s)?.position.clone() || V(d[0] * u, d[1], d[2]), m = P('middle_01', [.048, -.053, .086]), i = P('index_01', [.03, -.041, .105]), g = P('pinky_01', [.057, -.073, .047]), c = P('middle_02', [.008, -.028, .024]).add(P('middle_03', [.003, -.022, .019])).normalize(), d = m.clone().normalize(), pal = i.sub(g).cross(m).normalize(); if (pal.dot(c) < 0) pal.negate(); pal.addScaledVector(d, -pal.dot(d)).normalize();
  const base = new THREE.Matrix4().makeBasis(d, pal, V().crossVectors(d, pal)); return p[k] = { inv: Qn().setFromRotationMatrix(base).invert(), centro: m.clone().multiplyScalar(.72).addScaledVector(pal, .012), pal, d, punta: m.clone().addScaledVector(d, .05).addScaledVector(pal, .03), presa: m.clone().multiplyScalar(.9).addScaledVector(pal, .026) };
}
const _mm = new THREE.Matrix4(), verso = (p, s, d, pal) => { const x = d.clone().normalize(), y = pal.clone().addScaledVector(x, -pal.dot(x)).normalize(); return Qn().setFromRotationMatrix(_mm.makeBasis(x, y, V().crossVectors(x, y))).multiply(mano(p, s).inv); };
/** il viso di questo modello, nello spazio della testa: quanto sporge davanti a quadretti di 6 mm, e dov'e' la bocca (sotto la punta del naso) */
export function viso(p) {
  let R = visi.get(p.nome); if (R) return R; const n = p.lod[0] || p.lod[1], G = n.geometry, P = G.attributes.position, si = G.attributes.skinIndex, sw = G.attributes.skinWeight, S = n.skeleton, k = S.bones.findIndex(b => b.name === 'head'), M = new THREE.Matrix4().multiplyMatrices(S.boneInverses[k], n.bindMatrix), I = G.index, X = new Float32Array(P.count * 3), ok = new Uint8Array(P.count), q = .006, mappa = new Map();
  for (let i = 0; i < P.count; i++) { let w = 0; for (let j = 0; j < 4; j++) if (si.getComponent(i, j) === k) w += sw.getComponent(i, j); ok[i] = w > .5; t1.fromBufferAttribute(P, i).applyMatrix4(M).toArray(X, i * 3); }
  for (let t = 0, N = I ? I.count : P.count; t < N; t += 3) { const [a, b, c] = [0, 1, 2].map(j => I ? I.getX(t + j) : t + j); if (!ok[a] || !ok[b] || !ok[c]) continue; const [ax, ay, az] = X.subarray(a * 3, a * 3 + 3), [bx, by, bz] = X.subarray(b * 3, b * 3 + 3), [cx, cy, cz] = X.subarray(c * 3, c * 3 + 3), D = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(D) < 1e-10) continue;
    for (let u = Math.ceil(Math.min(ax, bx, cx) / q); u <= Math.max(ax, bx, cx) / q; u++) for (let w = Math.ceil(Math.min(ay, by, cy) / q); w <= Math.max(ay, by, cy) / q; w++) { const x = u * q, y = w * q, l = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / D, m = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / D; if (l < -1e-6 || m < -1e-6 || l + m > 1.000001) continue; const z = l * az + m * bz + (1 - l - m) * cz, h = u * 4096 + w; if (!(mappa.get(h) >= z)) mappa.set(h, z); } }
  const fronte = (x, y) => mappa.get(Math.round(x / q) * 4096 + Math.round(y / q)); let naso = [0, .05, -9]; for (let y = -.02; y < .1; y += .003) for (const x of [-.006, 0, .006]) { const z = fronte(x, y); if (z > naso[2]) naso = [x, y, z]; } const by = naso[1] - .031; visi.set(p.nome, R = { fronte, naso, bocca: V(0, by, Math.max(fronte(0, by) ?? .1, fronte(.006, by) ?? .1)) }); return R;
}
/** le punte e le nocche di una mano, nel mondo */
function punti(p, s) { const L = [], h = p.ossa.get('hand_' + s), M = mano(p, s); if (!h) return L; for (const n of DITA) { let u = null; for (const k of ['01', '02', '03']) { const o = p.ossa.get(`${n}_${k}_${s}`); if (!o) continue; const v = V().setFromMatrixPosition(o.matrixWorld); L.push(v); if (u) L.push(V().lerpVectors(u, v, .5)); u = v; if (k === '03') L.push(o.localToWorld(o.position.clone().multiplyScalar(1.05))); } } if (!L.length) L.push(h.localToWorld(M.punta.clone())); L.push(h.localToWorld(M.centro.clone()), h.localToWorld(M.d.clone().multiplyScalar(.04))); return L; }
/** quanto una mano entra nel viso (metri), e in che punto della testa */
export function dentro(p, s, r = .009) { const h = p.ossa.get('head'), F = viso(p); let m = 0; for (const v of punti(p, s)) { h.worldToLocal(v); if (v.z < -.01) continue; /* di lato e dietro: capelli e orecchie si toccano */ const z = F.fronte(v.x, v.y); if (z !== undefined && z > .03) m = Math.max(m, Math.min(z + r - v.z, .16)); } return m; }
/** se la mano e' entrata nel viso la porta davanti, senza cambiarne il verso */
function fuori(p, s) { const h = p.ossa.get('head'), e = p.ossa.get('hand_' + s); for (let i = 0; i < 3; i++) { const d = dentro(p, s); if (d < .001) return; const av = V(0, 0, 1).applyQuaternion(h.getWorldQuaternion(q1)); arto(p, 'braccio', s, V().setFromMatrixPosition(e.matrixWorld).addScaledVector(av, d * p.g.scale.y + .002)); } }
/** le dita si stendono (k = 1 del tutto) o si chiudono a pinza */
function stendi(p, s, k) { for (const n of DITA) for (const j of ['01', '02', '03']) p.ossa.get(`${n}_${j}_${s}`)?.quaternion.slerp(q1.identity(), k); p.ossa.get('hand_' + s)?.updateWorldMatrix(false, true); }
/** dal corpo al mondo: x alla sua sinistra, y in alto, z davanti */
const corpo = (p, v) => p.g.localToWorld(v), dirCorpo = (p, v) => v.applyQuaternion(p.g.getWorldQuaternion(q1)), dirTesta = (p, v) => v.applyQuaternion(p.ossa.get('head').getWorldQuaternion(q1));
/** dove si tiene una posata: fra pollice e indice */
function presa(p, s) { const a = p.ossa.get('thumb_03_' + s), b = p.ossa.get('index_03_' + s), h = p.ossa.get('hand_' + s); if (!a || !b) return mano(p, s).presa.clone(); const v = a.localToWorld(a.position.clone().multiplyScalar(.7)).lerp(b.localToWorld(b.position.clone().multiplyScalar(.7)), .5); return h.worldToLocal(v); }
/** un attrezzo lungo l con la punta in T: la mano va dove serve per tenerlo. d = verso della punta, dm e pal = come sta la mano */
function attrezzo(p, s, o, l, T, d, qm, su) { const h = p.ossa.get('hand_' + s), g = presa(p, s), k = p.g.getWorldScale(t1).y; arto(p, 'braccio', s, T.clone().addScaledVector(d, -l).sub(g.clone().multiplyScalar(k).applyQuaternion(qm)), qm); fuori(p, s); const G = h.localToWorld(g), v = T.clone().sub(G).normalize(), z = su ? su.clone().addScaledVector(v, -su.dot(v)).normalize() : null; o.visible = true; o.position.copy(T).addScaledVector(v, -l); if (z) o.quaternion.setFromRotationMatrix(_mm.makeBasis(V().crossVectors(v, z), v, z)); else o.quaternion.setFromUnitVectors(SU, v); if (o.parent) { o.parent.updateWorldMatrix(true, false); o.parent.worldToLocal(o.position); o.quaternion.premultiply(o.parent.getWorldQuaternion(q1).invert()); } }
let FOR = null; /** la forchetta: l'impugnatura e' nell'origine, i rebbi verso l'alto; una forma sola per tutti */
function forchetta(p) { if (!FOR) { const M = new THREE.MeshStandardMaterial({ color: '#d5d8dc', metalness: .85, roughness: .25 }), b = new THREE.MeshStandardMaterial({ color: '#ecd29a', roughness: .6 }), L = [[new THREE.CylinderGeometry(.0032, .0045, .13, 8), 0, .04], [new THREE.BoxGeometry(.02, .012, .003), 0, .11]]; for (const a of [-1, 0, 1]) L.push([new THREE.BoxGeometry(.003, .04, .003), a * .0085, .135]); FOR = { M, b, L, geo: new THREE.SphereGeometry(.0125, 10, 7) }; }
  const g = new THREE.Group(), fa = (geo, m, x, y) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, 0); o.layers.mask = (p.lod[0] || p.lod[1]).layers.mask; g.add(o); return o; }; for (const [geo, x, y] of FOR.L) fa(geo, FOR.M, x, y); g.boccone = fa(FOR.geo, FOR.b, 0, .15); g.boccone.scale.y = .7; g.visible = false; p.g.add(g); return g; }
/** seduto a tavola: t nei 5 secondi del movimento. Dal piatto (davanti, 9 cm sopra la sedia) alla bocca e ritorno, due volte */
function mangia(p, t) {
  const o = p.posata ||= forchetta(p), w = t < 1.9 ? sm(.5, 1.15, t) * (1 - sm(1.45, 1.9, t)) : sm(2.85, 3.5, t) * (1 - sm(3.85, 4.4, t)), F = viso(p), h = p.ossa.get('head'), giro = t < .6 || t > 4.4 || t > 1.9 && t < 2.8 ? Math.sin(t * 7) * .012 : 0, T = corpo(p, V(-.015 + giro, .125, .425 + giro * .6)), M = h.localToWorld(F.bocca.clone().add(V(0, -.002, .004)));
  T.lerp(M, w).addScaledVector(dirCorpo(p, V(-.25, 0, 1)), Math.sin(w * Math.PI) * .05); const d = dirCorpo(p, V(.25, -.74, .5)).lerp(dirTesta(p, V(.42, .3, -1).normalize()), w).normalize(), qa = verso(p, 'r', dirCorpo(p, V(.35, -.4, .8)), dirCorpo(p, V(.6, -.6, -.4))), qb = verso(p, 'r', dirTesta(p, V(.72, .42, -.45)), dirTesta(p, V(-.1, -.6, -.8)));
  attrezzo(p, 'r', o, .15, T, d, qa.slerp(qb, w)); const alla = w > .93; o.boccone.visible = w > .02 && !(p._inBocca ||= alla) && t !== undefined; if (w < .02) p._inBocca = false;
  arto(p, 'braccio', 'l', corpo(p, V(.235, .135, .27)), verso(p, 'l', dirCorpo(p, V(-.3, -.12, .93)), dirCorpo(p, V(-.1, -1, -.05)))); stendi(p, 'l', .5);
}
/** al lavandino, t in secondi: prima i denti, poi acqua sul viso con tutte e due le mani. spazzolino = l'oggetto da tenere */
export function lavati(p, t, spazzolino) {
  p.g.updateWorldMatrix(true, true); const F = viso(p), h = p.ossa.get('head'), S = p.scalaBraccia || 1, conca = s => { const u = s === 'l' ? 1 : -1; return [corpo(p, V(u * .1, .965, .4)), verso(p, s, dirCorpo(p, V(-u * .45, -.1, .9)), dirCorpo(p, V(-u * .1, 1, .15)))]; };
  const den = sm(.1, .6, t) * (1 - sm(2.45, 2.8, t)); spazzolino.visible = false;
  if (den > 0) { const T = h.localToWorld(F.bocca.clone().add(V(.004 + Math.sin(t * 24) * .009, .003, .012))), d = dirTesta(p, V(-.94, .06, -.28).normalize()), [c, q] = conca('l'), qb = verso(p, 'l', dirTesta(p, V(-.62, .5, -.45)), dirTesta(p, V(-.5, -.35, -.8)));
    attrezzo(p, 'l', spazzolino, .13, T.lerp(c.add(dirCorpo(p, V(.05, .1, .02))), 1 - den), d, q.slerp(qb, den), dirTesta(p, V(0, 0, -1))); spazzolino.visible = den > .25; arto(p, 'braccio', 'r', corpo(p, V(-.24, .93, .3)), verso(p, 'r', dirCorpo(p, V(.2, -.25, .95)), dirCorpo(p, V(.05, -1, -.2)))); stendi(p, 'r', .6); return { denti: den, viso: 0 }; }
  const w = sm(3.15, 3.6, t) * (1 - sm(5.1, 5.6, t)), sf = Math.sin((t - 3.6) * 9) * .012 * w;
  for (const s of ['l', 'r']) { const u = s === 'l' ? 1 : -1, [c, q] = conca(s), qv = verso(p, s, dirTesta(p, V(-u * .16, 1, .12)), dirTesta(p, V(-u * .5, .05, -1))), M = mano(p, s), k = p.g.getWorldScale(t1).y; const P = h.localToWorld(V(u * .05, F.bocca.y + .012 + sf, F.bocca.z + .012)), T = P.sub(M.centro.clone().multiplyScalar(k).applyQuaternion(qv)); stendi(p, s, .75 * w); q.slerp(qv, w); arto(p, 'braccio', s, c.lerp(T, w).addScaledVector(dirCorpo(p, V(u * .3, 0, 1)), Math.sin(w * Math.PI) * .04), q); fuori(p, s); }
  return { denti: 0, viso: w };
}
/** sotto la doccia: tutte e due le mani fra i capelli, che strofinano in cerchio. w = 0..1 quanto sono salite */
export function lavaCapelli(p, t, w = 1) {
  p.g.updateWorldMatrix(true, true); const h = p.ossa.get('head'), k = p.g.getWorldScale(t1).y; if (!h) return; gira(h, q1.setFromAxisAngle(dirCorpo(p, V(1, 0, 0)), .1 * w + Math.sin(t * 2.1) * .03)); p.g.updateWorldMatrix(true, true); const y = viso(p).naso[1];
  for (const s of ['l', 'r']) { const u = s === 'l' ? 1 : -1, a = t * 7 + (u > 0 ? 0 : 2.2), qv = verso(p, s, dirTesta(p, V(-u * .5, .8, -.2 + Math.sin(a) * .12)), dirTesta(p, V(-u * .9, -.5, -.12))), M = mano(p, s), P = h.localToWorld(V(u * (.082 + Math.cos(a) * .006), y + .066 + Math.sin(a) * .02, .012 + Math.cos(a) * .026)), T = P.sub(M.centro.clone().multiplyScalar(k).applyQuaternion(qv)), e = p.ossa.get('hand_' + s), da = V().setFromMatrixPosition(e.matrixWorld), q = e.getWorldQuaternion(Qn()).slerp(qv, w);
    stendi(p, s, .45 * w); /* prima il gomito in fuori, poi la mano su: se no il braccio passa davanti alla faccia */ arto(p, 'braccio', s, da.clone().lerp(corpo(p, V(u * .62, 1.36, .2)), Math.min(1, w * 1.6)), q); arto(p, 'braccio', s, da.lerp(T, w).addScaledVector(dirCorpo(p, V(u * .2, 0, 1)), Math.sin(w * Math.PI) * .12), q); fuori(p, s); }
}
/** la mano destra stringe un manico in T; u = dove punta l'attrezzo. Se il braccio non basta si piega il busto. Torna quanto manca (metri) */
export function impugna(p, T, u) {
  p.g.updateWorldMatrix(true, true); const M = mano(p, 'r'), k = p.g.getWorldScale(V()).y, sin = dirCorpo(p, V(1, 0, .1)), av = dirCorpo(p, V(0, -.6, .8)), pal = sin.addScaledVector(u, -sin.dot(u)).normalize(), d = V().crossVectors(pal, u); if (d.dot(av) < 0) d.negate(); d.addScaledVector(av, .25).normalize(); const q = verso(p, 'r', d, pal), W = T.clone().sub(M.centro.clone().multiplyScalar(k).applyQuaternion(q)), a = p.ossa.get('upperarm_r'), e = p.ossa.get('lowerarm_r'), h = p.ossa.get('hand_r'), pos = o => V().setFromMatrixPosition(o.matrixWorld), lungo = (pos(a).distanceTo(pos(e)) + pos(e).distanceTo(pos(h))) * .96, asse = dirCorpo(p, V(1, 0, 0));
  for (let i = 0, tot = 0; i < 15 && tot < .95 && pos(a).distanceTo(W) > lungo; i++, tot += .065) for (const n of ['spine_01', 'spine_02']) { const o = p.ossa.get(n); if (o) gira(o, Qn().setFromAxisAngle(asse, .0325)); }
  arto(p, 'braccio', 'r', W, q); const curva = V().crossVectors(d, pal).normalize(); for (const n of DITA) for (const [j, g] of [['01', .55], ['02', .6], ['03', .35]]) { const o = p.ossa.get(`${n}_${j}_r`); if (o) gira(o, Qn().setFromAxisAngle(curva, n === 'thumb' ? g * .25 : g)); }
  return h.localToWorld(M.centro.clone()).distanceTo(T);
}
/** una mano (r o l) attorno a qualcosa in T: d = dove vanno le dita, pal = dove guarda il palmo (nel mondo), g = quanto si chiudono 0..1 */
export function stringi(p, s, T, d, pal, g = 1) {
  p.g.updateWorldMatrix(true, true); const M = mano(p, s), k = p.g.getWorldScale(V()).y; pal = pal.clone().normalize(); d = d.clone().addScaledVector(pal, -d.dot(pal)).normalize(); const q = verso(p, s, d, pal), W = T.clone().sub(M.centro.clone().multiplyScalar(k).applyQuaternion(q)); arto(p, 'braccio', s, W, q); const curva = V().crossVectors(d, pal).normalize();
  for (const n of DITA) for (const [j, a] of [['01', .75], ['02', .95], ['03', .6]]) { const o = p.ossa.get(`${n}_${j}_${s}`); if (o) gira(o, Qn().setFromAxisAngle(curva, (n === 'thumb' ? a * .3 : a) * g)); }
}
/** tiene un mazzo di fiori davanti al petto, dritto, anche mentre cammina. o = l'oggetto: i gambi stanno intorno a y = -.05. Torna la funzione che lo toglie */
export function regge(p, o) {
  const h = p.ossa.get('hand_r'), a = p.ossa.get('upperarm_r'); if (!h || !a) return () => { }; const M = mano(p, 'r'), inv = verso(p, 'r', V(0, 0, 1), V(1, 0, 0)).invert(); o.quaternion.copy(inv).multiply(Qn().setFromAxisAngle(V(1, 0, 0), .22)); o.position.copy(M.presa).sub(V(0, -.05, 0).applyQuaternion(o.quaternion)); h.add(o); let w = 0; const mio = dt => {
    /* mentre parla o cammina il mazzo resta su; se la mano fa altro (telefona, abbraccia, raccoglie) la si lascia fare */ const n = p.azione?.nome || '', va = o.visible && (!n || /^(parla|ascolta|ferm|ride|gira)/.test(n)); w += cl((va ? 1 : 0) - w, -dt * 4, dt * 4); if (w < .02) return; p.g.updateWorldMatrix(true, true); const k = p.g.getWorldScale(V()).y, T = V().setFromMatrixPosition(a.matrixWorld).add(dirCorpo(p, V(.07, -.26, .27)).multiplyScalar(k)), qui = h.localToWorld(M.centro.clone()); stringi(p, 'r', qui.lerp(T, sm(0, 1, w)), dirCorpo(p, V(.25, .1, 1)), dirCorpo(p, V(1, 0, -.2)), w * .8); };
  p.regge = mio; return () => { o.removeFromParent(); if (p.regge === mio) p.regge = null; };
}
/** movimenti in cui le mani si avvicinano al viso: si controlla solo che non lo attraversino */
const VICINE = new Set(['beve_seduto', 'beve_piedi', 'telefona', 'ride', 'impaurito', 'prova_occhiali', 'foto', 'telefono_guarda', 'guardia', 'parata']);
/** dopo ogni movimento, per chi sta vicino */
export function gesti(p, dt) {
  const a = p.azione, n = a?.w > .3 ? a.nome : ''; if (n !== 'mangia_seduto') { if (p.posata) { p.posata.removeFromParent(); p.posata = null; } } if (p.dopo) return p.dopo(dt); if (p.vedi) return; if (n === 'mangia_seduto') { p.g.updateWorldMatrix(true, true); mangia(p, a.t); } else if (VICINE.has(n)) { p.g.updateWorldMatrix(true, true); fuori(p, 'l'); fuori(p, 'r'); }
}
/** il palmo appoggiato su un piano (il bordo di un muretto): T = punto sul piano, av = davanti. w = 0..1 quanto ci e' arrivata la mano; il gomito sta in fuori */
export function appoggia(p, s, T, av, w = 1) {
  const h = p.ossa.get('hand_' + s), a = p.ossa.get('upperarm_' + s); if (!h || !a) return; const u = s === 'l' ? 1 : -1, M = mano(p, s), k = p.g.getWorldScale(V()).y, lato = V().crossVectors(SU, av).normalize().multiplyScalar(u), q = verso(p, s, av.clone().addScaledVector(lato, -.25).addScaledVector(SU, -.12), V(0, -1, 0)), W = T.clone().addScaledVector(SU, .012).sub(M.centro.clone().multiplyScalar(k).applyQuaternion(q)), P0 = V().setFromMatrixPosition(h.matrixWorld), q0 = h.getWorldQuaternion(Qn());
  /* prima il gomito in fuori e un po' indietro, poi la mano al suo posto: cosi' non si torce */ arto(p, 'braccio', s, V().setFromMatrixPosition(a.matrixWorld).addScaledVector(av, .3).addScaledVector(lato, .22).addScaledVector(SU, -.1)); arto(p, 'braccio', s, P0.lerp(W, w), q0.slerp(q, w)); stendi(p, s, .55 * w);
}
