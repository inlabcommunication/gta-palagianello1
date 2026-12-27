// Zona D, Via Lungogravina e il ciglio della gravina (foto 17, 18, 20): vedi indice.js e PROGETTO.md
import { palazzo, pf, bal, fascia, T } from './mani.js';
const ROSA = '#f6d0b4', CHIARO = '#f8dcc6', BRUNA = '#8a5a48', giro = o => ({ d: 1.25, ring: 'dritta', tinta: BRUNA, soletta: CHIARO, sp: .3, ...o }), TETTO = giro({ tinta: '#5a524e', sp: .5, d: 1.4 });
export default {
  via_case: [166], // la palazzina rosa: il corpo alto sta indietro, davanti ci sono solo muretti bassi e la rampa
  nuove: { 9300: { p: [[-392.06, 13.6], [-390.9, 16.2], [-388.3, 18.2], [-384.1, 11.4], [-382.7, 7.2], [-385.3, -4.6], [-390.6, -.4], [-388.2, 7]], k: [2, 3, 3, 3, 3, 2, 1, 1], pt: 2.75, y: 18.3 }, 9301: { p: [[-384.9, 14.4], [-383.1, 11.4], [-385.4, 10], [-387.2, 13]], k: [3, 2, 1, 1], pt: 11.2, y: 18.3 }, 9302: { p: [[-372.1, -12.3], [-372.1, -12.2], [-372, -12.2], [-372, -12.3]], k: [2, 2, 2, 2], pt: 11.6, y: 20 } },
  case: {
    9300: palazzo({
      4: { fori: [['vano', 2.05, 0, { l: 1.5, h: 2.2, prof: .5, tinta: '#8d5a49' }], ['finestra_inferriata', [6.7, 8.8], 0, { l: .85, h: .75, dy: 1.45, cornice: 0 }], ['pf_persiane_aperte', [3.75, 6.5, 8.85], 1, {}], ['pf_vetro', [3.75, 8.9], 2, { tinta: '#5a4a48' }], ['pf_persiane_aperte', 6.5, 2, {}]], balconi: [[[0, 10.9], 1, giro({ aperto: 'sx' })], [[0, 12.1], 2, giro({ aperto: 'sx' })], [[0, 12.1], 3, { ...TETTO, aperto: 'sx' }]], pezzi: [['condizionatore', 1.3, 4.9, {}], ['condizionatore', 4.4, 1.9, {}]] },
      3: { fori: [pf([1, 3], [1, 2], 'pf_vetro', { tinta: '#7a4a3c' }), ['finestrino', 1.2, 0, {}]], balconi: [[[.4, 4.4], [1, 2], giro({ aperto: 'dx', tondo: .5 })], [[.4, 4.4], 3, { ...TETTO, aperto: 'dx', tondo: .5 }]], pluviali: [[.6, '#8a8078']] },
      2: { fori: [pf(2, [1, 2], 'pf_avvolgibile'), ['garage', 2, 0, { l: 2.4 }]], balconi: [[[0, 3.6], [1, 2], giro()], [[0, 3.6], 3, TETTO]] },
      1: { fori: [['finestra_tapparella', 1.6, [1, 2], {}]] }, 0: { fori: [['finestra_tapparella', 1.4, [1, 2], {}]] }, 5: { fori: [['finestra_tapparella', [2, 5], [0, 1, 2], {}]] },
    }, { piani: 3, pt: 2.75, pi: 3.2, par: .15, tinta: ROSA, sporco: .25, torrino: false, tetto: 'piano', cornici: 0, cornicione: 0, persiana: '#6d3d31', tapp: '#7a4a3c', ringhiera: BRUNA, soletta: CHIARO, zoccolo: 0, auto: false }),
    // l'antenna alta della villetta: un palo sottile col traliccio in cima
    9302: palazzo({ 0: { fasce: [[-.55, .65, 8.4, 8.46, { tinta: '#c9ccd0', sp: .05 }], [-.3, .4, 10.2, 10.26, { tinta: '#c9ccd0', sp: .05 }], [-.35, .45, 10.6, 10.66, { tinta: '#c9ccd0', sp: .05 }], [-.35, .45, 11, 11.06, { tinta: '#c9ccd0', sp: .05 }], [-.4, .5, 11.4, 11.46, { tinta: '#c9ccd0', sp: .05 }]] } }, { piani: 1, pt: 11.6, par: 0, tinta: '#d3d6d9', sporco: 0, torrino: false, tettoCose: 0, tetto: 'piano', cornici: 0, cornicione: 0, zoccolo: 0, auto: false }),
    // la colonna delle scale, piu' alta del tetto
    9301: palazzo({ 0: { fori: [['fin_vetro', 1.7, 0, { l: .5, h: 7.4, dy: 1.6, cornice: 0 }]], fasce: [[0, 3.5, 10.7, 11.1, { tinta: CHIARO, sp: .3 }]] }, 1: { tinta: '#f0b392', fasce: [[0, 2.7, 10.7, 11.1, { tinta: CHIARO, sp: .3 }]] } }, { piani: 1, pt: 11.2, par: 0, tinta: '#f6d3b9', sporco: .2, torrino: false, tettoCose: 0, tetto: 'piano', cornici: 0, cornicione: 0, zoccolo: 0, auto: false }),
  },
  recinti: [
    // il muretto rosa della rampa con la ringhiera sopra e il pilastrino
    { tipo: 'intonaco', h: 1.05, p: [[-368.2, -4.8], [-368.1, -7.2]], tinta: ROSA, sporco: .2 }, { tipo: 'ruggine', sopra: 1.05, p: [[-368.2, -4.8], [-368.1, -7.2]] },
    // la villetta col tetto rosso: muretto bianco a conci, pilastri con la palla, cancelletto e ringhiera di ferro scuro
    ...[[[-370.4, -7.2], [-367, -7.6], [-365, -10.4], [-365.2, -12.1]], [[-366.3, -14.2], [-366.7, -17], [-367.6, -20], [-368.4, -22.2]]].flatMap((p, i) => [{ tipo: 'intonaco', h: i ? .7 : .8, p, tinta: '#f6f2ea', cappello: 'pietra', tcappello: '#f3efe6', sporco: .1 }, { tipo: 'fumo', sopra: i ? .7 : .8, p }]),
    ...[[-365.3, -12.3], [-366.2, -14]].map(([x, z]) => ({ tipo: 'intonaco', h: 1.95, p: [[x, z], [x - .1, z - .2]], tinta: '#f6f2ea', cappello: 'pietra', tcappello: '#d8d0c2', sporco: .1 })),
    { tipo: 'scura', p: [[-365.5, -12.6], [-366.1, -13.8]] }, { tipo: 'ruggine', p: [[-368.3, -3.4], [-368.2, -4.7]] },
    // foto 95: il muretto di pietra chiara lungo lo steccato del piazzale
    { tipo: 'secco', h: .6, p: [[-249, -721.5], [-249.6, -731], [-250.2, -744.6]], tinta: '#ffffff', sporco: .1, cappello: 'pietra', tcappello: '#e3dac8' },
    // foto 17: a destra il muretto di pietra incerta che scende col vialetto, dietro la siepe del palazzo bianco
    { tipo: 'secco', h: 1, p: [[-328.6, -59.8], [-325.2, -63.4], [-321.6, -66.4]], tinta: '#ffffff', sporco: .1, cappello: 'pietra', tcappello: '#cfc9bd' },
    { tipo: 'siepe', h: 2.7, p: [[-324, -66.8], [-318.6, -70.6], [-314.6, -71.6]] },
  ],
    alberi: [
    // oltre la ringhiera (foto 17, 18): la dracena alta, le due giovani, i cespugli gialloverdi, l'albero folto a sinistra
    ['yucca', -335.6, -58.3, 2.6], ['yucca', -339.2, -50.4, 1.1], ['yucca', -339.4, -56.6, 1], ['pino_aleppo', -339, -60.2, .91], ['pino_aleppo2', -337.4, -61.8, .5], ['cespuglio', -334, -59.8, 1.5], ['cespuglio2', -332.4, -60.8, 1.6], ['cespuglio', -336.8, -57.4, 1.2], ['cespuglio', -339.6, -53, 1.7], ['cespuglio2', -341.6, -47.6, 1.8],
    ['leccio', -340.8, -52, 1.15], ['leccio2', -342, -49.8, 1.25], ['leccio', -341, -47.4, 1.1],
    // a destra l'olivastro, la dracena e i cespugli davanti alla siepe
    ['ulivo2', -327.6, -65.6, 1], ['yucca', -325, -65, 1.1], ['cespuglio', -324, -65.6, 1.2], ['cespuglio2', -326, -64.4, 1.3], ['cespuglio', -329.4, -63.6, 1.2], ['leccio', -319, -80.4, .95], ['leccio2', -322, -76, .8],
    // gli alberi scuri oltre lo steccato del piazzale del santuario (foto 95)
    ['leccio', -252.8, -731, 1.35], ['leccio2', -253.4, -735.4, 1.3], ['leccio', -252.4, -727, 1.2],
    // il giardino della villetta
    ['cespuglio2', -367.6, -8.8, 1], ['cespuglio', -366.6, -11, 1], ['cespuglio2', -366.6, -11.8, .8], ['cespuglio', -367.4, -15.2, .8], ['cespuglio', -367.6, -16.4, .8], ['cipresso', -368.6, -18, .32], ['palma_bassa', -369.6, -20.6, .5], ['agrume', -368.6, -2.4, .7], ['cespuglio', -378.6, 12, .7], ['pino_domestico', -386, 27, .75],
  ],
  suoli: [ // niente marciapiede ne' cordolo: l'asfalto arriva fino al ciglio e ai muretti
    { base: 'asfalto', p: [[-338, -46], [-337.7, -50.8], [-336.4, -53.6], [-334.6, -55.9], [-332.4, -57.9], [-329.6, -60.4], [-324, -62], [-322, -56], [-332, -46]] },
    { base: 'asfalto', p: [[-365, -10.4], [-365.3, -12.3], [-366.2, -14], [-366.7, -17], [-360, -16.4], [-360, -8], [-367, -7]] },
    { base: 'piazza', tipo: 'lastre', tinta: '#f4efe6', p: [[-372.6, 1.6], [-376, 9.6], [-382.4, 10.4], [-382.7, 7.2], [-384.6, -4], [-371, -6]] },
  ],
  via: { muri: [[[-457, -208], [-448, -208], [-448, -192], [-457, -192]], [[-372, -4], [-362, -6], [-362, -26], [-372, -26]], [[-330, -58], [-318, -72], [-312, -66], [-324, -56]]], // niente muretti davanti all'imbocco del ponte vecchio
    alberi: [[[-345, -46], [-337, -46], [-334, -55], [-326, -61], [-312, -70], [-312, -84], [-330, -70], [-345, -62]], [[-388, 28], [-388, -24], [-364, -24], [-364, 14], [-376, 28]]], oggetti: [[[-388, 22], [-388, -24], [-363, -24], [-363, 14]]] },
};
