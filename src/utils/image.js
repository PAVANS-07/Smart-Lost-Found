/**
 * Compresses an uploaded image file via HTML5 Canvas so it fits comfortably
 * inside browser localStorage (target max width 640px, JPEG quality 0.72).
 */
export function compressImageFile(file, maxWidth = 640, quality = 0.72) {
    return new Promise((resolve, reject) => {
        if (!file.type.startsWith('image/')) {
            reject(new Error('Please select a valid image file (PNG, JPG, WebP, etc.).'));
            return;
        }
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Could not read the selected image file.'));
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error('Could not decode image data.'));
            img.onload = () => {
                const scale = Math.min(1, maxWidth / img.width);
                const width = Math.max(1, Math.round(img.width * scale));
                const height = Math.max(1, Math.round(img.height * scale));
                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    reject(new Error('Canvas context unavailable for image compression.'));
                    return;
                }
                ctx.drawImage(img, 0, 0, width, height);
                const dataUrl = canvas.toDataURL('image/jpeg', quality);
                resolve(dataUrl);
            };
            img.src = String(reader.result);
        };
        reader.readAsDataURL(file);
    });
}
/**
 * Creates a crisp, tasteful inline SVG illustration as a data URL so items
 * without photos (and demo seed records) render offline with zero broken links.
 */
export function createIllustrationDataUrl(iconType, bgHex, accentHex, label) {
    const safeLabel = label.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const artwork = {
        earbuds: `
      <rect x="136" y="76" width="128" height="106" rx="44" fill="${accentHex}" opacity="0.96"/>
      <rect x="136" y="114" width="128" height="4" fill="#000" opacity="0.18"/>
      <circle cx="200" cy="138" r="5" fill="#22C55E"/>
      <path d="M168 102 C168 92, 184 92, 184 102 L180 120 L172 120 Z" fill="#fff" opacity="0.12"/>
      <circle cx="298" cy="156" r="14" fill="${accentHex}"/>
      <rect x="292" y="156" width="10" height="32" rx="5" fill="${accentHex}"/>
      <circle cx="102" cy="156" r="14" fill="${accentHex}"/>
      <rect x="98" y="156" width="10" height="32" rx="5" fill="${accentHex}"/>
    `,
        wallet: `
      <rect x="116" y="88" width="168" height="106" rx="18" fill="${accentHex}"/>
      <rect x="128" y="100" width="144" height="82" rx="12" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 5" opacity="0.45"/>
      <rect x="234" y="124" width="58" height="34" rx="10" fill="#1F2937" opacity="0.88"/>
      <circle cx="254" cy="141" r="6" fill="#FDE68A"/>
    `,
        bottle: `
      <rect x="180" y="54" width="40" height="22" rx="7" fill="#1F2937"/>
      <rect x="166" y="74" width="68" height="122" rx="22" fill="${accentHex}"/>
      <rect x="176" y="92" width="10" height="86" rx="5" fill="#fff" opacity="0.28"/>
      <rect x="166" y="138" width="68" height="24" fill="#fff" opacity="0.18"/>
    `,
        keys: `
      <circle cx="156" cy="140" r="32" fill="none" stroke="${accentHex}" stroke-width="10"/>
      <rect x="182" y="132" width="88" height="16" rx="6" fill="${accentHex}"/>
      <rect x="234" y="148" width="12" height="22" rx="3" fill="${accentHex}"/>
      <rect x="254" y="148" width="12" height="16" rx="3" fill="${accentHex}"/>
      <rect x="110" y="102" width="46" height="68" rx="14" fill="#18181B" transform="rotate(-18 133 136)"/>
      <circle cx="128" cy="128" r="6" fill="#fff" opacity="0.65"/>
    `,
        charger: `
      <rect x="148" y="88" width="104" height="96" rx="20" fill="${accentHex}"/>
      <rect x="174" y="64" width="12" height="28" rx="4" fill="#9CA3AF"/>
      <rect x="214" y="64" width="12" height="28" rx="4" fill="#9CA3AF"/>
      <path d="M200 184 C200 206, 250 208, 266 190 C282 172, 272 142, 294 128" fill="none" stroke="${accentHex}" stroke-width="8" stroke-linecap="round"/>
      <circle cx="200" cy="136" r="14" fill="#000" opacity="0.08"/>
    `,
        glasses: `
      <rect x="108" y="114" width="76" height="54" rx="20" fill="${accentHex}" fill-opacity="0.18" stroke="${accentHex}" stroke-width="8"/>
      <rect x="216" y="114" width="76" height="54" rx="20" fill="${accentHex}" fill-opacity="0.18" stroke="${accentHex}" stroke-width="8"/>
      <path d="M184 134 C192 122, 208 122, 216 134" fill="none" stroke="${accentHex}" stroke-width="8" stroke-linecap="round"/>
      <path d="M108 126 L86 112" stroke="${accentHex}" stroke-width="7" stroke-linecap="round"/>
      <path d="M292 126 L314 112" stroke="${accentHex}" stroke-width="7" stroke-linecap="round"/>
    `,
        idcard: `
      <rect x="116" y="84" width="168" height="114" rx="14" fill="#fff" stroke="${accentHex}" stroke-width="4"/>
      <rect x="116" y="84" width="168" height="30" rx="10" fill="${accentHex}"/>
      <rect x="134" y="128" width="44" height="52" rx="8" fill="${accentHex}" opacity="0.22"/>
      <circle cx="156" cy="146" r="10" fill="${accentHex}" opacity="0.65"/>
      <rect x="192" y="132" width="72" height="8" rx="4" fill="#374151" opacity="0.65"/>
      <rect x="192" y="148" width="52" height="8" rx="4" fill="#6B7280" opacity="0.45"/>
      <rect x="192" y="164" width="60" height="8" rx="4" fill="#6B7280" opacity="0.35"/>
    `,
        backpack: `
      <path d="M168 82 C168 58, 232 58, 232 82" fill="none" stroke="${accentHex}" stroke-width="10" stroke-linecap="round"/>
      <rect x="138" y="80" width="124" height="122" rx="34" fill="${accentHex}"/>
      <rect x="156" y="134" width="88" height="52" rx="16" fill="#000" opacity="0.16"/>
      <rect x="176" y="146" width="48" height="6" rx="3" fill="#fff" opacity="0.45"/>
      <rect x="156" y="98" width="88" height="16" rx="8" fill="#fff" opacity="0.12"/>
    `,
        umbrella: `
      <path d="M112 146 C112 90, 288 90, 288 146 Z" fill="${accentHex}"/>
      <line x1="200" y1="74" x2="200" y2="188" stroke="#1F2937" stroke-width="7" stroke-linecap="round"/>
      <path d="M200 188 C200 206, 174 206, 174 188" fill="none" stroke="#1F2937" stroke-width="7" stroke-linecap="round"/>
    `,
        notebook: `
      <rect x="134" y="64" width="132" height="156" rx="12" fill="${accentHex}"/>
      <rect x="134" y="64" width="22" height="156" rx="6" fill="#000" opacity="0.2"/>
      <rect x="174" y="96" width="68" height="14" rx="5" fill="#fff" opacity="0.8"/>
      <rect x="234" y="64" width="6" height="156" fill="#000" opacity="0.18"/>
    `,
        generic: `
      <rect x="134" y="76" width="132" height="124" rx="28" fill="${accentHex}" opacity="0.22"/>
      <circle cx="200" cy="138" r="36" fill="none" stroke="${accentHex}" stroke-width="10"/>
      <line x1="226" y1="164" x2="254" y2="192" stroke="${accentHex}" stroke-width="10" stroke-linecap="round"/>
    `,
    };
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260" width="400" height="260">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgHex}" stop-opacity="1"/>
        <stop offset="100%" stop-color="${bgHex}" stop-opacity="0.72"/>
      </linearGradient>
    </defs>
    <rect width="400" height="260" fill="url(#g)"/>
    <circle cx="52" cy="48" r="64" fill="#fff" opacity="0.35"/>
    <circle cx="352" cy="218" r="78" fill="#fff" opacity="0.28"/>
    ${artwork[iconType]}
    <text x="200" y="236" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="600" fill="#18181B" opacity="0.58">${safeLabel}</text>
  </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
export function getCategoryPlaceholder(category, title) {
    switch (category) {
        case 'Audio':
            return createIllustrationDataUrl('earbuds', '#E7E5E4', '#18181B', title.slice(0, 28));
        case 'Electronics':
            return createIllustrationDataUrl('charger', '#E0F2FE', '#334155', title.slice(0, 28));
        case 'Wallets & Bags':
            return createIllustrationDataUrl('wallet', '#FEF3C7', '#78350F', title.slice(0, 28));
        case 'Keys':
            return createIllustrationDataUrl('keys', '#F1F5F9', '#475569', title.slice(0, 28));
        case 'Documents & IDs':
            return createIllustrationDataUrl('idcard', '#ECFDF5', '#0F766E', title.slice(0, 28));
        case 'Drinkware':
            return createIllustrationDataUrl('bottle', '#DBEAFE', '#1E3A8A', title.slice(0, 28));
        case 'Eyewear':
            return createIllustrationDataUrl('glasses', '#F5F3FF', '#3F3F46', title.slice(0, 28));
        case 'Stationery & Books':
            return createIllustrationDataUrl('notebook', '#FEE2E2', '#991B1B', title.slice(0, 28));
        default:
            return createIllustrationDataUrl('generic', '#F4F4F5', '#52525B', title.slice(0, 28));
    }
}
