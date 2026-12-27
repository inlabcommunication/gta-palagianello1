// Zona H: la Masseria Sacramento e la sua campagna. Formato in indice.js e PROGETTO.md
export default {
  via_case: [3176], // la casetta di campagna sulla strada bianca della Masseria: sulla carta lo spigolo sta in mezzo alla strada e le auto ci sbattevano
  nuove: { 9700: { p: [[634.64, 2178.22], [628.1, 2182.84], [632.56, 2189.2], [639.1, 2184.6]], k: [2, 2, 2, 2], piani: 1, pt: 3.58, tetto: 'coppi', stile: 'antico', zona: 'campagna' } }, // la stessa, 4 metri e mezzo piu' in la', nel campo
  // la strada di campagna verso sud (foto 32): muretto a secco e campo giallo a destra, muro vecchio di blocchi grigi, varco e casetta rossa a sinistra; niente marciapiede
  recinti: [
    { tipo: 'secco', h: 1, p: [[-79.2, 441.6], [-73.1, 471.6], [-66.4, 501.2], [-52.8, 562]], tinta: '#d3cabb', sporco: .5 },
    { tipo: 'tufo', h: 2.5, p: [[-72.4, 439.4], [-65.2, 473.4], [-59, 474.4]], tinta: '#93a2c4', sporco: 1 },
    { tipo: 'intonaco', h: 2.2, p: [[-54, 481.2], [-62.6, 481.2], [-61.6, 487.4]], tinta: '#d9704c', sporco: .6, cappello: 'pietra' },
    { tipo: 'intonaco', h: 1.9, p: [[-61.6, 487.4], [-57, 508.4], [-46, 557]], tinta: '#bdb6a8', sporco: 1 },
  ],
  suoli: [
    { base: 'prato', tipo: 'erba_secca', tinta: '#fff0c8', su: ['marciapiede', 'natura', 'prato', 'campo', 'orto', 'terra'], p: [[-190, 432], [-79.8, 425], [-46, 580], [-60, 640], [-190, 620]] },
    { base: 'prato', tipo: 'terra', su: ['marciapiede', 'natura', 'prato', 'campo'], p: [[-77, 425], [-68, 425], [-38, 580], [-44, 580]] }, { base: 'asfalto', su: ['marciapiede', 'natura', 'prato'], p: [[-68, 473.8], [-59.8, 474.5], [-59.8, 480.8], [-66, 480.8]] },
  ],
  alberi: [['leccio', -58.4, 477.8, 1.35], ['ulivo', -75.6, 479.6, 1], ['ulivo', -75.4, 487, 1.15], ['ulivo', -73.4, 493.5, 1.05], ['ulivo', -72, 503, 1.1], ['ulivo', -78, 498, 1.2], ['cipresso', -66, 522, .8], ['erba_alta', -72.2, 473, 1], ['erba_alta', -70.6, 480, 1.1], ['erba_alta', -69.2, 486, 1], ['erba_alta', -67.6, 493, 1.1], ['erba_alta', -66, 500, 1], ['erba_ciuffo', -71.6, 476, 1.2], ['erba_alta', -65.2, 470, .8]],
  oggetti: [['palo_luce_legno', -72.4, 477, 0], ['centralina', -72, 478.6, 80], ['palo_luce_legno', -63.6, 516, 0]],
  via: { oggetti: [[[-76, 440], [-56, 440], [-46, 530], [-62, 530]]], muri: [[[-100, 426], [-20, 426], [-20, 545], [-88, 545]]], alberi: [[[-88, 440], [-54, 440], [-40, 540], [-84, 540]], [[634.8, 2175.6], [626.6, 2182.4], [632.3, 2191.6], [641.6, 2185]]] }, // niente aranci dentro i muri
  case: {},
};
