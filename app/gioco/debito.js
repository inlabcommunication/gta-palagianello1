// Il debito con Mest'Antonio (capitolo «Un regalo speciale»): chi perde a briscola il pacchetto lo porta via lo stesso, ma lo paga. Se non ha i soldi la missione va avanti e li porta entro sera al Number One; se non si fa vedere, cinque stelle.
import { euro, parla } from './aiuti.js'; import { posto, puntoLibero } from './luoghi.js'; import { inviti } from './inviti.js';
export const PACCHETTO = 50, CHI = 'Mest’Antonio'; const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), SERA = 22 /* a che ora scade */, MINIMO = 5 /* ore che restano come minimo: se e' gia' tardi si va a domani sera */;
export async function creaDebito(G) {
  const s = () => G.stato, m = () => (s().memoria ||= {}), d = () => s().memoria?.debito || null, ora = () => (s().giorno || 0) * 24 + (s().ora || 0), via = [], P = posto(G, 'numberone');
  const p = (() => { const r = P.porta?.r ?? P.r ?? 0, X = (P.porta?.x ?? P.x) + Math.sin(r) * 1.2 - Math.cos(r) * 1.7, Z = (P.porta?.z ?? P.z) + Math.cos(r) * 1.2 + Math.sin(r) * 1.7, q = puntoLibero(G, X, Z, { giri: 6 }) || P; return { x: q.x, z: q.z, r }; })();
  let lui = null, t = 0, occupato = false, scritto = '', inMissione = false, segno = false;
  const quando = () => { const g = Math.floor(d().fino / 24) - (s().giorno || 0); return g > 0 ? 'domani sera alle 22' : 'stasera alle 22'; }, libero = () => !occupato && !G.missioni?.attiva && !G.missioni?.occupato?.() && !G.interni?.dentro && !G.interni?.occupato && !G.attivita?.incorso;
  const scadenza = () => { const o = (s().giorno || 0) * 24 + SERA; return o - ora() >= MINIMO ? o : o + 24; };
  const D = { chi: CHI, get dati() { return d(); }, /** c'e' un conto aperto: la prossima telefonata della storia aspetta */ aperto: () => !!d() && !s().provino,
    /** il pacchetto a credito: i giorni si contano da quando finisce la missione */ nuovo(quanto = PACCHETTO) { m().debito = { quanto, fino: 0 }; scritto = ''; },
    /** saldato, oppure tutto annullato perche' si rifa' quel pezzo della missione */ chiudi() { if (s().memoria) s().memoria.debito = null; if (scritto) { scritto = ''; if (!G.missioni?.attiva) G.missioni?.scopo?.(null); } if (segno) { segno = false; G.radar?.togli?.('debito'); } },
    async paga() {
      const c = d(); if (!c || occupato) return; occupato = true; try { if (lui?.persona) lui.persona.guarda = G.giocatore;
        if ((s().soldi || 0) < c.quanto) { await parla(G, [{ chi: null, nome: CHI, testo: `Mancano ancora ${euro(c.quanto - Math.floor(s().soldi || 0))}. Ti aspetto fino a ${quando()}. Dopo chiamo i carabinieri, e non scherzo.` }], { chi: lui }); return; }
        if (!G.paga(-c.quanto, 'Il pacchetto di ' + CHI)) return; G.suono?.suona?.('soldi'); D.chiudi(); G.vita?.relazione?.(CHI, 10, { numero: true }); await parla(G, [{ chi: null, nome: CHI, testo: 'Puntuale! I debiti di carte si pagano prima di cena: tuo nonno lo diceva sempre. Siamo pari.' }], { chi: lui }); G.bus.di('notifica', { titolo: 'Debito pagato', testo: 'La storia va avanti: tra poco ti chiamano.', icona: 'soldi', tempo: 5 });
      } finally { occupato = false; }
    },
    /** non si e' fatto vedere */
    scade() { const c = d(); c.scaduto = true; G.vita?.relazione?.(CHI, -20, { numero: true }); G.missioni?.messaggio?.(CHI, 'Ti avevo detto entro sera. Ho chiamato i carabinieri: adesso te la vedi con loro.'); G.missioni?.scopo?.(null); scritto = ''; if (segno) { segno = false; G.radar?.togli?.('debito'); } G.forze?.imposta?.(5); G.bus.di('notifica', { titolo: 'Non hai pagato il debito', testo: `${CHI} ti ha denunciato: 5 stelle!`, icona: 'sirena', tempo: 7 }); },
  };
  via.push(inviti(G).metti({ x: p.x, z: p.z, r: 2.1, testo: () => ((s().soldi || 0) >= (d()?.quanto || 0) ? `Dai ${euro(d()?.quanto || 0)} a ${CHI}` : `Parla con ${CHI} (gli devi ${euro(d()?.quanto || 0)})`), quando: () => libero() && !!d()?.fino && !d().scaduto && !(G.forze?.livello > 0), fa: () => D.paga().catch(e => console.warn('debito', e.message)) }));
  /* finita la storia coi carabinieri (presi, a terra o seminati) il conto e' chiuso */
  D.aggiorna = dt => {
    if ((t -= dt) > 0) return; t = .5; const c = d(), M = G.missioni, serve = c && c.fino && !c.scaduto && !M?.attiva && !M?.occupato?.() && !G.interni?.dentro, l = dist(G.fuoco, p);
    if (serve && l < 90 && !lui && G.gente?.personaggio) M?.unico?.(CHI), lui = G.gente.personaggio({ id: 'mest-antonio', nome: CHI, persona: 'uomo01', x: p.x, z: p.z, r: p.r, clip: 'braccia_conserte', intoccabile: true }); else if (lui && !occupato && (!serve && (l > 14 || M?.attiva || G.interni?.dentro) || l > 120)) { lui.via ? lui.via() : G.gente?.M?.togli(lui); lui = null; }
    if (!c || s().provino || M?.prova) return; if (M?.attiva) { inMissione = true; scritto = ''; return; }
    if (c.scaduto) { if (G.forze?.livello > 0 || G.forze?.scena || G.giocatore?.ko) return; D.chiudi(); M?.messaggio?.(CHI, 'Va bene, basta: siamo pari. Ma la prossima volta che giochiamo, i soldi li voglio vedere sul tavolo.'); return; }
    if (!c.fino) { c.fino = scadenza(); c.avvisi = 0; inMissione = false; M?.messaggio?.(CHI, `Il pacchetto è tuo, ma mi devi ${euro(c.quanto)}. Portameli ${quando().replace(' alle', ', entro le')}, davanti al Number One. Se no chiamo i carabinieri.`); }
    else if (inMissione) { /* durante una missione il tempo del debito non corre */ inMissione = false; if (c.fino - ora() < 3) { c.fino = scadenza(); c.avvisi = 0; } }
    const resta = c.fino - ora(); if (resta <= 0) { if (libero() && !G.giocatore?.ko && !G.forze?.scena && !G.telefono?.aperto) D.scade(); return; }
    if ((c.avvisi || 0) < 1 && resta < 3 || c.avvisi === 1 && resta < 1) { c.avvisi = resta < 1 ? 2 : 1; G.bus.di('notifica', { titolo: `${CHI} aspetta`, testo: `Mancano ${resta < 1 ? 'pochi minuti' : 'meno di 3 ore'}: portagli ${euro(c.quanto)} al Number One, o chiama i carabinieri.`, icona: 'soldi', tempo: 7 }); }
    if (!segno && G.radar?.segna) { segno = true; G.radar.segna('debito', { x: p.x, z: p.z, icona: 'soldi', colore: 'oro', nome: CHI }); }
    const ho = Math.floor(s().soldi || 0), T = `${ho >= c.quanto ? 'Porta' : 'Guadagna e porta'} ${euro(c.quanto)} a ${CHI}, al Number One, entro ${quando().replace(' alle', ', alle')}${ho >= c.quanto ? '' : ` (hai ${euro(ho)})`}`; if (T !== scritto && !M?.ponte) { scritto = T; if (M) M.titolo = 'Il debito'; M?.scopo?.(T, { x: p.x, z: p.z, nome: CHI }); }
  };
  D.via = () => { via.forEach(f => f?.()); if (lui) lui.via ? lui.via() : G.gente?.M?.togli(lui); lui = null; if (segno) G.radar?.togli?.('debito'); }; return D;
}
