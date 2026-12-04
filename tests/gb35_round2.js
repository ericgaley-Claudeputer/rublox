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

test('GB-35 r2: Dream House Jukebox sits on the free left edge on narrow phones', () => {
  assert.match(html, /#obby\.dhmode #dhJukeBtn\{left:max\(8px,env\(safe-area-inset-left\)\);right:auto;top:42%\}/);
});

test('GB-35 r2: DH action prompt and Jukebox wait behind an open tip', () => {
  assert.match(html, /#obby:has\(#dhTip\.show\) #dhAct,#obby:has\(#dhTip\.show\) #dhJukeBtn\{opacity:0!important;pointer-events:none!important\}/);
});

test('GB-35 r2: Wobblevator banner rides above the progress bar', () => {
  assert.match(html, /#obby:has\(#elevMeter\.show\) #oBanner\{top:36%\}/);
});

test('GB-35 r2: Hide tip, DH guide and Big Top build stamp are clear of neighbours', () => {
  assert.match(html, /\.touchui:has\(#oStam:not\(\[style\*="none"\]\)\) \.otip\{top:calc\(var\(--hudb,136px\) \+ 54px\)\}/);
  assert.match(html, /#obby\.dhmode:has\(#dhAct\.show\) #oTip\{opacity:0!important\}/);
  assert.match(html, /#obby\.dhmode:not\(\.touchui\) \.dhguide\{top:104px\}/);
  assert.match(html, /#obby\.lhmode \.fsbuild\{right:auto;left:50%/);
});
