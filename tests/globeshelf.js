const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const src = fs.readFileSync(path.join(__dirname, '..', 'dev/dreamhouse/globeshelf.js'), 'utf8');

test('snow globe shelf is wired into the Dream House', () => {
  assert.ok(html.includes(src.trim().split('\n').slice(6, 12).join('\n')), 'dev copy matches index.html');
  assert.ok(html.includes("{id: 'globeshelf', e: '🔮', name: 'Snow Globe Shelf', cost: 0"), 'free furniture item');
  assert.ok(html.includes("else if (id === 'globeshelf'){\n      dhGsBuildShelf("), 'shelf mesh');
  assert.ok(html.includes("'jukebox','globeshelf'].indexOf(id) >= 0"), 'sits on the slab like other furniture');
  assert.ok(html.includes('id="dhGlobePick"'));
});

test('reads the Snow Globe Maker save read-only and keeps placement in the shelf piece (new optional field)', () => {
  assert.ok(src.includes("DH_GS_KEY = 'snowGlobeMakerV1'"));
  assert.ok(!/save\(\s*DH_GS_KEY|localStorage\.setItem\(\s*['"]snowGlobeMakerV1/.test(src), 'never writes the maker save');
  assert.ok(src.includes('rec[6] = data'), 'slots stored on the shelf record');
  assert.ok(src.includes('dhSave()'));
});

test('globes and slots are cleaned before use', () => {
  assert.ok(src.includes('function dhGsCleanGlobe(g)'));
  assert.ok(src.includes('own(DH_GS_BASES, g.base)'), 'unknown base falls back');
  assert.ok(src.includes('own(DH_GS_ITEM_EMOJI, i.kind)'), 'unknown figures dropped');
  assert.ok(src.includes("replace(/[<>]/g, '')"), 'names stripped of angle brackets');
  assert.ok(src.includes('for (let i = 0; i < DH_GS_SLOTS; i++)'), 'always 6 slots');
  assert.ok(src.includes("if (!dhGsCanEdit(plot))"), 'visitors cannot change the shelf');
});
