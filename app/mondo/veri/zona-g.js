// Zona G: ingresso nord, Pala Padel visto dalle strade, Via Colombo (foto 20, 21, 22, 93, 94). Vedi indice.js e PROGETTO.md
import { palazzo, bal, pf, pieno, facciata, fascia, T, NERO } from './mani.js';
const POPOLARI = { pt: 3.2, pi: 3, par: .4, sporco: .5, cornicione: .8, ringhiera: '#7a746c', tapp: '#8a7a68', zoccolo: T(1, '#a8998a') };
export default {
  case: {
    // le palazzine marroni all'ingresso del paese (foto 93)
    1688: facciata(3, '#c4aa9c', { 2: [8.6, 3, { mod: 'finestra_tapparella', giu: [['finestra_tapparella', [2, 6.4], 0, {}]] }], 3: [10.4, 3, { mod: 'finestra_tapparella', giu: [['finestra_tapparella', [2, 5.2, 8.6], 0, {}]] }], 4: [9.7, 2, { b: { d: 1.1 }, mod: 'pf_avvolgibile' }] }, POPOLARI),
    1689: facciata(3, '#c4aa9c', { 1: [8.5, 2, { mod: 'finestra_tapparella' }], 3: [13.8, 4, { b: { d: 1.1 }, a: 7, z: 13.4, mod: 'pf_avvolgibile' }], 4: [12.3, 4, { mod: 'finestra_tapparella' }], 5: [7.5, 2, { mod: 'finestra_tapparella' }] }, POPOLARI),
    1238: facciata(3, '#cdbfa4', { 1: [9.1, 3, { mod: 'finestra_tapparella' }], 2: [8.5, 2, { b: { d: 1.1 }, mod: 'pf_avvolgibile' }], 5: [9.2, 3, { mod: 'finestra_tapparella', giu: [['finestra_tapparella', [2, 7], 0, {}]] }], 6: [7.3, 2, { b: { d: 1.1 }, mod: 'pf_avvolgibile' }] }, POPOLARI),
    // Via Lungogravina: il palazzo rosa e la villetta con le finestre ad arco (foto 20)
    166: facciata(4, '#ecc4ac', { 2: [6.4, 2, { b: { d: 1.2, tondo: .5, ...pieno('#f2dcd2', .8) }, mod: 'pf_avvolgibile' }], 6: [10, 3, { b: { d: 1.2, tondo: .5, ...pieno('#f2dcd2', .8) }, mod: 'pf_avvolgibile' }], 9: [5.4, 1, { b: { d: 1.2 }, mod: 'pf_avvolgibile' }], 10: [6.9, 2, {}], 12: [9, 3, { mod: 'finestra_tapparella' }] }, { par: 1, soletta: '#f2dcd2', tapp: '#7a4a3c', persiana: '#5a3f36', zoccolo: T(.9, '#d9c3b4') }),
  },
  // Pala Padel: parcheggio d'asfalto davanti al muro, pineta di terra rossa verso Via Colombo (foto 21, 22, 94)
  suoli: [
    { base: 'asfalto', p: [[114, -493.2], [152, -491], [172, -490], [186, -488], [186, -477], [111, -489.8]] },
    { base: 'prato', tipo: 'terra', tinta: '#e6bfa2', p: [[173, -548], [189.6, -548], [189.8, -491], [171, -491]] }
  ],
  posti: [[127, -488.6, 4], [129.8, -488.4, 4], [147, -487.4, 4], [157.5, -486.6, 4], [160.3, -486.4, 4]],
  recinti: [{ tipo: 'secco', h: 1.3, p: [[200.6, -531], [199.6, -552], [198.8, -566]], tinta: '#d9cdb8' }, { tipo: 'siepe', h: 1.8, p: [[201.4, -511], [200.7, -529.5]] }],
  alberi: [['pino_aleppo', 132, -495.2, 1.15], ['pino_aleppo', 143, -494.6, 1.2], ['pino_aleppo', 155.4, -493.2, 1.15], ['yucca', 165, -492.2, 1.4], ['yucca', 167.4, -492.6, 1.7], ['palma_bassa', 169.8, -492.4, 1.3],
    ['pino_aleppo', 187.4, -499, 1.1], ['pino_aleppo', 187, -508, 1.2], ['pino_aleppo', 187.6, -517.5, 1.15], ['pino_aleppo', 186.6, -528, 1.25], ['pino_aleppo', 187.2, -537.5, 1.1], ['pino_aleppo', 187, -546, 1.15],
    ['pino_aleppo', 180.6, -503.5, 1.05], ['pino_aleppo', 181.4, -522, 1.2], ['pino_aleppo', 180, -540, 1.1], ['ulivo', 181.4, -512.6, .9], ['ulivo', 180.4, -531.5, 1], ['cespuglio', 184, -513, 1], ['cespuglio', 183.6, -526.4, 1.2],
    ['pino_domestico', -4, -606, 1.1], ['pino_domestico', 4, -612, 1]],
};
