// Zona F: Piazza Regina del Santo Rosario, scuola Marconi, campi (foto 23, 24, 25, 26, 88, 101, 102). Formato in indice.js e PROGETTO.md
import { palazzo, facciata, bal, pf, T, NERO } from './mani.js';
const giallo = muri => palazzo(muri, { piani: 2, pt: 3.9, pi: 3.1, par: .6, tinta: '#ecc777', cornicione: [.35, '#cf8a5c'], persiana: '#6b4a30', tapp: '#8d8378', torrino: false, zoccolo: T(.8, '#d9c39c') });
// le fasce rosso scuro del palazzo salmone: marcapiani e parapetto
const FASCE = L => [[0, L, 3.4, 3.62, { tinta: '#8c3a42', sp: .05 }], [0, L, 6.62, 6.85, { tinta: '#8c3a42', sp: .05 }], [0, L, 9.75, 11, { tinta: '#8c3a42', sp: .12 }]];
// palazzina bianca a tre piani coi balconi in muratura per tutta la facciata (foto 23, dietro l'angolo)
const mensole = M => facciata(3, '#efe6d6', Object.fromEntries(Object.entries(M).map(([k, [L, n, giu]]) => [k, [L, n, { giu, b: { d: 1.3, ring: 0, soletta: '#e0b7a2', pieno: { h: .95, tinta: '#f3ece0' } }, a: .1, z: L - .1, mod: 'pf_avvolgibile' }]])), { pt: 3.8, pi: 3.2, par: .9, tapp: '#8a5a48', torrino: false });
export default {
  case: {
    1872: mensole({ 0: [8.17, 3, [['vetrina_alluminio', 2.2, 0, { l: 2.4 }], ['porta_pannelli', 5, 0, { tinta: '#7a3a30' }], ['fin_vetro', 6.9, 0, {}]]], 1: [10.1, 3, [['garage', 2, 0, {}], ['porta_pannelli', 5.2, 0, {}], ['garage', 8, 0, {}]]] }),
    1874: mensole({ 20: [8.4, 3, [['porta_pannelli', 5.4, 0, { tinta: '#7a3a30' }], ['garage', 1.6, 0, { l: 2.4, tinta: '#e6e0d4' }]]], 19: [4.26, 1, []] }),
    // il palazzo rosso mattone in fondo alla piazza (foto 25)
    1895: palazzo({ 4: { fori: [['porta_vetri', 3.15, 0, { l: .85, h: 2.1, dy: .7, tinta: '#e9e6df' }], pf(3.15, [1, 2], 'pf_avvolgibile', { l: 1 }), ['fin_vetro', 1.2, [1, 2], { l: .45, h: 1, dy: 1.3 }]], balconi: [bal(1.4, 5.2, [1, 2], { d: 1 })], fasce: FASCE(6.18), pezzi: [['condizionatore', 4.4, 9.2, {}], ['condizionatore', 4.5, 6, {}]] }, 2: { fori: [['garage', 2.7, 0, { l: 2.2, h: 2.5, tinta: '#cfc8bb' }]], fasce: FASCE(4.63) },
      1: { fori: [pf(3.6, [1, 2], 'pf_avvolgibile', { l: .9 }), ['finestra_inferriata', 8.1, [1, 2], { l: 1.7, h: 1.5 }], ['fin_vetro', .3, [1, 2], { l: .4, h: .9, dy: 1.3 }], ['fin_nastro', 8.1, 0, { l: 2, h: .4, dy: 2.35 }]], balconi: [bal(1.7, 10.2, [1, 2], { d: 1 })], fasce: FASCE(10.4) }, 5: { fori: [pf([2.4, 7.6], [1, 2], 'pf_avvolgibile'), ['garage', 3, 0, {}]], balconi: [bal(.6, 9.8, [1, 2], { d: 1.1 })], fasce: FASCE(10) } }, { piani: 3, pt: 3.55, pi: 3.2, par: 1.05, tinta: '#e9b096', sporco: .2, marca: 0, cornicione: 0, ringhiera: NERO, soletta: '#8c3a42', tapp: '#4a332b', zoccolo: T(2, '#e6cfae') }),
    // le case gialle basse dietro la palma
    1892: giallo({ 26: { fori: [['fin_persiane', [2.4, 6.6], [0, 1], {}], ['porta_pannelli', 4.6, 0, {}]], fasce: [[0, 9.75, 3.75, 4.05, { tinta: '#cf8a5c', sp: 1.1 }], [0, 9.75, 7.1, 7.35, { tinta: '#cf8a5c', sp: .9 }], [9.3, 9.75, 'terra', 8, { tinta: '#ece6da', sp: .3 }]] },
      27: { tratti: [{ da: 0, a: 12, y0: 0, y1: 3.1, tinta: '#f1e6cf', muro: 'conci' }], fori: [['garage', [4.2, 7.4], 0, { l: 2.4, h: 2.4, tinta: '#5a5450' }], ['porta_pannelli', 9.8, 0, { tinta: '#6b4a30' }], pf([4.4, 6.9], 1, 'pf_avvolgibile', { l: 1 }), ['fin_vetro', 10.4, 1, { l: 1, h: 1.4 }]], balconi: [bal(.3, 1.9, 1, { d: 1, tinta: '#5a4a3c' }), bal(3, 8, 1, { d: 1.1, tinta: '#5a4a3c', soletta: '#cf8a5c' })], fasce: [[2.6, 8.4, 6.75, 7, { tinta: '#cf8a5c', sp: 1.1 }], [0, .4, 'terra', 8, { tinta: '#ece6da', sp: .3 }]], pezzi: [['condizionatore', 5.7, 6, {}], ['balcone_fiori', 5.6, { p: 1, dy: .3 }, {}]] },
      25: { fori: [['garage', 6.9, 0, { l: 2.6, h: 2.5, tinta: '#4a4038' }], ['porta_pannelli', 3, 0, { tinta: '#6b4a30' }], ['fin_persiane', 4.2, 1, { l: .9, h: 1.3 }]], fasce: [[1.6, 8.6, 2.9, 3.1, { tinta: '#b5654a', sp: .9 }], [4.6, 5.5, 'terra', 2.6, { tinta: '#efe0c4', sp: .25 }], [0, 8.83, 6.7, 7, { tinta: '#c98a50', sp: .4 }]] },
      22: { fori: [pf(3.9, 1, 'pf_persiane'), ['fin_persiane', 1, 1, {}], ['porta_pannelli', 3.6, 0, {}]], balconi: [bal(.1, 4.9, 1, { d: 1, tinta: '#4a4038', soletta: '#c98a50' })] }, 20: { fori: [pf(2.2, 1, 'pf_persiane'), ['garage', 2.2, 0, { l: 2.6, h: 2.4, tinta: '#5a4a3c' }]], balconi: [bal(.3, 4.1, 1, { d: 1, tinta: '#4a4038', soletta: '#c98a50' })] } }),
  },
  posti: [[-30, 34.6, 165], [-27.2, 35.2, 165], [-24.4, 35.8, 165], [1.5, 38.6, 165], [4.3, 38, 165]],
  recinti: [
    ...[[[-34.2, 45.4], [-32.45, 54.5]], [[-32.1, 56.1], [-29.7, 67.2]]].map(p => ({ tipo: 'intonaco', h: 2.45, p, tinta: '#fbf9f5', cappello: 'coppi' })), ...[0, 1].map(sopra => ({ tipo: 'scura', sopra, p: [[-32.45, 54.5], [-32.1, 56.1]] })), // il muretto bianco coi coppi delle villette (foto 102)
    // davanti alle villette: muretto bianco e ringhiera, cancello scuro; accanto al palazzo salmone il muro traforato e la pensilina rossa (foto 24, 25)
    ...[[[-19.4, 40.1], [-26.4, 39.9]], [[-28.8, 39.8], [-34.6, 40], [-34.2, 45.4]]].flatMap(p => [{ tipo: 'intonaco', h: .8, p, tinta: '#f6f4ef', cappello: 'pietra' }, { tipo: 'scura', p, sopra: .75 }]),
    ...[0, .9].map(sopra => ({ tipo: 'scura', sopra, p: [[-26.4, 39.9], [-28.8, 39.8]] })), { tipo: 'traforata', h: 2, p: [[-11.4, 41.3], [-14.2, 41.6]], tinta: '#f6f4ef' }, ...[0, .9].map(sopra => ({ tipo: 'grigia', sopra, p: [[-14.6, 41.6], [-18.6, 41]] })),
    // il giardino d'angolo delle case gialle: muretto chiaro basso e ringhiera (foto 23, 25, 88)
    ...[[[10.6, 44.4], [9.4, 39.2], [22, 37.4]]].flatMap(p => [{ tipo: 'intonaco', h: .75, p, tinta: '#efe6d6', cappello: 'pietra' }, { tipo: 'scura', p, sopra: .7 }]),
  ],
  alberi: [
    ['palma', 15, 40, 1.6], ['pino_aleppo', 12.8, 42.4, .95], ['oleandro_alto', 11, 41, 1.35], ['ulivo', 18.6, 40, 1.35], ['oleandro', 17, 38.8, 1.2], ['palma', 25.6, 42, 1], ['oleandro_alto', 24, 40.4, 1.2], ['oleandro_alto', 42.4, 14.4, 1.3], ['oleandro', 28.4, 22.6, .8], ['oleandro', 21.4, 22.2, .5],
    ['conifera', -24.7, 41.9, 1.05], ['conifera', -28.4, 41.9, 1.05], ['conifera2', -32.4, 42.2, 1.75], ['leccio', -31.35, 52.4, .85], ['ulivo', -30.6, 57.6, 1.1],
  ],
  oggetti: [
    ['lampione_alto', -13, 39.4, 0], ['lampione_alto', 12.8, 36.9, 0], ['lampione_alto', 10.4, 47, 270], ['lampione_alto', 17.9, 9.2, 180], ['lampione_alto', -42.9, 48.4, 90], ['lampione_alto', -42.1, 16.9, 270], ['lampione_alto', 28.6, 40.7, 40], ['lampione_alto', 3, 70, 180],
    ['segnale_divieto_accesso', -16, 16.3, 150], ['segnale_divieto_accesso', -7.6, 13.6, 200], ['segnale_divieto_accesso', 9, 37, 0], ['segnale_divieto_accesso', 1.2, 39.6, 0],
  ],
  via: { zebre: [[[-48, -14], [52, -14], [52, 42], [-48, 42]]], oggetti: [[[-46, 5], [35, 5], [35, 75], [-46, 75]]] },
  // la piazza e' tutta asfalto: via le due isolette della carta
  suoli: [{ base: 'asfalto', p: [[-8, 20.6], [0, 20.6], [0, 30.6], [-3, 30.6]] }, { base: 'asfalto', p: [[10.6, 21], [15.4, 21], [15.4, 29], [11, 29]] }],
};
