// Le missioni della gente del paese: extra, per ridere, fuori dalla storia. Chi le chiede sta in strada al suo posto (incarichi.js) e si fanno una volta sola.
// Stesse regole dei capitoli (S = regia). In piu': da = chi la chiede, dove = dove sta, dopo = missioni della storia finite prima che compaia, invito = che cosa dice per convincerti.
import { antifurto } from './lavori/antifurto.js'; import { Vector3 } from 'three'; import { posto, puntoLibero } from './luoghi.js'; import { orecchiette, batti, ballo } from './lavori/feste.js'; import { GIRO_PIZZE } from './pizze.js'; import { POMPIERI, CINGHIALI } from './emergenze.js'; import { vestiDiram } from './furgone-diram.js'; import { PALO } from '../mondo/cocchiere.js';
const lontano = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), caso = l => l[Math.random() * l.length | 0];
/** chi si lamenta a ogni botta mentre si guida */
const brontola = (S, v, chi, frasi) => { let u = -9, t = 0; return S.tieni(S.G.bus.su('urtoAuto', d => { if (d.v !== v || d.dv < 2 || t - u < 4) return; u = t; S.zitti(); S.strada([[chi, caso(frasi)]], 3).catch(() => { }); }), dt => { t += dt; }); };
/** un indovinello: niente freccia sulla mappa finche' non si perde troppo tempo */
async function indovinello(S, dove, testo, aiuto, r = 16, biglietto = true) {
  const q = posto(S.G, dove), P = S.P; let t = 0, passo = 0; S.obiettivo(testo); S.aiuto('Niente freccia, stavolta: pensa a un posto del paese e vacci.', 7);
  await S.finche(dt => { t += dt; if (t > 75 && !passo) { passo = 1; S.aiuto('Un aiutino: ' + aiuto, 9); } if (t > 170 && passo === 1) { passo = 2; S.obiettivo(testo, { x: q.x, z: q.z, nome: q.nome }); S.aiuto('Va bene, te lo segno sulla mappa.', 5); } return lontano(S.G.fuoco, q) < r; }, { risolvi: () => { if (P.auto) return S.giu(); S.porta(q.x, q.z); } });
  S.G.suono?.suona?.('ok'); if (!biglietto) return; await S.scendi({ testo: 'È qui! Scendi e cerca il biglietto' }); const c = puntoLibero(S.G, q.x + 2.2, q.z + 1.6) || q; await S.raccogli([c], { cosa: 'sacchetto', testo: 'È qui: cerca il biglietto', invito: 'Prendi il biglietto' });
}
/** la benzina di una missione: ci si ferma alla pompa e la si mette davvero. conto = chi paga */
export async function pieno(S, v, dove, o) {
  const G = S.G, max = () => G.garage?.serbatoio?.(v) || 70, ora = () => G.garage?.benzina?.(v) ?? v.carburante, basta = () => ora() > max() * .6; v.conto = o.conto; S.tieni(() => { v.conto = null; });
  const l = posto(G, dove), z = G.garage?.pompa?.(l) || { ...l, raggio: 5 }, q = { x: z.x, z: z.z, r: z.r, nome: l.nome }; if (!basta()) await S.vai(dove, { auto: v, punto: q, testo: o.vai, torna: o.torna, parole: o.parole, r: z.raggio }); const t = o.testo || 'Fai benzina'; S.aiuto(o.aiuto, 8); let mostro = ''; S.voluta = v;
  try { await S.finche(() => { const su = S.P.auto === v, d = su ? t : o.torna; if (d !== mostro) S.obiettivo(mostro = d, su ? { x: q.x, z: q.z, nome: q.nome } : { x: v.pos.x, z: v.pos.z }); return su && basta() && S.P.stato === 'auto'; }, { risolvi: () => { if (S.P.auto !== v) return S.mettiAlVolante(v); v.carburante = max(); if (v.telaio) v.telaio.carburante = max(); } }); } finally { S.voluta = null; v.conto = null; }
}
/** quanto carburante ha un mezzo prestato */ export const lascia = (v, n) => { v.carburante = n; if (v.telaio) v.telaio.carburante = n; };
export const GENTE = {
  /** Mloon sta sempre fuori dal Quadrifoglio: si puo' fare il suo giro tutte le volte che si vuole (pizze.js) */ pizze: GIRO_PIZZE,
  /** questi due telefonano, e si sceglie se correre subito (emergenze.js) */ pompieri: POMPIERI, cinghiali: CINGHIALI,
  bambini: {
    titolo: 'Torna bambino', sotto: 'Biglie e figurine sul sagrato, come una volta', premio: 10, dopo: 4, da: 'Nonna Pia', dove: 'chiesa_sopra', lato: 2.4, modello: 'ruolo-nonna',
    invito: [['Nonna Pia', '{nome}, guarda che miracolo: i miei nipoti hanno lasciato il telefono a casa!', 'indica'], ['Nonna Pia', 'Giocano a biglie e con le figurine, come si faceva qui da sempre. Però sono in tre e gli manca uno per fare pari.']],
    tappe: [
      async S => { await S.parla([['io', 'Saranno vent’anni che non tocco una biglia.'], ['Nonna Pia', 'E allora torna bambin{o|a}! Ci pensa Pietro a dirti le regole. E non farti fregare, che bara.', 'ride']]); await S.ora(10, 'I bambini giocano la mattina', { fino: 20 }); /* il sagrato e' rialzato: si sale dalla gradinata */ await S.vai({ x: -8, z: -510, r: 4 }, { testo: 'Sali la gradinata della chiesa' }); await S.vai({ x: -.5, z: -511.9, r: 3.5 }, { testo: 'Vai dai bambini sul sagrato' }); await S.attivita('cortile', { testo: 'Gioca coi bambini: scegli tu a che cosa', una: true }); },
      async S => { const n = await S.persona('Nonna Pia', 'chiesa_sopra', { lato: 2.4, modello: 'ruolo-nonna' }); await S.incontra(n, { testo: 'Torna da Nonna Pia' }); await S.parla([['Nonna Pia', 'Ti ho vist{o|a} dal balcone: eri in ginocchio per terra come a sei anni!', 'applaude'], ['io', 'Ho i pantaloni da buttare.'], ['Nonna Pia', 'Come allora. Loro stanno qui tutti i giorni, dalle nove alle nove di sera: quando vuoi, torni e giochi. Biglie, cerchio o figurine, e c’è pure l’album da finire.']]); S.relazione('Nonna Pia', 12, { numero: true }); S.G.vita?.effetti?.({ divertimento: 40, socialita: 20 }); S.aiuto('Sul sagrato della Madonna delle Grazie puoi giocare coi bambini quando vuoi.', 8); }
    ]
  },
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
    titolo: 'La sfida delle orecchiette', sotto: 'Nonna Rachele contro Rosetta, davanti a tre giudici affamati', premio: 20, dopo: 7, da: 'Nonna Rachele', dove: 'chiesa', lato: 2.2, modello: 'rachele',
    invito: [['Nonna Rachele', 'Bell{o|a} di nonna, vieni qua! Rosetta va dicendo in giro che le sue orecchiette sono meglio delle mie. ROSETTA! Che usa la macchinetta!', 'indica'], ['Nonna Rachele', 'Oggi si decide, qui davanti alla chiesa, con tre giudici. Io ho le mani, tu hai la parlantina. Mi aiuti?']],
    tappe: [
      async S => { await S.parla([['Nonna Rachele', 'Prima si fanno. Guarda: un pezzetto di pasta, il pollice, e via. Il segreto è il dito: piano, e mai troppo lungo.'], ['io', 'Piano. Capito.'], ['Nonna Rachele', 'Non hai capito niente, ma si impara sbagliando.', 'ride']]); let ok = false, n = 0; while (!ok) { ok = await orecchiette(S) >= 5; if (!ok) await S.parla([['Nonna Rachele', n++ ? 'Queste le diamo alle galline. Un’altra teglia, forza!' : 'Queste non sono orecchiette, sono bottoni. Rifacciamo!']]); } S.G.vita?.esercita?.('cucina', 8); },
      async S => {
        const z = await S.persona('Nonna Rachele', 'chiesa', { lato: 2.2, modello: 'rachele' }); void z; let voti = 0; await S.persona('Rosetta', 'chiesa', { lato: -2.6, modello: 'donna09' }); await S.parla([['Rosetta', 'Rachelì, ancora con quel pollice? Le mie sono tutte uguali.'], ['Nonna Rachele', 'Pure i bulloni sono tutti uguali. Forza, {nome}: porta un piatto a ogni giudice, e scegli bene il condimento!']]);
        for (const [n, u, m, dice, voci, giusta, si, no] of [
          ['Don Mimì', 4.2, 'uomo10', 'Il dottore mi ha tolto il sale, il pepe e pure la gioia di vivere. Che cosa mi porti?', ['Sugo e tanta salsiccia', 'Cime di rapa, leggere leggere', 'Ricotta forte e peperoncino'], 1, 'Sanno di qualcosa! Senza sale! È un miracolo, e io me ne intendo.', 'Buone… ma stanotte non dormo.'],
          ['Il maresciallo in pensione', 5.8, 'uomo01', 'In caserma, trent’anni di minestrina. Voglio sentire il FUOCO.', ['Ricotta forte e peperoncino', 'Olio e parmigiano', 'Cime di rapa, leggere leggere'], 0, 'Lacrime! Lacrime vere! Dieci e lode!', 'Mi ricorda la mensa. Sette.'],
          ['La piccola Sara', 7.2, 'bimba01', 'Io la roba verde non la mangio. Neanche se piangi.', ['Cime di rapa, però tritate', 'Ricotta forte', 'Sugo e polpettine piccole piccole'], 2, 'Le polpettine!!! Vince la signora vecchia!', 'È verde. L’ho visto. Vince quell’altra.']
        ]) { const g = await S.persona(n, 'chiesa', { lato: u, modello: m }); await S.incontra(g, { testo: `Porta il piatto: ${n}`, invito: 'Porta il piatto' }); await S.parla([[n, dice]]); const k = await S.scegli('Come gliele condisci?', voci), ok = k === giusta || !!S.prova; if (ok) voti++; S.G.suono?.suona?.(ok ? 'ok' : 'errore'); await S.parla([[n, ok ? si : no, ok ? 'applaude' : undefined]]); } S.mem.orecchiette_voti = voti;
      },
      async S => { const z = await S.persona('Nonna Rachele', 'chiesa', { lato: 2.2, modello: 'rachele' }), v = S.mem.orecchiette_voti ?? 3; await S.persona('Rosetta', 'chiesa', { lato: 3.6, modello: 'donna09' }); await S.incontra(z, { testo: 'Torna da nonna Rachele per il verdetto' }); await S.parla(v > 1 ? [['Nonna Rachele', `${v === 3 ? 'Tre a zero' : 'Due a uno'}! Rosè, vuoi il pollice in prestito?`, 'esulta'], ['Rosetta', 'Hai vinto. Però… me lo insegni, come lo giri?'], ['Nonna Rachele', 'Vieni domani alle sette. E lascia a casa la macchinetta.', 'ride']] : [['Nonna Rachele', 'Ha vinto Rosetta. Per un condimento! Un condimento!'], ['Rosetta', 'Rachelì, le tue erano più buone. L’ho assaggiate di nascosto. Domani le facciamo insieme?'], ['Nonna Rachele', '…Alle sette. Puntuale.', 'abbraccia']]); S.relazione('Nonna Rachele', 15, { numero: true }); S.G.vita?.effetti?.({ fame: 45, divertimento: 20, socialita: 15 }); }
    ]
  },
  cornetti: {
    titolo: 'Il ladro di cornetti', sotto: 'Un vassoio sparito, una pista di briciole', premio: 15, dopo: 7, da: 'Teresa', dove: 'sublime', lato: -2.4, modello: 'donna05',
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
  turisti: {
    titolo: 'Smarriti in paese', sotto: 'Due ospiti, un B&B e un cocchiere senza cavalli', premio: 15, dopo: 3, da: 'Ornella', dove: 'bnb', lato: -1.7, modello: 'donna11',
    invito: [['Ornella', 'Scusa! Do una mano qui al Cocchiere, il B&B, e ho perso due ospiti. Nel vero senso della parola.', 'saluta'], ['Ornella', 'Sono scesi dal treno due ore fa e mi scrivono messaggi che non capisco. Me li ritrovi?']],
    tappe: [
      async S => {
        await S.parla([['io', 'Fammi leggere che cosa scrivono.'], ['Ornella', '«Noi vicino treno nero molto vecchio. Treno non parte mai.» E poi una faccina che piange.'], ['io', 'Un treno che non parte mai… Vado.']]); const e = await S.persona('Emma', 'locomotiva', { lato: 2.6, modello: 'donna07' }), o = await S.persona('Oliver', 'locomotiva', { lato: 4, modello: 'uomo08' });
        await indovinello(S, 'locomotiva', '«Noi vicino treno nero molto vecchio. Treno non parte mai.» Dove sono?', 'è nero, è di ferro, e sta fermo in piazza da una vita.', 14, false); await S.incontra(e, { testo: 'Parla con i due turisti', invito: 'Parla con i turisti' });
        await S.parla([['Emma', 'Ciao! Tu sei… il cocchiere? Dove sono i cavalli?', 'saluta'], ['io', 'Niente cavalli: è il nome del B&B. Vi ci porto io.'], ['Oliver', 'Noi chiesto strada a un signore. Lui parla venti minuti. Adesso noi sappiamo tutto di suo ginocchio.'], ['io', 'Zio Cataldo. Ci siamo passati tutti.']]);
        await S.conMe([e, o], 'bnb', { testo: 'Accompagna Emma e Oliver al Cocchiere', r: 5, parole: [['Emma', 'Che profumo! È pane?'], ['io', 'È focaccia. Domani a colazione, fidatevi.'], ['Oliver', 'Perché tutti ci guarda da finestra?'], ['io', 'Vi stanno già dando un soprannome. È un buon segno.'], ['Emma', 'Salita, ancora salita! Su internet era tutto piatto.']] }); S.mem.turisti_bene = 0;
      },
      async S => {
        const G = S.G, w = await S.persona('Ornella', 'bnb', { lato: -1.7, modello: 'donna11' }), e = await S.persona('Emma', 'bnb', { lato: -2.9, modello: 'donna07' }), o = await S.persona('Oliver', 'bnb', { lato: -4, modello: 'uomo08' }); await S.incontra(w, { testo: 'Porta gli ospiti da Ornella', invito: 'Ecco i tuoi ospiti' }); await S.parla([['Ornella', 'Eccoli! Stavo per chiamare i carabinieri, la protezione civile e mia cognata.', 'applaude'], ['Oliver', 'Domani noi gira il paese. Qui ci sono cartelli… tanti cartelli. Aiuti?'], ['io', 'Vediamo che cosa dicono.']]);
        /* si guardano i cartelli veri dell'angolo: la risposta e' scritta li' */ const era = S.P.bloccato, y = G.T.altezza(PALO.x, PALO.z), k = innerWidth < innerHeight ? 1.7 : 1, V = (a, h) => new Vector3(PALO.x + Math.sin(PALO.r) * a, y + h, PALO.z + Math.cos(PALO.r) * a); let bene = 0;
        const guarda = !S.prova && G.camera?.guida; S.P.bloccato = true; try { for (const [t, giusta, si] of [['Emma chiede: «Il castello, da che parte?»', 0, 'A sinistra. Castello, tu aspetti me!'], ['Oliver chiede: «E per andare a Bari?»', 1, 'A destra. Bari, focaccia, mare. Perfetto.'], ['Emma chiede: «E l’antico santuario?»', 0, 'Ancora a sinistra. Va bene, io mette scarpe comode.']]) {
          if (guarda) G.camera.guida({ da: V(4.4 * k, 2.5), a: V(0, 3), fov: 44, taglio: true }); const i = await S.scegli(t, ['A sinistra', 'A destra']); const ok = S.prova || i === giusta; if (ok) bene++; G.suono?.suona?.(ok ? 'ok' : 'errore'); await S.parla([[t.split(' ')[0], ok ? si : 'Ma la freccia dice altra parte… Io mi fido di freccia.']], { scena: false }); } } finally { if (guarda) G.camera.guida(null); S.P.bloccato = era; }
        S.mem.turisti_bene = bene; await S.parla([['Ornella', bene > 2 ? 'Tre su tre! Dovresti farlo di mestiere.' : 'I cartelli stanno lì da anni e nessuno li legge. Neanche io, a dire il vero.'], ['Ornella', 'Senti: una notte qui da noi te la offro io, colazione compresa. Quando casa è lontana e hai sonno, suona e sali.', 'stretta_mano'], ['Emma', 'Ciao ciao, cocchiere senza cavalli!', 'saluta']]); if (bene > 2) S.paga(5, 'mancia dei turisti'); S.mem.notte_offerta = (S.mem.notte_offerta || 0) + 1; S.mem.bnb = true; S.relazione('Ornella', 15, { numero: true }); S.aiuto('Al B&B Il Cocchiere puoi dormire, fare colazione e salvare la partita. La prima notte la offre Ornella.', 8); S.G.vita?.effetti?.({ socialita: 20, divertimento: 10 }); void e; void o;
      }
    ]
  },
  serenata: {
    titolo: 'La serenata', sotto: 'Tonino è innamorato. E stonato', premio: 18, dopo: 5, da: 'Tonino', dove: 'castello', lato: 2, modello: 'uomo02',
    invito: [['Tonino', '{nome}, mi devi aiutare. Sono innamorato perso di Assunta, e stasera le faccio la serenata.'], ['Tonino', 'Il problema è che canto come un trattore. Mi serve qualcuno che mi suggerisca le parole.']],
    tappe: [
      async S => { await S.persona('Tonino', 'castello', { lato: 2, modello: 'uomo02' }); await S.parla([['io', 'Ma lei che cosa le piace?'], ['Tonino', 'E che ne so! Chiedi a Rosa, la sua migliore amica: sta sempre qui al castello, a guardare la gravina.']]); const r = await S.persona('Rosa', 'castello', { lato: -4.5, modello: 'donna04' }); await S.incontra(r, { testo: 'Chiedi a Rosa che cosa piace ad Assunta' }); await S.parla([['Rosa', 'Tonino? Ancora? L’anno scorso le ha cantato l’inno nazionale. Lei aspetta ancora le scuse.', 'ride'], ['Rosa', 'Per cominciare, qualcosa di dolce: gli occhi, le stelle, quelle cose lì. Poi però basta poesie: è una concreta.'], ['io', 'Concreta come?'], ['Rosa', 'Come le orecchiette della domenica. E niente luna, che soffre il freddo pure ad agosto.']]); },
      async S => { const t = await S.persona('Tonino', 'castello', { lato: 2, modello: 'uomo02' }); await S.incontra(t, { testo: 'Torna da Tonino e prova la canzone', invito: 'Prova la canzone' }); await S.parla([['Tonino', 'Allora proviamo. Tu batti il tempo, io… canto. Scusa in anticipo.']]); const ok = await batti(S, t) >= 10; t.fai('esulta', { fade: .2 }); await S.parla([['Tonino', ok ? 'Oh! Sembrava quasi una canzone vera!' : 'Siamo andati ognuno per conto suo. Ma con sentimento.'], ['io', 'Stasera, sotto la finestra. E ricordati: niente inno.']]); },
      async S => {
        const t = await S.persona('Tonino', 'arteoro', { lato: -4, modello: 'uomo02' }); await S.ora(20, 'La serenata si fa di sera', { fino: 5 }); await S.incontra(t, { testo: 'Raggiungi Tonino sotto casa di Assunta', invito: 'Comincia la serenata' }); const m = S.G.suono?.ciclo?.('festa', { p: { x: t.pos.x, y: S.P.pos.y, z: t.pos.z }, vol: .35 }); if (m?.ferma) S.tieni(() => m.ferma());
        await S.parla([['Tonino', 'Eccola, la finestra. Mi tremano le gambe. Suggerisci tu, io canto.']]); let bene = 0; for (const [d, l, giusta, dopo] of [
          ['La prima strofa: come comincia?', ['Assunta, i tuoi occhi son come le stelle…', 'Assunta, scendi, che mi si fredda la cena…', 'Assunta, hai mica visto il mio motorino?'], 0, ['Si è accesa la luce!', 'Ha abbassato la tapparella.', 'Dal balcone: “È in divieto di sosta!”']],
          ['La seconda: che cosa le promette?', ['Ti porterò sulla luna…', 'Ti porterò le orecchiette ogni domenica…', 'Ti porterò a cambiare le gomme…'], 1, ['“Sulla luna soffro il freddo!”, grida lei.', 'Si è affacciata! E ha fame!', 'Si sente una risata. Non è la sua.']],
          ['Il gran finale!', ['…e se mi dici no, ricomincio da capo!', '…e scusa per l’inno nazionale!', '…firmato: Tonino, via Roma, citofono rotto.'], 1, ['I vicini gridano: “Digli di sì, ti prego!”', 'Assunta ride. Ride tanto. Scende!', '“Lo so dove abiti!”, risponde lei.']]]) { const k = await S.scegli(d, l); if (k === giusta) bene++; S.G.suono?.suona?.(k === giusta ? 'ok' : 'no'); t.fai('applaude', { fade: .2 }); await S.parla([['Tonino', l[k] || l[0]], ['io', dopo[k] || dopo[0]]]); }
        const a = await S.persona('Assunta', 'arteoro', { lato: -5.7, modello: 'donna03' }); a.r = Math.atan2(t.pos.x - a.pos.x, t.pos.z - a.pos.z); await S.parla([['Assunta', bene > 1 ? 'Tonì, è la cosa più bella che mi abbiano mai cantato. E la più stonata.' : 'Tonì, era terribile. Ma terribile terribile. Però ti sei messo la camicia buona.'], ['Tonino', 'È un sì?'], ['Assunta', bene > 1 ? 'È un sì. Ma da domani canti solo sotto la doccia.' : 'È un “forse”. Dipende da come le fai, le orecchiette.', 'ride']]);
        t.fai('balla_1', { ciclo: true, fade: .3 }); a.fai('balla_2', { ciclo: true, fade: .3 }); S.obiettivo('Balla con loro!'); if (!S.prova) { S.P.persona.fai('balla_2', { ciclo: true, fade: .3 }); await S.pausa(7); S.P.persona.smetti(.3); } S.relazione('Tonino', 15, { numero: true }); S.relazione('Assunta', 8); S.G.vita?.effetti?.({ divertimento: 30, socialita: 25 });
      }
    ]
  },
  tesoro: {
    titolo: 'Il tesoro di Palagianello', sotto: 'Quattro indovinelli, nessuna freccia', premio: 25, dopo: 9, da: 'Maestro Nardelli', dove: 'locomotiva', lato: 9.5, modello: 'uomo05',
    invito: [['Maestro Nardelli', 'Ah, una mente fresca! In quarant’anni di scuola ho nascosto un tesoro e nessuno l’ha mai trovato.'], ['Maestro Nardelli', 'Quattro indovinelli sul paese. Chi li risolve tutti si tiene il premio. Te la senti?']],
    tappe: [
      async S => { await S.parla([['Maestro Nardelli', 'Ecco il primo. E niente telefono, che poi non vale!']]); await indovinello(S, 'castello', '“Ho mura spesse e nessun nemico, guardo la gravina e sono il più antico.”', 'ha le mura, e una volta ci abitava un signore.', 26); },
      async S => { await S.strada([['io', 'Il secondo biglietto! Vediamo…']], 3); await indovinello(S, 'stazione', '“Qui tutti correvano per non fare tardi. Adesso, se aspetti, nessuno riguardi.”', 'ci passavano i treni, ma quelli di una volta.', 26); },
      async S => { await S.strada([['io', 'Questo Nardelli si diverte un sacco.']], 3); await indovinello(S, 'comune', '“Tutti ci vanno, nessuno ci dorme. Per ogni domanda ti danno tre forme… e un timbro.”', 'ci si va per i documenti.', 20); },
      async S => { await S.strada([['io', 'L’ultimo! Dai che ci siamo.']], 3); await indovinello(S, 'viadotto', '“Ho i piedi nella gravina e la testa per aria. Ci passi sopra, e l’aria è più varia.”', 'è un ponte, e sotto c’è la gravina.', 30); },
      async S => { const m = await S.persona('Maestro Nardelli', 'locomotiva', { lato: 9.5, modello: 'uomo05' }); await S.incontra(m, { testo: 'Porta i biglietti al maestro Nardelli' }); await S.parla([['Maestro Nardelli', 'Tutti e quattro! In trent’anni, {il primo|la prima}!', 'applaude'], ['io', 'E il tesoro?'], ['Maestro Nardelli', 'Il tesoro è aver girato il tuo paese guardandolo per bene.'], ['io', '…'], ['Maestro Nardelli', 'E venticinque euro, va bene. Però la prima risposta era più bella.', 'ride']]); S.relazione('Maestro Nardelli', 15, { numero: true }); }
    ]
  },
  ballo: {
    titolo: 'Tutti in piazza, si balla!', sotto: 'Un ballo a sorpresa che nessuno si aspetta', premio: 20, dopo: 11, riprende: true, da: 'Lucia', dove: 'arrivo', lato: 3, modello: 'donna02',
    invito: [['Lucia', 'Sssh! Sto organizzando una cosa segreta: un ballo a sorpresa in piazza. Mi mancano i ballerini!', 'saluta'], ['Lucia', 'Però ai timidi ci vuole qualcuno che conoscono già. Prima fatti un giro, parla con la gente. Poi li convinci tu!']],
    tappe: [
      async S => { await S.conosci(4, { socialita: 70, testo: 'Fatti conoscere in giro' }); await S.strada([['io', 'Ormai mi salutano pure i gatti. Adesso tocca ai tre timidi.']], 3); },
      ...[['Gino il barbiere', 'ottica', 'uomo05', 'Io? Ballare? Ho una reputazione. E un’anca.', ['L’anca si scioglie ballando', 'Allora chiamo l’altro barbiere', 'Ti pago un caffè'], ['Medicina, quindi. Va bene, vengo per la salute.', 'QUELLO? Dammi cinque minuti, che mi pettino!', 'Con la panna? Arrivo.']], ['Signora Anna', 'sublime', 'donna01', 'Alla mia età? Che dirà la gente?', ['Diranno: “Ma quella è Anna? Che forza!”', 'Verranno tutte le sue amiche', 'La gente sarà troppo stupita'], ['Lo diranno, vero? Prendo le scarpe buone!', 'Anche Rosetta? Allora vengo, e ballo meglio di lei.', 'Brav{o|a}: stupiamoli!']], ['Michele', 'comune', 'uomo06', 'Io conosco una mossa sola.', ['È quella giusta', 'Facciamo che la ripeti', 'Fammi vedere… no, meglio in piazza'], ['Lo sapevo! Lo dico da anni!', 'Cento volte? Posso farlo.', 'Capito: l’effetto sorpresa. Ci sto!']]].map(([n, l, mod, no, voci, si]) => async S => { const a = await S.persona(n, l, { lato: 2.2, modello: mod }); await S.incontra(a, { testo: `Convinci ${n}` }); await S.parla([['io', 'C’è un ballo in piazza e manchi solo tu!'], [n, no]]); const k = await S.scegli(`Come convinci ${n}?`, voci); await S.parla([[n, si[k] || si[0], 'ride']]); S.relazione(n, 6); }),
      async S => {
        const q = posto(S.G, 'arrivo'), M = ['donna02', 'uomo05', 'donna01', 'uomo06', 'donna04', 'uomo03'], N = ['Lucia', 'Gino il barbiere', 'Signora Anna', 'Michele', 'Rosa', 'Sergio'], L = []; const l = await S.persona('Lucia', 'arrivo', { lato: 3, modello: M[0] }); await S.incontra(l, { testo: 'Torna da Lucia in piazza', invito: 'Fai partire la musica' }); await S.parla([['Lucia', 'Ci sono tutti! Tu stai davanti: noi copiamo te. Al tre… musica!']]);
        const P = S.P, r = P.r; for (let i = 0; i < 6; i++) { const f = i / 3 | 0, k = i % 3 - 1, x = P.pos.x - Math.sin(r) * (2 + f * 1.7) + Math.cos(r) * (k * 1.9 + (f ? .9 : 0)), z = P.pos.z - Math.cos(r) * (2 + f * 1.7) - Math.sin(r) * (k * 1.9 + (f ? .9 : 0)), c = puntoLibero(S.G, x, z) || q, a = await S.persona(N[i], null, { ...c, r, modello: M[i], resta: true }); a.metti(c.x, c.z, r); L.push(a); }
        const m = S.G.suono?.ciclo?.('festa', { p: { x: P.pos.x, y: P.pos.y, z: P.pos.z }, vol: .7 }); if (m?.ferma) S.tieni(() => m.ferma()); L.forEach((a, i) => a.fai(['balla_1', 'balla_2'][i % 2], { ciclo: true, fade: .3, da: i * .3 })); if (!S.prova) P.persona.fai('balla_1', { ciclo: true, fade: .3 }); S.obiettivo('Guida il ballo');
        const ok = await ballo(S, L); if (!S.prova) P.persona.fai('esulta', { fade: .2 }); L.forEach((a, i) => a.fai(i % 2 ? 'applaude' : 'esulta', { fade: .25, da: i * .1 })); await S.pausa(2.2); P.persona.smetti?.(.3); await S.parla([['Lucia', ok === false ? 'Eravamo tutti fuori tempo. TUTTI. È stato bellissimo.' : 'Hai visto le facce? Perfino il maresciallo batteva il piede!'], ['Signora Anna', 'Io domani lo rifaccio. Anche da sola.'], ['Lucia', 'Sei {un mito|una forza}. Alla prossima ti metto direttamente sul manifesto!', 'abbraccia']]); S.relazione('Lucia', 15, { numero: true }); S.G.vita?.effetti?.({ divertimento: 40, socialita: 40 });
      }
    ]
  },
  // ---------- quelle che fanno scoprire i posti del paese
  sala: {
    titolo: 'Il torneo dei tre tavoli', sotto: 'Biliardino, biliardo e flipper: due su tre e si vince', premio: 15, dopo: 4, da: 'Domenico', dove: 'salagiochi', lato: 1.9, modello: 'uomo03',
    invito: [['Domenico', 'Ehi, {nome}! Oggi c’è il torneo dei tre tavoli e mi manca una persona per chiudere il tabellone.', 'indica'], ['Domenico', 'Biliardino, biliardo e flipper. Chi ne vince due su tre si prende il premio, e per una settimana gli offrono da bere. Entri?']],
    tappe: [
      async S => { S.mem.torneo = 0; await S.parla([['io', 'E contro chi gioco?'], ['Domenico', 'Contro Sabino e Cosimo. Vivono praticamente qui: a casa loro pensano che siano partiti.', 'ride']]); const r = await S.attivita('biliardino', { testo: 'Primo tavolo: Sabino a biliardino', una: true }); if (r.riuscita !== false) S.mem.torneo++; },
      async S => {
        const s = await S.persona('Sabino', 'salagiochi', { lato: -1.8, modello: 'uomo02' }); await S.persona('Cosimo', 'salagiochi', { lato: -3.1, modello: 'uomo05' }); await S.incontra(s, { testo: 'Riprendi fiato con Sabino e Cosimo' }); await S.parla([['Sabino', S.mem.torneo ? 'Il gol da dietro non vale! …Sì, vale. Bella partita.' : 'Ti è andata male. Ma col biliardo ti rifai: Cosimo è una frana.'], ['Cosimo', 'Ti ho sentito. Sono qui. A mezzo metro.']]); S.relazione('Sabino', 12, { numero: true }); S.relazione('Cosimo', 10, { numero: true });
        const r = await S.attivita('biliardo_sala', { testo: 'Secondo tavolo: Cosimo a biliardo', una: true }); if (r.riuscita !== false) S.mem.torneo++;
      },
      async S => { const r = await S.attivita('flipper', { testo: 'Terzo tavolo: fai più punti che puoi al flipper', una: true }); if (r.riuscita !== false) S.mem.torneo++; },
      async S => {
        const d = await S.persona('Domenico', 'salagiochi', { lato: 1.9, modello: 'uomo03' }); await S.persona('Sabino', 'salagiochi', { lato: -1.8, modello: 'uomo02' }); await S.incontra(d, { testo: 'Senti il risultato da Domenico' }); const v = S.mem.torneo || 0; await S.parla([['Domenico', v > 1 ? `${v} tavoli su tre! Il torneo è tuo, e Sabino paga da bere.` : v ? 'Un tavolo su tre. Il torneo va a Sabino, ma ti sei difes{o|a} bene.' : 'Zero su tre. È un record pure questo: non ci era riuscito nessuno!', v > 1 ? 'esulta' : 'ride'], ['Sabino', v > 1 ? 'Pago, pago. Un bicchiere d’acqua.' : 'Offro io lo stesso. Sono un signore.'], ['Domenico', 'In fondo ho anche la slot e la roulette. Lì ti parlo chiaro: è solo fortuna, e alla lunga vince il banco. Due spiccioli per ridere, e poi basta.']]); if (v > 1) S.paga(15, 'torneo dei tre tavoli'); S.relazione('Domenico', 15, { numero: true }); S.G.vita?.effetti?.({ divertimento: 35, socialita: 35 });
      }
    ]
  },
  gasolio: {
    titolo: 'Il collaudo', sotto: 'Un giro di paese a tutta, senza un graffio', premio: 20, dopo: 3, da: 'Gianmarco', dove: 'diram', lato: 4.3,
    invito: [['Gianmarco', '{nome}, ti va un’emozione? Un cliente mi ha lasciato la sua Stoccarda: freni nuovi, gomme nuove, e nessuno che me la prova.', 'indica'], ['Gianmarco', 'Un giro del paese contro il tempo, senza sbattere. Se me la riporti intera, la prossima verniciatura te la faccio gratis.']],
    tappe: [
      async S => {
        const G = S.G, v = await S.auto('collaudo', 'sportiva', 'diram', { salta: 1, tinta: '#2f6f8f' }); S.nonRompere(v, 'La Stoccarda del cliente è da buttare'); await S.parla([['io', 'E se la graffio?'], ['Gianmarco', 'Al primo graffio lucido. Al secondo piango. Al terzo la compri tu.'], ['Gianmarco', 'Vai dritto ai punti sulla mappa e frena PRIMA della curva: è lì che si vede se ho lavorato bene.']]); await S.sali(v, { testo: 'Sali sulla Stoccarda del cliente' });
        let botte = 0, u = -9, t = 0; S.tieni(G.bus.su('urtoAuto', d => { if (d.v !== v || d.dv < 1.6 || t - u < 2) return; u = t; botte++; S.zitti(); S.strada([['io', ['Un graffietto. Si lucida.', 'Due. Gianmarco piange.', 'Tre…'][botte - 1] || 'Ahia.']], 2).catch(() => { }); }), dt => { t += dt; }); const g = S.guardia('graffi', () => (botte > 2 ? 'Tre botte: il cliente se ne accorge' : null)), T = S.tempo(250, 'Troppo piano: così i freni non si provano'), L = [[140, -173], [96, -72], [-60, 80], [-137, 148], [-240, 100], [-172, -10], [-212, -192]];
        for (let k = 0; k < L.length; k++) await S.vai({ x: L[k][0], z: L[k][1], nome: `Punto ${k + 1}` }, { auto: v, r: 13, testo: `Collaudo: punto ${k + 1} di ${L.length}`, torna: 'Torna sulla Stoccarda' }); await S.vai('diram', { auto: v, testo: 'Riporta la Stoccarda da DIRAM', torna: 'Torna sulla Stoccarda' }); S.mem.collaudo = { resta: Math.round(T.resta()), botte }; T(); g(); await S.scendi();
      },
      async S => {
        const g = await S.persona('Gianmarco', 'diram', { lato: 3.2 }), c = S.mem.collaudo || {}; await S.incontra(g); await S.parla([['Gianmarco', c.botte ? 'Ha un segno qui… e pure qui. Va bene, dai: col panno viene via. Forse.' : 'Neanche un graffio! Ma l’hai guidata o l’hai portata in braccio?', c.botte ? undefined : 'applaude'], ['Gianmarco', `${c.resta > 60 ? 'E con un minuto d’avanzo! I freni vanno, le gomme pure. ' : 'I freni vanno, le gomme pure. '}Parola mantenuta: la prossima verniciatura è gratis. Vieni con la tua macchina e scegli il colore.`]]); if (!c.botte) S.paga(10, 'collaudo perfetto'); delete S.mem.collaudo;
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
    titolo: 'La fila di Loredana', sotto: 'Un salone pieno, l’armadietto vuoto e nessuno che risponde al telefono', premio: 12, dopo: 5, da: 'Loredana', dove: 'paresteta', lato: 2.4, modello: 'donna03',
    invito: [['Loredana', 'Aiuto! Ho il salone pieno, tre signore in poltrona e l’armadietto vuoto!', 'indica'], ['Loredana', 'Da Paresteta hanno tutto quello che ci serve, ma oggi in negozio c’è la fila. Dai una mano tu, così il mio ordine parte prima?']],
    tappe: [
      async S => { await S.parla([['io', 'Che cosa ti serve?'], ['Loredana', 'Tutto quello che c’è sulla lista! L’ultima volta mancava il balsamo, e il matrimonio era il suo.']]); await S.attivita('salone', { testo: 'Dai una mano da Paresteta' }); },
      async S => { const giu = await S.inMano('scatola'), l = await S.persona('Loredana', 'paresteta', { lato: 2.4, modello: 'donna03' }); await S.incontra(l, { testo: 'Dai il pacco a Loredana', invito: 'Dai il pacco' }); giu(); await S.parla([['Loredana', 'C’è tutto, pure il balsamo! Mi hai salvato tre pieghe e un matrimonio.', 'abbraccia'], ['Loredana', 'In paese gira voce che sei svelt{o|a}: la prossima volta chiamo direttamente te.']]); S.relazione('Loredana', 15, { numero: true }); }
    ]
  },
  /* le stesse chiavi, un altro negozio: la stanza e' diversa e i sensori sono di piu' */ anello_cassetto: {
    titolo: 'Le chiavi di bottega', sotto: 'Stefano ha dimenticato un anello in laboratorio', premio: 20, dopo: 13, da: 'Stefano', dove: 'mixo', lato: 2.2,
    invito: [['Stefano', 'Sono un disastro. Domani c’è un matrimonio, e la scatolina con le fedi mi è caduta in bottega.'], ['Stefano', 'Ho già chiuso, e l’antifurto si è inserito. Ci andresti tu? Ecco le chiavi.']],
    tappe: [
      async S => { await S.parla([['io', 'E il codice?'], ['Stefano', 'Quello me lo ricordo solo quando suona.']]); const r = await antifurto(S, { id: 'arteoro', luogo: 'arteoro', chi: 'Stefano', cosa: 'scatolina', nome: 'la scatolina con le fedi', nomeLuogo: 'Arte Oro', sensori: 3 }); S.mem.sirena = r.carabinieri ? 2 : r.allarmi ? 1 : 0; },
      async S => { const a = await S.persona('Stefano', 'mixo', { lato: 2.2 }); await S.incontra(a, { testo: 'Porta le fedi a Stefano, al Mixò', invito: 'Dai la scatolina' }); await S.parla([['Stefano', S.mem.sirena === 2 ? 'I carabinieri mi hanno chiesto se ti conosco. Ho detto: purtroppo sì.' : S.mem.sirena ? 'Il codice l’ho azzeccato alla seconda: sto migliorando!' : 'Nemmeno un suono. Ma sei sicur{o|a} di esserci andat{o|a}?'], ['Stefano', 'Due sposi ti ringraziano. Non lo sapranno mai, ma ti ringraziano.', 'stretta_mano']]); S.relazione('Stefano', S.mem.sirena === 2 ? 8 : 14, { numero: true }); }
    ]
  },
  chiavi_furgone: {
    titolo: 'Il furgone non parte', sotto: 'Le chiavi sono rimaste dentro da DIRAM', premio: 22, dopo: 15, da: 'Gianmarco', dove: 'arrivo', lato: 2.4,
    invito: [['Gianmarco', 'Ho chiuso il negozio, ho messo l’antifurto e sono venuto a piedi. Sai perché a piedi?'], ['Gianmarco', 'Perché le chiavi del furgone sono rimaste dentro. Per terra, in fondo. Mi dai una mano?']],
    tappe: [
      async S => { await S.parla([['io', 'Dammi quelle del negozio, va’.'], ['Gianmarco', 'Attenzione: ho messo un sensore in più. L’ultima volta mi è entrato un gatto.']]); const r = await antifurto(S, { id: 'diram', luogo: 'diram', chi: 'Gianmarco', cosa: 'chiavi', nome: 'le chiavi del furgone', nomeLuogo: 'DIRAM', sensori: 4 }); S.mem.sirena = r.carabinieri ? 2 : r.allarmi ? 1 : 0; },
      async S => { const a = await S.persona('Gianmarco', 'arrivo', { lato: 2.4 }); await S.incontra(a, { testo: 'Porta le chiavi a Gianmarco, in piazza', invito: 'Dai le chiavi' }); await S.parla([['Gianmarco', S.mem.sirena === 2 ? 'Mi ha chiamato la caserma. Adesso sanno tutti che lascio le chiavi in giro.' : S.mem.sirena ? 'Ho sentito suonare. Pensavo al gatto.' : 'Già fatto? Il gatto al confronto è un elefante.'], ['Gianmarco', 'Domattina le consegne partono. Grazie a te.']]); S.relazione('Gianmarco', S.mem.sirena === 2 ? 8 : 14, { numero: true }); }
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
    titolo: 'La notte dei serbatoi vuoti', sotto: 'Qualcuno ruba la benzina a Oronzo', premio: 25, dopo: 16, da: 'Oronzo', dove: 'distributore', lato: 6, modello: 'uomo01',
    invito: [['Oronzo', 'Senti, ti posso parlare piano? Da una settimana, di notte, mi sparisce la benzina.', 'indica'], ['Oronzo', 'Io alle dieci dormo in piedi. Stanotte ti apposti tu e vediamo chi è?']],
    tappe: [
      async S => { await S.parla([['io', 'E se è uno grosso?'], ['Oronzo', 'Allora corri. Verso di lui, se ci riesci. Sennò dall’altra parte.', 'ride']]); await S.ora(22, 'L’appostamento comincia alle dieci di sera', { fino: 4 }); const q = posto(S.G, 'distributore'), c = puntoLibero(S.G, q.x + 12, q.z + 9) || q; await S.vai({ x: c.x, z: c.z, nome: 'Nascondiglio' }, { testo: 'Vai a nasconderti vicino al distributore', r: 4 }); await S.strada([['io', 'Buio, silenzio e un gatto. Se è il gatto, giuro che me ne vado.']], 3); },
      async S => {
        const q = posto(S.G, 'distributore'), c = puntoLibero(S.G, q.x - 11, q.z - 7) || q, l = await S.persona('Tipo con la tanica', null, { ...c, modello: 'uomo05' }); l.vai({ x: q.x, z: q.z }, { passo: 1.2 }); S.obiettivo('Zitto: arriva qualcuno con una tanica'); await S.pausa(4.5); await S.parla([['io', 'Ehi! Bella serata per una tanica, eh?'], ['Tipo con la tanica', 'Io… passeggio! Con la tanica! È più pesante, fa bene!']], { scena: false });
        await S.rincorri(l, ['supermercato', 'scommesse', 'ferramenta', 'distributore'], { testo: 'Acchiappa il ladro di benzina!' }); await S.parla([['Tipo con la tanica', 'Basta, basta! Mi arrendo. Tanto pesa troppo.'], ['Tipo con la tanica', 'Non la rubo per venderla. Consegno i giornali alle cinque, e mi pagano a fine mese. Se la moto si ferma, perdo il posto.']]);
        const k = await S.scegli('Che cosa fai?', ['Ne parliamo con Oronzo: vieni con me', 'La paghi, un po’ alla volta', 'Se succede ancora, chiamo i carabinieri']); S.mem.tanica = k; await S.parla([['Tipo con la tanica', ['Da Oronzo? Mi vergogno. …Va bene, andiamo.', 'Ogni settimana. Lo giuro sulla moto.', 'Non succede più. Mi hai fatto venire un infarto.'][k] || 'Va bene.']]);
      },
      async S => { const n = await S.persona('Oronzo', 'distributore', { lato: 6, modello: 'uomo01' }), k = S.mem.tanica ?? 0; await S.persona('Tipo con la tanica', 'distributore', { lato: 7.6, modello: 'uomo05' }); await S.incontra(n, { testo: 'Racconta tutto a Oronzo' }); await S.parla([['Oronzo', k === 2 ? 'Quello dei giornali? E poteva dirmelo! Gliela segnavo.' : 'E perché non me l’hai chiesto? Te la segnavo!'], ['Oronzo', 'Facciamo così: mi porti il giornale tutte le mattine, e il pieno del lunedì lo offro io.', 'stretta_mano'], ['Tipo con la tanica', 'Pure con l’inserto della domenica!'], ['Oronzo', 'E a te, {nome}, grazie. Stanotte dormo.']]); S.relazione('Oronzo', 15, { numero: true }); delete S.mem.tanica; }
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
