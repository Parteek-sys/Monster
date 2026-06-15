/**
 * FILE: scripts/banner.js
 * PURPOSE: Handles the hero banner cursor-driven radial reveal effect.
 *          Tracks mouse position within the hero section and animates
 *          a clip-path circle on the hover layer to reveal IMAGE_3 beneath cursor.
 *          Uses requestAnimationFrame for smooth radius interpolation.
 *          On touch devices: toggles between IMAGE_2 and IMAGE_3 with crossfade.
 * IMPORTS: Imported as ES module in index.html via <script type="module" src="scripts/banner.js">
 * IMAGE REFERENCES:
 *   - IMAGE_2: /assets/banner_default.jpg → .hero-banner__default-layer (always visible)
 *   - IMAGE_3: /assets/banner_hover.jpg   → .hero-banner__hover-layer (revealed via clip-path)
 */

// ─────────────────────────────────────────
// STATE VARIABLES
// ─────────────────────────────────────────

// Current clip-path radius (what is currently rendered)
let currentRevealRadius = 0;

// Target radius we're interpolating toward
let targetRevealRadius = 0;

// Current cursor position relative to the hero section
let cursorXPosition = 0;
let cursorYPosition = 0;

// Whether the cursor is inside the hero banner section
let isCursorInsideBanner = false;

// Whether we're on a touch device
const isTouchDevice = () => (
  window.matchMedia('(hover: none) and (pointer: coarse)').matches
);

// Animation frame request ID for cancellation
let animationFrameId = null;

// The maximum radius the reveal circle grows to (in px)
const MAX_REVEAL_RADIUS = 280;

// Interpolation speed (lerp factor per frame, 0–1, higher = snappier)
const LERP_FACTOR = 0.12;

// Whether touch mode is currently showing hover image
let touchModeShowingHover = false;

// ─────────────────────────────────────────
// CORE: LERP (Linear Interpolation)
// ─────────────────────────────────────────
function lerp(startValue, endValue, factor) {
  return startValue + (endValue - startValue) * factor;
}

// ─────────────────────────────────────────
// ANIMATION LOOP
// Runs every frame to smoothly interpolate the radius
// and update the clip-path on the hover layer.
// ─────────────────────────────────────────
function runBannerAnimation(hoverLayer) {
  // Interpolate current radius toward target
  currentRevealRadius = lerp(currentRevealRadius, targetRevealRadius, LERP_FACTOR);

  // If close enough to target, snap to it (avoid infinite tiny steps)
  if (Math.abs(currentRevealRadius - targetRevealRadius) < 0.5) {
    currentRevealRadius = targetRevealRadius;
  }

  // Apply the clip-path circle centered on the cursor
  hoverLayer.style.clipPath = `circle(${Math.round(currentRevealRadius)}px at ${Math.round(cursorXPosition)}px ${Math.round(cursorYPosition)}px)`;

  // Continue loop only if there's still interpolation to do
  if (Math.abs(currentRevealRadius - targetRevealRadius) > 0.1) {
    animationFrameId = requestAnimationFrame(() => runBannerAnimation(hoverLayer));
  } else {
    animationFrameId = null;
  }
}

// ─────────────────────────────────────────
// START ANIMATION LOOP (if not already running)
// ─────────────────────────────────────────
function startAnimationIfNeeded(hoverLayer) {
  if (!animationFrameId) {
    animationFrameId = requestAnimationFrame(() => runBannerAnimation(hoverLayer));
  }
}

// ─────────────────────────────────────────
// MOUSE MOVE HANDLER
// Updates cursor position and expands the reveal radius
// ─────────────────────────────────────────
function handleBannerMouseMove(event) {
  const bannerSection = event.currentTarget;
  const hoverLayer = bannerSection.querySelector('.hero-banner__hover-layer');

  if (!hoverLayer) return;

  const sectionBounds = bannerSection.getBoundingClientRect();

  // Position relative to the section element
  cursorXPosition = event.clientX - sectionBounds.left;
  cursorYPosition = event.clientY - sectionBounds.top;

  // Grow the radius as cursor moves (target grows dynamically)
  targetRevealRadius = MAX_REVEAL_RADIUS;

  startAnimationIfNeeded(hoverLayer);
}

// ─────────────────────────────────────────
// MOUSE ENTER HANDLER
// ─────────────────────────────────────────
function handleBannerMouseEnter(event) {
  isCursorInsideBanner = true;
  const hoverLayer = event.currentTarget.querySelector('.hero-banner__hover-layer');
  if (!hoverLayer) return;

  // Remove CSS transition so JS controls the animation smoothly
  hoverLayer.style.transition = 'none';

  targetRevealRadius = MAX_REVEAL_RADIUS;
  startAnimationIfNeeded(hoverLayer);
}

// ─────────────────────────────────────────
// MOUSE LEAVE HANDLER
// Collapses the reveal mask back to 0 with a CSS transition
// ─────────────────────────────────────────
function handleBannerMouseLeave(event) {
  isCursorInsideBanner = false;
  const hoverLayer = event.currentTarget.querySelector('.hero-banner__hover-layer');
  if (!hoverLayer) return;

  // Cancel JS animation loop
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }

  // Let CSS handle the collapse with a 600ms ease-out transition
  hoverLayer.style.transition = 'clip-path 0.6s ease-out';
  hoverLayer.style.clipPath = `circle(0px at ${Math.round(cursorXPosition)}px ${Math.round(cursorYPosition)}px)`;

  // Reset state so next entry starts fresh
  currentRevealRadius = 0;
  targetRevealRadius = 0;
}

// ─────────────────────────────────────────
// TOUCH DEVICE: TAP TOGGLE
// On touch screens, tapping the banner toggles between images
// using a full circle reveal (crossfade feel)
// ─────────────────────────────────────────
function handleBannerTouchToggle(event) {
  const bannerSection = event.currentTarget;
  const hoverLayer = bannerSection.querySelector('.hero-banner__hover-layer');
  if (!hoverLayer) return;

  touchModeShowingHover = !touchModeShowingHover;

  hoverLayer.style.transition = 'clip-path 0.5s ease-in-out';

  if (touchModeShowingHover) {
    hoverLayer.style.clipPath = 'circle(100% at 50% 50%)';
    hoverLayer.classList.add('touch-visible');
  } else {
    hoverLayer.style.clipPath = 'circle(0px at 50% 50%)';
    hoverLayer.classList.remove('touch-visible');
  }
}

// ─────────────────────────────────────────
// INIT: ATTACH ALL BANNER EVENT LISTENERS
// ─────────────────────────────────────────
function initBannerEffect() {
  const bannerSection = document.querySelector('.hero-banner');

  if (!bannerSection) {
    console.warn('[banner.js] Hero banner section not found. Ensure .hero-banner exists in the DOM.');
    return;
  }

  if (isTouchDevice()) {
    // Touch fallback: tap to toggle
    bannerSection.addEventListener('click', handleBannerTouchToggle);
  } else {
    // Desktop: radial reveal following cursor
    bannerSection.addEventListener('mousemove', handleBannerMouseMove);
    bannerSection.addEventListener('mouseenter', handleBannerMouseEnter);
    bannerSection.addEventListener('mouseleave', handleBannerMouseLeave);
  }
}

// ─────────────────────────────────────────
// BOOT: Wait for DOM then initialize
// ─────────────────────────────────────────
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initBannerEffect);
} else {
  initBannerEffect();
}

export { initBannerEffect };
