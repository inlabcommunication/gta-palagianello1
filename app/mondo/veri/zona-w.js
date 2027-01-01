// La fine di Via Fratelli Bandiera, l'incrocio con Via Salvemini e Via dei Narcisi con lo spartitraffico di cemento (dalle foto dell'utente). Vedi indice.js e PROGETTO.md
// N(t, d) = Via dei Narcisi: t metri dall'incrocio andando a ponente, d metri dal centro della corsia a nord verso sud (la corsia a sud e' a d 13). B(s, d) = Via Bandiera sotto l'incrocio: s metri verso sud, d a levante
import { palazzo, pf, bal, fascia, T } from './mani.js'; import { casa, porta, clima, fin, tapp, passo, cinta } from './zona-ve.js';
const r2 = v => +v.toFixed(2), N = (t, d) => t < 56 ? [r2(2.5 - .977 * t + .213 * d), r2(231.9 + .213 * t + .977 * d)] : [r2(-52.4 - .979 * (t - 56.2) + .206 * d), r2(243.8 + .206 * (t - 56.2) + .979 * d)], B = (s, d) => [r2(6.9 + .196 * s + .98 * d), r2(244.3 + .98 * s - .196 * d)], pol = (F, a, b, c, d) => [F(a, c), F(b, c), F(b, d), F(a, d)];
const NERO = '#3c3b3a', CREMA = '#e6d7ba', BRUNA = '#5a4334', CALCE = '#f1f0ec', GRIGIA = '#cfd0cf', ROSSO = '#8f3a35', TUFO = '#cbc7bc', TENDA = '#d8cbb0', PARA = '#c3bcae';
const crema = (muri, o = {}) => casa(2, CREMA, muri, { pt: 3.5, pi: 3.1, par: 1, persiana: BRUNA, porta: BRUNA, soletta: PARA, ringhiera: PARA, zoccolo: T(.5, '#d3c6ab'), ...o });
/** facciata delle palazzine basse: due portefinestre per piano, balcone pieno grigio beige coi rombi chiari, tende a righe */
const bassa = (L, { tende = false, o = {} } = {}) => ({ fori: [pf(passo(L, L > 8 ? 3 : 2), 1, 'pf_persiane', { tinta: BRUNA }), pf(passo(L, L > 8 ? 3 : 2), 0, 'pf_persiane', { tinta: BRUNA })], balconi: [bal(.1, L - .1, 1, { d: 1.5, pieno: { h: .75, tinta: PARA }, ring: 0, ...(tende ? { tenda: TENDA } : {}), ...o })], fasce: [fascia(0, L, 6.7, 7.5, PARA, .12)], pezzi: tende ? [['tenda', L * .5, 3, { l: L * .7, tinta: TENDA }]] : [] });
const ocra = (L, tende = true) => ({ fori: [pf(passo(L, 3), 1, 'pf_persiane'), porta(L * .2), fin(L * .55, 0), fin(L * .85, 0)], balconi: [bal(.3, L - .3, 1, { d: 1.4, pieno: { h: .85, tinta: '#efe3c8' }, ring: 0, ...(tende ? { tenda: TENDA } : {}) })] });
const grigio = muri => casa(4, GRIGIA, muri, { pt: 3.5, pi: 3.1, par: .7, infissi: '#6d6a66', tapp: '#8d8a85', soletta: '#dedcd6', zoccolo: 0, sporco: .3, serranda: '#8f9296' }), quattro = (x, su = [1, 2, 3]) => tapp(x, su, { l: 1.1, h: 1.3 });
export default {
  case: {
    // l'ultima casa di Via Bandiera: calce, base di pietra bianca a righe, finestre a listelli brune, balcone crema panciuto che gira l'angolo, portico coi pilastri gialli
    1908: palazzo({
      1: { fori: [['fin_persiane', [2.2, 8.2], 0, { l: 1.5, h: 1.9, dy: .75, tinta: '#8a6242' }], porta(5.2, '#6d4a33'), pf([3, 7.6], 1, 'pf_persiane')], balconi: [bal(.1, 10.75, 1, { d: 1.5, ring: 'panciuta', aperto: 'dx' })] },
      3: { zoccolo: 0, tratti: [{ da: 0, a: 2.5, y0: -1, y1: 3.4, tinta: '#e2bd68', zoccolo: 0 }], fori: [['vano', 1.25, 0, { l: 1.7, h: 2.8, prof: 1.4, tinta: '#e9dcc0' }]], balconi: [bal(0, 2.5, 1, { d: 1.2, ring: 'panciuta', aperto: 'tutto' })] },
      /* su Via Salvemini il porticato e' aperto per tutta la casa: colonne quadre, fondo bianco con le finestre scure e la caldaia (foto 4 di dicembre) */ 4: { zoccolo: 0, fori: [['vano', 4.45, 0, { l: 8.84, h: 3, prof: 2.1, tinta: '#ece6da' }], pf([2.4, 6.6], 1, 'pf_persiane')], fasce: [...[0, 4.2, 8.45].map(x => [x, x + .42, 'terra', 3.3, { tinta: '#e9cf9c', sp: .16 }]), [0, 8.9, 3, 3.75, { tinta: '#efdcb4', sp: .1 }]], pezzi: [['fin_persiane', 2, 1.7, { l: 1.4, h: .9, z: -2.06, tinta: '#6d5a48' }], ['fin_persiane', 7, 1.1, { l: 1, h: 1.6, z: -2.06, tinta: '#6d4a38' }], ['contatore', 5.2, 1.5, { z: -2 }]], balconi: [bal(.1, 8.9, 1, { d: 1.3, ring: 'panciuta', aperto: 'tutto' })] },
    }, { piani: 2, pt: 3.75, pi: 3.2, par: .5, tinta: '#f3f1ec', tetto: 'piano', sporco: .12, persiana: '#8a6242', ringhiera: '#efe0bc', soletta: '#efe6cf', torrino: false, zoccolo: T(1.25, '#efece6', { mat: 'conci' }) }),
    // all'angolo di fronte non c'e' la casetta gialla della carta: e' una cabina cieca, beige, con la bouganvillea
    1918: palazzo({ 0: { fori: [] }, 1: { fori: [porta(2.5, '#7d7a74')] }, 2: { fori: [] }, 3: { fori: [] } }, { piani: 1, pt: 3.7, par: .15, tinta: '#cfc3ab', tetto: 'piano', sporco: .7, zoccolo: 0, marca: 0, cornicione: 0, cornici: 0, torrino: false, tettoCose: 0, auto: false }),
    // Via dei Narcisi, a nord: il palazzo grigio chiaro coi garage, poi quello con le tende a righe bianche e rosse
    1585: grigio({ 12: { fori: [quattro(4.4), ['garage', 1.9, 0, { l: 2.4 }]], pezzi: [['tenda', 4.4, 11.5, { l: 1.5, tinta: '#b5736b' }], clima(5.7, 4.2)], pluviali: [[6.1, '#d9d8d4']] }, 13: { fori: [] }, 15: { fori: [quattro([2.4, 7.6]), ['garage', [2.4, 7.4], 0, { l: 2.5 }]] } }),
    1584: grigio({ 6: { fori: [['garage', 4.6, 0, { l: 2.5 }], quattro(1.8), pf(4.8, [1, 2, 3], 'pf_avvolgibile')], balconi: [bal(3.3, 6.5, [1, 2, 3], { d: 1.2, pieno: { h: .9, tinta: '#dedcd6' }, ring: 0, tenda: '#c08a82' })] }, 1: { fori: [porta(1.6, '#8d8a85'), ['garage', 5.8, 0, { l: 2.5 }], pf([2, 6.4], [1, 2, 3], 'pf_avvolgibile')], balconi: [bal(.4, 8.4, [1, 2, 3], { d: 1.2, pieno: { h: .9, tinta: '#dedcd6' }, ring: 0 })] } }),
    // a sud: palazzine crema a due piani col terrazzo sopra
    1944: crema({ 2: bassa(10.5, { o: { tondo: 1.2 } }), 1: bassa(11, { tende: true }), 3: bassa(9.3) }, { torrino: true }),
    1601: crema({ 2: bassa(6.6, { tende: true }), 1: bassa(9.4, { tende: true }) }), 1596: crema({ 3: bassa(5.4), 4: bassa(9.3) }),
    // dietro, le schiere ocra coi tetti di tegole
    1942: casa(2, '#d9b271', { 2: ocra(11.2) }, { tetto: 'coppi', persiana: BRUNA, porta: BRUNA }), 1938: casa(2, '#d9b271', { 3: ocra(9.8, false) }, { tetto: 'coppi', persiana: BRUNA, porta: BRUNA }), 1599: casa(2, CREMA, { 1: ocra(9.1) }, { tetto: 'coppi' }), 1598: casa(2, CREMA, { 2: ocra(9.1, false) }, { tetto: 'coppi' }),
    // oltre l'incrocio, a sinistra: la testa cieca color crema, dietro i balconi con le tende
    2204: casa(4, '#dcc6a3', { 3: { fori: [] }, 2: { fori: [pf([2.6, 7.6], [1, 2, 3], 'pf_avvolgibile'), ['garage', [2.6, 7.6], 0, { l: 2.5 }]], balconi: [bal(.3, 10, [1, 2, 3], { d: 1.3, ring: 'dritta', tinta: NERO, tenda: TENDA })] } }, { par: .5 }),
    1933: palazzo({ 0: { fori: [] }, 1: { fori: [porta(1.3, '#8f3a35')] }, 2: { fori: [] }, 3: { fori: [] } }, { piani: 1, pt: 2.6, par: .1, tinta: TUFO, tetto: 'piano', sporco: .6, zoccolo: 0, cornicione: 0, torrino: false, tettoCose: 0, auto: false }),
  },
  suoli: [
    { base: 'prato', p: pol(N, 3.2, 50.8, 3.45, 9.7) }, { base: 'marciapiede', tipo: 'cemento', tinta: '#e2ddd0', p: [N(3.8, 5.2), N(5, 4), N(50.2, 4), N(50.2, 9.2), N(5.2, 9.2), N(3.8, 8)] }, // lo spartitraffico: cemento vecchio col bordo d'erba
    { base: 'prato', p: pol(N, 60.8, 114, 3.45, 9.4) }, { base: 'marciapiede', tipo: 'cemento', tinta: '#e2ddd0', p: pol(N, 61.4, 88, 4, 8.9) },
    { base: 'asfalto', tipo: 'bordo', tinta: '#77746f', p: [[-18.4, 156.1], [-11.3, 154.5], [-11.2, 155], [-18.3, 156.6]] }, // la griglia dell'acqua da un marciapiede all'altro
    { base: 'marciapiede', tipo: 'marciapiede', tinta: '#f4d8cd', p: [[-13.6, 143], [-11.9, 142.6], [-9, 155.2], [-10.7, 155.6]] },
  ],
  recinti: [
    // muro basso di tufo lungo la corsia a sud, poi scende accanto a Via Bandiera fino ai palazzi
    { tipo: 'tufo', h: 1.05, p: [N(24, 17.95), N(5.6, 17.95), B(8, -6.75), B(32, -6.75)], tinta: TUFO, sporco: .25 }, { tipo: 'tufo', h: 1, p: [N(29.6, 17.95), N(46.6, 17.95)], tinta: TUFO, sporco: .25 }, { tipo: 'siepe', h: 1.6, p: [N(35, 18.7), N(46, 18.7)] },
    // il campo di fronte: cancello fra due pilastri rotondi, tufo e rete
    { tipo: 'tufo', h: 1.5, p: [[8, 238.8], [8.2, 239.3], [14, 238.05]], tinta: '#ddd9cf', sporco: .2 }, ...cinta([[14, 238.05], [39.6, 232.45]], .95, TUFO, 'filo', .25, 'tufo'), ...cinta([[10.3, 235.6], [9.5, 231.8], [7.6, 223.4]], .95, TUFO, 'filo', .25, 'tufo'),
    // all'incrocio con Via Salvemini: muretti rossi con la siepe scura (i palazzi bianchi) e con la ringhiera (i gialli)
    { tipo: 'intonaco', h: 1.15, p: [[-33.4, 174.1], [-17.9, 170.8], [-15.3, 183]], tinta: ROSSO, sporco: .25 }, { tipo: 'siepe', h: 1.75, p: [[-33, 174.8], [-18.5, 171.7], [-16.1, 183]] }, ...cinta([[24.6, 162.6], [13, 165.3], [-.5, 168]], .55, '#efece6', 'rossa', .3), ...cinta([[-3.1, 168.52], [-4.5, 168.8], [-1.3, 183.8]], .55, '#efece6', 'rossa', .3), /* fra i due pezzi c'e' il cancelletto aperto davanti al negozio */
  ],
  oggetti: [['cancello_pilastri', 9.1, 237.2, 311], ...[4.6, 32, 47].map(t => ['lampione_alto', ...N(t, 8.7), 168]), ...[70, 98].map(t => ['lampione_alto', ...N(t, 8.4), 168]), ['segnale_precedenza', ...N(9.6, 4.3), 262], ['segnale_precedenza', ...N(8.6, 8.9), 262],
    ['palo_luce_legno', -18.7, 154.9, 77], ['palo_cemento', -19.1, 158, 77], ['segnale_precedenza', -18.5, 156.6, 340], ['tombino', 3.2, 236.3, 0], ['tombino', 4.8, 238.8, 0]],
  alberi: [['bouganvillea', -20.9, 151.6, 1.3], ['bouganvillea', -21.9, 151.2, 1.1], ['oleandro', 10, 238.9, .5], ['cespuglio', ...N(33, 18.9), .9], ['cespuglio', ...N(31, 18.8), .7], ['pino_aleppo', ...N(92, 6.4), .75], ['conifera', ...N(97, 6.2), .8], ['oleandro_alto', ...N(102, 6.5), 1], ['pino_aleppo', ...N(108, 6.4), .8], ['ulivo', ...N(14, 27), .7]],
  via: { oggetti: [pol(N, -16, 52, -8, 17), pol(N, 58, 114, 3, 10), [[-24, 150.5], [-18, 149], [-15.8, 159.6], [-22.6, 161]]], alberi: [pol(N, -8, 114, 2.8, 10.2), [[-24, 150.5], [-18, 149], [-16.4, 158.6], [-22.6, 160]]], muri: [pol(N, -14, 60, 2, 20), pol(B, 0, 34, -8, 0), [[-36, 173], [-16, 168.6], [-13, 184], [-19, 185]], [[-6, 167], [14, 163], [14, 168], [-2, 171], [0, 184], [-3, 185]]],
    /** niente strisce: nelle foto non ci sono */ zebre: [pol(N, -14, 58, -9, 20), pol(B, -4, 14, -8, 12), [[-28, 152], [2, 146], [4, 176], [-24, 182]]] },
};
