// I lavori fatti con le mani, per nome: servono alle prove (G.missioni.lavoro) e a chi li vuole rifare fuori dalla storia.
import { altalena } from './altalena.js'; import { luci } from './luci.js'; import { cambiaBatteria, pompaAcqua } from './motore.js'; import { autoBlu } from '../compagnia.js';
export const LAVORI = { altalena, luci, batteria: async S => cambiaBatteria(S, await S.auto('panne', 'compatta', 'diram', { tinta: '#8c2f2a' })), pompa: async S => pompaAcqua(S, await autoBlu(S, 'diram')) };
