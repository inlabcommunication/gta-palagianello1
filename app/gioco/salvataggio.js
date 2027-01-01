// Salvataggi su questo dispositivo (localStorage), con le stesse chiavi del gioco vecchio: le partite vecchie si aprono ancora.
// Si salva in due soli momenti: finita una missione (ripresa.js) e dormendo a casa (G.vita.dormi). Il resto, soldi compresi, si perde chiudendo. Non salvano mai l'ospite e chi prova una missione dal menu nascosto (stato.provino).
import { puntoLibero, posto } from './luoghi.js';
const CHIAVE = 'palagianello', OPZIONI = 'palagianello-opzioni';
export const VERSIONE = 2;
/** una vita appena cominciata. ora in ore (0..24), giorno 1 = lunedi */
export const VUOTO = () => ({ v: VERSIONE, soldi: 20, conto: 0, energia: 80, caffe: 0, fame: 80, igiene: 90, divertimento: 70, socialita: 60, salute: 100, giubbotto: 0, ora: 17.9, giorno: 1, missione: 0, tappa: 0, memoria: {}, esperienza: 0, xp: {}, record: {}, relazioni: {}, album: [], raccolti: [], trofei: [], messaggi: [], acquisti: [], auto: [], carburante: 100, danni: 0, nome: '', look: {}, stanza: {}, pc: {}, amica: null, fama: null, mutuo: null, attivita: null, scommesse: {}, traguardi: {} });
/** quante sono le missioni della storia: qui e non in capitoli.js per non caricare tutto il gioco dal menu */ export const CAPITOLI_TOT = 30;
const legge = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } }, scrive = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d), cento = (v, d) => Math.max(0, Math.min(100, num(v, d))), lista = v => (Array.isArray(v) ? v : []), ogg = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), colore = t => (typeof t === 'number' ? '#' + (t & 0xffffff).toString(16).padStart(6, '0') : typeof t === 'string' ? t : undefined);
// le tre auto che si compravano nel gioco vecchio, riconosciute dal colore; la "vecchia auto blu" di Nico e' quella con mia:true
const VECCHIE = { [0x9aa3ab]: 'utilitaria', [0xb02a2a]: 'berlina', [0xf4c414]: 'sportiva' };
// colori che la Toro vinta poteva prendersi da sola a ogni caricamento (il carrozziere non li ha): chi se la ritrova cosi la riavra' gialla
const PESCATE = new Set(['#3e8f1f', '#e2570f', '#e8e8e6', '#1a1b1d']);
/** porta un salvataggio di qualunque versione alla forma di oggi, senza perdere niente */
export function migra(d) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) return null; const s = { ...VUOTO(), ...d };
  if (!(d.v >= 2)) { // prima versione: ora in minuti, giorni da 0, auto senza nome del modello
    s.ora = (num(d.ora, 540) / 60) % 24; s.giorno = num(d.giorno, 0) + 1; s.tappa = 0; s.memoria = {}; s.esperienza = num(d.missione, 0) * 100;
    s.auto = lista(d.auto).filter(a => a && isFinite(a.x) && isFinite(a.z)).map(a => ({ nome: a.mia ? 'utilitaria' : VECCHIE[a.t] || 'cittadina', x: a.x, z: a.z, r: num(a.r, 0), tinta: colore(a.mia ? d.tintaMia ?? a.t : a.t), mia: true, prima: !!a.mia, carburante: a.mia ? num(d.carburante, 60) * .45 : 25, danni: a.mia ? num(d.danni, 0) / 100 : 0, controlla: true }));
    if (s.missione > 2 && !s.auto.some(a => a.prima)) s.auto.push({ nome: 'utilitaria', x: 656, z: 2246, r: 0, tinta: colore(d.tintaMia) || '#0d3f8f', mia: true, prima: true, carburante: 25, danni: 0, controlla: true });
  }
  for (const k of ['energia', 'fame', 'igiene', 'divertimento', 'socialita', 'salute']) s[k] = cento(s[k], 80); s.salute = Math.max(30, s.salute); s.soldi = Math.max(0, num(s.soldi, 0)); s.missione = Math.max(0, Math.min(CAPITOLI_TOT, Math.floor(num(s.missione, 0)))); s.tappa = Math.max(0, Math.floor(num(s.tappa, 0))); s.ora = ((num(s.ora, 8) % 24) + 24) % 24; s.giorno = Math.max(1, Math.floor(num(s.giorno, 1)));
  for (const k of ['album', 'raccolti', 'trofei', 'messaggi', 'acquisti', 'auto']) s[k] = lista(s[k]); s.trofei = s.trofei.filter(t => t && typeof t.id === 'string'); s.messaggi = s.messaggi.filter(m => m && typeof m === 'object').map(m => ({ ...m, da: String(m.da ?? ''), testo: String(m.testo ?? '') })); s.nome = String(s.nome ?? '').trim().slice(0, 16); for (const k in s.xp) s.xp[k] = num(s.xp[k], 0); s.esperienza = num(s.esperienza, 0); s.soldi = Math.round(num(s.soldi, 0) * 100) / 100; s.conto = Math.max(0, Math.round(num(s.conto, 0) * 100) / 100); for (const k of ['xp', 'record', 'relazioni', 'look', 'memoria', 'stanza', 'pc', 'scommesse', 'traguardi', 'sentiti']) s[k] = ogg(s[k]); s.fama = typeof s.fama === 'number' && isFinite(s.fama) ? cento(s.fama, 0) : null; for (const k of ['mutuo', 'attivita']) s[k] = s[k] && typeof s[k] === 'object' && !Array.isArray(s[k]) ? s[k] : null; if (s.attivita) s.attivita.liv = Math.max(1, Math.min(5, Math.floor(num(s.attivita.liv, 1)))); if (s.mutuo) s.mutuo.resto = Math.max(0, num(s.mutuo.resto, 0)); /* zia Nunzia adesso si chiama nonna Rachele: l'amicizia gia' fatta resta */ /* Rocco adesso e' Falco */ for (const [prima, ora] of [['Zia Nunzia', 'Nonna Rachele'], ['Rocco', 'Falco']]) if (s.relazioni[prima]) { s.relazioni[ora] ??= s.relazioni[prima]; delete s.relazioni[prima]; } for (const n in s.relazioni) { const r = s.relazioni[n]; s.relazioni[n] = typeof r === 'number' ? { punti: cento(r, 0), numero: false } : { punti: cento(r?.punti, 0), numero: !!r?.numero }; }
  s.auto = s.auto.filter(a => a && isFinite(a.x) && isFinite(a.z)).map(a => ({ ...a, tinta: colore(a.tinta ?? a.t) })).map(a => (a.nome === 'toro' && PESCATE.has(a.tinta) ? { ...a, tinta: undefined } : a)); s.v = VERSIONE; delete s.ospite; if (s.qui && !(isFinite(s.qui.x) && isFinite(s.qui.z))) delete s.qui; return s;
}
/** la partita salvata, gia aggiornata, oppure null (anche se e' rovinata: allora memoria() lo dice) */
export const leggi = () => { try { return migra(legge(CHIAVE)); } catch (e) { console.warn('salvataggio illeggibile', e.message); return null; } };
/** 'ok', 'bloccata' (il browser non lascia scrivere) o 'rovinata' (c'e' una partita ma non si apre) */
export function memoria() { try { localStorage.setItem(CHIAVE + '-prova', '1'); localStorage.removeItem(CHIAVE + '-prova'); } catch { return 'bloccata'; } return localStorage.getItem(CHIAVE) && !leggi() ? 'rovinata' : 'ok'; }
/** scrive la partita a tutti i costi: se la memoria e' piena si butta quello che si puo' rifare (l'istantanea, il diario dei guasti, le foto del telefono), mai la partita. Al primo salvataggio si chiede al telefono di non cancellarla da solo quando il gioco non si apre per giorni (non su Firefox: li' uscirebbe una domanda) */
let chiesto = false; function scriviPartita(v) {
  let ok = scrive(CHIAVE, v); for (const k of ['palagianello-ripresa', 'palagianello-diario', 'palagianello-foto']) { if (ok) break; try { localStorage.removeItem(k); } catch { } ok = scrive(CHIAVE, v); }
  if (ok && !chiesto) { chiesto = true; try { if (!/firefox/i.test(navigator.userAgent)) navigator.storage?.persist?.().catch(() => { }); } catch { } } return ok;
}
/** le auto da ritrovare: tutte le proprie, ovunque siano, e quelle lasciate alla Masseria anche se non sono nostre */
export function autoDaSalvare(G) {
  const m = posto(G, 'masseria'), io = G.giocatore?.auto;
  return (G.veicoli?.tutti || []).filter(v => !v.missione && (v.mia || (v.toccata && !v.guidatore && Math.hypot(v.pos.x - m.x, v.pos.z - m.z) < 60) || v === io)).map(v => ({ nome: v.nome, x: +v.pos.x.toFixed(2), y: +v.pos.y.toFixed(2), z: +v.pos.z.toFixed(2), r: +v.r.toFixed(3), tinta: v.tinta, mia: !!v.mia, prima: !!v.prima, ...(v.nome === 'maggiolina' ? { qui: 1 } : {}), ...(v.lasciata !== undefined && !v.mia ? { lasciata: +v.lasciata.toFixed(2) } : {}), carburante: +(v.telaio?.carburante ?? v.carburante).toFixed(1), danni: +(v.telaio?.danni ?? v.danni).toFixed(3) }));
}
/** scrive la partita; false se si gioca da ospite o se il browser non lo permette */
export function scrivi(G) {
  const s = G?.stato; if (!s || s.ospite || s.provino) return false; const P = G.giocatore; if (P) { s.salute = Math.max(30, Math.round(P.salute)); s.giubbotto = Math.round(P.giubbotto || 0); } if (G.veicoli) s.auto = autoDaSalvare(G);
  const ok = scriviPartita({ ...s, v: VERSIONE, ultimo: Date.now() }); if (ok) s.ultimo = Date.now(); G.bus?.di(ok ? 'salvato' : 'nonSalvato', { ora: s.ora, giorno: s.giorno, come: 'letto', soldi: s.soldi }); return ok;
}
/** il salvataggio di fine missione: d = {x, z, r, inAuto, stato} preparato da ripresa.js. qui = dove si riparte con «Continua» */
export function scriviDaSolo(G, d) { const s = G.stato; if (s.ospite || s.provino) return false; const quando = Date.now(), ok = scriviPartita({ ...d.stato, v: VERSIONE, ultimo: quando, qui: { x: d.x, z: d.z, r: d.r, inAuto: d.inAuto } }); if (ok) { s.ultimo = quando; G.bus?.di('salvato', { ora: s.ora, giorno: s.giorno, come: 'missione', id: d.id, soldi: s.soldi, /* riscritta solo per la posizione: l'avviso c'e' gia' stato */ zitto: d.zitto }); } return ok; }
/** «oggi alle 18:32 · capitolo 12 · 340 €»: l'ultimo salvataggio, da leggere nel menu e in pausa. null se non c'e' */
export function ultimaVolta(v = leggi()) { if (!v?.ultimo) return null; const d = new Date(v.ultimo), g = q => new Date(q.getFullYear(), q.getMonth(), q.getDate()).getTime(), n = Math.round((g(new Date()) - g(d)) / 864e5), h = d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }); return `${n === 0 ? 'oggi' : n === 1 ? 'ieri' : 'il ' + d.toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })} alle ${h} · ${v.missione >= CAPITOLI_TOT ? 'prima parte finita' : 'capitolo ' + ((v.missione || 0) + 1)} · ${Math.round(v.soldi).toLocaleString('it-IT')} €`; }
export const cancella = () => { try { localStorage.removeItem(CHIAVE); } catch { } };
export const opzioni = () => ogg(legge(OPZIONI)); export const scriviOpzioni = o => scrive(OPZIONI, { ...opzioni(), ...o });
/** da dove si riparte: chi ha salvato si sveglia davanti a casa, chi comincia arriva in piazza della locomotiva */
export function partenza(G, s) { if (s?.ultimo || s?.missione > 0) { const m = posto(G, s.memoria?.letto === 'bnb' ? 'bnb' : s.memoria?.letto === 'stanza' && s.affitto ? 'stanza' : 'casa'); return { x: m.x, z: m.z, r: m.r + Math.PI }; } const p = posto(G, 'arrivo'); return { x: p.x, z: p.z, r: p.r }; }
/** rimette al loro posto le auto salvate, una volta sola. I punti dei salvataggi vecchi si controllano: se dentro un muro, si va nel parcheggio della Masseria */
export function rimettiAuto(G) {
  const s = G.stato; if (!s || (s.ospite && !G.riprende) || G.autoRimesse === s) return []; G.autoRimesse = s; const fatte = [], M = G.citta.posti.masseria, liberi = (M?.m.parcheggi || []).map(([x, z, r]) => { const [a, b] = M.W(x, z); return { x: a, z: b, r }; });
  for (const a of s.auto || []) { /* nelle partite vecchie il Maggiolino stava in mezzo alla piazza: torna al suo posto (garage.js). Se ce l'ha lasciato il giocatore (qui) ci resta */ if (a.nome === 'maggiolina' && !a.qui && !G.riprende && Math.hypot(a.x + 196, a.z + 222) < 62) continue; if (!G.veicoli.S[a.nome]) a.nome = 'cittadina'; const m = G.veicoli.S[a.nome]; let p = { x: a.x, z: a.z, r: a.r || 0 }; const tocca = q => G.veicoli.tutti.some(v => Math.hypot(v.pos.x - q.x, v.pos.z - q.z) < (v.meta.lunghezza + m.lunghezza) / 2 * .8);
    if (a.controlla) { const casa = M && Math.hypot(p.x - M.x, p.z - M.z) < 60; if (casa || !puntoLibero(G, p.x, p.z, { auto: m, r: p.r, giri: 0 }) || tocca(p)) { const l = liberi.findIndex(q => !tocca(q)); if (casa && l >= 0) p = liberi.splice(l, 1)[0]; else { const q = puntoLibero(G, p.x, p.z, { auto: m, r: p.r }); if (q) p = { ...q, r: p.r }; } } delete a.controlla; } else if (tocca(p)) { const q = puntoLibero(G, p.x, p.z, { auto: m, r: p.r, no: tocca }); if (q) p = { ...q, r: p.r }; }
    const v = G.veicoli.crea(a.nome, p.x, p.z, p.r, { ...(a.tinta ? { tinta: a.tinta } : {}), mia: a.mia, carburante: a.carburante, danni: a.danni, ...(a.y !== undefined ? { y: a.y + .6 } : {}) }); v.toccata = true; v.prima = a.prima; if (isFinite(a.lasciata)) v.lasciata = a.lasciata; fatte.push(v); }
  return fatte;
}
