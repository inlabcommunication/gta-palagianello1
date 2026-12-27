// La targa col marchio della palestra Invictus, sul muro accanto alle porte di Via Settembrini.
import * as THREE from 'three'; import { tela } from './porte-masseria.js'; import { caratteriInsegne } from './scritte-dentro.js'; import { logoInvictus } from './logo-invictus.js';
/** il centro delle porte e verso dove guarda il muro (vedi attivita-dati.js) */ const P = { x: -172.7, z: -259.1, r: 1.542 }, LATO = .86, DI_FIANCO = -2.5, ALTO = 2.02;
export async function creaTargaInvictus(G) {
  await caratteriInsegne(); const x = P.x + Math.cos(P.r) * DI_FIANCO, z = P.z - Math.sin(P.r) * DI_FIANCO, g = new THREE.Group(), via = [], t = o => (via.push(o), o); g.name = 'targa_invictus'; g.position.set(x, G.T.altezza(x + .4, z) + ALTO, z); g.rotation.y = P.r;
  const lastra = new THREE.Mesh(t(new THREE.BoxGeometry(LATO, LATO, .05)), t(new THREE.MeshStandardMaterial({ color: '#17181a', roughness: .5 }))), segno = new THREE.Mesh(t(new THREE.PlaneGeometry(LATO - .02, LATO - .02)), t(new THREE.MeshStandardMaterial({ map: t(tela(1024, 1024, (k, w, h) => { k.fillStyle = '#17181a'; k.fillRect(0, 0, w, h); logoInvictus(k, w / 2, h / 2, w * .92); })), roughness: .55 })));
  lastra.position.z = .05; lastra.castShadow = lastra.receiveShadow = true; segno.position.z = .077; segno.receiveShadow = true; g.add(lastra, segno); G.scena.add(g);
  return { g, aggiorna() { g.visible = Math.hypot(P.x - G.fuoco.x, P.z - G.fuoco.z) < 120; }, via() { g.removeFromParent(); via.forEach(o => o.dispose()); } };
}
