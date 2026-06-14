import { CONFIG } from '../config.js';

// =========================================================
// Overlay-/UI-Steuerung
//  - Ladebalken / Spinner
//  - Performance-Statistik + Sektionspunkte aufbauen
//  - Hinweis-/Fehlermeldung
// =========================================================
export function setupUI() {
  const loader = document.getElementById('loader');
  const loaderFill = document.getElementById('loader-fill');
  const loaderPct = document.getElementById('loader-pct');
  const notice = document.getElementById('notice');

  buildStats();
  buildDots();

  let displayed = 0;

  return {
    // Ladefortschritt (ratio 0..1); 0 => unbekannte Größe
    setProgress(ratio) {
      if (ratio > 0) {
        const pct = Math.min(100, Math.round(ratio * 100));
        displayed = Math.max(displayed, pct);
        loaderFill.style.width = `${displayed}%`;
        loaderPct.innerHTML = `${displayed}&thinsp;%`;
      } else {
        loaderFill.style.width = '35%';
        loaderPct.textContent = 'Lädt …';
      }
    },

    // Ladeoverlay ausblenden
    finishLoading() {
      loaderFill.style.width = '100%';
      loaderPct.innerHTML = '100&thinsp;%';
      loader.classList.add('is-hidden');
    },

    showNotice(text, autoHideMs = 0) {
      notice.textContent = text;
      notice.classList.add('is-visible');
      if (autoHideMs > 0) setTimeout(() => notice.classList.remove('is-visible'), autoHideMs);
    },
  };
}

// Performance-Kennzahlen rendern (mit Reveal-Animation)
function buildStats() {
  const el = document.getElementById('stats');
  if (!el) return;
  CONFIG.specs.forEach((s, i) => {
    const item = document.createElement('div');
    item.className = 'stat reveal from-up';
    item.dataset.delay = String(120 + i * 110);
    item.innerHTML = `
      <div class="stat__value">${s.value}<span class="stat__unit">${s.unit}</span></div>
      <div class="stat__label">${s.label}</div>`;
    el.appendChild(item);
  });
}

// Sektions-Navigationspunkte aus den vorhandenen <section data-dot> erzeugen
function buildDots() {
  const dotsEl = document.getElementById('dots');
  if (!dotsEl) return;
  const sections = [...document.querySelectorAll('.section[data-dot]')];

  sections.forEach((sec) => {
    const dot = document.createElement('button');
    dot.className = 'dot';
    dot.type = 'button';
    dot.setAttribute('aria-label', sec.dataset.dot);
    dot.innerHTML = `<span class="dot__label">${sec.dataset.dot}</span>`;
    dot.addEventListener('click', () => sec.scrollIntoView({ behavior: 'smooth' }));
    dotsEl.appendChild(dot);
  });

  // aktiven Punkt anhand der sichtbaren Sektion markieren
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          const idx = sections.indexOf(e.target);
          dotsEl.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('is-active', i === idx));
        }
      });
    },
    { threshold: 0.5 }
  );
  sections.forEach((s) => io.observe(s));
}
