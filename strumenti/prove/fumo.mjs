// Il gioco costruito si avvia davvero (formato telefono)? Esce con 1 se non parte, se un modulo si guasta o se la pagina da' errori: node strumenti/prove/fumo.mjs
import { apri, servi } from '../browser.mjs';
const s = await servi('dist/sito'), b = await apri({ w: 390, h: 740, telefono: true }), P = b.pagina; let guai = [];
try {
  await P.goto(s.url); await P.waitForFunction(() => window.GIOCO_PRONTO || document.querySelector('#carica.male'), null, { timeout: 300000 });
  guai = await P.evaluate(() => (window.GIOCO_PRONTO ? globalThis.G.guasti || [] : ['il gioco non parte: ' + document.querySelector('#carica .e')?.textContent]));
} catch (e) { guai = ['il gioco non parte: ' + e.message.split('\n')[0]]; }
guai.push(...b.errori); await b.chiudi(); s.chiudi();
console.log(guai.length ? 'PROBLEMI\n' + guai.slice(0, 12).join('\n') : 'TUTTO BENE'); process.exit(guai.length ? 1 : 0);
