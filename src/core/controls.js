import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// =========================================================
// OrbitControls (gedämpft) + Idle-Auto-Rotate
//  - Drehen / Zoomen / leichtes Schwenken per Maus & Touch
//  - sanftes Auto-Rotate im Idle
//  - stoppt bei Interaktion, startet nach IDLE_DELAY wieder
// =========================================================
export function setupControls(camera, domElement, target) {
  const controls = new OrbitControls(camera, domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.rotateSpeed = 0.6;
  controls.zoomSpeed = 0.8;
  controls.panSpeed = 0.5;

  // leichtes Schwenken erlauben, aber begrenzt halten
  controls.enablePan = true;
  controls.screenSpacePanning = false;

  // Auto-Rotate
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.6;

  // sinnvolle Grenzen
  controls.minDistance = 4;
  controls.maxDistance = 22;
  controls.minPolarAngle = 0.15;
  controls.maxPolarAngle = Math.PI / 2 - 0.02; // nicht unter den Boden schauen

  if (target) controls.target.copy(target);
  controls.update();

  const IDLE_DELAY = 4000; // ms bis Auto-Rotate nach Interaktion wieder startet
  let idleTimer = null;

  controls.addEventListener('start', () => {
    controls.autoRotate = false;
    if (idleTimer) clearTimeout(idleTimer);
  });

  controls.addEventListener('end', () => {
    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = setTimeout(() => { controls.autoRotate = true; }, IDLE_DELAY);
  });

  // während der Intro-Animation deaktivieren wir Auto-Rotate von außen
  function setAutoRotate(v) { controls.autoRotate = v; }

  return { controls, setAutoRotate };
}
