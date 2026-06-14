import * as THREE from 'three';
import { CONFIG } from '../config.js';

// =========================================================
// Studio-Hintergrund
//  - Weicher radialer Verlauf (Mitte heller mit dezentem Blau,
//    Rand fast schwarz) für Tiefe statt flacher Fläche.
//  - Feines Korn gegen sichtbares Color-Banding auf dunklen Verläufen.
// =========================================================
export function setupBackground(scene) {
  const bg = CONFIG.background;
  const SIZE = 1024;

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext('2d');

  // Radialer Verlauf, Zentrum leicht oberhalb der Mitte (hinter dem Auto)
  const grad = ctx.createRadialGradient(
    SIZE * 0.5, SIZE * 0.42, SIZE * 0.04,
    SIZE * 0.5, SIZE * 0.5, SIZE * 0.62
  );
  grad.addColorStop(0.0, bg.center);
  grad.addColorStop(0.4, bg.mid);
  grad.addColorStop(1.0, bg.edge);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, SIZE, SIZE);

  if (bg.grain > 0) addGrain(ctx, SIZE, bg.grain);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  scene.background = texture;

  return texture;
}

// Feines monochromes Rauschen über den Verlauf legen
function addGrain(ctx, size, intensity) {
  const img = ctx.getImageData(0, 0, size, size);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * 255 * intensity;
    d[i] += n;
    d[i + 1] += n;
    d[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
}
