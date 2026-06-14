import * as THREE from 'three';
import { CONFIG } from '../config.js';

// =========================================================
// Studio-Beleuchtung
//  - Key-Light    : Hauptlicht (wirft weiche Schatten)
//  - Rim-Lights x2: seitliche Kantenhighlights auf dem Lack
//  - Fill-Light   : weiches Aufhelllicht gegen harte Schatten
//  - Ambient      : minimaler Grundton
// =========================================================
export function setupLights(scene) {
  const group = new THREE.Group();
  group.name = 'studio-lights';

  // Grundton
  const ambient = new THREE.AmbientLight(0xffffff, 0.18);
  group.add(ambient);

  // Key-Light (warmweiß, von vorne-oben-rechts)
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(5, 8, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 40;
  key.shadow.camera.left = -8;
  key.shadow.camera.right = 8;
  key.shadow.camera.top = 8;
  key.shadow.camera.bottom = -8;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 6;
  group.add(key);

  // Rim-Light links (kühles Blau für edle Kanten)
  const rimLeft = new THREE.DirectionalLight(new THREE.Color(CONFIG.colors.accent), 1.6);
  rimLeft.position.set(-7, 3.5, -5);
  group.add(rimLeft);

  // Rim-Light rechts (silbrig-kühl)
  const rimRight = new THREE.DirectionalLight(0xbcd3ff, 1.5);
  rimRight.position.set(7, 2.5, -6);
  group.add(rimRight);

  // Fill-Light (weich, von vorne-unten-links)
  const fill = new THREE.DirectionalLight(0xffffff, 0.55);
  fill.position.set(-5, 2, 7);
  group.add(fill);

  // Dezenter Spot von oben für etwas Glanz auf der Motorhaube
  // (niedrig gehalten, damit Scheinwerfer/Front nicht ausbrennen)
  const topSpot = new THREE.SpotLight(0xffffff, 10, 30, Math.PI / 7, 0.7, 1.5);
  topSpot.position.set(0, 12, 1);
  group.add(topSpot);
  group.add(topSpot.target);

  scene.add(group);
  return { group, key, rimLeft, rimRight, fill, topSpot, ambient };
}
