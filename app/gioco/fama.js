// La popolarita': quanto il paese conosce chi gioca. Comincia a contare solo dal capitolo 27: prima si e' l'ultimo arrivato, si conosce gente e si lavora.
// Alla fine della prima parte si e' circa a un terzo («ti conoscono nel quartiere»): il resto si guadagna dopo, con i favori, i lavori fatti bene e la propria attivita'. Piu' si e' conosciuti, piu' e' lento salire.
import { testo } from './aiuti.js';
export const DA = 26 /* capitoli gia' fatti */, GRADI = [[0, 'Nessuno sa chi sei'], [10, 'Qualcuno ti riconosce'], [22, 'Ti salutano al bar'], [35, 'Ti conoscono nel quartiere'], [50, 'Un volto noto in paese'], [68, 'Ti conoscono tutti'], [85, 'Il paese conta su di te']];
export const grado = f => GRADI.reduce((a, [v], i) => (f >= v ? i : a), 0);
/** da dove si parte quando comincia a contare: i favori gia' fatti e le amicizie aiutano un po' */
export const partenza = s => Math.min(20, 6 + Object.keys(s.memoria || {}).filter(k => /^g_|^favore/.test(k) || s.memoria[k] === true && !/^chiamata|^senza|^casa|^conv/.test(k)).length * .5 + Object.values(s.relazioni || {}).reduce((a, r) => a + (r?.punti || 0), 0) / 160);
const DETTE = [[], ['Ciao! Ti ho già vist{o|a} in giro, vero?', 'Buongiorno! Tu sei quell{o|a} della Masseria, giusto?'], ['Ciao {nome}!', 'Oh, {nome}! Tutto bene?', 'Ciao {nome}, ci vediamo al Mixò?'], ['Uè {nome}! Sempre di corsa, eh?', 'Ciao {nome}! Salutami tutti a casa.', '{nome}! Prima o poi mi devi raccontare tutto.'], ['Ecco {nome}! Ieri si parlava proprio di te.', '{nome}, grazie per tutto quello che fai.'], ['Guarda chi c’è: {nome}! Un saluto me lo merito?', '{nome}! Mia figlia dice che da grande vuole fare come te.'], ['{nome}, per fortuna che ci sei tu.', 'Buongiorno {nome}! Il paese è più bello, sai?']];
const FATTI = [['parco', 'Mio nipote sta sempre al parco, da quando hai sistemato i giochi!'], ['paint', 'Il maresciallo che corre con la bandiera in mano: me lo sogno la notte!'], ['scippo', 'Tu sei quell{o|a} della borsa di Carmela! Complimenti.'], ['truffa', 'Meno male che quel furbo l’hai smascherato tu.'], ['casa_mia', 'Allora, come si sta nella casa nuova?'], ['bottega', 'Ho sentito della tua attività: domani passo a trovarti!']];
export async function creaFama(G) {
  const s = () => G.stato, viva = () => !s().ospite && (s().missione || 0) >= DA, caso = L => L[Math.random() * L.length | 0]; let oggi = 0, giorno = 0;
  const F = {
    get attiva() { return viva(); }, get punti() { return viva() ? s().fama ?? (s().fama = partenza(s())) : 0; }, get grado() { return grado(F.punti); }, get nome() { return GRADI[F.grado][1]; }, /** quanto manca al prossimo gradino: {nome, a} o null */ get dopo() { const q = GRADI[F.grado + 1]; return q ? { a: q[0], nome: q[1] } : null; },
    /** la voce gira: n punti in piu' (o in meno). zitta = senza avviso */
    piu(n, perche = '') { if (!viva()) return; const f = F.punti, g = grado(f), v = Math.max(0, Math.min(100, f + (n > 0 ? n * (1 - f / 125) : n))); s().fama = Math.round(v * 100) / 100; G.bus.di('fama', { punti: s().fama, perche }); if (grado(v) > g) G.bus.di('notifica', { titolo: GRADI[grado(v)][1], testo: perche ? `${perche}: la voce gira.` : 'La voce gira: la tua popolarità sale.', icona: 'stella', tempo: 6 }); },
    /** chi passa e ti saluta: la frase da dire, o null se non ti conosce ancora */
    saluta() { const g = F.grado; if (!viva() || !g) return null; const M = s().memoria || {}, L = FATTI.filter(([k]) => M[k]); return testo(G, g > 1 && L.length && Math.random() < .4 ? caso(L)[1] : caso(DETTE[Math.min(g, DETTE.length - 1)])); },
    /** quanto spesso salutano i passanti (0..1) */ get spesso() { return .3 + F.punti / 200; }
  };
  const giu = [G.bus.su('capitolo', d => { if (d.fatto >= DA) F.piu(3.4, G.missioni?.capitoli?.[d.fatto]?.titolo || ''); else if (viva()) F.punti; }), G.bus.su('missioneFinita', d => { if (typeof d.id === 'string') F.piu(2, 'Hai dato una mano'); }), G.bus.su('arrestato', () => F.piu(-4, 'Arresto')),
    /* un lavoro fatto bene si racconta: al massimo un punto al giorno */ G.bus.su('attivita', d => { if (d.fase !== 'fine' || !d.riuscita || !viva()) return; if (giorno !== s().giorno) { giorno = s().giorno; oggi = 0; } const n = Math.min(1 - oggi, .15 * (d.stelle || 1)); if (n > 0) { oggi += n; F.piu(n); } })];
  F.via = () => giu.forEach(f => f()); return F;
}
