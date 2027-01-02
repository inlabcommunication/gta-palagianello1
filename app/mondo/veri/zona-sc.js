// Zona SC, le scuole che la carta divide in tante case: Settembrini in Via Mottola e D'Annunzio in Via Matteotti. Le sagome sono vere; la Settembrini e' come nelle foto 6666 e 6695 (conci grigi e beige, cornice, finestre alte celesti), la D'Annunzio ha colori nostri. La Marconi sta in zona-n.
const T = (h, tinta) => ({ h, tinta, sp: .03 }), base = { par: .5, muro: 'intonaco', sporco: .2, cornici: 0, marca: 0, cornicione: .35, torrino: false, tetto: 'piano', infissi: '#8a8f92', soletta: '#d9d3c6' };
const set = muri => ({ ...base, piani: 2, pt: 4.4, pi: 4.1, muro: 'conci', tinta: '#cdd0d6', cornicione: [2, '#e9dfca'], marca: '#e4d9c2', zoccolo: T(1, '#cfc4ae'), infissi: '#9fb6c6', cornici: '#efe6d4', muri }), dan = muri => ({ ...base, piani: 2, pt: 3.7, pi: 3.5, tinta: '#efe7d8', marca: '#b86f4c', zoccolo: T(.8, '#b9b2a4'), muri });
const aule = X => ({ fori: [['fin_vetro', X, [0, 1], { l: 1.6, h: 1.5 }]] }), alte = X => ({ fori: [['fin_vetro', X, [0, 1], { l: 1.15, h: 2.2, dy: 1, tinta: '#9fb6c6', cornice: '#efe6d4' }]] });
/** il portone al centro, le finestre ai lati e sopra, il nome della scuola sull'entrata */
const ingresso = (L, testo) => ({ fori: [['porta_vetri', L / 2, 0, { l: 1.8, h: 2.5 }], ['fin_vetro', [L * .2, L * .8], [0, 1], { l: 1.3, h: 1.5 }]], pezzi: [['insegna_piatta', L / 2, 2.85, { l: Math.min(4.4, L * .72), h: .5, testo, f: '#f3efe2', k: '#23395b' }]] });
export default {
  case: {
    1248: set({ 2: alte([3.09]), 3: alte([1.93, 5.78]) }),
    1249: set({ 1: alte([2.16, 6.49]), 2: alte([3.02]) }),
    1250: set({ 2: alte([3.16]) }),
    1251: set({ 2: alte([1.67, 5.0]), 3: alte([2.19, 6.56]) }),
    1252: set({ 1: alte([2.3, 6.89]), 2: alte([3.1]) }),
    1253: set({ 1: {}, 3: alte([1.75, 5.26]) }),
    1254: set({ 3: alte([1.75, 5.24]) }),
    1255: set({ 1: alte([2.1, 6.29]), 3: alte([1.86]), 4: {} }),
    1256: set({ 0: ingresso(8.41, "SCUOLA SETTEMBRINI"), 3: alte([3.07]) }),
    1257: set({ 0: alte([1.93, 5.78]), 2: alte([1.93, 5.78]) }),
    1258: set({ 2: alte([2.27, 6.82]) }),
    1259: set({ 4: alte([2.28, 6.83]) }),
    1260: set({ 2: alte([2.1, 6.29]), 4: {}, 5: alte([2.19]) }),
    1841: dan({ 0: aule([2.96]), 1: aule([1.9]), 2: aule([3.17]), 3: aule([2.89]) }),
    1842: dan({ 4: aule([1.67, 5.0]), 5: {}, 6: aule([3.15]) }),
    1843: dan({ 0: aule([1.88, 5.65]), 1: aule([2.14, 6.43]) }),
    1844: dan({ 2: aule([2.08, 6.23]), 3: aule([2.3, 6.91]) }),
    1845: dan({ 2: aule([1.97, 5.9]), 3: aule([1.61, 4.82, 8.03]) }),
    1846: dan({ 5: aule([1.92, 5.77]) }),
    1847: dan({ 1: aule([1.73, 5.18]), 2: {}, 3: aule([1.67, 5.02]), 4: ingresso(7.83, "SCUOLA D'ANNUNZIO"), 5: aule([1.71, 5.12]) }),
    1848: dan({ 1: aule([1.63, 4.9, 8.16]) }),
    1849: dan({ 2: aule([1.79, 5.37]), 3: aule([2.09, 6.26]), 4: aule([1.6, 4.8]), 5: {}, 6: aule([1.79, 5.36]) }),
    1850: dan({ 2: aule([1.92, 5.75, 9.58]), 3: aule([2.16, 6.49]), 4: aule([1.73, 5.18]), 5: {}, 6: aule([2.13, 6.38]) }),
    1851: dan({ 3: aule([2.17, 6.52]), 4: {}, 5: aule([1.72, 5.17]), 6: aule([3.04]) }),
    1852: dan({ 4: aule([1.71, 5.14]), 5: aule([1.79, 5.36]) }),
    1853: dan({ 1: aule([3.04]), 2: {}, 3: aule([1.75, 5.26]), 4: {}, 5: aule([1.89, 5.68, 9.46]), 6: aule([3.09]) }),
    1854: dan({ 8: aule([1.8, 5.41]), 9: {}, 10: aule([1.59, 4.78, 7.97]), 11: aule([1.85, 5.55, 9.25]) }),
    1855: dan({ 3: aule([1.73, 5.18]), 4: aule([1.72, 5.17]), 5: {}, 6: aule([1.58, 4.75, 7.91]) }),
    1856: dan({ 11: aule([1.68, 5.03, 8.38]), 12: aule([2.06, 6.17]), 13: aule([1.49]), 14: aule([1.39]), 15: aule([2.31, 6.93]), 16: aule([2.06]), 17: {}, 18: aule([1.67, 5.02]), 19: {}, 20: aule([1.68, 5.03]) }),
    1857: dan({ 1: aule([1.73, 5.18, 8.64]), 2: aule([1.29]), 3: {}, 4: aule([1.75]), 5: aule([2.05]), 6: aule([2.73]), 7: aule([1.35]), 8: aule([1.29]), 9: {}, 10: aule([1.33]), 11: {}, 12: aule([1.95, 5.86]), 13: aule([1.7, 5.09]), 14: aule([2.26, 6.79]), 15: {}, 16: aule([1.62, 4.87]), 17: {}, 18: aule([1.62, 4.86]), 19: {}, 20: aule([1.63, 4.88]) }),
  },
  recinti: [
    // l'ingresso della scuola (foto 100): muretto basso di cemento, ringhiera grigia alta, cancello chiaro aperto con la rampa in mezzo
    ...[[[34, -164.2], [17.4, -163.2]], [[17.4, -163.2], [8.3, -162.1]], [[4.4, -161.6], [-9.5, -159.9]]].flatMap(p => [{ tipo: 'intonaco', h: .7, p, tinta: '#cfc8b8', sporco: .6 }, ...[.66, 1.5].map(sopra => ({ tipo: 'griglia', p, sopra }))]),
    ...[[[4.5, -161.5], [5.2, -158.4]], [[8.2, -162], [8.7, -160.4]]].flatMap(p => [0, .9].map(sopra => ({ tipo: 'grigia', p, sopra }))),
  ],
  alberi: [['pino_domestico', 40, -146, .48], ['conifera', 36.4, -146, 1.25], ['conifera', 38.2, -148, 1.1], ['leccio', 16.6, -150.6, .85], ['conifera', 12.4, -146, .7], ['cespuglio', 20, -152, .8], ['cespuglio', -3, -159, 1.1]],
  oggetti: [['lampione_alto', 9.6, -162.9, 345], ['segnale_divieto_sosta', 9.9, -162.9, 350], ['palo_luce_legno', 2.2, -160.6, 0]],
  suoli: [{ tipo: 'terra', p: [[8.4, -161.9], [17.4, -163], [34, -164], [40, -152], [12, -144.6]] }, { tipo: 'cemento', p: [[4.5, -161.4], [8.3, -161.9], [11.8, -144], [8, -142], [5, -152]] }],
  via_case: [1840],
  via: { alberi: [[[-20, -164], [45, -166], [45, -147], [12, -141], [3, -141], [-9, -158]]], oggetti: [[[-2, -164.6], [16, -165], [16, -157], [-2, -157]]], muri: [[[4, -160], [14, -160], [14, -134], [4, -134]], [[-33, -168], [36, -174], [36, -158], [-33, -151]], [[101, -171], [116, -171], [116, -160.5], [101, -160.5]]] }, // via i muretti messi a caso davanti alla D'Annunzio e alla focacceria
};
