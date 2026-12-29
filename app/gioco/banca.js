// I soldi in tasca e quelli in banca. In tasca: si spendono per tutto (caffe', benzina, giochi), ma chi va K.O. li perde e chi viene arrestato ci paga la multa.
// Sul conto: al sicuro, fermi li'; pagano solo le cose grosse (G.paga(..., { grosso: true }): casa, auto, mutuo, la propria attivita'). Si versa e si preleva in banca, su Corso Gramsci, o alle Poste.
import { euro, scegli } from './aiuti.js'; import { inviti } from './inviti.js'; import { posto } from './luoghi.js'; import { porteAperte } from '../mondo/porte-aperte.js'; import { sbloccato } from './sblocchi.js';
const TAGLI = [10, 20, 50, 100, 200, 500], TANTI = 150;
export async function creaBanca(G) {
  const s = () => G.stato, I = inviti(G), via = [], cent = v => Math.round(v * 100) / 100, tasca = () => s().soldi || 0, conto = () => s().conto || 0; let aperto = false, frecce = null;
  const sposta = (n, perche) => { /* n > 0 va sul conto, n < 0 torna in tasca */ n = cent(Math.max(-conto(), Math.min(tasca(), n))); if (!n) return 0; s().soldi = cent(tasca() - n); s().conto = cent(conto() + n); G.bus.di('soldi', { delta: -n, perche }); return n; };
  const quanto = async (titolo, max) => { const T = TAGLI.filter(v => v < max).slice(-3), i = await scegli(G, titolo, [`Tutto (${euro(max)})`, ...T.map(v => euro(v)), 'Indietro']); return i === 0 ? max : i > 0 && i <= T.length ? T[i - 1] : 0; };
  const B = {
    versa: n => sposta(n, 'Versati sul conto'), preleva: n => sposta(-n, 'Prelevati dal conto'),
    /** allo sportello: quello che si puo' fare adesso */
    async sportello(nome = 'Banca') {
      if (aperto) return; aperto = true; try {
        for (; ;) {
          const mutuo = s().mutuo?.resto > 0, V = [['versa', tasca() >= 1 ? 'Versa sul conto' : 'Versa (non hai contanti)', tasca() < 1], ['preleva', conto() >= 1 ? 'Preleva contanti' : 'Preleva (il conto è vuoto)', conto() < 1], ...(mutuo ? [['mutuo', `Mutuo: restano ${euro(s().mutuo.resto)}`]] : []), ['via', 'Esci']];
          const i = await scegli(G, `${nome}. In tasca hai ${euro(tasca())}, sul conto ${euro(conto())}. I soldi sul conto non si perdono mai.`, V.map(v => ({ testo: v[1], spento: !!v[2] }))), k = V[i]?.[0]; if (!k || k === 'via') return;
          if (k === 'mutuo') { await G.conti?.banca?.(); continue; }
          const n = await quanto(k === 'versa' ? 'Quanto versi?' : 'Quanto prelevi?', k === 'versa' ? tasca() : conto()); if (n) { B[k](n); G.suono?.suona?.('soldi'); }
        }
      } finally { aperto = false; }
    }
  };
  const P = []; try { const b = posto(G, 'banca'); P.push({ id: 'banca', nome: 'Banca', x: b.x, z: b.z, porta: b.porta }); } catch (e) { console.warn('banca', e.message); }
  try { const q = G.citta.posti?.poste, p = q?.porte?.[0] || q; if (p && Number.isFinite(p.x)) { const r = p.r ?? 0; P.push({ id: 'poste', nome: 'Poste', x: p.x + Math.sin(r) * 1.9, z: p.z + Math.cos(r) * 1.9, porta: { x: p.x, z: p.z, r } }); } } catch (e) { console.warn('poste', e.message); }
  B.punti = P; const fuori = () => !G.interni?.dentro && sbloccato(G, 'banca') /* prima si apre il conto: missione 3 */;
  /** la missione dice di parlare con qualcuno proprio qui davanti: prima lui, poi lo sportello */ const aspettano = p => { const m = G.missioni?.meta; return !!m?.nome && Math.hypot(m.x - p.x, m.z - p.z) < 6 && [...(G.missioni.attori || [])].some(a => a.nome === m.nome); };
  for (const p of P) { via.push(I.metti({ x: p.x, z: p.z, r: 1.9, testo: () => `${p.nome}: versa o preleva`, quando: () => fuori() && !aperto && !(G.forze?.livello > 0) && !aspettano(p), fa: () => { B.sportello(p.nome); } })); G.radar?.segna?.('luogo:' + p.id, { x: p.x, z: p.z, icona: 'soldi', colore: 'verde', nome: p.nome, luogo: true }); }
  try { frecce = await porteAperte(G, () => P.map(p => ({ id: p.id, x: p.porta.x, z: p.porta.z, y: p.porta.y ?? G.T.altezza(p.x, p.z), r: p.porta.r })), () => !fuori()); } catch (e) { console.warn('frecce banca', e.message); }
  // la prima volta che si gira con tanti contanti, un consiglio
  via.push(G.bus.su('soldi', d => { const m = s().memoria ||= {}; if (!(d?.delta > 0) || m.sa_banca || tasca() < TANTI || G.missioni?.prova || !sbloccato(G, 'banca')) return; m.sa_banca = true; G.bus.di('notifica', { titolo: 'Hai molti contanti addosso', testo: 'Se vai K.O. li perdi tutti. Mettili sul conto: in banca, su Corso Gramsci, o alle Poste.', icona: 'soldi', tempo: 9 }); }));
  B.aggiorna = dt => frecce?.aggiorna(dt); B.via = () => { via.forEach(f => f?.()); frecce?.via?.(); }; return B;
}
