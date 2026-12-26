// Dove si puo' entrare si vede da lontano: davanti alla porta c'e' la stessa freccia d'oro che sta sulla testa di chi ha qualcosa da chiedere (gioco/incarichi.js), alla stessa altezza, col suo raggio di luce da lontano.
import { creaSegnali } from '../gioco/segnali.js';
const ORO = '#ffc24a', LONTANO = 150, TESTA = 1.85;
/** porte: () => [{id, x, z, y, r}] (il muro della porta e dove guarda); spento: () => vero quando non si devono vedere (dentro i locali) */
export async function porteAperte(G, porte, spento) {
  const S = creaSegnali(G), L = new Map(); let giro = 0; const nome = p => `${p.x.toFixed(1)},${p.z.toFixed(1)}`, togli = (id, q) => { q.f.via(); L.delete(id); };
  function metti(id, p) { const x = p.x + Math.sin(p.r) * 1.1, z = p.z + Math.cos(p.r) * 1.1, q = { x, y: G.T.altezza(x, z, p.y) + TESTA, z }, f = S.freccia(() => q, ORO); f.g.name = 'entra-' + id; f.x = x; f.z = z; L.set(id, { f, k: nome(p) }); }
  return { aggiorna(dt) {
    if ((giro -= dt) < 0) { giro = .5; const V = new Set(); if (!spento()) for (const p of porte()) { if (Math.hypot(p.x - G.fuoco.x, p.z - G.fuoco.z) > LONTANO) continue; V.add(p.id); const q = L.get(p.id); if (q && q.k !== nome(p)) togli(p.id, q); if (!L.has(p.id)) metti(p.id, p); } for (const [id, q] of [...L]) if (!V.has(id)) togli(id, q); }
    S.aggiorna(dt);
  }, via() { L.clear(); S.via(); } };
}
