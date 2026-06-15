/**
 * FILE: components/Can.jsx
 * PURPOSE: React component that renders the animated floating Monster Energy can.
 *          Reads scroll progress and current section from window.__canState (set by main.js).
 *          Applies scroll-driven translateY positioning and section-based glow classes.
 *          Mounted into #can-root in index.html using ReactDOM.createRoot.
 * IMPORTS: React + ReactDOM loaded via CDN (unpkg), Babel standalone for JSX parsing.
 * LINKED FROM: index.html (loads this file via <script type="text/babel" src="components/Can.jsx">)
 * IMAGE REFERENCES:
 *   - IMAGE_1: /assets/monster_can.png → the floating tin can PNG with transparent background
 */

/**
 * PHASE GLOW CLASSES
 * Maps section number to CSS class defined in main.css
 */
const PHASE_GLOW_CLASSES = {
  1: 'can-phase-1', // Green glow: drop-shadow(0 0 18px #B5FF00)
  2: 'can-phase-2', // Silver glow: drop-shadow(0 0 18px #d0d0d0)
  3: 'can-phase-3', // Blue glow: drop-shadow(0 0 18px #00CFFF)
};

/**
 * READ INTERVAL — how often Can.jsx polls window.__canState (ms)
 * Fast enough to feel responsive but not excessive
 */
const CAN_STATE_POLL_INTERVAL_MS = 16; // ~60fps

/**
 * CanComponent
 * Renders the floating animated tin can that follows scroll.
 *
 * @param {number} scrollProgress - Initial scroll progress (0–1)
 * @param {number} currentSection - Initial section number (1, 2, or 3)
 */
function CanComponent({ scrollProgress: initialProgress, currentSection: initialSection }) {
  const [canScrollProgress, setCanScrollProgress] = React.useState(initialProgress || 0);
  const [canCurrentSection, setCanCurrentSection] = React.useState(initialSection || 1);
  const [canTranslateY, setCanTranslateY] = React.useState(0);
  const [isCanVisible, setIsCanVisible] = React.useState(false);

  /**
   * Poll window.__canState on an interval.
   * This is how main.js communicates scroll state to this React component
   * without needing a build system or React context.
   */
  React.useEffect(() => {
    const pollingInterval = setInterval(() => {
      const canState = window.__canState;
      if (!canState) return;

      setCanScrollProgress(canState.scrollProgress || 0);
      setCanCurrentSection(canState.currentSection || 1);
      setCanTranslateY(canState.translateY || 0);
    }, CAN_STATE_POLL_INTERVAL_MS);

    // Cleanup interval on unmount
    return () => clearInterval(pollingInterval);
  }, []);

  /**
   * Hero banner visibility detection.
   * Can only appears after the hero banner has scrolled out of view.
   */
  React.useEffect(() => {
    function checkHeroBannerVisibility() {
      const heroBanner = document.querySelector('.hero-banner');
      if (!heroBanner) return;

      const heroBannerRect = heroBanner.getBoundingClientRect();
      setIsCanVisible(heroBannerRect.bottom <= 0);
    }

    window.addEventListener('scroll', checkHeroBannerVisibility, { passive: true });
    checkHeroBannerVisibility(); // Check on mount

    return () => window.removeEventListener('scroll', checkHeroBannerVisibility);
  }, []);

  // Build CSS class list for the wrapper
  const glowPhaseClass = PHASE_GLOW_CLASSES[canCurrentSection] || PHASE_GLOW_CLASSES[1];
  const visibilityClass = isCanVisible ? 'can-visible' : '';
  const wrapperClassName = `can-wrapper ${glowPhaseClass} ${visibilityClass}`.trim();

  // Inline style for scroll-driven vertical movement
  // CSS animations (rotation, breathing) handle the rest
  const canWrapperStyle = {
    '--can-translate-y': `${canTranslateY}px`,
  };

  return React.createElement(
    'div',
    {
      className: wrapperClassName,
      style: canWrapperStyle,
      'aria-hidden': 'true',
      role: 'presentation',
    },
    React.createElement('img', {
      src: '/assets/monster_can.png',
      alt: 'Monster Energy Can',
      className: 'can-image',
      draggable: false,
    })
  );
}

/**
 * MOUNT
 * ReactDOM.createRoot mounts this component into #can-root (defined in index.html).
 * Initial props come from window.__canState if already populated.
 */
const canMountRoot = document.getElementById('can-root');

if (canMountRoot) {
  const initialCanState = window.__canState || { scrollProgress: 0, currentSection: 1 };

  ReactDOM.createRoot(canMountRoot).render(
    React.createElement(CanComponent, {
      scrollProgress: initialCanState.scrollProgress,
      currentSection: initialCanState.currentSection,
    })
  );
} else {
  console.warn('[Can.jsx] Mount point #can-root not found in DOM.');
}
