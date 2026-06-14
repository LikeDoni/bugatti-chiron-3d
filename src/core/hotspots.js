import * as THREE from 'three';
import { CONFIG } from '../config.js';

// =========================================================
// Detail-Hotspots
//  - HTML-Punkte, die 3D-Positionen am Auto folgen (project()).
//  - Klick auf das Auto blendet die Hotspots ein/aus.
//  - Hover (Desktop) oder Klick (Touch) öffnet den Info-Tooltip.
// =========================================================
export function setupHotspots({ container, camera, renderer, carObject, boundingBox }) {
  const min = boundingBox.min.clone();
  const size = new THREE.Vector3();
  boundingBox.getSize(size);

  // Hotspot-Datensätze mit Weltposition aus normierter Box-Position
  const items = CONFIG.hotspots.map((h) => {
    const world = new THREE.Vector3(
      min.x + (h.pos[0] + 0.5) * size.x,
      min.y + (h.pos[1] + 0.5) * size.y,
      min.z + (h.pos[2] + 0.5) * size.z
    );

    const el = document.createElement('div');
    el.className = 'hotspot';
    el.innerHTML = `
      <div class="hotspot__dot"></div>
      <div class="hotspot__tip">
        <div class="hotspot__title">${h.title}</div>
        <div class="hotspot__text">${h.text}</div>
      </div>`;
    container.appendChild(el);

    // Klick öffnet/schließt den Tooltip (wichtig für Touch)
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      el.classList.toggle('is-open');
    });

    return { ...h, world, el };
  });

  let visible = false;
  const _v = new THREE.Vector3();

  // Sichtbarkeit umschalten
  function toggle(force) {
    visible = typeof force === 'boolean' ? force : !visible;
    container.classList.toggle('is-active', visible);
    container.setAttribute('aria-hidden', String(!visible));
    if (!visible) items.forEach((it) => it.el.classList.remove('is-open'));
  }

  // Raycaster: Klick aufs Auto schaltet Hotspots um
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downX = 0, downY = 0;

  renderer.domElement.addEventListener('pointerdown', (e) => { downX = e.clientX; downY = e.clientY; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    // nur als Klick werten, wenn kaum gezogen wurde (sonst war es Drehen)
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObject(carObject, true);
    if (hit.length > 0) toggle();
  });

  // Pro Frame: 3D-Position → Bildschirmkoordinaten
  function update() {
    if (!visible) return;
    for (const it of items) {
      _v.copy(it.world).project(camera);
      const x = (_v.x * 0.5 + 0.5) * window.innerWidth;
      const y = (-_v.y * 0.5 + 0.5) * window.innerHeight;
      const behind = _v.z > 1; // hinter der Kamera → ausblenden
      it.el.style.display = behind ? 'none' : 'block';
      it.el.style.left = `${x}px`;
      it.el.style.top = `${y}px`;
      it.el.classList.toggle('flip', x > window.innerWidth * 0.6);
    }
  }

  return { update, toggle, get visible() { return visible; } };
}
