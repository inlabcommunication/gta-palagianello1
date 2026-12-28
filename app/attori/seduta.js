// Chi sale su un mezzo ci sta dentro: il sedile e' uno solo per modello d'auto, le persone no. Si guarda quanto e' alta la testa e dove sono i piedi nella posa da seduti,
// quanto sono alti tetto e parabrezza e dov'e' il pianale proprio li', e si trova la seduta giusta: un po' piu' giu' o piu' su, e solo se non basta la figura un filo piu' piccola.
import * as THREE from 'three'; import { movimento, tracce } from './persona.js'; import { arto } from './mani.js'; import { pedala } from './pedali.js';
const Q = .02, FIN = .34, ARIA = .03, GIU_MAX = .13, MINIMA = .8, _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion();
const carrozze = new Map(), profili = new Map(), regole = new Map();
/** altezza del tetto e del pianale a quadretti di 2 cm, una volta per modello di mezzo. Si legge dalla vista vera, nello spazio del mezzo */
function carrozza(vista) {
  let C = carrozze.get(vista.nome); if (C) return C; const su = new Map(), giu = new Map(), avanti = new Map(), g = vista.g, inv = new THREE.Matrix4(); g.updateMatrixWorld(true); inv.copy(g.matrixWorld).invert();
  const giro = (n, dentro) => { if (/^(lontano|volante|sterzo|gomma|ruota|cavalletto)/.test(n.name) || n.isSkinnedMesh || n.userData.persona || n.isSprite) return; if (n.isMesh) dentro.push(n); for (const f of n.children) giro(f, dentro); }, L = []; for (const f of g.children) giro(f, L);
  for (const n of L) { const G = n.userData.orig || n.geometry, P = G.attributes.position, I = G.index, N = I ? I.count : P.count; _m.multiplyMatrices(inv, n.matrixWorld); const V = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) _a.fromBufferAttribute(P, i).applyMatrix4(_m).toArray(V, i * 3);
    for (let t = 0; t < N; t += 3) { const i = (I ? I.getX(t) : t) * 3, j = (I ? I.getX(t + 1) : t + 1) * 3, k = (I ? I.getX(t + 2) : t + 2) * 3, ax = V[i], az = V[i + 2], bx = V[j], bz = V[j + 2], cx = V[k], cz = V[k + 2], D = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(D) < 1e-9) continue; const x0 = Math.ceil(Math.min(ax, bx, cx) / Q), x1 = Math.floor(Math.max(ax, bx, cx) / Q), z0 = Math.ceil(Math.min(az, bz, cz) / Q), z1 = Math.floor(Math.max(az, bz, cz) / Q);
      for (let u = x0; u <= x1; u++) for (let w = z0; w <= z1; w++) { const x = u * Q, z = w * Q, l = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / D, m = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / D; if (l < -1e-6 || m < -1e-6 || l + m > 1.000001) continue; const y = l * V[i + 1] + m * V[j + 1] + (1 - l - m) * V[k + 1], q = u * 4096 + w; if (!(su.get(q) >= y)) su.set(q, y); if (!(giu.get(q) <= y)) giu.set(q, y); }
      if (vista.tre) { /* musetto corto: serve sapere anche fin dove arrivano i piedi */ const ay = V[i + 1], by = V[j + 1], cy = V[k + 1], E = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(E) > 1e-9) for (let u = x0; u <= x1; u++) for (let w = Math.ceil(Math.min(ay, by, cy) / Q); w <= Math.max(ay, by, cy) / Q; w++) { const x = u * Q, y = w * Q, l = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / E, m = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / E; if (l < -1e-6 || m < -1e-6 || l + m > 1.000001) continue; const z = l * az + m * bz + (1 - l - m) * cz, q = u * 4096 + w; if (!(avanti.get(q) >= z)) avanti.set(q, z); } } } }
  const leggi = M => (x, z) => M.get(Math.round(x / Q) * 4096 + Math.round(z / Q)); carrozze.set(vista.nome, C = { tetto: leggi(su), fondo: leggi(giu), muso: leggi(avanti) }); return C;
}
/** i punti piu' sporgenti di un gruppo di ossi (testa con capelli e cappello, piedi con le scarpe), rispetto a quell'osso */
function sporgenze(p, nome, re, quante) {
  const n = p.lod[0] || p.lod[1], G = n.geometry, P = G.attributes.position, si = G.attributes.skinIndex, sw = G.attributes.skinWeight, S = n.skeleton, B = S.bones, k = B.findIndex(b => b.name === nome); if (k < 0) return []; const suo = B.map(b => re.test(b.name)), M = _m.multiplyMatrices(S.boneInverses[k], n.bindMatrix), L = [];
  for (let i = 0; i < P.count; i++) { let w = 0; for (let j = 0; j < 4; j++) if (suo[si.getComponent(i, j)]) w += sw.getComponent(i, j); if (w > .6) L.push(_a.fromBufferAttribute(P, i).applyMatrix4(M).clone()); }
  const scelti = new Set(); for (let i = 0; i < quante; i++) { const y = 1 - 2 * (i + .5) / quante, r = Math.sqrt(1 - y * y), a = i * 2.39996; _b.set(Math.cos(a) * r, y, Math.sin(a) * r); let m = -1e9, q = null; for (const v of L) { const d = v.dot(_b); if (d > m) { m = d; q = v; } } if (q) scelti.add(q); } return [...scelti];
}
/** dove arrivano testa e piedi rispetto al bacino mentre si sta seduti cosi': dipende solo dal modello e dalla posa */
function profilo(p, posa) {
  const k = p.nome + '|' + posa; let R = profili.get(k); if (R) return R; R = { testa: [], piedi: [] }; const c = tracce(posa, p), D = movimento(posa)?.durata || 6, dove = (o, t) => { const q = c.get(o.name); return q ? _q.fromArray(q.evaluate(t)) : _q.copy(o.quaternion); };
  const catena = n => { const L = []; for (let o = p.ossa.get(n); o; o = o.parent) { L.unshift(o); if (o.name === 'pelvis') return L; } return null; };
  const vai = (n, re, quante, passi, meta) => { const L = catena(n), S = sporgenze(p, n, re, quante); if (!L || !S.length) return; for (let i = 0; i < passi; i++) { const t = D * i / passi, M = new THREE.Matrix4(); L.forEach((o, j) => { dove(o, t); M.multiply(_m.compose(j ? o.position : _a.set(0, 0, 0), _q, o.scale)); }); for (const s of S) meta.push(_c.copy(s).applyMatrix4(M).toArray()); } };
  /* il bacino sta sotto un nodo che puo' avere il suo giro: lo si tiene */ vai('head', /^head|^neck/, 90, 12, R.testa); for (const l of ['l', 'r']) vai('foot_' + l, new RegExp(`^(foot|ball)_${l}`), 40, 2, R.piedi);
  profili.set(k, R); return R;
}
/** l'altezza del tetto qui; col tettuccio aperto vale quella del bordo ai due lati, senza tetto (cabrio) niente */
function sopra(C, x, z, libera) { const t = C.tetto(x, z); if (t > libera) return t; const cerca = u => { for (let d = Q; d < .7; d += Q) { const h = C.tetto(x + u * d, z); if (h > libera) return h; } return 9; }, a = cerca(-1), b = cerca(1); return a < 9 && b < 9 ? Math.min(a, b) : 9; }
/** { y, s }: quanto spostare il sedile in altezza e quanto grande tenere la figura */
export function regola(p, vista, sed, posa) {
  if (!vista || vista.moto || !p) return { y: 0, s: 1 }; const k = p.nome + '|' + vista.nome + '|' + posa + '|' + Math.round(sed[0] * 100); let R = regole.get(k); if (R) return R;
  try { const C = carrozza(vista), F = profilo(p, posa), libera = sed[1] + .5; R = null;
    for (let s = 1; s > MINIMA - .001 && !R; s -= .02) { let alto = 9, basso = -9; for (const v of F.testa) { const t = sopra(C, sed[0] + v[0] * s, sed[2] + v[2] * s, libera); if (t > libera) alto = Math.min(alto, t - ARIA - (sed[1] + v[1] * s)); } for (const v of F.piedi) { const t = C.fondo(sed[0] + v[0] * s, sed[2] + v[2] * s); if (t !== undefined && t < FIN) basso = Math.max(basso, t + .01 - (sed[1] + v[1] * s)); }
      const da = Math.max(basso, -GIU_MAX), fine = s < MINIMA + .02; if (da <= alto || fine) R = { y: Math.min(alto, Math.max(0, basso)), s: +s.toFixed(3) }; }
  } catch (e) { console.warn('seduta', p.nome, vista.nome, e.message); R = { y: 0, s: 1 }; }
  regole.set(k, R); return R;
}
const verso = (g, s) => g.scale.set(g.scale.x < 0 ? -s : s, s, s);
/** mette il bacino sul sedile (a ogni fotogramma, dopo aver aggiornato la persona). dx = scarto di lato mentre scavalca il posto accanto */
export function siedi(p, vista, sed, posa, dx = 0) { const b = p.ossa.get('pelvis')?.position; if (!b) return; const r = regola(p, vista, sed, posa); verso(p.g, r.s); p.g.position.set(sed[0] - b.x * r.s + dx, sed[1] + r.y - b.y * r.s, sed[2] - b.z * r.s); if (vista.tre && !p.vedi) piediDentro(p, vista); else if (vista.pedali) pedala(p, vista); }
/** nell'Ape il muso e' corto: i piedi si tirano indietro finche' le punte stanno dentro */
function piediDentro(p, vista) { const C = carrozza(vista), g = vista.g; p.g.updateWorldMatrix(true, true); for (const l of ['l', 'r']) { const f = p.ossa.get('foot_' + l), b = p.ossa.get('ball_' + l); if (!f || !b) continue; const v = g.worldToLocal(_b.setFromMatrixPosition(b.matrixWorld)); let z = 9; for (const y of [-.04, 0, .06]) for (const x of [-.04, 0, .04]) z = Math.min(z, C.muso(v.x + x, v.y + y) ?? 9); const d = v.z + .1 - z; if (z < 9 && d > 0) { const T = g.worldToLocal(new THREE.Vector3().setFromMatrixPosition(f.matrixWorld)); T.z -= d; arto(p, 'gamba', l, g.localToWorld(T)); } } }
/** sale o scende: k = 0 in piedi fuori, 1 seduto. La figura cambia misura attorno al bacino, che resta dov'era, e va all'altezza della sua seduta */
export function mezzaVia(p, vista, sed, posa, k) { const r = regola(p, vista, sed, posa), s = 1 + (r.s - 1) * k, g = p.g, b = p.ossa.get('pelvis')?.position; if (!b) return; const x = b.x * (g.scale.x < 0 ? -1 : 1) * (1 - s), z = b.z * (1 - s), S = Math.sin(g.rotation.y), C = Math.cos(g.rotation.y); verso(g, s); g.position.x += x * C + z * S; g.position.z += z * C - x * S; g.position.y += b.y * (1 - s) + r.y * k; }
export const alzati = p => verso(p.g, 1);
