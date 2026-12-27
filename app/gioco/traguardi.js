// I traguardi: ogni volta che si conosce gente, si gioca, si guadagna o si scopre un posto il gioco lo dice, e i punti restano. Il punteggio e' quello che un domani va in classifica.
// Tutto sta in G.stato.traguardi = { fatti: { id: giorno }, punti, n: { conti } }: si salva con la partita.
/** come ti chiamano in paese, livello per livello */
export const NOMI = ['Appena arrivat{o|a}', 'Faccia nuova', 'Uno che si dà da fare|Una che si dà da fare', 'Di casa al bar', 'Conosciut{o|a} in piazza', 'Uno di noi|Una di noi', 'Mano d’oro', 'Amic{o|a} di tutti', 'Persona di fiducia', 'Nome che conta', 'Colonna del paese', 'Pezzo di storia', 'Leggenda di Palagianello'];
/** [id, titolo, icona, soglie, punti per soglia, come si conta, frase con N] */
const SERIE = [
  ['parlate', 'Quattro chiacchiere', 'persona', [1, 5, 10, 25, 50, 100], [10, 15, 20, 40, 60, 100], (s, n) => n.parlate, 'Hai parlato con N passanti'],
  ['conosciuti', 'Ti conoscono', 'persona', [5, 10, 20, 30], [15, 25, 45, 70], s => Object.keys(s.relazioni || {}).length, 'Conosci N persone per nome'],
  ['amici', 'Amici veri', 'cuore', [1, 3, 6, 10], [20, 35, 60, 100], s => Object.values(s.relazioni || {}).filter(r => r.punti >= 60).length, 'Hai N amici veri'],
  ['guadagnati', 'Portafoglio', 'soldi', [100, 500, 1000, 2500, 5000, 10000], [10, 25, 40, 60, 90, 140], (s, n) => n.guadagnati, 'Hai guadagnato N € in tutto'],
  ['risparmi', 'Formica', 'soldi', [50, 250, 1000, 3000, 8000], [15, 25, 50, 80, 120], s => s.conto, 'Hai N € sul conto in banca'],
  ['lavori', 'Mani in pasta', 'lavoro', [1, 10, 30, 75], [10, 25, 50, 90], (s, n) => n.lavori, 'Hai fatto N lavoretti'],
  ['provati', 'Le provo tutte', 'trofeo', [3, 8, 15, 25], [15, 30, 50, 90], (s, n) => Object.keys(n.giochi || {}).length, 'Hai provato N giochi diversi'],
  ['vinte', 'Che mano!', 'trofeo', [1, 10, 30, 75, 150], [10, 20, 40, 70, 110], (s, n) => n.vinte, 'Hai vinto N partite'],
  ['perfette', 'Tre stelle', 'stella', [1, 5, 15, 40], [15, 25, 45, 80], (s, n) => n.perfette, 'N volte con tre stelle'],
  ['posti', 'Porte aperte', 'negozio', [2, 5, 8, 11], [10, 20, 35, 60], (s, n) => Object.keys(n.posti || {}).length, 'Sei entrat{o|a} in N posti diversi'],
  ['missioni', 'La tua storia', 'bandiera', [1, 5, 10, 15, 20, 25, 30], [15, 30, 60, 60, 80, 90, 150], s => s.missione, 'N missioni della storia finite'],
  ['favori', 'Una mano a tutti', 'stella', [1, 4, 8, 15], [15, 35, 60, 120], (s, n) => n.favori, 'Hai fatto N favori alla gente'],
  ['km', 'Giri a vuoto', 'auto', [10, 50, 150, 400], [10, 20, 40, 80], (s, n) => n.km, 'Hai guidato per N km'],
  ['foto', 'Occhio da fotografo', 'foto', [1, 4, 8], [10, 25, 50], s => (s.album || []).length, 'N luoghi del paese nell’album'],
  ['auto', 'Garage', 'auto', [2, 3, 5], [20, 40, 80], (s, n, G) => (G.garage?.mie || []).length, 'N auto sono tue'],
  ['forma', 'In gran forma', 'cuore', [3, 6, 10], [20, 40, 90], (s, n, G) => G.vita?.livello?.('forma'), 'Forma fisica al livello N'],
  ['giorni', 'Uno del posto', 'sole', [7, 30, 100], [15, 40, 100], s => (s.giorno || 1), 'Sei qui da N giorni']
];
/** quelli che capitano una volta sola */
const UNICI = [
  ['conto', 'Un conto tutto tuo', 'soldi', 20, s => s.memoria?.conto_aperto, 'Hai aperto il conto in banca'], ['toro', 'La Toro è tua', 'auto', 100, s => s.memoria?.toro, 'Hai battuto Rocco e la sua Toro Furioso'], ['affitto', 'Le prime chiavi', 'casa', 40, s => s.memoria?.affitto || s.affitto, 'Hai preso casa in affitto in paese'],
  ['casa', 'Casa dolce casa', 'casa', 120, s => s.memoria?.casa_mia, 'Hai una casa tutta tua'], ['bottega', 'Mi metto in proprio', 'negozio', 120, s => s.attivita, 'Hai aperto la tua attività'], ['mutuo', 'Libero dal mutuo', 'soldi', 150, s => s.mutuo?.finito, 'Hai finito di pagare il mutuo'], ['nonno', 'La foto del nonno', 'immagini', 80, s => s.memoria?.foto_rifatta, 'Quattro amici, sessant’anni dopo, davanti alla locomotiva'],
  ['pulito', 'Profumo di pulito', 'cuore', 10, (s, n) => n.docce >= 5, 'Cinque docce: in paese ringraziano'], ['ko', 'Testa dura', 'cuore', 10, (s, n) => n.ko >= 3, 'Tre volte a terra, tre volte in piedi'], ['notte', 'Le ore piccole', 'stella', 10, s => s.ora >= 3 && s.ora < 5, 'In giro alle tre di notte']
];
export async function creaTraguardi(G) {
  const s = () => G.stato, D = () => { const q = s().traguardi ||= {}; q.fatti ||= {}; q.punti ||= 0; q.n ||= {}; return q; }, coda = [], via = []; let t = 2, tCoda = 0, km = 0;
  const forma = t => { const p = t.split('|'); if (p.length === 2 && !t.includes('{')) return p[donna() ? 1 : 0]; return t.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, a, b) => (donna() ? b : a)); }, donna = () => !!G.giocatore?.persona?.donna, num = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  /** «1 passanti» non si dice */ const UNO = [['Hai parlato con 1 passanti', 'Hai parlato con un passante'], ['Hai 1 amici veri', 'Hai un amico vero'], ['Hai fatto 1 lavoretti', 'Hai fatto il primo lavoretto'], ['Hai vinto 1 partite', 'Hai vinto la prima partita'], ['1 volte con tre stelle', 'La prima volta con tre stelle'], ['1 missioni della storia finite', 'Hai finito la prima missione'], ['Hai fatto 1 favori alla gente', 'Hai fatto il primo favore'], ['1 luoghi del paese nell’album', 'La prima foto nell’album']], frasi = (f, v) => { const t = f.replace('N', num(v)); return UNO.find(q => q[0] === t)?.[1] || t; };
  const vivo = () => !s().ospite && !s().provino && !G.missioni?.prova, tutti = () => [...SERIE.flatMap(([id, titolo, icona, S, P, f, frase]) => S.map((v, i) => ({ id: id + '_' + v, serie: id, titolo, icona, punti: P[i], v, f, testo: forma(frasi(frase, v)) }))), ...UNICI.map(([id, titolo, icona, punti, f, frase]) => ({ id, titolo, icona, punti, v: 1, f: (...a) => (f(...a) ? 1 : 0), testo: forma(frase) }))];
  const T = { elenco: () => tutti().map(q => { const x = q.f(s(), D().n, G) || 0; return { ...q, fatto: !!D().fatti[q.id], ora: x, quota: Math.max(0, Math.min(1, x / q.v)) }; }), get punti() { return D().punti; }, get quanti() { return Object.keys(D().fatti).length; }, get tutti() { return tutti().length; },
    nomeLivello: (l = G.vita?.livelloTotale?.() || 1) => forma(NOMI[Math.max(0, Math.min(NOMI.length - 1, l - 1))]),
    /** quello che va in classifica: traguardi, livello, missioni, risparmi */ punteggio: () => Math.round(D().punti + (G.vita?.livelloTotale?.() || 1) * 50 + (s().missione || 0) * 40 + Math.sqrt(Math.max(0, (s().soldi || 0) + (s().conto || 0))) * 6 + (G.fama?.attiva ? G.fama.punti * 5 : 0)),
    conta(k, d = 1) { const n = D().n; n[k] = (n[k] || 0) + d; }, /** il traguardo piu' vicino, per dire che cosa manca */ prossimo: () => T.elenco().filter(q => !q.fatto && q.quota > 0 && q.quota < 1).sort((a, b) => b.quota - a.quota)[0] || null,
    /** guarda che cosa si e' raggiunto. zitto: senza dirlo (partite gia' avanti) */ guarda(zitto) { const d = D(), nuovi = []; for (const q of tutti()) if (!d.fatti[q.id] && (q.f(s(), d.n, G) || 0) >= q.v) { d.fatti[q.id] = s().giorno || 1; d.punti += q.punti; nuovi.push(q); } if (nuovi.length && !zitto) { const S = {}; for (const q of nuovi) S[q.serie || q.id] = q; /* della stessa serie si dice solo l'ultimo */ for (const q of Object.values(S)) coda.push({ tipo: 'fatto', q }); } return nuovi; } };
  const calmo = () => { const P = G.giocatore; return !P.bloccato && !P.ko && !G.dialoghi?.aperto && !G.attivita?.incorso && !(G.forze?.livello > 0) && !G.missioni?.occupato?.() && !G.telefono?.aperto; };
  const dice = c => { if (c.tipo === 'livello') { G.hud?.banner?.(`Livello ${c.l}`, T.nomeLivello(c.l), 'oro', 4.5); G.suono?.suona?.('missione'); const q = T.prossimo(); G.bus.di('notifica', { titolo: `Hai superato un livello: ${c.l}`, testo: q ? `In paese sei: ${T.nomeLivello(c.l).toLowerCase()}. Prossimo traguardo: ${q.testo[0].toLowerCase()}${q.testo.slice(1)}.` : `In paese sei: ${T.nomeLivello(c.l).toLowerCase()}.`, icona: 'stella', tempo: 6 }); } else { G.bus.di('notifica', { titolo: `Traguardo: ${c.q.titolo}`, testo: `${c.q.testo}. +${c.q.punti} punti`, icona: 'trofeo', tempo: 6 }); G.suono?.suona?.('ok'); G.vita?.xp?.(Math.round(c.q.punti / 4), c.q.titolo); } };
  const su = (e, f) => via.push(G.bus.su(e, d => { if (vivo()) try { f(d || {}); } catch (x) { console.warn('traguardi', x.message); } }));
  su('soldi', d => { if (d.delta > 0 && !/conto|restituit|risparmi$/i.test(d.perche || '')) T.conta('guadagnati', Math.round(d.delta)); });
  su('attivita', d => { if (d.fase !== 'fine' || d.annullata) return; const n = D().n; (n.giochi ||= {})[d.id] = (n.giochi[d.id] || 0) + 1; if (d.riuscita) { T.conta('vinte'); if (d.stelle > 2) T.conta('perfette'); if (d.lavoro) T.conta('lavori'); } });
  su('interno', d => { if (d.dentro && !/^(casa|camera)/.test(d.id || '')) (D().n.posti ||= {})[d.id] = 1; }); su('missioneFinita', d => { if (typeof d.id === 'string') T.conta('favori'); }); su('ko', () => T.conta('ko')); su('casa', d => { if (d.cosa === 'doccia') T.conta('docce'); });
  su('esperienza', d => { const l = d.livello, q = D(); if (l > (q.livello || 1)) { q.livello = l; for (let i = coda.length; i--;) if (coda[i].tipo === 'livello') coda.splice(i, 1); coda.push({ tipo: 'livello', l }); } });
  /** una partita gia' cominciata prima dei traguardi: quelli raggiunti si contano senza venti avvisi di fila */
  via.push(G.bus.su('inizia', () => { coda.length = 0; const nuova = !s().traguardi?.fatti; const d = D(); d.livello ||= G.vita?.livelloTotale?.() || 1; if (nuova && s().missione > 0) { d.n.lavori ||= 0; d.n.vinte ||= Object.entries(s().record || {}).filter(([k]) => k.startsWith('vinte_')).reduce((a, [, v]) => a + (+v || 0), 0); for (const k in s().record || {}) if (!k.startsWith('vinte_')) (d.n.giochi ||= {})[k] = 1; const q = T.guarda(true); if (q.length && vivo()) setTimeout(() => G.bus.di('notifica', { titolo: 'Arrivano i traguardi', testo: `Ne hai già ${q.length}: ${d.punti} punti. Li trovi nel telefono, in «Traguardi».`, icona: 'trofeo', tempo: 8 }), 9000); } }));
  T.aggiorna = dt => { if (!vivo()) return; const a = G.giocatore?.auto; if (a) { km += Math.abs(a.v || 0) * dt; if (km > 1000) { km -= 1000; T.conta('km'); } } if ((t -= dt) <= 0) { t = 1.5; T.guarda(); } if (coda.length && (tCoda -= dt) <= 0 && calmo()) { dice(coda.shift()); tCoda = 5; } };
  T.via = () => { via.forEach(f => f?.()); }; return T;
}
