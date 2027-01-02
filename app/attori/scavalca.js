// Passare un muretto con le mani: ci si aggrappa al bordo, ci si tira su coi piedi contro il muro, una gamba alla volta passa di la' e si scende tenendosi. Sotto il metro si appoggia una mano e si passa.
// Il corpo segue una traccia di pose (bacino, schiena, mani, piedi) misurata sul muro vero: mani e piedi stanno fermi dove toccano, il resto si adatta. Niente voli.
import * as THREE from 'three'; import { arto, appoggia } from './mani.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Qn = () => new THREE.Quaternion(), cl = THREE.MathUtils.clamp, q1 = Qn(), ASSE = V(), _a = V(), _b = V();
export const ANCA = .93; const CAV = .1; // altezza del bacino in piedi e della caviglia
/** o = { alto: quanto e' alto il muro, d0: dove comincia, d1: dove finisce, da: dove ci si ferma davanti, fine: dove si arriva, giu: quota del terreno di la' (rispetto a chi salta), passa, corsa }.
 *  Ogni posa: [t, bacino avanti, bacino su, schiena, mano s (avanti, su, quanto), mano d, piede s (avanti, su, punta in su), piede d] */
export function traccia(o) {
  const { alto: H, d0: F, d1: R, da, fine, passa } = o, m = (F + R) / 2, G = passa ? Math.max(o.giu, H - 1.5) : H, M = H + .015, al = passa ? Math.max(F + .08, Math.min(m, F + .2)) : F + .1, no = [al, M, 0];
  if (H > .98) { // alto: aggrappati, su, scavalca
    const T = passa ? 1.45 + (H - 1) * .5 + Math.min(.5, Math.max(0, H - G - 1) * .5) : 1.35 + (H - 1) * .5, su = Math.max(ANCA * .92, H - .32), presa = [al, M, 1], muro = y => [F - .17, Math.max(CAV, y), .95];
    const L = [[0, 0, ANCA, 0, no, no, [0, CAV, 0], [0, CAV, 0]],
      [.15, da, ANCA - .1, .16, presa, presa, [da - .04, CAV, 0], [da + .02, CAV, 0]],
      [.34, Math.min(da, F - .27), su, .22, presa, presa, [F - .3, Math.max(CAV, su - .82), .1], muro(su - .5)],
      [.52, F - .2, H + .2, .95, presa, presa, muro(H - .5), [F - .2, Math.max(CAV, H - .1), .5]]];
    if (passa) L.push([.64, F - .02, H + .36, 1.3, presa, presa, [F - .24, H - .22, -.3], [F + .12, H + CAV + .03, .1]],
      [.76, m + .1, H + .34, 1.15, presa, [R - .02, M, 1], [F - .06, H + CAV + .08, -.25], [R + .2, H - .12, .1]],
      [.88, R + .2, Math.max(G + .74, H), .7, [Math.max(al, R - .1), M, 1], [R - .02, M, .5], [R + .12, Math.max(G + CAV + .12, H - .25), .2], [R + .26, Math.max(G + CAV, H - .8), 0]],
      [1, fine, G + ANCA - .07, .12, [R, M, 0], [R, M, 0], [fine - .04, G + CAV, 0], [fine + .05, G + CAV, 0]]);
    else L.push([.66, F - .02, H + .36, 1.3, presa, presa, [F - .24, H - .22, -.3], [F + .16, H + CAV, 0]], [.82, F + .2, H + .5, .95, [al, M, .6], [al, M, .3], [F + .1, H + CAV + .1, -.1], [F + .3, H + CAV, 0]], [1, fine, H + ANCA - .03, .06, no, no, [fine - .04, H + CAV, 0], [fine + .05, H + CAV, 0]]);
    return { T, L, lato: .21 };
  }
  // basso: una mano sul muro (se serve), una gamba e poi l'altra
  const w = H > .6 ? 1 : 0, T = (passa ? .62 + H * .28 + (R - F) * .25 : .62 + H * .3) * (o.corsa > 3.4 ? .8 : 1), B = Math.max(ANCA * .98, H + .47), pr = [al, M, w];
  const L = [[0, 0, ANCA, 0, no, no, [0, CAV, 0], [0, CAV, 0]], [.2, da, ANCA - .05, .12, [al, M, w * .7], no, [da - .02, CAV, 0], [da - .25, CAV + .14, -.4]]];
  if (passa) L.push([.42, F - .03, B - .03, .3 + .15 * w, pr, no, [F - .2, CAV, -.35], [F + .06, H + CAV + .1, .25]], [.6, m + .1, B, .34 + .15 * w, pr, no, [F - .08, H + CAV + .06, -.5], [R + .26, Math.max(G, H - .35) + CAV, .1]], [.8, R + .22, G + ANCA - .1, .26, [al, M, w * .5], no, [R + .14, H + CAV + .03, -.2], [R + .3, G + CAV, 0]], [1, fine, G + ANCA - .03, .06, [R, M, 0], no, [fine + .2, G + CAV + .02, .1], [fine - .06, G + CAV, 0]]);
  else L.push([.45, F - .1, Math.max(ANCA, H * .55 + .72), .4, pr, no, [F - .28, CAV, -.3], [F + .16, H + CAV, 0]], [.72, F + .14, H + .72, .42, [al, M, w * .6], no, [F - .02, H + CAV + .1, -.3], [F + .24, H + CAV, 0]], [1, fine, H + ANCA - .02, .05, no, no, [fine - .04, H + CAV, 0], [fine + .05, H + CAV, 0]]);
  return { T, L, lato: .21 };
}
/** curva morbida che passa per tutte le pose senza andare oltre */
const fra = (L, i, k, f) => { const p = L[Math.max(0, i - 1)], a = L[i], b = L[i + 1], c = L[Math.min(L.length - 1, i + 2)], h = b[0] - a[0], va = f(a), vb = f(b), pend = (x, y, z) => { const s = (f(y) - f(x)) / (y[0] - x[0] || 1), t = (f(z) - f(y)) / (z[0] - y[0] || 1); return s * t <= 0 ? 0 : 2 * s * t / (s + t); }, ma = a === p ? 0 : pend(p, a, b) * h, mb = b === c ? 0 : pend(a, b, c) * h, k2 = k * k, k3 = k2 * k; return va * (2 * k3 - 3 * k2 + 1) + ma * (k3 - 2 * k2 + k) + vb * (3 * k2 - 2 * k3) + mb * (k3 - k2); };
/** la posa al tempo t (0..1) */
export function posa(S, t) { const L = S.L; let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const k = cl((t - L[i][0]) / (L[i + 1][0] - L[i][0]), 0, 1), v = j => fra(L, i, k, q => q[j]), c = j => [0, 1, 2].map(n => fra(L, i, k, q => q[j][n])); return { d: v(1), y: v(2), s: v(3), ml: c(4), mr: c(5), pl: c(6), pr: c(7) }; }
function ruota(o, a) { const q = o.parent.getWorldQuaternion(Qn()); o.quaternion.premultiply(q.clone().invert().multiply(q1.setFromAxisAngle(ASSE, a)).multiply(q)); o.updateWorldMatrix(false, true); }
/** mette il corpo nella posa: dopo il movimento normale, ogni fotogramma. o = { S, t, x, z, y, s, c } */
export function atteggia(p, o) {
  const Z = posa(o.S, o.t), w = Math.min(1, o.t * 9, (1 - o.t) * 7), N = n => p.ossa.get(n), b = N('pelvis') || p.bacino, k = p.g.scale.y || 1, punto = (d, y, l) => V(o.x + o.s * d + o.c * l, o.y + y, o.z + o.c * d - o.s * l); if (!b) return; p.g.updateWorldMatrix(true, true); ASSE.set(o.c, 0, -o.s); /* l'asse da spalla a spalla */
  const B0 = V().setFromMatrixPosition(b.matrixWorld); b.position.copy(b.parent.worldToLocal(B0.lerp(punto(Z.d, Z.y * k, 0), w))); b.updateWorldMatrix(false, true);
  ruota(b, Z.s * .45 * w); for (const [n, q] of [['spine_01', .2], ['spine_02', .2], ['spine_03', .15]]) if (N(n)) ruota(N(n), Z.s * q * w); if (N('neck_01')) ruota(N('neck_01'), -Z.s * .55 * w);
  for (const [l, u, f] of [['l', 1, Z.pl], ['r', -1, Z.pr]]) { const e = N('foot_' + l), g = N('thigh_' + l), c = N('calf_' + l); if (!e) continue; const q0 = e.getWorldQuaternion(Qn()), da = V().setFromMatrixPosition(e.matrixWorld); ruota(g, -.7 * w); ruota(c, 1.1 * w); /* il ginocchio va sempre in avanti */
    const Q = q1.setFromAxisAngle(ASSE, -f[2] * w).clone().multiply(q0); arto(p, 'gamba', l, da.lerp(punto(f[0], f[1], u * .1), w), Q); }
  for (const [l, u, f] of [['l', 1, Z.ml], ['r', -1, Z.mr]]) { const q = cl(f[2], 0, 1) * Math.min(1, w * 1.5); if (q < .01) continue; appoggia(p, l, punto(f[0], f[1], u * o.S.lato), V(o.s, 0, o.c), q); }
}
