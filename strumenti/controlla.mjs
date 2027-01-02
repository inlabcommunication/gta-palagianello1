// I controlli da passare prima di ogni unione: npm run controlla. Si ferma al primo che non va.
import { spawnSync } from 'node:child_process'; import { existsSync } from 'node:fs';
for (const [file, ...opzioni] of [['build.mjs', 'veloce'], ['strumenti/prove/schede.mjs'], ['strumenti/prove/migra.mjs'], ['strumenti/prove/online-logica.mjs'], ['strumenti/prove/oggi.mjs'], ['strumenti/prove/fumo.mjs']]) {
  if (file.endsWith('oggi.mjs') && !existsSync(file)) continue; // arriva col ramo delle missioni
  console.log(`\n== ${file}`);
  const r = spawnSync(process.execPath, [file, ...opzioni], { stdio: 'inherit', timeout: 400000 });
  if (r.status !== 0) { console.error(`\nFERMO: ${file} non passa.`); process.exit(1); }
}
console.log('\nCONTROLLI PASSATI');
