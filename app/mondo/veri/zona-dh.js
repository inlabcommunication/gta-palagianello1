// Zona DH, i tavolini all'aperto e le verande dalle foto dell'utente: piazza all'inizio di Corso Repubblica, pedana davanti al Mixo', Fashion Cafe', Bar Nami'. I pezzi stanno in strumenti/blender/arredo_terrazza.mjs; vedi indice.js e PROGETTO.md
const tavolo = (x, z, t, s) => [[t, x, z, 0], [s, x - .74, z, 90], [s, x + .74, z, 270]];
const lungo = (x, z, t, s) => [[t, x, z, 0], [s, x, z - .74, 0], [s, x, z + .74, 180]], largo = (x, z, t, s) => [[t, x, z, 0], [s, x - .74, z, 270], [s, x + .74, z, 90]];
export default {
  suoli: [
    // il gradino chiaro su cui poggia la veranda del Fashion Cafe'
    { base: 'marciapiede', tipo: 'lastre', tinta: '#e9dcc6', p: [[-91.8, -240.4], [-89.4, -240.4], [-89.4, -234.7], [-85, -234.4], [-85, -233], [-91.8, -233.3]] },
  ],
  via: { oggetti: [[[-227.4, -270], [-214.6, -270], [-214.6, -243.4], [-227.4, -243.4]], [[-93.8, -245.8], [-89.4, -245.8], [-89.4, -240.8], [-93.8, -240.8]], [[-193, -227], [-174, -227], [-174, -221], [-193, -221]]] },
  oggetti: [
    // inizio di Corso Repubblica (foto 8, 9, 6706): due pergole bianche contro le case dell'Aleph coi tavolini chiari sotto, tavoli neri e sedie ocra verso il corso, vasi antracite, vaso bianco col banano, bidone nero
    ['pergola_bianca', -225.2, -246.4, 98], ['pergola_bianca', -225.8, -250.7, 98],
    ...[[-225.2, -243.3], [-224.7, -248.2], [-226, -251.4]].flatMap(([x, z]) => lungo(x, z, 'tavolino_bar', 'sedia_bianca')),
    ...[[-222.1, -247.2], [-221, -249.7], [-221.4, -252.3], [-219.6, -251.4], [-219.4, -254], [-221.3, -255], [-219.3, -256.6]].flatMap(([x, z]) => lungo(x, z, 'tavolo_nero', 'sedia_ocra')),
    ['tavolo_alto_nero', -222.5, -244.7, 0], ['sgabello_nero', -223.1, -244.5, 0], ['sgabello_nero', -221.9, -244.5, 0],
    ['vaso_nero_alto', -219.4, -245, 0], ['vaso_bianco_grande', -218.2, -245.8, 0], ['barile_nero', -217.8, -246.8, 0], ['vaso_nero_alto', -217.7, -247.7, 0], ['vaso_nero_alto', -218.1, -258.6, 0], ['vaso_cactus', -223.2, -249.1, 0],
    ['lampione_tre_lanterne', -220.6, -246.2, 0], ['lampione_tre_lanterne', -221.7, -233, 0],
    // palline a gettoni accanto alla sala slot
    ['distributore_palline', -225.4, -239.7, 98], ['distributore_palline', -225.5, -240.2, 98],
    // davanti al Mixo': pedana col telaio bruno, lampione a tre lanterne; all'angolo le palline e la macchinina a gettoni
    ['gazebo_bruno', -182.4, -224.4, 0], ['gazebo_bruno', -174.9, -224.3, 0], ['vaso_nero_alto', -187, -225.4, 0], ['vaso_nero_alto', -183.9, -226.2, 0], ['vaso_nero_alto', -178.6, -226, 0], ['vaso_nero_alto', -170.4, -225.4, 0], ['sedia_bianca', -185, -222.6, 0], ['sedia_bianca', -184.2, -222.5, 20], ['lampione_tre_lanterne', -188.2, -225.2, 0], ['lampione_tre_lanterne', -185.8, -235.2, 0], ['lampione_tre_lanterne', -173.4, -235.2, 0],
    ['distributore_palline', -190.9, -236.9, 180], ['distributore_palline', -190.3, -236.9, 180], ['macchinina_gettoni', -188.2, -236.6, 95],
    // Fashion Cafe': la veranda sull'angolo (origine nello spigolo della casa); subito accanto, su Via Tateo e dallo stesso lato del bar, il prato finto coi tavoli bianchi e l'ombrellone (foto di Via Roma)
    ['veranda_fashion', -89.74, -234.55, 182.6], ...[['tappeto_verde', -91.3, -243.5, 90], ['ombrellone_grande', -91.3, -243.5, 0], ...lungo(-90.95, -242.3, 'tavolo_tondo', 'sedia_bianca'), ...lungo(-90.95, -244.7, 'tavolo_tondo', 'sedia_bianca')].map(o => [...o, { pari: [-90.6, -243.5] }]), // pedana alta come il marciapiede
    ['veranda_nami', 20, -232.02, 183.3],
  ],
  alberi: [['banano', -218.2, -245.8, 1], ['banano', -218.1, -258.6, .7], ['cespuglio2', -219.4, -245, .55], ['leccio', -222.6, -260.6, 1.3], ['leccio2', -223.4, -267.5, 1.35]],
};
