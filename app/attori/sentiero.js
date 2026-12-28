// La strada attorno agli ostacoli: chi cammina e non puo' andare dritto cerca da solo il passaggio (angoli, muretti, auto ferme, aiuole),
// su una griglia fitta fatta sul momento. La usano le persone della storia (attore.js) e i personaggi che accompagnano (gente.js).
const PASSO = .4, VERSI = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
/** chi puo' stare dove: torna una funzione (x, z, y da cui arriva) -> altezza del posto, o null se non ci si passa */
function terreno(G, da, raggio, r, no, evita) {
  const U = G.citta.urti, T = G.T, auto = G.veicoli.tutti.filter(v => v !== no && v.dist < 160 && Math.hypot(v.pos.x - da.x, v.pos.z - da.z) < raggio + 5), q = { x: 0, z: 0 };
  return (x, z, y) => { if (evita?.(x, z)) return null; const h = T.altezza(x, z, y, .6); if (h - y > .5 || y - h > 1) return null; q.x = x; q.z = z; if (U.respingi(q, r, h, h + 1.6, .36, 1) > .015) return null; q.x = x; q.z = z; for (const v of auto) if (Math.abs(v.pos.y - h) < 2 && G.veicoli.distanza(v, q) < r) return null; return h; };
}
const dritta = (libero, x0, z0, x1, z1, y) => { const d = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(d / .3)); for (let i = 1; i < n; i++) { const h = libero(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, y); if (h === null) return false; y = h; } return true; };
/** da un punto all'altro si passa in linea retta? (guarda al massimo i primi `fino` metri) */
export function sgombra(G, da, a, { r = .27, fino = 9, no } = {}) { const d = Math.hypot(a.x - da.x, a.z - da.z), k = Math.min(1, fino / (d || 1)); return dritta(terreno(G, da, fino, r, no), da.x, da.z, da.x + (a.x - da.x) * k, da.z + (a.z - da.z) * k, da.y ?? G.T.altezza(da.x, da.z)); }
/** il giro da fare: { p: [[x,z]…], arriva }. Se la meta e' chiusa porta al punto raggiungibile piu' vicino (arriva: false). Torna null se non c'e' niente di meglio che stare fermi */
export function sentiero(G, da, a, o) { const g = cerca(G, da, a, o); for (; ;) { const q = g.next(); if (q.done) return q.value; } }
/** lo stesso, ma un pezzetto per fotogramma (giri lunghi attorno a un isolato, senza scatti): torna una funzione da chiamare ogni volta, che da' undefined finche' non ha finito */
export function pianPiano(G, da, a, o, ms = 2) { const g = cerca(G, { x: da.x, y: da.y, z: da.z }, a, { raggio: 58, max: 60000, ...o }); let fatto; return () => { if (fatto !== undefined) return fatto; const t = performance.now(); do { const q = g.next(); if (q.done) return fatto = q.value; } while (performance.now() - t < ms); }; }
function* cerca(G, da, a, { r = .27, raggio = 26, max = 3600, no, evita /* (x, z) => qui non ci si vuole passare */, peso /* (x, z) => quanto costa camminare qui, 1 = normale */ } = {}) {
  const N = Math.ceil(raggio / PASSO), W = N * 2 + 1, y0 = da.y ?? G.T.altezza(da.x, da.z), R = r + .05, libero = terreno(G, da, raggio, R, no, evita), stretto = terreno(G, da, raggio, r - .04, no, evita);
  let mx = a.x - da.x, mz = a.z - da.z; const D = Math.hypot(mx, mz), k = Math.min(1, (raggio - 1) / (D || 1)); mx *= k; mz *= k; // la meta lontana si avvicina al bordo della griglia
  const costo = new Map(), dove = new Map(), chiusi = new Set(), alto = new Map(), pila = []; // pila = mucchio ordinato [stima, chiave]
  const su = v => { let i = pila.push(v) - 1; while (i) { const p = (i - 1) >> 1; if (pila[p][0] <= v[0]) break; pila[i] = pila[p]; i = p; } pila[i] = v; }, giu = () => { const t = pila[0], v = pila.pop(); if (pila.length) { let i = 0; for (; ;) { let c = i * 2 + 1; if (c >= pila.length) break; if (c + 1 < pila.length && pila[c + 1][0] < pila[c][0]) c++; if (pila[c][0] >= v[0]) break; pila[i] = pila[c]; i = c; } pila[i] = v; } return t; };
  const chi = (i, j) => (j + N) * W + i + N, stima = (i, j) => Math.hypot(i * PASSO - mx, j * PASSO - mz), c0 = chi(0, 0); costo.set(c0, 0); alto.set(c0, y0); su([stima(0, 0), c0]); let meglio = c0, vicino = stima(0, 0), n = 0, arriva = false; const partenza = vicino;
  while (pila.length && n++ < max) { if (n % 150 === 0) yield; const [, c] = giu(); if (chiusi.has(c)) continue; chiusi.add(c); const i = c % W - N, j = Math.floor(c / W) - N, h = stima(i, j); if (h < vicino) { vicino = h; meglio = c; } if (h < PASSO * .8) { arriva = true; break; }
    for (const [u, v, l] of VERSI) { const a_ = i + u, b = j + v; if (Math.abs(a_) > N || Math.abs(b) > N) continue; const q = chi(a_, b); if (chiusi.has(q)) continue; const g = costo.get(c) + l * PASSO * (peso ? peso(da.x + a_ * PASSO, da.z + b * PASSO) : 1); if (g >= (costo.get(q) ?? 1e9)) continue; let y = alto.get(q); if (y === undefined) { y = (Math.abs(i) < 3 && Math.abs(j) < 3 ? stretto : libero)(da.x + a_ * PASSO, da.z + b * PASSO, alto.get(c)); /* chi e' gia' incastrato parte a filo del muro */ alto.set(q, y); } if (y === null || Math.abs(y - alto.get(c)) > .5) continue; costo.set(q, g); dove.set(q, c); su([g + stima(a_, b) * 1.15, q]); } }
  if (!arriva && partenza - vicino < .8) return null; const P = []; let c = meglio; while (c !== undefined) { P.unshift([da.x + (c % W - N) * PASSO, da.z + (Math.floor(c / W) - N) * PASSO, alto.get(c)]); c = dove.get(c); } if (arriva && k === 1) P.push([a.x, a.z, P.at(-1)[2]]);
  // si tirano dritti i pezzi che si vedono
  const o = []; let i = 0; while (i < P.length - 1) { let j = Math.min(P.length - 1, i + 40); while (j > i + 1 && !dritta(i ? libero : stretto, P[i][0], P[i][1], P[j][0], P[j][1], P[i][2])) j -= j - i > 8 ? 3 : 1; o.push([P[j][0], P[j][1], 1]); i = j; }
  return o.length ? { p: o, arriva } : null;
}
