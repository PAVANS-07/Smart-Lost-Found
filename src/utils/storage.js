const STORAGE_KEY = 'reclaim_lostfound_items_v2';
const THEME_KEY = 'reclaim_lostfound_theme_v2';
export function loadItems(fallback) {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            saveItems(fallback);
            return fallback;
        }
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
            return fallback;
        }
        return parsed;
    }
    catch {
        return fallback;
    }
}
export function saveItems(items) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        return { ok: true };
    }
    catch (err) {
        const isQuota = err instanceof DOMException &&
            (err.name === 'QuotaExceededError' || err.code === 22);
        return {
            ok: false,
            error: isQuota
                ? 'Browser storage is full. Try removing old images or exporting a backup.'
                : 'Could not save to browser local storage.',
        };
    }
}
export function getStorageUsageBytes() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY) ?? '';
        return new Blob([raw]).size;
    }
    catch {
        return 0;
    }
}
export function exportItemsJson(items) {
    return JSON.stringify({
        app: 'Reclaim Smart Lost & Found',
        version: 1,
        exportedAt: new Date().toISOString(),
        items,
    }, null, 2);
}
export function parseImportedJson(rawJson) {
    try {
        const parsed = JSON.parse(rawJson);
        const list = Array.isArray(parsed) ? parsed : parsed?.items;
        if (!Array.isArray(list)) {
            return { ok: false, error: 'JSON file must contain an array of items.' };
        }
        const valid = list.filter((item) => item &&
            typeof item.id === 'string' &&
            (item.type === 'lost' || item.type === 'found') &&
            typeof item.title === 'string');
        if (valid.length === 0) {
            return { ok: false, error: 'No valid lost & found records were found in this file.' };
        }
        return { ok: true, data: valid };
    }
    catch {
        return { ok: false, error: 'Invalid JSON file format.' };
    }
}
export function loadTheme() {
    try {
        const saved = localStorage.getItem(THEME_KEY);
        if (saved === 'light' || saved === 'dark')
            return saved;
    }
    catch {
        // ignore storage read issues
    }
    return 'dark';
}
export function saveTheme(theme) {
    try {
        localStorage.setItem(THEME_KEY, theme);
    }
    catch {
        // ignore
    }
}
