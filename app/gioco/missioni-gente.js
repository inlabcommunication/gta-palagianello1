// Le missioni della gente del paese: extra, per ridere, fuori dalla storia. Chi le chiede sta in strada al suo posto (incarichi.js) e si fanno una volta sola.
// Stesse regole dei capitoli (S = regia). In piu': da = chi la chiede, dove = dove sta, dopo = missioni della storia finite prima che compaia, invito = che cosa dice per convincerti.
import { posto, puntoLibero } from './luoghi.js'; import { vestiDiram } from './furgone-diram.js';
const lontano = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), caso = l => l[Math.random() * l.length | 0];
/** chi si lamenta a ogni botta mentre si guida */
const brontola = (S, v, chi, frasi) => { let u = -9, t = 0; return S.tieni(S.G.bus.su('urtoAuto', d => { if (d.v !== v || d.dv < 2 || t - u < 4) return; u = t; S.zitti(); S.strada([[chi, caso(frasi)]], 3).catch(() => { }); }), dt => { t += dt; }); };
/** un indovinello: niente freccia sulla mappa finche' non si perde troppo tempo */
async function indovinello(S, dove, testo, aiuto, r = 16) {
  const q = posto(S.G, dove), P = S.P; let t = 0, passo = 0; S.obiettivo(testo); S.aiuto('Niente freccia, stavolta: pensa a un posto del paese e vacci.', 7);
  await S.finche(dt => { t += dt; if (t > 75 && !passo) { passo = 1; S.aiuto('Un aiutino: ' + aiuto, 9); } if (t > 170 && passo === 1) { passo = 2; S.obiettivo(testo, { x: q.x, z: q.z, nome: q.nome }); S.aiuto('Va bene, te lo segno sulla mappa.', 5); } return lontano(S.G.fuoco, q) < r; }, { risolvi: () => { if (P.auto) return S.giu(); S.porta(q.x, q.z); } });
  S.G.suono?.suona?.('ok'); await S.scendi({ testo: 'È qui! Scendi e cerca il biglietto' }); const c = puntoLibero(S.G, q.x + 2.2, q.z + 1.6) || q; await S.raccogli([c], { cosa: 'sacchetto', testo: 'È qui: cerca il biglietto', invito: 'Prendi il biglietto' });
}
/** la benzina di una missione: ci si ferma alla pompa e la si mette davvero. conto = chi paga */
async function pieno(S, v, dove, o) {
  const G = S.G, max = () => G.garage?.serbatoio?.(v) || 70, ora = () => G.garage?.benzina?.(v) ?? v.carburante, basta = () => ora() > max() * .6; v.conto = o.conto; S.tieni(() => { v.conto = null; });
  const l = posto(G, dove), z = G.garage?.pompa?.(l) || { ...l, raggio: 5 }, q = { x: z.x, z: z.z, r: z.r, nome: l.nome }; if (!basta()) await S.vai(dove, { auto: v, punto: q, testo: o.vai, torna: o.torna, parole: o.parole, r: z.raggio }); const t = o.testo || 'Fai benzina'; S.aiuto(o.aiuto, 8); let mostro = ''; S.voluta = v;
  try { await S.finche(() => { const su = S.P.auto === v, d = su ? t : o.torna; if (d !== mostro) S.obiettivo(mostro = d, su ? { x: q.x, z: q.z, nome: q.nome } : { x: v.pos.x, z: v.pos.z }); return su && basta() && S.P.stato === 'auto'; }, { risolvi: () => { if (S.P.auto !== v) return S.mettiAlVolante(v); v.carburante = max(); if (v.telaio) v.telaio.carburante = max(); } }); } finally { S.voluta = null; v.conto = null; }
}
/** quanto carburante ha un mezzo prestato */ const lascia = (v, n) => { v.carburante = n; if (v.telaio) v.telaio.carburante = n; };
export const GENTE = {
  bar: {
    titolo: 'Il re del Mixò', sotto: 'Carte, freccette e biliardo: tutto in una sera', premio: 15, dopo: 1, da: 'Mimmo', dove: 'mixo', lato: 3.4, modello: 'uomo01',
    invito: [['Mimmo', 'Ehi, {nome}! Lo sai che al Mixò il re dei giochi sono io?', 'indica'], ['Mimmo', 'Briscola, freccette e biliardo. Se mi batti a tutti e tre, ti cedo la corona.']],
    tappe: [
      async S => { await S.parla([['io', 'E la corona dov’è?'], ['Mimmo', 'È un modo di dire. Però i 15 euro sono veri. Cominciamo con la briscola!']]); await S.attivita('carte', { testo: 'Batti Mimmo a briscola', dati: { avversario: 0 } }); },
      async S => { const m = await S.persona('Mimmo', 'mixo', { lato: 3.4, modello: 'uomo01' }); await S.incontra(m, { testo: 'Torna da Mimmo' }); await S.parla([['Mimmo', 'Avevi tutte le briscole tu. Fortuna. Adesso le freccette: lì ci vuole la mano ferma.']]); await S.attivita('freccette', { testo: 'Batti Mimmo a freccette', dati: { avversario: 0 } }); },
      async S => { const m = await S.persona('Mimmo', 'mixo', { lato: 3.4, modello: 'uomo01' }); await S.incontra(m, { testo: 'Torna da Mimmo' }); await S.parla([['Mimmo', 'C’era vento.'], ['io', 'Mimmo, eravamo dentro.'], ['Mimmo', 'Appunto: il condizionatore. Biliardo! L’ultima, e non accetto scuse.']]); await S.attivita('biliardo', { testo: 'Batti Mimmo a biliardo', dati: { avversario: 0 } }); },
      async S => { const m = await S.persona('Mimmo', 'mixo', { lato: 3.4, modello: 'uomo01' }); await S.incontra(m, { testo: 'Senti che scusa trova Mimmo' }); await S.parla([['Mimmo', 'Va bene, va bene. Il tavolo era storto, ma va bene.'], ['Mimmo', 'Da oggi {il re|la regina} del Mixò sei tu. Io vado ad allenarmi. Di nascosto.', 'applaude']]); S.relazione('Mimmo', 15, { numero: true }); }
    ]
  },
  orecchiette: {
    titolo: 'Pronto in tavola!', sotto: 'Le orecchiette di zia Nunzia non aspettano', premio: 12, dopo: 1, da: 'Zia Nunzia', dove: 'chiesa', lato: 2.2, modello: 'ruolo-nonna',
    invito: [['Zia Nunzia', 'Bell{o|a} di zia, vieni qua! Ho fatto le orecchiette per mezzo paese e nessuno me le porta.', 'saluta'], ['Zia Nunzia', 'Tre teglie, tre famiglie. Ma devono arrivare calde e INTERE, sennò dicono che non so cucinare!']],
    tappe: [
      async S => {
        const z = await S.persona('Zia Nunzia', 'chiesa', { lato: 2.2, modello: 'ruolo-nonna' }), v = await S.auto('teglie', 'cinquecento', 'chiesa', { tinta: '#e8d9b5' }); await S.incontra(z, { testo: 'Prendi le teglie da zia Nunzia', invito: 'Prendi le teglie' });
        await S.parla([['Zia Nunzia', 'La macchina è quella di mio marito. Se la righi, lui non dice niente. Io sì.'], ['io', 'Vado piano, zia.'], ['Zia Nunzia', 'Piano, ma svelt{o|a}!']]); const giu = await S.inMano('piatto_pasta'); await S.sali(v, { testo: 'Carica le teglie in macchina' }); giu();
        S.fragile(v, 'Orecchiette', 'Le orecchiette sono finite tutte sul sedile'); brontola(S, v, 'io', ['Oddio, il sugo!', 'Scusate, orecchiette!', 'Zia Nunzia mi ammazza.', 'Questa la chiamiamo pasta al forno.']); await S.consegne(v, ['comune', 'arteoro', 'locomotiva'], { testo: 'Porta le orecchiette', tempo: 330, torna: 'Torna alla macchina: si fredda tutto!', fatta: n => S.strada([[['Signora Teresa', 'Maresciallo in pensione', 'Famiglia Greco'][n - 1], ['Grazie! Di’ alla zia che la forma è venuta un po’ grande. No, anzi: non dirle niente.', 'Attenti! Riposo! Forchetta!', 'Siamo in dodici. Una teglia sola? Vabbè, io non mangio. Scherzavo.'][n - 1]]], 4).catch(() => { }) });
      },
      async S => { const z = await S.persona('Zia Nunzia', 'chiesa', { lato: 2.2, modello: 'ruolo-nonna' }); await S.incontra(z, { testo: 'Torna da zia Nunzia' }); await S.parla([['Zia Nunzia', 'Mi hanno chiamato tutti e tre. Hanno detto “buone”. Solo “buone”! Domani ne faccio il doppio.'], ['Zia Nunzia', 'Tieni, questi sono per te. E mangia, che sei sciupat{o|a}!', 'abbraccia']]); S.relazione('Nunzia', 15, { numero: true }); S.G.vita?.effetti?.({ fame: 40, divertimento: 15 }); }
    ]
  },
  cornetti: {
    titolo: 'Il ladro di cornetti', sotto: 'Un vassoio sparito, una pista di briciole', premio: 15, dopo: 2, da: 'Teresa', dove: 'sublime', lato: -2.4, modello: 'donna05',
    invito: [['Teresa', 'Al ladro! Al ladro! Mi hanno preso il vassoio dei cornetti dalle mani!', 'indica'], ['Teresa', 'Ventiquattro, alla crema! Il battesimo è fra mezz’ora! Aiutami, ti prego.']],
    tappe: [
      async S => { const t = await S.persona('Teresa', 'sublime', { lato: -2.4, modello: 'donna05' }); void t; await S.parla([['io', 'Da che parte è andato?'], ['Teresa', 'Non lo so, ma perdeva briciole: segui quelle!']]); const a = posto(S.G, 'sublime'), b = posto(S.G, 'mixo'), via = [.3, .55, .8].map(k => ({ x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k })); await S.raccogli(via, { cosa: 'cornetto', testo: 'Segui i cornetti caduti', invito: 'Raccogli il cornetto' }); },
      async S => {
        const l = await S.persona('Sandro', null, { ...(puntoLibero(S.G, S.P.pos.x + 7, S.P.pos.z + 5) || S.P.pos), modello: 'uomo02' }); await S.parla([['Sandro', 'Mmmh… crema… oh no.'], ['io', 'Fermo! Quel vassoio non è tuo!'], ['Sandro', 'Quale vassoio? Questo? È… un cappello!']], { scena: false }); await S.rincorri(l, ['mixo', 'comune', 'locomotiva', 'ottica'], { testo: 'Acchiappa Sandro!' });
        await S.parla([['Sandro', 'Va bene, mi arrendo! Con la pancia piena non si corre.'], ['Sandro', 'Era solo per assaggiarne uno. Poi erano diventati nove.']]); const k = await S.scegli('Che cosa gli dici?', ['Riportali tu, e chiedi scusa', 'Dammi il vassoio, e sparisci', 'Almeno sono buoni?']); S.mem.cornetti_k = k;
        await S.parla([[['Sandro', 'Mi vergogno. Però vado. Dopo questo, però.'], ['Sandro', 'Tieni, tieni! E non dire niente a mia madre.'], ['Sandro', 'Buonissimi. Tieni, assaggia. Ecco: adesso siamo complici.']][k] || ['Sandro', 'Tieni.']]);
      },
      async S => { const giu = await S.inMano('vassoio'), t = await S.persona('Teresa', 'sublime', { lato: -2.4, modello: 'donna05' }); await S.incontra(t, { testo: 'Riporta il vassoio a Teresa', invito: 'Ridai il vassoio' }); giu(); await S.parla([['Teresa', 'Quindici. Erano ventiquattro.'], ['io', 'Diciamo che è un battesimo a dieta.'], ['Teresa', 'Ah! Va bene, li taglio a metà e dico che è di moda. Grazie davvero, tieni!', 'ride']]); S.relazione('Teresa', 15, { numero: true }); }
    ]
  },
  cataldo: {
    titolo: 'Piano con quelle curve!', sotto: 'Zio Cataldo ha la visita, e i nervi delicati', premio: 15, dopo: 2, da: 'Zio Cataldo', dove: 'comune', lato: -3, modello: 'uomo04',
    invito: [['Zio Cataldo', 'Giovane! Ho la visita alla Casa della Salute e mio nipote non risponde. Mi accompagni?', 'saluta'], ['Zio Cataldo', 'Una cosa sola: io in macchina mi agito. Se freni forte, grido. Se fai una botta, scendo.']],
    tappe: [
      async S => {
        const z = await S.persona('Zio Cataldo', 'comune', { lato: -3, modello: 'uomo04' }), v = await S.auto('panda', 'utilitaria', 'comune', { tinta: '#8f9a86' }); await S.parla([['io', 'Salga, zio, si fidi.'], ['Zio Cataldo', 'Ho detto così anche a mia moglie nel ’71.']]); await S.sali(v, { testo: 'Sali in macchina con zio Cataldo', con: [z] });
        S.fragile(v, 'Pazienza di zio Cataldo', 'Zio Cataldo ha perso la pazienza ed è sceso'); brontola(S, v, 'Zio Cataldo', ['Oh! Ma dove l’hai presa la patente, alle giostre?', 'Madonna santa! Rallenta!', 'Ho visto mio nonno. Mi ha salutato.', 'Quello era un marciapiede! UN MARCIAPIEDE!', 'La visita me la fanno adesso, qui.']);
        await S.vai('salute', { auto: v, testo: 'Porta zio Cataldo alla Casa della Salute, senza botte', tempo: 300, torna: 'Torna in macchina: zio Cataldo aspetta', parole: [['Zio Cataldo', 'Qui una volta era tutta campagna.'], ['Zio Cataldo', 'Anche lì, una volta, era tutta campagna.'], ['Zio Cataldo', 'Lì no. Lì c’era mio cugino.'], ['Zio Cataldo', 'Metti la freccia! Anche se non c’è nessuno: è educazione.']] }); await S.scendi({ testo: 'Fai scendere zio Cataldo' });
        await S.parla([['Zio Cataldo', 'Siamo vivi! Brav{o|a}. Aspetta, com’era che dovevo fare qui?'], ['io', 'La visita, zio.'], ['Zio Cataldo', 'Ah, già: la pressione. Dopo questo viaggio, sai che numeri! Tieni, prenditi un caffè.', 'stretta_mano']]); S.relazione('Zio Cataldo', 12);
      }
    ]
  },
  serenata: {
    titolo: 'La serenata', sotto: 'Tonino è innamorato. E stonato', premio: 18, dopo: 3, da: 'Tonino', dove: 'castello', lato: 2, modello: 'uomo02',
    invito: [['Tonino', '{nome}, mi devi aiutare. Sono innamorato perso di Assunta, e stasera le faccio la serenata.'], ['Tonino', 'Il problema è che canto come un trattore. Mi serve qualcuno che mi suggerisca le parole.']],
    tappe: [
      async S => { await S.persona('Tonino', 'castello', { lato: 2, modello: 'uomo02' }); await S.parla([['io', 'E i dolci li hai presi?'], ['Tonino', 'I dolci! Lo vedi che mi servi? Da Sublime Tentazione: a lei piacciono i pasticcini.']]); const t = await S.persona('Commessa di Sublime', 'sublime', { lato: 1.5, modello: 'donna03' }); await S.incontra(t, { testo: 'Ritira i pasticcini da Sublime Tentazione', invito: 'Prendi i pasticcini' }); await S.parla([['Commessa di Sublime', 'Per Assunta? Ancora Tonino? L’anno scorso le ha cantato l’inno nazionale.'], ['Commessa di Sublime', 'In bocca al lupo. Vi serve.']]); },
      async S => {
        const giu = await S.inMano('sacchetto'), t = await S.persona('Tonino', 'arteoro', { lato: -4, modello: 'uomo02' }); await S.ora(20, 'La serenata si fa di sera', { fino: 5 }); await S.incontra(t, { testo: 'Raggiungi Tonino sotto casa di Assunta', invito: 'Comincia la serenata' }); giu(); const m = S.G.suono?.ciclo?.('festa', { p: { x: t.pos.x, y: S.P.pos.y, z: t.pos.z }, vol: .35 }); if (m?.ferma) S.tieni(() => m.ferma());
        await S.parla([['Tonino', 'Eccola, la finestra. Mi tremano le gambe. Suggerisci tu, io canto.']]); let bene = 0; for (const [d, l, giusta, dopo] of [
          ['La prima strofa: come comincia?', ['Assunta, i tuoi occhi son come le stelle…', 'Assunta, scendi, che mi si fredda la cena…', 'Assunta, hai mica visto il mio motorino?'], 0, ['Si è accesa la luce!', 'Ha abbassato la tapparella.', 'Dal balcone: “È in divieto di sosta!”']],
          ['La seconda: che cosa le promette?', ['Ti porterò sulla luna…', 'Ti porterò le orecchiette ogni domenica…', 'Ti porterò a cambiare le gomme…'], 1, ['“Sulla luna soffro il freddo!”, grida lei.', 'Si è affacciata! E ha fame!', 'Si sente una risata. Non è la sua.']],
          ['Il gran finale!', ['…e se mi dici no, ricomincio da capo!', '…e scusa per l’inno nazionale!', '…firmato: Tonino, via Roma, citofono rotto.'], 1, ['I vicini gridano: “Digli di sì, ti prego!”', 'Assunta ride. Ride tanto. Scende!', '“Lo so dove abiti!”, risponde lei.']]]) { const k = await S.scegli(d, l); if (k === giusta) bene++; S.G.suono?.suona?.(k === giusta ? 'ok' : 'no'); t.fai('applaude', { fade: .2 }); await S.parla([['Tonino', l[k] || l[0]], ['io', dopo[k] || dopo[0]]]); }
        const a = await S.persona('Assunta', 'arteoro', { lato: -5.7, modello: 'donna03' }); a.r = Math.atan2(t.pos.x - a.pos.x, t.pos.z - a.pos.z); await S.parla([['Assunta', bene > 1 ? 'Tonì, è la cosa più bella che mi abbiano mai cantato. E la più stonata.' : 'Tonì, era terribile. Ma terribile terribile. Però sei venuto con i pasticcini.'], ['Tonino', 'È un sì?'], ['Assunta', bene > 1 ? 'È un sì. Ma da domani canti solo sotto la doccia.' : 'È un “forse”. Dipende dal ripieno.', 'ride']]);
        t.fai('balla_1', { ciclo: true, fade: .3 }); a.fai('balla_2', { ciclo: true, fade: .3 }); S.obiettivo('Balla con loro!'); if (!S.prova) { S.P.persona.fai('balla_2', { ciclo: true, fade: .3 }); await S.pausa(7); S.P.persona.smetti(.3); } S.relazione('Tonino', 15, { numero: true }); S.relazione('Assunta', 8); S.G.vita?.effetti?.({ divertimento: 30, socialita: 25 });
      }
    ]
  },
  tesoro: {
    titolo: 'Il tesoro di Palagianello', sotto: 'Quattro indovinelli, nessuna freccia', premio: 25, dopo: 9, da: 'Maestro Nardelli', dove: 'locomotiva', lato: 2, modello: 'uomo05',
    invito: [['Maestro Nardelli', 'Ah, una mente fresca! In quarant’anni di scuola ho nascosto un tesoro e nessuno l’ha mai trovato.'], ['Maestro Nardelli', 'Quattro indovinelli sul paese. Chi li risolve tutti si tiene il premio. Te la senti?']],
    tappe: [
      async S => { await S.parla([['Maestro Nardelli', 'Ecco il primo. E niente telefono, che poi non vale!']]); await indovinello(S, 'castello', '“Ho mura spesse e nessun nemico, guardo la gravina e sono il più antico.”', 'ha le mura, e una volta ci abitava un signore.', 26); },
      async S => { await S.strada([['io', 'Il secondo biglietto! Vediamo…']], 3); await indovinello(S, 'stazione', '“Qui tutti correvano per non fare tardi. Adesso, se aspetti, nessuno riguardi.”', 'ci passavano i treni, ma quelli di una volta.', 26); },
      async S => { await S.strada([['io', 'Questo Nardelli si diverte un sacco.']], 3); await indovinello(S, 'comune', '“Tutti ci vanno, nessuno ci dorme. Per ogni domanda ti danno tre forme… e un timbro.”', 'ci si va per i documenti.', 20); },
      async S => { await S.strada([['io', 'L’ultimo! Dai che ci siamo.']], 3); await indovinello(S, 'viadotto', '“Ho i piedi nella gravina e la testa per aria. Ci passi sopra, e l’aria è più varia.”', 'è un ponte, e sotto c’è la gravina.', 30); },
      async S => { const m = await S.persona('Maestro Nardelli', 'locomotiva', { lato: 2, modello: 'uomo05' }); await S.incontra(m, { testo: 'Porta i biglietti al maestro Nardelli' }); await S.parla([['Maestro Nardelli', 'Tutti e quattro! In trent’anni, {il primo|la prima}!', 'applaude'], ['io', 'E il tesoro?'], ['Maestro Nardelli', 'Il tesoro è aver girato il tuo paese guardandolo per bene.'], ['io', '…'], ['Maestro Nardelli', 'E venticinque euro, va bene. Però la prima risposta era più bella.', 'ride']]); S.relazione('Maestro Nardelli', 15, { numero: true }); }
    ]
  },
  ballo: {
    titolo: 'Tutti in piazza, si balla!', sotto: 'Un ballo a sorpresa che nessuno si aspetta', premio: 20, dopo: 11, da: 'Lucia', dove: 'arrivo', lato: 3, modello: 'donna02',
    invito: [['Lucia', 'Sssh! Sto organizzando una cosa segreta: un ballo a sorpresa in piazza. Mi mancano i ballerini!', 'saluta'], ['Lucia', 'Convinci i tre più timidi del paese. Io penso alla musica.']],
    tappe: [
      ...[['Gino il barbiere', 'ottica', 'uomo05', 'Io? Ballare? Ho una reputazione. E un’anca.', ['L’anca si scioglie ballando', 'Allora chiamo l’altro barbiere', 'Ti pago un caffè'], ['Medicina, quindi. Va bene, vengo per la salute.', 'QUELLO? Dammi cinque minuti, che mi pettino!', 'Con la panna? Arrivo.']], ['Signora Anna', 'sublime', 'donna01', 'Alla mia età? Che dirà la gente?', ['Diranno: “Ma quella è Anna? Che forza!”', 'Verranno tutte le sue amiche', 'La gente sarà troppo stupita'], ['Lo diranno, vero? Prendo le scarpe buone!', 'Anche Rosetta? Allora vengo, e ballo meglio di lei.', 'Brav{o|a}: stupiamoli!']], ['Michele', 'comune', 'uomo06', 'Io conosco una mossa sola.', ['È quella giusta', 'Facciamo che la ripeti', 'Fammi vedere… no, meglio in piazza'], ['Lo sapevo! Lo dico da anni!', 'Cento volte? Posso farlo.', 'Capito: l’effetto sorpresa. Ci sto!']]].map(([n, l, mod, no, voci, si]) => async S => { const a = await S.persona(n, l, { lato: 2.2, modello: mod }); await S.incontra(a, { testo: `Convinci ${n}` }); await S.parla([['io', 'C’è un ballo in piazza e manchi solo tu!'], [n, no]]); const k = await S.scegli(`Come convinci ${n}?`, voci); await S.parla([[n, si[k] || si[0], 'ride']]); S.relazione(n, 6); }),
      async S => {
        const q = posto(S.G, 'arrivo'), M = ['donna02', 'uomo05', 'donna01', 'uomo06', 'donna04', 'uomo03'], N = ['Lucia', 'Gino il barbiere', 'Signora Anna', 'Michele', 'Rosa', 'Sergio'], L = []; const l = await S.persona('Lucia', 'arrivo', { lato: 3, modello: M[0] }); await S.incontra(l, { testo: 'Torna da Lucia in piazza', invito: 'Fai partire la musica' }); await S.parla([['Lucia', 'Ci sono tutti! Tu stai davanti: noi copiamo te. Al tre… musica!']]);
        const P = S.P, r = P.r; for (let i = 0; i < 6; i++) { const f = i / 3 | 0, k = i % 3 - 1, x = P.pos.x - Math.sin(r) * (2 + f * 1.7) + Math.cos(r) * (k * 1.9 + (f ? .9 : 0)), z = P.pos.z - Math.cos(r) * (2 + f * 1.7) - Math.sin(r) * (k * 1.9 + (f ? .9 : 0)), c = puntoLibero(S.G, x, z) || q, a = await S.persona(N[i], null, { ...c, r, modello: M[i], resta: true }); a.metti(c.x, c.z, r); L.push(a); }
        const m = S.G.suono?.ciclo?.('festa', { p: { x: P.pos.x, y: P.pos.y, z: P.pos.z }, vol: .7 }); if (m?.ferma) S.tieni(() => m.ferma()); L.forEach((a, i) => a.fai(['balla_1', 'balla_2'][i % 2], { ciclo: true, fade: .3, da: i * .3 })); if (!S.prova) P.persona.fai('balla_1', { ciclo: true, fade: .3 }); S.obiettivo('Balla a tempo: premi quando il segno è nel verde');
        const ok = await S.colpi(6, 'Balla a tempo'); if (!S.prova) P.persona.fai('esulta', { fade: .2 }); L.forEach((a, i) => a.fai(i % 2 ? 'applaude' : 'esulta', { fade: .25, da: i * .1 })); await S.pausa(2.2); P.persona.smetti?.(.3); await S.parla([['Lucia', ok === false ? 'Eravamo tutti fuori tempo. TUTTI. È stato bellissimo.' : 'Hai visto le facce? Perfino il maresciallo batteva il piede!'], ['Signora Anna', 'Io domani lo rifaccio. Anche da sola.'], ['Lucia', 'Sei {un mito|una forza}. Alla prossima ti metto direttamente sul manifesto!', 'abbraccia']]); S.relazione('Lucia', 15, { numero: true }); S.G.vita?.effetti?.({ divertimento: 40, socialita: 40 });
      }
    ]
  },
  // ---------- quelle che fanno scoprire i posti del paese
  sala: {
    titolo: 'La porta che nessuno apre', sotto: 'La sala giochi di Domenico, e chi ci trovi dentro', premio: 10, dopo: 1, da: 'Domenico', dove: 'salagiochi', lato: 1.9, modello: 'uomo03',
    invito: [['Domenico', 'Ehi, {nome}! Ma tu lo sai che cosa c’è dietro questa porta?', 'indica'], ['Domenico', 'La mia sala giochi. Biliardo, biliardino, flipper… e in paese mi conoscono in quattro! Entra, che ti presento gli amici.']],
    tappe: [
      async S => { await S.parla([['io', 'Una sala giochi? Ci passo davanti ogni giorno e non l’ho mai vista!'], ['Domenico', 'Eh, lo dicono tutti. Vieni: al biliardino Sabino cerca qualcuno da battere.']]); await S.attivita('biliardino', { testo: 'Sfida Sabino a biliardino', una: true }); },
      async S => {
        const s = await S.persona('Sabino', 'salagiochi', { lato: -1.8, modello: 'uomo02' }), c = await S.persona('Cosimo', 'salagiochi', { lato: -3.1, modello: 'uomo05' }); void c; await S.incontra(s, { testo: 'Fai due chiacchiere con Sabino e Cosimo' }); await S.parla([['Sabino', 'Bella partita! Io sono Sabino, lui è Cosimo. Noi stiamo sempre qua.'], ['Cosimo', 'Sempre no. A pranzo andiamo a casa.', 'ride']]);
        const k = await S.scegli('Che cosa rispondi?', ['Allora ci vediamo spesso!', 'La prossima volta offro io', 'Domani voglio la rivincita']); await S.parla([['Sabino', ['Quando vuoi. Se non sai che fare, tu vieni: qualcuno c’è sempre.', 'Hai sentito, Cosimo? Questa persona mi piace già.', 'Ah, ti sei già ambientat{o|a}! Così si parla.'][k] || 'Quando vuoi!'], ['Cosimo', 'Aspetta, prima però ti gioco io. Scegli tu a che cosa.']]); S.relazione('Sabino', 12, { numero: true }); S.relazione('Cosimo', 8, { numero: true });
        const g = await S.scegli('A che cosa giochi con Cosimo?', ['Biliardo', 'Flipper: chi fa più punti']); await S.attivita(g === 1 ? 'flipper' : 'biliardo_sala', { testo: g === 1 ? 'Fai più punti che puoi al flipper' : 'Gioca a biliardo con Cosimo', una: true }); S.relazione('Cosimo', 6);
      },
      async S => {
        const d = await S.persona('Domenico', 'salagiochi', { lato: 1.9, modello: 'uomo03' }); await S.incontra(d, { testo: 'Torna da Domenico' }); await S.parla([['Domenico', 'Vedi? Due amici in mezz’ora. In fondo ho anche la slot e la roulette.'], ['Domenico', 'Lì però ti parlo chiaro: è solo fortuna, e alla lunga vince il banco. Uno ci gioca due spiccioli per ridere, e poi si ferma.']]);
        const k = await S.scegli('Vuoi provare?', ['Un giro alla slot', 'Un giro alla roulette', 'No grazie, sto bene così']); if (k === 0 || k === 1) { await S.attivita(k ? 'roulette' : 'slot', { testo: k ? 'Prova la roulette' : 'Prova la slot', una: true }); const e = await S.persona('Domenico', 'salagiochi', { lato: 1.9, modello: 'uomo03' }); await S.incontra(e, { testo: 'Saluta Domenico' }); await S.parla([['Domenico', 'Ti sei divertit{o|a}? E ti sei fermat{o|a}: brav{o|a}, è la mossa più difficile.', 'ride']]); } else await S.parla([['Domenico', 'La risposta più furba che ho sentito oggi. Ma non dirlo agli altri!', 'ride']]);
        await S.parla([['Domenico', 'Quando aspetti qualcuno, o non sai che cosa fare, vieni qua: siamo aperti dalle nove di mattina alle tre di notte. La trovi anche sulla mappa.']]); S.relazione('Domenico', 15, { numero: true }); S.G.vita?.effetti?.({ divertimento: 30, socialita: 35 });
      }
    ]
  },
  gasolio: {
    titolo: 'Il furgone ha sete', sotto: 'Gianmarco ha un servizio da fare e il serbatoio vuoto', premio: 8, dopo: 3, da: 'Gianmarco', dove: 'diram', lato: 4.3,
    invito: [['Gianmarco', 'Senti, {nome}: devo andare a fare un servizio e il furgone è quasi a secco. E si è fatto pure tardi!', 'indica'], ['Gianmarco', 'Potresti andare tu a fare gasolio, mentre io preparo i pezzi? Fammi questo lavoretto, e poi sulla prossima modifica alla macchina ti tratto bene.']],
    tappe: [
      async S => {
        const g = await S.persona('Gianmarco', 'diram', { lato: 4.3 }), v = await S.auto('furgoneDiram', 'furgone', 'diram', { salta: 1, tinta: '#eeeeec' }); vestiDiram(S, v, 3); lascia(v, 8); S.nonRompere(v, 'Il furgone è da buttare'); void g;
        await S.parla([['io', 'E se resti a terra, che succede?'], ['Gianmarco', 'Se resti proprio a terra, con 5 euro te la portano lì dove sei. Però sono cinque litri e cinque euro buttati: non me li far spendere!'], ['Gianmarco', 'Ricordati una cosa: qui tutto quello che ha un motore beve. Vespa, macchina, furgone. Se non metti benzina, ti lascia a piedi.'], ['Gianmarco', 'Il distributore in paese è self: scendi e la metti tu. Paga la mia tessera, tu pensa solo a guidare.']]);
        await S.sali(v, { testo: 'Sali sul furgone di Gianmarco' }); S.aiuto('Guarda sotto i chilometri: la pompa con la percentuale è la benzina che ti resta. Quando diventa rossa, vai a fare il pieno.', 11);
        await pieno(S, v, 'distributore', { conto: 'Gianmarco', vai: 'Porta il furgone al distributore', torna: 'Torna sul furgone', testo: 'Fai gasolio', aiuto: 'Fermati accanto alla colonnina e scegli «Fai benzina».', parole: [['io', 'Siamo quasi a zero. Speriamo che ci arrivi!'], ['io', 'Il distributore è quello segnato con la pompa sulla mappa. L’altro sta alla rotonda, verso Sacramento.']] });
        S.strada([['io', 'Pieno fatto. E adesso me lo ricordo: prima di partire, un occhio alla benzina.'], ['io', 'Alla rotonda invece c’è Piero, che la mette lui e non ti fa scendere.']], 4).catch(() => { }); await S.vai('diram', { auto: v, testo: 'Riporta il furgone a Gianmarco', torna: 'Torna sul furgone' }); await S.scendi();
      },
      async S => {
        const g = await S.persona('Gianmarco', 'diram', { lato: 3.2 }); await S.incontra(g); await S.parla([['Gianmarco', 'Pieno e in orario! Mi hai salvato il servizio.', 'applaude'], ['Gianmarco', 'E io la parola la mantengo: la prossima verniciatura te la faccio gratis. Vieni qui con la tua macchina e scegli il colore.'], ['io', 'Allora comincio a pensarci!']]);
        (S.G.stato.memoria ||= {}).vernice_gratis = true; S.relazione('Gianmarco', 12, { numero: true }); S.aiuto('Una verniciatura gratis da DIRAM: portaci la tua auto e parla con Gianmarco.', 8);
      }
    ]
  },
  smarriti: {
    titolo: 'Chi ha perso che cosa?', sotto: 'L’ufficio oggetti smarriti è pieno. O meglio, è vuoto', premio: 10, dopo: 2, da: 'Pasquale del Comune', dove: 'comune', lato: 3.2, modello: 'uomo01',
    invito: [['Pasquale del Comune', 'Buongiorno! Lei ha l’aria di una persona che guarda per terra. È un complimento!', 'saluta'], ['Pasquale del Comune', 'In paese hanno perso quindici cose, e in ufficio ci sono solo io. Mi trova almeno la prima?']],
    tappe: [
      async S => { await S.parla([['io', 'E come faccio a trovarla?'], ['Pasquale del Comune', 'Come da piccoli: acqua, fuocherello, fuoco! Più ti avvicini e più scotta. Vai.']]); await S.attivita('oggetti', { testo: 'Ritrova un oggetto smarrito', dati: { quante: 1 } }); },
      async S => { const v = await S.persona('Pasquale del Comune', 'comune', { lato: 3.2, modello: 'uomo01' }); await S.incontra(v, { testo: 'Torna da Pasquale' }); await S.parla([['Pasquale del Comune', 'Eccola! La cercavano dal 2019.', 'applaude'], ['Pasquale del Comune', 'Le altre sono ancora in giro: ogni volta che ne trovi una, c’è la mancia. Io intanto timbro.']]); S.relazione('Pasquale', 12, { numero: true }); }
    ]
  },
  tinta: {
    titolo: 'La fila di Loredana', sotto: 'Un salone pieno, l’armadietto vuoto e nessuno che risponde al telefono', premio: 12, dopo: 3, da: 'Loredana', dove: 'paresteta', lato: 2.4, modello: 'donna03',
    invito: [['Loredana', 'Aiuto! Ho il salone pieno, tre signore in poltrona e l’armadietto vuoto!', 'indica'], ['Loredana', 'Da Paresteta hanno tutto quello che ci serve, ma oggi in negozio c’è la fila. Dai una mano tu, così il mio ordine parte prima?']],
    tappe: [
      async S => { await S.parla([['io', 'Che cosa ti serve?'], ['Loredana', 'Tutto quello che c’è sulla lista! L’ultima volta mancava il balsamo, e il matrimonio era il suo.']]); await S.attivita('salone', { testo: 'Dai una mano da Paresteta' }); },
      async S => { const giu = await S.inMano('scatola'), l = await S.persona('Loredana', 'paresteta', { lato: 2.4, modello: 'donna03' }); await S.incontra(l, { testo: 'Dai il pacco a Loredana', invito: 'Dai il pacco' }); giu(); await S.parla([['Loredana', 'C’è tutto, pure il balsamo! Mi hai salvato tre pieghe e un matrimonio.', 'abbraccia'], ['Loredana', 'E se un giorno vuoi cambiare taglio tu, vai da Barberude: digli che ti mando io.']]); S.relazione('Loredana', 15, { numero: true }); }
    ]
  },
  mister: {
    titolo: 'Il rigorista', sotto: 'Domenica si gioca, e chi tira i rigori si è fatto male. A carte', premio: 14, dopo: 8, da: 'Mister Rino', dove: 'campo', lato: 2, modello: 'uomo04',
    invito: [['Mister Rino', 'Tu! Ce l’hai un piede? Uno solo, mi basta quello.', 'indica'], ['Mister Rino', 'Il mio rigorista si è fatto male. Giocando a carte, non chiedere. Fammi vedere cinque tiri!']],
    tappe: [
      async S => { await S.parla([['io', 'Al massimo prendo la traversa.'], ['Mister Rino', 'La traversa è già meglio di lui. Tre gol su cinque e sei in squadra!']]); await S.attivita('rigori', { testo: 'Segna tre rigori su cinque', abilita: 'forma' }); },
      async S => { const m = await S.persona('Mister Rino', 'campo', { lato: 2, modello: 'uomo04' }); await S.incontra(m, { testo: 'Senti che cosa dice il mister' }); await S.parla([['Mister Rino', 'Ma dove sei stat{o|a} negli ultimi vent’anni?!', 'esulta'], ['Mister Rino', 'Il campo è qui, sempre aperto. Quando ti va, vieni a tirare due calci: fa bene alle gambe e pure alla testa.']]); S.relazione('Rino', 15, { numero: true }); S.G.vita?.effetti?.({ divertimento: 20, socialita: 15 }); }
    ]
  },
  thermos: {
    titolo: 'Il caffè di Piero', sotto: 'Un thermos bollente da portare alla rotonda', premio: 15, dopo: 16, da: 'Nunzio', dove: 'distributore', lato: 6, modello: 'uomo01',
    invito: [['Nunzio', 'Scusa, vai verso Sacramento? Mio cugino Piero lavora al distributore della rotonda, e da stamattina non ha visto un caffè.', 'saluta'], ['Nunzio', 'Ho qui il thermos. Ti presto la macchina, ma fai presto: il caffè freddo, Piero, lo prende come un’offesa.']],
    tappe: [
      async S => {
        const v = await S.auto('thermos', 'utilitaria', 'distributore', { salta: 1, tinta: '#7fa9c4' }); lascia(v, 9); S.nonRompere(v, 'La macchina di Nunzio è da buttare'); await S.parla([['io', 'E la macchina sta bene?'], ['Nunzio', 'Benissimo. È solo un po’ in riserva. Ma tanto vai da un benzinaio!', 'ride']]);
        const giu = await S.inMano('bottiglia'); await S.sali(v, { testo: 'Sali sulla macchina di Nunzio' }); giu(); await S.vai('benzina_statale', { auto: v, testo: 'Porta il caffè a Piero, alla rotonda', torna: 'Torna in macchina: il caffè si fredda!', tempo: 300, r: 7, parole: [['io', 'Dritto fino alla rotonda. E niente curve strette, che il thermos rotola.']] });
        await S.parla([['Piero', 'Il caffè! Allora mio cugino mi vuole bene. Non scendere, ci penso io: qui si resta in macchina.'], ['Piero', 'Il pieno te lo offro io. In paese invece non c’è nessuno e te la metti da solo: ricordatelo, quando sei di corsa.']], { scena: false });
        await pieno(S, v, 'benzina_statale', { conto: 'Piero', vai: 'Fermati alla pompa di Piero', torna: 'Torna in macchina', testo: 'Fatti fare il pieno da Piero', aiuto: 'Avvicinati alla colonnina e scegli «Fai benzina».' });
        await S.vai('distributore', { auto: v, testo: 'Riporta la macchina a Nunzio', torna: 'Torna in macchina', parole: [['io', 'Pieno, gratis e servito. Quasi quasi ci torno anche domani.']] }); await S.scendi();
      },
      async S => { const n = await S.persona('Nunzio', 'distributore', { lato: 6, modello: 'uomo01' }); await S.incontra(n, { testo: 'Ridai le chiavi a Nunzio' }); await S.parla([['Nunzio', 'E mi torni pure col pieno?! Domani ti do il thermos grande.', 'ride']]); S.relazione('Nunzio', 12, { numero: true }); S.relazione('Piero', 15, { numero: true }); }
    ]
  },
  tuffo: {
    titolo: 'L’acqua è bellissima', sotto: 'La piscina della Masseria e un bagnino molto annoiato', premio: 10, dopo: 2, da: 'Carlo', dove: 'piscina', lato: 0, modello: 'uomo02',
    invito: [['Carlo', 'Una persona! Una persona vera! Sono il bagnino e non salvo nessuno da tre settimane.', 'saluta'], ['Carlo', 'Fatti almeno una nuotata, ti prego. Solo per farmi sentire utile.']],
    tappe: [
      async S => {
        await S.parla([['io', 'E se affogo?'], ['Carlo', 'Magari! Cioè, no. Tranquill{o|a}: basta camminare nell’acqua, e nuoti.']]); const G = S.G, v = G.citta.vasche?.[0], P = S.P, c = v ? { x: (v.x0 + v.x1) / 2, z: (v.z0 + v.z1) / 2 } : posto(G, 'piscina'); S.obiettivo('Entra in piscina', { ...c, nome: 'Piscina' }); await S.finche(() => !v || !!P.nuota, { risolvi: () => { S.porta(c.x, c.z); P.nuota ||= S.prova ? { v } : null; } }); let m = 0, x = P.pos.x, z = P.pos.z, ora = -1; const T = 25;
        await S.finche(() => { const d = Math.hypot(P.pos.x - x, P.pos.z - z); x = P.pos.x; z = P.pos.z; if (P.nuota && d < 2) m += d; const k = Math.min(T, Math.floor(m)); if (k !== ora) S.obiettivo(`Nuota ${T} metri (${ora = k})`, { ...c, nome: 'Piscina' }); return m >= T; }, { risolvi: () => { m = T; } }); if (S.prova) P.nuota = null; S.G.suono?.suona?.('ok');
      },
      async S => { const c = await S.persona('Carlo', 'piscina', { lato: 0, modello: 'uomo02' }); await S.incontra(c, { testo: 'Esci dall’acqua e torna da Carlo' }); await S.parla([['Carlo', 'Stile perfetto. Purtroppo.', 'applaude'], ['Carlo', 'La piscina sta qui alla Masseria: quando hai caldo, buttati. E se ti viene un crampo, chiamami SUBITO.']]); S.relazione('Carlo', 12, { numero: true }); S.G.vita?.effetti?.({ divertimento: 25, igiene: 20 }); }
    ]
  },
  polvere: {
    titolo: 'Polvere e ulivi', sotto: 'La gara di campagna che non sta su nessun manifesto', premio: 20, dopo: 13, da: 'Rosario', dove: 'campagna', lato: 3, modello: 'uomo05',
    invito: [['Rosario', 'Hai sbagliato strada? No? Allora sei qui per la gara!', 'indica'], ['Rosario', 'Un chilometro e passa fra gli ulivi, tre rivali e nessun premio Nobel. Ci stai?']],
    tappe: [
      async S => { await S.parla([['io', 'E le regole?'], ['Rosario', 'Una: gli ulivi hanno trecento anni e tu no. Quindi li schivi tu.']]); await S.attivita('gara', { testo: 'Corri la gara fra gli ulivi', una: true, abilita: 'guida' }); },
      async S => { const r = await S.persona('Rosario', 'campagna', { lato: 3, modello: 'uomo05' }); await S.incontra(r, { testo: 'Torna da Rosario' }); await S.parla([['Rosario', 'Tu guidi come mio nonno. E mio nonno le ha vinte tutte!', 'applaude'], ['Rosario', 'Qui si corre quando si vuole: vieni e metti in moto. Le galline hanno la precedenza.']]); S.relazione('Rosario', 12, { numero: true }); }
    ]
  }
};
