// Zona FV, il vicolo sotto la piazza (Vico Ferrovia, per la carta anche inizio di Via Manzoni) dalla foto di settembre 2026: sta quasi un metro piu' in basso di Corso Gramsci, il marciapiede del Corso ci passa davanti senza fermarsi e da li' si scende per una scalinata.
// A sinistra il muro alto di pietra chiara della vecchia ferrovia col lamierato verde sopra, a destra il palazzo antico lungo quarantatre' metri: per la carta sono quattro case (963, 960, 962 e un lato della 964), nella realta' una facciata sola, con una finestra ad arco ogni sette metri e mezzo.
// Misure prese dalla foto: x si legge da sinistra guardando la casa dalla strada. La scalinata nella foto resta nascosta dietro il marciapiede: quanti gradini siano e' una stima (dislivello e posto invece sono veri, e la carta segna i gradini proprio li').
import { palazzo, fascia } from './mani.js';
const INT = '#f6eedd', CORN = '#bdb29d', ARCO = '#7ba48c', GRONDA = '#cfc6b6', CIMA = 34.76, TETTO = 35.76;
const arco = x => ['fin_arco', x, 0, { l: 1.05, h: 2.05, tinta: ARCO }], sfiato = (x, h = .5) => ['fin_persiane', x, 0, { l: .32, h, tinta: '#3f7a5a' }];
/** tutto a quota vera: la casa parte da y, le aperture stanno alte uguali lungo tutta la facciata; davanzale 3,2 m sopra il vicolo (28,5) */
const su = (y, F) => F.map(([m, x, p, o]) => [m, x, p, { ...o, dy: +((m === 'fin_arco' ? 31.74 : m === 'fin_persiane' ? 32.55 : 28.5) - y).toFixed(2) }]);
/** intonaco vecchio: chiaro, macchiato in basso dove sale l'umido e sotto il cornicione dove cola l'acqua */
const vecchio = (y, L, M = []) => [{ da: 0, a: L, muro: 'intonaco', tinta: INT, sporco: .85, zoccolo: 0 }, { da: 0, a: L, y0: 27.6 - y, y1: 29.05 - y, muro: 'scrostato', tinta: '#efe6d6', sporco: .6, zoccolo: 0 }, { da: 0, a: L, y0: CIMA - .55 - y, y1: CIMA - y, muro: 'intonaco', tinta: '#dcd3c2', sporco: 1, zoccolo: 0 }, ...M.map(([da, a, b, c]) => ({ da, a, y0: b - y, y1: c - y, muro: 'scrostato', tinta: '#f4ecdc', sporco: .5, zoccolo: 0 }))].map(t => ({ ...t, ...(t.y0 === undefined ? {} : { y0: +t.y0.toFixed(2), y1: +t.y1.toFixed(2) }) }));
const cornice = (y, L) => [[0, .2, .1, CORN], [.2, .42, .22, '#c2b69e'], [.42, .62, .32, CORN]].map(([a, b, sp, t]) => fascia(0, L, +(CIMA + a - y).toFixed(2), +(CIMA + b - y).toFixed(2), t, sp));
const riquadro = (x, y, l, h, t = '#ddd2bd') => [fascia(x - l / 2 - .14, x - l / 2, 28 - y, 28.5 + h + .14 - y, t, .04), fascia(x + l / 2, x + l / 2 + .14, 28 - y, 28.5 + h + .14 - y, t, .04), fascia(x - l / 2, x + l / 2, 28.5 + h - y, 28.5 + h + .14 - y, t, .04)].map(([a, b, c, d, o]) => [+a.toFixed(2), +b.toFixed(2), +c.toFixed(2), +d.toFixed(2), o]);
const lungo = (y, m) => ({ piani: 1, pt: +(TETTO - .35 - y).toFixed(2), par: .35, tetto: 'piano', muro: 'intonaco', tinta: INT, sporco: .85, cornicione: 0, zoccolo: 0, marca: 0, cornici: '#e4d9c4', persiana: ARCO, tettoCose: 0, torrino: false, ...m });
/** i due pezzi della stessa facciata che stanno nelle schede delle zone E e MT */
export const LATO963 = { tratti: vecchio(28.66, 10.6, [[3.6, 4.6, 29.9, 31], [6.4, 8.8, 29.4, 30.8]]), fasce: riquadro(.72, 28.66, .98, 2.05), fori: su(28.66, [arco(4.95), ['portone_arco', .72, 0, { l: .98, h: 2.75, tinta: '#5a4232', cornice: '#d8ccb6' }], ['porta_pannelli', 4.85, 0, { l: 1.35, h: 2.55, tinta: '#93a6b3' }], sfiato(2.91, .42)]) };
export const LATO964 = { tratti: vecchio(28.84, 10.32, [[2, 4.2, 29.9, 31.4]]), zoccolo: 0, fasce: [...cornice(28.84, 10.32), ...riquadro(9.2, 28.84, 1, 2.2)], fori: su(28.84, [arco(5.55), ['porta_pannelli', 9.2, 0, { l: 1, h: 2.2, tinta: '#a8612f' }], ['porta_pannelli', 5.9, 0, { l: .95, h: 2.15, tinta: '#a39c8c' }]]) };
/** muro della ferrovia: dal marciapiede del Corso fin quasi a Via Manzoni, dritto e in piano mentre il vicolo scende */
const MURO = [[-201.6, -175.45], [-188, -175.45], [-170, -175.7], [-150, -175.95], [-141, -177], [-133.2, -178.6]], ALTO = 32.6;
/** punto a s metri dall'angolo sul Corso lungo il palazzo, o metri verso il muro */
const P = (s, o) => [+(-198.2 + .979 * s - .204 * o).toFixed(2), +(-160.7 - .204 * s - .979 * o).toFixed(2)];
export default {
  case: {
    960: palazzo({ 3: { tratti: vecchio(28.9, 9.11, [[1.6, 3.4, 29.9, 30.9], [7.2, 8.9, 29.6, 31.2]]), fasce: [...cornice(28.9, 9.11), ...riquadro(6.15, 28.9, 1.05, 2.3), fascia(5, 5.52, -.3, 1.9, '#8fa096', .07), fascia(6.78, 7.3, -.3, 1.9, '#8fa096', .07)], fori: su(28.9, [arco(6.5), ['porta_pannelli', 6.15, 0, { l: 1.05, h: 2.3, tinta: '#b4652f' }], sfiato(7.81, .42), sfiato(4.37, .62), sfiato(2.41, .6)]), pluviali: [[8.4, GRONDA], [.77, GRONDA]] } }, lungo(28.9)),
    962: palazzo({ 4: { tratti: vecchio(28.94, 11.89, [[5, 7.8, 29.8, 31], [8.2, 9.4, 30.6, 32.2]]), fasce: [...cornice(28.94, 11.89), ...riquadro(3.01, 28.94, .95, 2.15)], fori: su(28.94, [arco(10.62), arco(3.01), ['porta_pannelli', 10.45, 0, { l: 1.1, h: 2.2, tinta: '#c79a52' }], ['porta_pannelli', 3.01, 0, { l: .95, h: 2.15, tinta: '#8d8b80' }]]), pezzi: [['pensilina', 10.7, 2.05, { l: 1.5 }], ['condizionatore', 8.9, 1.5, {}]], pluviali: [[1.47, GRONDA]] } }, lungo(28.94)),
  },
  /** quote del terreno rimesse a mano, sulla maglia di 5 metri: x e z del primo punto, poi le righe da nord a sud (null = resta quella della carta, che qui non vede il dislivello) */
  quote: [{ x: -195, z: -175, righe: [
    [28.78, 28.74, 28.7, 28.66, 28.62, 28.58, 28.55, 28.52, 28.49, 28.47, 28.6, 28.85, null],
    [28.62, 28.58, 28.54, 28.5, 28.46, 28.43, 28.4, 28.38, 28.36, 28.36, 28.42, 28.55, 28.72],
    [28.45, 28.42, 28.38, 28.35, 28.32, 28.28, 28.26, 28.24, 28.24, 28.27, 28.31, 28.37, 28.45],
    [28.64, 28.46, 28.4, 28.38, 28.36, 28.34, 28.32, 28.32, 28.34, null, null, null, null]] }],
  scalinate: [{ p: [[-200.35, -175.3], [-199.45, -160.92], [-194.45, -161.5], [-195.2, -175.3]], piano: .47, n: 5, vestePiano: ['marciapiede', '#e6dac6', 2.6] }],
  suoli: [
    { base: 'asfalto', p: [[-206, -174], [-203.6, -174.6], [-203.05, -171.6], [-201.06, -163], [-200.3, -159.6], [-203.5, -159], [-206.8, -160], [-207.2, -165]] }, // il Corso tira dritto, senza imbocco
    { base: 'marciapiede', p: [[-203.75, -175.4], [-203.05, -171.6], [-201.06, -163], [-200.35, -159.8], [-198, -159.8], [-197.3, -160.9], [-197.9, -175.4]] },
    { base: 'asfalto', tipo: 'cemento', tinta: '#ddd0bb', su: ['asfalto'], p: [[-197.9, -175.1], [-197.3, -160.8], [-186.4, -163], [-165.9, -167.2], [-155.8, -169.3], [-155.6, -169.85], [-149.5, -171.1], [-147.6, -169.1], [-147.2, -167.6], [-140.3, -168.3], [-140.7, -173.6], [-141.6, -176.2], [-150, -175.55], [-170, -175.3], [-188, -175.1]] },
    { base: 'prato', p: [[-201.5, -175.4], [-197.9, -175.4], [-197.9, -175.1], [-188, -175.1], [-170, -175.3], [-150, -175.55], [-141.6, -176.2], [-141, -176.6], [-141, -180.5], [-188.5, -180.5], [-188.5, -176.7], [-201.3, -176.8]] },
    { base: 'prato', p: [[-155.7, -169.35], [-155.6, -169.85], [-149.5, -171.1], [-148.1, -168.5], [-148.2, -166.4], [-155, -164.1]] },
    { tipo: 'mattonelle', tinta: '#e6dac6', su: ['marciapiede'], p: [[-206.5, -180], [-201.4, -180], [-196.9, -160.9], [-197.9, -160], [-197, -156], [-201, -156]] }, // il marciapiede del Corso davanti al vicolo, chiaro come il resto
  ],
  recinti: [
    { tipo: 'secco', muro: 'conci', h: 3.85, quota: ALTO, p: MURO, tinta: '#f5e9d0' /* beige dorato, foto 6711 */, sporco: .25, cappello: 'pietra' }, { tipo: 'lamiera_verde', quota: ALTO + .1, p: MURO },
    { tipo: 'intonaco', h: 2.7, p: [[-155.75, -169.45], [-149.6, -170.65], [-148.2, -166.6]], tinta: '#e3d6bc', sporco: .6 }, // il muretto beige che continua la facciata fino a Via Manzoni
  ],
  oggetti: [['lampione_alto', -180.4, -174.75, 180], ['lampione_alto', -154.3, -170.35, 5], ['blocco_pietra', -190.6, -174.85, 0, { sy: 1.6 }], ['bidone_giallo', -193.1, -174.7, 180], ['bidone_blu', -192.35, -174.7, 180], ['bidone_marrone', -191.65, -174.7, 180]],
  // auto accostate al palazzo come nella foto
  posti: [[...P(9.2, 1.5), 258], [...P(17.6, 1.5), 258], [...P(25.6, 1.5), 78], [...P(7.6, 5), 232]],
  // dal Corso le auto non entrano: ci sono i gradini. A piedi si', e chi passeggia li usa
  strade: { nodi: { 296: [-187, -171.3] }, archi: { 258: { p: [[-149.51, -173.2], [-153, -173.4]], c: 5.5 } },
    piedi: { nodi: { 933: [-193.6, -168.8], 934: [-147.7, -174.5], 935: [-193.4, -172.4] }, archi: { 466: [[-149.4, -172], [-156.5, -171.4], P(34, 3.4), P(14, 3.4), P(12, 6.9)], 467: [[-152, -174.3], [-170, -174], [-180, -173.4]] }, nuovi: [[128, 935, [[-200.6, -170.2]]], [125, 128, [[-199.5, -160.6], [-200.9, -166]]], [933, 935, []]] } },
  via: { posti: [[[-199.5, -175], [-199.5, -160.5], [-146, -167], [-146, -175]]], oggetti: [[[-203.4, -175.6], [-200.2, -160.5], [-198, -160.6], [-155, -169.2], [-146.5, -168.6], [-141.5, -170], [-141.5, -176.9], [-188, -180.4], [-188, -176.6], [-203.4, -176.6]]], muri: [[[-203.5, -176.75], [-188.6, -176.4], [-188.6, -179.5], [-141, -179.5], [-133, -179.5], [-133, -177.6], [-146.8, -170], [-155.5, -169.6], [-197.5, -161.2], [-201.5, -161.2]]], alberi: [[[-201, -176.6], [-188, -176.5], [-150, -177], [-141, -177], [-141, -169], [-155, -163], [-198, -160]]] },
};
