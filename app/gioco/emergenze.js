// Le emergenze: si sta tornando a casa e squilla il telefono. I pompieri (si guida il camion fino al campo che brucia e si spegne con la lancia), la Forestale (i cinghiali sulla strada di campagna).
// Chi dice «adesso no» le ritrova sulla mappa. Il fuoco, la lancia e i cinghiali stanno in avventure.js e incendio.js; la telefonata la fa missioni.js (campo `telefono`).
import { spegni, caccia } from './avventure.js'; import { vestiPompieri, ROSSO } from './incendio.js'; import { Vector3 } from 'three';
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), CAPO = 'Caposquadra Donato', ROGO = { x: -491, z: 284 }, /** dove si ferma il camion: sul ciglio, a tiro di manichetta */ CIGLIO = { x: -481, z: 263.6, r: 1, nome: 'Il campo che brucia' };
/** il fumo nero che si vede da lontano mentre si arriva */
function colonna(S, p) { const G = S.G, y = G.T.altezza(p.x, p.z); let t = 0; return S.tieni(() => { }, dt => { if ((t -= dt) > 0) return; t = G.q.nome === 'bassa' ? .7 : .38; for (const [s0, s1, su, c] of [[3.2, 15, 6.5, .1], [1.6, 8, 4.4, .16]]) G.effetti?.sbuffo?.({ x: p.x, y: y + 2, z: p.z }, { n: 1, c: [c, c, c * 1.05], a: .5, s0, s1, vita: 8.5, su, spinta: .5, vx: 1.3, largo: 7, aria: .15, vista: 1500 }); }); }
/** il camion: se c'e' gia' resta quello, se si riprende da una partita salvata lo si trova gia' sul posto */
async function camion(S, l, qui) { const v = await S.auto('pompieri', 'furgone', l, { tinta: ROSSO, ...qui }); S.nonRompere(v, 'Il camion dei pompieri è da buttare'); return { v, cam: vestiPompieri(S, v) }; }
export const POMPIERI = {
  titolo: 'Al fuoco!', sotto: 'Un campo che brucia e un camion senza autista', premio: 30, dopo: 8, da: CAPO, dove: 'distributore', lato: 2.4, modello: 'ruolo-pompiere', domanda: 'Guidi tu il camion dei pompieri?  (premio 30 €)',
  telefono: ['Pronto, {nome}? Vigili del fuoco. Brucia un campo fuori paese e il mio autista è a letto con la febbre.', 'Il camion è fermo al distributore del corso. Mi hanno detto che guidi bene: ci serve una mano, adesso!'],
  invito: [[CAPO, '{nome}! Sei tu che guidi bene? Il fuoco è già nel campo, e se gira il vento arriva alle case.', 'indica']],
  tappe: [
    async S => {
      const c = await S.persona(CAPO, 'distributore', { lato: 2.4, modello: 'ruolo-pompiere' }), { v } = await camion(S, 'distributore'); colonna(S, ROGO); if (c.distanza() > 7) await S.incontra(c, { testo: 'Corri al distributore del corso: i pompieri aspettano te' });
      await S.parla([[CAPO, 'Guidi tu. La sirena la metto io: con quella si spostano tutti.', 'indica'], ['io', 'E se sbaglio strada?'], [CAPO, 'Vedi quel fumo nero? Ecco. Vai lì.']]);
      await S.sali(v, { testo: 'Sali al volante del camion dei pompieri', con: [CAPO] }); v.sirena = true; const spenta = S.tieni(() => { v.sirena = false; });
      const T = S.tempo(170, 'Troppo tardi: il fuoco è arrivato alle case'); await S.vai(CIGLIO, { auto: v, r: 11, testo: 'Porta il camion al campo che brucia', torna: 'Torna sul camion', parole: [[CAPO, 'Centrale, siamo partiti. Al volante c’è {un volontario|una volontaria}. No, non chiedete.'], [CAPO, 'Piano in curva: dietro abbiamo duemila litri d’acqua, e vanno dove vogliono loro.'], ['io', 'Chi ha acceso il fuoco?'], [CAPO, 'Una cicca dal finestrino, di solito. D’estate basta quella.']] }); T(); spenta(); await S.scendi({ testo: 'Scendi e prendi la lancia' });
    },
    async S => {
      const { v, cam } = await camion(S, null, CIGLIO), G = S.G, c = await S.persona(CAPO, null, { x: CIGLIO.x + 3.5, z: CIGLIO.z + 1, r: 2.6, modello: 'ruolo-pompiere' }); colonna(S, ROGO); if (dist(S.P.pos, v.pos) > 40) await S.vai({ x: v.pos.x + 3, z: v.pos.z, nome: CIGLIO.nome }, { r: 9, testo: 'Torna al campo che brucia' }); await S.scendi({ testo: 'Scendi e prendi la lancia' });
      if (c.auto) c.scendiSubito?.(); const p = v.punto([2.4, 0, 1], new Vector3()); c.segui?.(2); c.vai({ x: p.x, z: p.z, r: Math.atan2(ROGO.x - p.x, ROGO.z - p.z) }, { passo: 2.4 }); void G;
      await S.parla([[CAPO, 'Tieni la lancia! Punta alla base delle fiamme, non in alto.', 'indica'], [CAPO, 'Stai a qualche passo, che scotta. E fai presto: se ne lasci uno acceso, riparte.']]);
      S.pausa(9).then(() => S.strada([[CAPO, 'Così! Alla base, alla base!'], [CAPO, 'Non girargli le spalle: spegnilo del tutto e poi passa all’altro.']], 12)).catch(() => { }); S.mem.fuoco = Math.round(await spegni(S, { ...ROGO, camion: cam, tempo: 110, quanti: 12, accesi: 8, r: 18 }));
    },
    async S => {
      const c = await S.persona(CAPO, null, { x: CIGLIO.x + 3.5, z: CIGLIO.z + 1, r: 2.6, modello: 'ruolo-pompiere' }); await S.incontra(c, { testo: 'Parla col caposquadra' }); const bene = (S.mem.fuoco || 0) > 50; delete S.mem.fuoco;
      await S.parla([[CAPO, bene ? 'Spento, e con un bel po’ di tempo d’avanzo! Ma dove hai imparato?' : 'Spento! Per un pelo, ma spento. Conta solo quello.', 'applaude'], ['io', 'Innaffiando i gerani di mia nonna.'], [CAPO, 'Allora ringraziala da parte del 115. Dai, ti riporto in paese: però adesso guido io.', 'ride']]); if (bene) S.paga(10, 'incendio spento in fretta'); S.relazione(CAPO, 15, { numero: true });
      await S.stacco('distributore', 'Mezz’ora dopo, in paese', { ore: .5 });
    }
  ]
};
// ---------------------------------------------------------------- la Forestale
const ISP = 'Ispettore Gravina', CAMPO = { x: -452, z: 378 }, INCONTRO = { x: -436, z: 364, r: -2.3, nome: 'La strada di campagna' }, FORESTALE = { ...INCONTRO, modello: 'ruolo-forestale' };
export const CINGHIALI = {
  titolo: 'Cinghiali in strada', sotto: 'Due incidenti in una settimana: la Forestale chiede aiuto', premio: 30, dopo: 12, da: ISP, dove: INCONTRO, lato: 0, modello: 'ruolo-forestale', domanda: 'Aiuti la Forestale coi cinghiali?  (premio 30 €)',
  telefono: ['{nome}? Ispettore Gravina, Forestale. I cinghiali sono scesi fin sulla strada di campagna: due incidenti in una settimana.', 'Stasera li fermiamo, ma siamo in due e uno ha paura dei cinghiali. Ce la dai una mano?'],
  invito: [[ISP, 'Eccoti. Parla piano: sono nel campo qui dietro, e sentono tutto.', 'indica']],
  tappe: [
    async S => {
      const a = await S.persona(ISP, null, FORESTALE), G = S.G, s = G.rete.vicina(INCONTRO.x, INCONTRO.z, 3), q = s && G.rete.lungo(s.arco, s.d + 9); /* la macchina dell'incidente, di traverso sul ciglio */ if (q) await S.auto('incidente', 'utilitaria', null, { x: q.x - q.dz * 2.6, z: q.z + q.dx * 2.6, r: Math.atan2(q.dx, q.dz) + .7, tinta: '#8c96a0' }).then(v => { v.fari = false; });
      if (a.distanza() > 7) await S.incontra(a, { testo: 'Raggiungi la Forestale sulla strada di campagna' });
      await S.parla([[ISP, 'Vedi quella macchina? Le è sbucato davanti un cinghiale di un quintale. La signora sta bene, il paraurti no.', 'indica'], ['io', 'E quanti sono?'], [ISP, 'Cinque. Quattro scappano. Quello grosso invece ti viene incontro: se abbassa la testa, spostati.'], [ISP, 'Questo è il fucile della Forestale: due colpi e si ricarica. Solo nel campo, e mai verso la strada.']]);
    },
    async S => { const a = await S.persona(ISP, null, FORESTALE); if (dist(S.P.pos, INCONTRO) > 60) await S.vai(INCONTRO, { r: 9, testo: 'Torna dalla Forestale' }); await S.scendi(); a.ferma?.(); await caccia(S, { ...CAMPO, r: 40, quanti: 5, tempo: 170 }); },
    async S => {
      const a = await S.persona(ISP, null, FORESTALE); await S.incontra(a, { testo: 'Ridai il fucile all’ispettore', invito: 'Ridai il fucile' });
      await S.parla([[ISP, 'Cinque su cinque. Da stanotte su questa strada si torna a casa tranquilli.', 'applaude'], ['io', 'E il tuo collega?'], [ISP, 'È ancora in macchina, coi finestrini chiusi. Dice che fa la guardia alla radio.', 'ride']]); S.relazione(ISP, 15, { numero: true });
    }
  ]
};
