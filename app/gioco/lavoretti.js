// I lavoretti: nel giro libero si parla con chi sta nel locale, che propone qualcosa da fare. Si puo' lavorare e basta, oppure mettere una cifra per il materiale: se il lavoro viene bene torna indietro con un guadagno, se viene male si perde.
import { parla, scegli } from './aiuti.js'; import { euro } from '../interfaccia/base.js';
/** paga del lavoro e quanto rende la cifra messa, per 1, 2 e 3 stelle */ export const PAGA = [8, 13, 20], RESA = [1.3, 1.6, 1.9], POSTE = [10, 20, 50];
export const guadagno = (posta, stelle) => (stelle < 1 ? 0 : PAGA[stelle - 1] + Math.round(posta * RESA[stelle - 1]));
const OFFERTE = {
  caffe: 'Ciao! Sì, se vuoi qualcosa da fare c’è: il banco è pieno e mi serve una mano coi caffè.', barman: 'Se te la senti, stasera mi serve qualcuno dietro al bancone per i cocktail.', cesello: 'Ho un pezzo da finire col cesello. Se hai la mano ferma, il lavoro è tuo.', occhiali: 'C’è gente che aspetta e non sa scegliere la montatura. Mi dai una mano?', vetrina: 'Sono arrivate cinque montature nuove: mi fai le foto per la vetrina?', ricambi: 'Mi sono arrivati i ricambi tutti mescolati. Se li sistemi, ti pago.',
  dolci: 'Ciao! Sì, se vuoi c’ho qualcosa da fare: oggi le ordinazioni sono tante, mi aiuti con torte e pasticcini?', salone: 'C’è la fila! Prepari gli ordini, consigli i clienti e stai alla cassa: mi dai una mano?', cucina: 'In cucina manca un paio di mani. Se vuoi, il grembiule è lì.', cena: 'La sala è piena. Se porti i piatti ai tavoli, a fine servizio ti pago.' };
/** chi sta nel locale propone i suoi lavori; l = le attivita del locale, chi = il nome, persona = chi parla (o null). Torna l'esito, o null se si dice di no */
export async function offri(G, l, chi, persona) {
  const A = G.attivita, di = (t, p = persona) => parla(G, [{ chi, testo: t }], { chi: p }); l = l.filter(v => OFFERTE[v.id]); if (!l.length || A.incorso) return null; await di(l.length > 1 ? 'Ciao! Sì, se vuoi qualcosa da fare c’è. Scegli tu che cosa.' : OFFERTE[l[0].id]);
  let v = l[0]; if (l.length > 1) { const i = await scegli(G, `${chi}: che cosa ti va di fare?`, [...l.map(v => v.titolo), 'Niente, grazie']); v = l[i]; if (!v) return null; await di(OFFERTE[v.id]); }
  const soldi = Math.floor(G.stato.soldi || 0), poste = POSTE.filter(p => p <= soldi), i = await scegli(G, `${v.titolo}. Hai ${euro(soldi)}`, [`Lavoro e basta (fino a ${euro(guadagno(0, 3))})`, ...poste.map(p => `Metto ${euro(p)} per il materiale (torni con ${euro(guadagno(p, 1))}-${guadagno(p, 3)})`), 'Un’altra volta']); if (i < 0 || i > poste.length) return null;
  return A.avvia(v.id, { lavoro: { posta: i ? poste[i - 1] : 0, /* chi si annoia rende meno */ svogliato: (G.stato.divertimento ?? 70) < 7 } });
}
