// iOS 26/27 home-screen app fix. In an installed web app iOS draws the page from the very top of the
// screen (under the status bar) but makes the viewport one status bar short (922 of 954 pt on the iPad),
// and nothing below it is painted: a paper strip shows at the bottom. Stretching #app did not help, and
// iOS 27 ignored the status-bar-style meta. The fix reported for WebKit bug 301108: make the document
// itself as tall as the screen, then iOS grows the viewport to match. The CSS part is in app.css
// (html min-height with env(safe-area-inset-top)); this adds the measured screen height, because
// env(safe-area-inset-top) can be 0 there. viewportInfo() lists the raw numbers for the tech check.
const nav = navigator as Navigator & { standalone?: boolean };
const isStandalone = () => nav.standalone === true || matchMedia('(display-mode: standalone)').matches;

function screenHeight() {
  const landscape = innerWidth > innerHeight;
  return landscape ? Math.min(screen.width, screen.height) : Math.max(screen.width, screen.height);
}

function fit() {
  const html = document.documentElement.style;
  const full = screenHeight();
  // only when the gap looks like a status bar, so a split-screen window is never stretched
  if (isStandalone() && full > innerHeight && full - innerHeight < 80) html.minHeight = `${full}px`;
  else if (!isStandalone() || full - innerHeight >= 80) html.minHeight = '';
}

export function initViewport() {
  fit();
  addEventListener('resize', fit);
  addEventListener('orientationchange', () => setTimeout(fit, 300));
}

export function viewportInfo() {
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;top:0;height:env(safe-area-inset-top);visibility:hidden';
  document.body.append(probe);
  const envTop = probe.getBoundingClientRect().height;
  probe.remove();
  const app = document.getElementById('app')?.getBoundingClientRect();
  return [
    `inner ${innerWidth}×${innerHeight}`,
    `screen ${screen.width}×${screen.height}`,
    `html ${Math.round(document.documentElement.getBoundingClientRect().height)}`,
    `visual ${Math.round(visualViewport?.height ?? 0)}`,
    `app ${Math.round(app?.top ?? 0)}–${Math.round(app?.bottom ?? 0)}`,
    `env-top ${envTop}`
  ].join(' · ');
}
