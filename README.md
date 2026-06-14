# Bugatti Chiron — 3D Scrollytelling-Showcase

Eine dunkle, edle **Scroll-Webseite** mit **Three.js + Vite**: Das Bugatti-Chiron-Modell
bleibt cineastisch im Hintergrund, beim Scrollen fährt die Kamera ums Auto und
Textsektionen animieren von den Seiten herein (Apple-/Bugatti-Style) — mit
HDRI-Reflexionen, Studio-Beleuchtung, spiegelndem Boden und Bloom.

![Stack](https://img.shields.io/badge/Three.js-r169-blue) ![Vite](https://img.shields.io/badge/Vite-5-yellow)

---

## Features

- **Vite + Three.js** (ES Modules)
- **Scrollytelling**: der Seiten-Scroll steuert (sanft gedämpft) eine Kamerafahrt
  ums Auto entlang frei definierbarer Keyframes (`CONFIG.cameraKeyframes`)
- **Scroll-Reveal**: Texte/Specs animieren je Sektion von links/rechts/unten herein
- **6 Sektionen**: Hero · Design · Power · Detail · Performance · Finale
  (+ Topbar-Navigation, Sektionspunkte, Fortschrittsbalken)
- **GLTFLoader** (inkl. Draco- & Meshopt-Decoder) für das Auto-Modell
- **RGBELoader** für HDRI-Environment → realistische Lack-/Chrom-/Glas-Reflexionen
  - automatischer Fallback auf ein prozedurales Studio-Environment, falls keine HDRI vorhanden
- **Bloom** (EffectComposer / UnrealBloomPass) für edlen Glanz
- **Studio-Licht**: Key-, zwei Rim- und ein Fill-Light + Top-Spot
- **Spiegelnder Boden** (Reflector) + **weiche Kontaktschatten**
- **Cineastischer Kamera-Einflug** beim Laden, danach übernimmt der Scroll
- **Responsive** mit korrektem Pixel-Ratio- und Resize-Handling

> Hinweis: Eine frei dreh-/zoombare Variante (OrbitControls) sowie klickbare
> Detail-Hotspots liegen weiterhin als Module unter `src/core/controls.js`
> bzw. `src/core/hotspots.js` bereit, sind in dieser Scroll-Variante aber nicht
> aktiv eingebunden.

---

## Schnellstart

```bash
npm install
npm run dev
```

Dann die angezeigte URL öffnen (Standard: <http://localhost:5173>).

Build & Vorschau:

```bash
npm run build
npm run preview
```

---

## Wo lege ich mein 3D-Modell ab?

Das Modell wird aus dem Ordner **`public/`** ausgeliefert.

1. Lege deine `.glb`-Datei nach `public/` (z. B. `public/mein-auto.glb`).
2. Passe den Pfad in **`src/config.js`** an:

   ```js
   model: {
     url: '/mein-auto.glb',   // Pfad relativ zu /public
     targetSize: 4.2,         // Zielgröße (größte Kante)
   }
   ```

> Das mitgelieferte Projekt erwartet `public/uploads_files_5377535_chiron.glb`.
> **Fehlt die Datei**, zeigt die Seite automatisch eine auto-ähnliche
> **Platzhalter-Box** und gibt in der Konsole einen klaren Hinweis aus.

Das Modell wird automatisch **zentriert, auf den Boden gestellt und skaliert**;
die Kamera richtet sich anhand der Bounding-Box aus.

> Hinweis: Die Beispiel-`.glb` ist sehr groß (~786 MB). Der erste Ladevorgang
> kann daher etwas dauern – der Ladebalken zeigt den Fortschritt an. Für eine
> Web-Veröffentlichung empfiehlt sich ein per Draco/Meshopt komprimiertes Modell.

---

## HDRI / Reflexionen austauschen

1. `.hdr`-Datei nach `public/hdri/` legen (z. B. `public/hdri/studio.hdr`).
2. Pfad in `src/config.js` setzen:

   ```js
   hdri: {
     url: '/hdri/studio.hdr',
     envIntensity: 1.0,   // Stärke der Reflexionen
   }
   ```

Kostenlose HDRIs (CC0): <https://polyhaven.com/hdris> — gut geeignet sind
„studio“-/„showroom“-Maps. Ohne HDRI läuft das Projekt mit einem prozeduralen
Studio-Environment.

---

## Farben & Look anpassen

Zentrale Werte in **`src/config.js`**:

```js
colors: {
  bgTop: '#141414',
  bgBottom: '#0a0a0a',
  accent: '#1e5aa8',      // Bugatti-Blau
  accentDeep: '#0a3d62',
  silver: '#c8d0d8',
},
bloom:  { strength: 0.55, radius: 0.7, threshold: 0.82 },
specs:  [ /* PS, Topspeed, 0–100 … */ ],
scrollDamping:   0.07,                 // Sanftheit der Scroll-Kamerafahrt
cameraKeyframes: [ /* Kameraposen entlang des Scrolls (t = 0..1) */ ],
```

Die **Kamerafahrt** passt du über `CONFIG.cameraKeyframes` an: jeder Keyframe hat
`t` (Scroll-Position 0..1), `pos` (Kameraposition als Vielfaches von `fitDist`,
relativ zum Auto-Zentrum) und `target` (Blickpunkt). Sektionstexte stehen direkt
im `index.html`; Animationsrichtung steuern die CSS-Klassen `from-left` /
`from-right` / `from-up` auf Elementen mit `.reveal`.

Die Overlay-Farben (CSS) liegen zusätzlich als Variablen in
**`src/style.css`** (`:root { --accent … }`).

---

## Projektstruktur

```
.
├─ index.html              # Scroll-Sektionen + Overlay (Topbar, Loader, Dots)
├─ vite.config.js
├─ package.json
├─ public/
│  ├─ uploads_files_5377535_chiron.glb   # 3D-Modell
│  └─ hdri/                # optionale HDRI-Dateien
└─ src/
   ├─ main.js              # Orchestrierung + Render-Loop + Intro + Scroll-Kamera
   ├─ config.js            # zentrale Einstellungen + Kamera-Keyframes
   ├─ style.css            # Sektions-/Overlay-/Reveal-Styling
   ├─ core/
   │  ├─ scene.js          # Renderer, Szene, Kamera, Resize
   │  ├─ environment.js    # HDRI + Fallback-Environment
   │  ├─ lights.js         # Studio-Beleuchtung
   │  ├─ ground.js         # Spiegelboden + Kontaktschatten
   │  ├─ model.js          # GLTF-Laden, Zentrieren, Skalieren, Platzhalter
   │  ├─ postfx.js         # Bloom-Postprocessing
   │  ├─ scrollCamera.js   # scrollgesteuerte Kamerafahrt (Keyframes)
   │  ├─ controls.js       # OrbitControls + Idle-Auto-Rotate (optional, inaktiv)
   │  └─ hotspots.js       # Detail-Hotspots (optional, inaktiv)
   └─ ui/
      ├─ ui.js             # Ladebalken, Specs, Sektionspunkte, Hinweise
      └─ reveal.js         # Scroll-Reveal + Fortschrittsbalken
```

---

## Steuerung

| Aktion              | Eingabe                          |
|---------------------|----------------------------------|
| Kamerafahrt         | **Scrollen** (Mausrad / Wischen) |
| Direkt zu Abschnitt | Topbar-Links / Punkte rechts     |

---

## Lizenz / Hinweis

Code: frei verwendbar für dein Projekt. Das 3D-Modell und ggf. HDRI-Dateien
unterliegen den jeweiligen Lizenzen ihrer Urheber.
