// Chi si conosce e che cosa si apre. All'inizio il paese e' tutto da scoprire: ogni missione fa conoscere qualcuno («Personaggio sbloccato») e con lui si apre il suo posto: porta, lavori, giochi.
// Per spostare uno sblocco basta cambiare cap (il numero della missione, da 0) e tappa (il pezzo della missione alla fine del quale arriva). Qui dentro si guarda soltanto G.stato: vale anche per le partite salvate prima.
import { CAPITOLI } from './capitoli.js'; import { inviti } from './inviti.js'; import { posto } from './luoghi.js';
/** volto = posto nella striscia interfaccia/amici.webp (strumenti/ritratti.mjs). luoghi = i posti che si aprono. ora = che cosa si puo' fare da adesso. porta = come lo si dice davanti alla porta chiusa, se non e' «Qui trovi …» */
export const PERSONE = [
  { id: 'nico', nome: 'Nico', volto: 0, dove: 'InLab Communication', cap: -1, tappa: 0, luoghi: [], ora: '' },
  { id: 'antonio', nome: 'Antonio', volto: 1, dove: 'Mixò Lounge Bar', cap: 0, tappa: 1, luoghi: ['mixo'], ora: 'Adesso puoi entrare al Mixò: caffè, cocktail, freccette, biliardo e carte. Se cerchi lavoro, chiedi a lui.' },
  { id: 'enrico', nome: 'Chef Enrico', volto: 2, dove: 'Masseria Sacramento', cap: 0, tappa: 4, luoghi: ['casa', 'ristorante'], ora: 'Hai una stanza: lì dormi, ti lavi e salvi la partita. E al ristorante una mano serve sempre.' },
  { id: 'mariangela', nome: 'Mariangela', volto: 3, dove: 'VisionOttica', cap: 1, tappa: 2, luoghi: ['capone'], ora: 'Adesso puoi entrare da VisionOttica: provi gli occhiali, fai le visite o chiedi se c’è lavoro.' },
  { id: 'gianmarco', nome: 'Gianmarco', volto: 4, dove: 'DIRAM Ricambi', cap: 2, tappa: 1, luoghi: ['diram'], ora: 'Adesso puoi entrare da DIRAM: ti sistema le auto e, se vuoi guadagnare, i ricambi da mettere a posto non mancano.' },
  { id: 'cassiera', nome: 'La cassiera', volto: 5, dove: 'Banca', cap: 2, tappa: 3, luoghi: ['banca'], ora: 'Hai un conto: in banca e alle Poste versi e prelevi quando vuoi. I soldi sul conto non si perdono mai.' },
  { id: 'mlon', nome: 'Mloon', volto: 6, dove: 'Pizzeria Quadrifoglio', cap: 3, tappa: 2, luoghi: ['pizzeria'], ora: 'Finita questa missione lo trovi davanti al Quadrifoglio: se vuoi lavorare, porti le pizze al posto suo.' },
  { id: 'domenico', nome: 'Domenico', volto: 7, dove: 'Sala Giochi', cap: 3, tappa: 3, luoghi: ['salagiochi'], ora: 'Adesso puoi entrare in sala giochi: biliardino, biliardo, flipper, slot e roulette.' },
  { id: 'stefano', nome: 'Stefano', volto: 8, dove: 'Arte Oro', cap: 4, tappa: 0, luoghi: ['arteoro'], ora: 'Adesso puoi entrare ad Arte Oro: impari a lavorare i gioielli e ti pagano.' },
  { id: 'mariagrazia', nome: 'Mariagrazia', volto: 9, dove: 'Paresteta', cap: 4, tappa: 1, luoghi: ['paresteta'], ora: 'Adesso puoi entrare da Paresteta: prepari gli ordini, consigli i clienti e stai alla cassa.' },
  { id: 'peppino', nome: 'Peppino', volto: 10, dove: 'Number One', cap: 4, tappa: 5, luoghi: ['numberone'], ora: 'Adesso puoi entrare al Number One: briscola e biliardino, un quarto si trova sempre.' },
  { id: 'andrea', nome: 'Andrea', volto: 11, dove: 'Palestra Invictus', cap: 5, tappa: 1, luoghi: ['invictus'], ora: 'Adesso puoi entrare all’Invictus: bilanciere, sacco e tapis roulant. Più ti alleni, più diventi forte.' },
  { id: 'michele', nome: 'Michele', volto: 12, dove: 'Centro Scommesse', cap: 5, tappa: 5, luoghi: ['scommesse'], porta: 'Ti ci porta Michele', ora: 'Adesso puoi entrare al Centro Scommesse: schedine, cavalli e slot. Vacci con pochi soldi!' },
  { id: 'rachele', nome: 'Nonna Rachele', volto: 13, dove: 'Chiesa Madre', cap: 6, tappa: 2, luoghi: ['nonna'], ora: 'Finita questa missione la trovi davanti alla Chiesa Madre: ci sono le orecchiette da fare.' },
  { id: 'angelo', nome: 'Angelo', volto: 14, dove: 'Sublime Tentazione', cap: 6, tappa: 3, luoghi: ['sublime'], ora: 'Adesso puoi entrare da Sublime Tentazione: prepari torte e pasticcini e fai le consegne.' },
  { id: 'matteo', nome: 'Matteo, il Direttore', volto: 15, dove: 'Pala Padel', cap: 7, tappa: 1, luoghi: ['padel'], ora: 'Adesso puoi giocare a padel quando vuoi: i compagni te li trova lui.' }
];
const DI_CHI = Object.fromEntries(PERSONE.flatMap(p => p.luoghi.map(l => [l, p])));
/** chi sta in quel posto (null = e' aperto a tutti da sempre) */ export const diChi = luogo => DI_CHI[luogo] || null;
/** lo si conosce gia'? L'ospite gira libero e conosce tutti */
export const conosce = (G, p) => { const s = G.stato || {}, m = s.missione || 0; return !!s.ospite || m > p.cap || !!s.memoria?.sblocchi?.[p.id] || m === p.cap && (s.tappa || 0) > p.tappa; };
/** il posto e' aperto per chi gioca? Le missioni ci fanno entrare lo stesso */
export const sbloccato = (G, luogo) => { const p = DI_CHI[luogo]; return !p || conosce(G, p) || luogo === 'banca' && !!G.stato?.memoria?.conto_aperto; };
/** dove si puo' andare a giocare e a mangiare adesso: solo posti gia' aperti */
const elenco = L => (L.length > 1 ? L.slice(0, -1).join(', ') + ' o ' + L.at(-1) : L[0] || ''), aperti = (G, L) => elenco(L.filter(([l]) => !l || sbloccato(G, l)).map(q => q[1]));
export const doveGiocare = G => aperti(G, [['mixo', 'al Mixò'], ['salagiochi', 'in sala giochi'], ['numberone', 'al Number One'], ['padel', 'al Pala Padel']]) || 'con la gente, quando la conosci', doveMangiare = G => aperti(G, [['', 'a casa'], ['mixo', 'al Mixò'], ['sublime', 'da Sublime Tentazione']]);
/** in che missione lo si conosce: «2, "Una giornata movimentata"» */ export const quando = p => `${p.cap + 1}, «${CAPITOLI[p.cap]?.titolo || ''}»`;
/** finito il pezzo `tappa` della missione `cap`: chi si e' conosciuto fin qui si sblocca e lo si annuncia */
export function conosciuto(G, cap, tappa) {
  const s = G.stato; if (s.ospite) return []; const B = ((s.memoria ||= {}).sblocchi ||= {}), L = PERSONE.filter(p => p.cap === cap && p.tappa <= tappa && !B[p.id]);
  for (const p of L) { B[p.id] = s.giorno || 1; G.bus.di('sbloccato', p); } return L;
}
/** le porte ancora chiuse: chi si avvicina legge con quale missione si aprono. Sulla mappa hanno il lucchetto */
export async function creaSblocchi(G) {
  const I = inviti(G), via = [], punti = {}, metti = (l, q, r = 1.7) => { if (q && !punti[l]) punti[l] = { get x() { return q().x; }, get z() { return q().z; }, get y() { return q().y; }, r }; };
  const P = G.interni?.porte || {}; for (const l in DI_CHI) if (P[l]) metti(l, () => { const p = P[l]; return { x: p.x + Math.sin(p.r) * .7, z: p.z + Math.cos(p.r) * .7, y: p.y }; });
  for (const l of ['banca', 'padel']) try { const p = l === 'padel' ? G.attivita?.di?.('padel') : posto(G, l); if (p && Number.isFinite(p.x)) metti(l, () => p, 2); } catch (e) { console.warn('sblocchi', e.message); }
  const intralcia = q => { const M = G.missioni, m = M?.attiva && M.meta; return !!m && Math.hypot(m.x - q.x, m.z - q.z) < 9; };
  /** e' proprio il pezzo di missione che apre questa porta: «ancora chiuso» appena fatto il primo caffe' confondeva */ const adesso = p => !!G.missioni?.regia && G.missioni.regia.cap === p.cap && (G.stato.missione || 0) === p.cap && (G.stato.tappa || 0) === p.tappa;
  for (const [l, q] of Object.entries(punti)) { const p = DI_CHI[l]; via.push(I.metti({ get x() { return q.x; }, get z() { return q.z; }, get y() { return q.y; }, r: q.r, dopo: .6, testo: `${p.dove}: ancora chiuso`, quando: () => !sbloccato(G, l) && !adesso(p) && !G.interni?.dentro && !G.interni?.occupato && !G.missioni?.occupato?.() && !intralcia(q),
    fa: () => { G.suono?.suona?.('tasto', { vol: .5 }); G.bus.di('notifica', { titolo: p.dove, testo: `${p.porta || 'Qui trovi ' + p.nome.replace(/^La /, 'la ')}. ` + (G.missioni?.regia?.cap === p.cap ? 'Vai avanti con questa missione e la porta si apre.' : `La porta si apre con la missione ${quando(p)}.`), icona: 'chiuso', tempo: 7 }); } })); }
  return { PERSONE, conosce: p => conosce(G, p), aperto: l => sbloccato(G, l), punti, via() { via.forEach(f => f()); } };
}
