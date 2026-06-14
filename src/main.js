import * as THREE from 'three';
import { createScene } from './core/scene.js';
import { setupBackground } from './core/background.js';
import { setupLights } from './core/lights.js';
import { setupGround } from './core/ground.js';
import { setupEnvironment } from './core/environment.js';
import { loadCarModel } from './core/model.js';
import { setupPostFX } from './core/postfx.js';
import { setupScrollCamera } from './core/scrollCamera.js';
import { setupUI } from './ui/ui.js';
import { setupReveal, setupScrollProgressBar } from './ui/reveal.js';

// =========================================================
// Einstiegspunkt — Scrollytelling-Showcase
//  - Fixiertes 3D-Canvas im Hintergrund
//  - Beim Laden: cineastischer Kamera-Einflug
//  - Danach steuert der Seiten-Scroll die Kamerafahrt ums Auto
//  - Textsektionen animieren per Scroll-Reveal herein
// =========================================================
async function init() {
  const canvas = document.getElementById('scene');
  const ui = setupUI();

  // Kernszene
  const { renderer, scene, camera } = createScene(canvas);
  setupBackground(scene);
  setupLights(scene);
  const ground = setupGround(scene, renderer);
  const { composer } = setupPostFX(renderer, scene, camera);

  // Environment (HDRI oder prozeduraler Fallback)
  await setupEnvironment(renderer, scene);

  // Scroll-Reveal & Fortschrittsbalken (DOM ist bereits vorhanden)
  setupReveal();
  const updateProgressBar = setupScrollProgressBar();

  // Render-Loop früh starten (Loader überdeckt die Szene)
  const clock = new THREE.Clock();
  let scrollCam = null;

  // Cineastischer Einflug
  const intro = {
    active: false,
    elapsed: 0,
    duration: 3.0,
    start: new THREE.Vector3(),
    end: new THREE.Vector3(),
    lookStart: new THREE.Vector3(),
    lookEnd: new THREE.Vector3(),
  };
  const _look = new THREE.Vector3();

  function animate() {
    requestAnimationFrame(animate);
    const dt = clock.getDelta();

    if (intro.active) {
      intro.elapsed += dt;
      const t = Math.min(1, intro.elapsed / intro.duration);
      const e = easeInOutCubic(t);
      camera.position.lerpVectors(intro.start, intro.end, e);
      _look.lerpVectors(intro.lookStart, intro.lookEnd, e);
      camera.lookAt(_look);
      if (t >= 1) {
        intro.active = false;
        if (scrollCam) scrollCam.setCurrent(scrollCam.getScrollProgress());
      }
    } else if (scrollCam) {
      scrollCam.update();
      updateProgressBar(scrollCam.getScrollProgress());
    }

    composer.render();
  }
  animate();

  // Modell laden (mit Ladefortschritt)
  const { object, boundingBox, isPlaceholder } = await loadCarModel(scene, (ratio) => {
    ui.setProgress(ratio);
  });

  // Boden/Schatten anpassen
  ground.fitContactShadow(boundingBox);

  // Kamera-Framing aus Bounding-Box
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  boundingBox.getSize(size);
  boundingBox.getCenter(center);
  const maxDim = Math.max(size.x, size.z);
  const fitDist = maxDim * 1.6 + size.y * 0.4;

  // Scrollgesteuerte Kamera einrichten
  scrollCam = setupScrollCamera(camera, { center, size, fitDist });

  // Intro endet exakt auf der Startpose der Scroll-Kamera (nahtloser Übergang)
  intro.start.set(center.x - fitDist * 1.6, center.y + size.y * 1.6, center.z + fitDist * 1.7);
  intro.end.copy(scrollCam.startPose.pos);
  intro.lookStart.copy(center);
  intro.lookEnd.copy(scrollCam.startPose.target);
  intro.elapsed = 0;
  intro.active = true;

  // Loader ausblenden
  ui.finishLoading();

  if (isPlaceholder) {
    ui.showNotice(
      'Platzhalter aktiv — lege „uploads_files_5377535_chiron.glb“ nach /public/ (siehe README).',
      8000
    );
  }

  // Falls der Nutzer beim Laden schon gescrollt hat: Startwert übernehmen
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

init().catch((err) => console.error('[Init] Unerwarteter Fehler:', err));
