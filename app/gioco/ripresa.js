// Se la grafica cade (memoria del telefono finita, gioco lasciato in secondo piano) si riparte da dove si era, invece di restare davanti a uno schermo nero.
// L'istantanea NON e' un salvataggio: vale una volta sola e per poco. La partita vera si scrive finita una missione (qui) e dormendo alla Masseria.
import { autoDaSalvare, migra, scriviDaSolo, VERSIONE } from './salvataggio.js'; import { posto } from './luoghi.js';
const CHIAVE = 'palagianello-ripresa', GRAFICA = 'palagianello-grafica', DURA = 30 * 60e3;
const legge = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } }, scrive = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }, toglie = k => { try { localStorage.removeItem(k); } catch { } };
export const scorda = () => toglie(CHIAVE);
/** l'istantanea lasciata da una partita interrotta male, o null. {stato, ospite, x, z, r, caduta, quando} */
export function ripresa() { const d = legge(CHIAVE); if (!d || !d.stato || !(Date.now() - d.quando < DURA) || !isFinite(d.x) || !isFinite(d.z)) return null; const stato = migra(d.stato); return stato ? { ...d, stato: { ...stato, album: d.stato.album || [] } } : null; }
/** quante volte la grafica e' caduta di recente: serve a partire piu' leggeri */
export function cadute() { const g = legge(GRAFICA); return g && Date.now() - g.ultima < 14 * 86400e3 ? g : { n: 0, ultima: 0, serie: 0 }; }
/** caricando = e' caduta prima ancora di cominciare: troppo peso per quel dispositivo */
export function annotaCaduta(caricando) { const g = cadute(), ora = Date.now(); scrive(GRAFICA, { n: g.n + 1, serie: ora - g.ultima < 150e3 ? (g.serie || 0) + 1 : 1, ultima: ora, avvio: !!(caricando || g.avvio) }); const d = legge(CHIAVE); if (d) { d.caduta = true; d.quando = ora; scrive(CHIAVE, d); } return cadute(); }
/** si ricarica per avere la versione nuova: l'istantanea serve a rientrare dritti in partita. true se c'e' */
export function segnaAggiorna() { const d = legge(CHIAVE); if (!d) return false; d.aggiorna = true; d.quando = Date.now(); return scrive(CHIAVE, d); }
/** tiene pronta l'istantanea mentre si gioca */
export function sorveglia(G) {
  let t = 3, ultima = '', salva = false, detto = false, tAvviso = 0, dove = null, quale = 0; const P = G.giocatore, foto = (x, z, r, inAuto) => { const s = G.stato; return { quando: Date.now(), x: +x.toFixed(2), z: +z.toFixed(2), r: +r.toFixed(3), inAuto, ospite: !!s.ospite, stato: { ...s, v: VERSIONE, salute: Math.max(30, Math.round(P.salute)), giubbotto: Math.round(P.giubbotto || 0), auto: autoDaSalvare(G) } }; };
  /** missione finita: si scrive la partita. certo = la posizione e' quella vera; se no (a terra, menu aperto) si scrive intanto con l'ultima buona, cosi' chi chiude subito non perde la missione, e si rifa' appena si puo' */
  const scriviOra = (d, certo) => { if (G.stato.ospite || G.stato.provino) { salva = false; return; } /* l'avviso «Partita salvata» lo mostra hud.js */ if (scriviDaSolo(G, { ...d, id: quale, zitto: detto })) { detto = true; if (certo) salva = false; } else if (Date.now() - tAvviso > 60e3) { tAvviso = Date.now(); G.bus.di('nonSalvato', { come: 'missione' }); } };
  const S = {
    /** fotografa adesso; false se non e' il momento (menu, k.o., arresto) */
    ora() {
      const s = G.stato; if (!s || G.visita?.attiva || G.missioni?.prova || G.menu?.ora === 'inizio') return false; const dentro = G.interni?.dentro, q = dentro && G.interni.porte?.[dentro];
      if (G.menu?.ora || P.ko || !isFinite(P.pos.x) || dentro && !q) { if (salva && !detto) { const c = dove || (({ x, z, r }) => ({ x, z, r }))(posto(G, 'casa')); scriviOra(foto(c.x, c.z, c.r, false), false); } return false; } /* chi e' in un negozio ricomincia davanti alla porta */
      const p = P.auto ? P.auto.pos : q ? { x: q.x + Math.sin(q.r) * 1.2, z: q.z + Math.cos(q.r) * 1.2 } : P.pos, d = foto(p.x, p.z, P.auto ? P.auto.r : P.r, !!P.auto), k = JSON.stringify([d.x, d.z, s.soldi, s.missione, s.tappa]); dove = { x: d.x, z: d.z, r: d.r }; if (salva) scriviOra(d, true); if (k === ultima) return true; ultima = k; return scrive(CHIAVE, d) || (d.stato.album = [], scrive(CHIAVE, d));
    }, aggiorna(dt) { if ((t -= dt) > 0) return; t = 5; S.ora(); } };
  document.addEventListener('visibilitychange', () => { if (document.hidden) S.ora(); });
  /* se in quel momento non si puo' (k.o., menu aperto) si salva appena si puo' */ G.bus.su('missioneFinita', d => { salva = true; detto = false; tAvviso = 0; quale = d?.id; S.ora(); }); G.bus.su('inizia', () => { salva = false; dove = null; });
  // chi chiude la pagina di proposito non lascia istantanee: si riparte dal salvataggio, con «Continua»
  addEventListener('pagehide', e => { if (!e.persisted && !S.caduta) scorda(); }); G.ripresa = S; G.aggiungi(S); return S;
}
