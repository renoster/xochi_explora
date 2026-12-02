import { registerSW } from 'virtual:pwa-register';

export const pwa = $state({ offlineReady: false, needRefresh: false, error: '' });

let updateSW: ((reload?: boolean) => Promise<void>) | null = null;

export function initPwa() {
  updateSW = registerSW({
    immediate: true,
    onOfflineReady() {
      pwa.offlineReady = true;
    },
    onNeedRefresh() {
      pwa.needRefresh = true; // shown in the parent area; never auto-reloads during play
    },
    onRegisterError(e: unknown) {
      pwa.error = String(e);
    }
  });
}

export function applyUpdate() {
  void updateSW?.(true);
}
