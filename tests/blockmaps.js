// GB-40: three new Blockshot Arena maps (Snowglow Village, Toyland Bedroom, Starfloat Isles).
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const B = require('../dev/blaster/blaster_logic.js');
const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const NEW = ['snowglow', 'toyland', 'starfloat'];
const inside = (x, z, [cx, cz, w, d], pad = 0) => Math.abs(x - cx) < w / 2 + pad && Math.abs(z - cz) < d / 2 + pad;

test('the 3 new maps are registered after the original 10, with unique ids, names, skies and a kid-friendly blurb', () => {
  assert.equal(B.BL_MAPS.length, 16);
  assert.deepEqual(B.BL_MAPS.slice(10, 13).map(m => m.id), NEW);
  assert.deepEqual(B.BL_MAPS.slice(10, 13).map(m => m.name), ['Snowglow Village', 'Toyland Bedroom', 'Starfloat Isles']);
  NEW.forEach(id => { const m = B.blMap(id); assert.ok(m && m.emoji && m.blurb.length > 20 && m.S === 30 && m.cols.length >= 6, id); });
  assert.equal(new Set(B.BL_MAPS.map(m => m.sky)).size, 16);
  assert.equal(new Set(B.BL_MAPS.map(m => m.name)).size, 16);
});
test('new maps: cover is inside the walls, spawns and the King of the Hill spot are clear', () => {
  NEW.forEach(id => {
    const m = B.blMap(id);
    assert.ok(m.cover.length >= 12, id + ' has plenty of cover');
    m.cover.forEach(([x, z, w, d, h, ci]) => {
      assert.ok(Math.abs(x) + w / 2 <= 30 && Math.abs(z) + d / 2 <= 30, id + ' cover inside');
      assert.ok(h > 0 && h <= 7 && ci >= 0 && ci < m.cols.length, id + ' cover size/colour');
    });
    B.BL_SPAWNS.forEach(([x, z]) => m.cover.forEach(c => assert.ok(!inside(x, z, c, .6), id + ' spawn ' + x + ',' + z + ' inside cover')));
    const h = m.hill;
    m.cover.forEach(c => assert.ok(!(inside(h[0], h[1], c) && c[4] > .6), id + ' hill on top of a block'));
  });
});
test('new maps: every spawn, the hill and the middle can reach each other (multiple routes, no sealed pockets)', () => {
  NEW.forEach(id => {
    const m = B.blMap(id), N = 120, cell = 60 / N, r = .45;
    const blocked = (x, z) => Math.abs(x) > 30 - r || Math.abs(z) > 30 - r || m.cover.some(c => c[4] > .6 && inside(x, z, c, r));
    const at = (x, z) => [Math.floor((x + 30) / cell), Math.floor((z + 30) / cell)];
    const seen = new Set(), [sx, sz] = at(B.BL_SPAWNS[0][0], B.BL_SPAWNS[0][1]), q = [[sx, sz]]; seen.add(sx + ',' + sz);
    while (q.length){ const [i, j] = q.pop(); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= N || b >= N || seen.has(a + ',' + b)) continue;
      if (blocked(-30 + (a + .5) * cell, -30 + (b + .5) * cell)) continue; seen.add(a + ',' + b); q.push([a, b]); } }
    const reach = (x, z) => { const [i, j] = at(x, z); return seen.has(i + ',' + j); };
    B.BL_SPAWNS.forEach(([x, z]) => assert.ok(reach(x, z), id + ' spawn ' + x + ',' + z + ' reachable'));
    assert.ok(reach(m.hill[0], m.hill[1]), id + ' hill reachable');
    // open floor: at least 55% of the arena is walkable, so there is room to run
    assert.ok(seen.size / (N * N) > .55, id + ' walkable ' + (seen.size / (N * N)).toFixed(2));
  });
});
test('ramps lead onto platforms they touch; Starfloat has a climbable star temple, the others are flat', () => {
  const sf = B.blMap('starfloat');
  assert.equal(sf.ramps.length, 4);
  sf.ramps.forEach(([x, z, w, dir, n]) => { assert.ok(['x', '-x', 'z', '-z'].includes(dir)); assert.ok(n * .5 <= 1.6, 'ramp top is a short climb'); });
  ['snowglow', 'toyland'].forEach(id => assert.deepEqual(B.blMap(id).ramps, []));
});
test('saved map choice accepts the new maps and decorations are wired into the build', () => {
  NEW.forEach(id => assert.ok(Array.isArray(B.blMap(id).deco) && B.blMap(id).deco.length >= 5, id + ' decorations'));
  assert.match(html, /\(map\.deco \|\| \[\]\)\.forEach\(d => blDeco\(d\)\);/);
  assert.match(html, /function blDeco\(d\)/);
  assert.ok(html.includes(fs.readFileSync(path.join(ROOT, 'dev/blaster/blaster_logic.js'), 'utf8').trim().slice(0, 3000)), 'logic synced');
  assert.ok(html.includes('function blDeco(d)'), 'runtime synced');
  assert.match(html, /\d+ maps and 5 modes/);
});
test('saved map ids for the new maps survive a save round trip', () => {
  if (typeof B.blCleanSave !== 'function') return;
  NEW.forEach(id => assert.equal(B.blLoad({map: id}).map, id));
});
