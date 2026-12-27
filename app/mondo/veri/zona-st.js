// Via dello Sport dal civico 69 in giu' e la strada della stazione, col piazzale (dalle foto dell'utente): vedi indice.js e PROGETTO.md
// Mezzeria della strada della stazione, da nord a sud: ringhiere, righe, lampioni e alberi si mettono a tanti metri da qui.
const M = [[711.68, 31.82], [714.15, 52.97], [721.62, 113.18], [725.13, 142.91], [725.57, 160.87], [723.67, 169.64], [721.11, 178.25]], T = p => [+p[0].toFixed(2), +p[1].toFixed(2)];
const S = M.reduce((s, p, i) => (s.push(i ? s[i - 1] + Math.hypot(p[0] - M[i - 1][0], p[1] - M[i - 1][1]) : 0), s), []);
/** punto a d metri dall'incrocio e w metri di lato (piu' = est, meno = ovest) */
const P = (d, w) => { let i = 1; while (i < S.length - 1 && S[i] < d) i++; const L = S[i] - S[i - 1], t = (d - S[i - 1]) / L, [a, b] = M[i - 1], [c, e] = M[i], x = (c - a) / L, z = (e - b) / L; return T([a + (c - a) * t + z * w, b + (e - b) * t - x * w]); };
const lungo = (d0, d1, w, passo = 8) => { const n = Math.max(1, Math.ceil((d1 - d0) / passo)); return Array.from({ length: n + 1 }, (_, i) => P(d0 + (d1 - d0) * i / n, w)); };
const ROSA = '#dba3a6', ROSAC = '#e8c9c8', PREF = '#c3aa8c', PREFS = '#a58a6c', BUIO = '#4a4f54', BI = '#f4f3ef', CEM = '#b9b6ae';
const capannone = tinta => ({ stile: 'capannone', tetto: 'piano', muro: 'intonaco', tinta, sporco: .2, cornicione: 0, zoccolo: 0, marca: 0, cornici: 0, serranda: '#8d9296', infissi: '#e8e8e6', tettoCose: 0 });
// villette a schiera del civico 69: tre piani bianchi con i telai grigi alti fino al tetto e i balconi pieni
// lato di un capannone: portoni grigi in fila e finestre a nastro in alto (L = metri del muro)
const lato = (L, fascia = '#a8957a') => { const n = Math.max(1, Math.floor(L / 8)), p = L / n, X = Array.from({ length: n }, (_, i) => +((i + .5) * p).toFixed(2)); return { tratti: [{ y0: 4.6, tinta: fascia }], fori: L < 4.6 ? [] : [['garage', L < 7 ? [L / 2] : X.map(x => x - 1.5), 0, { l: 3.2, h: 3.3 }], ...(L < 7 ? [] : [['fin_nastro', X.map(x => +(x + 1.9).toFixed(2)), 0, { l: 1.8, h: 1, dy: 2.4 }]])] }; };
const lati = (...L) => Object.fromEntries(L.map((l, j) => [j, lato(l)]));
const telaio = x => [[x - 1.75, x - 1.4, 'terra', 9.9, { tinta: BUIO, sp: 1.35 }], [x + 1.4, x + 1.75, 'terra', 9.9, { tinta: BUIO, sp: 1.35 }], [x - 1.75, x + 1.75, 9.55, 9.9, { tinta: BUIO, sp: 1.35 }]];
const TEL = [3.4, 10.6, 17.8, 25];
export default {
  via_case: [2975, 2977, 2978, 2979, 2980], // un capannone solo: la palestra Enjoy Fitness (foto dell'utente)
  nuove: {
    9900: { p: [[422.6, -42.4], [451.6, -34.1], [448.6, -44.4], [419.6, -52.7]].reverse(), k: [3, 3, 3, 3], pt: 3.2 },
    9901: { p: [[508.6, 11.9], [530.8, 7.7], [535, 30.2], [512.8, 34.4]].reverse(), k: [3, 3, 3, 3], pt: 6.6 },
    9903: { p: [[694.3, 29.5], [698.6, 31.9], [698.7, 31.7], [694.4, 29.3]].reverse(), k: [3, 3, 3, 3], pt: 1.7 }, // striscione sul muretto del cortile
    9902: { p: [[446.6, -23.9], [450.1, -22.9], [450.5, -21.9 - 2.4], [447, -22.9 - 2.4]].reverse(), k: [3, 3, 3, 3] }, // ingresso grigio coi due cancelletti bianchi
  },
  case: {
    9900: { piani: 3, pt: 3.2, pi: 3.05, par: .55, stile: 'moderno', tetto: 'piano', muro: 'intonaco', tinta: BI, sporco: .04, cornici: 0, zoccolo: 0, marca: 0, cornicione: 0, infissi: '#f2f2f0', ringhiera: '#e8e8e6', tettoCose: 0, muri: {
      2: { fori: [['pf_vetro', TEL, [0, 1, 2], { l: 1.8 }], ['fin_vetro', TEL.map(x => x + 3.6).slice(0, 3), [1, 2], { l: 1.1, h: 1.2 }]], fasce: TEL.flatMap(telaio), balconi: TEL.flatMap(x => [[[x - 1.4, x + 1.4], [1, 2], { d: 1.25, ring: 'dritta', tinta: '#f0f0ee', soletta: BI }]]).concat([[[5.2, 8.8], [1, 2], { d: .9, pieno: BI }], [[12.4, 16], [1, 2], { d: .9, pieno: BI }], [[19.6, 23.2], [1, 2], { d: .9, pieno: BI }]]), pezzi: [['condizionatore', TEL.map(x => x + 2.4), 3.6], ['condizionatore', TEL.slice(1).map(x => x + 2.4), 6.7]] },
      1: { fori: [['fin_vetro', [3, 7.4], [0, 1, 2], { l: 1.1 }]] }, 3: { fori: [['fin_vetro', [3, 7.4], [0, 1, 2], { l: 1.1 }]] } } },
    9903: { piani: 1, pt: 1.7, par: .02, tetto: 'piano', muro: 'intonaco', tinta: '#f4f4f2', sporco: 0, cornicione: 0, zoccolo: 0, marca: 0, cornici: 0, tettoCose: 0, auto: false, muri: { 0: { pezzi: [['insegna_piatta', 2.46, .75, { l: 4.4, h: .75, testo: 'GL EDILIZIA', f: '#f7f7f5', k: '#c4262e', c: 'dritto' }]] } } },
    9902: { piani: 1, pt: 2.4, par: .06, tetto: 'piano', muro: 'intonaco', tinta: BUIO, sporco: 0, cornicione: 0, zoccolo: 0, marca: 0, cornici: 0, tettoCose: 0, auto: false, muri: { 2: { fori: [['porta_pannelli', [.95, 2.65], 0, { l: 1.3, h: 2.05, tinta: '#f6f6f4' }]] } } },
    9901: { ...capannone(PREF), piani: 1, pt: 6.4, par: .5, muri: {
      2: { tratti: [{ y0: 0, y1: 4.3, tinta: '#cbbdaa' }, { y0: 4.3, tinta: PREFS }], fori: [['fin_vetro', 2.6, 0, { l: 1.5, h: 1.1, dy: 2.5 }], ['fin_nastro', [10.3, 12.5, 14.7, 16.9, 19.1], 0, { l: 2.15, h: 1.55, dy: 2.35 }]], pezzi: [['tenda', 2.6, 3.75, { l: 2, tinta: '#c9c4b8' }], ['condizionatore', [.7, 1.3], 2.3], ['insegna_piatta', 18.4, 4.62, { l: 5.6, h: 1.35, testo: 'Enjoy Fitness', f: PREFS, k: '#ffffff', c: 'corsivo' }]], pluviali: [[21.6, '#e9e6de']] },
      1: { tratti: [{ y0: 4.7, tinta: PREFS }], fori: [['fin_nastro', [3, 6.2], 0, { l: 2, h: 1.1, dy: 2.6 }], ['garage', [10.8, 17.5], 0, { l: 3.6, h: 3.6 }]], pezzi: [['condizionatore', [13.6, 14.8], 4.1]] },
      3: { tratti: [{ y0: 0, y1: 4.3, tinta: '#cbbdaa' }, { y0: 4.3, tinta: PREFS }, { da: 2.4, a: 5.8, y0: 2.55, y1: 3.9, tinta: '#5f6f6a' }], fori: [['fin_nastro', [9, 11.6], 0, { l: 2, h: 1.1, dy: 2.8 }], ['garage', [15, 19.5], 0, { l: 3.2, h: 3.4 }]] },
      0: { tratti: [{ y0: 4.7, tinta: PREFS }], fori: [['garage', [5, 11.5, 18], 0, { l: 3.4, h: 3.6 }]] } } },
    2988: { ...capannone('#cbb79c'), muri: lati(9.5, 4.3, 5.2, 16.3, 19.9, 16.3, 5.1, 4.4) },
    2993: { ...capannone('#c9bca6'), muri: lati(20, 13.6, 59.8, 17.3, 5.2, 3, 9.4, 3, 10.5, 3.1, 9.7, 4.3, 5.1, 2.3) },
    3001: { ...capannone('#cfc4b2'), muri: lati(3.1, 11.9, 3, 4, 17.1, 20, 17.2, 4.1) },
    // palazzo rosa dell'officina, con la torretta tonda all'angolo
    2987: { piani: 2, pt: 3.6, pi: 3.1, par: .7, stile: 'moderno', tetto: 'piano', muro: 'intonaco', tinta: ROSA, sporco: .12, cornici: 0, zoccolo: 0, cornicione: 0, infissi: '#3a3f42', serranda: '#d8d6d2', tettoCose: 0, muri: {
      9: { tinta: ROSA, fori: [['garage', [2.6, 9], 0, { l: 3.2, h: 3 }], ['vano', 5.8, 0, { l: 2.4, h: 2.9, prof: 1.5, tinta: '#5c5a58' }], ['fin_nastro', [3, 5.7, 8.4], 1, { l: 2.7, h: 1.3 }]], fasce: [[1.4, 10, 3.55, 4.05, { tinta: ROSAC, sp: .5 }]] } } },
    2984: { piani: 2, pt: 3.6, pi: 3.1, par: .7, stile: 'moderno', tetto: 'piano', muro: 'intonaco', tinta: ROSA, sporco: .12, cornici: 0, tettoCose: 0 },
    2983: { piani: 2, pt: 4.2, pi: 3, par: .5, stile: 'moderno', tetto: 'piano', muro: 'intonaco', tinta: ROSA, sporco: .12, cornici: 0, tettoCose: 0 },
    2981: { muro: 'intonaco', tinta: ROSAC }, 2986: { muro: 'intonaco', tinta: '#d9a9a4' }, 2982: { muro: 'intonaco', tinta: '#e2d2b8' }, 2985: { muro: 'intonaco', tinta: '#ddc6a2' },
    2976: { muro: 'intonaco', tinta: '#d9c3a6', persiana: '#5a3a2a' }, 3101: { tetto: 'coppi', muro: 'intonaco', tinta: '#cdb490', persiana: '#5b3b28' }, 3098: { tetto: 'coppi', muro: 'intonaco', tinta: '#cdb490', sporco: .15, persiana: '#5b3b28' },
  },
  suoli: [
    { tipo: 'masselli', tinta: '#dcdad4', su: ['marciapiede'], p: [[640, 26], [700, 26], [735, 60], [745, 130], [735, 200], [712, 232], [640, 240], [630, 190], [690, 178], [700, 120]] }, // marciapiedi a blocchetti grigi
    { base: 'asfalto', p: [[694.6, 225.5], [703, 220.8], [710, 215], [716.4, 202.8], [727, 219], [701.4, 230.4], [699, 226.6]] },                                  // il piazzale arriva fino alla stazione e alla pensilina
    { base: 'asfalto', p: [[546.5, 4.2], [583, 3.4], [584, 14], [569.2, 21.2], [556.6, 23.4], [554.4, 20.6], [550, 20.2], [546.8, 14]] }, // davanti all'officina
    { base: 'cemento', p: [[682.6, 26], [690.6, 29.6], [702.6, 36.6], [705.6, 57], [684, 58], [676, 40]] },                            // cortile dei materiali edili
    { base: 'cemento', p: [[474, -13.4], [488, -9.6], [490.6, -13], [489.4, -27], [477, -27]] },                                       // spiazzo recintato all'angolo
  ],
  recinti: [
    { tipo: 'intonaco', h: .9, p: [[530.7, 6.2], [521, 8], [512.6, 9.55], [510.4, 10.15]], tinta: '#dcc089', sporco: .3 }, { tipo: 'griglia', sopra: .88, p: [[530.7, 6.2], [521, 8], [512.6, 9.55], [510.4, 10.15]] }, { tipo: 'griglia', p: [[510.4, 10.15], [510.15, 11.4]] }, // muretto e rete davanti a Enjoy Fitness
    { tipo: 'tubi', p: lungo(7, 74, 4.75) }, { tipo: 'tubi', p: lungo(92, 146, 4.75) }, { tipo: 'tubi', p: lungo(30, 142, -4.75) },   // ringhiere grigie a tre tubi
    { tipo: 'intonaco', h: .95, p: lungo(9, 29.5, -4.9), tinta: CEM, sporco: .4 }, { tipo: 'griglia', sopra: .93, p: lungo(9, 29.5, -4.9) },
    ...[[[668.6, 17.3], [682.2, 24.2]], [[691.4, 28.6], [701.6, 34.2], P(9, -4.9)]].flatMap(p => [{ tipo: 'intonaco', h: .95, p, tinta: CEM, sporco: .4 }, { tipo: 'griglia', sopra: .93, p }]),
    { tipo: 'intonaco', h: 1.1, p: [[418, -31], [446.4, -23.2]], tinta: BI, cappello: 'pietra' }, { tipo: 'siepe', h: 1.7, p: [[418, -32], [445.6, -24.4]] },  // civico 69
    { tipo: 'intonaco', h: 1.7, p: [[450.3, -22.2], [461.4, -17.2]], tinta: BI }, { tipo: 'intonaco', h: 1.5, p: [[461.4, -17.2], [470, -14.6]], tinta: BI, cappello: 'pietra' },
    { tipo: 'intonaco', h: .5, p: [[473.6, -13.2], [487.6, -9.4], [490.8, -13], [489.6, -27]], tinta: '#cdbd9e', sporco: .5 }, { tipo: 'verde', h: 1.5, p: [[473.6, -13.2], [487.6, -9.4], [490.8, -13], [489.6, -27]] },
    { tipo: 'secco', h: 1, p: [[663.6, 6.4], [680, 14.6], [696.4, 22.6]] },
    { tipo: 'intonaco', h: .7, p: [[621, 2.2], [632, 2.4], [634.6, 3.2], [650, 9.3]], tinta: CEM, sporco: .4 }, { tipo: 'verde', h: 1.7, p: [[621, 2.2], [632, 2.4], [634.6, 3.2], [650, 9.3]] },  // villa col telo verde
  ],
  oggetti: [
    ...[14, 40, 66, 96, 122].map(d => ['lampione_alto', ...P(d, 4.35), 270]),
    ['segnale_curva', 546.4, 3.4, 335], ['segnale_parcheggio', 705.4, 202.6, 60], /* il cartello verde all'angolo sta in zona-artigianale.js */ ['segnale_stop', 507.2, 7.2, 0], ['cassonetti', 706.4, 223.6, 330],
    ['segnale_divieto_accesso', 491.8, -9, 200],
    ...[[687, 46], [689.4, 46.4], [691.8, 46.8], [688, 50.4], [690.4, 50.8], [697, 44], [699.2, 44.4]].map(([x, z]) => ['bancale', x, z, 10]),
  ],
  alberi: [
    ...[668, 674, 680, 686, 692].flatMap((x, i) => [['ulivo', x, x * .49 - 326.6, .8 + (i % 2) * .15], ['ulivo', x + 5, x * .49 - 332.4, .85]]),   // uliveto dietro il muro a secco
    ['pino_aleppo', ...P(17, 9), 1.5], ['pino_aleppo', ...P(11, 12), 1.1], ['palma_bassa', ...P(8.5, 7.4), 1.1], ['yucca', ...P(24, 6.6), 1.2], ['yucca', ...P(27, 7.2), 1], ['conifera', ...P(36, 9), 1], ['oleandro_alto', ...P(5, 9.5), 1],
    ...[32, 44, 52, 58, 70, 96, 104, 112].map((d, i) => [i % 3 ? 'cespuglio' : 'oleandro_alto', ...P(d, 6.4 + (i % 2) * 1.1), 1.1 + (i % 3) * .2]),
    ...[36, 47, 60, 69, 80].map((d, i) => [i % 2 ? 'oleandro_alto' : 'cespuglio', ...P(d, -6.6 - (i % 2)), 1.2]),
    ...[90, 97, 104, 112, 119, 126, 133, 139].map((d, i) => ['leccio', ...P(d, -7.4 - (i % 3)), 1 + (i % 3) * .14]), ...[121, 129, 137, 143].map((d, i) => ['leccio', ...P(d, 8.2 + (i % 2)), .95 + (i % 2) * .15]),
    ['leccio', 697.5, 184, 1.05], ['pino_aleppo', 686, 188.4, 1.05], ['cespuglio', 690.5, 189.6, 1.1], ['cespuglio', 694, 188, 1.1],
    ['palma', 695.6, 34.6, .8], ['ulivo', 694.6, 39.4, .7], ['ulivo', 699.4, 40.6, .7], ['palma', 634.8, 1.9 + 4, .7], ['bouganvillea', 633.4, 4.4, 1],
    ...[[536, -7], [539, -7.6], [542.4, -7], [546, -7.8]].map(p => ['fico_dindia', ...p, 1.3]), ['fico_dindia', 453, -23, 1.4], ['fico_dindia', 456, -22.6, 1.2],
    ...[[452, -8.4], [456.6, -6.8], [461, -6.2], [466, -3.4]].map(p => ['cespuglio', ...p, 1.3]),
  ],
  // posti auto del parcheggio della stazione, muso verso l'aiuola
  posti: [
    ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 13, 14, 15, 16].map(i => T([640.4 + i * 2.75 * .985 + .47, 200.9 - i * 2.75 * .174 + 2.75])).map(p => [...p, 350]),
    ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => T([665 + i * 2.75 * .985 - .64, 215.8 - i * 2.75 * .174 - 2.75])).map(p => [...p, 170]),
    [557, 9.5, 180], [560.4, 9.2, 0], [574, 8.4, 180], [577.2, 8.2, 180],
  ],
  righe: [lungo(5, 70, 2.85), lungo(94, 146, 2.85), lungo(5, 146, -2.85)],
  via: {
    oggetti: [[...lungo(0, 150, -13, 25), ...lungo(0, 150, 13, 25).reverse()], [[545, 2], [584, 2], [584, 16], [545, 24]]],
    alberi: [[...lungo(0, 150, -11, 25), ...lungo(0, 150, 12, 25).reverse()], [[414, -56], [456, -56], [474, -14], [410, -30]], [[692, 227], [716, 200], [730, 219], [702, 232]], [[471, -30], [493, -30], [493, -5], [471, -13]], [[676, 24], [690, 28], [708, 34], [708, 60], [676, 60]]],
    muri: [[...lungo(0, 150, -13, 25), ...lungo(0, 150, 13, 25).reverse()], [[414, -56], [455, -56], [474, -13], [410, -27]], [[471, -29], [494, -29], [494, -5], [471, -12]], [[666, 13], [690, 25], [712, 33], [712, 62], [666, 62]], [[618, -1], [638, -1], [653, 5], [653, 13], [636, 7], [618, 6]], [[660, 0], [700, 20], [700, 26], [660, 6]], [[546, 2], [584, 2], [584, 21], [546, 21]]],
  },
};
