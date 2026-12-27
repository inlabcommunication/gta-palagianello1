// «Prova le missioni»: scegliendo una voce deve partire proprio quella, mai un'altra. node strumenti/prove/prova-missioni.mjs [parte] [quante parti]
import { pagina } from './pagina.mjs'; const k = +(process.argv[2] || 0), n = +(process.argv[3] || 1), p = await pagina('strumenti/prove/storia-gioco.js', { w: 480, h: 270, attesa: 115000 }), P = p.P;
await P.evaluate(() => window.prepara({ cap: 0, svelto: true, ospite: false, stato: { provino: true } })); const V = (await P.evaluate(() => window.vociProva())).filter((_, i) => i % n === k); let male = 0;
for (const v of V) { const r = await P.evaluate(v => window.provaVoce(v), v), ok = r.nome === v.titolo && r.ora === v.titolo && r.viva && !r.guasti.length && !r.altri.length; if (!ok) male++; console.log(ok ? 'ok  ' : 'MALE', v.i + 1, v.titolo, ok ? `(${r.t}s) ${r.ob || ''}` : JSON.stringify(r)); }
console.log(male ? `MALE: ${male} su ${V.length}` : `TUTTO BENE: ${V.length}`); await p.chiudi?.(); process.exit(male ? 1 : 0);
