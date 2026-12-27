// La prima parte della storia: trenta missioni, scritte come una sceneggiatura che si legge dall'alto in basso. Qui le prime dieci (si conosce la gente e il paese); le altre venti stanno in capitoli-vita.js.
// Ogni capitolo ha delle tappe; ogni tappa e' un punto di controllo (si salva e si riprova da li), quindi deve poter ricominciare da sola.
// S e' la regia (regia.js). S.di(a, b): a = giochi il tuo personaggio e Nico ti guida; b = giochi Nico e con te c'e' Vito, appena arrivato in paese.
// 'amico' = Nico oppure Vito. 'io' = chi gioca. {o|a} = maschile o femminile secondo chi gioca.
import { posto, puntoLibero, strada } from './luoghi.js'; import * as Spiega from './spiega.js'; import { vestiDiram } from './furgone-diram.js'; import { autoNico, autoBlu, speciale, lei, presso } from './compagnia.js'; import { ASPETTO } from './attore.js'; import { coppia } from './padel-persone.js'; import { VITA } from './capitoli-vita.js';
export const CAPITOLI = [
  // ------------------------------------------------------------------ 1
  {
    titolo: 'Una nuova vita', premio: 10, sotto: 'Benvenuti a Palagianello', tappe: [
      async S => {
        const a = await S.persona('amico', null, { x: S.P.pos.x + Math.sin(S.P.r) * 1.8, z: S.P.pos.z + Math.cos(S.P.r) * 1.8, r: S.P.r + Math.PI }); await S.persona('Antonio', 'mixo', { lato: 1.6 }); await S.pausa(.6);
        await S.parla(S.di([
          ['Nico', 'Ehi, ciao! Tu devi essere quell{o|a} appena arrivat{o|a} in paese. Piacere, sono Nico!', 'saluta'], ['Nico', 'Mi occupo di comunicazione e aiuto le attività del paese a gestire i loro social. Quindi, chi meglio di me può farti conoscere un po’ di gente?'], ['Nico', '{nome}, giusto? Mi hanno detto che cerchi lavoro. Vieni con me: ti porto da Antonio, al Mixò. Facciamo due passi.']],
        [
          ['Vito', 'Ciao! Tu sei Nico, vero? Io sono Vito, sono appena arrivato in paese.', 'saluta'], ['Nico', 'Piacere! Mi occupo di comunicazione e aiuto le attività del paese a gestire i loro social. Chi meglio di me può farti conoscere un po’ di gente?'], ['Vito', 'Cerco lavoro. Mi hanno parlato di Antonio, al Mixò.'], ['Nico', 'È qui a due passi. Andiamo insieme, ti racconto il paese.']])); if (!S.ospite) await Spiega.telefono(S);
        S.aiuto(S.G.comandi?.tocco ? 'Cammina con la leva a sinistra, trascina a destra per guardarti intorno.' : 'Cammina con [W] [A] [S] [D], guarda col mouse, corri con [Maiusc].', 8);
        await S.accompagna(a, 'mixo', { lato: -1.6, via: [presso(S.G, 'locomotiva', 'arrivo', .5)], testo: S.di('Segui Nico fino al Mixò', 'Fai strada a Vito fino al Mixò'), parole: [['Nico', 'Facciamo il giro dalla locomotiva: così, se ti perdi, sai da dove ripartire.'], ['Nico', 'Al Mixò puoi fermarti a mangiare, prendere un caffè o passare un po’ di tempo con gli amici.'], ['Nico', 'In paese ci sono tante attività. Alcune potrebbero offrirti un lavoro, altre sono perfette per divertirti.'], ['Nico', 'Una volta che avrai conosciuto i proprietari, potrai tornare quando vorrai.']] });
      },
      async S => {
        await S.persona('amico', 'mixo', { lato: -1.6, resta: true }); const an = await S.persona('Antonio', 'mixo', { lato: 1.6 }); await S.incontra(an);
        await S.parla([['Nico', 'Eccoci arrivati! Antonio è un mio amico. Vediamo se ha qualcosa da far fare.'], ['Antonio', S.di('Ciao Nico! Abbiamo una nuova recluta? Bene, un paio di mani in più fanno sempre comodo. Vieni, ti faccio vedere come si fa un caffè.', 'Ciao Nico! Abbiamo una nuova recluta? Bene. Fagli vedere tu come si fa un caffè, che ho il bancone pieno.')]]);
        await S.attivita('caffe', { testo: 'Prepara il caffè al Mixò', colpi: 3, nome: 'Caffè', abilita: 'cocktail' }); S.relazione('Antonio', 8, { numero: true }); await S.parla([['Antonio', 'Brav{o|a}! Da oggi qui al Mixò puoi venire quando vuoi: entri, parli con me, fai i caffè e guadagni qualcosa.']]);
      },
      async S => { // tappa a se': se la consegna va male non si rifa' il caffe'
        await S.persona('Antonio', 'mixo', { lato: 1.6 });
        await S.parla([['Antonio', 'Però! Adesso serve qualcuno che porti due caffè in Comune, prima che si freddino. Qui fuori c’è una cinquecento con le chiavi: se vuoi far prima, prendila. Ma piano nelle curve!']]);
        const c5 = await S.auto('cinquecento', 'cinquecento', 'mixo', { tinta: '#c9302c' }); let via5 = S.segna('cinquecento', c5, { icona: 'auto', nome: 'Cinquecento' }); S.finche(() => S.P.auto || Math.hypot(S.P.pos.x - c5.pos.x, S.P.pos.z - c5.pos.z) > 60).then(() => via5(), () => { });
        const giu = await S.inMano('vassoio'); await S.vai('comune', { testo: 'Porta i caffè in Comune', tempo: 260 }); giu(); S.paga(5, 'mancia dal Comune');
        await S.strada([['io', 'Consegnati, e sono ancora caldi!']], 3);
      },
      async S => {
        const a = await S.persona('amico', 'comune', { lato: 2 }), v = await autoNico(S, 'comune'); await S.incontra(a);
        await S.parla(S.di([['Nico', 'Grande! Hai appena guadagnato i tuoi primi soldi a Palagianello. Niente male come inizio!'], ['Nico', 'Però immagino che avrai bisogno anche di un posto dove dormire, no? Ti porto alla Masseria Sacramento, da Enrico. Prendiamo la mia, il Maggiolino rosso: guida tu!']], [['Vito', 'I miei primi soldi a Palagianello! Adesso mi manca solo un posto dove dormire.'], ['Nico', 'Ti porto alla Masseria Sacramento, da Enrico. Prendiamo la mia, il Maggiolino rosso: sali, guido io.']]));
        await S.sali(v, { con: ['amico'], testo: S.di('Sali sul Maggiolino di Nico', 'Sali sul tuo Maggiolino') }); await S.persona('Chef Enrico', 'masseria', { lato: 1.7 });
        await S.vai('masseria', { auto: v, testo: 'Vai alla Masseria Sacramento', parole: [['Nico', 'La strada più bella è questa: ulivi, muretti a secco e nessuno che suona il clacson.'], ...Spiega.QUIETE, ['amico', S.di('Il navigatore è sulla mappa: segui la linea e ci siamo.', 'Bello, qui. In città mi svegliavo con i clacson.')]] }); await S.scendi();
      },
      async S => {
        await S.persona('amico', 'masseria', { lato: -1.7 }); const e = await S.persona('Chef Enrico', 'masseria', { lato: 1.7 }); await S.incontra(e);
        await S.parla([['Nico', S.di('Enrico! Ti ho portato una persona nuova. È appena arrivata in paese e sta cercando di costruirsi una nuova vita.', 'Enrico! Ti ho portato un nuovo ospite. È appena arrivato in paese e sta cercando di costruirsi una nuova vita.')], ['Chef Enrico', S.di('Benvenut{o|a} alla Masseria Sacramento! Qui puoi stare tranquill{o|a}. C’è la tua stanza, e il parcheggio dove lasciare i tuoi veicoli.', 'Benvenuti alla Masseria Sacramento! C’è posto per tutti e due, e il parcheggio dove lasciare i veicoli.')], ['Chef Enrico', S.di('Torna ogni tanto: qui dormi, ti rimetti in sesto e salvi i progressi. Basta entrare in casa.', 'Tornate ogni tanto: qui si dorme e ci si rimette in sesto.')], !S.ospite && ['Chef Enrico', 'Entra, ti faccio vedere come funziona.']]); if (!S.ospite) await Spiega.casa(S);
        await S.parla([['Chef Enrico', 'E se vuoi lavorare, qui al ristorante c’è sempre bisogno: in cucina o ai tavoli, e ti pago.'],
          S.di(['Nico', 'Adesso hai un posto dove stare, qualche soldo in tasca e conosci già qualcuno. Il Maggiolino te lo lascio qui, così domani torni in paese. E ti lascio il mio numero: chiamami quando vuoi!'], ['Vito', 'Un posto dove stare, qualche soldo in tasca e conosco già qualcuno. Grazie, Nico: ti chiamo domani!'])]);
        S.relazione('Chef Enrico', 8, { numero: true }); S.relazione('Nico', 10, { numero: true }); S.aiuto('Dormi in casa, alla Masseria, per salvare la partita.', 8);
      }]
  },
  // ------------------------------------------------------------------ 2
  {
    titolo: 'Una giornata movimentata', premio: 25, sotto: 'Una foto e un anello', chiama: ['amico', S => S.di([(S.G.stato.ora > 5 && S.G.stato.ora < 13 ? 'Buongiorno! Dormito bene?' : 'Ehi, sono Nico!') + ' Oggi devo passare da alcune attività per fare dei contenuti. Ti va di accompagnarmi? Magari trovi un’altra occasione di lavoro.', 'Ci vediamo davanti a VisionOttica.'], [(S.G.stato.ora > 5 && S.G.stato.ora < 13 ? 'Buongiorno Nico! Dormito bene?' : 'Ciao Nico, sono Vito!') + ' Se oggi fai il giro delle attività per le foto, vengo a darti una mano.', 'Ti aspetto davanti a VisionOttica.'])],
    tappe: [
      async S => {
        const a = await S.persona('amico', 'ottica', { lato: -1.8 }), m = await S.persona('Mariangela', 'ottica', { lato: 1.6 }); await S.incontra(a, { testo: `Raggiungi ${a.nome} da VisionOttica` });
        await S.parla([['Nico', 'Lei è Mariangela. Le curo le foto delle nuove montature.'], ['Mariangela', S.di('Piacere! Se ti serve un paio di occhiali, sai dove trovarmi.', 'Piacere, Vito! Se ti serve un paio di occhiali, sai dove trovarmi.')], ['Nico', S.di('Fai tu le foto agli occhiali nuovi: la macchina fotografica è questa.', 'Mi servono le foto dei cinque occhiali nuovi, e siamo a posto.')], ['Mariangela', 'La vetrina è ancora al buio: cercali con l’obiettivo. Sono cinque, voglio vederli tutti!']]); S.relazione('Mariangela', 8, { numero: true });
        await S.attivita('vetrina', { testo: 'Fotografa i cinque occhiali in vetrina', colpi: 3, nome: 'Foto', abilita: 'fotografia' }); void m;
      },
      async S => {
        const m = await S.persona('Mariangela', 'ottica', { lato: 1.6 }), giu = await S.inMano('macchina_foto'); await S.incontra(m, { testo: 'Consegna le foto a Mariangela', invito: 'Consegna le foto' }); giu();
        await S.parla([['io', 'Cinque occhiali, cinque foto: guarda come sono venute.'], ['Mariangela', 'Che belle! Le nuove montature sembrano gioielli. Questi sono per te.'], ['Mariangela', 'E torna quando vuoi: qui da VisionOttica puoi aiutare i clienti a scegliere gli occhiali, e guadagni.'], ['Nico', 'Adesso passa da Stefano, ad Arte Oro. Ha un lavoro delicato da finire.']]); S.paga(10, 'foto per VisionOttica'); S.relazione('Mariangela', 6);
      },
      async S => {
        const st = await S.persona('Stefano', 'arteoro', { lato: 1.5 }); await S.incontra(st, { testo: 'Passa da Stefano, ad Arte Oro' });
        await S.parla([['Stefano', S.di('Nico mi ha parlato di te. Qui ogni pezzo si fa con pazienza.', 'Nico, giusto in tempo. Qui ogni pezzo si fa con pazienza.')], ['Stefano', 'C’è un anello da fare: due ragazzi si sposano domani e io ho le mani piene. Vieni al banco, lo facciamo insieme.', 'indica']]); S.relazione('Stefano', 8, { numero: true });
        await S.attivita('cesello', { testo: 'Fai l’anello con Stefano', colpi: 4, nome: 'Anello', abilita: 'carisma', dati: { anello: true } });
        await S.parla([['Stefano', 'Guarda come brilla! Domani, quando si dicono sì, c’è anche un po’ del tuo.'], ['Stefano', 'Se ti va di lavorare, qui ad Arte Oro il banco è sempre pronto: passi, fai un pezzo e ti pago.']]); S.paga(10, 'anello per gli sposi');
      }]
  },
  // ------------------------------------------------------------------ 3
  {
    titolo: 'La prima automobile', premio: 30, sotto: 'Ricambi, olio e consegne in furgone', chiama: ['amico', S => S.di(['Girare a piedi è scomodo, eh? Il Maggiolino mi serve, ma in garage ho una vecchia auto blu che non usa nessuno: te la regalo. Ha qualche problemino: passiamo da DIRAM, conosco le persone giuste.', 'La trovi parcheggiata vicino al Mixò, con le chiavi dentro.'], ['Nico, quella vecchia auto blu che tieni in garage ha un rumore strano. Non è meglio portarla da DIRAM?', 'È parcheggiata vicino al Mixò, con le chiavi dentro.'])],
    tappe: [
      async S => { const v = await autoBlu(S, 'mixo'); await S.sali(v, { testo: 'Prendi l’auto blu vicino al Mixò' }); S.strada([['io', 'Qualche problemino, eh? Pare un frullatore.']], 4).catch(() => { }); await S.vai('diram', { auto: v, testo: 'Porta l’auto da DIRAM, da Gianmarco' }); await S.scendi(); },
      async S => {
        await autoBlu(S, 'diram'); const g = await S.persona('Gianmarco', 'diram', { lato: 1.6 }); await S.incontra(g); await S.parla([['Gianmarco', 'Vediamo... qui servono dei ricambi. Trova quelli giusti sullo scaffale, ma svelt{o|a}: i clienti aspettano!']]);
        await S.attivita('ricambi', { testo: 'Trova i ricambi giusti da DIRAM', colpi: 3, nome: 'Ricambi', abilita: 'meccanica' }); S.relazione('Gianmarco', 10, { numero: true });
        await S.parla([['Gianmarco', 'Perfetto, tra poco l’auto è come nuova. Mentre la sistemo mi fai un favore? Il furgone è già carico di ricambi: tre consegne in giro per il paese.'], ['io', 'Col furgone DIRAM? Affare fatto.'], ['Gianmarco', 'È grosso: nelle strade strette vai piano, che i pacchi dietro ballano.']]);
      },
      async S => {
        const v = await S.auto('furgoneDiram', 'furgone', 'diram', { salta: 1, tinta: '#eeeeec' }), carico = vestiDiram(S, v, 3); S.nonRompere(v, 'Il furgone è da buttare'); await S.sali(v, { testo: 'Sali sul furgone di Gianmarco' });
        const resta = await S.consegne(v, ['paresteta', 'stazione', 'distributore'], { tempo: 420, testo: 'Consegna i ricambi col furgone', torna: 'Torna sul furgone', fatta: () => carico.scarica() }); if (resta > 120) { S.paga(10, 'consegne veloci'); S.strada([['io', 'Tre su tre, e in anticipo.']], 3).catch(() => { }); }
        await S.vai('diram', { auto: v, testo: 'Riporta il furgone a Gianmarco', torna: 'Torna sul furgone' }); await S.scendi();
      },
      async S => {
        const g = await S.persona('Gianmarco', 'diram', { lato: 1.6 }), v = await autoBlu(S, 'diram'); await S.incontra(g); await S.parla([['Gianmarco', 'L’auto è pronta: provala. Se la rovini, la porti qui da DIRAM e io cambio i pezzi.'], ['Gianmarco', 'E se vuoi guadagnare, vieni al banco: i ricambi da sistemare non mancano mai.'], S.di(['io', 'Adesso sì che si ragiona. Grazie!'], ['io', 'Come nuova. Grazie, Gianmarco!'])]);
        if (v.telaio) v.telaio.danni = 0; v.danni = 0; S.M.regala(S, 'blu', v); S.G.bus.di('notifica', { titolo: 'L’auto blu è tua', testo: 'Lasciala alla Masseria quando dormi: la ritrovi lì.', icona: 'auto', tempo: 6 });
      }]
  },
  // ------------------------------------------------------------------ 4
  {
    titolo: 'Nuove conoscenze', premio: 25, sotto: 'Una serata al Mixò', chiama: ['amico', S => S.di(['Stasera si va al Mixò. Niente lavoro: vieni a conoscere un po’ di gente!'], ['Stasera si va al Mixò? Voglio conoscere un po’ di gente!'])],
    tappe: [
      async S => {
        await S.vai('mixo', { testo: 'Vai al Mixò' }); await S.ora(20, 'La serata comincia alle 20', { fino: 5 }); const an = await S.persona('Antonio', 'mixo', { lato: 1.6 }); await S.persona('amico', 'mixo', { lato: -1.6 }); await S.incontra(an);
        await S.parla([['Antonio', 'Stasera c’è il pienone e mi serve una mano al bancone. Prepara due cocktail, dai.']]); await S.attivita('barman', { testo: 'Prepara due cocktail al Mixò', colpi: 2, nome: 'Cocktail', abilita: 'cocktail' }); S.relazione('Antonio', 6);
      },
      async S => {
        const a = await S.persona('amico', 'mixo', { lato: -1.6 }); await S.incontra(a); await S.parla([S.di(['Nico', 'C’è una persona che vorrebbe conoscerti.'], ['Vito', 'Nico, guarda: c’è chi vorrebbe conoscerti.'])]);
        const i = await S.scegli('Chi vuoi conoscere?', ['Giulia', 'Luca', 'Solo amici, per ora']), n = ['Giulia', 'Luca'][i]; S.G.stato.amica = n || null; S.mem.festeggiata = n || 'Giulia'; const q = n || 'Giulia', p = await S.persona(q, 'mixo', { lato: -3.4 }); await S.incontra(p);
        await S.parla(n ? [[q, `Ciao! Io sono ${q}. Ti ho vist{o|a} dietro al bancone: te la cavi.`], ['io', 'Dici? Allora il prossimo cocktail lo offro io.'], [q, 'Ci conto. Magari una sera di queste facciamo un giro fino al castello.']] : [[q, `Ciao! Io sono ${q}, un’amica di Antonio. Benvenut{o|a} nella compagnia!`], ['io', 'Grazie! Mi sa che qui mi trovo bene.'], [q, 'Il venerdì siamo sempre qui. Sei dei nostri.']]); S.relazione(q, n ? 20 : 12, { numero: true });
      },
      async S => {
        const q = speciale(S), an = await S.persona('Antonio', 'mixo', { lato: 1.6 }); await S.persona(q, 'mixo', { lato: -3.4 }); const p = posto(S.G, 'mixo'), s = strada(S.G, 'mixo', 0), B = []; for (let i = 0; i < 3; i++) B.push(await S.persona(['Forestiero', 'Compare', 'Terzo'][i], null, { x: s.x + s.dx * (i * 1.6 - 1.6) , z: s.z + s.dz * (i * 1.6 - 1.6), r: Math.atan2(p.x - s.x, p.z - s.z), modello: ['uomo02', 'uomo05', 'uomo01'][i], salute: [95, 75, 60][i], forza: .8 }));
        await S.vai('mixo', { testo: 'Fuori dal Mixò c’è qualcuno che fa casino: va’ a vedere', r: 5 }); await S.parla([['Forestiero', 'E allora? Il conto non lo paghiamo. Che fai, mi cacci tu?'], ['Antonio', 'Qui si paga e si va via con educazione. Ultima volta che lo dico.'], ['io', 'Avete sentito Antonio.'], ['Forestiero', 'E tu chi saresti? Vieni qua, vieni.']]);
        await S.picchia(B, { testo: 'Difendi il Mixò: mettili a terra' }); await S.incontra(an); await S.parla([['Antonio', 'Mamma mia, che mani! Quelli non tornano più. Da stasera al Mixò hai sempre un posto: anche dietro al bancone, coi cocktail, se vuoi guadagnare.'], [q, 'Tutto bene? Vieni, siediti un attimo con noi.']]); S.relazione('Antonio', 12); S.relazione(q, 8); S.paga(15, 'da parte di Antonio');
      }]
  },
  // ------------------------------------------------------------------ 5
  {
    titolo: 'Un regalo speciale', premio: 30, sotto: 'Un pacchetto da non perdere di vista', chiama: ['amico', S => { const n = speciale(S), chi = lei(n) ? 'lei' : 'lui'; return S.G.stato.amica ? [`Tra poco è il compleanno di ${n}... Vuoi fare bella figura con ${chi}? Passa da Stefano, ad Arte Oro.`] : [`Tra poco è il compleanno di ${n}. Siete amici, no? Un pensiero ci sta: passa da Stefano, ad Arte Oro.`]; }],
    tappe: [
      async S => {
        const n = speciale(S), st = await S.persona('Stefano', 'arteoro', { lato: 1.5 }); await S.incontra(st, { testo: 'Scegli un regalo da Stefano' }); await S.parla([['Stefano', 'Puoi comprare un pezzo pronto, oppure lo facciamo insieme.']]);
        const i = await S.scegli(`Il regalo per ${n}`, [{ testo: 'Un ciondolo pronto (20 €)', spento: (S.G.stato.soldi || 0) < 20 }, 'Lo facciamo insieme al banco']); if (i === 0 && S.paga(-20, 'ciondolo da Arte Oro')) S.mem.regalo = 'comprato'; else { S.mem.regalo = 'fatto a mano'; await S.attivita('cesello', { testo: 'Lavora il ciondolo con Stefano', colpi: 4, nome: 'Cesello', abilita: 'carisma' }); } S.relazione('Stefano', 6);
        await S.parla([['Stefano', 'Bello. Per completare il pacchetto, da Paresteta preparano i cofanetti: ho già avvisato lo staff.']]);
      },
      async S => {
        const v = await S.auto('corriere', 'berlina', 'paresteta', { tinta: '#3a3f45' }), st = await S.persona('Mariagrazia', 'paresteta', { lato: 1.5 }); await S.incontra(st, { testo: 'Ritira il cofanetto da Paresteta', invito: 'Parla con Mariagrazia' });
        await S.parla([['Mariagrazia', 'Il cofanetto per il compleanno? Oh no... l’ha appena preso quel signore, con la berlina grigia. Avrà scambiato i sacchetti!'], ['io', 'Lo seguo. Se lo fermo in mezzo alla strada si spaventa: meglio vedere dove va.'], ['Mariagrazia', 'Prendi un’auto e tieniti a distanza. Lui è uno che si agita!']]);
      },
      async S => {
        const v = await S.auto('corriere', 'berlina', 'paresteta', { tinta: '#3a3f45' }), mio = await S.auto('prestito', 'cittadina', 'paresteta', { salta: 2 }), g = await S.persona('Signore distratto', null, { x: v.pos.x + 2, z: v.pos.z, modello: 'uomo04' }); g.sali(v, 'guida', true); await S.sali(mio, { testo: 'Sali sull’auto di Mariagrazia' });
        await S.pedina(v, g, ['comune', 'stazione', 'castello'], { testo: 'Segui la berlina grigia senza farti notare' }); await S.scendi(); if (g.auto) await new Promise(ok => { g.scendi(ok); if (S.prova) { g.scendiSubito(); ok(); } }); await S.incontra(g, { testo: 'Parla con il signore distratto' });
        await S.parla([['Signore distratto', 'Il sacchetto? Madonna mia, è vero! Io avevo preso uno shampoo, e qui c’è un cofanetto col fiocco...'], ['io', 'Capita. Tenga il suo, io prendo il mio.'], ['Signore distratto', 'E io che mi credevo inseguito dai ladri!']]); S.mem.cofanetto = true;
      },
      async S => {
        const n = speciale(S), p = await S.persona(n, 'mixo', { lato: -1.8 }), giu = await S.inMano('sacchetto'); await S.incontra(p, { testo: `Porta il regalo a ${n}, al Mixò` }); giu();
        await S.parla(S.G.stato.amica ? [['io', 'Auguri! Questo è per te.'], [n, `Che bel pensiero! ${S.mem.regalo === 'comprato' ? 'È bellissimo.' : 'E l’hai fatto tu? Con le tue mani?'}`], [n, 'Mi sa che quel giro fino al castello lo facciamo davvero.']] : [['io', 'Auguri! Da parte di un{ amico|’amica}.'], [n, `Che bel pensiero! ${S.mem.regalo === 'comprato' ? 'È bellissimo.' : 'E l’hai fatto tu? Con le tue mani?'}`], [n, 'Gli amici così si tengono stretti. Vieni, brindiamo con gli altri!']]); S.relazione(n, 22);
      }]
  },
  // ------------------------------------------------------------------ 6
  {
    titolo: 'Una giornata di sole', premio: 30, sotto: 'Occhiali nuovi e strada libera', chiama: ['amico', S => S.di([`${S.G.stato.ora > 6 && S.G.stato.ora < 17 ? 'C’è un sole che spacca' : 'Domani danno un sole che spacca'}: ti servono degli occhiali. Passa da VisionOttica.`, 'Poi ti porto a una garetta tra amici, in campagna.'], [`Nico, ${S.G.stato.ora > 6 && S.G.stato.ora < 17 ? 'c’è' : 'domani danno'} un sole che spacca! Passa da VisionOttica a prendere gli occhiali.`, 'Poi andiamo a quella garetta tra amici, in campagna?'])],
    tappe: [
      async S => {
        const m = await S.persona('Mariangela', 'ottica', { lato: 1.6 }); await S.incontra(m, { testo: 'Scegli gli occhiali da Mariangela' }); await S.parla([['Mariangela', 'Prima li montiamo insieme, poi li provi.']]); await S.attivita('occhiali', { testo: 'Monta gli occhiali con Mariangela', colpi: 2, nome: 'Montatura' });
        await S.parla([['Mariangela', 'Ti stanno benissimo. Tienili pure, te li regalo!']]); S.G.stato.look.occhiali ||= 'sole'; S.G.bus.di('look', S.G.stato.look); S.relazione('Mariangela', 10);
      },
      async S => {
        const a = await S.persona('amico', 'chiesa_sopra', { lato: 1.8 }); await S.auto('gara', 'sportiva', null, { ...S.M.griglia(0), tinta: '#b3261e' }); await S.persona('Michele', 'chiesa_sopra', { lato: -3.2, modello: 'uomo04' }); await S.persona('Mimmo', 'chiesa_sopra', { lato: 3.2 }); await S.persona('Sergio', 'chiesa_sopra', { lato: 4.6 }); await S.persona('Donato', 'chiesa_sopra', { lato: 6, modello: 'uomo05' });
        await S.incontra(a, { testo: `Raggiungi ${a.nome} alla chiesa della Madonna delle Grazie` }); await S.parla([['amico', 'Eccoti! Quattro Stoccarda tutte uguali: vince chi guida meglio. Si parte da qui, dalla chiesa, si gira tutto il paese e si arriva in piazza.'], ['Michele', 'La rossa è mia e oggi te la presto. Ho scommesso su di te, quindi vedi di vincere. E non me la graffiare!', 'indica'], ['Mimmo', 'Stessa macchina, stesso motore. Oggi non avete scuse.'], ['Sergio', 'Io non lascio passare nessuno, vi avviso.'], ['Donato', 'E io se serve una spallata la do.'], ['amico', 'Il percorso è segnato in giallo sulla mappa: il cerchio verde è la prossima tappa. E occhio: la strada è aperta, in giro ci sono le auto della gente.']]);
      },
      async S => {
        await S.persona('amico', 'chiesa_sopra', { lato: 1.8 }); const v = await S.auto('gara', 'sportiva', null, { ...S.M.griglia(0), tinta: '#b3261e' }), r1 = await S.auto('rivale1', 'sportiva', null, { ...S.M.griglia(1), tinta: '#e9e6dc' }), r2 = await S.auto('rivale2', 'sportiva', null, { ...S.M.griglia(2), tinta: '#1f5b45' }), r3 = await S.auto('rivale3', 'sportiva', null, { ...S.M.griglia(3), tinta: '#23405f' });
        await S.sali(v, { testo: 'Sali sulla rossa' }); const p1 = await S.persona('Mimmo', null, { x: r1.pos.x + 2, z: r1.pos.z, resta: true }), p2 = await S.persona('Sergio', null, { x: r2.pos.x + 2, z: r2.pos.z, resta: true }), p3 = await S.persona('Donato', null, { x: r3.pos.x + 2, z: r3.pos.z, resta: true, modello: 'uomo05' }); await S.gara(v, [[r1, p1], [r2, p2], [r3, p3]], S.M.giroPaese(), { passo: 21, finale: 24, bravura: 1.08, traffico: .8, arrivo: true, duello: { tutti: true, paese: 21, dritto: 30, limite: 42, arrivo: 1, ogni: 5, forza: 8, gira: 2 } });
        await S.parla([['Mimmo', 'Cazzo, hai vinto! Io ho spinto per tutta la strada e non ti ho pres{o|a} mai.', 'esulta'], ['Sergio', 'Partivi pure ultim{o|a}... Tutte macchine uguali: qui c’è poco da dire.'], ['Donato', 'Le spallate te le ho date, eh! Niente, sei rimast{o|a} in strada.'], ['io', 'Bella gara, ragazzi. Alla prossima!']]);
      },
      async S => { /* il padrone della rossa si riprende la macchina e paga la scommessa */
        const v = await S.auto('gara', 'sportiva', null, { ...S.M.griglia(0), tinta: '#b3261e' }), P = S.P, d = S.M.giroPaese().at(-1), q = { x: P.pos.x + Math.sin(P.r) * 9, z: P.pos.z + Math.cos(P.r) * 9 }; if (P.auto) S.giu(); if (Math.hypot(v.pos.x - P.pos.x, v.pos.z - P.pos.z) > 60) { const s = strada(S.G, d, 1.3); v.fisica(false).metti(s.x, s.z, s.r); }
        const m = await S.persona('Michele', null, { ...(puntoLibero(S.G, q.x, q.z, { giri: 6 }) || q), modello: 'uomo04', resta: true }), a = await S.persona('amico', null, { ...(puntoLibero(S.G, q.x + 1.2, q.z + 1, { giri: 6 }) || q), resta: true }); if (Math.hypot(m.pos.x - P.pos.x, m.pos.z - P.pos.z) > 25) m.metti(q.x, q.z, P.r + Math.PI); m.vai({ x: P.pos.x + Math.sin(P.r) * 1.7, z: P.pos.z + Math.cos(P.r) * 1.7 }, { passo: 2.6 }); a.segui(2.2);
        await S.incontra(m, { testo: 'Arriva Michele, il padrone della rossa', invito: 'Parla con Michele' });
        await S.parla([['Michele', 'Ottima gara! Lo sapevo, avevo scommesso su di te.', 'esulta'], ['Michele', 'Beh, adesso ridammi la macchina. E prenditi i soldi: questa è la tua parte.', 'da'], ['io', 'Le chiavi sono nel quadro. Neanche un graffio... quasi.'], ['amico', 'Hai visto? In paese stasera parlano solo di te.']]);
        S.paga(80, 'la tua parte della scommessa'); S.G.vita?.effetti?.({ divertimento: 30 }); S.relazione('Michele', 8); S.obiettivo('Michele si riprende la rossa'); const via = [S.parte(m, v)]; for (const [n, k] of [['Mimmo', 'rivale1'], ['Sergio', 'rivale2'], ['Donato', 'rivale3']]) { const p = S.attori.get(n), w = S.auto_.get(k); if (p && w) via.push(S.pausa(1.2 * via.length).then(() => S.parte(p, w))); } await Promise.all(via); await S.pausa(2.5);
      }]
  },
  // ------------------------------------------------------------------ 7
  {
    titolo: 'Un compleanno da organizzare', premio: 35, sotto: 'Una torta, tante buche', chiama: ['amico', S => S.di(['Enrico compie gli anni! Serve una torta: vai da Sublime Tentazione.', 'E prima passa da Paresteta: hanno preparato un pacchetto per lui.'], ['Nico, Enrico compie gli anni! La torta la prendiamo da Sublime Tentazione?', 'E da Paresteta hanno preparato un pacchetto per lui.'])],
    tappe: [
      async S => { const st = await S.persona('Mariagrazia', 'paresteta', { lato: 1.5 }); await S.incontra(st, { testo: 'Ritira il pacchetto da Paresteta', invito: 'Parla con Mariagrazia' }); await S.parla([['Mariagrazia', 'Ecco i prodotti per la festa: barba, capelli e un profumino. Così Enrico si presenta a dovere.'], ['io', 'Non riconosceranno più lo chef. Grazie!'], ['Mariagrazia', 'E se cerchi lavoro, passa da Paresteta: con le tinte una mano serve sempre, e ti paghiamo.']]); S.mem.pacchetto = true; S.relazione('Paresteta', 8); },
      async S => { const p = await S.persona('Angelo', 'sublime', { lato: 1.5 }); await S.incontra(p, { testo: 'Prepara la torta da Sublime Tentazione', invito: 'Parla con Angelo' }); await S.parla([['Angelo', 'La torta la facciamo insieme. Attenzione alle dosi!']]); await S.attivita('dolci', { testo: 'Prepara la torta', colpi: 3, nome: 'Torta', abilita: 'cucina' }); await S.parla([['Angelo', 'Un capolavoro. Quando vuoi, qui da Sublime Tentazione puoi venire a fare i dolci e guadagnare.'], ['Angelo', 'Il furgone è qui davanti: guida come se portassi tua nonna, sennò arriva una frittata.']]); S.relazione('Sublime Tentazione', 10); },
      async S => {
        const v = await S.auto('furgone', 'furgone', 'sublime', { tinta: '#f1e6da' }); await S.sali(v, { testo: 'Sali sul furgone con la torta' }); const t = S.fragile(v, 'Torta'); S.aiuto('La torta si rovina con le botte, ma anche con le curve veloci, le frenate secche e le buche: guida morbido.', 8);
        await S.vai('masseria', { auto: v, testo: 'Porta la torta alla Masseria, intera', tempo: 480, torna: 'Torna sul furgone' }); S.mem.torta = t.resta(); t(); await S.scendi();
      },
      async S => {
        const e = await S.persona('Chef Enrico', 'masseria', { lato: 1.7 }); await S.persona('amico', 'masseria', { lato: -1.7 }); await S.persona('Antonio', 'masseria', { lato: 3.4 }); const giu = await S.inMano('scatola'); await S.incontra(e, { testo: 'Fai la sorpresa a Enrico', invito: 'Sorpresa!' }); giu(); for (const n of ['amico', 'Antonio']) S.attori.get(n === 'amico' ? S.amico : n)?.fai('applaude', { ciclo: true, fade: .3 });
        await S.parla([['io', 'Tanti auguri, Enrico!'], ['Chef Enrico', (S.mem.torta ?? 1) > .7 ? 'Ma... per me? E questa torta è perfetta! Sono senza parole.' : 'Ma... per me? La torta ha preso qualche buca, però il pensiero è intero. Sono senza parole!'], ['Antonio', 'Allora stappiamo, prima che si commuove.']]); S.relazione('Chef Enrico', 16); S.G.vita?.effetti?.({ socialita: 30, fame: 30, divertimento: 20 });
      }]
  },
  // ------------------------------------------------------------------ 8
  {
    titolo: 'La sfida sportiva', premio: 40, sotto: 'Due contro due al Pala Padel', chiama: ['amico', S => S.di(['Ciao! Oggi si gioca a padel e mi manca il quarto: giochi con me?', 'Però mi si è aperta la borsa per strada: ho perso cinque palline lì intorno. Dammi una mano a ritrovarle.'], ['Ciao Nico! Oggi si gioca a padel e mi manca il quarto: giochi con me?', 'Però mi si è aperta la borsa per strada: ho perso cinque palline lì intorno. Mi aiuti a ritrovarle?'])],
    tappe: [
      async S => { await S.vai('padel', { testo: 'Vai al Pala Padel', r: 14 }); const s = strada(S.G, 'padel'), L = []; for (const [d, l] of [[-34, 3.4], [-17, -3.4], [6, 3.6], [22, -3.4], [40, 3.4]]) { const q = S.G.rete.lungo(s.arco, s.d + d); L.push({ x: q.x - q.dz * l, z: q.z + q.dx * l }); } await S.raccogli(L, { cosa: 'pallina_padel', testo: 'Ritrova le palline intorno al Pala Padel', invito: 'Raccogli la pallina' }); },
      async S => { const a = await S.persona('amico', 'padel', { lato: 1.6 }); await S.incontra(a, { testo: `Riporta le palline a ${a.nome}` }); const C = coppia(a.nome, ASPETTO[a.nome]?.[0]); await S.parla([['amico', 'Ci sono tutte, grande! Vieni, gioca con me: mi serve il quarto.'], ['io', 'Il quarto?'], ['amico', `A padel si gioca due contro due. Io e te contro ${C[1].nome} e ${C[2].nome}: ci aspettano già in campo.`], ['amico', 'Tu copri un lato, io copro l’altro. Quando dico “mia!”, la prendo io. Andiamo!']]); await S.attivita('padel', { testo: `Vinci la partita in coppia con ${a.nome}`, colpi: 5, nome: 'Scambi', abilita: 'padel', dati: { squadra: C } }); await S.parla([['amico', `Che coppia! ${C[1].nome} e ${C[2].nome} non ci credono ancora.`], ['amico', 'Quando vuoi rigiocare, qui al Pala Padel il Direttore Menzcuggi ti trova sempre i compagni.']]); S.relazione(a.nome, 12); S.G.vita?.effetti?.({ divertimento: 25, energia: -10 }); }]
  },
  // ------------------------------------------------------------------ 9
  {
    titolo: 'Lavorare con Nico', premio: 60, sotto: 'InLab Communication', chiama: ['amico', S => S.di(['Ormai conosci tutti. Ti va di lavorare con me in InLab Communication?', 'Ti aspetto in piazza, vicino alla locomotiva.'], ['Nico, voglio imparare il tuo mestiere. Mi prendi a lavorare con te in InLab Communication?', 'Ti aspetto in piazza, vicino alla locomotiva.'])],
    tappe: [
      async S => { const a = await S.persona('amico', 'arrivo', { lato: 1.5 }); await S.incontra(a); await S.parla(S.di([['Nico', 'Eccoti, vieni! Oggi in ufficio sono solo: Ilaria e Giusy non ci sono, sono fuori.'], ['Nico', 'Potresti farmi tu un favore? Mi puoi fare tu le tre foto? La locomotiva, il Mixò e il castello.'], ['io', 'Tre foto. Che sarà mai?'], ['Nico', 'Grande! Ecco la macchina fotografica: trattala bene.']], [['Vito', 'Eccomi, Nico! Da dove cominciamo?'], ['Nico', 'Ilaria e Giusy oggi sono fuori, e servono tre foto: la locomotiva, il Mixò e il castello.'], ['Vito', 'Allora ci pensiamo noi. Tu scatti, io guardo e imparo.']])); await S.fotografa('locomotiva', { nome: 'la locomotiva', lontano: 12 }); },
      async S => { await S.fotografa('mixo', { nome: 'il Mixò', lontano: 8 }); },
      async S => { await S.fotografa('castello', { nome: 'il castello', lontano: 26 }); },
      async S => {
        await S.strada([['Carabiniere', 'Ehi, tu! Che cosa fai lì con quella macchina fotografica? Fermati!'], ['io', 'Ma è per lavoro... Vabbè, qui è meglio sparire.']], 4); const f = await S.auto('fuga', 'cittadina', 'castello', { tinta: '#d9b23c' }); S.segna('fuga', f, { icona: 'auto', nome: 'Auto' }); S.voluta = f; S.strada([['amico', 'La gialla lì vicino è di un amico, ha le chiavi: salta su!']], 4).catch(() => { }); S.obiettivo('Sali sull’auto gialla e sparisci', f.pos); let t = 0; await S.finche(dt => (t += dt) > 22 || S.P.auto, { risolvi: () => { t = 99; } }); S.voluta = null; await S.semina(2, { testo: 'È un equivoco: semina i carabinieri', tenace: true }); await S.strada([['amico', 'Niente paura, ho chiamato io in caserma: tutto chiarito. Porta le foto!']], 4);
      },
      async S => { const a = await S.persona('amico', 'arrivo', { lato: 1.5 }); await S.incontra(a, { testo: `Consegna le foto a ${a.nome}, in piazza` }); await S.parla(S.di([['Nico', 'Ottimo lavoro. Il cliente sarà contento, e anche il portafoglio.'], ['Nico', 'Da oggi in InLab c’è una scrivania col tuo nome.']], [['Vito', 'Ho capito: il mestiere è metà foto e metà gambe.'], ['Nico', 'Ottimo lavoro anche tuo. Il cliente sarà contento, e anche il portafoglio.']])); S.relazione('Nico', 15); S.relazione('Vito', S.ospite ? 15 : 0); }]
  },
  // ------------------------------------------------------------------ 10
  {
    titolo: 'La grande festa', premio: 100, sotto: 'Ci siamo tutti', chiama: ['amico', S => S.di(['È il giorno della grande festa. Stasera ci sono tutti, alla Masseria!', 'Prima però c’è da preparare: passa da me in piazza.'], ['Nico, è il giorno della grande festa! Stasera ci sono tutti, alla Masseria.', 'Prima però c’è da preparare: ti aspetto in piazza.'])],
    tappe: [
      async S => { const a = await S.persona('amico', 'arrivo', { lato: 1.5 }), v = await S.auto('furgone', 'furgone', 'mixo', { tinta: '#f1e6da' }); await S.incontra(a); await S.parla([['Nico', 'Luci, palco e musica. Diamoci da fare!'], ['amico', 'Il furgone è vicino al Mixò: le bibite da Antonio, i dolci da Sublime Tentazione, i premi della lotteria da Paresteta.']]); await S.sali(v, { con: ['amico'], testo: 'Sali sul furgone' }); await S.consegne(v, ['mixo', 'sublime', 'paresteta'], { tempo: 420, testo: 'Carica tutto per la festa', torna: 'Torna sul furgone' }); },
      async S => { const v = await S.auto('furgone', 'furgone', 'paresteta', { tinta: '#f1e6da' }); await S.persona('amico', 'paresteta', { resta: true }); await S.sali(v, { con: ['amico'], testo: 'Sali sul furgone' }); await S.vai('masseria', { auto: v, testo: 'Porta tutto alla Masseria', torna: 'Torna sul furgone', parole: [['Nico', S.di('Ti ricordi il primo giorno? Eri lì in piazza con la faccia di chi ha sbagliato fermata.', 'Ti ricordi il primo giorno? Eri lì in piazza con la faccia di chi ha sbagliato fermata.')], S.di(['io', 'E invece era quella giusta.'], ['Vito', 'E invece era quella giusta.'])] }); await S.scendi(); await S.attivita('_festa', { testo: 'Monta le luci della festa', colpi: 3, nome: 'Luci' }); },
      async S => {
        await S.vai('masseria', { testo: 'Vai alla festa, alla Masseria', r: 25 }); const q = speciale(S), e = await S.persona('Chef Enrico', 'masseria', { lato: 1.7 }), M = posto(S.G, 'masseria'), R = M.porta.r, W = (u, w) => ({ x: M.porta.x + Math.cos(R) * u + Math.sin(R) * w, z: M.porta.z - Math.sin(R) * u + Math.cos(R) * w }); const via = []; let i = 0;
        for (const n of ['amico', 'Antonio', 'Mariangela', 'Stefano', 'Gianmarco', q]) { const t = i / 6 * Math.PI * 1.5 + .4, c0 = W(Math.sin(t) * 3 - .5, 6 + Math.cos(t) * 2.6), c = puntoLibero(S.G, c0.x, c0.z) || c0, a = await S.persona(n, null, { ...c, r: R }); a.metti(c.x, c.z, Math.atan2(W(0, 7).x - c.x, W(0, 7).z - c.z)); via.push(a); i++; }
        await S.ora(20, 'La festa comincia alle 20', { fino: 5 }); via.forEach((a, k) => a.fai(['balla_1', 'balla_2', 'applaude'][k % 3], { ciclo: true, fade: .3, da: k * .4 })); const m = S.G.suono?.ciclo?.('festa', { p: { x: M.x, y: S.P.pos.y, z: M.z }, vol: .6 }); if (m?.ferma) S.tieni(() => m.ferma());
        await S.incontra(e, { testo: 'Brinda con Enrico', invito: 'Brinda' }); const giu = await S.inMano('bicchiere_spritz'); if (!S.prova) { S.P.persona.fai('beve_piedi', { fade: .25 }); }
        await S.parla([['Chef Enrico', 'Brindiamo! Ormai sei un{o|a} di noi.'], [q, S.G.stato.amica ? 'E quest{o|a} balla con me, sia chiaro.' : 'E adesso tutti a ballare!'], ['Nico', S.di('Adesso conosci tutti e tutti i posti. Però si comincia da qui: un lavoro vero, qualcuno accanto, un giorno una casa… Un passo alla volta.', 'Adesso conosci tutti e tutti i posti. Però si comincia da qui: un lavoro vero, qualcuno accanto, un giorno una casa… Un passo alla volta.')]]); giu();
        if (!S.prova) { S.P.persona.fai('balla_1', { ciclo: true, fade: .3 }); await S.pausa(6); S.P.persona.smetti(.3); } S.G.vita?.effetti?.({ divertimento: 100, socialita: 100 });
      }]
  }, ...VITA];

/** chi rimette a posto la vecchia Stoccarda insieme a Gianmarco: due amici di Palagiano. Nomi, mestieri e battute si cambiano solo qui */
export const SQUADRA = [
  { nome: 'Nunzio Putignano', modello: 'uomo02', via: 'Nunzio Putignano, il meccanico', ciao: 'Piacere, Nunzio Putignano, meccanico. Il motore lo smonto e lo rimonto io: vedrai che torna a spingere come da nuovo.', fatto: 'Motore rifatto da cima a fondo. Tira che è una meraviglia.' },
  { nome: 'Angelo', ditta: 'Inox Racing Puglia', modello: 'uomo04', via: 'Angelo di Inox Racing Puglia, il mago degli scarichi sportivi', ciao: 'E io sono Angelo, di Inox Racing Puglia. Le monto uno scarico sportivo tutto in inox: quando passi in piazza, Rocco ti deve sentire prima di vederti!', senti: 'E adesso zitti tutti. Senti questo rombo!', fatto: 'Hai sentito? Questo è uno scarico Inox Racing Puglia. Adesso ha la voce che si merita.' }
];
const VECCHIA = '#8d8672', COLORI_SFIDA = [['Blu', '#1d4f9e'], ['Rosso', '#b3261e'], ['Verde inglese', '#1f4d36'], ['Giallo', '#e2b21c']];
/** la Stoccarda di Gianmarco: prima spenta e ammaccata, poi del colore scelto */
const stoccarda = (S, dove) => S.auto('sfida', 'sportiva', dove, { tinta: S.mem.tintaSfida || COLORI_SFIDA[0][1] }).then(v => { v.scarico = true; /* lo scarico di Angelo: rombo piu' basso e piu' forte */ return v; });
const roccoPronto = async S => { const t = await S.auto('toro', 'toro', 'via_roma', { salta: 1 }), b = await S.auto('terza', 'sportiva', 'via_roma', { salta: 2, tinta: '#2b2e33' }); return [t, b]; }, PISTA = S => S.M.pista(0, true);

// Sfide fuori dalla trama: non contano come capitoli e si rifanno quando si vuole finche' non si vincono.
export const EXTRA = {
  /** dal livello 5: Rocco provoca, tu non hai la macchina, in quattro si rimette a nuovo una vecchia Stoccarda. Poi tre auto e quattro chilometri: chi vince si tiene la Toro */ toro: {
    titolo: 'La sfida di Rocco', sotto: 'In palio c’è la Toro Furioso', premio: 100, livello: 5,
    chiama: ['amico', S => ['Oh, qui in piazza c’è un problema. Hai presente Rocco, quello con la Toro?', 'Sgomma davanti alla gente, dà fastidio a tutti e va dicendo che nessuno ha il coraggio di sfidarlo.', 'Ha fatto pure il tuo nome! Vieni in piazza, davanti alla locomotiva.']],
    tappe: [async S => {
      await S.auto('toro', 'toro', 'arrivo'); const r = await S.persona('Rocco', 'arrivo', { lato: 2.2, modello: 'uomo06' }), a = await S.persona('amico', 'arrivo', { lato: -1.8 }); await S.incontra(r, { testo: 'Vai in piazza: Rocco sta dando fastidio a tutti', invito: 'Affronta Rocco' });
      await S.parla([['Rocco', 'Eccol{o|a}, finalmente! In paese dicono che vai forte. A me viene da ridere.', 'indica'], ['amico', 'Rocco, qui passano i bambini. Le sgommate valle a fare da un’altra parte.'], ['Rocco', 'Facciamo così: una gara. Da Via Roma fino a Sacramento. Se vinci, la Toro è tua e io in piazza non mi faccio più vedere.'], ['io', 'Ci sto.'], ['Rocco', 'Ah, e con che cosa corri? Con la bicicletta? Quando trovi una macchina vera, sai dove sono!'], [a.nome, 'Ha ragione: una macchina adatta non ce l’hai. Prova da Gianmarco, magari conosce qualcuno.']]);
    }, async S => {
      const g = await S.persona('Gianmarco', 'diram', { lato: 1.6 }); await S.incontra(g, { testo: 'Chiedi aiuto a Gianmarco, da DIRAM' });
      await S.parla([['io', 'Gianmarco, mi serve una macchina per battere Rocco. Conosci qualcuno che mi può dare una mano?'], ['Gianmarco', 'Senti, io una macchina ce l’ho: una vecchia Stoccarda, ferma da anni. Va aggiustata, però sotto c’è un motore che canta.', 'indica'], ['Gianmarco', `Se vuoi parlo con due amici di Palagiano, ${SQUADRA[0].via} e ${SQUADRA[1].via}: facciamo un lavoro tutti insieme e la sistemiamo.`], ['io', 'Magari! Chiamali subito.']]);
    }, async S => {
      const g = await S.persona('Gianmarco', 'diram', { lato: 1.6 }), v = await S.auto('sfida', 'sportiva', 'diram', { tinta: VECCHIA }), [A, B] = SQUADRA; v.sporco = .95; v.tinta = VECCHIA; v.vista?.colora?.(VECCHIA); if (v.telaio) v.telaio.danni = .45; v.danni = .45; const p1 = await S.persona(A.nome, 'diram', { lato: 3.4, modello: A.modello }), p2 = await S.persona(B.nome, 'diram', { lato: -2.4, modello: B.modello });
      await S.incontra(p1, { testo: 'Conosci la squadra che sistema la macchina', invito: 'Saluta la squadra' }); await S.parla([['Gianmarco', 'Eccoci tutti. La Stoccarda è quella lì: sembra un rottame, ma fra poco non la riconosci.', 'indica'], [A.nome, A.ciao], [B.nome, B.ciao], ['Gianmarco', 'E ai pezzi di ricambio ci penso io, ma mi serve una mano: vieni dentro.']]);
      await S.attivita('ricambi', { testo: 'Trova i pezzi giusti per la Stoccarda', colpi: 3, nome: 'Motore', abilita: 'meccanica' }); await S.parla([['Gianmarco', 'I pezzi ci sono tutti. Ultima cosa: già che ci siamo le diamo anche una bella verniciata.']]); const c = await S.scegli('Di che colore la vuoi?', COLORI_SFIDA.map(q => q[0])), tinta = (COLORI_SFIDA[c] || COLORI_SFIDA[0])[1]; S.mem.tintaSfida = tinta;
      const nuova = () => { v.scarico = true; v.danni = 0; if (v.telaio) v.telaio.danni = 0; if (S.G.garage) S.G.garage.vernicia(v, tinta, true); else { v.tinta = tinta; v.vista?.colora?.(tinta); } S.G.garage?.lava?.(v, true); }; S.obiettivo('La squadra è al lavoro'); if (!S.prova) await S.G.vita?.scenette?.fai?.('ripara', { v, persona: A.modello, rotta: true, meta: nuova }); S.viva(); nuova();
      S.G.suono?.suona?.('missione'); await S.incontra(p1, { testo: 'Guarda come è venuta', invito: 'Guarda la Stoccarda' }); S.G.suono?.scalda?.('sportiva'); S.G.suono?.suona?.('accende_sportiva', { p: v.pos, vol: 1, rif: 10, tono: .86 }); await S.parla([[A.nome, A.fatto], [B.nome, B.senti]]); if (!S.prova) { if (!await S.G.vita?.scenette?.fai?.('rombo', { v, dati: { colpi: 3 } })) { const q = S.G.suono?.sgasa?.(v, 3, 1.7); if (q) await S.pausa(q); } } S.viva(); await S.parla([[B.nome, B.fatto], ['Gianmarco', 'Un consiglio: frena prima delle curve, non dentro. Rocco lì va sempre lungo.'], ['io', 'Grazie, ragazzi. Se vinco, il merito è vostro.']]); void g; void p2;
    }, async S => {
      const v = await stoccarda(S, 'diram'); await roccoPronto(S); await S.persona('Rocco', 'via_roma', { lato: 2.6, modello: 'uomo06' });
      await S.sali(v, { testo: 'Sali sulla Stoccarda' }); await S.vai('via_roma', { auto: v, testo: 'Vai in cima a Via Roma: Rocco ti aspetta', r: 9, torna: 'Torna sulla Stoccarda' });
      await S.parla([['Rocco', 'E quella da dove esce? Bella, sì. Ma la Toro è un’altra cosa.'], ['Rocco', 'Giù per Via Roma, la piazza, il giro da Via Matteotti e Via Cairoli, Corso Gramsci… e poi tutto dritto fino a Sacramento. Quattro chilometri.'], ['io', 'Prepara le chiavi.']]);
    }, async S => {
      const v = await stoccarda(S, 'via_roma'), [t, b] = await roccoPronto(S); await S.sali(v, { testo: 'Sali sulla Stoccarda' });
      const p1 = await S.persona('Rocco', null, { x: t.pos.x + 2, z: t.pos.z, resta: true, modello: 'uomo06' }), p2 = await S.persona('Sergio', null, { x: b.pos.x + 2, z: b.pos.z, resta: true }); await S.gara(v, [[t, p1], [b, p2]], PISTA(S), { passo: 24, finale: 36, bravura: 1.16, arrivo: true, duello: { paese: 26, dritto: 50, limite: 62, arrivo: 2, ogni: 4, forza: 12, gira: 3 } }); await S.pausa(1.5);
    }, async S => {
      const f = PISTA(S).at(-1), q = strada(S.G, f, 1.6), v = await S.auto('toro', 'toro', null, { x: q.x, z: q.z, r: q.r }), r = await S.persona('Rocco', null, { x: q.x + 2.4, z: q.z + 1, modello: 'uomo06' }); if (r.auto) r.scendiSubito(); if (Math.hypot(r.pos.x - v.pos.x, r.pos.z - v.pos.z) > 8) r.metti(v.pos.x + Math.cos(v.r) * 2, v.pos.z - Math.sin(v.r) * 2); await S.incontra(r, { testo: 'Vai da Rocco a prendere le chiavi', invito: 'Prendi le chiavi' });
      await S.parla([['Rocco', 'Non ci credo. Mai perso una gara, io. Mai.'], ['Rocco', 'Ma la parola è parola: tieni le chiavi. Adesso la Toro è tua, per sempre.', 'stretta_mano'], ['io', 'La tratto come una regina.'], ['Rocco', 'Lasciala a Sacramento, nel parcheggio: lì non te la tocca nessuno e la ritrovi sempre.'], ['Rocco', 'Se la rompi, vai da Gianmarco: la viene a prendere lui col carro attrezzi, dovunque sia, e te la aggiusta.'], ['Rocco', 'E se non ti ricordi dove l’hai lasciata, prendi il telefono, vai su Garage e te la fai portare dal carro attrezzi.'], ['io', 'Quindi è sempre lì che mi aspetta. Grazie, Rocco.']]); S.G.stato.memoria.toro = true; if (v.telaio) v.telaio.danni = 0; v.danni = 0; v.chiusa = null; v.rara = false; S.M.regala(S, 'toro', v); S.G.bus.di('notifica', { titolo: 'La Toro Furioso è tua!', testo: 'È sempre disponibile. Lasciala a Sacramento, falla riparare da Gianmarco, e se la perdi: telefono, Garage, carro attrezzi.', icona: 'auto', tempo: 10 }); S.messaggio('Gianmarco', 'Ho saputo della Toro! È tua, complimenti. Se la rompi ci penso io: la vengo a prendere dovunque sia. Se invece non la trovi più, apri Garage nel telefono e chiama il carro attrezzi: te la porta dove sei.'); await S.sali(v, { testo: 'Sali sulla tua Toro' }); await S.pausa(1);
    }]
  }
};
