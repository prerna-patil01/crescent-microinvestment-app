const KEY = 'crescent_auth';

export function isLoggedIn() {
  try { return !!localStorage.getItem(KEY); } catch { return false; }
}

export function getAuth() {
  try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; }
}

export function login(payload) {
  try { localStorage.setItem(KEY, JSON.stringify({ ...payload, ts: Date.now() })); } catch {}
  try { window.dispatchEvent(new Event('auth:changed')); } catch {}
}

export function logout() {
  try { localStorage.removeItem(KEY); } catch {}
  try { window.dispatchEvent(new Event('auth:changed')); } catch {}
}
