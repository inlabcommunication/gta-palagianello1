// I volti dei protagonisti (modelli 3D del gioco) in una striscia: risorse/interfaccia/amici.webp. L'ordine e' quello di "volto" in app/gioco/sblocchi.js. node strumenti/ritratti.mjs
import { writeFileSync } from 'node:fs'; import sharp from 'sharp'; import { pagina } from './prove/pagina.mjs';
const NOMI = ['nico', 'antonio', 'enrico', 'mariangela', 'gianmarco', 'donna11', 'mlon', 'uomo03', 'ruolo-orafo', 'mariagrazia', 'peppino', 'andrea', 'uomo11', 'rachele', 'angelo', 'matteo'];
const V = await pagina('app/prova-figure.js', { w: 900, h: 300 }), d = await V.P.evaluate(n => window.ritratti(n), NOMI);
writeFileSync('risorse/interfaccia/amici.webp', await sharp(Buffer.from(d.split(',')[1], 'base64')).webp({ quality: 82 }).toBuffer()); console.log('amici.webp', NOMI.length); process.exit(0);
