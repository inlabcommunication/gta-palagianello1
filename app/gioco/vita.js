// La vita di tutti i giorni: il tempo che passa, i bisogni, le abilita, le relazioni, l'esperienza, gli eventi del giorno, la casa alla Masseria.
import { VUOTO, scrivi } from './salvataggio.js'; import { posto } from './luoghi.js'; import { creaScenette } from './scenette.js'; import { alBuio, attesa, buio, cl, donna, premuto, scegli, testo } from './aiuti.js';
export const ABILITA = { guida: 'Guida', cucina: 'Cucina', fotografia: 'Fotografia', cocktail: 'Cocktail', meccanica: 'Meccanica', padel: 'Padel', carisma: 'Carisma', forma: 'Forma fisica', lotta: 'Lotta', bar: 'Giochi da bar' };
export const BISOGNI = { energia: 'Energia', fame: 'Fame', igiene: 'Igiene', divertimento: 'Divertimento', socialita: 'Socialità', salute: 'Salute' };
export const GIORNI = ['Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato', 'Domenica'];
/** eventi di fantasia, uno per giorno: non sono il calendario vero del paese */
export const EVENTI = [{ nome: 'Mercatino', dove: 'chiesa', ora: 9 }, { nome: 'Torneo di biliardo al Mixò', dove: 'mixo', ora: 20, gioco: 'biliardo' }, { nome: 'Torneo di padel', dove: 'padel', ora: 18 }, { nome: 'Torneo di briscola al Mixò', dove: 'mixo', ora: 20, gioco: 'carte' }, { nome: 'Torneo di freccette e DJ set al Mixò', dove: 'mixo', ora: 21, gioco: 'freccette' }, { nome: 'Festa in piazza', dove: 'locomotiva', ora: 21 }, { nome: 'Pranzo e barbecue alla Masseria', dove: 'sacramento', ora: 13 }];
/** abitanti con nome, di fantasia: tornano sempre uguali */
export const ABITANTI = ['Rosa', 'Michele', 'Lucia', 'Franco', 'Anna', 'Vito', 'Carmela', 'Peppino', 'Teresa', 'Mimmo', 'Nunzia', 'Sergio'];
/** un giorno di gioco = 48 minuti veri */
export const ORE_AL_SECONDO = 24 / (48 * 60); const CALO = { fame: 1.7, energia: 1.1, igiene: 1, divertimento: 1.2, socialita: 1 }; // punti persi in un minuto vero
const CENNI = { fame: 'Lo stomaco brontola: un boccone al bar o a casa ci vuole.', energia: 'Hai sonno: un caffè, o il tuo letto a casa.', igiene: 'Una doccia non guasterebbe.', divertimento: 'Troppo lavoro: concediti qualcosa di bello.', socialita: 'Due chiacchiere con qualcuno ti farebbero bene.' };
/** cosa si legge finita la scena */ const FATTO = { mangia: ['Che buone! Fame passata.', 'cibo'], doccia: ['Fresco e pulito.', 'spunta'], denti: ['Viso e denti puliti.', 'spunta'], tv: ['Bella partita. Un po’ di relax ci voleva.', 'spunta'] };
export async function creaVita(G) {
  const s = () => G.stato, comp = () => { const v = VUOTO(); for (const k in v) if (s()[k] === undefined || s()[k] === null && k !== 'amica') s()[k] = v[k]; }; comp();
  const V = { ferma: false, ABILITA, BISOGNI, GIORNI, EVENTI, ABITANTI, /** mangiare, lavarsi, guardare la TV: si vede farlo */ scenette: creaScenette(G) }; let minuto = -1, tCenno = 120, tLento = 0, tFerito = -99, strada = 0, passi = 0, dorme = false;
  // ---------- bisogni
  V.bisogno = (n, d = 0) => { if (!(n in BISOGNI)) return 0; if (d) { if (n === 'salute') { const P = G.giocatore; if (P && !P.ko) P.salute = cl(P.salute + d, 1, 100); s().salute = P ? P.salute : cl((s().salute ?? 100) + d, 0, 100); } else s()[n] = cl((s()[n] ?? 80) + d, 0, 100); } return s()[n]; };
  /** piu effetti insieme: {fame:20, energia:5} */ V.effetti = o => { for (const k in o) V.bisogno(k, o[k]); };
  // ---------- abilita: 10 livelli, sempre piu lenti
  V.livello = a => Math.min(10, Math.floor(Math.sqrt((s().xp?.[a] || 0) / 4))); V.progresso = a => { const l = V.livello(a), x = s().xp?.[a] || 0; return l >= 10 ? 1 : (x - l * l * 4) / ((2 * l + 1) * 4); };
  V.esercita = (a, q = 4) => { if (!(a in ABILITA)) return 0; const p = V.livello(a); s().xp[a] = (s().xp[a] || 0) + q; const l = V.livello(a); if (l > p) { G.bus.di('abilita', { nome: a, livello: l }); G.bus.di('notifica', { titolo: ABILITA[a], testo: `Livello ${l} di 10`, icona: 'abilita', tempo: 4 }); V.xp(10); riflessi(); } return l > p ? l : 0; };
  /** le abilita si sentono, ma poco: fiato, pugni, tenuta in curva */
  function riflessi() { const P = G.giocatore; if (!P) return; P.resistenza = (1 + V.livello('forma') * .08) * (s().fame < 12 ? .8 : 1); P.forza = 1 + V.livello('lotta') * .05; P.stanchezza = s().energia < 10 ? .4 : 0; }
  // ---------- relazioni
  const grado = p => (p >= 60 ? 'Amico' : p >= 25 ? 'Conoscente' : 'Appena visto'); V.grado = n => grado(s().relazioni[n]?.punti || 0);
  V.relazione = (n, d = 0, o = {}) => { const R = s().relazioni, nuovo = !R[n], r = (R[n] ||= { punti: 0, numero: false }), p = r.punti; if (d > 0 && !nuovo) d += Math.floor(V.livello('carisma') / 3); r.punti = cl(p + d, 0, 100); if (o.numero) r.numero = true; if (d) { G.bus.di('relazione', { nome: n, punti: r.punti, delta: r.punti - p }); if (grado(p) !== grado(r.punti) && d > 0) G.bus.di('notifica', { titolo: n, testo: r.punti >= 60 ? 'Ora siete amici' : 'Vi conoscete meglio', icona: 'persona', tempo: 3.5 }); } return r.punti; };
  V.messaggio = (da, t) => { const M = s().messaggi, m = { da, testo: testo(G, t), giorno: s().giorno, ora: s().ora, letto: false }; M.push(m); if (M.length > 40) M.shift(); G.bus.di('messaggio', m); return m; };
  // ---------- esperienza generale
  V.livelloTotale = () => 1 + Math.floor(Math.sqrt((s().esperienza || 0) / 60)); V.xp = (n, perche = '') => { const p = V.livelloTotale(); s().esperienza = (s().esperienza || 0) + n; const l = V.livelloTotale(); G.bus.di('esperienza', { delta: n, totale: s().esperienza, livello: l, perche }); if (l > p) G.bus.di('notifica', { titolo: `Livello ${l}`, testo: 'In paese si parla bene di te', icona: 'stella', tempo: 4.5 }); return l; };
  // ---------- calendario
  V.giornoNome = (g = s().giorno) => GIORNI[(g - 1) % 7]; V.evento = (g = s().giorno) => EVENTI[(g - 1) % 7];
  /** porta avanti l'orologio senza far passare la vita vera (sonno, attivita lunghe) */
  V.passa = ore => { let o = s().ora + ore; while (o >= 24) { o -= 24; s().giorno++; G.bus.di('giorno', { giorno: s().giorno }); } s().ora = o; minuto = -1; G.cielo?.imposta(o, G.nuvole ?? .42); };
  // ---------- casa
  /** dormi e salva: solo alla Masseria. Torna true se la partita e' stata scritta */
  V.dormi = async () => {
    if (dorme) return false; const P = G.giocatore; if (G.forze?.livello > 0 || V.ricercato > 0) { G.bus.di('avviso', 'Con i carabinieri alle calcagna non si dorme: prima seminali.'); return false; } if (G.missioni?.occupato?.()) { G.bus.di('avviso', 'Finisci prima quello che stai facendo.'); return false; }
    dorme = true; const blocco = P.bloccato; P.bloccato = true; const luce = await buio(G, .8); try { const o = s().ora; V.passa(((7.5 - o + 24) % 24) || 24); V.effetti({ energia: 100, fame: -18, igiene: -8 }); if (!P.ko) P.salute = 100; s().salute = 100; const q = posto(G, 'casa'); P.metti(q.x, q.z, q.r + Math.PI); G.camera?.dietro(q.r + Math.PI); await attesa(G.missioni?.prova ? 0 : 500);
      const ok = scrivi(G); G.bus.di('sveglia', { giorno: s().giorno }); const n = (s().auto || []).filter(a => a.mia).length; G.bus.di('notifica', s().ospite ? { titolo: 'Buongiorno', testo: 'Da ospite la partita non si salva: crea il tuo personaggio dal menu.', icona: 'sole', tempo: 5 } : s().provino ? { titolo: 'Buongiorno', testo: 'È una prova: non si salva niente.', icona: 'sole', tempo: 4 } : ok ? { titolo: `Buongiorno, è ${V.giornoNome().toLowerCase()}`, testo: `Partita salvata${n ? ` · auto tue: ${n}` : ''}. Oggi: ${V.evento().nome}`, icona: 'salva', tempo: 5 } : { titolo: 'Buongiorno', testo: 'Attenzione: questo browser non permette di salvare.', icona: 'avviso', tempo: 6 }); return ok; } finally { await luce(); P.bloccato = blocco; dorme = false; } };
  /** cose da fare in casa: [voce, effetti, minuti, abilita, costo] */
  V.azioniCasa = { doccia: ['Fai la doccia', { igiene: 100 }, 20], denti: ['Lavati i denti', { igiene: 15, salute: 3 }, 5], mangia: ['Mangia (2 €)', { fame: 45, energia: 10 }, 30, null, 2], tv: ['Guarda la TV', { divertimento: 25, energia: 5 }, 60], piscina: ['Nuota in piscina', { divertimento: 20, salute: 8, energia: -8, igiene: 10 }, 45, 'forma'] };
  V.fai = async k => { const a = V.azioniCasa[k]; if (!a) return false; if (a[4] && !G.paga(-a[4], a[0])) return false; const fatto = () => { V.passa(a[2] / 60); V.effetti(a[1]); if (a[3]) V.esercita(a[3], 5); }; if (V.scenette.puo(k)) { await V.scenette.fai(k); fatto(); if (FATTO[k]) G.bus.di('notifica', { testo: FATTO[k][0], icona: FATTO[k][1], tempo: 3 }); } else await alBuio(G, .35, fatto); return true; };
  /** menu di casa (usato dal portone della Masseria se il modulo degli interni non ha il suo) */
  V.casa = async () => { const K = Object.keys(V.azioniCasa), i = await scegli(G, G.stato.memoria?.casa_mia ? 'Casa tua' : 'Masseria Sacramento', [s().ospite ? 'Riposa' : 'Dormi e salva', ...K.map(k => ({ testo: V.azioniCasa[k][0], spento: V.azioniCasa[k][4] > (s().soldi || 0) })), 'Esci']); if (i === 0) return V.dormi(); if (K[i - 1]) return V.fai(K[i - 1]); return false; };
  // ---------- le cose fatte allenano
  const su = [G.bus.su('ferito', () => { tFerito = G.tempo.vero; }), G.bus.su('ricercato', d => { V.ricercato = d.livello || 0; }), G.bus.su('passo', d => { if (d.chi === G.giocatore && d.v > 4 && ++passi % 90 === 0) V.esercita('forma', 1); }), G.bus.su('stesa', d => { if (d.da === G.giocatore) V.esercita('lotta', 2); }), G.bus.su('entraAuto', ({ v }) => { const t = v?.telaio; if (t) { t.presaBase ??= t.presa; t.presa = t.presaBase * (1 + V.livello('guida') * .008); } }), G.bus.su('inizia', () => { comp(); riflessi(); const P = G.giocatore; if (P && s().salute) P.salute = Math.max(30, s().salute); if (P) P.giubbotto = s().giubbotto || 0; })];
  let ultimoCasa = false; riflessi();
  /** l'evento del giorno: tre ore, nel suo posto. Chi ci va si diverte e fa due chiacchiere */
  V.eventoAperto = () => { const d = s().ora - V.evento().ora; return d >= 0 && d < 3; }; let tEv = 0, evDetto = 0;
  function festa(dt) { if ((tEv -= dt) > 0) return; tEv = 1; const M = G.gente?.M; if (!V.eventoAperto()) { if (M) M.festa = null; return; } const e = V.evento(), p = posto(G, e.dove), q = G.giocatore.pos, d = p ? Math.hypot(p.x - q.x, p.z - q.z) : 1e9; if (M) M.festa = d < 120 ? { x: p.x, z: p.z } : null; /* la gente si raduna li' */ if (d > 40) return; V.effetti({ divertimento: .15, socialita: .15 }); if (evDetto !== s().giorno) { evDetto = s().giorno; G.bus.di('notifica', { titolo: e.nome, testo: 'Sei arrivat{o|a} in tempo. Resta un po’: ti fa bene.'.replace('{o|a}', testo(G, '{o|a}')), icona: 'eventi', tempo: 6 }); } }
  V.aggiorna = dt => {
    if (!V.ferma && !dorme) try { festa(dt); } catch { }
    const S = s(), P = G.giocatore; if (!V.ferma && !dorme) { S.ora += dt * ORE_AL_SECONDO; if (S.ora >= 24) { S.ora -= 24; S.giorno++; G.bus.di('giorno', { giorno: S.giorno }); } for (const k in CALO) S[k] = Math.max(0, S[k] - CALO[k] * dt / 60); }
    const m = Math.floor(S.ora * 60); if (m !== minuto) { minuto = m; G.bus.di('minuto', { ora: S.ora, giorno: S.giorno }); if (m === 540) { const e = V.evento(); G.bus.di('notifica', { titolo: V.giornoNome(), testo: `Oggi: ${e.nome}, dalle ${e.ora}`, icona: 'eventi', tempo: 5 }); } }
    if (P && !P.ko && P.salute < 100 && G.tempo.vero - tFerito > 7) { const max = S.fame > 25 ? 100 : 60; if (P.salute < max) P.salute = Math.min(max, P.salute + dt * 2.2); } const a = P?.auto; if (a) { strada += Math.abs(a.v) * dt; if (strada > 900) { strada = 0; V.esercita('guida', 1); } }
    if ((tLento -= dt) < 0) { tLento = .5; riflessi(); if (P) S.salute = P.salute; } if ((tCenno -= dt) < 0) { tCenno = 30; const k = Object.keys(CENNI).filter(k => S[k] < 15).sort((x, y) => S[x] - S[y])[0]; if (k && !G.missioni?.occupato?.()) { tCenno = 300; G.bus.di('aiuto', { testo: CENNI[k], tempo: 5 }); } }
    // portone di casa: solo se nessun altro modulo se ne occupa
    if (!G.interni?.casa && P && P.stato === 'piedi' && !P.bloccato && !dorme) { const c = G.citta.posti.masseria, q = c && Math.abs(P.pos.x - c.x) < 60 && Math.abs(P.pos.z - c.z) < 60 ? c.W(c.m.salva[0], c.m.salva[2]) : null; if (q && Math.hypot(P.pos.x - q[0], P.pos.z - q[1]) < 1.6 && Math.abs(P.v) < 3) { if (!G.missioni?.vuoleAzione?.() && premuto(G, 'entra in casa')) V.casa(); } }
  };
  V.via = () => su.forEach(f => f()); V.donna = () => donna(G); return V;
}
