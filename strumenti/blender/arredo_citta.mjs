// Gli oggetti di strada (citta.json). Origine a terra al centro, fronte verso +z.
import sharp from 'sharp';
import { V, caso } from './arredo_base.mjs';

const PI = Math.PI, LEAF = '/opt/lavoro/arredo/leaf/LeafSet024/LeafSet024_1K-JPG';
const svg = (w, h, s) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${s}</svg>`)).png().toBuffer();
const tx = (x, y, s, t, c = '#111', extra = '') => `<text x="${x}" y="${y}" font-family="DejaVu Sans, sans-serif" font-weight="bold" font-size="${s}" fill="${c}" text-anchor="middle" ${extra}>${t}</text>`;

// ---------- foglie: cespugli, gerani, buganvillea, rete ----------
async function foglie() {
  const op = await sharp(LEAF + '_Opacity.jpg').greyscale().raw().toBuffer({ resolveWithObject: true });
  const col = await sharp(LEAF + '_Color.jpg').removeAlpha().raw().toBuffer(), { width: W, height: H } = op.info;
  const rgba = Buffer.alloc(W * H * 4); for (let i = 0; i < W * H; i++) { col.copy(rgba, i * 4, i * 3, i * 3 + 3); rgba[i * 4 + 3] = op.data[i]; }
  const foglio = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer();
  // nel foglio le foglie stanno su una griglia 3 x 3 nella parte centrale
  const una = [];
  const meta = await sharp(foglio).trim().png().toBuffer({ resolveWithObject: true });
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const w = meta.info.width / 3 | 0, h = meta.info.height / 3 | 0; una.push(await sharp(meta.data).extract({ left: i * w, top: j * h, width: w, height: h }).png().toBuffer()); }
  const L = 512, ciuffo = async (fiori, scuro) => {
    const pezzi = [];
    for (let k = 0; k < 90; k++) { const a = caso(0, 2 * PI), r = Math.sqrt(caso()) * 205, s = caso(62, 92) | 0; const b = await sharp(una[k % 9]).resize(s, s, { fit: 'inside' }).rotate(caso(0, 360), { background: '#0000' }).modulate({ brightness: (scuro ? 0.45 : 0.6) + k / 90 * 0.55, saturation: 1.05 }).png().toBuffer({ resolveWithObject: true });
      pezzi.push({ input: b.data, left: Math.max(0, Math.min(L - b.info.width, L / 2 + Math.cos(a) * r - b.info.width / 2 | 0)), top: Math.max(0, Math.min(L - b.info.height, L / 2 + Math.sin(a) * r * 0.9 - b.info.height / 2 | 0)) }); }
    if (fiori) { let s = ''; for (let g = 0; g < fiori.n; g++) { const a = caso(0, 2 * PI), r = Math.sqrt(caso()) * 175, x = L / 2 + Math.cos(a) * r, y = L / 2 + Math.sin(a) * r; for (let p = 0; p < fiori.p; p++) { const px = x + caso(-24, 24), py = y + caso(-20, 20), c = fiori.c[p % fiori.c.length]; for (let q = 0; q < 4; q++) s += `<ellipse cx="${px}" cy="${py - 7}" rx="6" ry="9" fill="${c}" transform="rotate(${q * 90 + p * 31} ${px} ${py})"/>`; s += `<circle cx="${px}" cy="${py}" r="2.5" fill="#e8c36a"/>`; } } pezzi.push({ input: await svg(L, L, s), left: 0, top: 0 }); }
    return sharp({ create: { width: L, height: L, channels: 4, background: { r: 60, g: 90, b: 35, alpha: 0 } } }).composite(pezzi).png().toBuffer();
  };
  let rete = ''; for (let i = -16; i <= 32; i++) { const x = i * 32 + 16; rete += `<path d="M${x} 0 L${x + 512} 512 M${x} 0 L${x - 512} 512" stroke="#e8e8e4" stroke-width="3.5"/>`; }
  const q = [await ciuffo(null), await ciuffo({ n: 9, p: 9, c: ['#c4161c', '#e0262c', '#a80f18'] }, true), await ciuffo({ n: 14, p: 11, c: ['#c2187a', '#d9308f', '#a8106a'] }), await svg(L, L, rete)];
  return sharp({ create: { width: 1024, height: 1024, channels: 4, background: { r: 60, g: 90, b: 35, alpha: 0 } } }).composite(q.map((input, i) => ({ input, left: (i % 2) * L, top: (i >> 1) * L }))).png().toBuffer();
}
const Q = { verde: [0, 0], geranio: [0.5, 0], buga: [0, 0.5], rete: [0.5, 0.5] };
const uvQ = (k, w = 1, h = 1) => { const [u, v] = Q[k], a = u + 0.004, b = v + 0.004, s = 0.492; return [[a, b + s * h], [a + s * w, b + s * h], [a + s * w, b], [a, b]]; };
// cespuglio: tanti cartoncini intorno a un ellissoide
function cespuglio(f, c, rx, ry, rz, n, tipo, lato) {
  for (let i = 0; i < n; i++) { const a = i * 2.4 + caso(-0.3, 0.3), h = -0.7 + 1.7 * (i + 0.5) / n, r = Math.sqrt(Math.max(0.05, 1 - h * h * 0.8)) * caso(0.45, 0.95);
    const d = V(Math.sin(a) * r, h, Math.cos(a) * r), p = V(c[0] + d.x * rx, c[1] + d.y * ry, c[2] + d.z * rz), l = lato * caso(0.8, 1.15);
    f.carta([p.x, p.y, p.z], l, l, [caso(-0.7, 0.1), a, caso(-0.6, 0.6)], null, 'foglie', { uv: uvQ(tipo), n: d.clone().add(V(0, 0.7, 0)).normalize() }); }
}
// lampadina / vetro luminoso: colori nella texture "luce"
const LUCI = { calda: [0, 0], bianca: [1, 0], rossa: [2, 0], verde: [3, 0], blu: [0, 1], gialla: [1, 1], arancio: [2, 1], vetro: [3, 1] };
const uvL = (k, pieno) => { const [i, j] = LUCI[k], m = pieno ? 0.06 : 0.005, a = i / 4 + m / 4, b = j / 2 + m / 2, c = (i + 1) / 4 - m / 4, d = (j + 1) / 2 - m / 2; return [[a, d], [c, d], [c, b], [a, b]]; };
async function textureLuce() {
  const C = { calda: '#ffbe55', bianca: '#fff3df', rossa: '#f01404', verde: '#06c844', blu: '#0a52ff', gialla: '#ffb400', arancio: '#ff8a1e', vetro: '#ffcf8a' };
  let s = '<defs>'; for (const [k, c] of Object.entries(C)) s += `<radialGradient id="${k}"><stop offset="0" stop-color="${k === 'vetro' ? '#ffe9bd' : '#ffffff'}"/><stop offset="0.25" stop-color="${c}"/><stop offset="1" stop-color="${k === 'vetro' ? '#8a6a44' : c}"/></radialGradient>`; s += '</defs>';
  for (const [k, [i, j]] of Object.entries(LUCI)) s += k === 'vetro' ? `<rect x="${i * 64}" y="${j * 64}" width="64" height="64" fill="url(#${k})"/>` : `<circle cx="${i * 64 + 32}" cy="${j * 64 + 32}" r="30" fill="url(#${k})"/>`;
  return svg(256, 128, s);
}

// ---------- cartelli ----------
const segno = s => `<g>${s}</g>`;
const tondo = (bordo, dentro, s = '') => `<circle cx="50" cy="50" r="49.5" fill="#f4f4f0"/><circle cx="50" cy="50" r="48" fill="${bordo}"/><circle cx="50" cy="50" r="37" fill="${dentro}"/>${s}`;
const SEGNALI = {
  stop: '<rect width="100" height="100" fill="#f4f4f0"/><path d="M30 3H70L97 30V70L70 97H30L3 70V30Z" fill="#c1121f"/>' + `<g transform="translate(50 0) scale(1.15 1) translate(-50 0)">${tx(50, 63, 32, 'STOP', '#fff')}</g>`,
  prec: '<rect width="100" height="100" fill="#c1121f"/><path d="M19 11.5H81L50 76Z" fill="#f4f4f0"/>',
  divacc: tondo('#c1121f', '#c1121f', '<rect x="18" y="42" width="64" height="16" fill="#f4f4f0"/>'),
  senso: '<rect width="100" height="100" fill="#1553a8"/><rect y="0" width="100" height="100" fill="none" stroke="#f4f4f0" stroke-width="3"/><path d="M50 8L78 40H62V92H38V40H22Z" fill="#f4f4f0"/>',
  sosta: tondo('#c1121f', '#1553a8', '<path d="M20 20L80 80" stroke="#c1121f" stroke-width="11"/>'),
  limite: tondo('#c1121f', '#f4f4f0', tx(50, 65, 41, '30')),
  strisce: '<rect width="100" height="100" fill="#1553a8"/><path d="M50 7L94 85H6Z" fill="#f4f4f0"/><g fill="#111"><circle cx="54" cy="32" r="5"/><path d="M50 39l8 2 6 13-4 2-7-10-1 14 9 17-6 2-10-17-6 17-6-1 8-22 1-11-6 5-2 9-4-1 3-13z"/><path d="M24 79h8l5-5h-8zM42 79h8l5-5h-8zM60 79h8l4-5h-8zM78 79h6l-3-5h-4z"/></g>',
  park: '<rect width="100" height="100" fill="#1553a8"/><rect x="3" y="3" width="94" height="94" fill="none" stroke="#f4f4f0" stroke-width="3"/>' + tx(52, 78, 78, 'P', '#fff'),
};

// ---------- tessere aggiunte per il paese vero (in coda: non cambiano quelle vecchie) ----------
const rx = (x, y, w, h, c, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${extra}/>`;
const feritoie = (x, y) => Array.from({ length: 12 }, (_, i) => rx(x + (i % 6) * 2.4, y + (i / 6 | 0) * 2.6, 1.5, 1.9, '#4e4c47')).join('');
const anta = x => `${rx(x, 1.2, 47.6, 97.6, '#bbb8ae')}${rx(x, 1.2, 47.6, 0.5, '#d6d3ca')}${rx(x, 98.2, 47.6, 0.6, '#8d8a81')}<path d="M${x + 4} 6h39.6v88h-39.6z" fill="none" stroke="#a5a298" stroke-width=".5"/>${feritoie(x + 17, 11)}${feritoie(x + 17, 84)}${[12, 50, 86].map(y => rx(x < 10 ? x + 0.4 : x + 45.4, y, 1.8, 5, '#8f8c83')).join('')}`;
// strati della Gravina: linee spezzate sempre uguali
const cresta = (y, a, s, x0 = 0, x1 = 100) => { let r = s, d = `M${x0} 100`; for (let x = x0; x <= x1 + 0.01; x += 2.5) { r = (r * 16807) % 2147483647; d += `L${x} ${(y(x) + a * (r / 2147483647 - 0.5)).toFixed(2)}`; } return d + `L${x1} 100Z`; };
const macchie = (n, s, f) => { let r = s, o = ''; const q = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) o += f(q(), q(), q(), q()); return o; };
const GRAVINA = `<defs><linearGradient id="ci" x2="0" y2="1"><stop offset="0" stop-color="#3f7fb8"/><stop offset=".6" stop-color="#a9cbdc"/><stop offset="1" stop-color="#f0dcb4"/></linearGradient><linearGradient id="ro" x2="0" y2="1"><stop offset="0" stop-color="#e9d9b2"/><stop offset=".5" stop-color="#cdb283"/><stop offset="1" stop-color="#8f7c55"/></linearGradient><linearGradient id="rd" x2="0" y2="1"><stop offset="0" stop-color="#d9c49a"/><stop offset="1" stop-color="#7d6a49"/></linearGradient><filter id="gr" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".035 .13" numOctaves="5" seed="4" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .22  0 0 0 0 .15  0 0 0 0 .07  2.6 0 0 0 -1.05" result="o"/><feComposite in="o" in2="SourceAlpha" operator="in" result="m"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="m"/></feMerge></filter><filter id="fo" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="3" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" result="d"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .08  0 0 0 0 .13  0 0 0 0 .04  0 3 0 0 -1.35" result="o"/><feComposite in="o" in2="d" operator="in" result="m"/><feMerge><feMergeNode in="d"/><feMergeNode in="m"/></feMerge></filter><filter id="sf"><feGaussianBlur stdDeviation="2.2 .7"/></filter></defs>
  <rect width="100" height="100" fill="url(#ci)"/><g filter="url(#sf)">${macchie(16, 91, (a, b, c, d) => `<ellipse cx="${a * 100}" cy="${8 + b * 22}" rx="${6 + c * 10}" ry="${0.8 + d * 1.6}" fill="#fff" opacity="${0.3 + d * 0.45}"/>`)}</g>
  <path d="${cresta(x => 43 + Math.sin(x / 13) * 1.5, 1.6, 5)}" fill="#8ea07c"/>
  <g fill="#ddd0b0">${rx(20, 34, 60, 3, '#e6dabb')}${Array.from({ length: 7 }, (_, i) => `<path d="M${21 + i * 8.4} 37h1.9v27h-1.9zM${22.9 + i * 8.4} 44q3.2 -8.5 6.5 0v-7h-6.5z"/>`).join('')}</g><path d="M20 37.2h60" stroke="#a9997a" stroke-width=".6"/>
  <g filter="url(#gr)"><path d="${cresta(x => 40 + Math.max(0, (x - 18) * 1.6) + 1.2 * Math.sin(x), 3, 17, 0, 50)}" fill="url(#ro)"/><path d="${cresta(x => 38 + Math.max(0, (84 - x) * 1.7) + Math.sin(x * 1.3), 3, 23, 50, 100)}" fill="url(#rd)"/>
  ${macchie(46, 37, (a, b, c, d) => { const s = a > 0.5, x = s ? 72 + b * 28 : b * 30, y = 44 + c * 38 + (s ? 0 : b * 8); return `<path d="M${x} ${y}h${4 + d * 9}" stroke="#7b6544" stroke-width="${0.3 + d * 0.5}" opacity=".5"/>`; })}
  ${[[6, 55], [13, 62], [9, 71], [84, 54], [91, 60], [88, 70], [95, 50]].map(([x, y]) => `<path d="M${x} ${y}v-3q1.6 -2.6 3.2 0v3z" fill="#3c2f1f"/>`).join('')}</g>
  <g filter="url(#fo)">${macchie(210, 71, (a, b, c, d) => { const x = a * 100, k = Math.abs(x - 52) / 50, y = 100 - b * (38 - k * 6) + 3; return `<ellipse cx="${x}" cy="${y}" rx="${1.6 + c * 2.6}" ry="${1.2 + d * 2}" fill="${['#4c6130', '#5f7539', '#3d5128', '#7c8a4a', '#6a7d3c'][d * 5 | 0]}"/>`; })}</g>
  ${rx(0, 79, 100, 21, '#16324a', 'opacity=".88"')}<g transform="scale(.75 1)">${tx(66.6, 90, 8.6, 'PARCO DELLA GRAVINA', '#f6efdc')}${tx(66.6, 96.4, 3.9, 'Palagianello  -  sentieri, grotte e chiese nella roccia', '#e3c98d')}</g>`;
const COL_BIBITE = ['#c22f2a', '#e08a1f', '#2f7d46', '#2d62ad', '#d9c23a', '#7a4b2b', '#d8dde0'];
const BIBITE = `${rx(0, 0, 100, 100, '#e9eaea')}${rx(1.5, 1, 97, 98, '#f3f4f3')}${Array.from({ length: 5 }, (_, i) => rx(9 + i * 17, 5, 13, 2.6, '#4b4f52')).join('')}
  ${rx(26, 11, 48, 42, '#15191c')}${Array.from({ length: 5 }, (_, j) => `${rx(27, 18.6 + j * 8.2, 46, 0.6, '#8f979b')}${Array.from({ length: 7 }, (_, i) => { const x = 28 + i * 6.5, y = 12.8 + j * 8.2, c = COL_BIBITE[(i * 3 + j * 2) % 7]; return `${rx(x, y, 4.6, 5.8, c, 'rx=".8"')}${rx(x + 0.6, y + 1.6, 3.4, 2, '#f5f2ea')}${rx(x + 0.5, y, 0.7, 5.8, '#fff', 'opacity=".35"')}`; }).join('')}`).join('')}<path d="M26 11h22L30 53h-4z" fill="#fff" opacity=".08"/>
  ${Array.from({ length: 4 }, (_, i) => `${rx(7, 14 + i * 11, 13, 3, '#5d6265')}${rx(80, 14 + i * 9, 5, 2.4, '#34383a')}${rx(88, 14 + i * 9, 5, 2.4, '#34383a')}`).join('')}${rx(56, 58, 17, 8, '#1b1e20', 'rx="1.5"')}${rx(59, 60, 11, 2.6, '#58c06a')}${rx(80, 52, 13, 8, '#2b2f31')}${rx(82, 55.4, 9, 1, '#9aa0a2')}${rx(36, 60, 9, 2, '#3a3e40')}
  <circle cx="50" cy="74" r="0" /><path d="M43 71q7 -5 14 0q-3 2 -4 7h-6q-1 -5 -4 -7z" fill="#2d8fb5"/><path d="M46 74q4 2 8 0" stroke="#fff" stroke-width=".9" fill="none"/>${tx(50, 84.5, 5, 'BIBITE FRESCHE', '#2a5f7c')}
  ${rx(28, 88, 44, 7.5, '#6b7174')}${rx(30, 89.2, 40, 5, '#23272a')}${rx(6, 66, 3.4, 16, '#2e3234', 'rx="1.4"')}`;
const TESSERE_PAESE = {
  muro_pietra: { lato: 512, foto: 'muro_pietra', m: 1.25, luce: 1.15, sat: 1.15, piatto: 0.55, dopo: true },
  gravina: { lato: 512, ruvido: 0.55, grana: 0.01, svg: GRAVINA, dopo: true },
  porta_cabina: { lato: 512, ruvido: 0.5, metallo: 0.1, grana: 0.03, dopo: true, svg: `${rx(0, 0, 100, 100, '#77746c')}${anta(1.4)}${anta(51)}<path d="M18 42l9 -9.5l9 9.5z" transform="translate(0 -9)" fill="#f0c419" stroke="#1a1a1a" stroke-width=".9"/><path d="M27.6 26.5l-2.4 3h2.2l-1.4 3 4 -4h-2.4z" fill="#1a1a1a"/>${rx(17, 36, 20, 2.4, '#1c4f96')}${rx(9, 45, 17, 5, '#efeee8')}${rx(10.5, 46.4, 13, 0.7, '#666')}${rx(10.5, 48, 10, 0.7, '#666')}${rx(39.5, 47, 5, 5.5, '#e2e0d8')}${rx(40.6, 48.5, 2.8, 3, '#55534d')}${rx(54.5, 47, 5, 5.5, '#e2e0d8')}${rx(55.6, 48.5, 2.8, 3, '#55534d')}${rx(80, 38, 12, 9, '#f2f1ec')}<path d="M82 41h8M82 43h8M82 45h5" stroke="#777" stroke-width=".6"/><path d="M12 99c3 -14 9 -10 12 0M66 99c5 -9 9 -8 14 0" fill="#8b7a5e" opacity=".18"/>` },
  bibite: { lato: 512, ruvido: 0.4, grana: 0.01, svg: BIBITE, dopo: true },
  terra_rossa: { lato: 256, foto: 'terra_rossa', m: 1.1, luce: 1.25, dopo: true },
  pietra_chiara: { lato: 256, foto: 'pietra_chiara', m: 0.9, sat: 0.38, luce: 1.12, dopo: true },
  cemento_chiaro: { lato: 256, foto: 'cemento_chiaro', m: 1.2, sat: 0.7, luce: 1.35, dopo: true },
  legno_grigio: { lato: 256, foto: 'oak_veneer_01', m: 1.3, sat: 0.3, luce: 1.15, dopo: true },
  forata: { lato: 256, colore: '#e8e8e8', ruvido: 0.5, grana: 0.02, m: 1, dopo: true, svg: `<g fill="#5c5c5c">${Array.from({ length: 17 * 17 }, (_, i) => rx(2.2 + (i % 17) * 5.7, 2.2 + (i / 17 | 0) * 5.7, 3.1, 3.1, '#5c5c5c', 'rx=".9"')).join('')}</g>` },
};

export async function matCitta() {
  const T = {
    legno: { lato: 512, foto: 'oak_veneer_01', m: 1.3, sat: 1.05, luce: 0.95 },
    intonaco: { lato: 512, foto: 'painted_plaster_wall', m: 2, sat: 0.35, luce: 1.22 },
    roccia: { lato: 512, foto: 'rock_boulder_dry', m: 1.3, sat: 0.6, luce: 1.08, piatto: 0.38 },
    cemento: { lato: 512, foto: 'concrete_floor_02', m: 2, luce: 1.15, sat: 0.5 },
    ruggine: { lato: 256, foto: 'rusty_metal_02', m: 1 },
    liscio: { lato: 256, colore: '#e8e8e8', ruvido: 0.42, grana: 0.025, m: 1 },
    opaco: { lato: 256, colore: '#e8e8e8', ruvido: 0.85, grana: 0.06, m: 0.8 },
    ghisa: { lato: 256, colore: '#2c302e', ruvido: 0.42, metallo: 0.65, grana: 0.12, m: 0.6 },
    metallo: { lato: 256, colore: '#c6c8ca', ruvido: 0.36, metallo: 1, grana: 0.05, m: 1 },
    buccia: { lato: 128, colore: '#e8e8e8', ruvido: 0.45, grana: 0.1, m: 0.2 },
    terra: { lato: 128, colore: '#4a3526', ruvido: 0.95, grana: 0.35, m: 0.5 },
    acqua: { lato: 128, colore: '#2c4a48', ruvido: 0.04, metallo: 0.3, grana: 0.08, m: 1 },
  };
  for (const [k, s] of Object.entries(SEGNALI)) T['s_' + k] = { lato: 256, ruvido: 0.35, svg: segno(s), grana: 0 };
  T.tombino = { lato: 256, ruvido: 0.55, metallo: 0.7, colore: '#4a4642', grana: 0.2, svg: `<g stroke="#171513" stroke-width="2.2" fill="none"><circle cx="50" cy="50" r="47"/><circle cx="50" cy="50" r="40"/><circle cx="50" cy="50" r="18"/>${Array.from({ length: 24 }, (_, i) => `<path d="M50 ${i % 2 ? 22 : 12}V32" stroke-width="3.5" transform="rotate(${i * 15} 50 50)"/>`).join('')}</g>${tx(50, 54, 9, 'ACQUE', '#1a1816')}` };
  T.edicola = { lato: 256, ruvido: 0.4, grana: 0, svg: `<rect width="100" height="100" fill="#1f3d2b"/><g transform="scale(1 1.85)">${tx(50, 31.8, 14, 'EDICOLA', '#efe2bd')}</g>` };
  let giornali = '<rect width="100" height="100" fill="#3a3026"/>';
  for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const x = i * 20 + 1 + caso(-0.6, 0.6), y = j * 25 + 1 + caso(0, 1.5), c = ['#f2ead8', '#c8433a', '#3a78b0', '#e8b92f', '#f4f1ea', '#4c8d6a', '#d9a5a0'][caso(0, 7) | 0];
    giornali += `<g transform="rotate(${caso(-3, 3)} ${x + 9} ${y + 11})"><rect x="${x}" y="${y}" width="17.5" height="22.5" fill="${c}"/><rect x="${x + 1}" y="${y + 1.5}" width="${caso(9, 15)}" height="3.6" fill="${caso() > 0.5 ? '#1d1d1d' : '#a01818'}"/><rect x="${x + 1}" y="${y + 6.5}" width="15.5" height="12" fill="${['#6d8aa0', '#b98a6a', '#7a8c5a', '#54505c', '#c9bca4'][caso(0, 5) | 0]}"/><circle cx="${x + caso(5, 12)}" cy="${y + 10.5}" r="${caso(2, 3.4)}" fill="#d9a98a"/><path d="M${x + caso(3, 6)} ${y + 18.5}q${caso(2, 5)} -8 ${caso(7, 10)} 0z" fill="#38425a"/><path d="M${x + 1.5} ${y + 20}h${caso(8, 14)}M${x + 1.5} ${y + 21.4}h${caso(6, 12)}" stroke="#333" stroke-width=".6"/></g>`; }
  T.giornali = { lato: 256, ruvido: 0.6, grana: 0, svg: giornali };
  T.manifesti = { lato: 256, ruvido: 0.8, grana: 0, svg: `<rect width="100" height="100" fill="#8a7152"/><g><rect x="4" y="5" width="44" height="62" fill="#f3e7c6"/>${tx(26, 17, 8, 'FESTA', '#8c1c13')}${tx(26, 26, 6, 'IN PIAZZA', '#8c1c13')}<circle cx="26" cy="43" r="11" fill="#d19a2e"/>${tx(26, 62, 5, 'musica e balli')}<rect x="52" y="8" width="43" height="34" fill="#dfe9ee"/>${tx(73, 19, 6.4, 'MERCATO', '#1d4e89')}${tx(73, 28, 5, 'frutta e fiori', '#1d4e89')}<path d="M56 34h34M56 38h28" stroke="#555"/><rect x="52" y="46" width="43" height="48" fill="#fffdf6"/>${tx(73, 56, 6, 'AVVISO')}<path d="M56 63h35M56 68h35M56 73h30M56 78h35M56 83h22" stroke="#666" stroke-width="1.3"/><rect x="5" y="71" width="42" height="24" fill="#f6d34a"/>${tx(26, 82, 6, 'OGGETTI')}${tx(26, 90, 6, 'SMARRITI')}</g>` };
  T.bus = { lato: 256, ruvido: 0.4, grana: 0, svg: `<rect width="100" height="100" fill="#f3b21b"/><rect x="4" y="4" width="92" height="92" fill="none" stroke="#1b1b1b" stroke-width="3"/>${tx(50, 27, 14, 'FERMATA')}<rect x="28" y="34" width="44" height="34" rx="6" fill="#1b1b1b"/><rect x="33" y="40" width="34" height="13" fill="#f3b21b"/><circle cx="37" cy="69" r="5" fill="#1b1b1b"/><circle cx="63" cy="69" r="5" fill="#1b1b1b"/>${tx(50, 90, 14, 'BUS')}` };
  T.orario = { lato: 256, ruvido: 0.5, grana: 0, svg: `<rect width="100" height="100" fill="#f5f4ee"/><rect width="100" height="16" fill="#1553a8"/>${tx(50, 12, 9, 'ORARIO', '#fff')}${Array.from({ length: 9 }, (_, i) => `<path d="M8 ${26 + i * 8}h30M46 ${26 + i * 8}h12M64 ${26 + i * 8}h12M82 ${26 + i * 8}h10" stroke="#333" stroke-width="2.6"/>`).join('')}` };
  T.lapide = { lato: 256, ruvido: 0.55, colore: '#d9d0bd', grana: 0.1, svg: `${tx(50, 24, 11, 'PALAGIANELLO', '#4a3b22')}${tx(50, 41, 9, 'AI SUOI CADUTI', '#4a3b22')}${tx(50, 56, 7, '1915 - 1918', '#4a3b22')}${tx(50, 68, 7, '1940 - 1945', '#4a3b22')}<path d="M26 79h48M32 87h36" stroke="#8a7a58" stroke-width="1.6"/>` };
  T.tenda = { lato: 256, ruvido: 0.85, grana: 0.03, svg: Array.from({ length: 8 }, (_, i) => `<rect x="${i * 12.5}" width="12.5" height="100" fill="${i % 2 ? '#efe6d2' : '#a8322a'}"/>`).join('') };
  Object.assign(T, TESSERE_PAESE);
  // scritte sostituibili
  const scritta = async (w, h, s) => svg(w, h, s);
  const menu = await scritta(384, 512, `<rect width="384" height="512" fill="#23262a"/>${tx(192, 80, 44, 'CAFFÈ', '#f1eee2')}${tx(192, 130, 40, 'DEL CORSO', '#f1eee2')}<path d="M60 160h264" stroke="#d8d2c0" stroke-width="3"/>${[['Espresso', '1,00'], ['Cappuccino', '1,50'], ['Cornetto', '1,20'], ['Spritz', '4,00'], ['Gelato', '2,50']].map(([a, b], i) => `<text x="40" y="${225 + i * 56}" font-family="DejaVu Serif, serif" font-style="italic" font-size="30" fill="#e9e5d8">${a}</text><text x="344" y="${225 + i * 56}" text-anchor="end" font-family="DejaVu Sans" font-size="28" fill="#e9e5d8">${b} €</text>`).join('')}`);
  const paese = await scritta(512, 192, `<rect width="512" height="192" fill="#f6f6f2"/><rect x="10" y="10" width="492" height="172" rx="14" fill="none" stroke="#151515" stroke-width="8"/>${tx(256, 112, 56, 'PALAGIANELLO', '#111')}${tx(256, 154, 24, 'TARANTO', '#222')}`);
  const frecce = await scritta(512, 384, [['Centro storico', '#f6f6f2', '#111', 1], ['Castello', '#7a4a21', '#fff', 0], ['Stazione', '#1553a8', '#fff', 1]].map(([t, c, k], i) => `<rect y="${i * 128}" width="512" height="128" fill="${c}"/><rect x="7" y="${i * 128 + 7}" width="498" height="114" fill="none" stroke="${k}" stroke-width="4"/>${tx(256, i * 128 + 80, 44, t, k)}`).join(''));
  const stoffa = await sharp(Buffer.from(Array.from({ length: 128 * 128 * 3 }, (_, i) => 232 + caso(-14, 14) + (((i / 3 | 0) % 2) ^ ((i / 384 | 0) % 2)) * 8)), { raw: { width: 128, height: 128, channels: 3 } }).png().toBuffer();
  return {
    tessere: T, ombra: true,
    materiali: {
      atlante: {},
      foglie: { col: await foglie(), ruvido: 0.75, alfa: 'MASK', doppio: true },
      luce: { col: await textureLuce(), ruvido: 0.25, alfa: 'MASK', doppio: true, emissivo: 1.15 },
      vetro: { colore: [0.6, 0.72, 0.75, 0.22], ruvido: 0.04, alfa: 'BLEND' },
      tela: { col: stoffa, colore: [0.78, 0.66, 0.46, 1], ruvido: 0.85, doppio: true },
      s_menu: { nome: 'scritta', col: menu, ruvido: 0.85 },
      s_paese: { nome: 'scritta', col: paese, ruvido: 0.4 },
      s_frecce: { nome: 'scritta', col: frecce, ruvido: 0.4 },
    },
  };
}

// ---------- oggetti ----------
const gh = 'ghisa', liscio = 'liscio';
const cil = (r, h, extra = {}) => ({ urto: { tipo: 'cilindro', r, h }, ...extra });
const sca = (x, y, z, extra = {}) => ({ urto: { tipo: 'scatola', m: [x, y, z] }, ...extra });
const palo = (f, r, h, tile = 'metallo', c = '#c9cbcc', x = 0, z = 0, y = 0, seg = 8) => f.tornio([[r, y], [r, y + h], [0, y + h + 0.005]], seg, tile, { c, at: [x, 0, z] });
const asta = (f, a, b, r, tile = gh, c, seg = 5) => f.tubo([a, b], r, seg, tile, { c });
const lanterna = (f, y, s = 1) => { // lanterna pugliese a tronco di piramide
  const k = { fase: 0.5, liscio: false };
  f.tornio([[0.03, y], [0.11 * s, y + 0.05], [0.14 * s, y + 0.08]], 4, gh, k);
  const b = 0.135 * s, t = 0.235 * s, h = 0.42 * s, y0 = y + 0.08, y1 = y0 + h;
  for (let i = 0; i < 4; i++) f.dentro([0, 0, 0], [0, i * PI / 2, 0], () => {
    f.faccia([V(-b, y0, b), V(b, y0, b), V(t, y1, t), V(-t, y1, t)], null, { mat: 'luce', uv: uvL('vetro', 1) });
    asta(f, [b, y0, b], [t, y1, t], 0.014 * s, gh, undefined, 4); asta(f, [-t, y1, t], [t, y1, t], 0.016 * s, gh, undefined, 4); asta(f, [-b, y0, b], [b, y0, b], 0.012 * s, gh, undefined, 4);
  });
  f.tornio([[t * 1.62, y1], [t * 1.55, y1 + 0.035], [t * 0.95, y1 + 0.13 * s], [0.07 * s, y1 + 0.19 * s]], 4, gh, k);
  f.tornio([[0, y1 - 0.001], [t * 1.62, y1]], 4, gh, k);
  f.tornio([[0.07 * s, y1 + 0.17 * s], [0.085 * s, y1 + 0.22 * s], [0.035 * s, y1 + 0.26 * s], [0.045 * s, y1 + 0.3 * s], [0, y1 + 0.37 * s]], 6, gh);
  return y0 + h / 2;
};

const sedia = f => { // sedia da bar in ferro, seduta in legno
  const c = '#3a4038';
  for (const s of [-1, 1]) {
    f.tubo([[s * 0.2, 0, 0.2], [s * 0.175, 0.45, 0.17]], 0.014, 6, gh, { c });
    f.tubo([[s * 0.2, 0, -0.23], [s * 0.175, 0.45, -0.17], [s * 0.17, 0.66, -0.19], [s * 0.15, 0.85, -0.23], [s * 0.07, 0.91, -0.245], [0, 0.925, -0.248]], 0.014, 6, gh, { c });
  }
  f.tornio([[0, 0.45], [0.21, 0.45], [0.215, 0.465], [0.2, 0.48], [0, 0.483]], 16, 'legno', { c: '#d9a066' });
  f.tubo(Array.from({ length: 12 }, (_, i) => [Math.sin(i / 12 * 2 * PI) * 0.18, 0.22, Math.cos(i / 12 * 2 * PI) * 0.18]), 0.008, 4, gh, { chiuso: true, c });
  for (const x of [-0.06, 0, 0.06]) f.tubo([[x, 0.47, -0.175], [x * 1.1, 0.7, -0.2], [x * 0.8, 0.9, -0.243]], 0.009, 5, gh, { c });
};

const frutto = (f, x, y, z, r, c, s) => f.palla(r, 'buccia', { at: [x, y, z], c, scala: s, cupola: true, rot: [caso(-0.3, 0.3), caso(0, 6), 0] });
const cassetta = (f, at, rot, colore, r, sc) => f.dentro(at, rot, () => { // cassetta di legno con frutta
  const w = 0.5, d = 0.36, h = 0.2, c = '#e0c090';
  f.scatola(w, 0.018, d, 'legno', { at: [0, 0.02, 0], c, r: 0 });
  for (const s of [-1, 1]) { for (const y of [0.065, 0.15]) { f.scatola(w, 0.055, 0.014, 'legno', { at: [0, y, s * d / 2], c, r: 0 }); f.scatola(0.014, 0.055, d - 0.03, 'legno', { at: [s * w / 2, y, 0], c, r: 0 }); } for (const t of [-1, 1]) f.scatola(0.035, h, 0.035, 'legno', { at: [s * (w / 2 - 0.02), h / 2, t * (d / 2 - 0.02)], c: '#b08858', r: 0 }); }
  if (colore) for (const [nx, nz, y] of [[4, 3, 0.17], [3, 1, 0.225]]) for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) frutto(f, (i - (nx - 1) / 2) * 0.108 + caso(-0.012, 0.012), y + caso(-0.008, 0.008), (j - (nz - 1) / 2) * 0.098, r * 1.28 * caso(0.92, 1.08), colore[(i * 7 + j * 3) % colore.length], sc);
});

const fioraVaso = (f, x, z, s) => { f.tornio([[0, 0], [0.11 * s, 0], [0.155 * s, 0.24 * s], [0.175 * s, 0.245 * s], [0.172 * s, 0.29 * s], [0.14 * s, 0.29 * s], [0.14 * s, 0.26 * s], [0, 0.265 * s]], 12, 'opaco', { at: [x, 0, z], c: '#c4714a' }); };

const segnale = (forma) => f => {
  palo(f, 0.03, 2.25, 'metallo', '#b9bcbe');
  const C = 2.45, giro = (n, r, a0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * 2 * PI; return [Math.cos(a) * r, Math.sin(a) * r]; });
  const p = { stop: giro(8, 0.33, PI / 8), prec: [[-0.45, 0.26], [0, -0.52], [0.45, 0.26]], divacc: giro(24, 0.3, 0), senso: [[-0.25, -0.38], [0.25, -0.38], [0.25, 0.38], [-0.25, 0.38]], sosta: giro(24, 0.3, 0), limite: giro(24, 0.3, 0), strisce: [[-0.3, -0.3], [0.3, -0.3], [0.3, 0.3], [-0.3, 0.3]], park: [[-0.3, -0.3], [0.3, -0.3], [0.3, 0.3], [-0.3, 0.3]] }[forma];
  f.lastra(p, 0.012, 'metallo', { at: [0, C, 0.038], fronte: 's_' + forma, c: '#8f9294' });
  for (const y of [-0.1, 0.1]) f.scatola(0.09, 0.03, 0.03, 'metallo', { at: [0, C + y, 0.028], r: 0, c: '#777a7c' });
  return cil(0.05, 2.8, { massa: 0 });
};

// colore pieno e morbido per vetri e lampade: niente sfumatura ripetuta su ogni spicchio
const uvB = (u0, u1, i) => { const v = 0.55 + 0.05 * (i % 4), u = 3.5 / 4 + 0.02; return [[u, v + 0.05 + 0.2], [u + 0.01, v + 0.25], [u + 0.01, v + 0.2], [u, v + 0.2]]; };
// ---------- pezzi degli oggetti presi dalle foto del paese ----------
const VERDE = '#4a5753', NERO = '#24262a', GRIGIOP = '#c3c8c9';
// lanterna aperta a quattro costole curve col cappello largo (corso Repubblica, piazza): y = attacco sotto
const lanternaAperta = (f, x, y, z, s, c) => f.dentro([x, y, z], [0, 0, 0], () => {
  f.tornio([[0.022, -0.03], [0.05, 0.01], [0.062, 0.035], [0.03, 0.05]], 8, liscio, { c });
  for (let i = 0; i < 4; i++) f.dentro([0, 0, 0], [0, PI / 4 + i * PI / 2, 0], () => f.tubo([[0, 0.02, 0.04], [0, 0.07, 0.125], [0, 0.17, 0.175], [0, 0.375, 0.205]], [0.013, 0.012, 0.011, 0.011], 4, liscio, { c, tappi: false }));
  const k = { fase: 0.5, liscio: false, c };
  f.tornio([[0, 0.366], [0.19, 0.366], [0.305, 0.372], [0.305, 0.39], [0.16, 0.455], [0.095, 0.5]], 4, liscio, k);
  f.tornio([[0.07, 0.485], [0.075, 0.53], [0.115, 0.54], [0.1, 0.57], [0.04, 0.6], [0.022, 0.615], [0.036, 0.635], [0, 0.665]], 8, liscio, { c });
  f.tornio([[0, 0.13], [0.04, 0.15], [0.062, 0.21], [0.055, 0.29], [0.035, 0.34], [0.035, 0.37]], 8, null, { mat: 'luce', uv: uvB });
}, s);
// bidone carrellato da 240 litri: corpo rastremato, collo, coperchio bombato, due ruote e maniglia
const bidone = (c, cop) => f => {
  const L = liscio;
  f.guscio([{ w: 0.43, d: 0.5, y: 0.05, z: 0.02 }, { w: 0.45, d: 0.52, y: 0.09, z: 0.02 }, { w: 0.555, d: 0.665, y: 0.86, z: 0.01 }, { w: 0.6, d: 0.71, y: 0.875 }, { w: 0.6, d: 0.71, y: 0.94 }, { w: 0.575, d: 0.69, y: 0.95, c: '#2a2a2a' }, { w: 0.575, d: 0.69, y: 0.958, c: '#2a2a2a' },
    { w: 0.6, d: 0.725, y: 0.96, c: cop, z: 0.01 }, { w: 0.6, d: 0.725, y: 0.995, c: cop, z: 0.01 }, { w: 0.53, d: 0.66, y: 1.035, c: cop, t: 0.09 }, { w: 0.34, d: 0.46, y: 1.055, c: cop, t: 0.09 }], L, { c, fondo: true });
  for (const x of [-0.15, 0.15]) f.barra([[x, 0.12, 0.284], [x * 1.12, 0.83, 0.343]], 0.05, 0.014, L, { c, tappi: false });
  for (const s of [-1, 1]) f.tornio([[0.09, -0.026], [0.1, -0.02], [0.1, 0.02], [0.09, 0.026], [0.03, 0.03], [0, 0.03]], 12, 'opaco', { at: [s * 0.235, 0.1, -0.27], rot: [0, 0, -s * PI / 2], c: '#1b1b1b' });
  asta(f, [-0.21, 0.1, -0.27], [0.21, 0.1, -0.27], 0.012, 'metallo', '#777', 4);
  asta(f, [-0.23, 0.985, -0.395], [0.23, 0.985, -0.395], 0.016, L, cop, 6);
  for (const x of [-0.21, 0.21]) f.barra([[x, 0.96, -0.33], [x, 0.985, -0.4]], 0.05, 0.03, L, { c: cop });
  f.carta([0, 0.64, 0.337], 0.2, 0.13, [-0.076, 0, 0], liscio, 'atlante', { c: '#e4e2d8', uv: [[0, 0.4], [0.4, 0.4], [0.4, 0], [0, 0]] });
  return sca(0.3, 0.53, 0.37, { massa: 13 });
};
// sedia di plastica coi braccioli, impilabile
const sediaPlastica = (f, c, rete) => {
  const M = rete ? 'opaco' : liscio, P = rete ? 'forata' : liscio, C = 5;
  const riga = (z, y, w, curva, su = 0) => Array.from({ length: C }, (_, j) => { const t = j / (C - 1) * 2 - 1; return [t * w, y + su * t * t, z + curva * t * t]; });
  f.foglio([riga(0.235, 0.425, 0.225, -0.02), riga(0.19, 0.445, 0.235, 0, 0.012), riga(0, 0.43, 0.235, 0, 0.022), riga(-0.17, 0.425, 0.22, 0, 0.02)], 0.016, P, { c, verso: 1 });
  if (rete) f.foglio([riga(-0.16, 0.425, 0.215, 0.0, 0.02), riga(-0.215, 0.5, 0.225, 0.04), riga(-0.245, 0.64, 0.255, 0.075), riga(-0.268, 0.755, 0.255, 0.07, -0.008), riga(-0.278, 0.81, 0.225, 0.055, -0.045)], 0.016, P, { c, verso: 1, uvG: (i, j) => [j, i * 0.8] });
  else {
    for (let i = 0; i < 5; i++) { const t = i / 2 - 1; f.barra([[t * 0.165, 0.42, -0.165], [t * 0.18, 0.55, -0.235 + 0.03 * t * t], [t * 0.185, 0.72, -0.275 + 0.045 * t * t]], 0.046, 0.012, M, { c, tappi: false }); }
    f.foglio([riga(-0.268, 0.69, 0.245, 0.07, -0.02), riga(-0.285, 0.75, 0.235, 0.07, -0.03), riga(-0.3, 0.8, 0.2, 0.05, -0.05)], 0.018, M, { c });
    f.foglio([riga(-0.165, 0.42, 0.225, 0, 0.02), riga(-0.2, 0.475, 0.23, 0.02, 0.01)], 0.014, M, { c });
  }
  const B = rete ? 0.05 : 0.055, yb = rete ? 0.64 : 0.625;
  for (const s of [-1, 1]) {
    // gamba davanti e bracciolo in un nastro solo, come nelle sedie stampate
    f.barra([[s * 0.275, 0, 0.27], [s * 0.272, 0.35, 0.235], [s * 0.28, yb - 0.07, 0.215], [s * 0.285, yb - 0.012, 0.18], [s * 0.288, yb, 0.11], [s * 0.285, yb, -0.05], [s * 0.255, yb + 0.02, -0.19]], [0.036, 0.046, B, B, B, B, 0.03], [0.034, 0.044, 0.04, 0.026, 0.018, 0.018, 0.02], M, { c });
    f.barra([[s * 0.255, 0, -0.29], [s * 0.232, 0.42, -0.165], [s * 0.24, yb + 0.02, -0.2]], [0.036, 0.05, 0.03], [0.034, 0.04, 0.02], M, { c });
    f.barra([[s * 0.262, 0.405, 0.22], [s * 0.232, 0.4, -0.16]], 0.022, 0.05, M, { c, tappi: false });
  }
  f.barra([[-0.262, 0.405, 0.222], [0.262, 0.405, 0.222]], 0.022, 0.05, M, { c, lato: [0, 0, 1], tappi: false });
  return cil(0.3, 0.8, { massa: 3, siedi: [[0, 0.45, 0, 0]] });
};
// gambe di lamiera svasate (sgabelli e tavoli alti neri del bar)
const gambe = (f, b, a, h, c, traverse) => {
  for (const x of [-1, 1]) for (const z of [-1, 1]) f.tubo([[x * a, h, z * a], [x * b, 0.012, z * b]], [0.026, 0.017], 4, liscio, { c });
  for (const [y, r] of traverse) { const k = b + (a - b) * y / h; for (let i = 0; i < 4; i++) f.dentro([0, 0, 0], [0, i * PI / 2, 0], () => f.barra([[-k, y, k], [k, y, k]], r, 0.008, liscio, { c, lato: [0, 1, 0], tappi: false })); }
};
const piano = (f, l, y, sp, c, tile = 'opaco') => f.guscio([{ w: l - 0.02, d: l - 0.02, y: y - sp, t: 0.02 }, { w: l, d: l, y: y - sp + 0.006, t: 0.022 }, { w: l, d: l, y: y - 0.005, t: 0.022 }, { w: l - 0.012, d: l - 0.012, y, t: 0.02 }], tile, { c, fondo: true });

export const citta = {
  lampione(f) {
    const c = '#46524c';
    f.tornio([[0.19, 0], [0.19, 0.06], [0.14, 0.1], [0.12, 0.55], [0.14, 0.6], [0.09, 0.7], [0.082, 1.2], [0.052, 6.3], [0.065, 6.36], [0.045, 6.45]], 12, gh, { c });
    f.tubo([[0, 6.4, 0], [0, 6.8, 0.08], [0, 7.02, 0.35], [0, 7.04, 0.7], [0, 6.92, 0.95], [0, 6.8, 1.02]], 0.035, 8, gh, { c });
    f.tubo([[0, 5.9, 0], [0, 6.35, 0.3], [0, 6.7, 0.42], [0, 6.98, 0.45]], 0.015, 5, gh, { c });
    f.tornio([[0.04, 6.82], [0.09, 6.79], [0.12, 6.7], [0.27, 6.55], [0.285, 6.52], [0.25, 6.515]], 16, gh, { c, at: [0, 0, 1.02] });
    f.tornio([[0, 6.42], [0.1, 6.44], [0.17, 6.48], [0.2, 6.525]], 16, null, { mat: 'luce', at: [0, 0, 1.02], uv: () => uvL('vetro', 1) });
    return cil(0.14, 7.05, { luce: [0, 6.42, 1.02] });
  },
  lampione_antico(f) {
    f.tornio([[0.2, 0], [0.2, 0.08], [0.15, 0.13], [0.16, 0.2], [0.12, 0.27], [0.11, 0.55], [0.135, 0.6], [0.135, 0.66], [0.075, 0.74], [0.095, 0.82], [0.06, 0.92], [0.055, 1.7], [0.075, 1.74], [0.075, 1.8], [0.048, 1.86], [0.036, 2.72], [0.07, 2.76], [0.04, 2.82], [0.03, 2.96]], 12, gh);
    asta(f, [-0.27, 2.55, 0], [0.27, 2.55, 0], 0.016, gh, undefined, 6);
    for (const s of [-1, 1]) { f.palla(0.03, gh, { at: [s * 0.29, 2.55, 0] }); f.tubo([[0.04 * s, 2.3, 0], [0.13 * s, 2.36, 0], [0.19 * s, 2.45, 0], [0.18 * s, 2.54, 0]], 0.009, 5, gh); }
    const y = lanterna(f, 2.95, 1);
    return cil(0.18, 3.7, { luce: [0, +y.toFixed(2), 0] });
  },
  panchina(f) {
    for (const x of [-0.82, 0, 0.82]) {
      f.tubo([[x, 0, 0.24], [x, 0.12, 0.19], [x, 0.3, 0.17], [x, 0.41, 0.23]], 0.028, 6, gh);
      f.tubo([[x, 0, -0.3], [x, 0.2, -0.22], [x, 0.4, -0.2], [x, 0.6, -0.24], [x, 0.86, -0.33]], 0.028, 6, gh);
      f.tubo([[x, 0.405, 0.25], [x, 0.405, -0.21]], 0.026, 6, gh);
      f.tubo([[x, 0.12, 0.19], [x, 0.22, 0.02], [x, 0.14, -0.23]], 0.014, 5, gh);
      if (x) f.tubo([[x, 0.4, 0.2], [x, 0.56, 0.25], [x, 0.66, 0.19], [x, 0.66, -0.05], [x, 0.63, -0.24]], 0.024, 6, gh);
    }
    const c = '#d8935c';
    for (let i = 0; i < 5; i++) f.scatola(1.8, 0.032, 0.078, 'legno', { at: [0, 0.447 - (i === 4 ? 0.01 : 0), -0.14 + i * 0.094], c, r: 0.012, gira: false, rot: [i === 4 ? 0.2 : 0, 0, 0] });
    for (let i = 0; i < 4; i++) f.scatola(1.8, 0.082, 0.028, 'legno', { at: [0, 0.54 + i * 0.1, -0.198 - i * i * 0.009 - i * 0.012], rot: [-0.1 - i * 0.06, 0, 0], c, r: 0.011 });
    return sca(0.92, 0.45, 0.32, { siedi: [[-0.6, 0.46, 0.02, 0], [0, 0.46, 0.02, 0], [0.6, 0.46, 0.02, 0]] });
  },
  panchina_pietra(f) {
    const c = '#efe0c2';
    f.scatola(1.9, 0.12, 0.52, 'roccia', { at: [0, 0.42, 0], r: 0.035, c });
    for (const s of [-1, 1]) f.lastra([[-0.22, 0], [0.22, 0], [0.17, 0.09], [0.12, 0.2], [0.19, 0.31], [0.21, 0.36], [-0.21, 0.36], [-0.19, 0.31], [-0.12, 0.2], [-0.17, 0.09]], 0.2, 'roccia', { at: [s * 0.68, 0, 0], rot: [0, PI / 2, 0], c });
    return sca(0.95, 0.24, 0.26, { siedi: [[-0.55, 0.48, 0, 0], [0.55, 0.48, 0, 0]] });
  },
  cestino(f) {
    const c = '#34453a';
    f.tornio([[0, 0], [0.2, 0], [0.2, 0.04], [0.06, 0.08], [0.05, 0.22], [0.19, 0.27], [0.2, 0.3]], 12, gh, { c });
    f.tornio([[0.17, 0.3], [0.19, 0.82]], 14, 'opaco', { c: '#1c1f1c' });
    for (let i = 0; i < 16; i++) f.dentro([0, 0, 0], [0, i / 16 * 2 * PI, 0], () => f.tubo([[0, 0.29, 0.2], [0, 0.55, 0.215], [0, 0.86, 0.23]], 0.012, 4, gh, { c }));
    for (const [y, r] of [[0.29, 0.2], [0.86, 0.232]]) f.tornio([[r - 0.01, y - 0.03], [r + 0.02, y - 0.015], [r + 0.015, y + 0.02], [r - 0.02, y + 0.025]], 16, gh, { c });
    return cil(0.24, 0.9, { massa: 14 });
  },
  cassonetti(f) {
    for (const [x, cc, cop] of [[-0.74, '#2e6b3f', '#e8c11d'], [0.74, '#5a6265', '#2a62a8']]) f.dentro([x, 0, 0], [0, 0, 0], () => {
      const prof = [[-0.45, 0.2], [0.45, 0.2], [0.54, 1.12], [-0.54, 1.12]];
      f.lastra(prof, 1.22, liscio, { rot: [0, PI / 2, 0], c: cc });
      f.scatola(1.3, 0.05, 1.12, liscio, { at: [0, 1.13, 0], c: cc, r: 0.015 });
      f.lastra([[-0.55, 0], [0.55, 0], [0.5, 0.07], [0.3, 0.15], [0, 0.18], [-0.3, 0.15], [-0.5, 0.07]], 1.28, liscio, { at: [0, 1.155, 0], rot: [0, PI / 2, 0], c: cop });
      for (const s of [-1, 1]) for (const z of [-0.36, 0.36]) { f.tornio([[0, -0.04], [0.1, -0.04], [0.11, -0.02], [0.11, 0.02], [0.1, 0.04], [0, 0.04]], 10, 'opaco', { at: [s * 0.55, 0.11, z], rot: [0, 0, PI / 2], c: '#1a1a1a' }); f.scatola(0.04, 0.1, 0.1, 'metallo', { at: [s * 0.55, 0.19, z], r: 0 }); }
      for (const s of [-1, 1]) f.scatola(0.06, 0.09, 0.3, liscio, { at: [s * 0.63, 0.96, 0], c: '#222', r: 0.02 });
      asta(f, [-0.5, 0.98, 0.6], [0.5, 0.98, 0.6], 0.022, 'metallo');
      for (const s of [-1, 1]) asta(f, [s * 0.48, 0.98, 0.52], [s * 0.48, 0.98, 0.6], 0.016, 'metallo');
      f.scatola(0.34, 0.2, 0.01, liscio, { at: [0, 0.72, 0.51], rot: [0.097, 0, 0], c: '#e9e9e2', r: 0 });
    });
    return sca(1.4, 0.68, 0.62, { massa: 160 });
  },
  bidoncino(f) {
    const c = '#6b4a2c';
    f.lastra([[-0.23, 0.04], [0.21, 0.04], [0.28, 0.93], [-0.28, 0.93]], 0.46, liscio, { rot: [0, PI / 2, 0], c });
    f.scatola(0.52, 0.06, 0.59, liscio, { at: [0, 0.95, 0], c, r: 0.02 }); f.scatola(0.5, 0.05, 0.56, liscio, { at: [0, 1.0, 0.01], c: '#7a573a', r: 0.025 });
    asta(f, [-0.22, 1.0, -0.33], [0.22, 1.0, -0.33], 0.018, liscio, '#3a2a1a', 6);
    for (const s of [-1, 1]) { asta(f, [s * 0.2, 0.98, -0.27], [s * 0.2, 1.0, -0.33], 0.018, liscio, '#3a2a1a'); f.tornio([[0, -0.035], [0.095, -0.035], [0.1, 0], [0.095, 0.035], [0, 0.035]], 12, 'opaco', { at: [s * 0.24, 0.1, -0.24], rot: [0, 0, PI / 2], c: '#181818' }); }
    f.scatola(0.2, 0.14, 0.008, liscio, { at: [0, 0.62, 0.262], rot: [0.078, 0, 0], c: '#e6e2d4', r: 0 });
    return sca(0.27, 0.51, 0.34, { massa: 11 });
  },
  fioriera(f) {
    const c = '#d98a62';
    f.lastra([[-0.19, 0], [0.19, 0], [0.235, 0.4], [-0.235, 0.4]], 1.0, 'opaco', { rot: [0, PI / 2, 0], c });
    for (const z of [-0.225, 0.225]) f.scatola(1.08, 0.065, 0.05, 'opaco', { at: [0, 0.41, z], c, r: 0.018 });
    for (const x of [-0.52, 0.52]) f.scatola(0.05, 0.065, 0.44, 'opaco', { at: [x, 0.41, 0], c, r: 0.018 });
    f.scatola(1.0, 0.02, 0.42, 'terra', { at: [0, 0.415, 0], r: 0 });
    for (const [x, t] of [[-0.32, 'geranio'], [0, 'verde'], [0.32, 'geranio']]) cespuglio(f, [x, 0.6, 0], 0.22, 0.2, 0.2, 13, t, 0.27);
    cespuglio(f, [0.05, 0.47, 0.17], 0.42, 0.06, 0.1, 6, 'verde', 0.2);
    return sca(0.55, 0.4, 0.26, { massa: 90 });
  },
  dissuasore(f) {
    f.tornio([[0.11, 0], [0.11, 0.05], [0.08, 0.09], [0.07, 0.62], [0.085, 0.65], [0.085, 0.69], [0.055, 0.72], [0.045, 0.76], [0.072, 0.8], [0.08, 0.84], [0.065, 0.89], [0.035, 0.915], [0, 0.922]], 14, gh);
    return cil(0.09, 0.92);
  },
  tavolino_bar(f) {
    f.tornio([[0, 0.722], [0.33, 0.722], [0.34, 0.73], [0.34, 0.745], [0.33, 0.752], [0, 0.753]], 28, 'roccia', { c: '#fff6e8' });
    f.tornio([[0.34, 0.724], [0.35, 0.736], [0.34, 0.75]], 28, 'metallo', { c: '#8d8a84' });
    f.tornio([[0.055, 0.06], [0.03, 0.12], [0.025, 0.66], [0.06, 0.7], [0.12, 0.722]], 10, gh);
    for (let i = 0; i < 3; i++) f.dentro([0, 0, 0], [0, i / 3 * 2 * PI, 0], () => f.tubo([[0, 0.14, 0.02], [0, 0.07, 0.14], [0, 0.015, 0.3]], [0.028, 0.022, 0.016], 6, gh));
    // zuccheriera e portatovaglioli
    f.tornio([[0, 0.753], [0.033, 0.753], [0.035, 0.82], [0.02, 0.835], [0, 0.84]], 10, 'metallo', { at: [0.07, 0, -0.05] });
    f.scatola(0.09, 0.07, 0.04, 'metallo', { at: [-0.07, 0.79, -0.02], r: 0.008 }); f.scatola(0.075, 0.08, 0.025, 'opaco', { at: [-0.07, 0.8, -0.02], r: 0, c: '#fff' });
    return cil(0.35, 0.76, { massa: 9 });
  },
  sedia_bar(f) { sedia(f); return cil(0.25, 0.92, { massa: 4, siedi: [[0, 0.48, 0, 0]] }); },
  ombrellone(f) {
    f.tornio([[0, 0], [0.26, 0], [0.26, 0.04], [0.22, 0.07], [0.05, 0.09], [0.04, 0.25]], 14, gh);
    palo(f, 0.024, 2.38, 'legno', '#c89a66', 0, 0, 0.09);
    const n = 8, R = 1.45, y = 2.05, cima = 2.55, pt = (i, k, dy = 0) => { const a = i / n * 2 * PI; return V(Math.sin(a) * R * k, cima - (cima - y) * Math.pow(k, 1.35) + dy, Math.cos(a) * R * k); };
    for (let i = 0; i < n; i++) {
      const K = [0.03, 0.4, 0.72, 1];
      for (let j = 0; j < 3; j++) { const m = (p, q, k) => p.clone().lerp(q, 0.5).add(V(0, -0.0375 * k, 0)), a = pt(i, K[j]), b = pt(i + 1, K[j]), c = pt(i + 1, K[j + 1]), d = pt(i, K[j + 1]), e = m(a, b, K[j]), g = m(d, c, K[j + 1]);
        f.faccia([a, d, g, e], null, { mat: 'tela', uv: [[0, K[j]], [0, K[j + 1]], [0.5, K[j + 1]], [0.5, K[j]]] }); f.faccia([e, g, c, b], null, { mat: 'tela', uv: [[0.5, K[j]], [0.5, K[j + 1]], [1, K[j + 1]], [1, K[j]]] }); }
      // mantovana smerlata
      const a = pt(i, 1), b = pt(i + 1, 1), m = a.clone().lerp(b, 0.5).add(V(0, -0.0375, 0));
      for (const [p, q, u] of [[a, m, 0], [m, b, 0.5]]) f.faccia([p, p.clone().add(V(0, u ? -0.17 : -0.11, 0)), q.clone().add(V(0, u ? -0.11 : -0.17, 0)), q], null, { mat: 'tela', uv: [[u, 0.8], [u, 1], [u + 0.5, 1], [u + 0.5, 0.8]] });
      asta(f, [0, 2.38, 0], [pt(i, 0.95).x, pt(i, 0.95).y - 0.015, pt(i, 0.95).z], 0.011, 'legno', '#b08050', 4);
      asta(f, [0, 2.0, 0], [pt(i, 0.5).x, pt(i, 0.5).y - 0.02, pt(i, 0.5).z], 0.009, 'legno', '#b08050', 4);
    }
    f.tornio([[0.04, 2.55], [0.05, 2.58], [0.02, 2.61], [0.028, 2.64], [0, 2.67]], 8, 'legno', { c: '#a87848' });
    return cil(0.27, 2.6, { massa: 16 });
  },
  fontanella(f) {
    const c = '#3f5246';
    f.scatola(0.8, 0.06, 0.8, 'roccia', { at: [0, 0.03, 0.08], r: 0.02 });
    f.tornio([[0.2, 0.06], [0.2, 0.13], [0.15, 0.17], [0.13, 0.25], [0.11, 0.3], [0.105, 0.95], [0.14, 0.99], [0.14, 1.04], [0.115, 1.07], [0.12, 1.2], [0.155, 1.23], [0.16, 1.27], [0.12, 1.33], [0.06, 1.37], [0.04, 1.4], [0.055, 1.44], [0, 1.49]], 14, gh, { c });
    f.tubo([[0, 0.88, 0.09], [0, 0.93, 0.2], [0, 0.92, 0.28], [0, 0.86, 0.31]], 0.022, 8, 'metallo', { c: '#b59552' });
    f.tornio([[0.04, -0.01], [0.05, 0.005], [0.035, 0.02]], 10, 'metallo', { c: '#b59552', at: [0, 0.89, 0.105], rot: [PI / 2, 0, 0] });
    asta(f, [0, 0.86, 0.31], [0, 0.11, 0.33], 0.005, 'liscio', '#d4e8ee', 4);
    // vaschetta con griglia
    f.tornio([[0.17, 0.06], [0.2, 0.13], [0.2, 0.14], [0.165, 0.14], [0.155, 0.085], [0, 0.085]], 16, gh, { c, at: [0, 0, 0.33] });
    for (let i = -3; i <= 3; i++) asta(f, [i * 0.04, 0.12, 0.33 - Math.sqrt(0.028 - (i * 0.04) ** 2)], [i * 0.04, 0.12, 0.33 + Math.sqrt(0.028 - (i * 0.04) ** 2)], 0.006, gh, c, 4);
    return cil(0.24, 1.45);
  },
  fontana_piazza(f) {
    const c = '#f0dfbe', ott = { fase: 0.5, liscio: false, c };
    f.tornio([[1.85, 0], [1.85, 0.12], [1.62, 0.12]], 8, 'roccia', ott);
    f.tornio([[1.52, 0.12], [1.55, 0.2], [1.46, 0.25], [1.46, 0.52], [1.56, 0.56], [1.6, 0.64], [1.56, 0.68], [1.36, 0.68], [1.34, 0.62], [1.34, 0.2]], 8, 'roccia', ott);
    f.tornio([[1.34, 0.52], [0, 0.52]], 8, 'acqua', { fase: 0.5 });
    f.tornio([[0.42, 0.2], [0.42, 0.62], [0.3, 0.68], [0.18, 0.82], [0.24, 1.02], [0.15, 1.2], [0.2, 1.26], [0.45, 1.34], [0.68, 1.46], [0.72, 1.53], [0.66, 1.54], [0.6, 1.5]], 20, 'roccia', { c });
    f.tornio([[0.62, 1.51], [0, 1.515]], 20, 'acqua');
    f.tornio([[0.15, 1.5], [0.11, 1.66], [0.15, 1.82], [0.09, 1.98], [0.14, 2.03], [0.34, 2.12], [0.38, 2.19], [0.33, 2.2], [0.3, 2.17]], 16, 'roccia', { c });
    f.tornio([[0.31, 2.175], [0, 2.18]], 16, 'acqua');
    f.tornio([[0.07, 2.17], [0.05, 2.32], [0.11, 2.42], [0.1, 2.5], [0.04, 2.55], [0.05, 2.6], [0, 2.68]], 12, 'roccia', { c });
    for (const [r0, y0, r1, y1, n] of [[0.7, 1.52, 1.0, 0.52, 8], [0.36, 2.18, 0.56, 1.52, 6]]) for (let i = 0; i < n; i++) f.dentro([0, 0, 0], [0, (i + 0.3) / n * 2 * PI, 0], () => f.tubo([[0, y0, r0], [0, y0 + 0.02, r0 + (r1 - r0) * 0.35], [0, (y0 + y1) / 2 + 0.1, r0 + (r1 - r0) * 0.75], [0, y1, r1]], [0.011, 0.01, 0.008, 0.005], 4, 'liscio', { c: '#d4e8ee' }));
    return cil(1.65, 0.7);
  },
  menu_cavalletto(f) {
    const c = '#c08a58';
    for (const s of [1, -1]) f.dentro([0, 0.53, s * 0.17], [-s * 0.31, s > 0 ? 0 : PI, 0], () => {
      for (const x of [-0.31, 0.31]) f.scatola(0.055, 1.12, 0.035, 'legno', { at: [x, 0, 0], c, r: 0.01, gira: true });
      for (const y of [0.53, -0.34]) f.scatola(0.57, 0.07, 0.03, 'legno', { at: [0, y, 0], c, r: 0.008 });
      f.faccia([V(-0.285, -0.31, 0.006), V(0.285, -0.31, 0.006), V(0.285, 0.5, 0.006), V(-0.285, 0.5, 0.006)], null, { mat: 's_menu', uv: [[0, 1], [1, 1], [1, 0], [0, 0]] });
      f.faccia([V(-0.285, -0.31, -0.006), V(0.285, -0.31, -0.006), V(0.285, 0.5, -0.006), V(-0.285, 0.5, -0.006)].reverse(), 'legno', { c: '#806040' });
    });
    return sca(0.34, 0.55, 0.35, { massa: 6 });
  },
  edicola(f) {
    const c = '#2f5a41', liv = (w, h, d, y, z = 0, col = c, r = 0.02) => f.scatola(w, h, d, liscio, { at: [0, y, z], c: col, r });
    liv(2.6, 0.95, 1.7, 0.475); liv(2.66, 0.1, 1.76, 0.05, 0, '#22382c');
    liv(2.6, 1.3, 0.08, 1.6, -0.81);
    for (const x of [-1.26, 1.26]) f.scatola(0.09, 1.3, 1.7, liscio, { at: [x, 1.6, 0], c, r: 0.02 });
    liv(2.6, 0.22, 1.7, 2.35);
    liv(2.75, 0.07, 0.42, 0.98, 0.96, '#c9b48a'); // banco
    // tetto a falde
    f.dentro([0, 0, 0], [0, 0, 0], () => {
      f.tornio([[1.62, 2.46], [1.66, 2.53], [1.2, 2.74], [0.55, 2.9], [0.1, 2.96]], 4, liscio, { fase: 0.5, liscio: false, c: '#2c5240' });
      f.tornio([[0, 2.459], [1.62, 2.46]], 4, liscio, { fase: 0.5, c: '#24463a' });
    }, [1.3, 1, 0.92]);
    f.tornio([[0.08, 2.95], [0.1, 3.02], [0.03, 3.07], [0.05, 3.11], [0, 3.17]], 8, gh);
    liv(1.78, 0.3, 0.05, 2.66, 1.07, '#c9b48a', 0.012);
    f.carta([0, 2.66, 1.097], 1.7, 0.24, [0, 0, 0], 'edicola', 'atlante', { uv: [[0, 0.63], [1, 0.63], [1, 0.37], [0, 0.37]] });
    const g = (x, y, z, w, h, rot, u0 = 0, u1 = 1, v0 = 0, v1 = 1) => f.carta([x, y, z], w, h, rot, 'giornali', 'atlante', { uv: [[u0, v1], [u1, v1], [u1, v0], [u0, v0]] });
    g(0, 1.68, -0.76, 2.4, 1.1, [0, 0, 0]);
    for (let i = 0; i < 3; i++) g(-0.8 + i * 0.8, 1.11, 0.55, 0.72, 0.42, [-1.1, 0, 0], i * 0.2, i * 0.2 + 0.6, 0.25 * i % 0.5, 0.25 * i % 0.5 + 0.5);
    for (const s of [-1, 1]) { g(s * 0.72, 0.52, 0.87, 0.95, 0.74, [0, 0, 0], s > 0 ? 0 : 0.4, s > 0 ? 0.6 : 1, 0, 0.75); f.scatola(0.99, 0.03, 0.05, liscio, { at: [s * 0.72, 0.14, 0.88], c: '#c9b48a', r: 0 }); g(s * 1.32, 1.5, 0.2, 0.9, 0.9, [0, s * PI / 2, 0], 0, 0.8, 0.2, 1); }
    return sca(1.33, 1.5, 0.88);
  },
  fermata_bus(f) {
    const c = '#3d4448';
    for (const x of [-1.45, 1.45]) for (const z of [-0.65, 0.45]) palo(f, 0.035, 2.32, gh, c, x, z);
    f.lastra([[-0.82, 0], [0.82, 0], [0.55, 0.1], [0, 0.15], [-0.55, 0.1]], 3.15, liscio, { at: [0, 2.32, -0.1], rot: [0, PI / 2, 0], c: '#56605e' });
    for (const x of [-0.73, 0.73]) { f.carta([x, 1.2, -0.66], 1.38, 1.8, [0, 0, 0], null, 'vetro'); for (const y of [0.29, 2.11]) asta(f, [x - 0.69, y, -0.66], [x + 0.69, y, -0.66], 0.02, gh, c); }
    asta(f, [0, 0.29, -0.66], [0, 2.11, -0.66], 0.025, gh, c);
    f.carta([-1.45, 1.2, -0.1], 1.05, 1.8, [0, PI / 2, 0], null, 'vetro');
    for (const y of [0.29, 2.11]) asta(f, [-1.45, y, -0.65], [-1.45, y, 0.45], 0.02, gh, c);
    for (let i = 0; i < 3; i++) f.scatola(2.2, 0.03, 0.1, 'legno', { at: [0, 0.46, -0.52 + i * 0.12], c: '#d09060', r: 0.01 });
    for (const x of [-0.9, 0.9]) { asta(f, [x, 0, -0.45], [x, 0.44, -0.45], 0.028, gh, c, 6); asta(f, [x, 0.43, -0.58], [x, 0.43, -0.24], 0.022, gh, c); }
    f.lastra([[-0.32, -0.45], [0.32, -0.45], [0.32, 0.45], [-0.32, 0.45]], 0.04, gh, { at: [1.42, 1.45, -0.2], rot: [0, -PI / 2, 0], fronte: 'orario' });
    palo(f, 0.03, 2.5, 'metallo', '#bbb', 1.8, 0.5);
    f.lastra([[-0.25, -0.25], [0.25, -0.25], [0.25, 0.25], [-0.25, 0.25]], 0.03, 'metallo', { at: [1.8, 2.72, 0.5], fronte: 'bus' });
    return sca(1.5, 1.2, 0.2, { urto: { tipo: 'scatola', m: [1.55, 1.2, 0.08], c: [0, 0, -0.66] }, siedi: [[-0.6, 0.48, -0.38, 0], [0.6, 0.48, -0.38, 0]] });
  },
  bacheca(f) {
    const c = '#8a5c38';
    for (const x of [-0.82, 0.82]) f.scatola(0.09, 2.05, 0.09, 'legno', { at: [x, 1.025, 0], c, gira: true });
    f.scatola(1.56, 1.04, 0.05, 'legno', { at: [0, 1.38, 0], c: '#6a4428', r: 0.006 });
    f.carta([0, 1.38, 0.03], 1.46, 0.94, [0, 0, 0], 'manifesti', 'atlante');
    for (const [y, h] of [[0.86, 0.06], [1.9, 0.06]]) f.scatola(1.58, h, 0.08, 'legno', { at: [0, y, 0.01], c, r: 0.012 });
    f.lastra([[-0.14, 0], [0.16, 0], [0.01, 0.12]], 1.95, 'legno', { at: [0, 2.02, 0], rot: [0, -PI / 2, 0], c: '#7a4c2c' });
    return sca(0.9, 1.08, 0.08);
  },
  bancarella(f) {
    const c = '#c89868';
    for (const x of [-1.0, 1.0]) for (const z of [-0.45, 0.45]) f.scatola(0.06, 0.78, 0.06, 'legno', { at: [x, 0.39, z], c, r: 0.008 });
    f.scatola(2.2, 0.05, 1.05, 'legno', { at: [0, 0.8, 0], c });
    f.lastra([[-1.12, 0], [1.12, 0], [1.12, -0.3], [0.56, -0.35], [0, -0.3], [-0.56, -0.35], [-1.12, -0.3]], 0.012, 'opaco', { at: [0, 0.83, 0.54], c: '#2f5a3a' });
    const F = [[['#c8201c', '#e03a22'], 0.043], [['#f08a12', '#f7a01c'], 0.042], [['#e8d21c', '#f0e040'], 0.036, [1, 0.85, 1.25]], [['#7bb52a', '#a4c83a'], 0.043]];
    F.forEach(([col, r, sc], i) => cassetta(f, [-0.8 + i * 0.533, 0.9, 0.16], [0.28, 0, 0], col, r, sc));
    for (const [x, col] of [[-0.55, '#5a1f4a'], [0.55, '#2e5c1c']]) cassetta(f, [x, 0.83, -0.28], [0, 0.05, 0], [col], 0.045, [1, 0.8, 1]);
    for (const x of [-1.05, 1.05]) { palo(f, 0.02, 1.55, 'metallo', '#777', x, -0.5, 0.8); palo(f, 0.02, 1.2, 'metallo', '#777', x, 0.5, 0.8); }
    for (let i = 0; i < 8; i++) { const x0 = -1.2 + i * 0.3, x1 = x0 + 0.3, col = i % 2 ? '#f0e6d0' : '#a5302a', P = [V(x0, 2.42, -0.6), V(x1, 2.42, -0.6), V(x1, 2.03, 0.75), V(x0, 2.03, 0.75)];
      f.faccia([P[0], P[3], P[2], P[1]], 'opaco', { c: col }); f.faccia([P[0], P[1], P[2], P[3]].map(p => p.clone().add(V(0, -0.012, 0))), 'opaco', { c: col });
      for (const s of [1, -1]) f.faccia([P[3], V(x0, 1.9, 0.75), V((x0 + x1) / 2, 1.85, 0.75), P[2]].map(p => p.clone().add(V(0, 0, s * 0.004))).sort(() => 0), 'opaco', { c: col, n: Array(4).fill(V(0, 0, s)) }); f.faccia([P[2], V((x0 + x1) / 2, 1.85, 0.754), V(x1, 1.9, 0.754)], 'opaco', { c: col, n: Array(3).fill(V(0, 0, 1)) }); }
    return sca(1.15, 0.9, 0.6, { massa: 45 });
  },
  cassette_frutta(f) {
    cassetta(f, [-0.27, 0, 0], [0, 0.08, 0], ['#c8201c', '#d8301c'], 0.043);
    cassetta(f, [0.29, 0, 0.02], [0, -0.1, 0], null);
    cassetta(f, [0.28, 0.21, 0.01], [0, 0.12, 0], ['#f08a12', '#f7a01c'], 0.042);
    for (const [x, z] of [[-0.05, 0.28], [0.08, 0.3], [-0.45, 0.25]]) frutto(f, x, 0.04, z, 0.04, '#e8d21c', [1.25, 0.9, 0.95]);
    return sca(0.55, 0.22, 0.24, { massa: 14 });
  },
  segnale_stop: segnale('stop'), segnale_precedenza: segnale('prec'), segnale_divieto_accesso: segnale('divacc'), segnale_senso_unico: segnale('senso'),
  segnale_divieto_sosta: segnale('sosta'), segnale_limite_30: segnale('limite'), segnale_strisce: segnale('strisce'), segnale_parcheggio: segnale('park'),
  cartello_paese(f) {
    for (const x of [-0.6, 0.6]) palo(f, 0.035, 1.9, 'metallo', '#b9bcbe', x, -0.02);
    f.lastra([[-0.82, -0.3], [0.82, -0.3], [0.82, 0.3], [-0.82, 0.3]], 0.03, 'metallo', { at: [0, 1.62, 0.03], fronte: null, c: '#8f9294' });
    f.carta([0, 1.62, 0.047], 1.62, 0.6, [0, 0, 0], null, 's_paese');
    return sca(0.82, 0.96, 0.05);
  },
  indicazioni(f) {
    palo(f, 0.038, 3.0, gh, '#4a504c');
    f.tornio([[0.05, 3.0], [0.06, 3.04], [0, 3.12]], 10, gh);
    [[2.75, 0.06, 1], [2.45, -0.12, -1], [2.15, 0.14, 1]].forEach(([y, rot, v], i) => f.dentro([0, y, 0], [0, rot, 0], () => {
      const P = v > 0 ? [[0.03, -0.12], [0.9, -0.12], [1.05, 0], [0.9, 0.12], [0.03, 0.12]] : [[-0.03, -0.12], [-0.03, 0.12], [-0.9, 0.12], [-1.05, 0], [-0.9, -0.12]];
      f.lastra(P, 0.025, 'metallo', { c: '#9a9d9f', senzaRetro: false });
      const cx = v * 0.475;
      for (const s of [1, -1]) f.carta([cx, 0, s * 0.0145], 0.85, 0.215, [0, s > 0 ? 0 : PI, 0], null, 's_frecce', { uv: [[0, (i + 1) / 3 - 0.01], [1, (i + 1) / 3 - 0.01], [1, i / 3 + 0.01], [0, i / 3 + 0.01]] });
    }));
    return cil(0.06, 3.0);
  },
  specchio_stradale(f) {
    palo(f, 0.035, 2.3, 'metallo', '#b0b3b5', 0, -0.08);
    f.dentro([0, 2.55, 0.02], [PI / 2, 0, 0], () => {
      f.tornio([[0, -0.07], [0.3, -0.05], [0.42, -0.02], [0.43, 0.03], [0.385, 0.045]], 24, liscio, { c: '#e8601c' });
      f.tornio([[0.385, 0.045], [0.3, 0.075], [0.18, 0.1], [0, 0.11]], 24, 'metallo', { c: '#f4f8ff' });
    });
    for (let i = 0; i < 12; i += 2) f.dentro([0, 2.55, 0.058], [0, 0, i / 12 * 2 * PI], () => f.scatola(0.11, 0.035, 0.008, liscio, { at: [0, 0.405, 0], c: '#fff', r: 0 }));
    return cil(0.06, 3.0);
  },
  transenna(f) {
    const c = '#c4c8cc';
    f.tubo([[-1.05, 0.2, 0], [-1.05, 1.0, 0], [-1.0, 1.08, 0], [-0.9, 1.1, 0], [0.9, 1.1, 0], [1.0, 1.08, 0], [1.05, 1.0, 0], [1.05, 0.2, 0]], 0.022, 8, 'metallo', { c });
    asta(f, [-1.05, 0.22, 0], [1.05, 0.22, 0], 0.022, 'metallo', c, 8);
    for (let i = 1; i < 16; i++) asta(f, [-1.05 + i * 0.131, 0.22, 0], [-1.05 + i * 0.131, 1.1, 0], 0.009, 'metallo', c, 4);
    for (const x of [-0.85, 0.85]) f.tubo([[x, 0, -0.28], [x, 0.08, -0.2], [x, 0.22, 0], [x, 0.08, 0.2], [x, 0, 0.28]], 0.02, 6, 'metallo', { c });
    return sca(1.08, 0.55, 0.28, { massa: 17 });
  },
  cono(f) {
    f.scatola(0.38, 0.035, 0.38, 'opaco', { at: [0, 0.018, 0], c: '#202020', r: 0.012 });
    const C = ['#f25c0a', '#f25c0a', '#f4f4ee', '#f25c0a', '#f4f4ee', '#f25c0a', '#f25c0a'];
    [[0.145, 0.035], [0.135, 0.07], [0.105, 0.22], [0.08, 0.34], [0.063, 0.43], [0.046, 0.51], [0.028, 0.6], [0.022, 0.62]].reduce((a, b, i) => (a && f.tornio([a, b], 16, liscio, { c: C[i - 1] }), b), null);
    f.tornio([[0.022, 0.62], [0, 0.615]], 12, 'opaco', { c: '#301505' });
    return cil(0.18, 0.62, { massa: 3 });
  },
  guardrail(f) {
    const prof = [[0.0, 0.44], [0.07, 0.49], [0.07, 0.55], [0.01, 0.6], [0.07, 0.65], [0.07, 0.71], [0.0, 0.76]];
    for (let i = 0; i < prof.length - 1; i++) { const [z0, y0] = prof[i], [z1, y1] = prof[i + 1], nn = V(0, -(z1 - z0), y1 - y0).normalize();
      for (let k = 0; k < 4; k++) { const x = -2 + k; for (const s of [1, -1]) f.faccia([V(x, y0, z0 - (s < 0 ? 0.005 : 0)), V(x + 1, y0, z0 - (s < 0 ? 0.005 : 0)), V(x + 1, y1, z1 - (s < 0 ? 0.005 : 0)), V(x, y1, z1 - (s < 0 ? 0.005 : 0))], 'metallo', { c: '#aeb4b8', n: Array(4).fill(nn.clone().multiplyScalar(s)) }); } }
    for (const x of [-1.9, 0, 1.9]) { f.scatola(0.07, 0.75, 0.1, 'metallo', { at: [x, 0.375, -0.11], c: '#8d9296', r: 0.008 }); f.scatola(0.06, 0.1, 0.08, 'metallo', { at: [x, 0.6, -0.04], c: '#8d9296', r: 0 }); f.scatola(0.035, 0.06, 0.012, liscio, { at: [x + 0.2, 0.6, 0.028], c: '#e8661c', r: 0 }); }
    return sca(2, 0.4, 0.12);
  },
  palo_cemento(f) {
    f.tornio([[0.19, 0], [0.11, 8.5], [0, 8.52]], 10, 'cemento', { c: '#c9c2b4' });
    f.scatola(1.5, 0.08, 0.09, 'ruggine', { at: [0, 8.2, 0.14] }); f.scatola(1.0, 0.07, 0.08, 'ruggine', { at: [0, 7.6, 0.15] });
    for (const [x, y] of [[-0.68, 8.24], [-0.35, 8.24], [0.35, 8.24], [0.68, 8.24], [-0.44, 7.635], [0.44, 7.635]]) f.tornio([[0.012, 0], [0.012, 0.05], [0.045, 0.06], [0.025, 0.09], [0.042, 0.11], [0.02, 0.15], [0, 0.155]], 8, liscio, { at: [x, y, 0.14], c: '#7a4a2c' });
    for (const s of [-1, 1]) asta(f, [s * 0.55, 8.18, 0.14], [s * 0.05, 7.75, 0.15], 0.015, 'ruggine');
    f.scatola(0.22, 0.3, 0.11, liscio, { at: [0, 2.6, 0.2], c: '#9aa0a0' });
    asta(f, [0.05, 2.45, 0.21], [0.05, 0.0, 0.25], 0.018, liscio, '#666', 5);
    return cil(0.19, 8.5, { fili: [[-0.68, 8.37, 0.14], [-0.35, 8.37, 0.14], [0.35, 8.37, 0.14], [0.68, 8.37, 0.14]] });
  },
  idrante(f) {
    const c = '#b31b14';
    f.tornio([[0.16, 0], [0.16, 0.05], [0.11, 0.07], [0.105, 0.5], [0.135, 0.53], [0.135, 0.58], [0.11, 0.6], [0.11, 0.72], [0.13, 0.74], [0.12, 0.8], [0.07, 0.86], [0.03, 0.875], [0.03, 0.92], [0, 0.925]], 16, liscio, { c });
    for (const [rot, r, y] of [[PI / 2, 0.05, 0.62], [-PI / 2, 0.05, 0.62], [0, 0.07, 0.42]]) f.dentro([0, y, 0], [0, rot, 0], () => f.dentro([0, 0, 0.09], [PI / 2, 0, 0], () => { f.tornio([[r, 0], [r, 0.07], [r * 1.25, 0.075], [r * 1.25, 0.11], [r * 0.5, 0.12], [0, 0.122]], 12, liscio, { c }); f.tornio([[0.018, 0.12], [0.018, 0.14], [0, 0.141]], 6, 'metallo'); }));
    for (let i = 0; i < 6; i++) f.dentro([0, 0, 0], [0, i * PI / 3, 0], () => f.palla(0.014, 'metallo', { at: [0, 0.06, 0.14] }));
    return cil(0.2, 0.92);
  },
  tombino(f) {
    f.tornio([[0.36, 0], [0.345, 0.008], [0.315, 0.009]], 24, 'cemento', { c: '#8a867e' });
    const n = 24; for (let i = 0; i < n; i++) { const p = k => V(Math.sin(k / n * 2 * PI) * 0.315, 0.009, Math.cos(k / n * 2 * PI) * 0.315), uv = v => [0.5 + v.x / 0.65, 0.5 + v.z / 0.65];
      f.faccia([V(0, 0.009, 0), p(i), p(i + 1)], 'tombino', { uv: [[0.5, 0.5], uv(p(i)), uv(p(i + 1))], n: Array(3).fill(V(0, 1, 0)) }); }
    return { urto: null };
  },
  bancale(f) {
    const c = '#e8c89c';
    for (let i = 0; i < 5; i++) f.scatola(1.2, 0.022, i % 2 ? 0.1 : 0.14, 'legno', { at: [0, 0.133, -0.33 + i * 0.165], c, r: 0.004 });
    for (const x of [-0.53, 0, 0.53]) { f.scatola(0.1, 0.022, 0.8, 'legno', { at: [x, 0.11, 0], c, r: 0.004 }); for (const z of [-0.35, 0, 0.35]) f.scatola(0.13, 0.077, 0.1, 'legno', { at: [x, 0.061, z], c: '#c8a070', r: 0.006 }); f.scatola(0.11, 0.022, 0.8, 'legno', { at: [x, 0.011, 0], c, r: 0.004 }); }
    return sca(0.6, 0.072, 0.4, { massa: 22 });
  },
  tubi(f) {
    const r = 0.16;
    [[-0.66, r], [-0.33, r], [0, r], [0.33, r], [-0.495, r + 0.28], [-0.165, r + 0.28], [0.165, r + 0.28], [-0.33, r + 0.56]].forEach(([z, y], i) => f.dentro([caso(-0.1, 0.1), y, z + 0.165], [0, 0, -PI / 2], () => {
      f.tornio([[r - 0.025, -1], [r, -1], [r, 0.82], [r + 0.014, 0.84], [r + 0.014, 1], [r - 0.012, 1]], 10, liscio, { c: '#c8622a' });
      f.tornio([[r - 0.02, 1], [r - 0.025, -1]], 10, 'opaco', { c: '#4a2410' });
    }));
    for (const x of [-0.6, 0.6]) f.scatola(0.1, 0.07, 1.25, 'legno', { at: [x, -0.02 + 0.035, 0], c: '#a08060' });
    return sca(1.05, 0.4, 0.66, { massa: 45 });
  },
  altalena(f) {
    const c = '#b8322a';
    for (const x of [-1.6, 1.6]) { for (const z of [-0.8, 0.8]) f.tubo([[x * 1.08, 0, z], [x, 2.3, 0]], 0.045, 8, liscio, { c }); asta(f, [x * 1.04, 1.0, -0.45], [x * 1.04, 1.0, 0.45], 0.028, liscio, c); }
    asta(f, [-1.7, 2.3, 0], [1.7, 2.3, 0], 0.055, liscio, '#e0a81c', 10);
    for (const x of [-0.7, 0.7]) { for (const s of [-1, 1]) { asta(f, [x + s * 0.23, 2.26, 0], [x + s * 0.23, 0.48, 0], 0.008, 'metallo', '#999'); f.tornio([[0.022, -0.04], [0.022, 0.04]], 6, 'metallo', { at: [x + s * 0.23, 2.3, 0], rot: [0, 0, PI / 2] }); }
      f.scatola(0.52, 0.045, 0.2, 'opaco', { at: [x, 0.46, 0], c: '#202428', r: 0.018 }); }
    return sca(1.75, 1.15, 0.8, { siedi: [[-0.7, 0.49, 0, 0], [0.7, 0.49, 0, 0]] });
  },
  scivolo(f) {
    const c = '#2a6aa8';
    for (const x of [-0.3, 0.3]) { for (const z of [-0.25, -0.85]) asta(f, [x, 0, z], [x, 1.5, z], 0.035, liscio, c, 8);
      f.tubo([[x, 0, -1.55], [x, 1.45, -0.87], [x, 2.0, -0.8], [x, 2.05, -0.55], [x, 2.0, -0.3], [x, 1.5, -0.25]], 0.028, 7, liscio, { c }); }
    for (let i = 1; i <= 6; i++) f.scatola(0.56, 0.03, 0.11, 'metallo', { at: [0, i * 0.215, -1.55 + i * 0.1], r: 0.006 });
    f.scatola(0.66, 0.05, 0.66, 'metallo', { at: [0, 1.47, -0.55], r: 0.015 });
    const P = [[-0.23, 1.495], [0.05, 1.42], [0.45, 1.1], [0.85, 0.75], [1.25, 0.48], [1.55, 0.38], [1.95, 0.36]];
    for (let i = 0; i < P.length - 1; i++) { const [z0, y0] = P[i], [z1, y1] = P[i + 1];
      const fascia = (a, b) => { const q = [V(a[0], y0 + a[1], z0), V(b[0], y0 + b[1], z0), V(b[0], y1 + b[1], z1), V(a[0], y1 + a[1], z1)], n = q[1].clone().sub(q[0]).cross(q[3].clone().sub(q[0])).normalize(); if (n.y < 0 && a[1] === b[1]) n.negate();
        f.faccia(q, liscio, { c: '#f2b41c', n: Array(4).fill(n) }); f.faccia(q.map(v => v.clone().add(V(0, -0.012, 0))), liscio, { c: '#c89014', n: Array(4).fill(n.clone().negate()) }); };
      fascia([-0.25, 0], [0.25, 0]);
      for (const s of [-1, 1]) { f.faccia([V(s * 0.25, y0, z0), V(s * 0.29, y0 + 0.18, z0), V(s * 0.29, y1 + 0.18, z1), V(s * 0.25, y1, z1)], liscio, { c: '#f2b41c', n: Array(4).fill(V(-s, 0.2, 0).normalize()) }); f.faccia([V(s * 0.265, y0, z0), V(s * 0.305, y0 + 0.18, z0), V(s * 0.305, y1 + 0.18, z1), V(s * 0.265, y1, z1)], liscio, { c: '#d89c14', n: Array(4).fill(V(s, -0.2, 0).normalize()) });
        f.tubo([[s * 0.298, y0 + 0.18, z0], [s * 0.298, y1 + 0.18, z1]], 0.022, 6, liscio, { c: '#f2b41c', tappi: i === 0 || i === P.length - 2 }); } }
    for (const x of [-0.2, 0.2]) asta(f, [x, 0, 1.5], [x, 0.38, 1.5], 0.03, liscio, c, 8);
    return sca(0.4, 1.0, 1.75);
  },
  porta_calcio(f) {
    const c = '#f2f2ee';
    for (const x of [-1.5, 1.5]) f.tubo([[x, 0, 0], [x, 2, 0], [x, 2, -0.55], [x, 0, -1.1], [x, 0, 0]], 0.04, 8, liscio, { c });
    asta(f, [-1.5, 2, 0], [1.5, 2, 0], 0.04, liscio, c, 8); asta(f, [-1.5, 0.02, -1.1], [1.5, 0.02, -1.1], 0.03, liscio, c);
    const rete = (p) => { const w = p[0].distanceTo(p[1]), h = p[1].distanceTo(p[2]); const k = 1.3; const na = Math.ceil(w / k), nb = Math.ceil(h / k); for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) { const g = (u, v) => p[0].clone().lerp(p[1], u).lerp(p[3].clone().lerp(p[2], u), v), u1 = (i + 1) / na, v1 = (j + 1) / nb; f.faccia([g(i / na, j / nb), g(u1, j / nb), g(u1, v1), g(i / na, v1)], null, { mat: 'foglie', uv: uvQ('rete', w / na / k, h / nb / k) }); } };
    rete([V(-1.5, 2, -0.55), V(1.5, 2, -0.55), V(1.5, 0, -1.1), V(-1.5, 0, -1.1)]); rete([V(-1.5, 2, 0), V(1.5, 2, 0), V(1.5, 2, -0.55), V(-1.5, 2, -0.55)]);
    for (const x of [-1.5, 1.5]) rete([V(x, 2, 0), V(x, 2, -0.55), V(x, 0, -1.1), V(x, 0, 0)]);
    return sca(1.55, 1.02, 0.55, { massa: 55 });
  },
  muretto_secco(f) {
    let y = 0;
    f.scatola(3.9, 0.82, 0.22, 'roccia', { at: [0, 0.42, 0], c: '#6a5a44', r: 0 });
    const toni = ['#f2e4c8', '#e6d4b4', '#fbf0d8', '#d8c6a6', '#ecdcbc'];
    for (const [h, lm, sp] of [[0.28, 0.6, 0.52], [0.23, 0.52, 0.47], [0.21, 0.47, 0.43], [0.18, 0.44, 0.39]]) {
      let x = -2;
      while (x < 1.999) { let l = lm * caso(0.5, 1.5); if (2 - x - l < 0.18) l = 2 - x; const hh = h * caso(0.8, 1.22);
        f.scatola(l * 0.985, hh, sp * caso(0.85, 1.1), 'roccia', { at: [x + l / 2, y + hh / 2 - 0.008, caso(-0.025, 0.025)], rot: [caso(-0.05, 0.05), caso(-0.06, 0.06), caso(-0.05, 0.05)], r: Math.min(0.03, hh * 0.2), storto: 0.045, c: toni[caso(0, 5) | 0] });
        x += l; }
      y += h - 0.004;
    }
    // coperta: pietre di taglio
    let x = -2; while (x < 1.999) { let l = caso(0.19, 0.3); if (2 - x - l < 0.1) l = 2 - x; const hh = caso(0.17, 0.24); f.scatola(l * 0.96, hh, caso(0.38, 0.45), 'roccia', { at: [x + l / 2, y + hh / 2 - 0.02, 0], rot: [0, caso(-0.08, 0.08), caso(-0.14, 0.14)], r: 0.03, storto: 0.035, c: toni[caso(0, 5) | 0] }); x += l; }
    return sca(2, 0.56, 0.27);
  },
  muretto_intonaco(f) {
    f.scatola(4, 1.06, 0.3, 'intonaco', { at: [0, 0.53, 0], c: '#fff3df', r: 0.018 });
    f.scatola(4, 0.16, 0.33, 'intonaco', { at: [0, 0.08, 0], c: '#cbb794', r: 0.012 });
    for (let i = 0; i < 5; i++) f.scatola(0.796, 0.09, 0.4, 'roccia', { at: [-1.6 + i * 0.8, 1.11, 0], r: 0.028, c: '#f4e4c4', storto: 0.004 });
    return sca(2, 0.6, 0.2);
  },
  cancello_ferro(f) {
    for (const x of [-1.65, 1.65]) { f.scatola(0.4, 2.3, 0.4, 'intonaco', { at: [x, 1.15, 0], c: '#fff0d8', r: 0.02 }); f.scatola(0.5, 0.1, 0.5, 'roccia', { at: [x, 2.35, 0], c: '#f4e4c4', r: 0.03 }); f.tornio([[0.1, 2.4], [0.06, 2.44], [0.13, 2.52], [0.12, 2.58], [0.06, 2.64], [0, 2.66]], 8, 'roccia', { c: '#f4e4c4', at: [x, 0, 0] }); }
    const alto = x => 2.02 + 0.28 * Math.cos(x / 1.45 * PI / 2);
    for (let i = 0; i <= 18; i++) { const x = -1.35 + i * 0.15, h = alto(x); asta(f, [x, 0.08, 0], [x, h, 0], 0.012, gh, undefined, 4); f.tornio([[0.012, h], [0.03, h + 0.04], [0, h + 0.13]], 4, gh, { at: [x, 0, 0] }); }
    for (const s of [-1, 1]) {
      for (const y of [0.14, 0.75, 1.72]) f.scatola(1.4, 0.045, 0.03, gh, { at: [s * 0.72, y, 0], r: 0.008 });
      for (const x of [s * 0.035, s * 1.43]) f.scatola(0.05, x * s < 1 ? 2.3 : 2.05, 0.045, gh, { at: [x, x * s < 1 ? 1.2 : 1.07, 0], r: 0.01 });
      f.tubo(Array.from({ length: 9 }, (_, i) => [s * 0.72 + Math.cos(i / 9 * 2 * PI) * 0.0, 1.87, 0]).map((p, i) => [s * 0.72 + Math.cos(i / 9 * 2 * PI) * 0.13, 1.87 + Math.sin(i / 9 * 2 * PI) * 0.13, 0]), 0.011, 4, gh, { chiuso: true });
      f.lastra([[-0.68, -0.28], [0.68, -0.28], [0.68, 0.28], [-0.68, 0.28]], 0.01, gh, { at: [s * 0.72, 0.44, -0.02] });
    }
    return sca(1.9, 1.3, 0.25);
  },
  ringhiera(f) {
    for (const y of [0.12, 0.92]) f.scatola(2, 0.025, 0.025, gh, { at: [0, y, 0], r: 0.006 });
    f.scatola(2, 0.04, 0.06, gh, { at: [0, 1.02, 0], r: 0.015 });
    for (const x of [-0.98, 0.98]) { f.scatola(0.045, 1.02, 0.045, gh, { at: [x, 0.51, 0], r: 0.01 }); f.palla(0.038, gh, { at: [x, 1.07, 0], liv: 1 }); }
    for (let i = 1; i < 14; i++) { const x = -0.98 + i * 0.14; if (i % 2) f.tubo([[x, 0.12, 0], [x, 0.3, 0], [x, 0.42, 0.045], [x, 0.55, 0.06], [x, 0.68, 0.03], [x, 0.78, 0], [x, 1.02, 0]], 0.008, 4, gh); else { asta(f, [x, 0.12, 0], [x, 1.02, 0], 0.008, gh, undefined, 4); f.palla(0.018, gh, { at: [x, 0.52, 0], scala: [1, 1.8, 1] }); } }
    return sca(1, 0.55, 0.05);
  },
  monumento_caduti(f) {
    const c = '#efe2c6', bronzo = '#8a6a3a';
    [[2.4, 0.18], [1.9, 0.18], [1.45, 0.18]].forEach(([l, h], i) => f.scatola(l, h, l, 'roccia', { at: [0, 0.09 + i * 0.18, 0], c, r: 0.025 }));
    f.scatola(1.1, 0.18, 1.1, 'roccia', { at: [0, 0.63, 0], c, r: 0.05 });
    f.scatola(0.9, 1.05, 0.9, 'intonaco', { at: [0, 1.245, 0], c: '#f2e2c0', r: 0.02 });
    f.scatola(1.12, 0.14, 1.12, 'roccia', { at: [0, 1.84, 0], c, r: 0.05 });
    f.carta([0, 1.25, 0.456], 0.72, 0.8, [0, 0, 0], 'lapide', 'atlante');
    const k = { fase: 0.5, liscio: false, c };
    f.tornio([[0.46, 1.91], [0.44, 2.05], [0.36, 2.1], [0.26, 4.1], [0, 4.45]], 4, 'roccia', k);
    for (const r of [0, PI / 2, PI, -PI / 2]) f.dentro([0, 0, 0], [0, r, 0], () => { if (r) { f.tubo(Array.from({ length: 14 }, (_, i) => [Math.cos(i / 14 * 2 * PI) * 0.2, 1.25 + Math.sin(i / 14 * 2 * PI) * 0.2, 0.47]), 0.035, 6, 'metallo', { chiuso: true, c: bronzo }); } });
    // stella e corona di bronzo sull'obelisco
    const st = Array.from({ length: 10 }, (_, i) => { const a = PI / 2 + i * PI / 5, r = i % 2 ? 0.06 : 0.15; return [Math.cos(a) * r, Math.sin(a) * r]; });
    f.lastra(st, 0.04, 'metallo', { at: [0, 3.55, 0.215], rot: [-0.07, 0, 0], c: bronzo });
    f.tubo(Array.from({ length: 16 }, (_, i) => [Math.cos(i / 16 * 2 * PI) * 0.17, 2.6 + Math.sin(i / 16 * 2 * PI) * 0.17, 0.265]), 0.033, 6, 'metallo', { chiuso: true, c: bronzo });
    for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI; f.carta([Math.cos(a) * 0.17, 2.6 + Math.sin(a) * 0.17, 0.31], 0.16, 0.16, [0, 0, a], null, 'foglie', { uv: uvQ('verde'), n: V(0, 0.3, 1).normalize() }); }
    for (const s of [-1, 1]) { fioraVaso(f, s * 0.6, 0.6, 0.8); cespuglio(f, [s * 0.6, 0.32, 0.6], 0.13, 0.11, 0.13, 7, 'geranio', 0.19); }
    return sca(1.2, 2.2, 1.2);
  },
  luminarie(f) {
    // archi di legno bianco con rosoni e file di lampadine colorate
    const bianco = '#f4f1e6';
    const striscia = (P, w) => { for (let i = 0; i < P.length - 1; i++) { const [a, b] = [V(P[i][0], P[i][1], 0), V(P[i + 1][0], P[i + 1][1], 0)], n = V(a.y - b.y, b.x - a.x, 0).normalize().multiplyScalar(w / 2); for (const s of [1, -1]) f.faccia([a.clone().add(n), a.clone().sub(n), b.clone().sub(n), b.clone().add(n)].map(p => p.setZ(s * 0.012)), 'opaco', { c: bianco, n: Array(4).fill(V(0, 0, s)) }); } };
    const lamp = (x, y, col, d = 0.095) => f.carta([x, y, 0.03], d, d, [0, 0, 0], null, 'luce', { uv: uvL(col) });
    const fila = (P, passo, col, d) => { let resto = 0, k = 0; for (let i = 0; i < P.length - 1; i++) { const [x0, y0] = P[i], [x1, y1] = P[i + 1], l = Math.hypot(x1 - x0, y1 - y0); let t = resto; while (t < l) { lamp(x0 + (x1 - x0) * t / l, y0 + (y1 - y0) * t / l, Array.isArray(col) ? col[k++ % col.length] : col, d); t += passo; } resto = t - l; } };
    const arco = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
    for (const s of [-1, 1]) { // colonne
      const x = s * 3.5, i = s * 3.05;
      for (const xx of [x, i]) { striscia([[xx, 0], [xx, 4.0]], 0.07); fila([[xx, 0.6], [xx, 4.0]], 0.19, 'calda'); }
      for (let k = 0; k < 4; k++) { const cy = 0.95 + k * 0.82; const c = arco(s * 3.275, cy, 0.2, 0.36, 0, 2 * PI, 10); striscia(c, 0.035); fila(c, 0.2, k % 2 ? 'rossa' : 'verde'); lamp(s * 3.275, cy, 'gialla', 0.13); }
      striscia([[x, 4.0], [s * 3.275, 4.45], [i, 4.0]], 0.05); lamp(s * 3.275, 4.5, 'bianca', 0.16);
    }
    const fuori = arco(0, 4.0, 3.5, 2.3, PI, 0, 28), dentro = arco(0, 4.0, 3.05, 1.6, PI, 0, 24), mezzo = arco(0, 4.0, 3.28, 1.95, PI, 0, 26);
    for (const p of [fuori, dentro]) striscia(p, 0.07);
    fila(fuori, 0.17, 'calda'); fila(dentro, 0.17, 'calda'); fila(mezzo, 0.24, ['rossa', 'gialla', 'verde', 'blu']);
    for (let i = 0; i <= 12; i++) striscia([dentro[i * 2], fuori[Math.round(i * 28 / 12)]], 0.03);
    // merletto di archetti sotto
    for (let i = 0; i < 24; i += 3) { const a = dentro[i], b = dentro[i + 3], m = [(a[0] + b[0]) / 2 * 0.9, 4.0 + ((a[1] + b[1]) / 2 - 4) * 0.72]; const c = [a, [(a[0] + m[0]) / 2, m[1] + 0.02], m, [(b[0] + m[0]) / 2, m[1] + 0.02], b]; striscia(c, 0.025); fila(c, 0.19, 'bianca', 0.055); }
    // rosone centrale
    const R = [0, 5.25];
    for (const [r, col, p] of [[0.62, 'bianca', 0.16], [0.42, 'rossa', 0.15], [0.2, 'gialla', 0.12]]) { const c = arco(...R, r, r, 0, 2 * PI, 20); striscia(c, 0.04); fila(c, p, col); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, pt = r => [R[0] + Math.cos(a) * r, R[1] + Math.sin(a) * r]; striscia([pt(0.2), pt(0.62)], 0.025); fila([pt(0.66), pt(0.86)], 0.1, i % 2 ? 'verde' : 'blu'); }
    lamp(0, 5.25, 'bianca', 0.22);
    for (let k = 1; k <= 3; k++) { const y = 6.2 + k * 0.17; lamp(0, y, k === 3 ? 'rossa' : 'calda', 0.14 - k * 0.012); }
    striscia([[0, 5.9], [0, 6.75]], 0.035);
    return { urto: null, luce: [0, 4.6, 0], colonne: [{ x: -3.275, r: 0.26 }, { x: 3.275, r: 0.26 }] };
  },
  // ---------- dalle foto del paese ----------
  lampione_tre_lanterne(f) {
    const c = VERDE, o = { c };
    f.tornio([[0.17, 0], [0.175, 0.05], [0.16, 0.1], [0.125, 0.14], [0.115, 0.52], [0.13, 0.55], [0.13, 0.6], [0.095, 0.66], [0.08, 0.72], [0.058, 2.96], [0.082, 3.0], [0.088, 3.08], [0.07, 3.16], [0.045, 3.22], [0.036, 3.5]], 12, liscio, o);
    for (const s of [-1, 1]) {
      f.tubo([[s * 0.07, 3.09, 0], [s * 0.15, 3.05, 0], [s * 0.21, 2.96, 0], [s * 0.31, 2.92, 0], [s * 0.41, 2.96, 0], [s * 0.46, 3.05, 0], [s * 0.465, 3.2, 0]], 0.02, 6, liscio, { ...o, tappi: false });
      f.palla(0.034, liscio, { at: [s * 0.12, 3.07, 0], c });
      lanternaAperta(f, s * 0.465, 3.2, 0, 0.94, c);
    }
    lanternaAperta(f, 0, 3.52, 0, 1, c);
    return cil(0.17, 4.18, { luce: [0, 3.76, 0], luci: [[0, 3.76, 0], [-0.465, 3.43, 0], [0.465, 3.43, 0]] });
  },
  /* Piazza De Gasperi (foto 1, 2): palo d'acciaio grigio, quasi sei metri */
  lampione_due_lanterne(f) {
    const c = '#8f9799', K = 1.28;
    f.dentro([0, 0, 0], [0, 0, 0], () => {
    f.tornio([[0.15, 0], [0.15, 0.018], [0.085, 0.025], [0.08, 1.2], [0.052, 4.46], [0.06, 4.48], [0.06, 4.53], [0, 4.55]], 10, liscio, { c });
    f.scatola(0.075, 0.26, 0.02, liscio, { at: [0, 0.62, 0.078], c: '#7f8789', r: 0.004 });
    f.tubo([[-0.66, 4.33, 0], [-0.655, 4.42, 0], [-0.6, 4.475, 0], [0, 4.49, 0], [0.6, 4.475, 0], [0.655, 4.42, 0], [0.66, 4.33, 0]], 0.022, 6, liscio, { c });
    for (const s of [-1, 1]) {
      f.dentro([s * 0.66, 4.36 * (1 - 1.22), 0], [0, 0, 0], () => f.tornio([[0.105, 4.12], [0.122, 4.13], [0.115, 4.18], [0.07, 4.26], [0.035, 4.33], [0.035, 4.36], [0, 4.365]], 12, liscio, { c }), 1.22);
      f.dentro([s * 0.66, 4.36 * (1 - 1.22), 0], [0, 0, 0], () => f.tornio([[0, 3.9], [0.075, 3.905], [0.125, 3.93], [0.13, 3.96], [0.105, 4.04], [0.098, 4.13]], 12, null, { mat: 'luce', uv: uvB }), 1.22);
      f.dentro([s * 0.66, 4.36 * (1 - 1.22), 0], [0, 0, 0], () => f.tornio([[0.127, 3.925], [0.138, 3.935], [0.127, 3.95]], 12, liscio, { c }), 1.22);
    }
    }, K);
    return cil(0.12, 4.55 * K, { luce: [0, 3.9 * K, 0], luci: [[-0.66 * K, 3.9 * K, 0], [0.66 * K, 3.9 * K, 0]] });
  },
  lampione_curvo(f) {
    const c = '#aeb4b6', P = Array.from({ length: 11 }, (_, i) => [0, i * 0.6, 1.27 * Math.pow(Math.max(0, i - 1) / 9, 2.1)]);
    f.tornio([[0.17, 0], [0.17, 0.02], [0.1, 0.03]], 10, liscio, { c });
    for (let i = 0; i < 4; i++) f.dentro([0, 0, 0], [0, PI / 4 + i * PI / 2, 0], () => f.tornio([[0.016, 0.02], [0.016, 0.045], [0, 0.046]], 6, 'metallo', { at: [0, 0, 0.135], c: '#888' }));
    f.tubo(P, P.map((_, i) => 0.085 - i * 0.0042), 8, liscio, { c });
    f.scatola(0.08, 0.28, 0.02, liscio, { at: [0, 0.75, 0.083], c: '#9da3a5', r: 0.004 });
    f.tubo([[0, 5.47, 1.03], [0, 5.44, 1.2], [0, 5.36, 1.36]], 0.018, 6, liscio, { c });
    f.dentro([0, 5.3, 1.55], [0.2, 0, 0], () => {
      f.tornio([[0.24, -0.035], [0.27, -0.015], [0.262, 0.015], [0.2, 0.05], [0.1, 0.075], [0, 0.082]], 16, liscio, { c: '#8f9698' });
      f.tornio([[0, -0.05], [0.14, -0.047], [0.24, -0.034]], 16, null, { mat: 'luce', uv: uvB });
    });
    return cil(0.13, 6, { luce: [0, 5.22, 1.55] });
  },
  bidone_giallo: bidone('#e0b91e', '#e6c22a'),
  bidone_blu: bidone('#2453a4', '#2a5cb2'),
  bidone_verde: bidone('#4f7c38', '#5a8a40'),
  bidone_grigio: bidone('#474d51', '#575e62'),
  bidone_marrone: bidone('#7c3a2a', '#87412f'),
  pergola_bianca(f) {
    const c = '#f3f3ef', X = 2, Z = 1.5, H = 2.8;
    for (const x of [-1, 1]) for (const z of [-1, 1]) { const px = x * (X - 0.05), pz = z * (Z - 0.05); f.scatola(0.1, H - 0.18, 0.1, liscio, { at: [px, (H - 0.18) / 2, pz], c, r: 0.008, senza: ['y+', 'y-'] }); f.scatola(0.17, 0.012, 0.17, 'metallo', { at: [px - x * 0.035, 0.006, pz - z * 0.035], c: '#b9bbba', r: 0 }); }
    for (const z of [-1, 1]) f.scatola(2 * X, 0.18, 0.1, liscio, { at: [0, H - 0.09, z * (Z - 0.05)], c, r: 0.01 });
    for (const x of [-1, 1]) f.scatola(0.1, 0.18, 2 * Z - 0.2, liscio, { at: [x * (X - 0.05), H - 0.09, 0], c, r: 0.01, senza: ['z+', 'z-'] });
    for (let i = 1; i < 6; i++) f.scatola(0.035, 0.05, 2 * Z - 0.2, liscio, { at: [-X + 0.1 + i * (2 * X - 0.2) / 6, H - 0.075, 0], c, r: 0 });
    // telo a pacchetto: onde morbide fra una traversa e l'altra
    const col = Array.from({ length: 25 }, (_, i) => { const x = -X + 0.1 + i * (2 * X - 0.2) / 24, t = (i % 4) / 4; return [x, H - 0.03 - 0.075 * Math.sin(t * PI)]; });
    f.foglio([-1, 0, 1].map(k => col.map(([x, y]) => [x, y - (k ? 0 : 0.012), -k * (Z - 0.1)])), 0.006, 'opaco', { c: '#fffaf0', senzaBordo: true, verso: 1 });
    return { urto: null, colonne: [-1, 1].flatMap(x => [-1, 1].map(z => ({ x: x * (X - 0.05), z: z * (Z - 0.05), r: 0.09 }))) };
  },
  sedia_ocra: f => sediaPlastica(f, '#d2a031', true),
  sgabello_nero(f) {
    gambe(f, 0.2, 0.125, 0.74, NERO, [[0.24, 0.03], [0.5, 0.022]]);
    f.guscio([{ w: 0.3, d: 0.3, y: 0.715, t: 0.05 }, { w: 0.31, d: 0.31, y: 0.745, t: 0.05 }, { w: 0.3, d: 0.3, y: 0.758, t: 0.05 }, { w: 0.2, d: 0.2, y: 0.752, t: 0.05 }], liscio, { c: '#2b2d31', fondo: true });
    return cil(0.2, 0.76, { massa: 5, siedi: [[0, 0.76, 0, 0]] });
  },
  tavolo_nero(f) {
    piano(f, 0.7, 0.745, 0.028, '#2f3034');
    for (const x of [-1, 1]) for (const z of [-1, 1]) f.barra([[x * 0.29, 0.72, z * 0.29], [x * 0.325, 0, z * 0.325]], [0.045, 0.032], [0.045, 0.032], liscio, { c: NERO });
    for (let i = 0; i < 4; i++) f.dentro([0, 0, 0], [0, i * PI / 2, 0], () => f.scatola(0.56, 0.05, 0.02, liscio, { at: [0, 0.692, 0.29], c: NERO, r: 0 }));
    f.scatola(0.1, 0.075, 0.05, 'metallo', { at: [0.05, 0.785, 0.03], rot: [0, 0.4, 0], r: 0.006, c: '#9a9c9e' }); f.scatola(0.085, 0.09, 0.03, 'opaco', { at: [0.05, 0.795, 0.03], rot: [0, 0.4, 0], r: 0, c: '#ffffff' });
    return sca(0.35, 0.375, 0.35, { massa: 12 });
  },
  tavolo_alto_nero(f) {
    piano(f, 0.66, 1.06, 0.03, '#2f3034');
    gambe(f, 0.3, 0.22, 1.035, NERO, [[0.3, 0.032], [0.95, 0.06]]);
    return sca(0.33, 0.53, 0.33, { massa: 14 });
  },
  sedia_bianca: f => sediaPlastica(f, '#f4f3ee', false),
  vaso_bianco_grande(f) {
    f.tornio([[0.3, 0], [0.315, 0.015], [0.39, 0.45], [0.44, 0.84], [0.452, 0.86], [0.452, 0.9], [0.44, 0.91], [0.405, 0.91], [0.395, 0.9], [0.385, 0.8]], 24, liscio, { c: '#fbfaf5' });
    f.tornio([[0.388, 0.8], [0.2, 0.825], [0, 0.835]], 14, 'terra', { c: '#ffffff' });
    return cil(0.45, 0.9, { massa: 120, terra: 0.82 });
  },
  vaso_nero_alto(f) {
    const c = '#33383d';
    f.guscio([{ w: 0.47, d: 0.47, y: 0, t: 0.03 }, { w: 0.6, d: 0.6, y: 0.68, t: 0.035 }, { w: 0.605, d: 0.605, y: 0.695, t: 0.035 }, { w: 0.59, d: 0.59, y: 0.705, t: 0.03 }, { w: 0.53, d: 0.53, y: 0.705, t: 0.03 }, { w: 0.52, d: 0.52, y: 0.64, t: 0.03, c: '#2a2119' }], 'opaco', { c });
    // ciuffo che trabocca: cartoncini fitti al centro, poi due giri che scendono oltre il bordo
    const foglia = (a, q, y, l, giu) => { const d = Math.max(Math.abs(Math.sin(a)), Math.abs(Math.cos(a))); f.carta([Math.sin(a) * q / d, y, Math.cos(a) * q / d], l, l, [-giu + caso(-0.15, 0.15), a, caso(-0.6, 0.6)], null, 'foglie', { uv: uvQ('verde'), c: ['#8ea07a', '#a3b48c', '#7c9068'][caso(0, 3) | 0], n: V(Math.sin(a), 1.1, Math.cos(a)).normalize() }); };
    for (let i = 0; i < 16; i++) foglia(i * 2.4, 0.17 * Math.sqrt(i / 16), 0.93 - i * 0.008, caso(0.3, 0.4), 0.5);
    for (let i = 0; i < 14; i++) foglia(i / 14 * 2 * PI, 0.255, 0.77 + caso(-0.02, 0.03), caso(0.28, 0.36), 0.75);
    for (let i = 0; i < 14; i++) foglia((i + 0.5) / 14 * 2 * PI, 0.315, 0.63 + caso(-0.06, 0.03), caso(0.22, 0.32), 0.12);
    return sca(0.3, 0.36, 0.3, { massa: 80 });
  },
  vaso_cactus(f) {
    f.tornio([[0.3, 0], [0.32, 0.02], [0.42, 0.24], [0.46, 0.34], [0.49, 0.35], [0.49, 0.41], [0.42, 0.41], [0.42, 0.36]], 18, 'opaco', { c: '#b98a62' });
    f.tornio([[0.425, 0.37], [0, 0.4]], 12, 'terra');
    // pale di fico d'india: ognuna nasce in cima a quella prima
    const pala = (x, y, z, r, giro, piega, liv) => { const m = [0.75, 1, 1.28][liv % 3] * 1; f.dentro([x, y, z], [0, giro, 0], () => f.dentro([0, 0, 0], [0, 0, piega], () => {
      const c = ['#6d8a52', '#7a9a58', '#86a860'][Math.min(2, liv)];
      f.dentro([0, r * 1.22, 0], [PI / 2, 0, 0], () => f.tornio([[0, -r * 0.17], [r * 0.7, -r * 0.13], [r, 0], [r * 0.7, r * 0.13], [0, r * 0.17]], 9, liscio, { c }), [1, 1, 1.32]);
      if (liv >= 1 && caso() > 0.35) for (const k of [-0.5, 0.15, 0.6]) f.palla(0.026, 'buccia', { at: [Math.sin(k) * r, r * 1.25 + Math.cos(k) * r * 1.33, 0], scala: [0.8, 1.35, 0.8], c: k > 0.3 ? '#b8452f' : '#d08a3a' });
    })); };
    const cresci = (x, y, z, r, giro, piega, liv) => { pala(x, y, z, r, giro, piega, liv); if (liv >= 2) return; const l = r * 2.45, tx2 = -Math.sin(piega) * l, ty = Math.cos(piega) * l; for (const s of liv ? [caso() > 0.5 ? 1 : -1] : [-1, 1]) { const q = piega + s * caso(0.35, 0.6), px = tx2 - s * r * 0.42; cresci(x + Math.cos(giro) * px, y + ty - r * 0.12, z - Math.sin(giro) * px, r * caso(0.78, 0.9), giro + caso(-0.7, 0.7), q, liv + 1); } };
    for (const [x, z, g, r] of [[-0.14, 0.05, 0.3, 0.125], [0.13, 0.08, -0.5, 0.115], [0, -0.13, 1.2, 0.13]]) cresci(x, 0.36, z, r, g, caso(-0.12, 0.12), 0);
    return cil(0.48, 1.1, { massa: 90 });
  },
  ombrellone_grande(f) {
    const R = 2, cima = 3.15, orlo = 2.45, c = '#fbf6ea';
    for (const k of [0, 1]) f.scatola(1.0, 0.05, 0.09, gh, { at: [0, 0.03, 0], rot: [0, PI / 4 + k * PI / 2, 0], r: 0.01 });
    for (const x of [-1, 1]) for (const z of [-1, 1]) f.scatola(0.42, 0.05, 0.42, 'cemento_chiaro', { at: [x * 0.24, 0.08, z * 0.24], r: 0.012, c: '#d9d5cb' });
    f.tornio([[0.034, 0.05], [0.034, 3.1], [0.06, 3.12], [0.06, 3.2], [0, 3.25]], 8, liscio, { c: '#e6e6e2' }); f.tornio([[0.055, 2.0], [0.055, 2.12]], 8, liscio, { c: '#55585a' });
    for (let i = 0; i < 4; i++) f.dentro([0, 0, 0], [0, i * PI / 2, 0], () => {
      const K = [0.02, 0.35, 0.7, 1], pt = (k, t) => { const y = cima - (cima - orlo) * Math.pow(k, 1.12) - 0.075 * k * (1 - t * t) * (0.4 + 0.6 * k); return [t * R * k, y, R * k * (1 - 0.03 * (1 - t * t) * k)]; };
      f.foglio(K.map(k => [-1, -0.5, 0, 0.5, 1].map(t => pt(k, t))), 0.004, 'opaco', { c, senzaBordo: true, verso: -1, uvG: (a, b) => [b, a] });
      f.foglio([0, 0.16].map(d => [-1, -0.5, 0, 0.5, 1].map(t => { const p = pt(1, t); return [p[0], p[1] - d, p[2] + 0.004]; })), 0.004, 'opaco', { c, senzaBordo: true, verso: -1 });
      f.barra([[0, 3.05, 0.03], [0, 2.7, 0.95]], 0.022, 0.014, liscio, { c: '#d8d8d4', tappi: false }); f.barra([[0.03, 3.08, 0.03], [1.95, 2.42, 1.95]], 0.022, 0.014, liscio, { c: '#d8d8d4', tappi: false, lato: [1, 0, -1] });
      f.barra([[0.03, 2.08, 0.03], [1.0, 2.77, 1.0]], 0.022, 0.014, liscio, { c: '#d8d8d4', tappi: false, lato: [1, 0, -1] });
    });
    return { urto: { tipo: 'cilindro', r: 0.35, h: 3.2 }, massa: 0 };
  },
  catena_biancorossa(f) {
    for (const x of [-1.25, 1.25]) {
      f.tornio([[0.07, 0], [0.07, 0.012], [0.04, 0.02]], 8, 'cemento_chiaro', { at: [x, 0, 0] });
      for (let i = 0; i < 5; i++) f.tornio([[0.036, 0.015 + i * 0.175], [0.036, 0.19 + i * 0.175]], 10, liscio, { at: [x, 0, 0], c: i % 2 ? '#ece9e2' : '#c02a20' });
      f.tornio([[0.036, 0.89], [0.028, 0.912], [0, 0.922]], 10, liscio, { at: [x, 0, 0], c: '#c02a20' });
      f.tubo(Array.from({ length: 6 }, (_, i) => { const a = i / 6 * 2 * PI; return [x + Math.cos(a) * 0.045, 0.82, Math.sin(a) * 0.045]; }), 0.005, 3, 'ruggine', { chiuso: true });
    }
    const n = 23, y = x => 0.36 + 0.46 * (Math.cosh(1.5 * x / 1.21) - 1) / (Math.cosh(1.5) - 1);
    for (let i = 0; i < n; i++) { const x0 = -1.21 + i * 2.42 / n, x1 = x0 + 2.42 / n, l = Math.hypot(x1 - x0, y(x1) - y(x0)) / 2 + 0.013; f.dentro([(x0 + x1) / 2, (y(x0) + y(x1)) / 2, 0], [0, 0, Math.atan2(y(x1) - y(x0), x1 - x0)], () => f.dentro([0, 0, 0], [i % 2 ? 1.0 : -0.55, 0, 0], () => f.tubo([[-l, 0, 0], [-l * 0.6, 0.021, 0], [l * 0.6, 0.021, 0], [l, 0, 0], [l * 0.6, -0.021, 0], [-l * 0.6, -0.021, 0]], 0.0065, 3, liscio, { chiuso: true, c: '#6e5546' }))); }
    return sca(1.29, 0.46, 0.05);
  },
  recinzione_ferro(f) {
    const c = '#8f8f88';
    f.scatola(2.5, 0.44, 0.28, 'muro_pietra', { at: [0, 0.22, 0], r: 0, c: '#ffeed2', senza: ['y+', 'y-'] });
    f.scatola(2.5, 0.07, 0.34, 'cemento_chiaro', { at: [0, 0.465, 0], r: 0.012, c: '#efe7d6' });
    for (const x of [-1.25, 1.25]) f.scatola(0.045, 1.24, 0.045, liscio, { at: [x * 0.982, 1.1, 0], c, r: 0 });
    for (const y of [0.64, 1.5]) f.scatola(2.5, 0.04, 0.014, liscio, { at: [0, y, 0], c, r: 0 });
    for (let i = 0; i < 20; i++) { const x = -1.25 + (i + 0.5) * 0.125; f.tubo([[x, 0.55, 0], [x, 1.62, 0], [x, 1.7, 0]], [0.0125, 0.0125, 0.001], 4, liscio, { c, tappi: false }); }
    return sca(1.25, 0.85, 0.17);
  },
  recinzione_verde(f) {
    const c = '#6b9676', p = '#3a6b4c';
    f.scatola(2.5, 0.14, 0.2, 'cemento_chiaro', { at: [0, 0.07, 0], c: '#d8d2c4', r: 0.012 });
    for (const x of [-1.22, 1.22]) { f.scatola(0.055, 1.88, 0.055, liscio, { at: [x, 1.06, 0], c: p, r: 0 }); f.scatola(0.065, 0.012, 0.065, liscio, { at: [x, 2.0, 0], c: p, r: 0 }); }
    for (let i = 1; i < 27; i++) f.scatola(0.013, 1.74, 0.024, liscio, { at: [-1.22 + i * 2.44 / 27, 1.07, 0], c, r: 0, senza: ['y+', 'y-'] });
    for (const y of [0.2, 0.63, 1.07, 1.5, 1.94]) f.scatola(2.44, y > 0.3 && y < 1.8 ? 0.008 : 0.03, 0.02, liscio, { at: [0, y, 0], c, r: 0 });
    return sca(1.25, 1, 0.06);
  },
  cancello_grande(f) {
    const c = '#c9c8bd';
    for (const x of [-1.94, 1.94]) { f.scatola(0.12, 2.2, 0.12, liscio, { at: [x, 1.1, 0], c, r: 0.008 }); f.scatola(0.14, 0.02, 0.14, liscio, { at: [x, 2.21, 0], c, r: 0 }); }
    for (const s of [-1, 1]) f.dentro([s * 0.94, 0, 0], [0, 0, 0], () => {
      const L = 1.84;
      for (const [y, h] of [[0.12, 0.07], [0.72, 0.06], [1.5, 0.04], [2.06, 0.07]]) f.scatola(L, h, 0.05, liscio, { at: [0, y, 0], c, r: 0 });
      for (const x of [-1, 1]) f.scatola(0.06, 2.01, 0.052, liscio, { at: [x * (L / 2 - 0.03), 1.09, 0], c, r: 0.006 });
      f.scatola(L - 0.1, 0.54, 0.012, liscio, { at: [0, 0.42, 0], c: '#bfbeb2', r: 0 });
      f.barra([[-L / 2 + 0.06, 0.16, 0.012], [L / 2 - 0.06, 0.68, 0.012]], 0.03, 0.012, liscio, { c, lato: [0, 1, 0], tappi: false });
      for (let i = 1; i < 14; i++) f.scatola(0.02, 1.32, 0.02, liscio, { at: [-L / 2 + 0.03 + i * (L - 0.06) / 14, 1.39, 0], c, r: 0, senza: ['y+', 'y-'] });
      for (const y of [0.35, 1.8]) f.tornio([[0.022, -0.06], [0.022, 0.06]], 6, 'metallo', { at: [s * 0.935, y, 0.03], c: '#8a8a86' });
    });
    f.scatola(0.13, 0.2, 0.075, liscio, { at: [0.06, 1.08, 0], c: '#8d8f8c', r: 0.006 });
    f.tubo([[0.09, 1.1, 0.03], [0.09, 1.1, 0.075], [0.0, 1.1, 0.08]], 0.009, 5, 'metallo'); f.tubo([[0.09, 1.1, -0.03], [0.09, 1.1, -0.075], [0.0, 1.1, -0.08]], 0.009, 5, 'metallo');
    asta(f, [-0.06, 0.02, 0.035], [-0.06, 0.6, 0.035], 0.01, 'metallo', '#8a8a86', 5);
    return sca(2, 1.1, 0.08);
  },
  cabina_elettrica(f) {
    const c = '#f7f5ee', L = 5, P = 2.6, H = 2.72;
    f.scatola(L - 0.12, H, P - 0.12, 'intonaco', { at: [0, H / 2, 0], c, r: 0.012, senza: ['y+', 'y-'] });
    f.scatola(L - 0.08, 0.16, P - 0.08, 'cemento_chiaro', { at: [0, 0.08, 0], c: '#c9c3b6', r: 0.01 });
    f.scatola(L, 0.14, P, 'cemento_chiaro', { at: [0, H + 0.07, 0], c: '#e4e0d6', r: 0.015 });
    f.scatola(L - 0.3, 0.04, P - 0.3, 'opaco', { at: [0, H + 0.15, 0], c: '#6a6a66', r: 0 });
    const z = P / 2 - 0.06;
    for (const x of [-0.85, 1.35]) {
      f.lastra([[-0.7, 0.1], [0.7, 0.1], [0.7, 2.36], [-0.7, 2.36]], 0.03, liscio, { at: [x, 0, z + 0.005], c: '#8f8c83', senzaRetro: true });
      f.carta([x, 1.23, z + 0.022], 1.32, 2.18, [0, 0, 0], 'porta_cabina', 'atlante');
      f.scatola(0.012, 2.16, 0.03, liscio, { at: [x, 1.23, z + 0.022], c: '#a19e95', r: 0 }); f.scatola(0.035, 0.14, 0.05, 'metallo', { at: [x + 0.05, 1.18, z + 0.04], c: '#8a8a86', r: 0.006 });
      f.scatola(1.5, 0.035, 0.09, 'cemento_chiaro', { at: [x, 2.41, z + 0.03], c: '#e4e0d6', r: 0 });
    }
    f.scatola(0.2, 0.24, 0.03, liscio, { at: [0.25, 1.98, z + 0.012], c: '#9aa3a8', r: 0.005 }); f.scatola(0.3, 0.2, 0.02, liscio, { at: [-2.1, 1.9, z + 0.01], c: '#e6e2d0', r: 0 });
    for (const x of [-1.3, 0.4]) { f.tornio([[0.12, H + 0.14], [0.12, H + 0.22], [0.17, H + 0.26], [0.18, H + 0.34], [0.12, H + 0.42], [0, H + 0.45]], 10, 'metallo', { at: [x, 0, -0.3], c: '#7f8486' }); }
    f.tubo([[-2.2, 0.3, z + 0.035], [-2.2, H - 0.05, z + 0.035]], 0.022, 6, liscio, { c: '#b9b9b2' });
    for (const s of [-1, 1]) { f.dentro([s * (L / 2 - 0.062), 1.0, 0], [0, s * PI / 2, 0], () => { f.scatola(0.8, 0.5, 0.02, liscio, { c: '#a9a69d', r: 0, at: [0, 0.9, 0.006] }); for (let i = 0; i < 6; i++) f.scatola(0.72, 0.012, 0.03, liscio, { at: [0, 0.71 + i * 0.076, 0.02], rot: [0.5, 0, 0], c: '#c4c1b8', r: 0 }); }); }
    return sca(2.47, 1.45, 1.27);
  },
  cartellone(f) {
    const y0 = 2.0, W = 4, H = 3, c = '#868c8e';
    for (const x of [-1.25, 1.25]) { f.scatola(0.14, y0 + H - 0.2, 0.14, liscio, { at: [x, (y0 + H - 0.2) / 2, -0.13], c, r: 0.008 }); f.scatola(0.45, 0.12, 0.45, 'cemento_chiaro', { at: [x, 0.05, -0.13], r: 0.015, c: '#d8d2c4' }); f.barra([[x, 1.9, -0.2], [x, 0.05, -0.85]], 0.06, 0.06, liscio, { c }); f.scatola(0.32, 0.1, 0.32, 'cemento_chiaro', { at: [x, 0.04, -0.85], r: 0.012, c: '#d8d2c4' }); }
    f.scatola(W, H, 0.05, liscio, { at: [0, y0 + H / 2, 0], c: '#c3c6c6', r: 0 });
    for (const y of [0.35, 1.5, 2.65]) f.scatola(W - 0.1, 0.07, 0.05, liscio, { at: [0, y0 + y, -0.05], c, r: 0 });
    f.carta([0, y0 + H / 2, 0.028], W - 0.14, H - 0.14, [0, 0, 0], 'gravina', 'atlante');
    for (const s of [-1, 1]) { f.scatola(W + 0.02, 0.07, 0.09, liscio, { at: [0, y0 + H / 2 + s * (H / 2 - 0.035), 0.005], c: '#b4b8b9', r: 0 }); f.scatola(0.07, H, 0.09, liscio, { at: [s * (W / 2 - 0.035), y0 + H / 2, 0.005], c: '#b4b8b9', r: 0 }); }
    return { urto: { tipo: 'scatola', m: [1.35, 2.5, 0.2] }, colonne: [{ x: -1.25, z: -0.13, r: 0.12 }, { x: 1.25, z: -0.13, r: 0.12 }] };
  },
  distributore_bibite(f) {
    f.scatola(0.86, 1.8, 0.76, liscio, { at: [0, 0.94, 0], c: '#f2f3f2', r: 0.02 });
    f.scatola(0.8, 0.06, 0.7, 'opaco', { at: [0, 0.03, 0], c: '#2a2c2e', r: 0 });
    f.scatola(0.84, 1.72, 0.03, liscio, { at: [0, 0.95, 0.385], c: '#eceeed', r: 0.01 });
    f.carta([0, 0.95, 0.4015], 0.81, 1.69, [0, 0, 0], 'bibite', 'atlante');
    for (const [x, y, w, h] of [[0, 1.605, 0.41, 0.016], [0, 0.895, 0.41, 0.016], [-0.2, 1.25, 0.016, 0.72], [0.2, 1.25, 0.016, 0.72]]) f.scatola(w, h, 0.024, liscio, { at: [x, y, 0.405], c: '#b9bdbe', r: 0 });
    f.scatola(0.36, 0.014, 0.05, liscio, { at: [0, 0.315, 0.415], c: '#9ea3a5', r: 0 }); f.scatola(0.028, 0.27, 0.035, liscio, { at: [-0.342, 0.54, 0.415], c: '#26292b', r: 0.008 }); f.scatola(0.13, 0.11, 0.03, liscio, { at: [0.12, 0.742, 0.413], c: '#1d2022', r: 0.008 });
    return sca(0.43, 0.93, 0.4, { massa: 0 });
  },
  aiuola_rossa(f) {
    const R = 2.36, K = [0, 0.3, 0.58, 0.82, 1], n = 24, r = (i, k) => 1 + 0.03 * Math.sin(i * 2.1) * K[k], alt = (i, k) => k === 0 ? 0.5 : 0.5 * Math.pow(Math.cos(K[k] * PI / 2), 0.8) + 0.05 + 0.028 * Math.sin(i * 1.7 + k * 2.3) - 0.05 * (k === 4 ? 0.4 : 0.6);
    const P = (i, k) => { const a = (i % n) / n * 2 * PI, q = R * K[k] * r(i % n, k); return V(Math.sin(a) * q, alt(i % n, k), Math.cos(a) * q); };
    const N = (i, k) => { if (k === 0) return V(0, 1, 0); const a = P(i + 1, k).sub(P(i + n - 1, k)), b = P(i, Math.min(4, k + 1)).sub(P(i, k - 1)), m = a.cross(b).normalize(); return m.y < 0 ? m.negate() : m; }, m = 1.1;
    for (let k = 0; k < 4; k++) for (let i = 0; i < n; i++) { const q = k ? [[i, k], [i + 1, k], [i + 1, k + 1], [i, k + 1]] : [[0, 0], [i + 1, 1], [i, 1]]; f.faccia(q.map(v => P(...v)), 'terra_rossa', { n: q.map(v => N(...v)), c: '#f8e8d8' }); }
    for (let i = 0; i < 34; i++) { const a = i / 34 * 2 * PI, q = 2.4 + caso(-0.03, 0.02), w = caso(0.2, 0.27); f.palla(1, 'pietra_chiara', { at: [Math.sin(a) * q, caso(0.04, 0.09), Math.cos(a) * q], rot: [caso(-0.2, 0.2), a + caso(-0.25, 0.25), caso(-0.2, 0.2)], scala: [w, caso(0.12, 0.19), caso(0.11, 0.15)], c: ['#fff3dd', '#f3e6cc', '#e8dcc4', '#fffaf0'][i % 4] }); }
    for (let i = 0; i < 12; i++) { const a = caso(0, 6.28), k = caso(0.5, 1.95); f.palla(1, 'pietra_chiara', { at: [Math.sin(a) * k, 0.5 * Math.pow(Math.cos(k / R * PI / 2), 0.8) + 0.02, Math.cos(a) * k], rot: [0, a * 3, 0], scala: [caso(0.04, 0.09), caso(0.03, 0.05), caso(0.04, 0.07)], c: '#e6d6ba' }); }
    return cil(2.5, 0.35, { terra: 0.48 });
  },
  albero_vaso(f) {
    const c = '#f3eee2', L = 1.3, H = 0.58;
    for (let i = 0; i < 4; i++) f.dentro([0, 0, 0], [0, i * PI / 2, 0], () => { f.scatola(L - 0.14, H - 0.08, 0.12, 'cemento_chiaro', { at: [0.02, (H - 0.08) / 2, L / 2 - 0.08], c, r: 0.01, senza: ['y+', 'y-'] }); f.scatola(L - 0.16, 0.09, 0.17, 'pietra_chiara', { at: [0.08, H - 0.045, L / 2 - 0.085], c: '#fff6e6', r: 0.014, senza: ['x+'] }); });
    f.scatola(L - 0.2, 0.05, L - 0.2, 'terra', { at: [0, 0.46, 0], c: '#ffffff', r: 0, senza: ['y-', 'x+', 'x-', 'z+', 'z-'] });
    for (let i = 0; i < 7; i++) f.palla(1, 'terra', { at: [caso(-0.42, 0.42), 0.485, caso(-0.42, 0.42)], scala: [caso(0.06, 0.12), 0.035, caso(0.05, 0.1)], c: '#fff' });
    return sca(0.65, 0.29, 0.65, { terra: 0.485, siedi: [[0, 0.58, 0.56, 0], [0, 0.58, -0.56, 3.142]] });
  },
  panca_pietra_lunga(f) {
    const c = '#f6ecd6';
    for (let i = 0; i < 3; i++) { const x = -1 + i; f.scatola(0.985, 0.345, 0.4, 'pietra_chiara', { at: [x, 0.172, -0.01], c: ['#eadfc8', '#e4d9c1', '#eee3cd'][i], r: 0.012, senza: ['y+', 'y-'], storto: 0.004 }); f.scatola(0.994, 0.11, 0.5, 'pietra_chiara', { at: [x, 0.395, 0], c: [c, '#fff5e0', '#f1e6cf'][i], r: 0.022, storto: 0.003 }); }
    return sca(1.5, 0.225, 0.25, { siedi: [[-1.1, 0.45, 0.06, 0], [-0.35, 0.45, 0.06, 0], [0.4, 0.45, 0.06, 0], [1.1, 0.45, 0.06, 0]] });
  },
  palo_luce_legno(f) {
    f.tornio([[0.15, 0], [0.142, 0.6], [0.085, 7.96], [0.07, 8.0], [0, 8.03]], 10, 'legno_grigio', { c: '#c9bba8' });
    for (const y of [2.4, 7.55]) f.tornio([[0.03 + 0.142 - y * 0.0076, y], [0.03 + 0.142 - y * 0.0076, y + 0.05]].map(([r, q]) => [r - 0.022, q]), 10, 'ruggine', {});
    for (const [y, s] of [[7.72, 1], [7.45, -1]]) { asta(f, [0, y, 0], [s * 0.2, y, 0], 0.012, 'ruggine'); asta(f, [s * 0.2, y, 0], [s * 0.2, y + 0.07, 0], 0.01, 'ruggine'); f.tornio([[0.02, 0], [0.042, 0.02], [0.025, 0.05], [0.038, 0.07], [0.018, 0.11], [0, 0.115]], 8, liscio, { at: [s * 0.2, y + 0.05, 0], c: '#efeee8' }); }
    f.scatola(0.16, 0.2, 0.012, liscio, { at: [0, 2.05, 0.133], c: '#d9d6cb', r: 0 });
    return cil(0.16, 8, { fili: [[0.2, 7.88, 0], [-0.2, 7.61, 0]] });
  },
  centralina(f) {
    const c = '#a7acab';
    f.scatola(0.86, 0.12, 0.46, 'cemento_chiaro', { at: [0, 0.06, 0], c: '#d2ccbe', r: 0.012 });
    f.scatola(0.8, 1.1, 0.4, liscio, { at: [0, 0.67, 0], c, r: 0.012 });
    f.guscio([{ w: 0.84, d: 0.44, y: 1.21, t: 0.02 }, { w: 0.84, d: 0.44, y: 1.245, t: 0.02 }, { w: 0.6, d: 0.2, y: 1.3, t: 0.02 }], liscio, { c: '#969b9a', fondo: true });
    f.carta([0, 0.67, 0.204], 0.74, 1.04, [0, 0, 0], 'porta_cabina', 'atlante', { c: '#dfe6e6' });
    f.scatola(0.03, 0.12, 0.035, liscio, { at: [0.04, 0.68, 0.215], c: '#3a3d3e', r: 0.006 });
    for (const x of [-0.375, 0.375]) for (const y of [0.3, 1.02]) f.tornio([[0.01, -0.04], [0.01, 0.04]], 6, 'metallo', { at: [x, y, 0.207] });
    return sca(0.42, 0.65, 0.22);
  },
};
