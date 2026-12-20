import { BRAND_PRODUCT_MAP, COLOR_FAMILIES, CONCEPT_SYNONYMS, LOCATION_ZONES, RELATED_CATEGORIES, STOP_WORDS, } from '../data/knowledgeBase';
const SORTED_SYNONYMS = (() => {
    const entries = [];
    for (const [concept, phrases] of Object.entries(CONCEPT_SYNONYMS)) {
        for (const raw of phrases) {
            const phrase = normalizeBasic(raw);
            if (phrase) {
                entries.push({ phrase, concept, tokens: phrase.split(' ') });
            }
        }
    }
    // Longer phrases match first so "apple earbuds" beats standalone "earbuds"
    return entries.sort((a, b) => b.phrase.length - a.phrase.length);
})();
const KNOWN_BRANDS = new Set(Object.values(BRAND_PRODUCT_MAP).map((b) => b.brand));
const COLOR_TOKEN_SET = new Set(Object.values(COLOR_FAMILIES).flatMap((shades) => shades.map(normalizeBasic)));
const LOCATION_PHRASES = Object.values(LOCATION_ZONES)
    .flat()
    .map(normalizeBasic)
    .sort((a, b) => b.length - a.length);
// Specific concepts score slightly higher than broad umbrella terms
const BROAD_CONCEPTS = new Set(['bag', 'electronics', 'jewelry', 'earbuds']);
/** Lowercases, converts hyphens/punctuation to spaces, collapses whitespace. */
export function normalizeBasic(text) {
    return text
        .toLowerCase()
        .replace(/['’]s\b/g, '')
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}
/** Lightweight rule-based stemmer so plurals and variants align cleanly. */
export function lightStem(word) {
    if (word.length <= 3)
        return word;
    if (word.endsWith('ies') && word.length > 4)
        return `${word.slice(0, -3)}y`;
    if (word.endsWith('es') && /(ches|shes|sses|xes|zes)$/.test(word))
        return word.slice(0, -2);
    if (word.endsWith('s') && !word.endsWith('ss'))
        return word.slice(0, -1);
    return word;
}
/** Extracts meaningful tokens (stop words stripped) from text. */
export function tokenize(text) {
    const clean = normalizeBasic(text);
    if (!clean)
        return [];
    return clean
        .split(' ')
        .filter((tok) => tok.length > 1 && !STOP_WORDS.has(tok))
        .map(lightStem);
}
/** Levenshtein edit distance between two strings (used for typo tolerance). */
export function levenshteinDistance(a, b) {
    const m = a.length;
    const n = b.length;
    if (m === 0)
        return n;
    if (n === 0)
        return m;
    let prev = Array.from({ length: n + 1 }, (_, i) => i);
    let curr = new Array(n + 1);
    for (let i = 1; i <= m; i++) {
        curr[0] = i;
        for (let j = 1; j <= n; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
        }
        [prev, curr] = [curr, prev];
    }
    return prev[n];
}
/** Normalized Levenshtein similarity in [0, 1]. */
export function tokenSimilarity(a, b) {
    if (a === b)
        return 1;
    const maxLen = Math.max(a.length, b.length);
    if (maxLen === 0)
        return 0;
    return 1 - levenshteinDistance(a, b) / maxLen;
}
/** Character bigram Dice coefficient in [0, 1] for partial/compound word matching. */
export function diceBigramSimilarity(a, b) {
    const cleanA = normalizeBasic(a).replace(/\s+/g, '');
    const cleanB = normalizeBasic(b).replace(/\s+/g, '');
    if (!cleanA || !cleanB)
        return 0;
    if (cleanA === cleanB)
        return 1;
    if (cleanA.length < 2 || cleanB.length < 2)
        return 0;
    const bigramsA = new Map();
    for (let i = 0; i < cleanA.length - 1; i++) {
        const bg = cleanA.slice(i, i + 2);
        bigramsA.set(bg, (bigramsA.get(bg) ?? 0) + 1);
    }
    let matches = 0;
    for (let i = 0; i < cleanB.length - 1; i++) {
        const bg = cleanB.slice(i, i + 2);
        const count = bigramsA.get(bg) ?? 0;
        if (count > 0) {
            matches++;
            bigramsA.set(bg, count - 1);
        }
    }
    return (2 * matches) / (cleanA.length - 1 + cleanB.length - 1);
}
/**
 * Extracts semantic concepts, brands, colors, location cues, and category hints
 * from any lost/found item or free-text phrase.
 */
export function extractSignals(item) {
    const combinedText = `${item.title} ${item.description} ${item.brand ?? ''}`;
    const rawClean = normalizeBasic(combinedText);
    const padded = ` ${rawClean} `;
    const tokens = tokenize(combinedText);
    const concepts = new Set();
    const matchedPhrases = new Map();
    const brands = new Set();
    const inferredCategories = new Set();
    const recordConcept = (concept, phrase) => {
        concepts.add(concept);
        const existing = matchedPhrases.get(concept) ?? [];
        if (!existing.includes(phrase)) {
            matchedPhrases.set(concept, [...existing, phrase]);
        }
    };
    // 1. Greedy synonym & brand-to-product phrase detection
    for (const entry of SORTED_SYNONYMS) {
        if (padded.includes(` ${entry.phrase} `)) {
            recordConcept(entry.concept, entry.phrase);
        }
    }
    // 2. Fuzzy typo tolerance against single-word canonical synonyms (e.g., "airpds" -> "airpods")
    for (const tok of tokens) {
        if (tok.length < 4)
            continue;
        for (const entry of SORTED_SYNONYMS) {
            if (entry.tokens.length !== 1 || entry.phrase.length < 4)
                continue;
            if (Math.abs(tok.length - entry.phrase.length) > 2)
                continue;
            const sim = tokenSimilarity(tok, entry.phrase);
            if (sim >= 0.78 && tok !== entry.phrase) {
                recordConcept(entry.concept, `${tok}≈${entry.phrase}`);
            }
        }
    }
    // 3. Brand inference (both explicit brand names & product-to-brand like AirPods -> Apple)
    for (const [key, meta] of Object.entries(BRAND_PRODUCT_MAP)) {
        const cleanKey = normalizeBasic(key);
        if (padded.includes(` ${cleanKey} `)) {
            brands.add(meta.brand);
            if (meta.categoryHint)
                inferredCategories.add(meta.categoryHint);
            for (const c of meta.concepts) {
                recordConcept(c, cleanKey);
            }
        }
    }
    for (const tok of tokens) {
        if (KNOWN_BRANDS.has(tok))
            brands.add(tok);
        // Fuzzy check for direct brand mention
        if (tok === 'apple' || tok === 'samsung' || tok === 'google' || tok === 'lenovo' || tok === 'nike' || tok === 'adidas') {
            brands.add(tok);
        }
    }
    if (item.brand) {
        brands.add(normalizeBasic(item.brand));
    }
    // 4. Color extraction from structured field + free text
    const colorSource = ` ${normalizeBasic(`${item.color ?? ''} ${item.title} ${item.description}`)} `;
    const colors = new Set();
    for (const [family, shades] of Object.entries(COLOR_FAMILIES)) {
        for (const shade of shades) {
            if (colorSource.includes(` ${normalizeBasic(shade)} `)) {
                colors.add(family);
                break;
            }
        }
    }
    // 5. Location zone extraction (falls back to free-text cues when location field is blank)
    const inferredLocationText = item.location?.trim()
        ? normalizeBasic(item.location)
        : inferLocationFromText(rawClean);
    const locationPadded = ` ${inferredLocationText} ${rawClean} `;
    const locationZones = new Set();
    for (const [zone, words] of Object.entries(LOCATION_ZONES)) {
        if (words.some((w) => locationPadded.includes(` ${normalizeBasic(w)} `))) {
            locationZones.add(zone);
        }
    }
    // 6. Infer category hint if structured category is missing or 'Other'
    if (item.category && item.category !== 'Other') {
        inferredCategories.add(item.category);
    }
    if (concepts.has('airpods') || concepts.has('earbuds') || concepts.has('headphones') || concepts.has('speaker')) {
        inferredCategories.add('Audio');
    }
    else if (concepts.has('phone') || concepts.has('laptop') || concepts.has('tablet') || concepts.has('charger') || concepts.has('powerbank') || concepts.has('smartwatch') || concepts.has('mouse') || concepts.has('flashdrive')) {
        inferredCategories.add('Electronics');
    }
    else if (concepts.has('wallet') || concepts.has('backpack') || concepts.has('bag')) {
        inferredCategories.add('Wallets & Bags');
    }
    else if (concepts.has('keys')) {
        inferredCategories.add('Keys');
    }
    else if (concepts.has('id_card') || concepts.has('license') || concepts.has('passport') || concepts.has('credit_card')) {
        inferredCategories.add('Documents & IDs');
    }
    else if (concepts.has('bottle') || concepts.has('umbrella')) {
        inferredCategories.add('Drinkware');
    }
    else if (concepts.has('glasses') || concepts.has('sunglasses')) {
        inferredCategories.add('Eyewear');
    }
    else if (concepts.has('jacket') || concepts.has('cap') || concepts.has('scarf') || concepts.has('gloves') || concepts.has('ring') || concepts.has('jewelry')) {
        inferredCategories.add('Clothing & Accessories');
    }
    else if (concepts.has('notebook') || concepts.has('book') || concepts.has('calculator') || concepts.has('pen')) {
        inferredCategories.add('Stationery & Books');
    }
    return {
        rawClean,
        tokens,
        concepts,
        matchedPhrases,
        brands,
        colors,
        locationZones,
        inferredLocationText,
        inferredCategories,
    };
}
function inferLocationFromText(cleanText) {
    const padded = ` ${cleanText} `;
    for (const phrase of LOCATION_PHRASES) {
        if (padded.includes(` ${phrase} `))
            return phrase;
    }
    return '';
}
function daysBetween(dateA, dateB) {
    if (!dateA || !dateB)
        return null;
    const a = new Date(`${dateA}T00:00:00`);
    const b = new Date(`${dateB}T00:00:00`);
    if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime()))
        return null;
    return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}
/** Colors that are close under typical indoor/outdoor lighting (low penalty if mismatched). */
const SOFT_COLOR_PAIRS = new Set([
    'black|gray',
    'gray|white',
    'black|blue',
    'blue|purple',
    'orange|red',
    'brown|orange',
    'brown|yellow',
    'pink|red',
]);
function areSoftColors(a, b) {
    const pair = [a, b].sort().join('|');
    return SOFT_COLOR_PAIRS.has(pair);
}
/**
 * Core scoring function comparing a LOST item and a FOUND item.
 * Pure, deterministic, explainable — zero external APIs.
 */
export function scoreMatch(lostItem, foundItem) {
    const lost = extractSignals(lostItem);
    const found = extractSignals(foundItem);
    const factors = [];
    const matchedKeywordsSet = new Set();
    // ── 1. Semantic Concept & Brand Match (max 40 pts) ─────────────────────────
    const sharedConcepts = [...lost.concepts].filter((c) => found.concepts.has(c));
    const sharedBrands = [...lost.brands].filter((b) => found.brands.has(b));
    const allConcepts = new Set([...lost.concepts, ...found.concepts]);
    let semanticScore = 0;
    const semanticTerms = [];
    if (sharedConcepts.length > 0) {
        // Weighted concept overlap (specific concepts like "airpods" weigh more)
        let weightedShared = 0;
        let weightedUnion = 0;
        for (const c of allConcepts) {
            const w = BROAD_CONCEPTS.has(c) ? 0.7 : 1.3;
            weightedUnion += w;
            if (sharedConcepts.includes(c))
                weightedShared += w;
        }
        const conceptRatio = weightedUnion > 0 ? weightedShared / weightedUnion : 0;
        // Strong floor when a core item concept directly overlaps
        semanticScore = 24 + Math.round(12 * conceptRatio);
        for (const c of sharedConcepts) {
            const lp = lost.matchedPhrases.get(c)?.[0] ?? c;
            const fp = found.matchedPhrases.get(c)?.[0] ?? c;
            const label = lp === fp ? lp : `${lp} ≈ ${fp}`;
            semanticTerms.push(label);
            matchedKeywordsSet.add(c.replace('_', ' '));
        }
    }
    if (sharedBrands.length > 0) {
        semanticScore = Math.min(40, semanticScore + (sharedConcepts.length > 0 ? 6 : 12));
        for (const b of sharedBrands) {
            semanticTerms.push(`brand: ${b}`);
            matchedKeywordsSet.add(b);
        }
    }
    semanticScore = Math.min(40, semanticScore);
    factors.push({
        key: 'semantic',
        label: 'Synonym & Concept Match',
        earned: semanticScore,
        max: 40,
        detail: semanticScore >= 34
            ? 'Strong synonym / entity equivalence detected between both descriptions.'
            : semanticScore > 0
                ? 'Related object concepts or brand references overlap.'
                : 'No shared product synonyms or brands identified.',
        matchedTerms: semanticTerms,
    });
    // ── 2. Keyword & Fuzzy Similarity (max 15 pts) ─────────────────────────────
    // Exclude color words & location words so they aren't double-counted excessively
    const filterForFuzzy = (tokens) => tokens.filter((t) => !COLOR_TOKEN_SET.has(t));
    const lostUnique = [...new Set(filterForFuzzy(lost.tokens))];
    const foundUnique = [...new Set(filterForFuzzy(found.tokens))];
    const fuzzyMatches = [];
    let tokenMatchSum = 0;
    for (const lt of lostUnique) {
        let best = 0;
        let bestToken = '';
        for (const ft of foundUnique) {
            if (lt === ft) {
                best = 1;
                bestToken = ft;
                break;
            }
            if (lt.length >= 4 && ft.length >= 4) {
                const sim = tokenSimilarity(lt, ft);
                if (sim >= 0.72 && sim > best) {
                    best = sim;
                    bestToken = ft;
                }
            }
        }
        if (best >= 0.72) {
            tokenMatchSum += best;
            const pairLabel = lt === bestToken ? lt : `${lt} ≈ ${bestToken}`;
            if (!fuzzyMatches.includes(pairLabel))
                fuzzyMatches.push(pairLabel);
            matchedKeywordsSet.add(lt);
        }
    }
    const denom = Math.max(1, Math.min(lostUnique.length, foundUnique.length));
    const tokenCoverage = Math.min(1, tokenMatchSum / denom);
    const diceScore = diceBigramSimilarity(lost.rawClean, found.rawClean);
    let fuzzyScore = Math.round(15 * (0.6 * tokenCoverage + 0.4 * Math.min(1, diceScore * 1.45)));
    // If semantic engine already caught a synonym pair, ensure fuzzy doesn't unfairly starve short phrases
    if (sharedConcepts.length > 0 && fuzzyScore < 7) {
        fuzzyScore = Math.max(fuzzyScore, Math.min(10, 6 + Math.round(diceScore * 6)));
    }
    fuzzyScore = Math.min(15, fuzzyScore);
    factors.push({
        key: 'fuzzy',
        label: 'Keyword & Typo Similarity',
        earned: fuzzyScore,
        max: 15,
        detail: fuzzyMatches.length > 0
            ? `Matched ${fuzzyMatches.length} descriptive term${fuzzyMatches.length > 1 ? 's' : ''} (edit-distance & bigram scoring).`
            : 'Low surface keyword overlap; relying more on semantic concepts.',
        matchedTerms: fuzzyMatches,
    });
    // ── 3. Color Match (max 15 pts, mild penalty on direct conflict) ───────────
    const sharedColors = [...lost.colors].filter((c) => found.colors.has(c));
    let colorScore = 0;
    let colorDetail = '';
    let colorTerms = [];
    let hasColorConflict = false;
    if (sharedColors.length > 0) {
        colorScore = 15;
        colorTerms = sharedColors;
        colorDetail = `Both items share the color family "${sharedColors.join(', ')}".`;
        sharedColors.forEach((c) => matchedKeywordsSet.add(c));
    }
    else if (lost.colors.size === 0 || found.colors.size === 0) {
        colorScore = 6;
        colorDetail = 'Color unspecified on one or both reports (neutral score).';
    }
    else {
        const lFirst = [...lost.colors][0];
        const fFirst = [...found.colors][0];
        if (areSoftColors(lFirst, fFirst)) {
            colorScore = 4;
            colorDetail = `Similar shade under different lighting (${lFirst} vs ${fFirst}).`;
        }
        else {
            colorScore = -8;
            hasColorConflict = true;
            colorDetail = `Color mismatch (${[...lost.colors].join('/')} vs ${[...found.colors].join('/')}) lowers confidence.`;
        }
    }
    factors.push({
        key: 'color',
        label: 'Color Family',
        earned: colorScore,
        max: 15,
        detail: colorDetail,
        matchedTerms: colorTerms,
    });
    // ── 4. Category Match (max 10 pts) ─────────────────────────────────────────
    const lostCat = lostItem.category;
    const foundCat = foundItem.category;
    let categoryScore = 0;
    let categoryDetail = '';
    const categoryTerms = [];
    if (lostCat !== 'Other' && foundCat !== 'Other' && lostCat === foundCat) {
        categoryScore = 10;
        categoryDetail = `Exact category match: ${lostCat}.`;
        categoryTerms.push(lostCat);
    }
    else if (lostCat !== 'Other' &&
        foundCat !== 'Other' &&
        (RELATED_CATEGORIES[lostCat]?.includes(foundCat) || RELATED_CATEGORIES[foundCat]?.includes(lostCat))) {
        categoryScore = 7;
        categoryDetail = `Related categories: ${lostCat} & ${foundCat}.`;
        categoryTerms.push(`${lostCat} ≈ ${foundCat}`);
    }
    else {
        const sharedInferred = [...lost.inferredCategories].filter((c) => found.inferredCategories.has(c));
        if (sharedInferred.length > 0) {
            categoryScore = 8;
            categoryDetail = `Auto-inferred category match: ${sharedInferred.join(', ')}.`;
            categoryTerms.push(...sharedInferred);
        }
        else if (lostCat === 'Other' || foundCat === 'Other') {
            categoryScore = 4;
            categoryDetail = 'Category unspecified on one or both items.';
        }
        else {
            categoryScore = 0;
            categoryDetail = `Different categories (${lostCat} vs ${foundCat}).`;
        }
    }
    factors.push({
        key: 'category',
        label: 'Category Alignment',
        earned: categoryScore,
        max: 10,
        detail: categoryDetail,
        matchedTerms: categoryTerms,
    });
    // ── 5. Location Proximity (max 10 pts) ─────────────────────────────────────
    const locA = lost.inferredLocationText;
    const locB = found.inferredLocationText;
    const sharedZones = [...lost.locationZones].filter((z) => found.locationZones.has(z));
    let locationScore = 0;
    let locationDetail = '';
    const locationTerms = [];
    if (locA && locB && locA === locB) {
        locationScore = 10;
        locationDetail = `Exact same location: "${lostItem.location || locA}".`;
        locationTerms.push(locA);
        matchedKeywordsSet.add(locA);
    }
    else if (locA && locB && (locA.includes(locB) || locB.includes(locA))) {
        locationScore = 8;
        locationDetail = `Overlapping location names ("${locA}" / "${locB}").`;
        locationTerms.push(locA.length < locB.length ? locA : locB);
    }
    else if (sharedZones.length > 0) {
        locationScore = 7;
        locationDetail = `Same area/zone (${sharedZones.join(', ')}).`;
        locationTerms.push(...sharedZones);
    }
    else if (locA && locB) {
        const locTokensA = new Set(tokenize(locA));
        const locTokensB = tokenize(locB);
        const sharedLocTokens = locTokensB.filter((t) => locTokensA.has(t));
        if (sharedLocTokens.length > 0) {
            locationScore = 6;
            locationDetail = `Shared location keyword: "${sharedLocTokens.join(', ')}".`;
            locationTerms.push(...sharedLocTokens);
        }
        else {
            locationScore = 1;
            locationDetail = `Different spots (${lostItem.location || locA} vs ${foundItem.location || locB}) — items often get turned in elsewhere.`;
        }
    }
    else {
        locationScore = 3;
        locationDetail = 'Location missing on one or both reports (neutral score).';
    }
    factors.push({
        key: 'location',
        label: 'Location Proximity',
        earned: locationScore,
        max: 10,
        detail: locationDetail,
        matchedTerms: locationTerms,
    });
    // ── 6. Date Proximity (max 10 pts) ─────────────────────────────────────────
    const diffDays = daysBetween(lostItem.date, foundItem.date);
    let dateScore = 0;
    let dateDetail = '';
    const dateTerms = [];
    if (diffDays === null) {
        dateScore = 5;
        dateDetail = 'Date not provided on one or both reports (neutral score).';
    }
    else if (diffDays === 0) {
        dateScore = 10;
        dateDetail = 'Reported found on the exact same day it was lost.';
        dateTerms.push('same day');
    }
    else if (diffDays > 0 && diffDays <= 2) {
        dateScore = 9;
        dateDetail = `Found ${diffDays} day${diffDays > 1 ? 's' : ''} after being lost.`;
        dateTerms.push(`+${diffDays}d`);
    }
    else if (diffDays > 2 && diffDays <= 7) {
        dateScore = 7;
        dateDetail = `Found ${diffDays} days after being lost.`;
        dateTerms.push(`+${diffDays}d`);
    }
    else if (diffDays > 7 && diffDays <= 14) {
        dateScore = 4;
        dateDetail = `Found ${diffDays} days later.`;
        dateTerms.push(`+${diffDays}d`);
    }
    else if (diffDays > 14 && diffDays <= 30) {
        dateScore = 2;
        dateDetail = `Found ${diffDays} days later.`;
        dateTerms.push(`+${diffDays}d`);
    }
    else if (diffDays === -1) {
        dateScore = 5;
        dateDetail = 'Found date is 1 day earlier (possible date typo).';
        dateTerms.push('-1d');
    }
    else if (diffDays < -1 && diffDays >= -3) {
        dateScore = 2;
        dateDetail = `Found date is ${Math.abs(diffDays)} days before lost date.`;
        dateTerms.push(`${diffDays}d`);
    }
    else if (diffDays > 30) {
        dateScore = 1;
        dateDetail = `Found over a month later (${diffDays} days).`;
    }
    else {
        dateScore = 0;
        dateDetail = `Found date (${Math.abs(diffDays)} days earlier) precedes lost date.`;
    }
    factors.push({
        key: 'date',
        label: 'Date Timeline',
        earned: dateScore,
        max: 10,
        detail: dateDetail,
        matchedTerms: dateTerms,
    });
    // ── Total Score ────────────────────────────────────────────────────────────
    const rawTotal = factors.reduce((sum, f) => sum + f.earned, 0);
    const clamped = Math.max(0, Math.min(100, rawTotal));
    // Prevent totally unrelated items (zero concept + zero meaningful fuzzy overlap)
    // from scoring > 38% purely on "both black, same day, same campus"
    const score = sharedConcepts.length === 0 && sharedBrands.length === 0 && fuzzyScore < 8
        ? Math.min(34, clamped)
        : clamped;
    const confidence = score >= 70 ? 'high' : score >= 45 ? 'medium' : 'low';
    const summary = buildSummary(sharedConcepts, sharedBrands, sharedColors, diffDays, score);
    return {
        lostItem,
        foundItem,
        score,
        confidence,
        summary,
        factors,
        matchedKeywords: [...matchedKeywordsSet].slice(0, 6),
        hasColorConflict,
    };
}
function buildSummary(sharedConcepts, sharedBrands, sharedColors, diffDays, score) {
    const parts = [];
    if (sharedConcepts.length > 0) {
        parts.push(`matches "${sharedConcepts[0].replace('_', ' ')}"`);
    }
    else if (sharedBrands.length > 0) {
        parts.push(`same brand (${sharedBrands[0]})`);
    }
    if (sharedColors.length > 0)
        parts.push(`${sharedColors[0]} color`);
    if (diffDays === 0)
        parts.push('same day');
    else if (diffDays !== null && diffDays > 0 && diffDays <= 3)
        parts.push(`${diffDays}d apart`);
    if (parts.length === 0) {
        return score >= 45 ? 'Partial keyword overlap' : 'Low similarity';
    }
    return parts.join(' • ');
}
/**
 * Generates all potential matches between open LOST and open FOUND items,
 * sorted highest match score first.
 */
export function findAllMatches(items, minScore = 35) {
    const openLost = items.filter((i) => i.type === 'lost' && i.status === 'open');
    const openFound = items.filter((i) => i.type === 'found' && i.status === 'open');
    const results = [];
    for (const lost of openLost) {
        for (const found of openFound) {
            const match = scoreMatch(lost, found);
            if (match.score >= minScore) {
                results.push(match);
            }
        }
    }
    return results.sort((a, b) => b.score - a.score);
}
/** Finds top matches for a specific existing item. */
export function findMatchesForItem(target, allItems, minScore = 35, limit = 5) {
    if (target.status === 'recovered')
        return [];
    const oppositeType = target.type === 'lost' ? 'found' : 'lost';
    const candidates = allItems.filter((i) => i.id !== target.id && i.type === oppositeType && i.status === 'open');
    return candidates
        .map((candidate) => target.type === 'lost' ? scoreMatch(target, candidate) : scoreMatch(candidate, target))
        .filter((m) => m.score >= minScore)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);
}
/** Live-preview matches for an unsaved draft inside the Report modal. */
export function findMatchesForDraft(draft, allItems, minScore = 40, limit = 3) {
    if (!draft.title.trim() && !draft.description.trim())
        return [];
    const synthetic = {
        id: '__draft__',
        type: draft.type,
        status: 'open',
        title: draft.title,
        description: draft.description,
        category: draft.category,
        color: draft.color,
        location: draft.location,
        date: draft.date,
        brand: draft.brand,
        contactName: '',
        contactInfo: '',
        createdAt: new Date().toISOString(),
    };
    return findMatchesForItem(synthetic, allItems, minScore, limit);
}
/**
 * Smart search matcher used by the FilterBar so searching "airpods" also
 * surfaces "black Apple earbuds" and vice-versa!
 */
export function matchesSearchQuery(item, rawQuery) {
    const query = normalizeBasic(rawQuery);
    if (!query)
        return true;
    const haystack = normalizeBasic(`${item.title} ${item.description} ${item.location} ${item.category} ${item.color} ${item.brand ?? ''} ${item.contactName}`);
    if (haystack.includes(query))
        return true;
    // Smart semantic fallback: check shared concepts or fuzzy tokens
    const qSignals = extractSignals({
        title: rawQuery,
        description: '',
        color: '',
        location: '',
        category: 'Other',
    });
    const iSignals = extractSignals(item);
    for (const c of qSignals.concepts) {
        if (iSignals.concepts.has(c))
            return true;
    }
    for (const b of qSignals.brands) {
        if (iSignals.brands.has(b))
            return true;
    }
    for (const qt of qSignals.tokens) {
        if (qt.length < 3)
            continue;
        if (iSignals.tokens.some((it) => it.includes(qt) || (qt.length >= 4 && tokenSimilarity(qt, it) >= 0.78))) {
            return true;
        }
    }
    return false;
}
