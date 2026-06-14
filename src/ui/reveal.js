// =========================================================
// Scroll-Reveal: blendet Elemente mit .reveal ein, sobald sie
// in den Viewport scrollen (und wieder aus, beim Zurückscrollen).
// Richtung & Verzögerung steuern CSS-Klassen / data-Attribute.
// =========================================================
export function setupReveal(root = document) {
  const els = root.querySelectorAll('.reveal');

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        // optionale gestaffelte Verzögerung via data-delay (ms)
        const delay = entry.target.dataset.delay;
        if (delay) entry.target.style.transitionDelay = `${delay}ms`;
        entry.target.classList.toggle('is-visible', entry.isIntersecting);
      }
    },
    { threshold: 0.2, rootMargin: '0px 0px -8% 0px' }
  );

  els.forEach((el) => io.observe(el));
  return io;
}

// Aktualisiert die Fortschrittsanzeige (oben) anhand des Scroll-Fortschritts.
export function setupScrollProgressBar() {
  const bar = document.getElementById('progress');
  if (!bar) return () => {};
  return (ratio) => {
    bar.style.transform = `scaleX(${ratio})`;
  };
}
