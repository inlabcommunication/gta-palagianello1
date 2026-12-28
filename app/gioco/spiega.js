// Le spiegazioni dentro la storia: Nico fa vedere il telefono, Enrico fa vedere la casa. Chi gioca impara facendo, non leggendo un foglio.
import * as THREE from 'three'; import { Persona } from '../attori/persona.js'; import { ASPETTO } from './attore.js'; import { parla } from './aiuti.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
/** Nico: il telefono, il taxi, le foto. Poi lo si apre davvero (se non lo si apre si va avanti lo stesso) */
export async function telefono(S) {
  await S.parla([['Nico', 'Aspetta, una cosa importante: tira fuori il telefono. Lì dentro c’è tutto.'], ['Nico', 'Ci trovi i messaggi, i contatti, le missioni, le tue auto. In «Il mio stato» vedi come stai.'], ['Nico', 'Se devi andare lontano c’è l’app «Taxi»: scegli il posto, paghi e ci sei.'], ['Nico', 'E se vedi un bel posto apri la «Fotocamera» e scatta: la foto finisce nell’album. Per i sette posti più belli il Comune ti dà cinque euro l’uno.']]);
  const T = S.G.telefono; if (S.prova || !T) return; S.obiettivo('Apri il telefono'); S.aiuto(S.G.comandi?.tocco ? 'Tocca il telefono in alto a destra.' : 'Premi [T] per aprire il telefono.', 8); let t = 0, visto = false; await S.finche(dt => { t += dt; if (T.aperto) visto = true; return visto ? !T.aperto : t > 25; }); S.obiettivo('');
}
/** come funzionano i carabinieri, detto per strada */
export const QUIETE = [['Nico', 'Una cosa: qui a Palagianello piace stare tranquilli. Se fai danni o combini qualcosa di storto, prendi le stelle.'], ['Nico', 'Con le stelle i carabinieri ti inseguono. A quattro stelle fanno sul serio: sparano, e arriva pure l’elicottero.']];
const GIRO = [ // q = dove sta Enrico (x, z), da/a = telecamera: metri dal centro della stanza
  { q: [-2.6, 1.6], da: [-1.7, 1.55, 3.5], a: [-2.4, 1.3, 1.6], r: ['Vieni, ti faccio vedere casa tua. Ricordati che devi pensare anche a te!', 'Hai la salute, la fame, l’energia, l’igiene, il divertimento e la socialità. Li vedi nel telefono, in «Il mio stato».'] },
  { q: [-.3, -2.9], da: [.4, 1.6, -.5], a: [-.75, 1.15, -3.1], r: ['Qui in cucina mangi: la fame passa e ti torna un po’ di energia.'] },
  { q: [4.0, -3.35], da: [2.5, 1.6, -2.15], a: [4.35, 1.15, -3.5], r: ['Qui c’è la doccia, per l’igiene. E al lavandino ti lavi viso e denti.'] },
  { q: [-4.3, .1], da: [-1.75, 1.7, -.75], a: [-4.3, 1.1, .75], r: ['Sul divano guardi la partita: quello è il divertimento.', 'La socialità invece la fai fuori: parla con la gente e vieni alle serate.'] },
  { q: [2.75, 1.7], da: [1.3, 1.65, 3.3], a: [3.4, .95, 1.2], r: ['E questo è il tuo letto. Dormi, e ti tornano salute ed energia. E la partita si salva.'] },
  { q: [3.55, 3.55], da: [2.35, 1.6, 2.0], a: [4.6, 1.0, 3.0], r: ['E questo è il computer di InLab: Nico l’ha lasciato qui per chi ha voglia di lavorare.', 'Ogni giorno c’è un post da scrivere per un’attività del paese: scegli quello giusto e ti pagano subito.', 'Guarda anche la posta: spesso qualcuno ti anticipa che cosa sta per succedere. E dal negozio puoi cambiare la camera: muri, coperta, quadri.'] }];
/** Enrico accompagna in casa e indica una cosa alla volta */
export async function casa(S) {
  const G = S.G, P = G.giocatore, I = G.interni, era = P.bloccato, dette = GIRO.flatMap(g => g.r); P.bloccato = true; /* anche mentre si apre la porta: non si scappa via */ if (S.prova || !I?.entra || !await Promise.resolve(I.entra('casa')).then(() => I.dentro === 'casa', () => false)) { P.bloccato = era; S.viva(); return S.parla(dette.map(t => ['Chef Enrico', t])); }
  let e = null; S.critico++; const zitto = S.inviti.silenzio; S.inviti.silenzio = 1; try {
    S.viva(); const l = I.punti('casa').letto, cx = l.x - 2.75, cz = l.z - .6, cy = l.y, W = v => V(cx + v[0], cy + v[1], cz + v[2]); e = await Persona.crea(ASPETTO['Chef Enrico'][0], { sempre: true }); e.livello?.(0); I.mostra(e.g); G.scena.add(e.g); const via = S.tieni(() => { }, dt => e?.aggiorna(dt, 0));
    for (const g of GIRO) { S.viva(); const da = W(g.da), a = W(g.a); e.g.position.set(cx + g.q[0], cy, cz + g.q[1]); e.g.rotation.y = Math.atan2(da.x - e.g.position.x, da.z - e.g.position.z); e.fai(g === GIRO[0] ? 'saluta' : 'indica', { fade: 0, poi: () => e?.fai('parla_1', { ciclo: true, fade: .3 }) }); P.persona.g.visible = false; G.camera.guida({ da, a, fov: innerWidth > innerHeight ? 50 : 72, taglio: true }); await parla(G, g.r.map(testo => ({ chi: null, nome: 'Chef Enrico', testo })), { camera: false }); }
    via();
  } finally { S.inviti.silenzio = zitto; S.critico = Math.max(0, S.critico - 1); P.persona.g.visible = true; G.camera.guida(null); { const q = e; e = null; q?.via(); } P.bloccato = era; if (I.dentro) try { await I.esci(); } catch { } } S.viva();
}
