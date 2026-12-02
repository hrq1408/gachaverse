const eventName = 'gachaverse-build-lab';

export function readLocal(key: string, fallback = '{}') {
  try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
}
export function notify() {
  window.dispatchEvent(new Event(eventName));
}
export function subscribe(listener: () => void) {
  window.addEventListener('storage', listener);
  window.addEventListener(eventName, listener);
  return () => {
    window.removeEventListener('storage', listener);
    window.removeEventListener(eventName, listener);
  };
}
