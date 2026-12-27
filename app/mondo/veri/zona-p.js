// Zona P: Pala Padel (foto dell'utente). I campi sono il modello 'padel'; qui il contorno: ghiaia chiara con tavolini rossi e bianchi, vasi di fiori lungo il prato, pini tutt'intorno. Vedi indice.js e PROGETTO.md
export default {
  case: {},
  suoli: [
    { tipo: 'ghiaia', tinta: '#fff8ea', base: 'cemento', p: [[67, -561], [76.6, -558.6], [76.2, -533], [74.4, -505.4], [66.6, -505]] }, // il passaggio bianco a ponente dei campi (foto dall'alto 2023)
    { tipo: 'ghiaia', tinta: '#fff8ea', base: 'cemento', p: [[121.6, -562.5], [171.6, -561], [170.4, -545], [170.2, -531.4], [120.4, -531.6], [121.4, -545]] }, // lo spiazzo bianco del parcheggio
    { tipo: 'ghiaia', tinta: '#fff8ea', base: 'cemento', p: [[72, -562.5], [121.6, -562.5], [121.4, -556.6], [76.6, -558.8]] },
    { tipo: 'ghiaia', tinta: '#fff2da', base: 'cemento', p: [[73.4, -505.6], [111, -503.8], [116, -503.6], [116, -497.6], [72, -499.4]] },
    { tipo: 'sterrato', tinta: '#fff0d4', base: 'cemento', p: [[154.9, -524.4], [168.4, -523.6], [167.2, -501.2], [153.7, -502]] }, // la sabbia
    { tipo: 'ghiaia', tinta: '#f3ede2', base: 'cemento', p: [[168.4, -531.4], [171.6, -531.4], [169.4, -494.6], [153, -495.6], [153.4, -501], [167.4, -500.4]] },
    { tipo: 'ghiaia', tinta: '#f3ede2', base: 'cemento', p: [[114.6, -498.4], [153, -495.8], [153, -493.4], [114.6, -495.8]] }
  ],
  recinti: [],
  oggetti: [
    ['fila', 'fioriera', 155.4, -531.6, 166, -531.2, 5, 0],
    ...[[155, -535.2], [158.6, -533.6], [158.2, -536], [161.6, -534.4], [164.6, -533.4], [164.2, -536.2]].flatMap(([x, z], i) => [['tavolino_bar', x, z], ['sedia_bianca', x, z - 1, 180], ['sedia_bianca', x, z + 1, 0], ...(i % 2 ? [['sedia_bianca', x - 1, z, 90]] : [])]), // i tavolini bianchi davanti al chiosco
    ['ombrellone', 159.3, -533.9], ['ombrellone', 164.9, -533.6], ['cestino', 158.6, -498.6, 0]
  ],
  alberi: [
    ['fila', 'pino_aleppo', 176, -556, 173.5, -497, 9, .9],
    ['pino_aleppo', 41, -581, 1], ['pino_aleppo', 47, -582, 1.1], ['fila', 'pino_aleppo', 62, -580, 136, -579, 10, 1], ['leccio', 119.5, -566.5, 1.3], ['cespuglio', 93, -566, 1.2], ['cespuglio', 88, -569, .9], ['pino_aleppo', 152, -577, 1.1]
  ],
  via: { oggetti: [], alberi: [[[66, -590], [180, -590], [180, -489], [112, -489], [112, -500], [66, -500]]], muri: [[[68, -562], [122, -562], [122, -530], [115, -503], [68, -503]]], campi: [[[60, -566], [172, -566], [172, -496], [60, -496]]] }
};
