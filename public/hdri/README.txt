HDRI-Environment-Map (optional)
================================

Lege hier eine .hdr-Datei ab, z.B.:

    public/hdri/studio.hdr

und stelle den Pfad in src/config.js unter CONFIG.hdri.url ein
(Standard: "/hdri/studio.hdr").

Fehlt die Datei, nutzt das Projekt automatisch ein prozedurales
Studio-Environment (RoomEnvironment) – es läuft also auch ohne HDRI.

Kostenlose HDRIs (CC0): https://polyhaven.com/hdris
Empfohlen für Auto-Showcases: "studio_small_*", "showroom", "brown_photostudio".
