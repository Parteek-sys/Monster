/**
 * FILE: scripts/main.js
 * PURPOSE: Orchestrates all scroll-driven interactions:
 *   1. Tracks scroll progress and calculates current section phase (1, 2, or 3).
 *   2. Smoothly transitions body background-color between neon green, silver-white, and sky blue.
 *   3. Updates window.__canState (scrollProgress + currentSection) for Can.jsx React component.
 *   4. Fetches product data from /api/products and injects it into the DOM.
 *   5. Controls can visibility (hidden during hero, visible after).
 *   6. Reveals section content on scroll (intersection observer).
 *   7. Manages custom cursor.
 * IMPORTS: Imported as ES module in index.html via <script type="module" src="scripts/main.js">
 * LINKS TO: scripts/banner.js (imported separately), components/Can.jsx (reads window.__canState)
 * IMAGE REFERENCES: None directly (images are handled by CSS and banner.js)
 */

// ─────────────────────────────────────────
// COLOR PHASE DEFINITIONS
// ─────────────────────────────────────────
const PHASE_COLORS = {
  1: { r: 181, g: 255, b: 0 },   // #B5FF00 — lemon neon green
  2: { r: 239, g: 239, b: 239 }, // #EFEFEF — bright silver white
  3: { r: 0,   g: 207, b: 255 }, // #00CFFF — sky bright blue
};

// Phase boundary scroll progress values
const PHASE_1_START = 0.0;
const PHASE_2_START = 0.33;
const PHASE_3_START = 0.66;
const PHASE_3_END   = 1.0;

// ─────────────────────────────────────────
// STATE
// ─────────────────────────────────────────
let currentPhase = 1;
let lastScrollY = 0;

// Expose can state globally so Can.jsx can read it
window.__canState = {
  scrollProgress: 0,
  currentSection: 1,
};

// ─────────────────────────────────────────
// UTILITY: Linear interpolation between two values
// ─────────────────────────────────────────
function lerp(startValue, endValue, factor) {
  return startValue + (endValue - startValue) * factor;
}

// ─────────────────────────────────────────
// UTILITY: Linear interpolation between two RGB color objects
// ─────────────────────────────────────────
function lerpColor(colorA, colorB, factor) {
  return {
    r: Math.round(lerp(colorA.r, colorB.r, factor)),
    g: Math.round(lerp(colorA.g, colorB.g, factor)),
    b: Math.round(lerp(colorA.b, colorB.b, factor)),
  };
}

// ─────────────────────────────────────────
// UTILITY: Convert RGB object to CSS rgb() string
// ─────────────────────────────────────────
function rgbToString(rgbColor) {
  return `rgb(${rgbColor.r}, ${rgbColor.g}, ${rgbColor.b})`;
}

// ─────────────────────────────────────────
// SCROLL PROGRESS CALCULATION
// Returns a value 0–1 representing how far the page has been scrolled
// (excluding the hero section, which has its own logic)
// ─────────────────────────────────────────
function calculateScrollProgress() {
  const scrollableHeight = document.body.scrollHeight - window.innerHeight;
  if (scrollableHeight <= 0) return 0;
  return Math.min(1, Math.max(0, window.scrollY / scrollableHeight));
}

// ─────────────────────────────────────────
// BACKGROUND COLOR UPDATE
// Interpolates between phase colors based on scroll progress
// Updates CSS custom property --bg-color on the body
// ─────────────────────────────────────────
function updateBackgroundColor(scrollProgress) {
  let interpolatedColor;

  if (scrollProgress < PHASE_2_START) {
    // Phase 1 → Phase 2 transition (0 to 0.33)
    const transitionFactor = scrollProgress / PHASE_2_START;
    // Blend green → silver in the last 30% of phase 1
    const blendStart = 0.7;
    if (transitionFactor > blendStart) {
      const blendFactor = (transitionFactor - blendStart) / (1 - blendStart);
      interpolatedColor = lerpColor(PHASE_COLORS[1], PHASE_COLORS[2], blendFactor);
    } else {
      interpolatedColor = PHASE_COLORS[1];
    }
  } else if (scrollProgress < PHASE_3_START) {
    // Phase 2 → Phase 3 transition (0.33 to 0.66)
    const transitionFactor = (scrollProgress - PHASE_2_START) / (PHASE_3_START - PHASE_2_START);
    const blendStart = 0.7;
    if (transitionFactor > blendStart) {
      const blendFactor = (transitionFactor - blendStart) / (1 - blendStart);
      interpolatedColor = lerpColor(PHASE_COLORS[2], PHASE_COLORS[3], blendFactor);
    } else {
      interpolatedColor = PHASE_COLORS[2];
    }
  } else {
    // Phase 3 (0.66 to 1.0)
    interpolatedColor = PHASE_COLORS[3];
  }

  document.body.style.setProperty('--bg-color', rgbToString(interpolatedColor));
}

// ─────────────────────────────────────────
// PHASE DETECTION
// Determines which section phase the scroll is in (1, 2, or 3)
// ─────────────────────────────────────────
function detectScrollPhase(scrollProgress) {
  if (scrollProgress < PHASE_2_START) return 1;
  if (scrollProgress < PHASE_3_START) return 2;
  return 3;
}

// ─────────────────────────────────────────
// CAN VERTICAL POSITION CALCULATION
// Maps scroll progress to translateY keyframes:
//   0%  scroll → 0px
//   33% scroll → -80px (drifts up)
//   66% scroll → 0px   (returns center)
//   100% scroll → 80px (drifts down)
// ─────────────────────────────────────────
function calculateCanTranslateY(scrollProgress) {
  const KEYFRAMES = [
    { progress: 0.00, translateY: 0 },
    { progress: 0.33, translateY: -80 },
    { progress: 0.66, translateY: 0 },
    { progress: 1.00, translateY: 80 },
  ];

  for (let frameIndex = 0; frameIndex < KEYFRAMES.length - 1; frameIndex++) {
    const frameStart = KEYFRAMES[frameIndex];
    const frameEnd = KEYFRAMES[frameIndex + 1];

    if (scrollProgress >= frameStart.progress && scrollProgress <= frameEnd.progress) {
      const segmentProgress = (scrollProgress - frameStart.progress) / (frameEnd.progress - frameStart.progress);
      return lerp(frameStart.translateY, frameEnd.translateY, segmentProgress);
    }
  }

  return 0;
}

// ─────────────────────────────────────────
// CAN VISIBILITY
// Hide can when hero banner is in viewport; show after
// ─────────────────────────────────────────
function updateCanVisibility() {
  const heroBanner = document.querySelector('.hero-banner');
  const canWrapper = document.querySelector('.can-wrapper');

  if (!heroBanner || !canWrapper) return;

  const heroBannerBottom = heroBanner.getBoundingClientRect().bottom;

  if (heroBannerBottom <= 0) {
    canWrapper.classList.add('can-visible');
  } else {
    canWrapper.classList.remove('can-visible');
  }
}

// ─────────────────────────────────────────
// PHASE ATTRIBUTE ON BODY
// Sets data-phase="1|2|3" for CSS selectors
// ─────────────────────────────────────────
function updateBodyPhaseAttribute(phase) {
  if (currentPhase !== phase) {
    currentPhase = phase;
    document.body.setAttribute('data-phase', String(phase));
  }
}

// ─────────────────────────────────────────
// MAIN SCROLL HANDLER
// Called on every scroll event via requestAnimationFrame
// ─────────────────────────────────────────
function handleScrollUpdate() {
  const scrollProgress = calculateScrollProgress();
  const detectedPhase = detectScrollPhase(scrollProgress);
  const canTranslateY = calculateCanTranslateY(scrollProgress);

  // Update background color
  updateBackgroundColor(scrollProgress);

  // Update body phase attribute
  updateBodyPhaseAttribute(detectedPhase);

  // Update global can state for React component
  window.__canState = {
    scrollProgress: scrollProgress,
    currentSection: detectedPhase,
    translateY: canTranslateY,
  };

  // Update can visibility
  updateCanVisibility();
}

// ─────────────────────────────────────────
// SCROLL EVENT (throttled via rAF)
// ─────────────────────────────────────────
let scrollFrameScheduled = false;

function onScrollEvent() {
  if (!scrollFrameScheduled) {
    scrollFrameScheduled = true;
    requestAnimationFrame(() => {
      handleScrollUpdate();
      scrollFrameScheduled = false;
    });
  }
}

// ─────────────────────────────────────────
// CUSTOM CURSOR TRACKING
// ─────────────────────────────────────────
function initCustomCursor() {
  const cursorElement = document.querySelector('.custom-cursor');
  if (!cursorElement) return;

  function moveCursor(event) {
    cursorElement.style.left = `${event.clientX}px`;
    cursorElement.style.top = `${event.clientY}px`;
  }

  function expandCursorOnHover(event) {
    if (event.target.closest('button, a, .product-section__cta')) {
      cursorElement.classList.add('cursor-expanded');
    } else {
      cursorElement.classList.remove('cursor-expanded');
    }
  }

  document.addEventListener('mousemove', moveCursor);
  document.addEventListener('mouseover', expandCursorOnHover);
}

// ─────────────────────────────────────────
// SECTION REVEAL (Intersection Observer)
// Reveals .product-section__inner elements as they scroll into view
// ─────────────────────────────────────────
function initSectionReveal() {
  const revealTargets = document.querySelectorAll('.product-section__inner');

  if (!revealTargets.length) return;

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  revealTargets.forEach((target) => revealObserver.observe(target));
}

// ─────────────────────────────────────────
// PRODUCT DATA FETCHING
// Fetches from /api/products and injects into DOM
// ─────────────────────────────────────────
async function fetchAndRenderProducts() {
  const productSections = document.querySelectorAll('.product-section[data-product-id]');

  if (!productSections.length) return;

  try {
    const fetchResponse = await fetch('/api/products');

    if (!fetchResponse.ok) {
      throw new Error(`HTTP ${fetchResponse.status}`);
    }

    const productData = await fetchResponse.json();

    productData.forEach((product) => {
      const sectionElement = document.querySelector(`.product-section[data-product-id="${product.id}"]`);
      if (!sectionElement) return;

      const nameElement = sectionElement.querySelector('.product-section__name');
      const taglineElement = sectionElement.querySelector('.product-section__tagline');
      const descriptionElement = sectionElement.querySelector('.product-section__description');
      const ctaElement = sectionElement.querySelector('.product-section__cta');
      const eyebrowElement = sectionElement.querySelector('.product-section__eyebrow');

      if (nameElement) nameElement.textContent = product.name;
      if (taglineElement) taglineElement.textContent = product.tagline;
      if (descriptionElement) descriptionElement.textContent = product.description;
      if (ctaElement) ctaElement.textContent = product.cta_label;
      if (eyebrowElement) eyebrowElement.textContent = `Monster Energy — ${product.id < 10 ? '0' + product.id : product.id}`;

      // Remove loading class
      sectionElement.querySelector('.product-section__inner')?.classList.remove('section-content-loading');
    });

  } catch (fetchError) {
    console.warn('[main.js] Product fetch failed, using placeholder content.', fetchError);
    // Fallback: remove loading state so placeholders remain readable
    document.querySelectorAll('.section-content-loading').forEach((el) => {
      el.classList.remove('section-content-loading');
    });
  }
}

// ─────────────────────────────────────────
// INITIALIZATION
// ─────────────────────────────────────────
function initMainScripts() {
  // Attach scroll listener
  window.addEventListener('scroll', onScrollEvent, { passive: true });

  // Run once on init to set initial state
  handleScrollUpdate();

  // Init cursor
  initCustomCursor();

  // Init intersection observer for section reveals
  initSectionReveal();

  // Fetch product data
  fetchAndRenderProducts();

  // Set initial body phase
  document.body.setAttribute('data-phase', '1');

  // Initial background color
  document.body.style.setProperty('--bg-color', rgbToString(PHASE_COLORS[1]));
}

// Boot on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initMainScripts);
} else {
  initMainScripts();
}

export { handleScrollUpdate, calculateScrollProgress };
