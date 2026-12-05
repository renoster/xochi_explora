// iOS home-screen app fix. With the "black-translucent" status bar the page is drawn from the very top
// of the screen, but fixed layers can end one status bar short at the bottom (a paper strip shows there),
// and env(safe-area-inset-top) can be 0, so top buttons sit under the clock.
// In a home-screen app #app is therefore sized to the largest height any API reports, the screen height
// included (--app-h), and top buttons keep at least a status bar of room (--safe-top).
// viewportInfo() lists the raw numbers for the parent area's tech check.
const root = document.documentElement.style;
const nav = navigator as Navigator & { standalone?: boolean };

export const isStandalone = () => nav.standalone === true || matchMedia('(display-mode: standalone)').matches;

function screenHeight() {
  const landscape = innerWidth > innerHeight;
  return landscape ? Math.min(screen.width, screen.height) : Math.max(screen.width, screen.height);
}

function fit() {
  if (!isStandalone()) {
    root.removeProperty('--app-h');
    root.removeProperty('--safe-top');
    return;
  }
  const h = Math.max(innerHeight, document.documentElement.clientHeight, visualViewport?.height ?? 0, screenHeight());
  root.setProperty('--app-h', `${Math.round(h)}px`);
  root.setProperty('--safe-top', 'max(env(safe-area-inset-top), 32px)');
}

export function viewportInfo() {
  const app = document.getElementById('app')?.getBoundingClientRect();
  return [
    `inner ${innerWidth}×${innerHeight}`,
    `screen ${screen.width}×${screen.height}`,
    `client ${document.documentElement.clientHeight}`,
    `visual ${Math.round(visualViewport?.height ?? 0)}`,
    `app ${Math.round(app?.top ?? 0)}–${Math.round(app?.bottom ?? 0)}`,
    `top ${getComputedStyle(document.documentElement).getPropertyValue('--safe-top') || '–'}`
  ].join(' · ');
}

export function initViewport() {
  fit();
  addEventListener('resize', fit);
  addEventListener('orientationchange', () => setTimeout(fit, 300));
  visualViewport?.addEventListener('resize', fit);
}
