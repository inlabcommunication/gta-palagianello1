// Attrezzi comuni ai capitoli (capitoli.js e capitoli-vita.js): le auto della storia, la persona speciale, gesti e giri a piedi.
import { posto, puntoLibero } from './luoghi.js';
const BLU = '#0d3f8f';
/** l'auto di Nico e' il Maggiolino cabrio, sempre quello: si usa quello che c'e' gia' in paese (garage.js), portato qui se e' lontano */
export async function autoNico(S, dove) { const p = posto(S.G, dove), L = S.G.veicoli.tutti.filter(v => v.nome === 'maggiolina' && !v.morta), v = L.find(v => v === S.P.auto || v.danni < .7 && Math.hypot(v.pos.x - p.x, v.pos.z - p.z) < 60); if (v) { await v.pronta; return v; } for (const w of L) if (!w.occupante) w.via(); const n = await S.auto('nico', 'maggiolina', dove, { mia: true, tinta: '#a80c12' }); n.simbolo = true; return n; }
/** la vecchia auto blu che Nico regala: e' della storia finche' non viene regalata, poi e' quella del giocatore, ovunque l'abbia lasciata */
export async function autoBlu(S, dove) { const tue = S.G.veicoli.tutti.find(v => v.prima && !v.morta && v.danni < .7); if (tue && Math.hypot(tue.pos.x - S.P.pos.x, tue.pos.z - S.P.pos.z) < 150) return tue; return S.auto('blu', 'utilitaria', dove, { tinta: BLU }); }
/** la persona speciale, oppure Giulia se si e' rimasti amici */
export const speciale = S => S.G.stato.amica || S.mem.festeggiata || 'Giulia', lei = n => n !== 'Luca', /** desinenza per la persona speciale */ oa = n => (lei(n) ? 'a' : 'o');
/** un punto libero a meta' strada fra due luoghi (k = quanto vicino al secondo) */
export const presso = (G, l, m, k) => { const a = posto(G, l), b = posto(G, m), x = a.x + (b.x - a.x) * k, z = a.z + (b.z - a.z) * k; return puntoLibero(G, x, z) || { x, z }; };
/** un punto davanti alla porta di un luogo: u = di lato, w = verso la strada */
export const davanti = (G, l, u, w) => { const p = posto(G, l), q = p.porta || { x: p.x, z: p.z, r: p.r + Math.PI }, x = q.x + Math.cos(q.r) * u + Math.sin(q.r) * w, z = q.z - Math.sin(q.r) * u + Math.cos(q.r) * w; return puntoLibero(G, x, z) || { x, z }; };
/** un gesto del giocatore, che dura qualche secondo */
export async function gesto(S, clip, sec = 2) { const P = S.P; if (S.prova || P.stato !== 'piedi') return S.pausa(.1); const era = P.bloccato; P.bloccato = true; P.persona.fai(clip, { fade: .2, ciclo: true }); try { await S.pausa(sec); } finally { P.persona.smetti(.25); P.bloccato = era; } }
/** si va a piedi (o come si vuole) in piu' posti e in ognuno si fa la stessa cosa; ognuno puo' rispondere: L = [luogo | [luogo, chi, battute]] */
export async function giro(S, L, o = {}) { let n = 0; for (const q of L) { const [l, chi, righe] = Array.isArray(q) ? q : [q], t = `${o.testo} (${n}/${L.length})`; if (chi) { const a = await S.persona(chi, l, { lato: 1.6 }); await S.incontra(a, { testo: t, invito: o.invito }); await S.parla(righe); } else { await S.vai(l, { testo: t }); await gesto(S, o.clip || 'indica', o.sec || 2); } n++; S.G.suono?.suona?.('ok'); o.fatto?.(n); } }
/** gli amici in cerchio davanti a un luogo; clip = che cosa fanno */
export async function cerchio(S, l, nomi, clip, dist = 7, raggio = 3) { const G = S.G, c = davanti(G, l, 0, dist), L = []; for (let i = 0; i < nomi.length; i++) { const t = i / nomi.length * Math.PI * 1.6 + .5, x = c.x + Math.sin(t) * raggio, z = c.z + Math.cos(t) * raggio, q = puntoLibero(G, x, z) || { x, z }, a = await S.persona(nomi[i], null, { ...q, r: 0 }); a.metti(q.x, q.z, Math.atan2(c.x - q.x, c.z - q.z)); if (clip) a.fai(Array.isArray(clip) ? clip[i % clip.length] : clip, { ciclo: true, fade: .3, da: i * .37 }); L.push(a); } return L; }
