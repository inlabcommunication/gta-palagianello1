// Zona F: Piazza Regina del Santo Rosario, scuola Marconi, campi (foto 23, 24, 25, 26, 88, 101, 102). Formato in indice.js e PROGETTO.md
import { palazzo, bal, pf, pieno, T, NERO } from './mani.js';
const giallo = muri => palazzo(muri, { piani: 1, pt: 4.4, par: .5, tinta: '#ecc777', cornicione: 1, persiana: '#6b4a30', zoccolo: T(.8, '#d9c39c') });
export default {
  case: {
    // il palazzo rosso mattone in fondo alla piazza (foto 25)
    1895: palazzo({ 4: { fori: [['garage', 3.1, 0, { l: 2.8 }], pf([1.7, 4.5], [1, 2], 'pf_avvolgibile')], balconi: [bal(.4, 5.8, [1, 2], { d: 1 })] }, 2: { fori: [['garage', 2.3, 0, { l: 2.6 }], ['finestra_tapparella', 2.3, [1, 2], {}]] }, 1: { fori: [['finestra_tapparella', [2.4, 7.6], [1, 2], {}], ['fin_vetro', [2.4, 7.6], 0, {}]] }, 5: { fori: [pf([2.4, 7.6], [1, 2], 'pf_avvolgibile'), ['garage', 3, 0, {}]], balconi: [bal(.6, 9.8, [1, 2], { d: 1.1 })] } }, { piani: 3, pt: 3.4, pi: 3.2, par: 1, tinta: '#d9907c', sporco: .3, marca: '#b86a58', cornicione: [1, '#b86a58'], ringhiera: NERO, soletta: '#e6d2c2', tapp: '#8a5a44', serranda: '#8b8278', zoccolo: T(.8, '#cdb8a6') }),
    // le case gialle basse dietro la palma
    1892: giallo({ 26: { fori: [['fin_persiane', [2.4, 6.6], 0, {}], ['porta_pannelli', 4.6, 0, {}]] }, 27: { fori: [['fin_persiane', [2.6, 9], 0, {}], ['garage', 5.8, 0, {}]] }, 25: { fori: [['fin_persiane', [2.4, 6.4], 0, {}]] } }),
  },
  posti: [[-30, 34.6, 165], [-27.2, 35.2, 165], [-24.4, 35.8, 165], [1.5, 38.6, 165], [4.3, 38, 165]],
  // il muretto bianco coi coppi delle villette (foto 102)
  recinti: [{ tipo: 'intonaco', h: 1.9, p: [[-32.9, 45.4], [-30.9, 54.7], [-28.1, 67.2]], tinta: '#f6f4ef', cappello: 'coppi' }],
  alberi: [['palma', 14.5, 41.4, 1], ['palma', 25.6, 42, .85], ['conifera', -21.6, 42.4, 1], ['conifera', -25.4, 41.6, .9], ['conifera', -30, 40.6, 1.05]],
};
