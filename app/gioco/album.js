// L'album del paese: sette posti veri da fotografare. Si fa solo col telefono (Fotocamera e scatta), quando ci si passa: niente resta fisso sullo schermo.
// Il telefono chiede qui che cosa c'e' nell'inquadratura e segna la foto. In G.stato.album ci sono gli id dei posti presi (nelle partite vecchie anche { id, nome, img }).
import * as THREE from 'three';
export const PREMIO = 5, INTERO = 30, _p = new THREE.Vector3();
/** cerca il ciglio della gravina vicino al castello: il punto alto da cui si vede il fondo */
function belvedere(G) { const c = G.citta.posti.castello; if (!c) return null; let fondo = null, m = 1e9; for (let a = 0; a < 24; a++) for (let d = 40; d <= 170; d += 10) { const x = c.x + Math.sin(a / 24 * 6.283) * d, z = c.z + Math.cos(a / 24 * 6.283) * d, h = G.T.altezza(x, z); if (h < m) { m = h; fondo = { x, z, y: h }; } } return fondo && { ...fondo, y: fondo.y + 4 }; }
/** i sette soggetti dell'album: p = punto da inquadrare, d = da quanto lontano vale, l = quanto e' grande il soggetto */
export function soggetti(G) {
  if (G.soggettiFoto) return G.soggettiFoto; const Q = G.citta.posti, L = [], met = (id, nome, q, alto, d, l, extra) => { if (q) L.push({ id, nome, x: q.x, z: q.z, y: (q.y ?? G.T.altezza(q.x, q.z)) + alto, d, l, ...extra }); };
  met('castello', 'Castello', Q.castello, 7, [14, 170], 34); met('chiesa_madre', 'Chiesa di San Pietro', Q.chiesa_madre, 7, [8, 110], 26); met('locomotiva', 'Locomotiva', Q.locomotiva, 2, [4, 45], 8); met('viadotto', 'Viadotto della gravina', Q.viadotto, -3, [20, 330], 120); met('santuario', 'Santuario', { x: -225, z: -715 }, 5, [8, 90], 26); met('masseria', 'Masseria Sacramento', Q.masseria, 4, [10, 130], 32); const b = belvedere(G); if (b) met('belvedere', 'Belvedere sulla gravina', b, 0, [30, 260], 400, { sopra: 14 }); return G.soggettiFoto = L;
}
/** cosa c'e' davvero nell'inquadratura: soggetto davanti, abbastanza al centro, alla giusta distanza e non coperto dai muri */
export function inquadrato(G) { let m = 1e9, r = null; const c = G.cam.position; for (const s of soggetti(G)) { const dx = s.x - c.x, dz = s.z - c.z, d = Math.hypot(dx, dz); if (d < s.d[0] || d > s.d[1] || (s.sopra && c.y - s.y < s.sopra)) continue; _p.set(s.x, s.y, s.z).project(G.cam); if (_p.z > 1 || Math.abs(_p.x) > .62 || Math.abs(_p.y) > .8) continue; const o = G.citta.urti.raggio(c.x, c.z, dx / d, dz / d, d, c.y + .4, 0); if (o < d - s.l) continue; const q = Math.abs(_p.x) + Math.abs(_p.y) * .5; if (q < m) { m = q; r = s; } } return r; }
export const preso = (G, id) => (G.stato.album ||= []).some(a => (a?.id || a) === id);
export const presi = G => soggetti(G).filter(s => preso(G, s.id)).length;
/** uno scatto col telefono: se inquadra uno dei sette lo mette nell'album e lo paga. Torna { s, nuova, n, tutti } oppure null */
export function scattata(G) {
  const s = inquadrato(G); if (!s) return null; if (preso(G, s.id)) return { s, nuova: false }; G.stato.album.push(s.id); const n = presi(G), tutti = n >= soggetti(G).length; G.paga?.(PREMIO, 'Album del paese: ' + s.nome); if (tutti) G.paga?.(INTERO, 'Album del paese completo'); return { s, nuova: true, n, tutti };
}
/** alla locomotiva si trova solo l'invito: poi si apre il telefono sulla pagina dell'album e si va dove si vuole */
export async function album(G) { setTimeout(() => G.telefono?.apri?.('album'), 350); return { chiuso: true }; }
