import * as THREE from 'three';
import { CONFIG } from '../config.js';

// =========================================================
// Scrollgesteuerte Kamerafahrt
//  - Wandelt den Seiten-Scroll (0..1) in eine Kamera-Reise um Auto.
//  - Interpoliert zwischen den Keyframes aus CONFIG.cameraKeyframes.
//  - Der Fortschritt wird gedämpft (Lerp), damit die Bewegung edel nachschwingt.
// =========================================================
export function setupScrollCamera(camera, { center, size, fitDist }) {
  // Keyframe-„Rezepte" in echte Weltkoordinaten umrechnen
  const keys = CONFIG.cameraKeyframes.map((k) => ({
    t: k.t,
    pos: new THREE.Vector3(
      center.x + k.pos[0] * fitDist,
      center.y + k.pos[1] * fitDist,
      center.z + k.pos[2] * fitDist
    ),
    target: new THREE.Vector3(
      center.x + (k.target?.[0] ?? 0) * size.x,
      center.y + (k.target?.[1] ?? 0) * size.y,
      center.z + (k.target?.[2] ?? 0) * size.z
    ),
    shift: k.shift ?? 0,
  }));

  let current = 0;   // gedämpfter Fortschritt
  let shift = 0;     // interpolierter horizontaler Versatz
  const _pos = new THREE.Vector3();
  const _tar = new THREE.Vector3();

  // Tatsächlicher Scroll-Fortschritt der Seite (0..1)
  function getScrollProgress() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    return max > 0 ? THREE.MathUtils.clamp(window.scrollY / max, 0, 1) : 0;
  }

  // Keyframes an Position p (0..1) abtasten (smoothstep im Segment)
  function sample(p, outPos, outTar) {
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i];
      const b = keys[i + 1];
      if (p <= b.t || i === keys.length - 2) {
        const span = b.t - a.t || 1;
        let lt = THREE.MathUtils.clamp((p - a.t) / span, 0, 1);
        lt = lt * lt * (3 - 2 * lt); // smoothstep
        outPos.lerpVectors(a.pos, b.pos, lt);
        outTar.lerpVectors(a.target, b.target, lt);
        shift = a.shift + (b.shift - a.shift) * lt;
        return;
      }
    }
  }

  // Horizontalen Bild-Versatz anwenden, damit das Auto dem Text ausweicht.
  // Auf schmalen/mobilen Layouts (Text zentriert) bleibt das Auto mittig.
  function applyViewOffset() {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const s = W < 720 ? 0 : shift;
    if (Math.abs(s) < 0.0005) {
      if (camera.view && camera.view.enabled) camera.clearViewOffset();
      return;
    }
    // +shift = Auto nach rechts -> Bildinhalt nach rechts -> negativer Offset
    camera.setViewOffset(W, H, -s * W, 0, W, H);
  }

  // Pro Frame: Fortschritt dämpfen und Kamera setzen
  function update() {
    const target = getScrollProgress();
    current += (target - current) * CONFIG.scrollDamping;
    sample(current, _pos, _tar);
    camera.position.copy(_pos);
    camera.lookAt(_tar);
    applyViewOffset();
  }

  // Startpose (entspricht t = 0) – für den Übergang nach der Intro-Animation
  const startPose = { pos: keys[0].pos.clone(), target: keys[0].target.clone() };

  return { update, getScrollProgress, startPose, setCurrent: (v) => (current = v) };
}
