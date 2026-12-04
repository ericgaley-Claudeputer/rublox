const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('GB-35 r2: phone header is slimmed so it fits 360px phones', () => {
  assert.match(html, /@media \(max-width:430px\)\{\s*\.top\{gap:4px/);
  assert.match(html, /@media \(max-width:375px\)\{\s*\.top\{gap:3px\}/);
  assert.match(html, /\.top \.coinchip\{padding:5px 8px;font-size:14px/);
});

test('GB-35 r2: phone dock labels shrink so all 8 buttons fit without sideways scroll', () => {
  assert.match(html, /nav button\{flex:1 1 auto;min-width:0;font-size:10px/);
});
