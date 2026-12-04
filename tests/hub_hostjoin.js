const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('phone hub keeps Host/Join and the room-code box above the fixed bottom nav', () => {
  assert.match(html, /id="mpHost"/);
  assert.match(html, /id="mpJoin"/);
  assert.match(html, /id="mpCode"/);
  assert.match(html, /Play together/);
  assert.match(html, /section#home\{padding-bottom:calc\(24px \+ 96px \+ 96px \+ env\(safe-area-inset-bottom\)\)\}/);
  assert.match(html, /#mp,section#games\{scroll-margin-top:max\(66px, calc\(env\(safe-area-inset-top\) \+ 72px\)\)\}/);
  assert.match(html, /section#home\{padding-bottom:120px\}/);
  assert.match(html, /#mp,section#games\{scroll-margin-top:max\(140px, calc\(env\(safe-area-inset-top\) \+ 72px\)\)\}/);
  assert.match(html, /#othergames,\.ogcard,#mp,section#games\{scroll-margin-bottom:calc\(110px \+ env\(safe-area-inset-bottom\)\)\}/);
  // Greeting toast stays under the header on the hub, not over Host / nav.
  assert.match(html, /toast-top/);
  assert.match(html, /keep the greeting toast under the header so it does not cover hero \/ Host \/ nav buttons/);
});
