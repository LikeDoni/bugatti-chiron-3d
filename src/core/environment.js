import * as THREE from 'three';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CONFIG } from '../config.js';

// =========================================================
// Environment-Map für realistische Lack-/Chrom-/Glas-Reflexionen.
//
// 1. Versucht eine echte HDRI (RGBELoader) aus CONFIG.hdri.url zu laden.
// 2. Schlägt das fehl (Datei nicht vorhanden), wird automatisch ein
//    prozedurales Studio-Environment (RoomEnvironment) erzeugt.
//    -> Das Projekt läuft so out-of-the-box ohne HDRI-Datei.
// =========================================================
export function setupEnvironment(renderer, scene) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  // Pfad relativ zur Seite auflösen (lokal '/', auf GitHub Pages '/repo/')
  const hdriUrl = import.meta.env.BASE_URL + CONFIG.hdri.url;

  return new Promise((resolve) => {
    const useFallback = (reason) => {
      console.info(`[Environment] ${reason} → prozedurales Studio-Environment wird verwendet.`);
      const envScene = new RoomEnvironment();
      const envMap = pmrem.fromScene(envScene, 0.04).texture;
      scene.environment = envMap;
      scene.environmentIntensity = CONFIG.hdri.envIntensity;
      pmrem.dispose();
      resolve({ envMap, source: 'room' });
    };

    new RGBELoader().load(
      hdriUrl,
      (texture) => {
        texture.mapping = THREE.EquirectangularReflectionMapping;
        const envMap = pmrem.fromEquirectangular(texture).texture;
        scene.environment = envMap;
        scene.environmentIntensity = CONFIG.hdri.envIntensity;
        texture.dispose();
        pmrem.dispose();
        console.info('[Environment] HDRI geladen:', CONFIG.hdri.url);
        resolve({ envMap, source: 'hdri' });
      },
      undefined,
      () => useFallback(`HDRI nicht gefunden (${hdriUrl}).`)
    );
  });
}
