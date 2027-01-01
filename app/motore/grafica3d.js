// La grafica 3D del dispositivo si accende davvero? Il browser puo' dire di no anche su un telefono buonissimo: dopo che la grafica e' caduta (memoria finita, troppe schede aperte) Chrome la nega al sito
// per un paio di minuti, e dopo tre cadute di fila la spegne per tutte le pagine finche' non lo si chiude (provato col comando che ferma il processo grafico). Quindi non ci si arrende al primo no: si riprova da soli.
import { Diario } from './diario.js';
/** un tentativo. {ok, gpu} oppure {ok:false, perche:'manca'|'bloccata'|'spenta', nota} : manca = questo dispositivo non ce l'ha proprio */
export function prova3D() {
  let nota = '', g = null; const tela = () => { const c = document.createElement('canvas'); c.width = c.height = 1; c.addEventListener('webglcontextcreationerror', e => { nota ||= String(e.statusMessage || ''); }); return c; }, prendi = t => { try { return tela().getContext(t); } catch (e) { nota ||= String(e.message || e); return null; } }, lascia = g => { try { g.getExtension('WEBGL_lose_context')?.loseContext(); } catch { } };
  g = prendi('webgl2'); if (g && !g.isContextLost()) { let gpu = ''; try { const e = g.getExtension('WEBGL_debug_renderer_info'); gpu = String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)); } catch { } lascia(g); return { ok: true, gpu }; }
  /* c'e' la grafica vecchia ma non la nuova: e' il dispositivo, non un momento */ const v = globalThis.WebGL2RenderingContext ? prendi('webgl') : null; if (v) lascia(v); return { ok: false, perche: !globalThis.WebGL2RenderingContext || v ? 'manca' : /block/i.test(nota) ? 'bloccata' : 'spenta', nota };
}
/** aspetta che la grafica si accenda. dillo(esito, secondi) viene chiamato a ogni no; torna {ok, gpu, attesa: secondi} o, se manca proprio, {ok:false} */
export async function accendi3D(dillo, prova = prova3D) {
  const t0 = performance.now(); let r = prova(), n = 0; if (!r.ok) { Diario.scrivi('grafica', `3D non accesa (${r.perche}): ${r.nota.slice(0, 160)}`); Diario.subito?.(); }
  while (!r.ok && r.perche !== 'manca') { await new Promise(k => setTimeout(k, [300, 700, 1000, 1500][n++] ?? 3000)); if (document.hidden) continue; r = prova(); if (!r.ok) dillo?.(r, (performance.now() - t0) / 1000); }
  const attesa = (performance.now() - t0) / 1000; if (r.ok && n) Diario.scrivi('grafica', `3D accesa dopo ${attesa.toFixed(0)} s`); return { ...r, attesa };
}
