import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';

// =========================================================
// Spiegelnder Boden + weiche Kontaktschatten
//  - Reflector       : echte planare Spiegelung des Autos (gedimmt)
//  - Tint-Plane      : dunkle, halbtransparente Tönung für edlen Look
//  - Shadow-Catcher  : empfängt echte Schatten vom Key-Light
//  - Contact-Shadow  : weicher radialer Verlauf direkt unter dem Auto
// =========================================================
export function setupGround(scene, renderer) {
  const group = new THREE.Group();
  group.name = 'ground';

  const SIZE = 60;

  // --- 1) Spiegelnder Boden ---------------------------------
  const reflector = new Reflector(new THREE.PlaneGeometry(SIZE, SIZE), {
    color: 0x141619,                                   // dimmt die Spiegelung ab
    textureWidth: 1024 * Math.min(window.devicePixelRatio, 2),
    textureHeight: 1024 * Math.min(window.devicePixelRatio, 2),
    clipBias: 0.003,
  });
  reflector.rotation.x = -Math.PI / 2;
  reflector.position.y = 0;
  group.add(reflector);

  // --- 2) Tönung über dem Spiegel (subtile Reflexion) -------
  const tint = new THREE.Mesh(
    new THREE.PlaneGeometry(SIZE, SIZE),
    new THREE.MeshBasicMaterial({
      color: 0x0a0a0a,
      transparent: true,
      opacity: 0.55, // höher = matter / weniger Spiegelung
      depthWrite: false,
    })
  );
  tint.rotation.x = -Math.PI / 2;
  tint.position.y = 0.001;
  group.add(tint);

  // --- 3) Schatten-Fänger (echte Schatten) ------------------
  const shadowCatcher = new THREE.Mesh(
    new THREE.PlaneGeometry(SIZE, SIZE),
    new THREE.ShadowMaterial({ opacity: 0.45 })
  );
  shadowCatcher.rotation.x = -Math.PI / 2;
  shadowCatcher.position.y = 0.002;
  shadowCatcher.receiveShadow = true;
  group.add(shadowCatcher);

  // --- 4) Weicher Kontaktschatten (radialer Verlauf) --------
  const contact = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      map: makeRadialShadowTexture(),
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    })
  );
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = 0.003;
  group.add(contact);

  scene.add(group);

  // Kontaktschatten an die Auto-Grundfläche anpassen
  function fitContactShadow(boundingBox) {
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    boundingBox.getSize(size);
    boundingBox.getCenter(center);
    const w = size.x * 1.6;
    const d = size.z * 1.9;
    contact.scale.set(w, d, 1);
    contact.position.x = center.x;
    contact.position.z = center.z;
  }

  return { group, reflector, fitContactShadow };
}

// Erzeugt eine weiche radiale Schatten-Textur (dunkle Mitte → transparent außen)
function makeRadialShadowTexture() {
  const s = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = s;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0.0, 'rgba(0,0,0,0.65)');
  g.addColorStop(0.35, 'rgba(0,0,0,0.35)');
  g.addColorStop(0.7, 'rgba(0,0,0,0.08)');
  g.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
