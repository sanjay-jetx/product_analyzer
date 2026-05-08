const KEY = 'psa.recentScans.v1';

export function loadRecentScans() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, 12);
  } catch {
    return [];
  }
}

export function saveRecentScans(scans) {
  try {
    localStorage.setItem(KEY, JSON.stringify(scans.slice(0, 12)));
  } catch {
    // ignore storage errors
  }
}

