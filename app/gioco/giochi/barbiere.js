// Barberude, il barbiere di Via Sansonetti accanto alla Porta dell'Orologio: ci si guarda allo specchio, si sceglie il colore e si paga solo se si cambia.
import { apriPiano } from './piano.js'; import { scegliTinta } from './salone.js'; import { tingiCapelli } from './aspetto.js'; import { euro } from '../../interfaccia/base.js';
export const PREZZO = 10;
export async function barbiere(G) {
  const P = G.giocatore, prima = G.stato.look?.capelli || '', era = P.bloccato, annulla = () => { (G.stato.look ||= {}).capelli = prima; tingiCapelli(P.persona, prima || null); };
  if ((G.stato.soldi || 0) < PREZZO) { G.bus.di('avviso', `Da Barberude servono ${euro(PREZZO)}: torna quando li hai.`); return { chiuso: true, riuscita: false }; }
  let p = null, fatto = false; P.bloccato = true; G.hud?.nascondi?.(true);
  try {
    p = G.attivita.piano = apriPiano(G, { titolo: 'Taglio e colore', luogo: 'Barberude' }); await G.interfaccia.pronti;
    if (await p.carta(`<h2>Barberude</h2><p>Accomodati. Dimmi che colore vuoi e ci penso io: sono ${euro(PREZZO)}.</p>`, [{ testo: 'Mi siedo', oro: true }, { testo: 'Un’altra volta' }]) === 0) { fatto = await scegliTinta(G, p, 'Che colore facciamo?'); if (fatto && G.paga(-PREZZO, 'Barberude') === false) { annulla(); fatto = false; } }
  } catch (x) { annulla(); if (!x?.annullato) throw x; } finally { p?.chiudi(); G.attivita.piano = null; G.camera?.guida(null); P.libera?.(); G.hud?.nascondi?.(false); P.bloccato = era; }
  return fatto ? { riuscita: true, punti: 60, premio: 0 } : { chiuso: true, riuscita: false };
}
