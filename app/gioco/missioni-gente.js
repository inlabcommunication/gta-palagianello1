// Le missioni della gente del paese: extra, per ridere, fuori dalla storia. Chi le chiede sta in strada al suo posto (incarichi.js) e si fanno una volta sola.
// Stesse regole dei capitoli (S = regia). In piu': da = chi la chiede, dove = dove sta, dopo = missioni della storia finite prima che compaia, invito = che cosa dice per convincerti.
import { posto, puntoLibero } from './luoghi.js';
const lontano = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), caso = l => l[Math.random() * l.length | 0];
/** chi si lamenta a ogni botta mentre si guida */
const brontola = (S, v, chi, frasi) => { let u = -9, t = 0; return S.tieni(S.G.bus.su('urtoAuto', d => { if (d.v !== v || d.dv < 2 || t - u < 4) return; u = t; S.zitti(); S.strada([[chi, caso(frasi)]], 3).catch(() => { }); }), dt => { t += dt; }); };
/** un indovinello: niente freccia sulla mappa finche' non si perde troppo tempo */
async function indovinello(S, dove, testo, aiuto, r = 16) {
  const q = posto(S.G, dove), P = S.P; let t = 0, passo = 0; S.obiettivo(testo); S.aiuto('Niente freccia, stavolta: pensa a un posto del paese e vacci.', 7);
  await S.finche(dt => { t += dt; if (t > 75 && !passo) { passo = 1; S.aiuto('Un aiutino: ' + aiuto, 9); } if (t > 170 && passo === 1) { passo = 2; S.obiettivo(testo, { x: q.x, z: q.z, nome: q.nome }); S.aiuto('Va bene, te lo segno sulla mappa.', 5); } return lontano(S.G.fuoco, q) < r; }, { risolvi: () => { if (P.auto) return S.giu(); S.porta(q.x, q.z); } });
  S.G.suono?.suona?.('ok'); await S.scendi({ testo: 'È qui! Scendi e cerca il biglietto' }); const c = puntoLibero(S.G, q.x + 2.2, q.z + 1.6) || q; await S.raccogli([c], { cosa: 'sacchetto', testo: 'È qui: cerca il biglietto', invito: 'Prendi il biglietto' });
}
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
    titolo: 'Il tesoro di Palagianello', sotto: 'Quattro indovinelli, nessuna freccia', premio: 25, dopo: 4, da: 'Maestro Nardelli', dove: 'locomotiva', lato: 2, modello: 'uomo05',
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
    titolo: 'Tutti in piazza, si balla!', sotto: 'Un ballo a sorpresa che nessuno si aspetta', premio: 20, dopo: 5, da: 'Lucia', dove: 'arrivo', lato: 3, modello: 'donna02',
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
  }
};
