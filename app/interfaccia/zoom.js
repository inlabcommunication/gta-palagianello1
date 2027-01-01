// Avvicinare e allontanare la visuale: due tasti in alto a destra, due dita che si stringono o si allargano, la rotella del mouse. La distanza scelta resta anche la volta dopo.
import { interfaccia, el } from './base.js';
export async function creaZoom(G) {
  const I = interfaccia(G), C = G.comandi, V = G.camera, Z = {}, box = el('<div class="zoo" hidden></div>', I.radice); let verso = 0, tiene = 0, t = 0, ultima = V.lib = +I.opz.lontano || 0, fermo = 0, orol = null, dove = '';
  for (const [n, d, nome] of [['piu', -1, 'Avvicina la visuale'], ['meno', 1, 'Allontana la visuale']]) { const b = el(`<button class="${n}" aria-label="${nome}"></button>`, box); let id = null; const via = () => { if (id === null) return; id = null; verso = 0; b.classList.remove('giu'); }; b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (id !== null) return; id = e.pointerId; try { b.setPointerCapture(id); } catch { } b.classList.add('giu'); verso = d; tiene = 0; Z.muovi(d * .8); }); for (const e of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(e, via); }
  /** metri in piu' (lontano) o in meno (vicino) */ Z.muovi = m => { const [a, b] = V.LIMITI; V.lib = Math.max(a, Math.min(b, V.lib + m)); };
  Z.aggiorna = dt => {
    if (verso) { tiene += dt; if (tiene > .3) Z.muovi(verso * dt * 5); } if ((t -= dt) > 0) return; t = .15; const si = C.tocco && !G.interni?.dentro && !G.giocatore.ko; if (box.hidden === si) { box.hidden = !si; if (!si) verso = 0; }
    if (si) { /* in piedi sotto l'orologio, sdraiato accanto */ const q = (orol ||= I.radice.querySelector('.hud .alto-dx'))?.getBoundingClientRect(), w = innerWidth; if (q?.width) { const piedi = innerHeight > w, k = piedi ? `${Math.round(w - q.right)},${Math.round(q.bottom + 8)}` : `${Math.round(w - q.left + 8)},${Math.round(q.top)}`; if (k !== dove) { dove = k; const [r, y] = k.split(','); box.style.right = r + 'px'; box.style.top = y + 'px'; } } } const [a, b] = V.LIMITI; box.firstChild.disabled = V.lib <= a + .01; box.lastChild.disabled = V.lib >= b - .01; if (Math.abs(V.lib - ultima) > .05) { ultima = V.lib; fermo = 1; } else if (fermo > 0 && (fermo -= .15) <= 0) I.applica({ lontano: +V.lib.toFixed(2) });
  };
  Z.via = () => box.remove(); return Z;
}
