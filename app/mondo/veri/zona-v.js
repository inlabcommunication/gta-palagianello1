// Via Fratelli Bandiera: La Strega col fronte arretrato, la terrazza chiusa dal muretto bianco coi vasi, i due palazzi ai lati (dalle foto dell'utente): vedi indice.js e PROGETTO.md
// Misure della terrazza: u = metri lungo la vetrata partendo da sinistra (sud), v = metri dalla parete di fondo verso la strada
import { palazzo, pf, bal, fascia } from './mani.js';
const P = (u, v) => [+(-31.8 - .228 * u + .974 * v).toFixed(2), +(136.2 - .974 * u - .228 * v).toFixed(2)], pol = (a, b, c, d) => [P(a, c), P(b, c), P(b, d), P(a, d)];
const F = 77, D = 257; // gradi: verso la strada, verso la vetrata
const LEGNO = '#8a6a52', PIETRA = '#a3a8ad', BIANCO = '#f1f0ec', GIALLO = '#dba437', MATTONE = '#8a3f28', TRAVE = '#5b4636', FERRO = '#4a4c4f', FV = 7.3; // FV: dove passa il muretto davanti
const posto = (u, v, m = 'tavolo_tovaglia', q = .66) => [[m, ...P(u, v), F], ['sedia_intreccio', ...P(u, v - q), F], ['sedia_intreccio', ...P(u, v + q), D]];
const lira = (a, b, p, o = {}) => bal(a, b, p, { d: 1.15, ring: 'rombi', tinta: FERRO, soletta: '#e9e7e0', ...o }), casa = (muri, o) => palazzo(muri, { piani: 2, pt: 4.35, pi: 3.15, par: .3, muro: 'intonaco', tinta: BIANCO, sporco: .1, cornici: 0, marca: 0, zoccolo: 0, cornicione: [1, TRAVE], tetto: 'piano', torrino: false, tettoCose: 0, persiana: MATTONE, ringhiera: FERRO, soletta: '#e9e7e0', ...o });
const vasi = (x0, x1, y, n = Math.round((x1 - x0) / .9)) => Array.from({ length: n + 1 }, (_, i) => ['vaso_grande', x0 + (x1 - x0) * i / n, y, {}]);
export default {
  nuove: { 9405: { p: [P(0, .02), P(12.7, .02), P(12.7, 1), P(0, 1)], k: [1, 1, 3, 1], y: 15.4 },
    9975: { p: [[-29.35, 119.5], [-30.75, 112.9], [-36.6, 114.05], [-35.2, 120.8]], k: [2, 1, 1, 2], y: 23.4 } }, // il piano alto e bianco, piu' indietro sul tetto dell'ala destra
  case: {
    9405: { piani: 1, pt: 3.95, par: .04, muro: 'intonaco', tinta: '#2b2d30', sporco: .06, cornicione: 0, zoccolo: 0, marca: 0, cornici: 0, tettoCose: 0, muri: { 2: {} } },
    // ala sinistra: gialla verso sud, bianca con le travi scure sull'angolo, il finestrone e la loggia
    1560: casa({
      4: { tratti: [{ da: 0, a: 4.75, tinta: GIALLO }], fori: [['fin_nastro', 3.6, 0, { l: 1.3, h: .75, dy: 1.1, tinta: '#3d322b' }], ['pf_persiane', [1.4, 3.6], 1, { tinta: MATTONE }], ['fin_vetro', 6.35, 0, { l: 2.5, h: 1.6, dy: 2.35, tinta: '#3a2f29' }], ['vano', 6.35, 1, { l: 2.5, h: 2.6, prof: 1.6, tinta: '#efe6d2' }]],
        balconi: [lira(.2, 4.6, 1, { d: 1 }), bal(5.05, 7.7, 1, { d: .12, ring: 'dritta', tinta: FERRO, soletta: TRAVE })], fasce: [fascia(4.75, 8, 2.1, 2.24, TRAVE, .07), fascia(4.75, 8, 4.2, 4.38, TRAVE, .1), fascia(4.75, 4.87, 2.1, 7.5, TRAVE, .07), fascia(7.88, 8, 0, 7.5, TRAVE, .07)], pezzi: [['condizionatore', 1.2, .95, {}], ['condizionatore', 2.15, .95, {}]] },
      5: { tratti: [{ y0: 1.3, y1: 4.35, tinta: BIANCO }, { y0: 4.35, y1: 8, tinta: GIALLO }], fori: [['fin_persiane', 2.9, 1, {}]], zoccolo: { h: 1.3, mat: 'conci', tinta: '#c9cac8', sp: .03 } },
      6: { tinta: GIALLO, fori: [['pf_persiane', [1.5, 4.3], 1, { tinta: MATTONE }]], balconi: [lira(.05, 5.85, 1)], fasce: [fascia(0, 5.9, 7.2, 7.5, BIANCO, 1.5)], pezzi: vasi(.6, 5.4, 4.55) },
    }, { par: .35 }),
    // ala destra: portico aperto sotto, balcone largo pieno di piante con la tenda bianca; su strada DIPAR, la serranda e la porta
    1565: casa({
      5: { tinta: GIALLO, fori: [['pf_persiane', [1.7, 5], 1, { tinta: MATTONE }]], balconi: [lira(.05, 6.8, 1)], fasce: [fascia(0, 6.9, 7.2, 7.5, BIANCO, 1.5)], pezzi: vasi(.7, 6.2, 4.55) },
      6: { fori: [['vano', 3, 0, { l: 4.9, h: 3.4, prof: 3.2, tinta: '#e6e2d8' }], ['pf_persiane', [1.5, 4.5], 1, { tinta: MATTONE }]], balconi: [bal(.1, 6.05, 1, { d: 1.7, ring: 'rombi', tinta: '#3a3b3d', soletta: BIANCO, tenda: '#efece4' })], fasce: [fascia(0, 6.1, 7.3, 7.5, TRAVE, 1.9)], pezzi: vasi(.6, 5.5, 4.55).map(([m, x, y, o]) => [m, x, y, { ...o, z: 1.35 }]) },
      7: { fori: [['saracinesca', 2.1, 0, {}], ['porta_pannelli', 4.9, 0, {}], pf([2.5, 7.4], 1)], balconi: [lira(.2, 9.8, 1, { d: 1.4 })] },
    }, { tapp: '#d9d3c4' }),
    9975: casa({ 0: { fori: [['fin_vetro', [2, 4.8], 0, { h: 1.2 }]] }, 3: { fori: [['fin_vetro', 4.4, 0, { l: 1, h: 1.2 }]] } }, { piani: 1, pt: 3.1, cornicione: .35 }),
    // il corpo basso accanto, dietro il muretto e l'albero
    1556: casa({ 4: { fori: [['fin_nastro', [2.4, 6], 0, { l: 1.3, h: .8, dy: 1.3, tinta: '#3d322b' }]] }, 3: { fori: [] } }, { piani: 1, pt: 4.35, tinta: GIALLO, cornicione: .35 }),
  },
  suoli: [ // pietra grigia davanti alla porta e fuori dal cancelletto, legno scuro sotto i tavoli, terra col grande albero dietro il muretto
    { base: 'piazza', tipo: 'lastre', tinta: PIETRA, p: pol(2.2, 5.6, 0, FV) }, { base: 'piazza', tipo: 'doghe', tinta: LEGNO, p: pol(-.05, 2.2, 0, FV) }, { base: 'piazza', tipo: 'doghe', tinta: LEGNO, p: pol(5.6, 12.65, 0, FV) }, { base: 'marciapiede', tipo: 'lastre', tinta: PIETRA, p: pol(1.7, 8, FV, 10.3) }, { base: 'prato', p: pol(-15.4, -.05, 5.78, FV) },
  ],
  recinti: [
    { tipo: 'intonaco', h: 1.45, p: [P(-15.4, 5.9), P(-15.4, FV), P(2.15, FV)], tinta: BIANCO }, { tipo: 'vasi', sopra: 1.45, p: [P(-4.6, FV), P(2.1, FV)] },
    { tipo: 'intonaco', h: .62, p: [P(3.6, FV), P(7.8, FV)], tinta: BIANCO }, { tipo: 'traforata', sopra: .62, p: [P(3.65, FV), P(7.75, FV)] },
    { tipo: 'intonaco', h: 1.15, p: [P(7.8, FV), P(12.5, FV), P(12.5, 6.2)], tinta: BIANCO }, { tipo: 'vasi', sopra: 1.15, p: [P(7.95, FV), P(12.4, FV)] },
    { tipo: 'intonaco', h: 1.15, p: [P(11.4, 1.15), P(11.4, 5.9)], tinta: BIANCO, cappello: 'pietra' },
  ],
  alberi: [['oleandro', ...P(12, 1.8), .75], ['cespuglio', ...P(12, 2.8), .9], ['oleandro', ...P(12, 3.8), .7], ['cespuglio', ...P(12, 4.9), .9], ['leccio', ...P(-6.4, 6.4), 1.35], ['yucca', ...P(.3, 6.4), .9], ['yucca', ...P(1.55, 6.65), .75]],
  oggetti: [...posto(1.3, 2.7, 'tavolo_tondo', .82), ['sedia_intreccio', ...P(.48, 2.7), 347], ['sedia_intreccio', ...P(2.12, 2.7), 167], ...posto(1.2, 4.7), ...[6.6, 8.5, 10.4].flatMap(u => [...posto(u, 2.3), ...posto(u, 4.55)]),
    ['lampada_terra', ...P(.35, 1.5), 0], ['lampada_terra', ...P(10.95, 1.4), 0], ['lampada_terra', ...P(7.55, 6.4), 0], ['fioriera', ...P(2.55, 1.45), F],
    ['colonna_bianca', ...P(-.05, 1.45), F], ['colonna_bianca', ...P(5.95, 1.45), F], ['colonna_bianca', ...P(12.45, 7), F], ['cancelletto_traforato', ...P(2.2, 6.62), 347], ['palo_cemento', ...P(-.1, 7.75), F], ['palo_cemento', ...P(.75, 7.7), F], ['lampione_alto', -26.6, 131.7, 90]],
  via: { oggetti: [pol(-16, 12.9, -.3, 8.4)], alberi: [pol(-16, 12.9, -.3, 8.4)], muri: [pol(-16, 12.9, -.3, 8.4)] },
};
