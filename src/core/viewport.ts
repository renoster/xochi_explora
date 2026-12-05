// Raw viewport numbers for the parent area's tech check.
// Background: with apple-mobile-web-app-status-bar-style "black-translucent", iOS 26/27 home-screen apps
// start under the status bar but get a viewport one status bar short (922 of 954 pt on the iPad), so a
// strip showed at the bottom, and nothing drawn below the viewport is painted. Stretching #app did not
// help, so index.html now uses the "default" style: the status bar gets its own bar and the app starts below it.
export function viewportInfo() {
  const app = document.getElementById('app')?.getBoundingClientRect();
  const top = getComputedStyle(document.documentElement).getPropertyValue('--safe-top');
  return [
    `inner ${innerWidth}×${innerHeight}`,
    `screen ${screen.width}×${screen.height}`,
    `client ${document.documentElement.clientHeight}`,
    `visual ${Math.round(visualViewport?.height ?? 0)}`,
    `app ${Math.round(app?.top ?? 0)}–${Math.round(app?.bottom ?? 0)}`,
    `top ${top || '–'}`
  ].join(' · ');
}
