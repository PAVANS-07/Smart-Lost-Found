/**
 * Stop words and report-intent verbs removed during text normalization.
 * Stripping these ensures "Lost black Apple earbuds" and
 * "Found black AirPods near the cafeteria" compare on meaningful tokens.
 */
export const STOP_WORDS = new Set([
    'a', 'an', 'the', 'and', 'or', 'but', 'if', 'then', 'of', 'at', 'by', 'for',
    'with', 'about', 'against', 'between', 'into', 'through', 'during', 'before',
    'after', 'above', 'below', 'to', 'from', 'up', 'down', 'in', 'out', 'on', 'off',
    'over', 'under', 'near', 'around', 'beside', 'next', 'behind', 'front', 'inside',
    'outside', 'my', 'your', 'our', 'their', 'his', 'her', 'its', 'this', 'that',
    'these', 'those', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have',
    'has', 'had', 'do', 'does', 'did', 'it', 'i', 'me', 'we', 'you', 'someone',
    'anyone', 'please', 'help', 'return', 'contact', 'found', 'lost', 'missing',
    'misplaced', 'left', 'dropped', 'picked', 'seen', 'saw', 'item', 'thing',
    'something', 'looking', 'very', 'really', 'just', 'like', 'looks', 'probably',
    'maybe', 'today', 'yesterday', 'morning', 'afternoon', 'evening', 'night',
    'around', 'approx', 'approximately', 'slightly', 'pair', 'set', 'piece', 'one',
    'two', 'still', 'also', 'kind', 'type', 'brand', 'color', 'colour', 'size',
]);
/**
 * Canonical Concept Dictionary (Synonym + Brand-to-Product Mapping).
 *
 * Each key is a canonical concept ID. Its array contains synonyms, slang,
 * abbreviations, plurals, and brand+product phrases that map to the same real-world object.
 *
 * Multi-word phrases are checked BEFORE single tokens, which is how
 * "apple earbuds" -> concept "airpods" matches "airpods" directly!
 */
export const CONCEPT_SYNONYMS = {
    // Audio & Earbuds — directly solves the challenge case and variants
    airpods: [
        'airpod', 'airpods', 'air pod', 'air pods', 'airpods pro', 'airpod pro',
        'airpods max', 'apple earbud', 'apple earbuds', 'apple earphone',
        'apple earphones', 'apple headphone', 'apple headphones', 'apple wireless',
        'apple pod', 'apple pods', 'iphone earbud', 'iphone earbuds',
        'iphone earphone', 'iphone earphones', 'tws', 'earpod', 'earpods',
    ],
    earbuds: [
        'earbud', 'earbuds', 'ear bud', 'ear buds', 'earphone', 'earphones',
        'in ear', 'inear', 'wireless bud', 'wireless buds', 'buds', 'earpiece',
        'earpieces', 'bluetooth earbud', 'bluetooth earbuds', 'bluetooth earphone',
        'galaxy buds', 'pixel buds', 'nothing ear', 'jbl tune', 'sony wf',
        'airpod', 'airpods', 'earpod', 'earpods', 'headset',
    ],
    headphones: [
        'headphone', 'headphones', 'headset', 'over ear', 'on ear', 'cans',
        'airpods max', 'bose qc', 'sony wh', 'beats studio', 'beats solo',
    ],
    speaker: [
        'speaker', 'bluetooth speaker', 'jbl flip', 'jbl charge', 'soundlink', 'portable speaker',
    ],
    // Phones & Computing
    phone: [
        'phone', 'smartphone', 'cellphone', 'cell phone', 'mobile', 'handset',
        'iphone', 'android', 'galaxy', 'pixel', 'oneplus', 'redmi', 'xiaomi',
    ],
    laptop: [
        'laptop', 'notebook', 'macbook', 'macbook air', 'macbook pro', 'thinkpad',
        'chromebook', 'ultrabook', 'surface laptop', 'xps', 'computer',
    ],
    tablet: [
        'tablet', 'ipad', 'ipad pro', 'ipad air', 'ipad mini', 'galaxy tab', 'kindle', 'e reader',
    ],
    charger: [
        'charger', 'charging cable', 'adapter', 'power brick', 'power adapter',
        'usb c', 'usbc', 'type c', 'lightning cable', 'magsafe', 'cord', 'wire',
        'cable', 'power cord', 'brick', 'wall charger', 'laptop charger', 'phone charger',
    ],
    powerbank: [
        'powerbank', 'power bank', 'portable charger', 'battery pack', 'backup battery',
    ],
    smartwatch: [
        'smartwatch', 'smart watch', 'apple watch', 'iwatch', 'fitbit', 'garmin',
        'galaxy watch', 'fitness band', 'tracker', 'wristband',
    ],
    watch: [
        'watch', 'wristwatch', 'wrist watch', 'timepiece', 'chronograph', 'casio',
        'seiko', 'rolex', 'fossil', 'apple watch', 'smartwatch',
    ],
    mouse: ['mouse', 'wireless mouse', 'magic mouse', 'trackpad', 'bluetooth mouse'],
    flashdrive: ['usb', 'usb drive', 'flash drive', 'pendrive', 'pen drive', 'thumb drive', 'ssd', 'hard drive'],
    // Wallets & Bags
    wallet: [
        'wallet', 'bifold', 'bi fold', 'trifold', 'cardholder', 'card holder',
        'billfold', 'money clip', 'purse', 'coin purse', 'clutch', 'pocketbook',
    ],
    backpack: [
        'backpack', 'rucksack', 'knapsack', 'bookbag', 'book bag', 'school bag',
        'laptop bag', 'daypack', 'pack', 'bag', 'satchel',
    ],
    bag: [
        'bag', 'tote', 'tote bag', 'handbag', 'shoulder bag', 'messenger bag',
        'duffel', 'duffle', 'gym bag', 'sling bag', 'crossbody', 'pouch', 'purse',
    ],
    // Keys
    keys: [
        'key', 'keys', 'keychain', 'key chain', 'keyring', 'key ring', 'keyfob',
        'key fob', 'fob', 'car key', 'car keys', 'house key', 'house keys',
        'room key', 'dorm key', 'bike key', 'lanyard', 'transponder',
    ],
    // Documents & IDs
    id_card: [
        'id', 'id card', 'identity card', 'student id', 'campus card', 'badge',
        'access card', 'keycard', 'key card', 'smart card', 'employee id', 'matric card',
        'pass', 'transit pass', 'metro card', 'bus pass', 'lanyard',
    ],
    license: [
        'license', 'licence', 'drivers license', 'driving license', 'dl', 'permit',
    ],
    passport: ['passport', 'travel document', 'visa booklet'],
    credit_card: [
        'credit card', 'debit card', 'bank card', 'atm card', 'visa card', 'mastercard', 'amex',
    ],
    // Drinkware
    bottle: [
        'bottle', 'water bottle', 'flask', 'hydro flask', 'hydroflask', 'stanley',
        'stanley cup', 'tumbler', 'thermos', 'insulated bottle', 'canteen', 'mug',
        'travel mug', 'sipper', 'nalgene', 'yeti', 'contigo',
    ],
    umbrella: ['umbrella', 'brolly', 'parasol', 'rain umbrella'],
    // Eyewear
    glasses: [
        'glasses', 'eyeglasses', 'eye glasses', 'spectacles', 'specs', 'frames',
        'reading glasses', 'prescription glasses', 'lens', 'eyewear',
    ],
    sunglasses: [
        'sunglasses', 'sun glasses', 'shades', 'ray ban', 'rayban', 'aviators',
        'wayfarers', 'oakley', 'polarized', 'eyewear',
    ],
    // Clothing & Accessories
    jacket: [
        'jacket', 'coat', 'hoodie', 'sweatshirt', 'windbreaker', 'blazer',
        'cardigan', 'sweater', 'pullover', 'zip up', 'fleece', 'parka',
    ],
    cap: ['cap', 'hat', 'beanie', 'baseball cap', 'snapback', 'bucket hat', 'visor'],
    scarf: ['scarf', 'muffler', 'shawl', 'stole', 'wrap'],
    gloves: ['glove', 'gloves', 'mittens'],
    ring: ['ring', 'wedding band', 'band', 'signet ring'],
    jewelry: [
        'jewelry', 'jewellery', 'necklace', 'chain', 'pendant', 'bracelet',
        'bangle', 'earring', 'earrings', 'brooch', 'locket',
    ],
    // Stationery & Books
    notebook: [
        'notebook', 'journal', 'diary', 'planner', 'sketchbook', 'notepad',
        'moleskine', 'binder', 'folder',
    ],
    book: ['book', 'textbook', 'novel', 'paperback', 'hardcover', 'workbook', 'manual'],
    calculator: ['calculator', 'calc', 'casio fx', 'ti 84', 'scientific calculator', 'graphing calculator'],
    pen: ['pen', 'fountain pen', 'stylus', 'apple pencil', 'pencil', 'marker'],
};
/**
 * Brand aliases help link brand-heavy reports to generic descriptions.
 * Each brand maps to a list of related brands/product families.
 */
export const BRAND_PRODUCT_MAP = {
    airpods: { brand: 'apple', categoryHint: 'Audio', concepts: ['airpods', 'earbuds'] },
    airpod: { brand: 'apple', categoryHint: 'Audio', concepts: ['airpods', 'earbuds'] },
    earpods: { brand: 'apple', categoryHint: 'Audio', concepts: ['airpods', 'earbuds'] },
    iphone: { brand: 'apple', categoryHint: 'Electronics', concepts: ['phone'] },
    macbook: { brand: 'apple', categoryHint: 'Electronics', concepts: ['laptop'] },
    magsafe: { brand: 'apple', categoryHint: 'Electronics', concepts: ['charger'] },
    ipad: { brand: 'apple', categoryHint: 'Electronics', concepts: ['tablet'] },
    'apple pencil': { brand: 'apple', categoryHint: 'Stationery & Books', concepts: ['pen'] },
    'apple watch': { brand: 'apple', categoryHint: 'Electronics', concepts: ['smartwatch', 'watch'] },
    'galaxy buds': { brand: 'samsung', categoryHint: 'Audio', concepts: ['earbuds'] },
    'galaxy': { brand: 'samsung', categoryHint: 'Electronics', concepts: ['phone'] },
    'hydro flask': { brand: 'hydroflask', categoryHint: 'Drinkware', concepts: ['bottle'] },
    hydroflask: { brand: 'hydroflask', categoryHint: 'Drinkware', concepts: ['bottle'] },
    stanley: { brand: 'stanley', categoryHint: 'Drinkware', concepts: ['bottle'] },
    yeti: { brand: 'yeti', categoryHint: 'Drinkware', concepts: ['bottle'] },
    nalgene: { brand: 'nalgene', categoryHint: 'Drinkware', concepts: ['bottle'] },
    rayban: { brand: 'ray-ban', categoryHint: 'Eyewear', concepts: ['sunglasses', 'glasses'] },
    'ray ban': { brand: 'ray-ban', categoryHint: 'Eyewear', concepts: ['sunglasses', 'glasses'] },
    oakley: { brand: 'oakley', categoryHint: 'Eyewear', concepts: ['sunglasses', 'glasses'] },
    thinkpad: { brand: 'lenovo', categoryHint: 'Electronics', concepts: ['laptop'] },
    pixel: { brand: 'google', categoryHint: 'Electronics', concepts: ['phone'] },
    moleskine: { brand: 'moleskine', categoryHint: 'Stationery & Books', concepts: ['notebook'] },
    anker: { brand: 'anker', categoryHint: 'Electronics', concepts: ['charger', 'powerbank'] },
    herschel: { brand: 'herschel', categoryHint: 'Wallets & Bags', concepts: ['backpack', 'wallet'] },
    jansport: { brand: 'jansport', categoryHint: 'Wallets & Bags', concepts: ['backpack'] },
    fossil: { brand: 'fossil', categoryHint: 'Wallets & Bags', concepts: ['wallet', 'watch'] },
    bellroy: { brand: 'bellroy', categoryHint: 'Wallets & Bags', concepts: ['wallet'] },
    toyota: { brand: 'toyota', categoryHint: 'Keys', concepts: ['keys'] },
    honda: { brand: 'honda', categoryHint: 'Keys', concepts: ['keys'] },
    bmw: { brand: 'bmw', categoryHint: 'Keys', concepts: ['keys'] },
    sony: { brand: 'sony', categoryHint: 'Audio', concepts: ['headphones', 'earbuds'] },
    bose: { brand: 'bose', categoryHint: 'Audio', concepts: ['headphones', 'earbuds', 'speaker'] },
    jbl: { brand: 'jbl', categoryHint: 'Audio', concepts: ['speaker', 'earbuds', 'headphones'] },
};
/**
 * Color normalization map so shades like "charcoal", "matte black", "midnight"
 * match "black" cleanly.
 */
export const COLOR_FAMILIES = {
    black: ['black', 'matte black', 'jet black', 'obsidian', 'onyx', 'charcoal', 'midnight', 'dark', 'graphite', 'ebony', 'space black'],
    white: ['white', 'off white', 'cream', 'ivory', 'pearl', 'snow', 'chalk', 'starlight', 'alabaster'],
    gray: ['gray', 'grey', 'silver', 'metallic', 'space gray', 'space grey', 'slate', 'ash', 'titanium', 'gunmetal', 'chrome', 'steel'],
    blue: ['blue', 'navy', 'royal blue', 'sky blue', 'cobalt', 'indigo', 'denim', 'teal', 'cyan', 'turquoise', 'sapphire', 'aqua', 'baby blue', 'slate blue'],
    red: ['red', 'crimson', 'maroon', 'burgundy', 'scarlet', 'wine', 'ruby', 'coral', 'cherry'],
    green: ['green', 'olive', 'emerald', 'forest', 'mint', 'sage', 'lime', 'moss', 'khaki'],
    yellow: ['yellow', 'gold', 'golden', 'mustard', 'amber', 'lemon', 'champagne', 'brass'],
    orange: ['orange', 'rust', 'terracotta', 'peach', 'copper', 'bronze', 'apricot'],
    brown: ['brown', 'tan', 'beige', 'leather', 'camel', 'chocolate', 'walnut', 'espresso', 'mahogany', 'chestnut', 'cognac', 'taupe', 'sand', 'khaki'],
    pink: ['pink', 'rose', 'rose gold', 'blush', 'magenta', 'salmon', 'fuchsia', 'hot pink'],
    purple: ['purple', 'violet', 'lavender', 'plum', 'lilac', 'mauve', 'indigo'],
    clear: ['clear', 'transparent', 'see through', 'translucent'],
};
/**
 * Campus/venue location zone synonyms so "cafeteria", "canteen", "dining hall",
 * "food court" recognize they refer to the same area!
 */
export const LOCATION_ZONES = {
    dining: ['cafeteria', 'canteen', 'dining hall', 'dining', 'food court', 'mess', 'cafe', 'coffee shop', 'lunch room', 'bistro', 'kitchen', 'pantry', 'break room'],
    library: ['library', 'reading room', 'study hall', 'study room', 'stacks', 'media center', 'resource center', 'archive'],
    gym: ['gym', 'fitness center', 'sports complex', 'court', 'locker room', 'athletic center', 'workout', 'track', 'pool', 'stadium'],
    parking: ['parking', 'parking lot', 'garage', 'car park', 'basement', 'lot a', 'lot b', 'bike rack', 'driveway'],
    auditorium: ['auditorium', 'lecture hall', 'seminar hall', 'hall', 'conference room', 'theater', 'theatre', 'stage', 'main hall'],
    lab: ['lab', 'laboratory', 'computer lab', 'science lab', 'workshop', 'studio', 'maker space'],
    transit: ['bus stop', 'shuttle', 'station', 'metro', 'subway', 'train', 'stop', 'gate', 'lobby', 'reception', 'entrance', 'exit'],
    office: ['office', 'workspace', 'cubicle', 'desk', 'admin', 'front desk', 'floor', 'wing', 'building'],
    outdoor: ['quad', 'courtyard', 'lawn', 'park', 'garden', 'bench', 'plaza', 'patio', 'walkway', 'fountain', 'campus green'],
    classroom: ['classroom', 'class', 'room', 'block', 'wing', 'hallway', 'corridor', 'staircase', 'stairs'],
};
/**
 * Related categories that can partially match (e.g., Audio <-> Electronics).
 */
export const RELATED_CATEGORIES = {
    Electronics: ['Audio'],
    Audio: ['Electronics'],
    'Wallets & Bags': ['Documents & IDs'],
    'Documents & IDs': ['Wallets & Bags'],
    Keys: [],
    'Clothing & Accessories': ['Eyewear'],
    Drinkware: [],
    Eyewear: ['Clothing & Accessories'],
    'Stationery & Books': [],
    Other: [],
};
export const ITEM_CATEGORIES = [
    'Audio',
    'Electronics',
    'Wallets & Bags',
    'Keys',
    'Documents & IDs',
    'Drinkware',
    'Eyewear',
    'Clothing & Accessories',
    'Stationery & Books',
    'Other',
];
export const COLOR_OPTIONS = [
    'Black',
    'White',
    'Silver / Gray',
    'Blue',
    'Brown / Tan',
    'Green',
    'Red',
    'Orange',
    'Yellow / Gold',
    'Pink',
    'Purple',
    'Clear',
    'Multi-color',
];
export const QUICK_LOCATIONS = [
    'Cafeteria',
    'Main Library',
    'Auditorium',
    'Computer Lab',
    'Parking Garage',
    'Fitness Center',
    'Lobby / Reception',
    'Courtyard',
];
