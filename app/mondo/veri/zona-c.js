// Zona C: Piazza Vittorio Emanuele, piazza della locomotiva, Via Roma. Vedi indice.js e PROGETTO.md
export default {
  nuove: {
    // casa 442 della carta = terrazza bassa; il palazzo e la casetta dietro sono questi due corpi
    9200: { p: [[-233.2, -236.7], [-232.2, -229], [-231.8, -225.4], [-224.05, -226.48], [-225.66, -237.8]], k: [1, 1, 2, 3, 0], y: 32, pt: 5.8, pi: 4.4, piani: 2, par: 1.5 },
    9201: { p: [[-228.7, -222.5], [-223.2, -220.8], [-218.76, -221.2], [-219.26, -226.74], [-224.05, -226.54], [-231.8, -225.4], [-232, -224.6]], k: [0, 0, 3, 3, 0, 0, 0], y: 31.6, pt: 4.2, par: .3 },
  },
  case: {
    // la terrazza de La Veneziana: muretto di pietra chiara e ringhiera di tubo grigio
    442: { piani: 1, pt: .9, par: 0, muro: 'lastre', tinta: '#e6dcc8', sporco: .4, zoccolo: 0, cornicione: 0, cornici: 0, marca: 0, tettoCose: 0, auto: false, muri: Object.fromEntries([[9, 4.3], [10, 2.25], [11, 4.3], [12, 4.2]].map(([j, L]) => [j, { fasce: [[0, L, .84, .96, { tinta: '#efe7d8', sp: .06 }]], pezzi: Array.from({ length: Math.round(L) }, (_, i, n = Math.round(L)) => ['ring_dritta', +(L * (i + .5) / n).toFixed(2), .9, { l: +(L / n).toFixed(2), z: -.1, tinta: '#8d8f8c' }]) }])) },
    886: { piani: 2, pt: 5, pi: 3.6, par: .9, muro: 'intonaco', tinta: '#dfdad0', sporco: .5, cornici: 0, marca: 0, zoccolo: 0, torrino: false, auto: false, muri: { 2: { fori: [['garage', 4.6, 0, { l: 2.4, h: 2.6, tinta: '#4a4c4e' }], ['finestrino', 2.5, 0, { l: .7, h: .9, dy: 2.5 }]], fasce: [[1.2, 1.75, 2.1, 3, { tinta: '#3f8a56', sp: .06 }]], pluviali: [[.4, '#b9b5ac']] }, 3: { fori: [['finestrino', 2, 1, {}]], pezzi: [['condizionatore', 3.4, 4.2, {}]] } } }, 
    1428: { piani: 2, pt: 4.4, pi: 3.6, par: .6 },
    // il palazzo rosa a fasce bordo' dall'altra parte del parco
  },
  // --- la piazza della locomotiva e il parco, dalle foto dell'utente: da nord a sud passeggio chiaro, gradino, cubetti grigi, cordolo chiaro, pista ocra, prato col vialetto a curve
  suoli: [
    { tipo: 'lastre', tinta: '#efebe2', su: ['piazza'], p: [[-207, -234], [-28, -234], [-28, -204], [-207, -204]] },
    // Via Roma davanti al Mixo' e' asfaltata, col marciapiede di mattoncini rossastri; la salita sotto l'arco dell'orologio e' di pietra chiara
    { base: 'asfalto', p: [[-216.6, -235.6], [-214, -235.1], [-207.5, -235.2], [-194.6, -235], [-170.8, -234.1], [-158.4, -234.2], [-158.4, -227.2], [-170.8, -227.1], [-194.6, -228.1], [-207.4, -228.3], [-210, -226.5], [-217, -226.5]] },
    { tipo: 'masselli', tinta: '#cf9a8c', su: ['marciapiede'], p: [[-192.4, -238.6], [-172.6, -238.6], [-172.6, -234], [-192.4, -234.6]] },
    { base: 'asfalto', p: [[-158.4, -234.2], [-124.2, -234.8], [-124.2, -230.8], [-126.8, -228.8], [-129.1, -227.4], [-140, -226.2], [-158.4, -227.2]] },
    { base: 'terra', p: [[-204.4, -202], [-203.6, -190.4], [-196, -190], [-194, -196], [-198, -202]] },
    { base: 'basole', p: [[-212.4, -371.7], [-209.2, -371.7], [-209.2, -365], [-212.4, -365]] },
    { tipo: 'cubetti', tinta: '#dcdbd8', su: ['piazza'], p: [[-203, -218.6], [-28, -222], [-28, -210.4], [-203, -207]] },
    { tipo: 'masselli', tinta: '#d8b496', su: ['vialetto'], p: [[-206, -208], [78, -213], [78, -206], [-206, -200.8]] },
    { base: 'prato', tipo: 'prato', p: [[-207, -202.2], [-161, -202.6], [-161, -186.2], [-207, -181]] },
    { base: 'vialetto', tipo: 'masselli', tinta: '#cdbfae', p: [[-206, -190.2], [-196, -189.3], [-184, -188.4], [-172, -188.2], [-160.6, -189.4], [-160.6, -186.6], [-172, -185.8], [-184, -186], [-196, -186.9], [-206, -187.8]] },
    { tipo: 'masselli', tinta: '#cdbfae', su: ['vialetto'], p: [[-161, -200.6], [78, -205.8], [78, -170], [-161, -170]] },
  ],
  // il gradone di pietra chiara che separa la piazza alta dai cubetti e scende verso est (foto 12); le fioriere quadrate di cemento bianco sotto gli alberi; masso con la targa, pilastro e cancellata all'ingresso del parco (foto 62)
  recinti: [
    { tipo: 'intonaco', h: .42, p: [[-196, -216.6], [-184, -216.4]], tinta: '#cfc3ae', cappello: 'pietra' }, { tipo: 'intonaco', h: .42, p: [[-180.6, -216.4], [-177.9, -216.6], [-173.6, -217.3], [-169.4, -218.4]], tinta: '#cfc3ae', cappello: 'pietra' }, { tipo: 'intonaco', h: .24, p: [[-167, -219.3], [-164, -220.8], [-161, -222.4]], tinta: '#cfc3ae', cappello: 'pietra' },
    ...[[-165.6, -224], [-163, -224.2], [-159, -224.6], [-156.6, -224.4], [-153.6, -224.4]].map(([x, z]) => ({ tipo: 'intonaco', h: .75, p: [[x - .45, z], [x + .45, z]], tinta: '#eae5da' })),
    { tipo: 'tufo', h: .95, p: [[-203.75, -199.3], [-203.3, -198.95]], tinta: '#e6d2b4' }, { tipo: 'intonaco', h: 2.5, p: [[-203.1, -189.2], [-202.9, -188.7]], tinta: '#dcdad4' },
  ],
  // via le cose messe in automatico: pini in fila, muretti, lampioni antichi, panchine di legno
  via: {
    alberi: [[[-207, -233], [-26, -233], [-26, -176], [-207, -176]]],
    oggetti: [[[-207, -233], [-26, -233], [-26, -176], [-207, -176]]],
    muri: [[[-212, -207], [78, -212], [78, -184], [-60, -182.5], [-212, -181.5]]],
  },
  oggetti: [
    // lampioni bianchi curvi: due file sul passeggio, una nel parco
    ['fila', 'lampione_curvo', -198, -207.9, -32, -211.2, 9, 0], ['lampione_curvo', -190.2, -224.4, 180], ['lampione_curvo', -162.6, -223.6, 180], ['lampione_curvo', -144, -222.4, 180], ['lampione_curvo', -128, -220.8, 180], ['fila', 'lampione_curvo', -88, -221.6, -34, -222.6, 3, 180],
    ['fila', 'lampione_curvo', -170, -184.6, -50, -186, 6, 0],
    // panche bianche di pietra lungo il gradino e fra i lampioni
    ['fila', 'panca_pietra_lunga', -197, -224.6, -191, -224.6, 2, 180], ['panca_pietra_lunga', -137.4, -215.4, 0], ['panca_pietra_lunga', -146.8, -213.6, 0], ['panca_pietra_lunga', -157, -213.8, 0], ['fila', 'panca_pietra_lunga', -84, -221.4, -74, -221.6, 2, 180], ['fila', 'panchina_pietra', -146, -209, -42.4, -211, 6, 0],
    ['cestino', -201.9, -206.9, 0], ['cestino', -134.3, -217.1, 0], ['cestino', -80, -221, 0], ['palo_luce_legno', -105, -219.2, 0],
    ['fontanella', -118, -214.6, 0], ['altalena', -106, -190.5, 0], ['scivolo', -100, -193, 90],
  ],
  alberi: [['ulivo_antico', -200.6, -197.1, 1.15], 
    // alberelli tondi: lungo la strada, e in fila fra la pista e il prato
    // i lecci scuri e irregolari fra Via Roma e la piazza (foto 12, 63 e 66)
    ['leccio', -186.6, -221.6, .95], ['leccio', -182.6, -222.6, .72], ['leccio2', -175.4, -225.9, .62], ['leccio2', -169, -226.4, .58], ['leccio', -164.2, -225.6, .78], ['leccio2', -160.4, -226, .62], ['leccio', -156.2, -225.8, .68], ['leccio2', -152, -225.8, .72], ['leccio', -148.2, -216.6, .85], ['leccio2', -141.4, -216, .7], ['leccio', -132.2, -215.8, .62],
    ['fila', 'arancio', -170, -200.6, -44, -203, 17, 1.05], ['fila', 'palla', -156, -196.6, -52, -199, 9, .8],
    // i pini grandi dietro la locomotiva, il cedro e le palme
    ['pino_domestico', -178, -180.4, 1.1], ['pino_domestico', -168.5, -181.2, 1.3], ['pino_domestico', -158, -180.2, 1], ['pino_aleppo', -150, -181.6, 1.1], ['palma_bassa', -165.6, -189.4, .65], ['conifera', -74, -181, 1.25], ['pino_domestico', -118, -181, .9], ['palma', -96, -183, .7],
    ['palma', -129.5, -219.4, .85], ['washingtonia', -93.5, -220.6, .8], ['washingtonia', -90.5, -224.6, .7],
  ]
};
