// I premi che non sono soldi: una cosa per la camera (si mette dal computer, come quelle comprate) o una riverniciata da Gianmarco. Se ce l'hai gia' arrivano i soldi.
import { ARREDI, comeSta, mio } from '../mondo/camera-mia.js'; const INVECE = 25;
/** p = { roba: 'poster' } | { vernice: 1 } | { soldi: 60 }. Torna come si dice a chi gioca */
export function regala(G, p, perche) {
  const s = G.stato, V = p.roba && ARREDI.altro[1][p.roba];
  if (V && !mio(s, 'altro', p.roba)) { const q = s.stanza || {}; s.stanza = { ...q, ...comeSta(s), presi: [...(q.presi || []), 'altro:' + p.roba] }; return `${V[0]} per la tua camera: la metti dal computer`; }
  if (p.vernice && !s.memoria?.vernice_gratis) { (s.memoria ||= {}).vernice_gratis = true; return 'una riverniciata gratis da Gianmarco'; }
  const n = p.soldi || INVECE; G.paga?.(n, perche); return n + ' €';
}
/** come si chiama il premio prima di vincerlo */ export const nomePremio = p => (p.roba ? ARREDI.altro[1][p.roba][0][0].toLowerCase() + ARREDI.altro[1][p.roba][0].slice(1) : p.vernice ? 'riverniciata gratis' : p.soldi + ' €');
