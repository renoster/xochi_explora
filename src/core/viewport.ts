// iOS 26 home-screen app fix. With the "black-translucent" status bar the page is drawn from the very
// top of the screen, but the layout viewport ends one status bar short at the bottom, so a paper strip
// shows there, and env(safe-area-inset-top) can be 0, so top buttons sit under the clock.
// When that gap is seen, #app is stretched to the full screen height (--app-h) and top buttons are
// pushed below the status bar (--safe-top). Normal browsers and correct iOS versions are left alone.
const root = document.documentElement.style;

function fit() {
  const standalone = (navigator as { standalone?: boolean }).standalone === true;
  const landscape = innerWidth > innerHeight;
  const full = landscape ? Math.min(screen.width, screen.height) : Math.max(screen.width, screen.height);
  const gap = full - innerHeight;
  if (standalone && gap > 0 && gap < 80) {
    root.setProperty('--app-h', `${full}px`);
    root.setProperty('--safe-top', `${gap + 8}px`);
  } else {
    root.removeProperty('--app-h');
    root.removeProperty('--safe-top');
  }
}

export function initViewport() {
  fit();
  addEventListener('resize', fit);
  addEventListener('orientationchange', () => setTimeout(fit, 300));
}
