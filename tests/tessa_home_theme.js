// GB-17: Customize Theme on Tessa's Creations home.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const ogSrc = fs.readFileSync(path.join(ROOT, 'dev/othergames/othergames.js'), 'utf8');
const OG = require(path.join(ROOT, 'dev/othergames/othergames.js'));

test('theme presets, accents and patterns are a clean data list with at least 6 themes', () => {
  assert.equal(OG.TESSA_THEME_KEY, 'tessaHomeTheme');
  assert.ok(Array.isArray(OG.TESSA_THEMES) && OG.TESSA_THEMES.length >= 6);
  const ids = OG.TESSA_THEMES.map(t => t.id);
  assert.deepEqual(ids.slice(0, 7), [
    'sunny-pop', 'pastel-rainbow', 'starry-night', 'cotton-candy',
    'ocean-breeze', 'cozy-sunset', 'mint-forest'
  ].slice(0, ids.length));
  assert.equal(OG.TESSA_THEME_DEFAULT.theme, 'sunny-pop');
  assert.ok(OG.TESSA_THEMES.every(t => t.id && t.name && t.emoji));
  assert.ok(OG.TESSA_ACCENTS.length >= 6);
  assert.ok(OG.TESSA_ACCENTS.every(c => OG.tessaThemeHex(c)));
  const pats = OG.TESSA_PATTERNS.map(p => p.id);
  assert.ok(pats.includes('plain') && pats.includes('sparkles') && pats.includes('polka') && pats.includes('waves') && pats.includes('hearts'));
});

test('tessaThemeParse falls back safely and never requires a save key', () => {
  assert.deepEqual(OG.tessaThemeParse(null), OG.TESSA_THEME_DEFAULT);
  assert.deepEqual(OG.tessaThemeParse('nope'), OG.TESSA_THEME_DEFAULT);
  assert.deepEqual(OG.tessaThemeLoad({}), OG.TESSA_THEME_DEFAULT);
  const ok = OG.tessaThemeParse({ v: 1, theme: 'starry-night', accent: '#f0c', pattern: 'sparkles' });
  assert.equal(ok.theme, 'starry-night');
  assert.equal(ok.accent, '#ff00cc');
  assert.equal(ok.pattern, 'sparkles');
  const bad = OG.tessaThemeParse({ theme: 'neon-void', accent: 'red', pattern: 'stripes' });
  assert.equal(bad.theme, 'sunny-pop');
  assert.equal(bad.accent, '');
  assert.equal(bad.pattern, 'plain');
});

test('tessaThemeSave writes only the optional tessaHomeTheme key and can reset', () => {
  const store = { rubloxCoins: 1234, bossaBeatBoxV1: { v: 1 }, swirlPrefs: {} };
  const saved = OG.tessaThemeSave({ theme: 'starry-night', accent: '#3a86ff', pattern: 'hearts' }, store);
  assert.equal(saved.theme, 'starry-night');
  assert.equal(store.tessaHomeTheme.theme, 'starry-night');
  assert.equal(store.tessaHomeTheme.accent, '#3a86ff');
  assert.equal(store.rubloxCoins, 1234);
  assert.ok(store.bossaBeatBoxV1);
  assert.ok(store.swirlPrefs);
  const loaded = OG.tessaThemeLoad(store);
  assert.deepEqual(loaded, saved);
  OG.tessaThemeReset(store);
  assert.equal(store.tessaHomeTheme, undefined);
  assert.equal(store.rubloxCoins, 1234);
});

test("index.html wires the customizer, a no-flash boot script, and gamepad close", () => {
  assert.match(html, /id="tcThemeBtn"/);
  assert.match(html, /Customize Theme/);
  assert.match(html, /id="tcTheme"/);
  assert.match(html, /id="tcThemeX"/);
  assert.match(html, /id="tcThemeBoot"/);
  assert.match(html, /localStorage\.getItem\('tessaHomeTheme'\)/);
  const head = html.split('<body>')[0];
  assert.match(head, /id="tcThemeBoot"/);
  assert.ok(head.indexOf('id="tcThemeBoot"') < head.indexOf('id="tessaHomeCss"'));
  assert.match(html, /data-tc-theme="starry-night"/);
  assert.match(html, /data-tc-pattern="sparkles"/);
  assert.match(html, /Reset to Default/);
  assert.match(html, /tcTheme: '#tcThemeX'/);
  assert.match(html, /root: tcTheme/);
  assert.match(html, /tessaThemeIsOpen/);
  assert.doesNotMatch(html, /rubloxTessaHomeTheme|rubloxThemeRequired/);
  const snippet = ogSrc.replace(/\n$/, '');
  assert.ok(html.includes(snippet), 'dev/othergames/othergames.js appears verbatim in index.html');
  assert.doesNotMatch(html, /bossa-beat-box\/index\.html/);
});
