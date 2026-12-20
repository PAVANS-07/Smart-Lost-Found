export function formatDate(isoDate) {
    if (!isoDate)
        return 'Unknown date';
    const d = new Date(`${isoDate}T00:00:00`);
    if (Number.isNaN(d.getTime()))
        return isoDate;
    return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}
export function formatRelativeDate(isoDate) {
    if (!isoDate)
        return '';
    const target = new Date(`${isoDate}T00:00:00`);
    if (Number.isNaN(target.getTime()))
        return isoDate;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffDays = Math.round((today.getTime() - target.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 0)
        return 'Today';
    if (diffDays === 1)
        return 'Yesterday';
    if (diffDays > 1 && diffDays < 7)
        return `${diffDays}d ago`;
    return formatDate(isoDate);
}
export function getTodayIso() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}
export function getDaysAgoIso(daysAgo) {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}
export function formatBytes(bytes) {
    if (bytes < 1024)
        return `${bytes} B`;
    if (bytes < 1024 * 1024)
        return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
export function generateId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }
    return `item_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
