// Zona RG, Via Regina Margherita fra Via Vito Gigante e Red Barber (foto 6722-6728): solo le case che dalle foto grandi risultano diverse. Vale piu' delle zone RM e N.
import { NERO, T, pf, bal, palazzo } from './mani.js';
const P2 = [1, 2], persiane = '#23262b', CREMA = '#cfc3b0';
// palazzina crema con le tegole: ringhiere bianche inclinate fra parapetti di muro coi vasi di cotto, finestre con la grata in basso
const tegole = (L, giu, x, vasi) => ({ fori: [...giu, pf(x, P2)], balconi: [bal(.1, L - .1, P2, { d: 1.15, ring: 'tubi', tinta: '#eceae4', soletta: '#bdb2a1', pieno: { h: .35, tinta: '#d6cab8' } })], fasce: P2.flatMap(p => vasi.map(v => [v - .3, v + .3, 3.35 + (p - 1) * 3.1, 4.3 + (p - 1) * 3.1, { tinta: '#d6cab8', sp: 1.2 }])), pezzi: [['condizionatore', vasi[0] + 1.1, 5.3, {}]] });
const crema = { piani: 3, tinta: CREMA, tetto: 'coppi', persiana: persiane, soletta: '#bdb2a1', sporco: .35, zoccolo: T(3, '#b7ab9b', { mat: 'piastre' }) };
export default {
  case: {
    // Red Barber: muro beige liscio, vetrata verde acqua sullo spigolo, persiane blu solo in fondo
    519: palazzo({
      2: { fori: [['vetrina_alluminio', 2.95, 0, { l: 1.35, h: 2.3, tinta: '#8f948f' }], ['pf_persiane', 4.9, P2, { tinta: '#27508f' }]], balconi: [bal(3.9, 6.1, P2, { d: .7, ring: 'dritta', tinta: '#27508f' })], tratti: [{ da: 0, a: 6.4, y0: 0, y1: 2.9, tinta: '#c9bca8' }], fasce: [[0, 6.4, 2.86, 2.98, { tinta: '#b5a893', sp: .04 }], [0, 2, 2.42, 2.86, { tinta: '#b9b2a4', sp: .16 }]] },
      1: { fori: [['porta_pannelli', 4.2, 0, { tinta: '#e9e6de' }], ['garage', 1.9, 0, {}], pf([1.4, 3.8], P2)], balconi: [bal(.3, 4.9, P2, { d: 1.1, ring: 'dritta', tinta: '#7a8790' })], fasce: [[7.9, 9, 2.42, 2.86, { tinta: '#b9b2a4', sp: .16 }]] },
    }, { piani: 3, tinta: '#c8baa3', tetto: 'piano', persiana: '#27508f', soletta: '#d6cfc0', zoccolo: 0, sporco: .12, cornicione: .2 }),
    1498: palazzo({
      10: tegole(8.4, [['finestra_inferriata', [1.7, 4.3], 0, { l: 1.5 }], ['porta_pannelli', 6.9, 0, { tinta: '#3b302a' }]], [2, 6], [.3, 4.1]),
      9: tegole(6.3, [['porta_vetri', 3, 0, {}]], [1.6, 4.7], [.3, 5.9]),
      5: { fori: [['porta_pannelli', [2.2, 7.4], 0, { tinta: '#4a4038' }], ['finestrino', 4.8, 0, {}], pf([2.6, 6.8], P2)], balconi: [bal(.3, 8.9, P2, { d: 1.2, ring: 'tubi', tinta: '#eceae4' })] },
    }, crema),
    1495: palazzo({
      5: tegole(8, [['finestra_inferriata', [2, 5.4], 0, { l: 1.5 }]], [2.2, 5.8], [4, 7.7]),
      6: tegole(10.1, [['garage', 2.4, 0, {}], ['porta_pannelli', 5.6, 0, { tinta: '#3b302a' }]], [2.4, 7.4], [.3, 5]),
    }, crema),
  },
};
