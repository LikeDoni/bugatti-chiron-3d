// =========================================================
// Zentrale Konfiguration
// Hier alles anpassen: Modellpfad, HDRI, Farben, Specs, Kamerafahrt.
// =========================================================

export const CONFIG = {
  // Pfad zum 3D-Modell. Datei liegt in /public und wird unter "/" ausgeliefert.
  // Eigenes Modell? -> Datei nach /public legen und diesen Pfad anpassen.
  model: {
    // Pfad relativ zur Seite (wird mit import.meta.env.BASE_URL aufgelöst,
    // damit es lokal UND auf GitHub Pages unter /repo/ funktioniert).
    url: 'chiron.glb', // web-optimiert (Draco + WebP); Original: uploads_files_5377535_chiron.glb
    targetSize: 4.2,   // Zielgröße (größte Bounding-Box-Kante in Three.js-Einheiten)
  },

  // Optionale HDRI-Environment-Map (RGBELoader).
  // Datei nach /public/hdri/ legen. Fehlt sie, wird automatisch ein
  // prozedurales Studio-Environment (RoomEnvironment) verwendet.
  hdri: {
    url: 'hdri/studio.hdr', // relativ (siehe model.url)
    envIntensity: 1.0,
  },

  // Farbwelt
  colors: {
    bgTop: '#141414',
    bgBottom: '#0a0a0a',
    accent: '#1e5aa8',      // Bugatti-Blau
    accentDeep: '#0a3d62',
    silver: '#c8d0d8',
  },

  // Studio-Hintergrund (radialer Verlauf hinter dem Auto)
  background: {
    center: '#1b2230',   // Mitte: dezenter Blau-Grau-Schimmer
    mid:    '#101218',
    edge:   '#050506',   // Rand: nahezu schwarz
    grain:  0.035,        // feines Korn gegen Banding (0 = aus)
  },

  // Bloom (postprocessing)
  // threshold höher = nur sehr helle Stellen glühen (weniger flächiges Leuchten);
  // strength niedriger = dezenterer Glanz.
  bloom: {
    strength: 0.22,
    radius: 0.5,
    threshold: 0.95,
  },

  // Sanftheit der scrollgesteuerten Kamerafahrt (0 = träge, 1 = sofort)
  scrollDamping: 0.07,

  // -------------------------------------------------------
  // Kamera-Keyframes entlang des Scroll-Fortschritts (t: 0 = oben, 1 = unten).
  //   pos    : Kameraposition als Vielfaches von "fitDist", relativ zum Auto-Zentrum
  //            [x = links/rechts, y = oben/unten, z = vorn/hinten]
  //   target : Blickpunkt als Vielfaches der Auto-Größe, relativ zum Zentrum
  //   shift  : horizontaler Bild-Versatz des Autos (Anteil der Bildbreite).
  //            +  = Auto nach rechts, −  = Auto nach links, 0 = mittig.
  //            So weicht das Auto dem seitlichen Text aus
  //            (Text links → Auto rechts, Text rechts → Auto links).
  // Zwischen den Keyframes wird sanft interpoliert (smoothstep).
  // -------------------------------------------------------
  cameraKeyframes: [
    { t: 0.00, pos: [ 1.05, 0.55,  1.15], target: [0, 0.05, 0],   shift:  0.00 }, // Hero (zentriert)
    { t: 0.20, pos: [ 1.55, 0.30,  0.05], target: [0, 0.00, 0],   shift:  0.20 }, // Design: Text links → Auto rechts
    { t: 0.40, pos: [-1.10, 0.45, -1.15], target: [0, 0.05, 0],   shift: -0.20 }, // Power: Text rechts → Auto links
    { t: 0.60, pos: [ 0.70, 0.12,  0.95], target: [0.1, -0.1, 0.15], shift: 0.20 }, // Detail: Text links → Auto rechts
    { t: 0.80, pos: [ 0.25, 1.05,  0.95], target: [0, 0.05, 0],   shift:  0.00 }, // Performance (zentriert)
    { t: 1.00, pos: [ 1.10, 0.60,  1.30], target: [0, 0.05, 0],   shift:  0.00 }, // Finale (zentriert)
  ],

  // Innenraum umfärben:
  // Materialien, deren Name eines der Wörter aus `match` enthält (und keines aus
  // `excludeMatch`), bekommen die Farbe `color`. Damit wird z.B. der helle/beige
  // Innenraum zu dunklem Leder. `color` einfach auf einen anderen Wert setzen,
  // um eine andere Innenraumfarbe zu erhalten.
  interiorRecolor: {
    enabled: true,
    color: '#141414',
    match: ['leather', 'alcantara', 'beige', 'seat', 'interior_aluminum', 'interior_chrome', 'dash', 'doorpanel'],
    excludeMatch: ['logo', 'signal', 'symbol', 'redlight', 'screen', 'gauge', 'red', 'light_'],
  },

  // Verglasung: macht milchig-spiegelnde Scheiben (v.a. Windschutzscheibe)
  // wieder durchsichtig, sodass man den Innenraum dahinter sieht.
  glass: {
    enabled: true,
    match: ['glass', 'windshield', 'clear'],
    excludeMatch: ['frame', 'taillight'], // Glas-Rahmen / Rücklichtglas ausnehmen
    opacity: 0.22,            // niedriger = durchsichtiger
    roughness: 0.05,          // klar statt mattiert/milchig
    envMapIntensity: 0.4,     // weniger Spiegelung des Studio-Lichts
  },

  // Technische Daten (für die Performance-Sektion)
  specs: [
    { value: '1.500', unit: 'PS',     label: 'Leistung' },
    { value: '420',   unit: 'km/h',   label: 'Topspeed' },
    { value: '2,4',   unit: 's',      label: '0 – 100 km/h' },
    { value: '8.0',   unit: 'L · W16', label: 'Hubraum' },
  ],
};
