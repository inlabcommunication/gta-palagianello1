// Zona SV, Via Gaetano Salvemini dalle sei foto a piedi (dicembre), da ponente a levante: il palazzo coi colonnoni arancio dopo Via Masella, il tratto stretto fino al Corso, poi lo spartitraffico con gli alberi fino a Via Scotellaro e i palazzi in fondo. Vedi indice.js e PROGETTO.md
// x si legge da sinistra guardando la casa dalla strada: a nord da ovest, a sud da est, a levante da nord, a ponente da sud.
import { muro, porta, vetri, box, saraci, ferro, fin, vetro, buco, nastro, grata, tapp, balcone, clima, pluv, conta, panni, coppo, riga, pezzo, quadro, nuova, T, BR, NE, GRI } from './frasi.js';
const passo = (L, n) => Array.from({ length: n }, (_, i) => +(L * (i + .5) / n).toFixed(2)), su = n => Array.from({ length: n - 1 }, (_, i) => i + 1), v = q => +q.toFixed(2);
/** l'asse della via fra il Corso e Via Scotellaro; P(x, d) = il punto a quell'x, d metri a destra (sud) dell'asse */
const ASSE = [[-126, 187], [-122.5, 186.1], [-67.5, 173.6], [-43.7, 168.4], [-13.3, 162], [0, 159.6], [14, 157], [22, 152.5]];
const P = (x, d) => { let i = 1; while (i < ASSE.length - 1 && ASSE[i][0] < x) i++; const [a, b] = [ASSE[i - 1], ASSE[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, t = (x - a[0]) / dx; return [v(x - dz * d), v(a[1] + dz * t + dx * d)]; };
const lungo = (a, b, d) => { const X = [a, ...ASSE.map(q => q[0]).filter(q => q > a + .5 && q < b - .5), b]; return X.map(x => P(x, d)); };
/** un'isola coi nasi tondi: da x0 a x1, larga da dn a ds */
const isola = (x0, x1, dn, ds) => { const r = (ds - dn) / 2, m = (ds + dn) / 2, naso = (x, s) => Array.from({ length: 5 }, (_, i) => { const a = (i + 1) / 6 * Math.PI; return P(x + s * r * Math.sin(a), m - s * r * Math.cos(a)); }); return [...lungo(x0 + r, x1 - r, dn), ...naso(x1 - r, 1), ...lungo(x0 + r, x1 - r, ds).reverse(), ...naso(x0 + r, -1)]; };
const ISOLE = [[-118, -75.6, -.9, .9], [-59, -19.4, -.9, .9], [-7, 16.6, -.95, .6]];
const ROSSO = '#a5403a', MATTONE = '#a85a4a', PORTICO = '#e6bb80', PARAP = '#dcd2c2', BEIGE = '#cda674', ROSA = '#f1ddd2', GIALLO = '#e8cd84', CREMA = '#f0e0b4', ARA = '#dba05c', FERRO = '#7d3b30', ROSATO = '#cf9488', CEM = '#d9d5cb';
const pal = (L, piani, n, giu, o = {}) => muro(giu, balcone(passo(L, n), su(piani), { da: .2, a: L - .2, d: 1.15, ...o })), palP = (L, piani, n, giu, t, o = {}) => pal(L, piani, n, giu, { ring: 0, soletta: t, pieno: { h: .95, tinta: t }, ...o });
/** portico: tutto il piano terra aperto sotto il palazzo, fondo a prof metri */
const portico = (L, h, prof, tinta, x = L / 2, l = L - .1) => ({ fori: [['vano', v(x), 0, { l: v(l), h, prof, tinta }]] });
// --- il palazzo coi colonnoni (foto 1): tre pezzi in fila, piano terra rientrato, balconi chiari e tondi
const COL = { pt: 3.6, pi: 3.1, par: .7, sporco: .14, soletta: PARAP, zoccolo: 0, cornicione: [1, PARAP] }, colonnato = (L, n, giu, o = {}) => muro(portico(L, 3.05, 1.5, PORTICO), giu, balcone(passo(L, n), [1, 2], { da: 0, a: L, d: 1.05, ring: 0, soletta: PARAP, mod: 'pf_avvolgibile', t: '#d9d0c0', pieno: { h: .95, tinta: PARAP }, tondo: .5, ...o }));
// --- i palazzi in fondo (foto 6): piano terra rialzato sulla pietra, balconi pieni arancio col ferro bruno, verande e tende a righe
export const FONDO = { piani: 3, pt: 5.1, pi: 3.1, par: .35, sporco: .16, soletta: ARA, zoccolo: T(2.05, '#f4ead4', { mat: 'piastre' }), cornicione: [1, ARA], ringhiera: FERRO };
export const fondo = (L, giu, o = {}) => { const b = (X, p, da, a, e) => balcone(X, p, { da, a, d: 1.25, ring: 'dritta', ferro: FERRO, soletta: ARA, t: '#7a4a38', pieno: { h: .55, tinta: ARA }, ...o, ...e }), m = v(L * .52); return muro(giu, b([m * .3, m * .75], 1, .15, m, { aperto: 'dx' }), b([m + (L - m) * .5], 1, m, L - .15, { aperto: 'sx', tenda: '#ece4d2' }), b([m * .3, m * .75], 2, .15, m, { aperto: 'dx', veranda: '#8a6a4c' }), b([m + (L - m) * .5], 2, m, L - .15, { aperto: 'sx' }), panni(v(m + (L - m) * .3), 5.9)); };
export default {
  case: {
    // --- foto 1, a nord: i colonnoni. A sud, dietro la casa beige, la casetta verdina e il palazzo bianco (1114 e 1123 stanno in zona-xs)
    1074: nuova(3, PORTICO, { 0: colonnato(5.74, 2, { pezzi: [['vetrina_porta', 1.3, 0, { l: 2, h: 2.6, z: -1.46, tinta: '#4a423c' }]] }, { aperto: 'dx' }), 1: fin([2, 5], [1, 2], '#d9d0c0') }, COL),
    1092: nuova(3, PORTICO, { 9: muro(colonnato(2.4, 1, {}, { da: 0, a: 2.4, aperto: 'sx' }), pezzo(3.4, 6.1, -2, 3, '#f0ebe0'), box(4.7, '#e9e6df', 2.4, 2.3), coppo(4.75, 2.75, 2.7), riga(2.4, 3.4, -1, 10.2, PORTICO, 1.05), balcone(4.8, [1, 2], { da: 3.5, a: 6, d: 1, ring: 0, soletta: PARAP, t: '#8a5a44', pieno: { h: .95, tinta: PARAP } })), 8: { tinta: '#b39272', fori: [] }, 10: { tinta: '#b39272', fori: [] } }, COL),
    9986: nuova(3, PORTICO, { 0: colonnato(8.8, 3, { pezzi: [['porta_pannelli', .9, 0, { l: 1.1, h: 2.3, z: -1.46, tinta: '#6b4a30' }], ['fin_vetro', 6, .95, { l: 2.4, h: 1.7, z: -1.46, tinta: '#f1ede4' }]] }, { aperto: 'tutto' }) }, COL),
    1113: nuova(1, '#c3c79c', { 3: muro(nastro(6.4, 0, 1.4, { dy: 1.1 }), porta(2, '#8d3f38')), 2: muro(porta(5.6, '#7d7a68'), vetro(2.4, 0, '#e4e0d4', { dy: 1 })) }, { pt: 3.2, par: .25, zoccolo: T(.5, '#a9ab88'), cornicione: 0 }),
    1117: nuova(3, '#efece6', { 0: pal(8, 3, 2, [porta(2.4), tapp(5.6, 0)], { t: '#7a4a38', tenda: '#dfe6d8' }), 7: tapp([2, 6], [1, 2], '#d9d3cc'), 2: tapp([2.4, 6], [0, 1, 2], '#d9d3cc') }),
    // --- foto 2, a nord: fra il palazzo coi balconi arricciati e quello di cemento all'angolo del Corso (1069, in zona-e2) c'e' questo bianco, stretto e liscio
    1062: nuova(4, '#f0ece4', { 1: muro(porta(3.4, '#8a5f3f', { h: 2.4 }), riga(2.5, 4.4, 2.65, 2.85, CEM, .6), buco(4.7, [1, 2, 3], { l: .7, h: 1, dy: .9 }), fin(1.5, [1, 2, 3], '#c9cdd0', { l: .8 }), saraci(6.9, '#a9adad', 2.8), riga(5.4, 8.5, 2.6, 2.95, '#efece4', .12), tapp(6.9, [1, 2, 3], '#cfcac0'), pluv([5.1, '#d9d5cb'], [2.4, '#d9d5cb'])) }, { sporco: .2, zoccolo: T(.9, '#ddd6c8') }),
    // a sud: rivestimento di pietra chiara a spacco e porta verde col tettuccio di tegole, poi la casa bassa col terrazzo e le persiane rosse
    1101: nuova(4, '#c9c4ba', { 5: muro({ tratti: [{ da: 0, a: 8.4, y0: -2, y1: 3.4, muro: 'piastre', tinta: '#f0e4cb', zoccolo: 0 }] }, porta(3, '#2f4a3a', { l: 1.15 }), riga(1, 4.6, 2.75, 2.9, '#d9cfbb', .75), riga(1, 4.6, 2.9, 3.14, '#a83e34', .72), nastro(2.8, 1, 1.4, { h: .6, dy: .35, tinta: '#2f5a4a' }), nastro(2.8, [2, 3], 1.4, { tinta: '#2f5a4a' }), conta(6.3, 1), pluv([5, '#cfc3a9'], [7.4, '#cfc3a9']), balcone(6.6, [1, 2, 3], { da: 4.7, a: 8.35, d: 1.1, t: '#2f5a4a', ferro: '#35523f', soletta: '#e0d6c4', aperto: 'dx', tenda: '#dfe9e2' })), 4: { fori: [] } }, { sporco: .28 }),
    1100: nuova(1, '#efe9df', { 2: muro(porta(9.3, '#b03a35', { h: 2.35 }), coppo(9.3, 2.6, 1.7, '#b0554a'), fin([1.5, 4.9], 0, '#b03a35', { l: 1.1, h: 1.5, dy: .8 }), clima(3.2, 2.7), clima(7, 2.7)) }, { pt: 3.5, par: 1, sporco: .22, zoccolo: T(.7, '#d9d0c2'), cornicione: 0 }),
    9987: nuova(2, '#efe9df', { 0: muro(vetro(1.3, 1, '#8a5f3f', { l: .7, h: .9 })), 1: vetro(3, 1, '#e4e0d4') }, { sporco: .22, zoccolo: 0, cornicione: 0, tettoCose: 1 }),
    // --- foto 3, a nord: le case rosa chiaro in fila, basse, con le persiane bianche e i camini
    ...Object.fromEntries([
      [1578, { 5: muro(fin([2.4, 9.4], 0, '#eeece6', { dy: .9 }), porta(6, '#b9b3a8'), fin([2.4, 10], 1, '#eeece6'), balcone(6, 1, { l: 3.4, d: 1, ring: 'rombi', ferro: '#a8a49a', t: '#eeece6' }), pluv([12.3, '#dcbcae'])) }],
      [1576, { 3: muro(fin(2, 0, '#eeece6', { dy: .9 }), porta(4.8, '#a9897a'), box(7.4, '#d9d4ca', 2.3, 2.2), fin([2, 7.2], 1, '#eeece6'), clima(4.6, 4.6), pluv([8.8, '#dcbcae'])) }],
      [1573, { 2: muro(fin(6.6, 0, '#eeece6', { l: 2.2, h: 1.5, dy: 1 }), fin(2, 0, '#eeece6', { dy: 1 }), fin(3.6, 1, '#eeece6'), balcone(6.6, 1, { l: 1, da: .9, a: 9.1, d: 1.1, ring: 'rombi', ferro: '#a8a49a', t: '#cfc8bc', mod: 'pf_avvolgibile' }), pluv([9.6, '#dcbcae'])) }],
      [1571, { 3: muro(fin(2.8, 0, '#eeece6', { dy: 1 }), grata(8.4, 0, '#8d8a84', { l: 1, h: .5, dy: .1 }), fin(7, 0, '#eeece6', { dy: 1 }), fin(3.9, 1, '#eeece6'), balcone(9, 1, { l: 3.6, d: 1.1, ring: 'rombi', ferro: '#a8a49a', t: '#eeece6', tenda: '#c98a6a' }), clima(6.4, 5.4), pluv([11.3, '#dcbcae'])), 4: muro(fin([2, 6], 1, '#eeece6'), porta(2, '#a9897a'), box(5.4, '#d9d4ca')) }],
    ].map(([k, m]) => [k, nuova(2, ROSA, m, { pt: 3.6, pi: 3.2, par: .35, sporco: .12, soletta: '#ecd6cb', zoccolo: T(.55, '#dccabd'), cornicione: [1, '#f6eae2'], torrino: true, tettoCose: 3 })])),
    1567: nuova(3, '#eceae6', { 8: palP(10, 3, 3, [box([2, 5], GRI), porta(8.2)], '#dedbd4'), 7: palP(9.3, 3, 2, [porta(2.4), tapp(6, 0)], '#dedbd4') }),
    // a sud: palazzi grigio chiaro coi balconi di cemento e il corrimano rosso, dietro la siepe
    1592: nuova(3, '#dedad4', {
      10: muro(balcone([1.5, 3.5], [1, 2], { da: 0, a: 6.12, d: 1.35, ring: 0, soletta: '#b5b3b1', t: '#f1f0ec', mod: 'pf_avvolgibile', pieno: { h: 1, tinta: '#b5b3b1' }, mano: ROSSO, paletti: false, aperto: 'dx' }), vetro([1.4, 3.4], 0, '#f1f0ec', { l: 1.2, h: 1.5, dy: .7 }), riga(.3, 4.6, .45, .62, ROSSO, .3)),
      11: muro(balcone([2.4, 6.8], [1, 2], { da: -1.33, a: 9.3, d: 1.35, ring: 0, soletta: '#b5b3b1', t: '#f1f0ec', mod: 'pf_avvolgibile', pieno: { h: 1, tinta: '#b5b3b1' }, mano: ROSSO, paletti: false, aperto: 'sx' }), vetro([2.4, 6.8], 0, '#f1f0ec', { l: 1.2, h: 1.5, dy: .7 })),
      8: { fori: [] }, 7: muro(tapp(2.6, [0, 1, 2], '#e9e7e2')), 1: palP(6.7, 3, 2, [porta(2), tapp(5, 0)], '#b5b3b1', { mano: ROSSO, paletti: false, t: '#f1f0ec' }) }, { pt: 3.3, par: .6, sporco: .16, zoccolo: T(.6, '#c4c0ba') }),
    1583: nuova(3, '#e6e3de', { 3: palP(6.9, 3, 2, [tapp([1.8, 5], 0, '#e9e7e2')], '#b5b3b1', { mano: ROSSO, paletti: false, t: '#f1f0ec', aperto: 'dx' }), 4: palP(10.6, 3, 3, [porta(5.4), tapp([2, 8.6], 0, '#e9e7e2')], '#b5b3b1', { mano: ROSSO, paletti: false, t: '#f1f0ec', aperto: 'sx' }) }, { pt: 3.3, par: .6, sporco: .16, zoccolo: T(.6, '#c4c0ba') }),
    // --- foto 4, a nord: la casa lunga col porticato e il terrazzo dalla ringhiera a onde (l'altra meta' e' 1908, in zona-w)
    1905: nuova(1, '#f3efe6', Object.fromEntries([[0, 8.2], [1, 6.5]].map(([j, L]) => [j, muro(portico(L, 3, 2.1, '#ece6da'), { pezzi: [['fin_persiane', v(L * .3), 1.2, { l: 1, h: 1.5, z: -2.06, tinta: '#6d4a38' }]] }, riga(0, .42, 'terra', 3.3, '#e9cf9c', .16), riga(L * .5 - .2, L * .5 + .2, 'terra', 3.3, '#e9cf9c', .16), riga(0, L, 3, 3.75, '#efdcb4', .1), { balconi: [[[0, L], 1, { d: .3, ring: 'panciuta', tinta: '#efe6d0', soletta: '#efdcb4', aperto: j ? 'sx' : 'tutto' }]] })])), { pt: 3.75, par: .1, sporco: .14, zoccolo: 0, cornicione: 0, tettoCose: 0 }),
    // --- foto 5: all'angolo di Via Scotellaro, dietro il muro grezzo, non c'e' il garage della carta ma un cortile col cancello grigio
    2180: nuova(1, '#e4dac8', { 0: { fori: [] }, 1: { fori: [] }, 2: { fori: [] }, 3: { fori: [] } }, { pt: 2.3, par: .1, sporco: .6, zoccolo: 0, cornicione: 0, tettoCose: 0 }),
    // --- foto 6, a sud: beige col bordo rosa del tetto; a ponente i balconi rosa con le ringhiere oblique e le tende gialle
    2375: nuova(3, '#d9bf98', { 3: muro(grata([2.2, 5.8], 0, '#8d8678', { l: 1.2, h: .95, dy: 1.6 }), balcone([1.4, 3.1, 6], [1, 2], { da: .15, a: 7.55, d: 1.3, ring: 'raggi', ferro: '#8f8a84', soletta: ROSATO, t: '#f1ede4', mod: 'pf_vetro', pieno: { h: .5, tinta: ROSATO }, tenda: '#e2c98a' }), clima([.7], 5.6), clima(7.1, 5.6), clima(7.2, 2.6)), 2: muro(box(1.6, '#6b5648', 2.4, 3), porta(4.6, '#5a4638', { h: 2.7 }), nastro(1.4, [1, 2], .6, { h: 1.9, dy: .5, tinta: '#c9c2b4' }), nastro(4.5, [1, 2], .6, { h: 1.9, dy: .5, tinta: '#c9c2b4' })) }, { pt: 4.2, pi: 3.1, par: .4, sporco: .14, zoccolo: T(.5, '#c9b08c'), cornicione: [2, ROSATO] }),
    2376: nuova(3, '#d9bf98', { 3: muro(grata([1.8, 5.6], 0, '#8d8678', { l: 1.2, h: .95, dy: 1.6 }), balcone([1.6, 4.6, 6.4], [1, 2], { da: .15, a: 7.55, d: 1.3, ring: 'raggi', ferro: '#8f8a84', soletta: ROSATO, t: '#f1ede4', mod: 'pf_vetro', pieno: { h: .5, tinta: ROSATO }, tenda: '#e2c98a' }), clima(3.4, 5.6)), 0: tapp([2, 5.2], [0, 1, 2], '#c9c2b4') }, { pt: 4.2, pi: 3.1, par: .4, sporco: .14, zoccolo: T(.5, '#c9b08c'), cornicione: [2, ROSATO] }),
    2377: nuova(3, '#d9bf98', { 3: muro(box(1.8, '#6b5648', 2.6, 3), box(4.7, '#6b5648', 2.4, 3), nastro([1.6, 4.8], [1, 2], .6, { h: 1.9, dy: .5, tinta: '#c9c2b4' })), 2: palP(8.1, 3, 2, [porta(4), grata([1.8, 6.4], 0, '#8d8678', { l: 1.2, h: .95, dy: 1.6 })], ROSATO, { t: '#f1ede4', tenda: '#e2c98a' }) }, { pt: 4.2, pi: 3.1, par: .4, sporco: .14, zoccolo: T(.5, '#c9b08c'), cornicione: [2, ROSATO] }),
  },
  nuove: {
    /** il pezzo di mezzo del palazzo coi colonnoni: nella carta, piu' vecchia, c'era un passaggio */ 9986: { p: [[-200.6, 196.5], [-192, 194.6], [-193.5, 187.5], [-202.1, 189.8]], k: [3, 0, 2, 0], pt: 3.6, pi: 3.1, piani: 3, par: .7, tetto: 'piano' },
    /** la parte alta della casa bassa col terrazzo, a ponente */ 9987: { p: [[-148.7, 193.6], [-153, 194.45], [-151.6, 201.9], [-147.3, 201]], k: [3, 3, 2, 3], pt: 3.6, pi: 2.9, piani: 2, par: .3, tetto: 'piano' },
  },
  strade: {
    /** due carreggiate: la carta disegna i due sensi uno sopra l'altro. nodi: dove si va a incrociare; archi: i punti in mezzo, quanto e' larga (c), niente sosta (so 0) */
    nodi: { 353: P(-13.9, -2.95), 195: P(-12.7, 3.1), 39: P(-66.4, -2.95), 388: P(-67.8, -2.95), 233: P(-67.1, 3.1), 331: [-127.2, 189.8], 314: [-128.8, 184.4] },
    archi: { 183: { p: [[23.06, 141.59], [20.73, 142.56], [20.21, 145.92], [15.6, 152], [12.6, 154.2], P(8, -3.05), P(-2, -2.95)], c: 4.2 }, 184: { p: lungo(-62, -18, -2.9).reverse(), c: 4 }, 186: { p: lungo(-120, -73, -2.9).reverse(), c: 4 }, 350: { p: lungo(-120, -73, 3.1), c: 4.4 }, 351: { p: lungo(-62, -18, 3.1), c: 4.4 }, 352: { p: [P(-6, 2.9), P(8, 2.9), [16.6, 158.2], [21.6, 155.6], [26.45, 150.68], [27.54, 147.91], [28.18, 145.32]], c: 4.6 } },
  },
  suoli: [
    { base: 'asfalto', p: [...lungo(-9.4, 20, 2.6), ...lungo(-9.4, 20, 5).reverse()] }, { base: 'marciapiede', p: [...lungo(-7.4, 19, 5), ...lungo(-7.4, 19, 7.5).reverse()] }, // davanti ai palazzi gialli la carreggiata a sud e' piu' larga
    ...ISOLE.flatMap(([a, b, n, s]) => [{ base: 'marciapiede', tipo: 'marciapiede', tinta: '#cfc9bd', p: isola(a, b, n, s) }, { tipo: 'terra', tinta: '#94806a', su: ['marciapiede'], p: isola(a + .4, b - .4, n + .36, s - .36) }]),
    { base: 'marciapiede', p: [[30.4, 128.6], [36.6, 127.6], [37, 136.6], [31.6, 136.9]] }, // il marciapiede largo davanti al cancello
    { tipo: 'mattonelle', tinta: '#e9c08d', su: ['marciapiede'], p: [[-212.6, 198.9], [-188.6, 193.7], [-188.2, 195.6], [-212.2, 201]] }, // le mattonelle ocra sotto i colonnoni
    { tipo: 'asfalto', tinta: '#c79a8c', su: ['asfalto'], p: [[30, 136.6], [34.1, 136.4], [34.3, 146], [30.2, 146.4]] }, // il fondo rosso sotto le strisce
  ],
  recinti: [
    { tipo: 'intonaco', h: .5, p: [[-194.75, 203.9], [-194, 207.6]], tinta: MATTONE }, { tipo: 'trafori', sopra: .5, p: [[-194.75, 203.9], [-194, 207.6]] }, { tipo: 'intonaco', h: 1.5, p: [[-194.9, 203.2], [-194.8, 203.7]], tinta: MATTONE }, { tipo: 'intonaco', h: 1.5, p: [[-194, 207.7], [-193.9, 208.2]], tinta: MATTONE },
    // davanti ai palazzi col corrimano rosso: muretto chiaro, ringhiera rossa e siepe folta (foto 3)
    { tipo: 'intonaco', h: .5, p: [...lungo(-100.5, -75.4, 7.75), [-73.2, 186]], tinta: '#d9cdb2', sporco: .4 }, { tipo: 'rossa', sopra: .5, p: [...lungo(-100.5, -75.4, 7.75), [-73.2, 186]] }, { tipo: 'siepe', h: 1.9, p: lungo(-98.6, -76.4, 8.2) },
    // di fronte: la base di pietra e i trafori rosso mattone fra le colonne del porticato, poi il cancelletto col tetto di tegole
    ...[[[-10.5, 155.3], [-1.95, 153.32]], [[-1.95, 153.32], [3.6, 152.05]], [[5.6, 151.6], [6.2, 151.45]], [[6.2, 151.45], [9.6, 146.1]]].flatMap(p => [{ tipo: 'secco', h: .9, p, tinta: '#cbb594', sporco: .25 }, { tipo: 'trafori', sopra: .9, p }]),
    // l'angolo di Via Scotellaro: muro grezzo color crema, alto, col cancello grigio a due ante
    { tipo: 'intonaco', h: 2.1, p: [[36.5, 132.95], [36.85, 136.75], [41.9, 136.35], [41.95, 131]], tinta: '#e6dcc8', sporco: .75 },
    // il giardino della Papaya: ferro scuro su un muretto basso
    { tipo: 'intonaco', h: .45, p: [[32.6, 147.2], [43, 146.6]], tinta: '#b9ab92', sporco: .7 }, { tipo: 'scura', sopra: .45, p: [[32.6, 147.2], [43, 146.6]] }, { tipo: 'siepe', h: 1.1, p: [[35, 148.2], [42.6, 147.7]] },
    // in fondo a destra: il cancello grigio coi ferri obliqui davanti al cortile
    { tipo: 'diagonale', p: [[125.6, 142.9], [139.4, 142.4]] }, { tipo: 'diagonale', p: [[139.6, 142.5], [140.6, 143]] },
  ],
  oggetti: [
    // le colonne arancio e le vasche bianche con le piante
    ...[-206, -202.3, -196.9].map(x => ['colonna_arancio', x, v(197.65 - (x + 206.3) * .2167 + .6), 168]), ['vasca_bianca', -204.9, 198.35, 168], ['vasca_bianca', -203.4, 198.1, 176], ['vasca_bianca', -198.2, 196.75, 168], ['vasca_bianca', -191.2, 195.25, 168], ['lampione_alto', -202.6, 205.25, 348],
    ['segnale_isola', ...P(-6.3, -.15), 262], ['segnale_isola', ...P(15.9, -.15), 82], ['segnale_isola', ...P(-20.1, 0), 78], ['segnale_isola', ...P(-76.3, 0), 78], ['segnale_isola', ...P(-117.4, 0), 258], ['segnale_isola', ...P(-58.4, 0), 258],
    ...[-119, -95.5, -54, -27].map(x => ['lampione_alto', ...P(x, 6.1), 348]), ['lampione_alto', ...P(10, 5.6), 348], ['segnale_divieto_sosta', ...P(5.6, 5.5), 262], ...[7.4, 9, 11.6, 13.2].map(x => ['paletto_biancorosso', ...P(x, 5.45), 0]),
    ['cancello_tegole', 4.6, 151.95, 192],
    ['cancello_grigio', 36.45, 130.45, 267], ['senso_unico_sinistra', 33.4, 135.6, 262], ['armadio_grigio', 37.9, 137.05, 184], ['paletto_biancorosso', 37.6, 145.95, 0], ['paletto_biancorosso', 33.6, 146.3, 0],
    ...[117.5, 122, 126.5, 131, 135.5, 140, 144.5, 149].map(x => ['archetto_grigio', x, v(133.62 - (x - 120) * .034), 178]), ['lampione_alto', 139, 141.6, 358],
  ],
  alberi: [
    ['cespuglio', -204.9, 198.35, .9], ['cespuglio', -203.4, 198.1, .95], ['cespuglio', -198.2, 196.75, .75], ['cespuglio', -191.2, 195.25, .7], 
    // lo spartitraffico: oleandri, ginepri contorti, qualche alberello chiaro; poi la siepe di oleandri e il pino grande
    ...[[-114, 'oleandro', .9], [-109, 'conifera2', .55], [-104.5, 'oleandro', .8], [-98, 'cespuglio', 1.4], [-92.4, 'leccio', .62], [-89, 'cespuglio', 1.1], [-85.5, 'cespuglio', .9], [-82.5, 'agrume', 1.1], [-78.4, 'leccio', .6], [-56, 'oleandro', .9], [-51, 'leccio', .55], [-46.5, 'oleandro', .85], [-41.5, 'conifera', .7], [-37, 'cespuglio', .9], [-32, 'agrume', 1.05], [-27, 'oleandro', .9], [-22.6, 'conifera2', .5]].map(([x, s, g]) => [s, ...P(x, 0), g]),
    ...Array.from({ length: 15 }, (_, i) => [i % 5 === 3 ? 'oleandro' : 'cespuglio', ...P(-4.8 + i * 1.08, -.17), i % 5 === 3 ? .6 : 1.15 + .15 * (i % 3)]), ['pino_domestico', ...P(13.6, -.17), .95],
    ['yucca', -76.6, 187.2, 1.3], ['yucca', -75, 186.6, 1.15], ['yucca', -78, 186.9, 1], ['conifera', ...P(-58.6, 10.5), 1], ['conifera2', 16.8, 166.2, 1.3],
    ['palma', 36.8, 151.6, .95], ['bouganvillea', 45.2, 150.4, 1.2], ['cespuglio', 41.2, 148.9, 1], ['cespuglio', 36.6, 149.2, 1.1],
  ],
  via: {
    oggetti: [[...lungo(-120.5, -74.5, -6.2), ...lungo(-120.5, -74.5, 8.2).reverse()], [...lungo(-60, -17.5, -6.2), ...lungo(-60, -17.5, 7).reverse()], [...lungo(-8, 21, -7.5), ...lungo(-8, 21, 8).reverse()], [[-207, 196], [-187.5, 192], [-186.5, 196], [-206, 200.4]], [[-213, 204.8], [-196, 201.2], [-195, 207], [-212, 210]], [[29, 126], [54, 126], [54, 138.4], [34.5, 138.4]], [[31, 145], [46, 144.6], [46, 152], [31, 152]], [[115, 131], [153, 130], [153, 134.4], [115, 135.4]], [[123, 141], [154, 140], [154, 145], [123, 145]], /* nel tratto stretto niente cassonetti, solo auto in sosta */ [[-174, 187], [-137, 179.5], [-135.5, 189], [-172, 198]]],
    alberi: [[[-174, 187], [-137, 179.5], [-135.5, 189], [-172, 198]], [...lungo(-120.5, -74.5, -6.2), ...lungo(-120.5, -74.5, 11).reverse()], [...lungo(-60, -17.5, -6.2), ...lungo(-60, -17.5, 7).reverse()], [...lungo(-8, 21, -7.5), ...lungo(-8, 21, 10).reverse()], [[36, 130], [53, 129], [53, 137], [36, 138]], [[31, 145], [46, 144.6], [46, 152], [31, 152]]],
    muri: [[[-202.5, 193.5], [-191, 191.5], [-190, 196.5], [-201.5, 199.5]], [...lungo(-104, -73, 6), ...lungo(-104, -73, 12).reverse()], [...lungo(-8, 24, 4.5), ...lungo(-8, 24, 10.6).reverse()], [[-13, 150.5], [10, 144], [11, 153], [-11, 158]], [[31, 128.8], [54, 127.8], [54, 138.4], [31, 138.4]], [[30, 145], [46, 144.6], [46.3, 152], [30, 153]], [[123, 141], [141.2, 140], [141.2, 144.6], [123, 146]], [[-204, 203], [-193.8, 201], [-191.6, 210.5], [-203, 212]]],
    zebre: [[...lungo(-119, -75.5, -6), ...lungo(-119, -75.5, 6).reverse()]],
    posti: [[...lungo(-121, -74.5, -6), ...lungo(-121, -74.5, 6.5).reverse()], [...lungo(-60, -16, -6), ...lungo(-60, -16, 6.5).reverse()]],
  },
};
