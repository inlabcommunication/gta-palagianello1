// I colori che chi gioca sceglie per la casa comprata in paese: si riscrive la sua scheda (vedi vera.js), il resto della casa resta com'e'.
import { MURI } from './vera.js';
const LEGNO = /^(port(?!afinestra|a_vetri)|fin(?!_vetro|_nastro)|pf_persiane|portafinestra_persiane)/;
/** V0 = scheda com'era (o niente), c = la casa montata; tinta = colore dei muri, infissi = colore di porta e persiane (null = non si tocca) */
export function vestita(V0, c, { tinta, infissi } = {}) {
  const V = V0 ? structuredClone(V0) : { cantonali: c.cantonali || false, sporco: c.sporco || 0 }, muri = Object.values(V.muri || {});
  if (tinta) { V.tinta = tinta; V.muro = 'intonaco'; V.sporco = .03; for (const D of muri) { delete D.tinta; delete D.muro; delete D.sporco; for (const q of D.tratti || []) if (!q.muro) delete q.tinta; } }
  if (infissi) { V.persiana = V.porta = V.tapp = infissi; for (const D of muri) { delete D.persiana; delete D.porta; delete D.tapp; for (const f of D.fori || []) if (LEGNO.test(f[0]) && f[3]?.tinta) delete f[3].tinta; } }
  return V;
}
/** porte e finestre che non si possono colorare (solo vetro e alluminio) lasciano il posto a quelle di legno della stessa larghezza */
const DI_LEGNO = { finestra: 'finestra_persiane_chiuse', portafinestra: 'portafinestra_persiane_chiuse', porta_vetro: 'porta_pannelli' };
export function legni(casa, M) {
  for (const p of casa.pezzi) { const m = p.foro && DI_LEGNO[p.m], f = m && M[m] && p.w.fori.find(q => q.x === p.x && q.y === p.y); if (!f) continue; const h = M[m].foro[1]; if (h > f.h && (f.y + h > casa.alto - .15 || p.w.fori.some(q => q !== f && Math.abs(q.x - f.x) < (q.l + f.l) / 2 && q.y > f.y && q.y < f.y + h + .1))) continue; f.h = h; p.m = m; p.t = m.startsWith('porta_') ? casa.tinte.porta : casa.tinte.persiana; } return casa;
}
export const buona = V => !V?.muro || !!MURI[V.muro];
