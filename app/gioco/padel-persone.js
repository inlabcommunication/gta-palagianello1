// Il Pala Padel ha chi lo manda avanti: fuori dal recinto, all'angolo sulla strada, c'e' sempre Matteo, per tutti il Direttore Menzcuggi, e qualche volta anche Ciro. Il Direttore non gioca: organizza. Trova lui le tre persone che mancano e la partita parte due contro due.
import { alBuio, parla, scegli } from './aiuti.js'; import { sbloccato } from './sblocchi.js';
/** due contro due con un amico: lui gioca con te, gli altri due sono Michele e Anna */ export const coppia = (nome, persona) => [{ nome, persona }, { nome: 'Michele', persona: 'uomo06' }, { nome: 'Anna', persona: 'donna02' }];
const DIR = 'Direttore Menzcuggi', AMICI = [['Vito', 'uomo05'], ['Lucia', 'ruolo-padellista_donna'], ['Michele', 'uomo06'], ['Anna', 'donna02'], ['Franco', 'uomo01'], ['Rosa', 'donna05']], CIRO = { nome: 'Ciro', persona: 'ciro' };
export function creaPadel(G) {
  if (!G.citta.posti?.padel) return null; const X = 114.3, Z = -498.9; let dir = null, ciro = null, t = 0, visto = false, occupato = false;
  /** Ciro passa ogni tanto: cambia ogni due ore di gioco, sempre uguale nella stessa fascia */ const ceCiro = () => { const n = (G.stato.giorno || 1) * 12 + Math.floor((G.stato.ora || 0) / 2), k = Math.sin(n * 127.1) * 43758.5453; return k - Math.floor(k) < .4; };
  const crea = (id, nome, persona, x, z, clip) => G.gente.personaggio({ id: 'padel-' + id, nome, persona, x, z, r: 0, clip, intoccabile: true }), via = p => { if (p) p.via ? p.via() : G.gente.M.togli(p); };
  const A = {
    get direttore() { return dir; }, get ciro() { return ciro; }, ceCiro, testo: () => (dir ? 'Parla con il ' + DIR : ''),
    async organizza({ prova } = {}) {
      if (occupato || G.attivita?.incorso) return null; occupato = true; const P = G.giocatore; try {
        if (dir) dir.guarda?.(P); await parla(G, [{ chi: DIR, testo: visto ? 'Eccoti di nuovo! Vuoi giocare?' : 'Benvenut{o|a} al Pala Padel! Io sono Matteo, ma qui per tutti sono il Direttore Menzcuggi. Vuoi giocare?' }], { chi: dir }); visto = true;
        const i = await scegli(G, `${DIR}: vuoi giocare?`, ['Sì, giochiamo!', 'No, un’altra volta']); if (i !== 0) { await parla(G, [{ chi: DIR, testo: 'Va bene. Quando vuoi, io sto qua.' }], { chi: dir }); return null; }
        await parla(G, [{ chi: DIR, testo: 'Ok, mo me la vedo io. Te le trovo io 3 persone!' }], { chi: dir });
        const L = AMICI.filter(a => a[1] !== P.nome).sort(() => Math.random() - .5).map(([nome, persona]) => ({ nome, persona })), squadra = ciro ? [CIRO, L[0], L[1]] : L.slice(0, 3);
        await alBuio(G, .5, () => new Promise(r => setTimeout(r, 500))); await parla(G, [{ chi: DIR, testo: `Fatto! ${squadra[0].nome} gioca con te, contro ${squadra[1].nome} e ${squadra[2].nome}. Buona partita!` }], { chi: dir });
        if (ciro) { via(ciro); ciro = null; } A.inPartita = true; const r = await G.attivita.avvia('padel', { dati: { squadra, uscita: { x: X + .2, z: Z + 1.7, r: Math.PI }, ...(prova || {}) } }); A.inPartita = false; if (r && !r.annullata) await parla(G, [{ chi: DIR, testo: r.riuscita ? 'Grande partita! Alla prossima ti trovo gente più forte.' : 'Dai, è andata così. La prossima volta ti rifai.' }], { chi: dir }); return r;
      } finally { A.inPartita = false; occupato = false; dir?.guarda?.(null); }
    },
    aggiorna(dt) { if ((t -= dt) > 0) return; t = .7; if (!G.gente?.personaggio) return; const p = G.fuoco, d = Math.hypot(p.x - X, p.z - Z), storia = !!G.missioni?.occupato?.(); if (d < 95 && (sbloccato(G, 'padel') || G.missioni?.regia?.cap === 7 /* la missione dove si conosce */)) { dir ||= crea('direttore', DIR, 'matteo', X, Z, 'braccia_conserte'); if (!A.inPartita && !occupato) { const c = ceCiro() && !storia; if (c && !ciro) ciro = crea('ciro', 'Ciro', CIRO.persona, X - 1.35, Z - .15, 'fermo_2'); else if (!c && ciro && d > 40) { via(ciro); ciro = null; } } } else if (d > 130 && !occupato) { via(dir); via(ciro); dir = ciro = null; } },
    via() { via(dir); via(ciro); dir = ciro = null; }
  }; return A;
}
