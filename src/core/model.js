import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { CONFIG } from '../config.js';

// =========================================================
// Lädt das Auto-Modell, zentriert & skaliert es.
// Fehlt die Datei -> Platzhalter-Box + klarer Konsolen-Hinweis.
//
// onProgress(ratio 0..1) -> für den Ladebalken
// Rückgabe: { object, boundingBox, isPlaceholder }
// =========================================================
export function loadCarModel(scene, onProgress) {
  // Pfad relativ zur Seite auflösen (lokal '/', auf GitHub Pages '/repo/')
  const modelUrl = import.meta.env.BASE_URL + CONFIG.model.url;

  return new Promise((resolve) => {
    const loader = new GLTFLoader();

    // Draco- & Meshopt-Decoder, falls das Modell komprimiert ist
    const draco = new DRACOLoader();
    draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
    loader.setDRACOLoader(draco);
    loader.setMeshoptDecoder(MeshoptDecoder);

    loader.load(
      modelUrl,
      (gltf) => {
        const root = gltf.scene;

        // Schatten aktivieren, Reflexionen sicherstellen, Eigenleuchten entfernen
        root.traverse((child) => {
          if (!child.isMesh) return;
          child.castShadow = true;
          child.receiveShadow = true;

          // Material kann auch ein Array sein (Multi-Material-Meshes)
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          for (const mat of mats) {
            if (!mat) continue;
            mat.envMapIntensity = 1.0;

            // Eigenleuchten (Emissive) abschalten -> kein "Glühen" im Innenraum.
            // Falls du einzelne Leucht-Elemente (z.B. Rücklichter) doch glühen
            // lassen willst, hier gezielt nach mat.name filtern.
            if (mat.emissive) {
              mat.emissive.setRGB(0, 0, 0);
              mat.emissiveIntensity = 0;
            }

            const name = (mat.name || '').toLowerCase();
            const matches = (cfg) =>
              cfg?.enabled &&
              cfg.match.some((k) => name.includes(k)) &&
              !cfg.excludeMatch.some((k) => name.includes(k));

            // Verglasung durchsichtig machen (gegen "milchig-weiße" Scheiben)
            const gl = CONFIG.glass;
            if (matches(gl)) {
              mat.transparent = true;
              mat.opacity = gl.opacity;
              mat.depthWrite = false;          // Innenraum hinter dem Glas wird sichtbar
              mat.roughness = gl.roughness;
              mat.metalness = 0;
              mat.envMapIntensity = gl.envMapIntensity;
              // Falls als physikalisches Transmissionsglas importiert: auf
              // einfache Opazitäts-Transparenz umstellen (vermeidet milchigen Look)
              if ('transmission' in mat) mat.transmission = 0;
            }
            // Innenraum-Materialien (z.B. helles/beiges Leder) umfärben
            else if (matches(CONFIG.interiorRecolor) && mat.color) {
              // mat.color wird mit einer evtl. vorhandenen Textur multipliziert,
              // dunkle Farbe dunkelt also auch helles Textur-Leder ab.
              mat.color.set(CONFIG.interiorRecolor.color);
            }

            mat.needsUpdate = true;
          }
        });

        const placed = centerAndScale(root);
        scene.add(root);
        console.info('[Model] Geladen & ausgerichtet:', CONFIG.model.url);
        resolve({ object: root, boundingBox: placed.box, isPlaceholder: false });
      },
      (event) => {
        if (onProgress) {
          // event.total kann 0 sein, wenn der Server keine Größe liefert
          const ratio = event.total ? event.loaded / event.total : 0;
          onProgress(ratio, event);
        }
      },
      (err) => {
        console.warn(
          `%c[Model] Konnte "${modelUrl}" nicht laden.\n` +
            `→ Lege deine .glb-Datei nach /public/ und passe CONFIG.model.url in src/config.js an.\n` +
            `→ Aktuell wird ein Platzhalter angezeigt.`,
          'color:#1e5aa8;font-weight:bold'
        );
        console.warn('[Model] Original-Fehler:', err);
        const placeholder = createPlaceholder();
        const box = centerAndScale(placeholder).box;
        scene.add(placeholder);
        resolve({ object: placeholder, boundingBox: box, isPlaceholder: true });
      }
    );
  });
}

// Modell zentrieren, auf Zielgröße skalieren und auf den Boden (y=0) stellen.
function centerAndScale(object) {
  // erste Messung
  let box = new THREE.Box3().setFromObject(object);
  const size = new THREE.Vector3();
  box.getSize(size);

  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const scale = CONFIG.model.targetSize / maxDim;
  object.scale.setScalar(scale);

  // nach Skalierung neu messen und ausrichten
  box = new THREE.Box3().setFromObject(object);
  const center = new THREE.Vector3();
  box.getCenter(center);
  object.position.x += -center.x;        // horizontal zentrieren
  object.position.z += -center.z;
  object.position.y += -box.min.y;       // auf den Boden stellen

  // finale Bounding-Box (in Weltkoordinaten)
  box = new THREE.Box3().setFromObject(object);
  return { box };
}

// Auto-ähnlicher Platzhalter, falls kein Modell vorhanden ist
function createPlaceholder() {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0x1e5aa8,
    metalness: 0.9,
    roughness: 0.25,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(4, 0.9, 1.8), mat);
  body.position.y = 0.7;
  group.add(body);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2, 0.7, 1.5), mat);
  cabin.position.set(-0.2, 1.4, 0);
  group.add(cabin);

  // Räder
  const wheelGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.4, 24);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.6, roughness: 0.5 });
  const offsets = [
    [1.3, 0.5, 0.9], [1.3, 0.5, -0.9], [-1.3, 0.5, 0.9], [-1.3, 0.5, -0.9],
  ];
  for (const [x, y, z] of offsets) {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.rotation.x = Math.PI / 2;
    w.position.set(x, y, z);
    group.add(w);
  }

  group.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
  return group;
}
