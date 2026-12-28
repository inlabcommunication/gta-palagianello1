// Zona PA, palazzine che la carta non aveva: viste dall'alto confrontando i contorni di tutte le case del gioco con le foto aeree del 2023. Posto e forma sono veri, i piani vengono dalle ombre;
// le facciate le fa il gioco da solo finche' non arriva una foto a piedi (allora si descrivono in `case:` come le altre). Vedi indice.js e strumenti/aerea/LEGGIMI.md
import { palazzo, T } from './mani.js';
const LOCULI = palazzo({ 0: { fori: [] }, 1: { fori: [] }, 2: { fori: [] }, 3: { fori: [] }, 4: { fori: [] }, 5: { fori: [] } }, { piani: 1, tinta: '#d9d4c8', tetto: 'piano', sporco: .3, zoccolo: T(.3, '#bdb8ac') });
export default {
  // casette della carta che dall'alto non ci sono (in mezzo alla strada, nei campi, al posto delle palazzine nuove)
  via_case: [700, 701, 2193, 2194, 2199, 2200, 2631, 2638, 2816],
  nuove: {
    // fila a sud di Via Salvemini
    9880: { p: [[223.4, 144.0], [223.6, 157.6], [247.4, 157.0], [247.2, 143.4]], k: [1, 2, 1, 3], tinta: 0.04, piani: 3, pt: 3.4, pi: 3.1, par: 0.9, stile: 'anni70', zona: 'nuovo' },
    9881: { p: [[264.8, 155.6], [264.6, 143.0], [247.24, 143.4], [247.43, 156.0]], k: [2, 3, 1, 2], tinta: 0.36, piani: 3, pt: 3.4, pi: 3.1, par: 0.9, stile: 'moderno', zona: 'nuovo' },
    9882: { p: [[268.8, 155.4], [292.0, 154.8], [291.8, 142.6], [268.6, 143.2]], k: [2, 3, 3, 2], tinta: 0.7, piani: 3, pt: 3.4, pi: 3.1, par: 0.9, stile: 'anni70', zona: 'nuovo' },
    // fra i due blocchi di Via Manzoni bassa
    9883: { p: [[-67.0, 292.4], [-64.0, 303.0], [-51.0, 300.2], [-53.22, 291.25], [-61.63, 292.95], [-61.94, 291.38]], k: [3, 2, 3, 1, 1, 3], tinta: 0.2, piani: 2, pt: 3.4, pi: 3.1, par: 0.9, stile: 'moderno', zona: 'nuovo' },
    // capannone basso a sud
    9884: { p: [[129.5, 316.8], [142.8, 313.6], [140.6, 303.6], [127.5, 306.5]], k: [3, 2, 2, 3], tinta: 0.9, piani: 1, pt: 3.4, pi: 3.1, par: 0.9, stile: 'anni70', zona: 'nuovo' },
    // le tre palazzine nuove dietro Via Salvo D'Acquisto
    9885: { p: [[379.2, -125.3], [399.5, -123.4], [400.8, -133.9], [386.5, -136.9], [377.6, -137.9]], k: [2, 2, 2, 2, 2], tinta: 0.03, piani: 3, pt: 3.4, pi: 3.1, par: 0.9, stile: 'moderno', zona: 'nuovo' },
    9886: { p: [[380.3, -106.6], [393.5, -107.8], [392.7, -119.0], [379.5, -118.0]], k: [2, 2, 2, 2], tinta: 0.12, piani: 3, pt: 3.4, pi: 3.1, par: 0.9, stile: 'anni70', zona: 'nuovo' },
    9887: { p: [[390.4, -107.4], [391.0, -99.5], [392.8, -89.2], [405.0, -88.2], [403.7, -109.0]], k: [2, 2, 2, 2, 2], tinta: 0.45, piani: 3, pt: 3.4, pi: 3.1, par: 0.9, stile: 'moderno', zona: 'nuovo' },
    // il corpo lungo dietro la 9969
    9888: { p: [[329.0, -77.6], [360.6, -71.4], [363.2, -85.2], [329.61, -91.4]], k: [2, 2, 2, 1], tinta: 0.0, piani: 3, pt: 3.4, pi: 3.1, par: 0.9, stile: 'anni70', zona: 'nuovo' },
    // case a schiera di Via Martiri di Portella
    9889: { p: [[334.87, -470.24], [332.44, -459.01], [352.5, -455.4], [354.5, -467.0]], k: [1, 3, 2, 2], tinta: 0.55, piani: 3, pt: 3.4, pi: 3.1, par: 0.9, stile: 'moderno', zona: 'nuovo' },
    // corpo a L di Via Falcone
    9890: { p: [[281.9, -256.9], [281.2, -243.0], [287.6, -242.0], [288.0, -263.9], [260.2, -263.9], [260.2, -256.9], [261.44, -256.9], [261.46, -257.34], [272.24, -257.34], [272.22, -256.9]], k: [2, 1, 2, 2, 3, 2, 1, 1, 1, 2], tinta: 0.12, piani: 3, pt: 3.4, pi: 3.1, par: 0.9, stile: 'anni70', zona: 'nuovo' },
    // attaccata alla 9973, Via Matteotti
    9891: { p: [[168.6, -178.4], [168.4, -192.4], [157.4, -192.4], [157.63, -178.4]], k: [2, 2, 1, 3], tinta: 0.62, piani: 3, pt: 3.4, pi: 3.1, par: 0.9, stile: 'moderno', zona: 'nuovo' },
    // loculi nuovi del cimitero
    9892: { p: [[111.0, -680.5], [146.0, -714.0], [141.64, -718.36], [141.3, -718.04], [139.2, -720.22], [104.5, -687.0]], k: [2, 2, 2, 2, 2, 2], piani: 1, pt: 3.2, par: 0.3 }
  },
  // a est di Via Salvo D'Acquisto la carta aveva un uliveto unico: dall'alto e' terra di cantiere, gli ulivi veri stanno solo piu' in la', prima della circonvallazione
  campi: [{ c: 'ulivo', a: 0.05, p1: 6.5, p2: 6, g: .6, P: [[434.5, -167], [474.5, -158], [477.5, -124], [448, -121.5], [438, -128]] }, { c: 'ulivo', a: 0.05, p1: 5.5, p2: 6, g: .3, P: [[439.5, -121], [450, -121], [449, -90], [441, -86]] }],
  via: { campi: [[[395, -115], [413, -115], [413, -95], [395, -95]]] },
  suoli: [{ base: 'cemento', tipo: 'cemento', tinta: '#f4f1ea', p: [[249, -600], [268.6, -602.6], [270, -591], [250.6, -588]] }, { base: 'natura', tipo: 'ghiaia', tinta: '#efe3c6', su: ['natura', 'prato', 'campo', 'terra', 'orto', 'sterrato'], p: [[317, -188], [362, -186], [372, -160], [428, -168], [430, -136], [412, -134], [414, -58], [402, -58], [400, -82], [380, -82], [373, -70], [364, -70], [364, -94], [333, -100], [352, -125], [352, -157], [317, -157]] },
    { base: 'cemento', tipo: 'cemento', tinta: '#f3efe4', p: [[424, -98], [437.8, -98], [438.2, -78.4], [424.4, -78.4]] }],
  case: { 9892: LOCULI }
};
