// Zona DH, i tavolini all'aperto e le verande dalle foto dell'utente: piazza all'inizio di Corso Repubblica, pedana davanti al Mixo', Fashion Cafe', Bar Nami'. I pezzi stanno in strumenti/blender/arredo_terrazza.mjs; vedi indice.js e PROGETTO.md
const tavolo = (x, z, t, s) => [[t, x, z, 0], [s, x - .74, z, 90], [s, x + .74, z, 270]];
const lungo = (x, z, t, s) => [[t, x, z, 0], [s, x, z - .74, 0], [s, x, z + .74, 180]];
export default {
  suoli: [
    // il gradino chiaro su cui poggia la veranda del Fashion Cafe'
    { base: 'marciapiede', tipo: 'lastre', tinta: '#e9dcc6', p: [[-91.8, -240.4], [-89.4, -240.4], [-89.4, -234.7], [-85, -234.4], [-85, -233], [-91.8, -233.3]] },
  ],
  via: { oggetti: [[[-227.4, -263], [-214.6, -263], [-214.6, -243.4], [-227.4, -243.4]], [[-105, -246], [-98.5, -246], [-98.5, -239.5], [-105, -239.5]], [[-193, -227], [-174, -227], [-174, -221], [-193, -221]]] },
  oggetti: [
    // inizio di Corso Repubblica: i tavolini dell'Aleph, tutti davanti alla sua vetrina: la pergola bianca contro la casa, tavoli neri e sedie ocra verso il corso, vasi coi banani, barile; la Sala Slot e la pizzeria restano libere
    ['pergola_bianca', -223.9, -248.3, 98],
    ...[-247.2, -249.4].flatMap((z, i) => [...lungo(-224.6 + i * .3, z, 'tavolo_nero', 'sedia_bianca'), ...lungo(-222.9 + i * .3, z, 'tavolo_nero', 'sedia_ocra')]),
    ...[-246.2, -249.6].flatMap(z => lungo(-220.6, z, 'tavolo_nero', 'sedia_ocra')),
    ['tavolo_alto_nero', -220.6, -252, 0], ['sgabello_nero', -220.6, -251.4, 0], ['sgabello_nero', -220.6, -252.6, 0],
    ['vaso_bianco_grande', -220.8, -244.6, 0], ['vaso_nero_alto', -220.6, -247.9, 0], ['vaso_bianco_grande', -220.9, -253.6, 0], ['barile_nero', -221, -250.8, 0],
    ['lampione_tre_lanterne', -221.5, -247.6, 0], ['lampione_tre_lanterne', -221.5, -261.6, 0],
    // davanti al Mixo': pedana col telaio bruno, lampione a tre lanterne; all'angolo le palline e la macchinina a gettoni
    ['gazebo_bruno', -181, -223.9, 0], ['vaso_nero_alto', -185.3, -224.8, 0], ['vaso_nero_alto', -176.7, -224.8, 0], ['lampione_tre_lanterne', -190.6, -225.4, 0],
    ['distributore_palline', -190.9, -236.9, 180], ['distributore_palline', -190.3, -236.9, 180], ['macchinina_gettoni', -188.2, -236.6, 95],
    // Fashion Cafe': la veranda sull'angolo (origine nello spigolo della casa); di la' da Via Tateo il prato finto coi tavoli bianchi
    ['veranda_fashion', -89.74, -234.55, 182.6], ['tappeto_verde', -101.6, -241.4, 0], ['ombrellone_grande', -101.6, -241.4, 0], ...lungo(-102.9, -241.4, 'tavolo_tondo', 'sedia_bianca'), ...lungo(-100.3, -241.4, 'tavolo_tondo', 'sedia_bianca'),
    ['veranda_nami', 20, -232.02, 183.3],
  ],
  alberi: [['banano', -220.8, -244.6, .62], ['banano', -220.9, -253.6, .55]],
};
