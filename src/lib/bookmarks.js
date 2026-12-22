const BOOKMARKS_KEY = 'almawaraiyat_bookmarks_v1';
const READER_PREFS_KEY = 'almawaraiyat_reader_prefs_v1';

export function getBookmarkedSlugs() {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function toggleBookmark(slug) {
  const current = getBookmarkedSlugs();
  const exists = current.includes(slug);
  const next = exists ? current.filter((item) => item !== slug) : [slug, ...current];
  localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
  return { bookmarked: !exists, slugs: next };
}

export function isBookmarked(slug) {
  return getBookmarkedSlugs().includes(slug);
}

export function getReaderPrefs() {
  const defaults = {
    fontSize: 20,
    fontFamily: 'serif', // 'serif' | 'sans'
    theme: 'obsidian', // 'obsidian' | 'sepia'
  };
  try {
    const raw = localStorage.getItem(READER_PREFS_KEY);
    return raw ? { ...defaults, ...JSON.parse(raw) } : defaults;
  } catch {
    return defaults;
  }
}

export function saveReaderPrefs(prefs) {
  localStorage.setItem(READER_PREFS_KEY, JSON.stringify(prefs));
}
