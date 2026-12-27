// Zona IN, l'incrocio nord: Via Mottola, Via Martiri di Portella della Ginestra, Via Pisanelli, muro della scuola Settembrini, isola della Madonna. Foto a piedi 6666-6681. La statua e' un luogo suo (strumenti/blender/luoghi_statua_madonna.py).
// x si legge da sinistra guardando la casa dalla strada.
import { palazzo, pf, bal, fascia, T } from './mani.js';
const BIANCO = '#fbfaf6', BRUNO = '#8a5a44', AMAR = '#6b2a29', CALCE = '#f7f5ef';
const casa = (piani, tinta, muri, o = {}) => palazzo(muri, { piani, tinta, tetto: 'piano', sporco: .3, persiana: BRUNO, porta: BRUNO, ringhiera: '#3c4240', soletta: '#e4dfd6', torrino: false, ...o });
const porta = (x, tinta = BRUNO, o = {}) => ['porta_pannelli', x, 0, { l: .95, h: 2.3, tinta, ...o }], fin = (x, p, tinta = '#ece9e1', o = {}) => ['fin_persiane', x, p, { l: .95, h: 1.4, tinta, ...o }], clima = (x, y) => ['condizionatore', x, y, {}];
// la casa bianca lunga di Via Mottola: gronda e zoccolo bruni, balconi stretti con la rete scura (foto 6678)
const lunga = { pt: 3.5, pi: 3.1, par: .35, sporco: .22, soletta: '#c9c2b6', cornicione: [.35, '#a07a66'], zoccolo: T(.4, '#9a7a69') }, B1 = (a, b) => bal(a, b, 1, { d: 1.05, ring: 'dritta', tinta: '#4c5450' });
// la casa crema coi ferri bordeaux all'angolo (foto 6671, 6675): base di travertino, gronda che sporge
const ferri = { pt: 4, pi: 3.25, par: .3, sporco: .25, ringhiera: AMAR, persiana: BRUNO, porta: AMAR, soletta: '#e6dfcf', cornicione: 0, zoccolo: T(1.45, '#efe6d2', { mat: 'piastre', sp: .05 }) }, gronda = l => fascia(0, l, 10.55, 10.75, '#d9cdb8', .75), RB = (a, b, p, o = {}) => bal(a, b, p, { d: 1.25, tinta: AMAR, soletta: '#e6dfcf', ...o });
// il palazzo basso color sabbia con lesene bianche e il cerchio nel parapetto (foto 6671)
const SAB = '#c4ab8a', LES = '#f6f3ec', fregio = l => [fascia(0, l, 4.25, 4.42, LES, .16), fascia(0, l, 5.42, 5.62, LES, .18), fascia(.5, l / 2 - .55, 4.72, 5.12, LES, .04), fascia(l / 2 + .55, l - .5, 4.72, 5.12, LES, .04), fascia(l / 2 - .22, l / 2 + .22, 4.7, 5.14, LES, .06)];
// rombo in rilievo fatto a strisce (foto 6681) e balconi della palazzina crema all'angolo di Via Paisiello (foto 6679, 6680)
const rombo = (x, y, t = '#e6d9bd') => [-2, -1, 0, 1, 2].map(i => fascia(x - .5 + Math.abs(i) * .2, x + .5 - Math.abs(i) * .2, y + i * .32 - .16, y + i * .32 + .16, t, .035)), PB = (a, b, p, o = {}) => bal(a, b, p, { d: 1.25, tinta: '#e9e6dd', soletta: '#e7dabd', ...o });
const crema = { pt: 3.6, pi: 3.2, par: .7, sporco: .2, persiana: '#a5825c', soletta: '#e7dabd', cornicione: [1, '#e3d3b2'], zoccolo: T(1.1, '#e6dcc6', { mat: 'piastre', sp: .04 }) }, tufacea = { pt: 3.6, pi: 3.1, muro: 'tufo', tinta: '#b9b9b6', sporco: .95, zoccolo: 0, cornicione: 0, par: .6, tettoCose: 0 };
export default {
  nuove: { 9985: { p: [[-52.04, -483.58], [-53.22, -483.65], [-53.28, -482.6], [-52.1, -482.53]], k: [2, 2, 2, 2] } },
  case: {
    1246: casa(2, BIANCO, { 1: { fori: [fin([2.4, 8], [0, 1])] }, 2: { fori: [pf(3.1, 1, 'pf_persiane', { tinta: '#f0ede6' }), fin(4.6, 0), ['garage', 8, 0, { l: 2.2, h: 2.3, tinta: '#c79a5c' }]], balconi: [bal(1.2, 5.4, 1, { d: 1.1, pieno: { h: .95, tinta: '#a3674b' }, ring: 0, soletta: '#d9d2c6' })], pezzi: [clima(2.1, 1.6), ['parabola', 1.6, 5.3, {}]] }, 3: { fori: [pf(5.6, 1, 'pf_avvolgibile'), fin(2.2, [0, 1]), porta(7.6, BRUNO), fin(5.2, 0)], balconi: [B1(4.6, 6.8)] } }, lunga),
    1245: casa(2, BIANCO, { 2: { fori: [pf([2.8, 9.4], 1, 'pf_avvolgibile'), fin([6, 11.6], 1), fin([1.6, 6.4, 11], 0), porta([4, 8.8], BRUNO)], balconi: [B1(1.8, 4), B1(8.4, 10.6)], pezzi: [clima(5, 4.2)], pluviali: [[.2, '#cfcac0']] } }, lunga),
    1247: casa(2, BIANCO, { 2: { fori: [pf(5, 1, 'pf_avvolgibile'), fin([1.8, 8.6], [0, 1]), porta(5, BRUNO)], balconi: [B1(4, 6.4)] }, 3: { fori: [fin([3, 7.4], [0, 1])] }, 4: { fori: [fin([2.6, 8.4], [0, 1])] } }, lunga),
    1244: casa(2, BIANCO, { 2: { fori: [fin([2.4, 7.8], [0, 1])] } }, lunga),
    // --- l'isolato fra Via Mottola e Via Pisanelli
    1263: casa(3, '#efe8d8', { 4: { fori: [porta(3.7, AMAR, { h: 2.5 }), porta(2.5, AMAR, { h: 2.5 }), fin(.95, 0, BRUNO, { h: 1.2 }), pf(3.1, [1, 2], 'pf_persiane'), fin(.95, 1, BRUNO)], balconi: [RB(1.9, 4.35, 1), RB(0, 4.35, 2, { aperto: 'sx' })], fasce: [gronda(4.4)], pezzi: [clima(1.3, 8.9)] }, 3: { fori: [fin([1.4, 4], 0, BRUNO, { h: 1.2 }), pf(3.2, [1, 2], 'pf_persiane'), fin(1.2, 1, BRUNO)], balconi: [RB(1.8, 5.35, 1), RB(.6, 5.4, 2, { aperto: 'dx' })], fasce: [gronda(5.4)] }, 5: { tinta: BIANCO, sporco: .5, fori: [] } }, ferri),
    1262: casa(3, '#efe8d8', { 2: { fori: [porta(1.6, AMAR), fin(4, 0, BRUNO), pf([1.6, 4], [1, 2], 'pf_persiane')], balconi: [RB(.4, 5.3, [1, 2])], fasce: [gronda(5.7)] }, 1: { fori: [fin([2, 5.4], [0, 1, 2], BRUNO)] } }, ferri),
    1271: casa(1, SAB, { 3: { fori: [['fin_arco', 1.35, 0, { l: .85, h: 2.7, dy: .1, tinta: '#e7dcc6' }], ['portone_arco', 3.45, 0, { l: 1.05, h: 2.75, tinta: '#cdb79c' }]], fasce: [fascia(0, .45, 'terra', 4.25, LES, .07), fascia(2.1, 2.5, 'terra', 4.25, LES, .07), ...fregio(4.9)] }, 4: { fori: [['pf_persiane', 1.9, 0, { l: 1.2, h: 2.3, dy: .5, tinta: '#cfc8b8', cornice: LES }], ['fin_arco', 5.1, 0, { l: 1.1, h: 2.1, dy: .7, tinta: '#cfc8b8', cornice: LES }]], fasce: [fascia(3.3, 3.7, 'terra', 4.25, LES, .07), fascia(6.5, 7, 'terra', 4.25, LES, .07), ...fregio(7)] } }, { pt: 4.4, par: 1.15, sporco: .2, zoccolo: T(.55, '#b99c74'), cornicione: 0 }),
    1270: casa(2, CALCE, { 4: { fori: [['portone_arco', 1.3, 0, { l: 1.1, h: 2.5, tinta: '#8a6a34' }], pf(5, 1, 'pf_persiane_aperte', { tinta: '#a98a4e' }), ['saracinesca', 5.3, 0, { l: 1.05, h: 1.5, dy: .1, tinta: '#8f9496' }], ['finestrino', 7.2, 0, { l: .5, h: .5, dy: 1.3 }]], balconi: [bal(4, 6, 1, { d: .75, tinta: '#3c4240' })], tratti: [{ da: 3, a: 4.6, y0: .8, y1: 2, tinta: '#ecd9ae' }] } }, { pt: 3.4, pi: 3.4, par: .5, sporco: .55, zoccolo: 0 }),
    1265: casa(3, '#efcb80', { 2: { fori: [porta(3.3, '#c9ccca', { l: 1.1 }), pf(3.3, 1, 'pf_avvolgibile', { tinta: '#a8604a' }), fin(1.2, 0, '#c9ccca', { l: .6, h: .7, dy: 1.3 }), fin(5.4, 0, '#c9ccca', { l: .6, h: .8, dy: 1.3 }), pf(3.3, 2, 'pf_avvolgibile')], balconi: [bal(1.2, 6, 1, { d: 1, tinta: '#33383a' }), bal(1.2, 6, 2, { d: 1, tinta: '#33383a' })], pezzi: [clima(5.1, 3.7), clima(5.2, 1.9)], fasce: [fascia(1.8, 4.8, 6.25, 6.45, '#f6f3ec', .25)] } }, { pt: 3.2, pi: 3.1, par: .4, sporco: .25, zoccolo: T(.4, '#cdb27c') }),
    // --- Via Martiri di Portella della Ginestra: la veranda bassa coi vetri gialli e dietro il muro alto di tufo (foto 6679)
    // l'angolo con Via Pisanelli (foto 92): facciata gialla scrostata, serranda chiara con la lunetta a grata e la tettoia sottile; poi la casa bianca col balcone giallo panciuto
    1274: casa(1, '#f3ead2', { 3: { fori: [['saracinesca', 3.05, 0, { l: 1, h: 2.45, tinta: '#d9cfb9' }], ['fin_arco', 3.05, 0, { l: .95, h: .5, dy: 3.32, tinta: '#8f8c84' }], ['pf_persiane', 7.25, 0, { l: .8, h: 1.8, dy: 1.55, tinta: '#a98c6c' }]],
      tratti: [{ da: 0, a: 1.45, tinta: '#efd9a4' }, { da: 6.1, a: 7.9, tinta: '#fbfaf4' }], balconi: [[[6.35, 9.2], 0, { d: .75, dy: 1.5, ring: 'panciuta', tinta: '#d8b850', soletta: '#cfcac0', sp: .14 }]], pezzi: [clima(.8, 2.55), ['contatore', 2.42, 1.3, {}], ['contatore', 4.1, 3.5, {}], ['posta', 7.75, 2.4, {}]], pluviali: [[2.05, '#d9c9a0'], [6.35, '#7d4636']],
      fasce: [fascia(0, 8, 4.95, 5.12, '#cfc5ae', .12), fascia(1.45, 5.05, 'terra', 1.2, '#efd9a4', .02), fascia(2.1, 4.9, 2.72, 2.8, '#e4e2da', .55), fascia(2.1, 4.9, 2.8, 2.84, '#8c958f', .5), fascia(2.5, 3.6, 2.45, 2.68, '#4a4a48', .05), fascia(2.35, 2.52, 0, 2.7, '#e3c79a', .05), fascia(3.58, 3.75, 0, 2.7, '#e3c79a', .05), fascia(4.35, 4.85, 1.75, 2.25, '#8d2036', .05), fascia(.95, 1.15, 3.25, 3.55, '#c23a2c', .08), fascia(6.1, 7.9, 'terra', .75, '#e2d3bf', .03), fascia(6.85, 7.65, 'terra', 1.2, '#6b4a38', .035)] },
      2: { fori: [] } }, { pt: 4.95, par: .15, sporco: .8, zoccolo: 0, cornicione: 0, tettoCose: 0 }),
    9985: casa(1, '#f0d8b4', { 1: { fori: [['portone_arco', .55, 0, { l: .74, h: 2.4, tinta: '#8a6242', cornice: '#d9b98f', lc: .1 }]] } }, { pt: 6.1, par: .3, sporco: .5, zoccolo: 0, cornicione: 0, tettoCose: 0, auto: false }),
    1279: casa(1, '#efe8d6', { 4: { fori: [['portone_ferro', 1.6, 0, { l: 2.4, h: 2.3, tinta: '#5d666c' }]] }, 6: { fori: [], tinta: '#ecd49c' }, 3: { muro: 'tufo', tinta: '#cfcdc6', fori: [] } }, { pt: 4.4, par: .3, sporco: .4, zoccolo: 0, cornicione: 0, tettoCose: 0 }),
    1275: casa(1, '#fbfaf4', { 2: { fori: [] }, 3: { fori: [porta(3.2, '#8a6242'), ['fin_persiane', 5.4, 0, { l: .85, h: 1.4, dy: 1.6, tinta: '#a98c6c' }]], fasce: [fascia(0, 7, 4.95, 5.12, '#e3d3b2', .12), fascia(0, 7, 'terra', .75, '#e2d3bf', .03)] } }, { pt: 5, par: .2, sporco: .3, zoccolo: 0, cornicione: 0 }),
    1272: { ...tufacea, piani: 2, torrino: false, tetto: 'piano', cornici: 0, marca: 0 },
    // la palazzina crema all'angolo di Via Paisiello: balconi bianchi tondi sullo spigolo, il cerchio in rilievo
    1699: casa(3, '#f3e6c8', { 1: { fori: [porta(3.6, '#8a6a4a'), fin([1.6, 5.8], 0, '#a5825c'), pf([3.8, 6.6], [1, 2]), ['finestrino', 1.9, 2, { l: .5, h: .5, dy: .4 }]], balconi: [PB(4.6, 8.2, [1, 2], { aperto: 'dx' })], fasce: [fascia(1.1, 2.7, 8.1, 8.4, '#fbf5e6', .05), fascia(1.35, 2.45, 7.6, 8.9, '#fbf5e6', .045), fascia(0, 8.2, 3.45, 3.6, '#e3d3b2', .06)] }, 2: { fori: [porta(5.4, '#8a6a4a'), fin([1.6, 3.4], 0, '#a5825c'), pf([1.4, 5.4], [1, 2]), ['finestrino', 3.4, [1, 2], { l: .55, h: .9, dy: 1 }]], balconi: [PB(0, 2.6, [1, 2], { aperto: 'sx' }), PB(4.2, 6.7, [1, 2])] } }, crema),
    1698: casa(3, '#f3e6c8', { 3: { fori: [porta(5.6, '#8a6a4a'), fin([1.4, 3.4], 0, '#a5825c'), pf([1.8, 5.4], [1, 2])], balconi: [bal(.4, 3.2, [1, 2], { d: 1.2, tinta: '#a9b0b2', soletta: '#e7dabd' }), bal(4.2, 6.8, [1, 2], { d: 1.2, tinta: '#a9b0b2', soletta: '#e7dabd' })], tratti: [{ da: 3.3, a: 4.1, y0: 0, y1: 9.9, tinta: '#e3cfa4' }] }, 2: { fori: [fin([1.8, 5.2], [0, 1, 2], '#a5825c')] } }, crema),
    // la casa bianca coi rombi e le fasce beige all'angolo di Via Mignogna (foto 6681)
    1706: casa(3, '#fbf8f0', { 4: { fori: [porta(3, '#cfc6b4'), fin(1.3, [1, 2], '#d8cfba', { h: 1.7 })], fasce: [fascia(0, 6.5, 3.5, 3.75, '#e6d9bd', .04), fascia(0, 6.5, 6.7, 6.95, '#e6d9bd', .04), ...rombo(4.3, 5.2), ...rombo(4.3, 8.4)] }, 3: { fori: [porta([3.4, 5.8], '#7a4a36'), fin(1.4, 0, '#2f5a48', { h: 1.7 }), pf([2, 5.8], [1, 2], 'pf_persiane', { tinta: '#2f5a48' })], balconi: [bal(.8, 7.2, [1, 2], { d: 1.15, tinta: '#8c9a96', soletta: '#f1ece0' })], fasce: [fascia(0, 8.1, 3.5, 3.75, '#e6d9bd', .04), fascia(0, 8.1, 6.7, 6.95, '#e6d9bd', .04)], pezzi: [clima(7.5, 7.9)] } }, { pt: 3.7, pi: 3.2, par: .9, sporco: .15, zoccolo: T(.7, '#d9cdb4') }),
    1712: casa(3, '#f4efe4', { 12: { fori: [porta(4, BRUNO), ['garage', 6.4, 0, { l: 2.3, h: 2.4, tinta: '#b9bdbd' }], pf([2, 6], [1, 2])], balconi: [bal(.6, 7.4, [1, 2], { d: 1.1, tinta: '#8c9a96' })] }, 10: { fori: [fin([1.8, 5], [0, 1, 2])] }, 8: { fori: [porta(3.6, BRUNO), fin([1.4, 6], 0), pf([1.8, 5.6], [1, 2])], balconi: [bal(.6, 6.8, [1, 2], { d: 1.1, tinta: '#9a5a44' })] } }, { pt: 3.6, pi: 3.1, par: .5, sporco: .3 }),
  },
  suoli: [
    // l'isola della Madonna e il marciapiede largo all'angolo della parrocchia, a lastre chiare
    { base: 'marciapiede', tipo: 'lastre', tinta: '#fffdf6', p: [[-72, -505], [-60.4, -505], [-60.4, -513], [-63, -518.4], [-66.6, -518.4]] },
    { base: 'marciapiede', tipo: 'lastre', tinta: '#fffdf6', p: [[-61.4, -531], [-55.2, -545.4], [-48.8, -545.4], [-50.6, -531], [-51.1, -524], [-50, -517], [-46.6, -510.4], [-41, -506.8], [-41, -505], [-46.4, -505], [-52.4, -511.4]] },
    { base: 'marciapiede', tipo: 'marciapiede', p: [[-83.4, -503.4], [-64.4, -543], [-66, -547.4], [-74.2, -544.4], [-81.4, -510.8]] },
    // piazzale della parrocchia
    { base: 'cemento', tipo: 'cemento', tinta: '#dcd6ca', p: [[-50.4, -531], [-50.9, -524], [-49.8, -517], [-46.4, -510.4], [-40.8, -506.8], [-24, -505.6], [-24, -512], [-21, -519], [-21, -533], [-33, -540], [-48.8, -545.4]] },
    // cortile della scuola e, sotto il muro, il parcheggio con le due aiuole di cemento
    { base: 'cemento', tipo: 'cemento', tinta: '#d9cfbd', p: [[-125, -512], [-125.2, -497.8], [-96.2, -489.2], [-93, -490.2], [-87.6, -495.6], [-84, -502.6], [-81, -511]] },
    { base: 'marciapiede', tipo: 'terra', tinta: '#d9c79a', p: [[-124.4, -469.2], [-118.6, -473.8], [-124, -475]] }, { base: 'marciapiede', tipo: 'terra', tinta: '#d9c79a', p: [[-115.4, -476.4], [-109.2, -481.2], [-114.8, -481.8]] },
    // le due isolette rosse in mezzo a Via Mottola
    { base: 'asfalto', tipo: 'cotto', p: [[-67.3, -531.6], [-65.5, -531.9], [-66.2, -527], [-67.7, -526.8]] }, { base: 'asfalto', tipo: 'cotto', p: [[-68.8, -522.6], [-67.2, -523], [-67.8, -518.6], [-69.4, -518.4]] },
  ],
  recinti: [
    // il muro di tufo della scuola, con la ringhiera e i pannelli bruni
    { tipo: 'tufo', h: 2.3, cappello: 'pietra', tinta: '#c6cedd', sporco: .5, p: [[-125.2, -511], [-125.2, -497.4], [-96.2, -488.8], [-93, -489.8], [-87.4, -495.3], [-83.7, -502.4]] },
    { tipo: 'scura', sopra: 2.35, p: [[-125.2, -497.4], [-96.2, -488.8], [-93, -489.8]] }, { tipo: 'ruggine', sopra: 2.35, p: [[-93, -489.8], [-87.4, -495.3], [-83.7, -502.4]] },
    // il muretto bianco della parrocchia con la siepe di oleandri dietro
    { tipo: 'intonaco', h: .8, tinta: '#fbfaf6', sporco: .25, p: [[-50.6, -530], [-51, -524], [-49.9, -517], [-46.5, -510.4], [-40.9, -506.8], [-30, -505.7], [-22, -505]] },
    { tipo: 'siepe', h: 1.35, p: [[-49.9, -524], [-48.9, -517.4], [-45.8, -511.3], [-40.5, -507.9], [-30, -506.8], [-22, -506.1]] },
    // paletti di tubo fra la strada e il parcheggio
    { tipo: 'tubi', p: [[-124.1, -469.7], [-118.9, -473.8]] }, { tipo: 'tubi', p: [[-115.1, -476.9], [-109.7, -481.1]] },
    // davanti alla pergola: muretti bianchi e cancelletto a doghe (foto 92)
    { tipo: 'intonaco', h: 1.75, tinta: '#fbfaf6', cappello: 'pietra', p: [[-53, -488.75], [-53.05, -489.25]] }, { tipo: 'bianca', h: 1.25, p: [[-53.05, -489.25], [-53.1, -490.2]] }, { tipo: 'intonaco', h: 1.75, tinta: '#fbfaf6', cappello: 'pietra', p: [[-53.1, -490.2], [-53.2, -494.5]] },
    // il muretto scrostato della rampa davanti alle case di Via Mottola
    { tipo: 'intonaco', h: 1.15, tinta: '#efe9dc', sporco: .95, p: [[-83, -483.6], [-90.2, -476.6], [-91.6, -473.4], [-88.4, -466]] },
  ],
  oggetti: [
    ['pergola_martiri', -46.4, -491.65, 0],
    ['fila', 'cassonetti', -121, -494.8, -108.6, -491.2, 5, 197], ['segnale_parcheggio', -105.3, -491.2, 197], ['segnale_strisce', -85.3, -497, 215],
    ['fermata_bus', -79.6, -507.4, 115], ['segnale_stop', -69.6, -505.3, 190], ['segnale_diritto', -70.4, -505.7, 190], ['segnale_passa_destra', -65.1, -517.5, 10], ['frecce_palagiano', -71, -507.4, 225], ['frecce_mottola', -47.6, -508.6, 225], ['frecce_palagiano', -45, -506.7, 215], ['segnale_divieto_fermata', -57.8, -534.4, 215], ['segnale_curva', -53.3, -495.7, 330], ['segnale_curva', -48.2, -496.6, 345],
    ['segnale_diritto_destra', -83.2, -487, 235], ['freccia_blu', -89.4, -474.6, 280], ['panchina_pietra', -52.6, -537.6, 215], ['lampione_alto', -56.6, -536.6, 270], ['lampione_alto', -82.9, -500.8, 120], ['lampione_alto', -53, -512.8, 230], ['lampione_alto', -97.2, -488.5, 170]
  ],
  alberi: [
    ['palma_bassa', -70.6, -506.2, .3], ['palma_bassa', -61.4, -506, .3], ['palma_bassa', -64.8, -516.4, .38],
    ['conifera1', -96.4, -496.4, 1.7], ['pino_aleppo', -107.4, -496.6, 1.05], ['pino_aleppo', -119, -503, .8], ['fila', 'oleandro', -122, -498.6, -98, -491.6, 6, .9],
    ['pino_aleppo', -53.4, -541.4, .95], ['fila', 'pino_aleppo', -43.4, -559, -35.8, -578, 3, 1.15], ['fila', 'oleandro', -49.4, -521, -45.6, -511.6, 4, .8], ['fila', 'oleandro', -39, -507.6, -25, -506.3, 6, .8], ['pino_aleppo', -108, -462.4, 1.2], ['pino_aleppo', -103, -455, 1.2], ['pino_aleppo', -121.4, -455.8, 1.3, 40], ['pino_aleppo', -114.6, -457.4, 1.05]
  ],
  posti: [[-98.4, -484.4, 50], [-89.4, -490.6, 43], ...[0, 1, 2, 3, 4, 5].map(i => [-43, -536 + i * 3, 90]), ...[0, 1, 2, 3].map(i => [-122 + i * 5.4, -485.6 + i * 1.6, 197]), [-54.4, -561, 24], [-51.4, -568, 24], [-48.4, -575, 24]],
  via: {
    oggetti: [[[-103, -477], [-93, -477], [-93, -468], [-103, -468]], [[-131, -500], [-96, -486], [-88, -466], [-81, -466], [-81, -486], [-70, -497], [-58, -498], [-44, -500], [-22, -500], [-22, -540], [-46, -580], [-60, -580], [-58, -548], [-82, -505]]],
    alberi: [[[-126, -512], [-127, -460], [-88, -460], [-80, -497], [-58, -500], [-22, -502], [-22, -540], [-34, -582], [-46, -582], [-58, -545], [-62, -536], [-81, -512]]],
    muri: [[[-126, -513], [-127, -464], [-90, -460], [-81, -466], [-80, -496], [-58, -499], [-22, -502], [-22, -535], [-48, -548], [-60, -545], [-70, -530], [-81, -510]]]
  }
};
