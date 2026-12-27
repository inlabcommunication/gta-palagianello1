// Zona G: ingresso nord, Pala Padel visto dalle strade, Via Colombo (foto 20, 21, 22, 93, 94). Vedi indice.js e PROGETTO.md
import { palazzo, bal, pf, pieno, facciata, fascia, T, NERO } from './mani.js';
const POPOLARI = { pt: 4.2, pi: 3, par: .9, sporco: .5, cornicione: .8, ringhiera: '#7a746c', tapp: '#8a7a68', zoccolo: T(.6, '#b09a96'), torrino: false, piani: 3, tinta: '#d0b6b1' };
// foto 93: balconcini in nicchia col parapetto grigio (x) e vano scala grigio chiuso coi finestrini (s)
const NICCHIA = x => bal(x - 1.3, x + 1.3, [1, 2], { d: .35, ring: 0, soletta: '#aba6a6', pieno: { h: .95, tinta: '#aba6a6' } }), SCALA = (x, s, L) => ({ tratti: [{ da: s - 1.45, a: Math.min(L, s + 1.45), y0: 0, y1: 10.2, tinta: '#b0abac' }], fori: [['vano', x, [1, 2], { l: 2.4, h: 1.7, dy: .9, prof: 1.1, tinta: '#a8a2a2' }], ['fin_vetro', x, 0, { l: 1.2, h: 1.1 }], ['finestrino', s, [1, 2], { l: 1.1, h: .55, dy: 2.4 }], ['finestrino', s, 0, { l: 1.1, h: .55, dy: 3.5 }], ['porta_vetri', s, 0, { l: 1.2, h: 2.3, tinta: '#e4e0d8' }]], balconi: [NICCHIA(x)], fasce: [fascia(s - 1, s + 1, 2.5, 2.65, '#b0abac', .7)] });
// righe bianche per terra: strisce sottili da un punto all'altro (campo da basket della parrocchia, dalla foto dall'alto)
const RIGHE = (P, l = .05) => P.slice(1).map((b, i) => { const a = P[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L * l, nz = (b[0] - a[0]) / L * l; return { base: 'cemento', tipo: 'lastre', p: [[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]].map(q => q.map(v => +v.toFixed(2))) }; });
const ARCO3 = (x, z, r, s) => Array.from({ length: 11 }, (_, i) => { const a = Math.PI * i / 10; return [x + s * r * Math.sin(a), z - r * .98 * Math.cos(a)]; });
export default {
  via_case: [2068, 2069, 2070, 2071, 2072, 2073, 2074, 2075, 2076], // dietro la chiesa: al posto di quattro case c'e' il campo da basket, le altre cinque sono un corpo solo, lungo e bianco (foto 90 e foto dall'alto)
  nuove: { 9990: { p: [[69.4, -533.8], [29.6, -535.5], [29.1, -527], [69, -525]], k: [2, 2, 2, 2], piani: 2, pt: 3.5, pi: 3.2 } },
  case: {
    9990: palazzo({ 2: { fori: [['fin_vetro', [2, 4.6, 8.6, 11.2, 15.2, 17.8, 21.8, 24.4, 28.4, 31, 35, 37.6], [0, 1], { l: .75, h: 1.45, tinta: '#8a817c' }]] }, 1: { fori: [['fin_vetro', [2.4, 6], [0, 1], { l: .75, h: 1.45, tinta: '#8a817c' }]] }, 3: { fori: [['fin_vetro', [2.4, 6], [0, 1], { l: .75, h: 1.45, tinta: '#8a817c' }]] }, 0: { fori: [['fin_vetro', [4, 10, 16, 22, 28, 34], [0, 1], { l: .75, h: 1.45, tinta: '#8a817c' }]] } }, { cornici: 0, marca: 0, cornicione: 0, cantonali: 0, sporco: .1, torrino: false, auto: false, piani: 2, pt: 3.5, pi: 3.2, par: .7, tinta: '#fbf9f4', zoccolo: 0 }),
    // le palazzine marroni all'ingresso del paese (foto 93)
    1688: palazzo({ 2: { fori: [['finestrino', [2, 6.4], [1, 2], { l: .8, h: 1 }]] }, 3: { pluviali: [[9.7, '#b59c98']] }, 4: SCALA(3, 8.3, 9.7) }, POPOLARI),
    1689: palazzo({ 1: { fori: [['finestra_tapparella', [2.4, 6], [0, 1, 2], {}]] }, 3: { tratti: [...SCALA(1.9, 7.8, 13.8).tratti], fori: [...SCALA(1.9, 7.8, 13.8).fori, ['vano', 12, [1, 2], { l: 2.6, h: 1.7, dy: .9, prof: 1.1, tinta: '#a8a2a2' }], ['fin_vetro', 12, 0, {}]], balconi: [...SCALA(1.9, 7.8, 13.8).balconi, NICCHIA(12)], fasce: SCALA(1.9, 7.8, 13.8).fasce }, 4: { fori: [['finestra_tapparella', [2, 5, 8, 11], [0, 1, 2], {}]] }, 5: { fori: [['finestra_tapparella', [2, 5.4], [0, 1, 2], {}]] } }, POPOLARI),
    1238: palazzo({ 1: { fori: [['fin_persiane', [2, 6.6], [0, 1], {}]] }, 2: { fori: [['fin_persiane', [2.4, 6], [0, 1], {}]] }, 5: { fori: [['porta_pannelli', 2.2, 0, { l: 1, h: 2.3, dy: 1.3, tinta: '#8a7a68' }], ['finestra_inferriata', 6.5, 0, { l: 1.2, h: 1.3, dy: 2.4, tinta: '#5f5a55' }], pf([1.7, 3.6], 1, 'pf_persiane'), ['fin_persiane', 6.4, 1, { l: 1.3, h: 1.6 }]], balconi: [bal(.2, 5, 1, { d: 1.2, ring: 'dritta', tinta: '#8d8a84', soletta: '#b5aa98' })], pezzi: [['panni_stesi', 2.2, { p: 1, dy: .1 }, {}], ['contatore', 5.7, 3.5, {}]], fasce: [fascia(0, 4.4, 0, 1.3, '#a89a88', 1.2)] }, 6: { fori: [['fin_persiane', 6, 1, { l: 1.2, h: 1.5 }], ['fin_persiane', 5.6, 0, { l: 1.1, h: 1.3, dy: 2.3 }]] }, 7: { fori: [['fin_persiane', [1.6, 4.2], [0, 1], {}]] } }, { ...POPOLARI, piani: 2, pt: 4.4, pi: 3.4, par: .25, tinta: '#c3b7a3', persiana: '#e4dfd4', cornicione: [2, '#a4937c'], zoccolo: T(1, '#b3a48f') }),
  },
  // Pala Padel: parcheggio d'asfalto davanti al muro, pineta di terra rossa verso Via Colombo (foto 21, 22, 94)
  suoli: [
    // campo da basket e parcheggio della parrocchia, al posto di quattro case che non ci sono piu' (foto dall'alto)
    { base: 'cemento', tipo: 'cemento', tinta: '#d8d4cc', p: [[29.3, -526.8], [69, -524.8], [68.4, -497.6], [60.4, -498.2], [37.4, -499.8], [29.3, -500.4]] },
    ...RIGHE([[38.3, -518.6], [60.6, -516.8], [59.8, -504], [37.2, -505.2], [38.3, -518.6]]), ...RIGHE([[49.4, -517.7], [48.6, -504.6]]), ...RIGHE(ARCO3(38, -511.7, 6.3, 1)), ...RIGHE(ARCO3(60, -510.5, 6.3, -1)),
    ...RIGHE([[38.1, -515], [44.4, -513], [44.2, -510], [37.7, -508.6]]), ...RIGHE([[60.3, -513.6], [53.9, -512.2], [53.8, -509.4], [60, -507.6]]),
    // davanti alla scalinata della chiesa: asfalto a filo della strada (foto 90, 91)
    { base: 'asfalto', p: [[-12.9, -505.8], [-3.4, -505.8], [2.4, -503], [2.4, -500.6], [-20, -502], [-19.8, -503.4]] },
    { base: 'marciapiede', tipo: 'marciapiede', p: [[2.4, -503], [29.2, -502], [29.2, -499.6], [2.4, -500.8]] },
    // Pala Padel: aiuola di terra e aghi davanti al muro bianco (foto 21)
    { base: 'prato', tipo: 'terra', tinta: '#dcd8ce', p: [[112, -493.8], [144, -492.5], [170.8, -491.1], [170.8, -488.6], [156, -489.2], [112, -491.6]] },
    // ingresso nord (foto 93): dove il gioco ha terra e' tutto asfalto; davanti alla palazzina aiuola d'erba col cordolo
    { base: 'asfalto', p: [[-31, -646], [-21.4, -640.6], [-21.6, -632.6], [-27.6, -632.6]] }, { base: 'prato', tipo: 'erba_secca', p: [[-34, -619], [-34.6, -634], [-42, -634.6], [-52, -632.6], [-42, -628], [-38, -614]] },
    { base: 'asfalto', p: [[112, -491.5], [156, -489.1], [170.9, -488.5], [170.9, -490.1], [186, -488], [186, -473.6], [111, -486.4]] },
    { base: 'prato', tipo: 'terra', tinta: '#dcdcd6', p: [[173, -548], [189.6, -548], [189.8, -491], [171, -491]] }
  ],
  posti: [[39.9, -502.6, 2], [42.2, -502.6, 182], [47, -502.2, 2], [52.2, -502, 182], [57.2, -501.6, 2], [34, -517, 5], [127, -488.6, 4], [129.8, -488.4, 4], [147, -487.4, 4], [157.5, -486.6, 4], [160.3, -486.4, 4]],
  recinti: [{ tipo: 'secco', h: 1.3, p: [[200.6, -531], [199.6, -552], [198.8, -566]], tinta: '#d9cdb8' }, { tipo: 'tufo', h: 1.1, p: [[201.5, -511], [200.7, -529.8]], tinta: '#f4ead2', cappello: 'pietra' }, { tipo: 'siepe', h: 2, p: [[202.1, -511], [201.3, -528.4]] }, { tipo: 'intonaco', h: 2.2, p: [[200.7, -528.4], [200.7, -530.2]], tinta: '#e9dfcc', cappello: 'pietra' },
    { tipo: 'intonaco', h: 1.9, p: [[112, -494], [144, -492.7], [170.8, -491.3]], tinta: '#f6f3ec', sporco: .9 },
    { tipo: 'intonaco', h: .5, p: [[37.4, -499.9], [60.4, -497.9]], tinta: '#ded8cc', sporco: .5 },
    ...[[[-37.2, -613.6], [-41, -627.6], [-51.6, -629.4]]].flatMap(p => [{ tipo: 'intonaco', h: .85, p, tinta: '#d9d2c4', sporco: .5 }, { tipo: 'colonnine', p, sopra: .85 }])],
  alberi: [['pino_aleppo', 131, -491.4, 1.1], ['pino_aleppo', 143.8, -490.9, 1.1], ['pino_aleppo', 154.4, -490.3, 1.05], ['pino_aleppo', 120, -492, 1.05], ['pino_aleppo', 164.8, -489.8, 1], ['yucca', 158.4, -490, 1.8], ['yucca', 159.6, -489.7, 2.2], ['yucca', 160.8, -490, 2], ['yucca', 162.2, -489.6, 2.3], ['yucca', 163.4, -489.9, 2], ['palma_bassa', 167.4, -489.8, .8],
    // davanti alla chiesa: cespugli e ulivi nelle aiuole sopra i muri (il modello sta 2 m sopra la strada: le piante partono da sotto)
    ['leccio', -2.6, -506.6, .62], ['ulivo2', -.9, -508, 1.2], ['leccio', .3, -506.8, .62], ['leccio', 3.1, -504.1, .62], ['fila', 'leccio2', 6, -504.1, 24, -503.3, 9, .5], ['leccio', 26.8, -503, .62],
    ['leccio', -14.2, -508.2, .62], ['ulivo1', -15.8, -508.2, 1.1], ['leccio', -17.4, -508.8, .62], ['leccio', -17.4, -506, .62],
    // orti con gli ulivi oltre il muretto a secco (foto 22), falso pepe e cespugli nella pineta (foto 94)
    ['ulivo', 204.6, -534, 1.15], ['ulivo', 206, -540.6, 1.2], ['ulivo', 204.2, -548, 1.1], ['ulivo', 206.8, -555, 1.2], ['ulivo', 210, -546, 1.2], ['ulivo', 204, -563, 1.1], ['falso_pepe', 182.4, -520.6, 1.05], ['falso_pepe', 180, -510, .8], ['cespuglio', 186.4, -527.6, 1.1],
    ['pino_aleppo', 187.4, -499, 1.1], ['pino_aleppo', 187, -508, 1.2], ['pino_aleppo', 188, -518.6, 1.15], ['pino_aleppo', 186.4, -526.4, 1.25], ['pino_aleppo', 188, -533, 1.05], ['pino_aleppo', 187.6, -540, 1.1], ['pino_aleppo', 187, -546, 1.15],
    ['pino_aleppo', 180.6, -503.5, 1.05], ['pino_aleppo', 181.4, -522, 1.2], ['pino_aleppo', 180, -540, 1.1], ['ulivo', 181.4, -512.6, .9], ['ulivo', 180.4, -531.5, 1], ['cespuglio', 184, -513, 1], ['cespuglio', 183.6, -526.4, 1.2],
    ['pino_domestico', -9.4, -609.4, 1.25], ['pino_aleppo', -3, -604, 1], ['pino_aleppo', 1, -611, 1.05], ['pino_aleppo', 6, -603, 1], ['oleandro', -39.6, -628.4, 1.2], ['oleandro', -41.8, -629.8, 1.1], ['oleandro', -46, -630.8, 1.15], ['cespuglio', -44, -631.4, 1], ['cespuglio', -48.6, -631, 1.1]],
  via: { alberi: [[[29, -526], [70, -526], [70, -498], [29, -498]], [[-22, -512], [29, -512], [29, -500], [-22, -500]]], zebre: [[[-22, -507], [-8, -507], [-8, -488], [-22, -488]], [[-8, -506], [40, -504], [40, -486], [-8, -486]], [[-36, -630], [-18, -630], [-18, -612], [-36, -612]]], oggetti: [[[188, -575], [203, -575], [203, -495], [188, -495]], [[-22, -506], [70, -506], [70, -489], [-22, -496]], [[-31, -606], [-26, -606], [-26, -600], [-31, -600]], [[-39, -650], [-34, -650], [-34, -645], [-39, -645]]], muri: [[[108, -499], [173, -496], [173, -489], [108, -490]], [[28, -522], [71, -522], [71, -496], [28, -499]], [[199, -531], [204, -531], [204, -508], [199, -508]], [[-22, -512], [6, -512], [6, -500.6], [-22, -502.4]], [[-61, -626.4], [-52, -633], [-33, -633], [-34, -606], [-46, -588], [-52, -590]], [[-21, -611], [-1, -604], [2, -600], [-3, -584], [-9, -584], [-6, -600]], [[-18, -613], [28, -645], [28, -640], [12, -629], [-12, -610]]] },
  oggetti: [
    ['lampione_alto', 28.6, -500.8, 0], ['lampione_alto', -20.6, -502.8, 0], ['segnale_parcheggio', 142.4, -485.8, 180], ['lampione_alto', 141, -486.2, 0], ['lampione_alto', 190.7, -531, 90], ['lampione_alto', 190, -556, 90], ['palo_luce_legno', 199.3, -531.2, 0], ['palo_luce_legno', 198.6, -556, 0], ['palo_luce_legno', 197.4, -580, 0],
    ['lampione_alto', -35.4, -618.6, 270], ['segnale_parcheggio', -40.6, -631.4, 330], ['segnale_precedenza', -43.4, -633.2, 200], ['palo_luce_legno', -50.4, -632.4, 0],
  ],
};
