// Dopo un k.o. del protagonista: buio, e ci si rialza davanti alla Casa della Salute, in fondo a Via Roma, senza piu' un euro in tasca (i soldi in banca restano).
// K.O. e arresto hanno la stessa scena: rallentatore, colori che se ne vanno, poi il buio e si riparte. L'arresto lo porta avanti attori/forze.js: qui c'e' solo l'aspetto.
// Vale anche durante la storia: prima ci si rialza li', poi la missione chiede se riprovare e riporta al punto di controllo.
import { buio, euro } from './aiuti.js'; import { posto } from './luoghi.js'; import { sbloccato } from './sblocchi.js';
const LUOGHI = ['salute', 'arrivo', 'comune', 'stazione', 'castello', 'chiesa', 'masseria', 'distributore', 'padel']; // il primo che esiste: gli altri sono di riserva
export function creaSoccorso(G) {
  const P = G.giocatore; let t = -1, occupato = false, scena = null, mioLento = false;
  /** secondi veri, anche quando il gioco e' rallentato */ const vero = dt => dt / (G.lento > 0 ? G.lento : 1), lento = k => { if (typeof G.lento === 'number') { G.lento = k; mioLento = k !== 1; } };
  const basta = () => { if (!scena) return; scena = null; if (mioLento) lento(1); G.effetti?.grigio?.(0); };
  function recita(dv) { const s = scena; s.t += dv; if (s.t > 11 || (s.che === 'ko' && !P.ko && !occupato)) return basta(); lento(s.t < .1 ? 1 : s.t < 2.1 ? .3 : Math.min(1, .3 + (s.t - 2.1) * .9)); G.effetti?.grigio?.(Math.min(1, s.t / .5)); }
  async function cura() {
    occupato = true; let luce = null;
    try {
      luce = await buio(G, .6); basta();
      if (G.interni?.dentro) await G.interni.esci({ svelto: true }); if (P.auto) P.scendi(true); P.rialza();
      let q = null; for (const n of LUOGHI) { try { q = posto(G, n); } catch { } if (q) break; }
      if (q) { const r = (q.r ?? 0) + (q.porta ? Math.PI : 0); P.metti(q.x, q.z, r); G.camera?.dietro?.(r); await G.citta.prepara?.(q.x, q.z); }
      /* i contanti addosso si perdono tutti; quelli in banca no */ const persi = G.stato.soldi || 0, conto = G.stato.conto || 0; if (persi) G.paga?.(-persi, 'Persi'); if (!G.missioni?.attiva) G.vita?.passa?.(1.5); G.forze?.azzera?.();
      const banca = conto >= 1 ? `In banca hai ancora ${euro(conto)}.` : persi >= 1 && sbloccato(G, 'banca') ? 'La prossima volta mettili in banca, su Corso Gramsci: lì non li perdi.' : ''; G.bus.di('notifica', { titolo: 'Di nuovo in piedi', testo: `Ti hanno medicato alla Casa della Salute. ${persi >= 1 ? `Hai perso i contanti che avevi addosso: ${euro(persi)}. ` : ''}${banca}`.trim(), icona: 'cuore', tempo: 8 });
    } catch (e) { console.error('soccorso', e); if (P.ko) P.rialza(); }
    finally { await luce?.(); occupato = false; } G.bus.di('curato', {});
  }
  const via = [G.bus.su('ko', () => { if (!occupato) { t = 4.2; scena = { t: 0, che: 'ko' }; } }), G.bus.su('arrestato', () => { scena = { t: 0, che: 'arresto' }; }), G.bus.su('rilasciato', basta), G.bus.su('inizia', basta)];
  return { /** la scena del soccorso e' ancora in corso */ get occupato() { return occupato || t >= 0; }, aggiorna(dt) { const dv = vero(dt); if (scena) recita(dv); if (t < 0) return; if ((t -= dv) <= 0) { t = -1; if (P.ko) cura(); } }, togli() { basta(); for (const f of via) f(); } };
}
