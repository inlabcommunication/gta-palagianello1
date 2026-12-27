// Una notte al B&B «Il Cocchiere», all'angolo di Via Forno: chi e' lontano dalla Masseria dorme qui, fa colazione e salva la partita. Si paga a notte, in contanti. Ornella, che apre la porta, e i prezzi sono inventati.
import { alBuio, euro, parla, scegli, testo } from './aiuti.js'; import { posto } from './luoghi.js'; import { inviti } from './inviti.js'; import { porteAperte } from '../mondo/porte-aperte.js'; import { creaFacciata } from '../mondo/cocchiere.js';
export const NOTTE = 12, DOCCIA = 3;
export async function creaCocchiere(G) {
  const s = () => G.stato, mem = () => (s().memoria ||= {}), q = posto(G, 'bnb'), D = q.porta, via = [], F = await creaFacciata(G); let dentro = false;
  const B = { notte: NOTTE, facciata: F,
    async entra() {
      if (dentro) return false; if (G.forze?.livello > 0) { G.bus.di('avviso', 'Con i carabinieri dietro no: prima seminali.'); return false; } dentro = true;
      try {
        const V = G.vita, m = mem(), offerta = m.notte_offerta > 0; if (!m.bnb) { m.bnb = true; await parla(G, [{ chi: null, nome: 'Ornella', testo: testo(G, `Benvenut{o|a} al Cocchiere! ${euro(NOTTE)} a notte, colazione compresa. Pulito, tranquillo, e la mattina il pane arriva ancora caldo.`) }]); }
        const i = await scegli(G, 'B&B Il Cocchiere', [offerta ? { testo: s().ospite ? 'Riposa (offre Ornella)' : 'Dormi e salva (offre Ornella)' } : { testo: `${s().ospite ? 'Riposa' : 'Dormi e salva'}, con colazione (${euro(NOTTE)})`, spento: (s().soldi || 0) < NOTTE }, { testo: `Solo una doccia (${euro(DOCCIA)})`, spento: (s().soldi || 0) < DOCCIA }, 'Esci']);
        if (i === 0) { /* si paga solo se si puo' davvero dormire: con una missione a meta' no */ if (G.missioni?.occupato?.()) { G.bus.di('avviso', 'Finisci prima quello che stai facendo.'); return false; } if (offerta) m.notte_offerta--; else if (!G.paga(-NOTTE, 'Una notte al Cocchiere')) return false; const ok = await V.dormi('bnb', { fame: 45, igiene: 40 }); return ok || true; }
        if (i === 1 && G.paga(-DOCCIA, 'Doccia al Cocchiere')) { await alBuio(G, .4, () => { V.passa(20 / 60); V.effetti({ igiene: 100 }); G.traguardi?.conta?.('docce'); }); G.bus.di('notifica', { testo: testo(G, 'Doccia fatta: come nuov{o|a}.'), icona: 'casa', tempo: 4 }); return true; } return false;
      } finally { dentro = false; }
    } };
  const inv = inviti(G).metti({ x: q.x, z: q.z, r: 1.7, dopo: .3, testo: 'Entra al B&B Il Cocchiere', quando: () => !G.missioni?.occupato?.() && !G.interni?.dentro, fa: () => B.entra().catch(e => console.warn('cocchiere', e.message)) }); via.push(() => inv?.());
  const P = await porteAperte(G, () => [{ id: 'bnb', x: D.x, z: D.z, y: F.y, r: D.r }], () => !!G.interni?.dentro);
  B.aggiorna = dt => { P.aggiorna(dt); F.aggiorna(dt); }; B.via = () => { via.forEach(f => f()); P.via(); F.via(); }; return B;
}
