// I dialoghi: riquadro in basso, testo che scorre, scelte, telecamera sopra la spalla di chi ascolta.
import * as THREE from 'three'; import { interfaccia, el, sicuro, classe } from './base.js'; import { testo as forma, nome as mioNome } from '../gioco/aiuti.js';
const giro = a => Math.atan2(Math.sin(a), Math.cos(a));
export async function creaDialoghi(G) {
  const I = interfaccia(G), D = { aperto: false }, V3 = THREE.Vector3; let S = null, coda = Promise.resolve(), attese = [], nClip = 0;
  // chi puo' parlare: una Persona, un personaggio {persona,g,pos,r}, il giocatore, oppure solo un nome
  const corpo = c => { if (!c || typeof c === 'string') return null; const p = c.eGiocatore ? c.persona : c.persona?.g ? c.persona : c.g && c.fai ? c : null; return p?.g ? { p, chi: c, io: !!c.eGiocatore || p === G.giocatore.persona } : null; };
  const perNome = n => { if (!n) return null; const N = String(n).toLowerCase(); for (const p of G.gente?.tutti || []) if (p.personaggio && String(p.nome || p.personaggio?.nome || '').toLowerCase() === N) return corpo(p); return null; };
  const testa = (b, v) => { const o = b.p.ossa?.get?.('head'); if (o) o.getWorldPosition(v); else { b.p.g.getWorldPosition(v); v.y += 1.6; } return v; };
  const angolo = (b, r) => { if (r === undefined) return b.io ? G.giocatore.r : b.chi.r ?? b.p.g.rotation.y; if (b.io) G.giocatore.r = r; else if (typeof b.chi.r === 'number') { b.chi.r = r; if (b.chi.giraA !== undefined) b.chi.giraA = r; } if (!b.io) b.p.g.rotation.y = r; };
  const io = () => corpo(G.giocatore), seIo = b => b.io || b.chi === 'io' || b.chi === G.giocatore || b.nome === 'io' || b.chi === mioNome(G);
  function normale(a, o) { const d = Array.isArray(a) ? { ...o, battute: a } : { ...a, ...o }; d.battute = (d.battute || []).map(b => { if (typeof b === 'string') b = { testo: b }; if (Array.isArray(b)) b = { chi: b[0], testo: b[1] }; const mio = seIo(b), c = b.chi ?? d.chi, n = b.nome && b.nome !== 'io' ? b.nome : mio ? mioNome(G) : typeof c === 'string' ? c : d.nome || c?.nome || ''; return { ...b, mio, nome: n, testo: forma(G, b.testo ?? '', d.dati), corpo: mio ? io() : corpo(b.chi) || corpo(d.persone?.[n]) || perNome(n) || (c === d.chi || !b.chi || n === d.nome ? corpo(d.chi) : null) }; }).filter(b => b.testo); d.scelte = (d.scelte || []).map(s => typeof s === 'string' ? { testo: s } : s); return d; }
  /** la telecamera sta dietro la spalla di chi ascolta e guarda chi parla; se un muro la chiude, si accorcia o cambia lato */
  function inquadra(b) {
    if (!S.cam) return; const altro = b.mio ? S.altro : io(); if (!b.corpo || !altro || altro.p === b.corpo.p) return; const P = testa(b.corpo, new V3()), A = testa(altro, new V3()), d = Math.hypot(P.x - A.x, P.z - A.z); if (d < .3 || d > 6) return; const dx = (P.x - A.x) / d, dz = (P.z - A.z) / d, U = G.citta.urti; let da = null, bene = -1;
    for (const l of b.mio ? [1, -1] : [-1, 1]) { const ox = -dx * .78 - dz * .52 * l, oz = -dz * .78 + dx * .52 * l, L = Math.hypot(ox, oz), q = Math.min(1, Math.max(.05, (U.raggio(A.x, A.z, ox / L, oz / L, L + .3, A.y, .12) - .2) / L)); if (q > bene + .1) { bene = q; da = new V3(A.x + ox * q, A.y + .1, A.z + oz * q); if (q >= .99) break; } }
    if (bene < .35) da = new V3(P.x - dx * .95 - dz * .3, P.y + .02, P.z - dz * .95 + dx * .3); const a = new V3(P.x, P.y - .1, P.z); if (S.inq && S.inq.b === b.corpo.p) return; const fov = bene < .35 ? 40 : 34 + Math.max(0, 1.6 - d) * 7, q = new V3(); S.inq = { b: b.corpo.p, k: da.distanceTo(a) * Math.tan(fov * Math.PI / 360) }; G.camera.guida({ da, a: () => { q.copy(a); q.y -= S?.giu || 0; return q; }, fov, taglio: true });
  }
  /** il riquadro con tante risposte arriva fin sulla faccia: allora si guarda un po' piu' in basso, e il viso resta nella parte libera dello schermo */
  function libera() { if (!S?.inq?.k) return; const r = S.box.getBoundingClientRect(), f = r.top / innerHeight; S.giuA = r.bottom > innerHeight * .7 && f < .52 ? Math.max(0, Math.min(.55, .95 - f)) * S.inq.k : 0; }
  function recita(b) { // chi parla gesticola, gli altri ascoltano e lo guardano
    for (const c of S.corpi.values()) { const parla = c.p === b.corpo?.p; c.p.guarda = testa(parla ? (b.mio ? S.altro || c : io()) : b.corpo || c, new V3()); if (c.fermo) continue; if (parla) c.p.fai(b.clip || 'parla_' + (nClip++ % 3 + 1), { fade: .25, ciclo: !b.clip || /^(parla|ascolta|telefon|balla|ferm)/.test(b.clip) }); else if (c.p.azione?.nome !== 'ascolta') c.p.fai('ascolta', { fade: .3, ciclo: true }); }
  }
  function apriScena(d) {
    const P = G.giocatore, corpi = new Map(), metti = c => { if (c && !corpi.has(c.p)) { const z = c.p.azione; corpi.set(c.p, { ...c, r0: angolo(c), prima: z && z.ciclo ? z.nome : null, guardava: c.p.guarda, fermo: c.io && P.stato !== 'piedi' }); } }; for (const b of d.battute) metti(b.corpo); const c0 = corpo(d.chi); metti(c0); const altro = [...corpi.values()].find(c => !c.io) || null; if (altro) metti(io());
    S = { d, corpi, altro, cam: !!altro && d.camera !== false && !G.camera.scena, bloccato: P.bloccato, t: 0 }; P.bloccato = true; D.aperto = true; I.blocca('dialogo', true); I.radice.querySelectorAll('.dial').forEach(e => e.remove());
    S.box = el('<div class="dial"><div class="chi"></div><p></p><div class="sc" hidden></div><div class="av"><span>Avanti</span><i class="tasto">E</i></div></div>', I.radice); [S.eChi, S.eP, S.eSc, S.eAv] = S.box.children; if (G.comandi.tocco) S.eAv.innerHTML = 'Tocca'; S.box.addEventListener('click', e => { if (!e.target.closest('button')) avanti(); }); G.bus.di('dialogo', { fase: 'inizio', chi: d.nome || d.battute[0]?.nome || '' });
  }
  function chiudiScena() {
    const s = S; if (!s) return; S = null; D.aperto = false; s.box.remove(); const P = G.giocatore; P.bloccato = s.bloccato; if (s.inq) G.camera.guida(null); for (const c of s.corpi.values()) { c.p.guarda = c.guardava || null; if (!c.fermo) { if (c.prima) c.p.fai(c.prima, { fade: .3, ciclo: true }); else c.p.smetti(.3); } if (!c.io && c.prima) angolo(c, c.r0); } I.blocca('dialogo', false); G.bus.di('dialogo', { fase: 'fine', chi: s.d.nome || '' });
  }
  const scriviP = () => { const t = S.b.testo; let n = Math.min(t.length, S.n | 0); while (n > 0 && n < t.length && t[n] !== ' ') n++; /* sempre parole intere, mai una parola spezzata */ if (S.scritti === n) return; S.scritti = n; S.eP.innerHTML = sicuro(t.slice(0, n)) + (n < t.length ? `<s>${sicuro(t.slice(n))}</s>` : ''); };
  const avanti = () => { if (!S || S.t < .12) return; if (S.b && S.n < S.b.testo.length) { S.n = 1e5; scriviP(); return; } if (!S.sceglie && S.ok) { const f = S.ok; S.ok = null; f(); } };
  const battuta = b => new Promise(ok => { S.b = b; S.n = 0; S.scritti = -1; S.ok = ok; S.t = 0; S.eChi.textContent = b.nome; S.eChi.hidden = !b.nome; S.eChi.classList.toggle('io', !!b.mio); classe(S.eAv, 'si', false); recita(b); inquadra(b); scriviP(); });
  const scelta = d => new Promise(ok => { S.sceglie = ok; S.t = 0; S.n = 1e5; S.eSc.hidden = false; S.eAv.hidden = true; S.eSc.innerHTML = d.scelte.map((s, i) => `<button${s.bloccata || s.spento ? ' disabled' : ''} data-i="${i}">${i < 9 && !G.comandi.tocco ? `<i class="tasto">${i + 1}</i>` : ''}<span>${sicuro(forma(G, s.testo, d.dati))}${s.sotto || typeof s.bloccata === 'string' ? `<small>${sicuro(s.sotto || s.bloccata)}</small>` : ''}</span></button>`).join(''); S.eSc.onclick = e => { const b = e.target.closest('button'); if (e.isTrusted && S?.t < .35) return; /* il tocco era per andare avanti, non per rispondere */ if (b && !b.disabled) prendi(+b.dataset.i, !e.isTrusted); }; libera(); });
  const prendi = (i, prova) => { const s = S?.d.scelte[i]; if (!S?.sceglie || (S.t < .12 && !prova) || !s || s.bloccata || s.spento) return; const f = S.sceglie; S.sceglie = null; f(i); };
  const passa = s => new Promise(ok => attese.push({ t: G.tempo.vero + s, ok }));
  async function esegui(d) {
    if (d.scelte.length === 0 && (d.scena === false || G.giocatore.auto)) { // per strada o in auto: sottotitoli, senza fermare niente
      G.bus.di('dialogo', { fase: 'inizio', chi: d.battute[0]?.nome || '' }); for (const b of d.battute) { const s = Math.max(1.9, b.testo.length * .058); G.hud?.sottotitolo?.(b.nome, b.testo, s + .1); if (b.corpo && !b.corpo.io) b.corpo.p.fai(b.clip || 'parla_' + (nClip++ % 3 + 1), { fade: .25, su: true, ciclo: false }); await passa(s); } G.bus.di('dialogo', { fase: 'fine', chi: '' }); return -1; }
    apriScena(d); let i = -1; try { for (const b of d.battute) { if (!S) break; await battuta(b); } if (S && d.scelte.length) { if (!d.battute.length) { S.b = { testo: forma(G, d.titolo || '', d.dati), nome: '' }; S.n = 1e5; S.scritti = -1; S.eChi.hidden = true; S.eP.hidden = !d.titolo; scriviP(); } i = await scelta(d); } } finally { chiudiScena(); }
    const s = d.scelte[i]; if (typeof s?.f === 'function') await s.f(i); const v = typeof s?.vai === 'function' ? await s.vai(i) : s?.vai; if (v && (v.battute || Array.isArray(v))) await esegui(normale(v, { chi: v.chi || d.chi, nome: v.nome || d.nome })); return i;
  }
  /** con chi sta parlando il giocatore: { chi, pos }, o null */ Object.defineProperty(D, 'con', { get: () => S?.altro ? { chi: S.altro.chi, pos: S.altro.chi.pos || S.altro.p.g.position } : null });
  const accoda = d => { const r = coda.then(() => esegui(d)); coda = r.catch(e => console.error('dialogo', e)); return r; };
  /** parla({chi,nome,battute:[{chi,nome,testo,clip}],scelte:[{testo,sotto,vai|f,bloccata}],scena,camera}) oppure parla([{chi,testo}],opzioni). Torna il numero della scelta, -1 se non ce n'erano. chi:'io' = il giocatore */
  D.parla = (a, o = {}) => accoda(normale(a, o));
  /** scegli(titolo,[testi o {testo,sotto,spento}],{annulla:numero}) -> numero */
  D.scegli = (titolo, voci, o = {}) => accoda({ ...normale([], o), titolo, scelte: voci.map(v => typeof v === 'string' ? { testo: v } : v) });
  /** chiude subito (svenuto, arrestato): chi aspettava riceve -1 */
  D.chiudi = () => { if (!S) return; const { ok, sceglie } = S; S.d.battute.length = 0; chiudiScena(); ok?.(); sceglie?.(-1); };
  // col dito si va avanti toccando ovunque, non solo il riquadro
  const tela = G.renderer.domElement, dito = () => { if (S && !S.sceglie && S.t > .5) avanti(); }; tela.addEventListener('touchstart', dito, { passive: true });
  const via = [() => tela.removeEventListener('touchstart', dito), G.bus.su('ko', D.chiudi), G.bus.su('arrestato', D.chiudi), I.ascolta(a => {
    if (!S) return false; const n = ['uno', 'due', 'tre', 'quattro'].indexOf(a); if (S.sceglie) { if (n >= 0) prendi(n); else if (a === 'menu') { if (S.d.annulla !== undefined) prendi(S.d.annulla); else return false; } else I.naviga(S.eSc, a); return true; } if (a === 'azione' || a === 'salta' || a === 'pugno') { avanti(); return true; } return a !== 'menu'; }, 20)];
  D.aggiorna = dt => { if (S?.giuA !== undefined) S.giu = (S.giu || 0) + (S.giuA - (S.giu || 0)) * Math.min(1, dt * 7);
    for (let i = attese.length - 1; i >= 0; i--) if (G.tempo.vero >= attese[i].t) attese.splice(i, 1)[0].ok(); if (!S) return; S.t += dt; if (S.b && !S.sceglie) { S.n += dt * Math.max(60, S.b.testo.length / .9); scriviP(); /* al massimo un secondo, poi la frase c'e' tutta */ classe(S.eAv, 'si', S.n >= S.b.testo.length); /* l'ultima frase prima di una scelta: le risposte escono da sole, senza dover toccare */ if (S.ok && S.d.scelte.length && S.b === S.d.battute.at(-1) && S.n >= S.b.testo.length + 60 * .45) { const f = S.ok; S.ok = null; f(); } }
    if (S.altro) { const a = S.corpi.get(G.giocatore.persona), b = S.altro, p = a?.p.g.position, q = b.chi.pos || b.p.g.position; if (a && Math.hypot(q.x - p.x, q.z - p.z) < 8) for (const [c, r] of [[a, Math.atan2(q.x - p.x, q.z - p.z)], [b, Math.atan2(p.x - q.x, p.z - q.z)]]) if (!c.fermo && S.d.gira !== false) { const o = angolo(c); angolo(c, o + giro(r - o) * Math.min(1, dt * 7)); } }
  };
  D.via = () => { D.chiudi(); via.forEach(f => f()); }; return D;
}
