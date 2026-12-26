// Disegno: qualita, telecamera, ombre, risoluzione che si adatta da sola, effetti (solo in alta).
import * as THREE from 'three';
// Contrasto come nelle foto vere del paese (misurato su 30 confronti: neri piu' fondi, bianchi che splendono). Solo di giorno: con l'esposizione alta della sera si spegne da solo
{ const K = THREE.ShaderChunk, F = K.tonemapping_pars_fragment, a = F.indexOf('vec3 ACESFilmicToneMapping'), b = F.indexOf('return saturate( color );', a); if (a > 0 && b > 0 && !F.includes('uso_foto')) K.tonemapping_pars_fragment = F.slice(0, b) + `/* uso_foto */ color=saturate(color); { vec3 g=pow(color,vec3(.4545)),h=pow(clamp((g-.045)/.86,0.,1.),vec3(1.3)); g=mix(g,h,.58*smoothstep(1.32,1.1,toneMappingExposure)); color=pow(g,vec3(2.2)); }
	` + F.slice(b); }
export const QUALITA = {
  bassa: { nome: 'bassa', texture: 256, aniso: 2, dettaglio: false, suolo: 200, case: 62, solidi: 90, alberi: 150, lontano: 700, moduli: 14000, piante: 9000, viti: 90, oggetti: 2500, ombre: 1024, raggioOmbre: 32, ombreMedie: false, pixel: 1, pixelMax: 1.5, pedoni: 12, auto: 8, luci: 2, effetti: false },
  media: { nome: 'media', texture: 512, aniso: 4, dettaglio: false, suolo: 320, case: 95, solidi: 110, alberi: 280, lontano: 1100, moduli: 26000, piante: 20000, viti: 170, oggetti: 4000, ombre: 2048, raggioOmbre: 46, ombreMedie: false, pixel: 1.35, pixelMax: 2, pedoni: 22, auto: 14, luci: 4, effetti: false },
  alta: { nome: 'alta', texture: 1024, aniso: 8, dettaglio: true, suolo: 440, case: 135, solidi: 130, alberi: 480, lontano: 1800, moduli: 40000, piante: 40000, viti: 300, oggetti: 6000, ombre: 4096, raggioOmbre: 72, ombreMedie: true, pixel: 2, pedoni: 45, auto: 26, luci: 6, effetti: true }
};
/** telefono o tavoletta? (gli iPad si presentano come Mac, ma hanno il tocco) */
export const telefono = () => /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && (Math.min(screen.width, screen.height) < 900 || /Macintosh/.test(navigator.userAgent)));
export function qualitaConsigliata() {
  const tel = telefono(); let gpu = '';
  try { const g = document.createElement('canvas').getContext('webgl2'), e = g.getExtension('WEBGL_debug_renderer_info'); gpu = String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)); g.getExtension('WEBGL_lose_context')?.loseContext(); } catch { }
  const mem = navigator.deviceMemory || (tel ? 4 : 8); if (/swiftshader|llvmpipe|software/i.test(gpu)) return 'bassa'; if (tel) return mem >= 6 || /Apple GPU|Adreno \(TM\) [78]|Mali-G[67]1[05]|Xclipse/i.test(gpu) ? 'media' : 'bassa'; return /RTX|GTX|Radeon (RX|Pro)|Apple M\d|Arc/i.test(gpu) ? 'alta' : 'media';
}
export function creaRenderer(tela, q) {
  const r = new THREE.WebGLRenderer({ canvas: tela, antialias: !q.effetti, powerPreference: 'high-performance', preserveDrawingBuffer: !!q.foto }); r.shadowMap.enabled = true; r.shadowMap.type = q.nome === 'bassa' ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.outputColorSpace = THREE.SRGBColorSpace; r.info.autoReset = false; return r;
}
