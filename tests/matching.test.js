import assert from 'node:assert/strict';
import { createSeedItems } from '../src/data/seedData';
import { findAllMatches, matchesSearchQuery, scoreMatch } from '../src/engine/matcher';
function makeItem(partial) {
    return {
        id: partial.id ?? Math.random().toString(36).slice(2),
        type: partial.type,
        status: partial.status ?? 'open',
        title: partial.title,
        description: partial.description ?? '',
        category: partial.category ?? 'Other',
        color: partial.color ?? '',
        location: partial.location ?? '',
        date: partial.date ?? '2026-12-18',
        brand: partial.brand,
        contactName: '',
        contactInfo: '',
        createdAt: '',
    };
}
let passed = 0;
function test(name, fn) {
    fn();
    passed++;
    console.log(`  PASS  ${name}`);
}
console.log('\nRunning Smart Lost & Found matching tests...\n');
test('Challenge case (raw text only): "Lost black Apple earbuds" <-> "Found black AirPods near the cafeteria"', () => {
    const lost = makeItem({ type: 'lost', title: 'Lost black Apple earbuds', date: '2026-12-18' });
    const found = makeItem({
        type: 'found',
        title: 'Found black AirPods near the cafeteria',
        date: '2026-12-18',
    });
    const res = scoreMatch(lost, found);
    console.log(`        -> Score: ${res.score}% (${res.confidence}) | ${res.summary}`);
    assert.ok(res.score >= 80, `Expected >= 80% for challenge pair, got ${res.score}%`);
    assert.equal(res.confidence, 'high');
});
test('Brand-to-generic synonym: Hydro Flask <-> dark blue insulated bottle', () => {
    const lost = makeItem({
        type: 'lost',
        title: 'Navy Hydro Flask water bottle',
        location: 'Fitness Center',
        category: 'Drinkware',
        color: 'Blue',
    });
    const found = makeItem({
        type: 'found',
        title: 'Dark blue insulated bottle',
        location: 'Gym',
        category: 'Drinkware',
        color: 'Blue',
    });
    const res = scoreMatch(lost, found);
    console.log(`        -> Score: ${res.score}% (${res.confidence}) | ${res.summary}`);
    assert.ok(res.score >= 80, `Expected >= 80%, got ${res.score}%`);
});
test('Typo tolerance: "macbok chargerr" <-> "laptop power adapter"', () => {
    const lost = makeItem({
        type: 'lost',
        title: 'Lost silver macbok chargerr in lab',
    });
    const found = makeItem({
        type: 'found',
        title: 'Found white usb-c laptop adapter in computer lab',
    });
    const res = scoreMatch(lost, found);
    console.log(`        -> Score: ${res.score}% (${res.confidence}) | ${res.summary}`);
    assert.ok(res.score >= 55, `Expected >= 55%, got ${res.score}%`);
});
test('Color conflict reduces score between otherwise similar items', () => {
    const lostBlack = makeItem({
        type: 'lost',
        title: 'Black AirPods case',
        category: 'Audio',
        color: 'Black',
        location: 'Cafeteria',
    });
    const foundBlack = makeItem({
        type: 'found',
        title: 'Black Apple earbuds',
        category: 'Audio',
        color: 'Black',
        location: 'Cafeteria',
    });
    const foundRed = makeItem({
        type: 'found',
        title: 'Red Apple earbuds',
        category: 'Audio',
        color: 'Red',
        location: 'Cafeteria',
    });
    const sBlack = scoreMatch(lostBlack, foundBlack).score;
    const sRed = scoreMatch(lostBlack, foundRed).score;
    console.log(`        -> Matching color: ${sBlack}% vs Conflicting color: ${sRed}%`);
    assert.ok(sBlack > sRed + 15, `Expected black (${sBlack}) to beat red (${sRed}) by >15 pts`);
});
test('Unrelated items stay below match threshold', () => {
    const lost = makeItem({
        type: 'lost',
        title: 'Lost red umbrella near parking garage',
        category: 'Drinkware',
        color: 'Red',
        location: 'Parking Garage',
    });
    const found = makeItem({
        type: 'found',
        title: 'Found silver Casio watch in cafeteria',
        category: 'Electronics',
        color: 'Silver / Gray',
        location: 'Cafeteria',
    });
    const res = scoreMatch(lost, found);
    console.log(`        -> Score: ${res.score}% (${res.confidence})`);
    assert.ok(res.score < 35, `Expected < 35% for unrelated items, got ${res.score}%`);
});
test('Date logic prefers found-after-lost over found-long-before-lost', () => {
    const lost = makeItem({
        type: 'lost',
        title: 'Brown leather wallet',
        date: '2026-12-15',
    });
    const foundAfter = makeItem({
        type: 'found',
        title: 'Brown leather wallet',
        date: '2026-12-16',
    });
    const foundBefore = makeItem({
        type: 'found',
        title: 'Brown leather wallet',
        date: '2026-12-01',
    });
    const afterScore = scoreMatch(lost, foundAfter).score;
    const beforeScore = scoreMatch(lost, foundBefore).score;
    assert.ok(afterScore > beforeScore, `Expected after (${afterScore}) > before (${beforeScore})`);
});
test('Smart search matches synonyms ("airpods" finds "Lost black Apple earbuds")', () => {
    const earbuds = makeItem({
        type: 'lost',
        title: 'Lost black Apple earbuds',
        location: 'Canteen',
    });
    assert.equal(matchesSearchQuery(earbuds, 'airpods'), true);
    assert.equal(matchesSearchQuery(earbuds, 'umbrella'), false);
});
test('Seed dataset produces expected high-confidence pairs', () => {
    const seed = createSeedItems();
    const matches = findAllMatches(seed, 35);
    console.log(`        -> Found ${matches.length} suggested matches in demo seed data.`);
    assert.ok(matches.length >= 4, `Expected at least 4 seed pairs, got ${matches.length}`);
    const challengePair = matches.find((m) => m.lostItem.id === 'seed-lost-earbuds' && m.foundItem.id === 'seed-found-airpods');
    assert.ok(challengePair, 'Expected challenge AirPods pair to be suggested');
    console.log('        -> Challenge seed pair:', challengePair.score + '%', challengePair.factors.map((f) => `${f.key}=${f.earned}/${f.max}`).join(', '));
    assert.ok(challengePair.score >= 80, `Expected challenge pair >= 80%, got ${challengePair.score}%`);
});
console.log(`\nAll ${passed} matching engine tests passed.\n`);
