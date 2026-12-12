// What kind of device and browser this is, and the browser features that keep progress safe:
// persistent storage, and installing the app (Home Screen on iPad, Install on Chrome / Chromebook).

export const isStandalone = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;

// iPadOS reports itself as a Mac, so also check for a touchscreen.
export const isIOS = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export const isIPhone = () => /iPhone|iPod/.test(navigator.userAgent);

// ---- Install (Chrome, Edge, ChromeOS, Android) ----
let deferred = null;
const listeners = new Set();
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferred = e;
  listeners.forEach((fn) => fn());
});
window.addEventListener('appinstalled', () => { deferred = null; listeners.forEach((fn) => fn()); });
export const onInstallChange = (fn) => listeners.add(fn);
export const canInstall = () => !!deferred;
export async function install() {
  if (!deferred) return false;
  const e = deferred;
  deferred = null;
  e.prompt();
  const { outcome } = await e.userChoice;
  listeners.forEach((fn) => fn());
  return outcome === 'accepted';
}

// How the app can be put on this device, if it is not already running as an app.
// 'ios': show the Share → Add to Home Screen guide. 'prompt': Chrome's own Install dialog. 'menu': install from the browser menu.
export function installMode() {
  if (isStandalone()) return null;
  if (isIOS()) return 'ios';
  if (canInstall()) return 'prompt';
  return null;
}

// ---- Persistent storage ----
// Asks the browser not to clear MikuMath's data when the device is low on space.
// Chrome decides quietly (installed apps and sites used often get it); Safari grants it to Home Screen apps.
let persisted = null;
export async function protectStorage() {
  if (!navigator.storage?.persist) return (persisted = false);
  try {
    persisted = (await navigator.storage.persisted()) || (await navigator.storage.persist());
  } catch { persisted = false; }
  return persisted;
}
export const isProtected = () => persisted;
