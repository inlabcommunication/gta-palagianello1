// I tre terreni in campagna vicino alla Masseria Sacramento: ognuno e' disegnato come quello in Via Mottola (casa-mia.js), ma con quello che c'e' scritto in G.stato.terreni. Si montano quando ci si avvicina e si smontano quando ci si allontana.
import { creaCasaMia } from './casa-mia.js'; import { TERRENI } from './lotto-mio.js';
export async function creaTerre(G) {
  const T = {}; for (const k in TERRENI) T[k] = await creaCasaMia(G, TERRENI[k]);
  T.aggiorna = dt => { for (const k in TERRENI) T[k].aggiorna(dt); }; T.via = () => { for (const k in TERRENI) T[k].via(); }; return T;
}
