// La targa col marchio della palestra Invictus, sul muro accanto alle porte di Via Settembrini.
import * as THREE from 'three'; import { tela } from './porte-masseria.js'; import { caratteriInsegne } from './scritte-dentro.js'; import { logoInvictus } from './logo-invictus.js';
/** il punto sul filo del muro (casa 928, lato di Via Settembrini, a 65 cm dallo spigolo) e verso dove guarda. Non si parte dalla "p" dell'attivita': quella e' un metro davanti alla porta, e la targa restava per aria */ const P = { x: -173.721, z: -256.610, r: 1.5422 }, LATO = .86, ALTO = 2.02;
export async function creaTargaInvictus(G) {
  await caratteriInsegne(); const { x, z } = P, g = new THREE.Group(), via = [], t = o => (via.push(o), o); g.name = 'targa_invictus'; g.position.set(x, G.T.altezza(x + 1, z) + ALTO, z); g.rotation.y = P.r;
  const lastra = new THREE.Mesh(t(new THREE.BoxGeometry(LATO, LATO, .05)), t(new THREE.MeshStandardMaterial({ color: '#17181a', roughness: .5 }))), segno = new THREE.Mesh(t(new THREE.PlaneGeometry(LATO - .02, LATO - .02)), t(new THREE.MeshStandardMaterial({ map: t(tela(1024, 1024, (k, w, h) => { k.fillStyle = '#17181a'; k.fillRect(0, 0, w, h); logoInvictus(k, w / 2, h / 2, w * .92); })), roughness: .55 })));
  lastra.position.z = .02; lastra.castShadow = lastra.receiveShadow = true; segno.position.z = .047; segno.receiveShadow = true; g.add(lastra, segno); G.scena.add(g);
  return { g, aggiorna() { g.visible = Math.hypot(P.x - G.fuoco.x, P.z - G.fuoco.z) < 120; }, via() { g.removeFromParent(); via.forEach(o => o.dispose()); } };
}
