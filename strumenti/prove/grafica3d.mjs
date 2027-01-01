// Il browser nega la grafica 3D: il gioco non deve arrendersi. node strumenti/prove/grafica3d.mjs [tarda|manca|cade|spenta] [cartella foto]  (prima: node build.mjs)
//   tarda  = no per i primi 6 secondi, poi si': deve partire da solo        manca = c'e' solo la grafica vecchia: lo dice e basta
//   cade   = si ferma DAVVERO il processo grafico mentre carica: riparte da solo        spenta = si ferma tre volte di fila (Chrome spegne il 3D per tutti): messaggio giusto, e niente «Aggiornalo»
import { apri, servi } from '../browser.mjs'; const [quali, foto] = [(process.argv[2] || 'tarda,manca,cade,spenta').split(','), process.argv[3]]; let no = 0; const si = (c, t, d = '') => { if (!c) no++; console.log((c ? '  ok  ' : '  NO  ') + t, typeof d === 'string' ? d : JSON.stringify(d)); };
const casa = await servi('dist/sito'), u = casa.url;
for (const q of quali) {
  const A = await apri(), B = A.ctx.browser(), c = await B.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36' }), P = await c.newPage(), t0 = Date.now(), ora = () => ((Date.now() - t0) / 1000).toFixed(1);
  const vedi = () => P.evaluate(() => ({ male: document.querySelector('#carica').className === 'male', testo: document.querySelector('#carica .e').textContent, dove: document.querySelector('#carica .q').textContent, quota: parseInt(document.querySelector('#carica .n').textContent) || 0, pronto: !!window.GIOCO_PRONTO, q: window.G?.q?.nome })).catch(() => ({})), finche = async (f, s) => { const fine = Date.now() + s * 1e3; let v; while (Date.now() < fine) { v = await vedi(); if (f(v)) return v; await P.waitForTimeout(150); } return { ...v, scaduto: true }; };
  if (q === 'tarda') await P.addInitScript(() => { const o = HTMLCanvasElement.prototype.getContext, t = performance.now(); HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /^webgl/.test(k) && performance.now() - t < 9000 ? null : o.call(this, k, ...a); }; });
  if (q === 'manca') await P.addInitScript(() => { const o = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return k === 'webgl2' ? null : o.call(this, k, ...a); }; });
  await P.goto(u, { waitUntil: 'commit' });
  if (q === 'tarda') { const a = await finche(v => v.male, 30); si(a.male && /Riprovo da solo/.test(a.testo) && !/Aggiornalo/.test(a.testo), ora() + ' dice che riprova da solo', a); if (foto) await P.screenshot({ path: foto + '/tarda.png' }); const b = await finche(v => v.male === false && v.quota > 12, 40); si(!b.scaduto, ora() + ' la grafica torna: il messaggio sparisce e si carica', b); const f = await finche(v => v.pronto, 120); si(f.pronto && f.q === 'bassa', ora() + ' il gioco parte, leggero', f); }
  if (q === 'manca') { const a = await finche(v => v.male, 30); si(a.male && /non ha la grafica 3D/.test(a.testo) && /3D-manca/.test(a.testo), ora() + ' lo dice chiaro', a.testo); }
  if (q === 'cade' || q === 'spenta') {
    const S = await B.newBrowserCDPSession(), ferma = () => S.send('Browser.crashGpuProcess'); await finche(v => v.quota > 20, 60); await ferma(); console.log('      ' + ora() + ' processo grafico fermato mentre carica');
    if (q === 'cade') { await P.waitForTimeout(1500); const f = await finche(v => v.pronto, 130); si(f.pronto && f.q === 'bassa' && !f.male, ora() + ' riparte da solo, al minimo', f); }
    else { await ferma().catch(() => { }); await P.waitForTimeout(400); await ferma().catch(() => { }); await P.waitForTimeout(400); await ferma().catch(() => { }); const a = await finche(v => v.male, 60); si(a.male && /spento la grafica 3D|fa fatica/.test(a.testo) && !/Aggiornalo/.test(a.testo), ora() + ' dice la verita\'', a); if (foto) await P.screenshot({ path: foto + "/spenta.png", timeout: 8000 }).catch(() => { }); }
  }
  await A.chiudi();
}
console.log(no ? no + ' NO' : 'TUTTO BENE'); process.exit(no ? 1 : 0);
