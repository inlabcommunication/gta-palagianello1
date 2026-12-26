// Zona G: ingresso nord, Pala Padel visto dalle strade, Via Colombo (foto 20, 21, 22, 93, 94). Vedi indice.js e PROGETTO.md
import { palazzo, bal, pf, pieno, facciata, fascia, T, NERO } from './mani.js';
const POPOLARI = { pt: 4.2, pi: 3, par: .9, sporco: .5, cornicione: .8, ringhiera: '#7a746c', tapp: '#8a7a68', zoccolo: T(.6, '#b09a96'), torrino: false, piani: 3, tinta: '#d0b6b1' };
// foto 93: balconcini in nicchia col parapetto grigio (x) e vano scala grigio chiuso coi finestrini (s)
const NICCHIA = x => bal(x - 1.3, x + 1.3, [1, 2], { d: .35, ring: 0, soletta: '#aba6a6', pieno: { h: .95, tinta: '#aba6a6' } }), SCALA = (x, s, L) => ({ tratti: [{ da: s - 1.45, a: Math.min(L, s + 1.45), y0: 0, y1: 10.2, tinta: '#b0abac' }], fori: [['vano', x, [1, 2], { l: 2.4, h: 1.7, dy: .9, prof: 1.1, tinta: '#a8a2a2' }], ['fin_vetro', x, 0, { l: 1.2, h: 1.1 }], ['finestrino', s, [1, 2], { l: 1.1, h: .55, dy: 2.4 }], ['finestrino', s, 0, { l: 1.1, h: .55, dy: 3.5 }], ['porta_vetri', s, 0, { l: 1.2, h: 2.3, tinta: '#e4e0d8' }]], balconi: [NICCHIA(x)], fasce: [fascia(s - 1, s + 1, 2.5, 2.65, '#b0abac', .7)] });
export default {
  case: {
    // le palazzine marroni all'ingresso del paese (foto 93)
    1688: palazzo({ 2: { fori: [['finestrino', [2, 6.4], [1, 2], { l: .8, h: 1 }]] }, 3: { pluviali: [[9.7, '#b59c98']] }, 4: SCALA(3, 8.3, 9.7) }, POPOLARI),
    1689: palazzo({ 1: { fori: [['finestra_tapparella', [2.4, 6], [0, 1, 2], {}]] }, 3: { tratti: [...SCALA(1.9, 7.8, 13.8).tratti], fori: [...SCALA(1.9, 7.8, 13.8).fori, ['vano', 12, [1, 2], { l: 2.6, h: 1.7, dy: .9, prof: 1.1, tinta: '#a8a2a2' }], ['fin_vetro', 12, 0, {}]], balconi: [...SCALA(1.9, 7.8, 13.8).balconi, NICCHIA(12)], fasce: SCALA(1.9, 7.8, 13.8).fasce }, 4: { fori: [['finestra_tapparella', [2, 5, 8, 11], [0, 1, 2], {}]] }, 5: { fori: [['finestra_tapparella', [2, 5.4], [0, 1, 2], {}]] } }, POPOLARI),
    1238: palazzo({ 1: { fori: [['fin_persiane', [2, 6.6], [0, 1], {}]] }, 2: { fori: [['fin_persiane', [2.4, 6], [0, 1], {}]] }, 5: { fori: [['porta_pannelli', 2.2, 0, { l: 1, h: 2.3, dy: 1.3, tinta: '#8a7a68' }], ['finestra_inferriata', 6.5, 0, { l: 1.2, h: 1.3, dy: 2.4, tinta: '#5f5a55' }], pf([1.7, 3.6], 1, 'pf_persiane'), ['fin_persiane', 6.4, 1, { l: 1.3, h: 1.6 }]], balconi: [bal(.2, 5, 1, { d: 1.2, ring: 'dritta', tinta: '#8d8a84', soletta: '#b5aa98' })], pezzi: [['panni_stesi', 2.2, { p: 1, dy: .1 }, {}], ['contatore', 5.7, 3.5, {}]], fasce: [fascia(0, 4.4, 0, 1.3, '#a89a88', 1.2)] }, 6: { fori: [['fin_persiane', 6, 1, { l: 1.2, h: 1.5 }], ['fin_persiane', 5.6, 0, { l: 1.1, h: 1.3, dy: 2.3 }]] }, 7: { fori: [['fin_persiane', [1.6, 4.2], [0, 1], {}]] } }, { ...POPOLARI, piani: 2, pt: 4.4, pi: 3.4, par: .25, tinta: '#c3b7a3', persiana: '#e4dfd4', cornicione: [2, '#a4937c'], zoccolo: T(1, '#b3a48f') }),
    // Via Lungogravina: il palazzo rosa e la villetta con le finestre ad arco (foto 20)
    166: facciata(4, '#ecc4ac', { 2: [6.4, 2, { b: { d: 1.2, tondo: .5, ...pieno('#f2dcd2', .8) }, mod: 'pf_avvolgibile' }], 6: [10, 3, { b: { d: 1.2, tondo: .5, ...pieno('#f2dcd2', .8) }, mod: 'pf_avvolgibile' }], 9: [5.4, 1, { b: { d: 1.2 }, mod: 'pf_avvolgibile' }], 10: [6.9, 2, {}], 12: [9, 3, { mod: 'finestra_tapparella' }] }, { par: 1, soletta: '#f2dcd2', tapp: '#7a4a3c', persiana: '#5a3f36', zoccolo: T(.9, '#d9c3b4') }),
  },
  // Pala Padel: parcheggio d'asfalto davanti al muro, pineta di terra rossa verso Via Colombo (foto 21, 22, 94)
  suoli: [
    // ingresso nord (foto 93): dove il gioco ha terra e' tutto asfalto; davanti alla palazzina aiuola d'erba col cordolo
    { base: 'asfalto', p: [[-31, -646], [-21.4, -640.6], [-21.6, -632.6], [-27.6, -632.6]] }, { base: 'prato', tipo: 'erba_secca', p: [[-34, -619], [-34.6, -634], [-42, -634.6], [-52, -632.6], [-42, -628], [-38, -614]] },
    { base: 'asfalto', p: [[114, -493.2], [152, -491], [172, -490], [186, -488], [186, -477], [111, -489.8]] },
    { base: 'prato', tipo: 'terra', tinta: '#e6bfa2', p: [[173, -548], [189.6, -548], [189.8, -491], [171, -491]] }
  ],
  posti: [[127, -488.6, 4], [129.8, -488.4, 4], [147, -487.4, 4], [157.5, -486.6, 4], [160.3, -486.4, 4]],
  recinti: [{ tipo: 'secco', h: 1.3, p: [[200.6, -531], [199.6, -552], [198.8, -566]], tinta: '#d9cdb8' }, { tipo: 'siepe', h: 1.8, p: [[201.4, -511], [200.7, -529.5]] },
    ...[[[-37.2, -613.6], [-41, -627.6], [-51.6, -629.4]]].flatMap(p => [{ tipo: 'intonaco', h: .85, p, tinta: '#d9d2c4', sporco: .5 }, { tipo: 'colonnine', p, sopra: .85 }])],
  alberi: [['pino_aleppo', 132, -495.2, 1.15], ['pino_aleppo', 143, -494.6, 1.2], ['pino_aleppo', 155.4, -493.2, 1.15], ['yucca', 165, -492.2, 1.4], ['yucca', 167.4, -492.6, 1.7], ['palma_bassa', 169.8, -492.4, 1.3],
    ['pino_aleppo', 187.4, -499, 1.1], ['pino_aleppo', 187, -508, 1.2], ['pino_aleppo', 187.6, -517.5, 1.15], ['pino_aleppo', 186.6, -528, 1.25], ['pino_aleppo', 187.2, -537.5, 1.1], ['pino_aleppo', 187, -546, 1.15],
    ['pino_aleppo', 180.6, -503.5, 1.05], ['pino_aleppo', 181.4, -522, 1.2], ['pino_aleppo', 180, -540, 1.1], ['ulivo', 181.4, -512.6, .9], ['ulivo', 180.4, -531.5, 1], ['cespuglio', 184, -513, 1], ['cespuglio', 183.6, -526.4, 1.2],
    ['pino_domestico', -9.4, -609.4, 1.25], ['pino_aleppo', -3, -604, 1], ['pino_aleppo', 1, -611, 1.05], ['pino_aleppo', 6, -603, 1], ['oleandro', -39.6, -628.4, 1.2], ['oleandro', -41.8, -629.8, 1.1], ['oleandro', -46, -630.8, 1.15], ['cespuglio', -44, -631.4, 1], ['cespuglio', -48.6, -631, 1.1]],
  via: { zebre: [[[-36, -630], [-18, -630], [-18, -612], [-36, -612]]], oggetti: [[[-31, -606], [-26, -606], [-26, -600], [-31, -600]], [[-39, -650], [-34, -650], [-34, -645], [-39, -645]]], muri: [[[-61, -626.4], [-52, -633], [-33, -633], [-34, -606], [-46, -588], [-52, -590]], [[-21, -611], [-1, -604], [2, -600], [-3, -584], [-9, -584], [-6, -600]], [[-18, -613], [28, -645], [28, -640], [12, -629], [-12, -610]]] },
  oggetti: [
    ['lampione_alto', -35.4, -618.6, 270], ['segnale_parcheggio', -40.6, -631.4, 330], ['segnale_precedenza', -43.4, -633.2, 200], ['palo_luce_legno', -50.4, -632.4, 0],
  ],
};
