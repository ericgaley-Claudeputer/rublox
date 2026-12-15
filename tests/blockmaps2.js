// GB-41: three more Blockshot Arena maps (Coral Cove, Sunstone Ruins, Moonlight Mushroom Grove).
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const B = require('../dev/blaster/blaster_logic.js');
const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const NEW = ['coralcove', 'sunstone', 'moongrove'];
const inside = (x, z, [cx, cz, w, d], pad = 0) => Math.abs(x - cx) < w / 2 + pad && Math.abs(z - cz) < d / 2 + pad;

test('the 3 newest maps are registered after the 13 earlier ones, with unique ids, names and skies', () => {
  assert.equal(B.BL_MAPS.length, 16);
  assert.deepEqual(B.BL_MAPS.slice(13).map(m => m.id), NEW);
  assert.deepEqual(B.BL_MAPS.slice(13).map(m => m.name), ['Coral Cove', 'Sunstone Ruins', 'Moonlight Mushroom Grove']);
  NEW.forEach(id => { const m = B.blMap(id); assert.ok(m && m.emoji && m.blurb.length > 20 && m.S === 30 && m.cols.length >= 6, id); });
  assert.equal(new Set(B.BL_MAPS.map(m => m.id)).size, 16);
  assert.equal(new Set(B.BL_MAPS.map(m => m.name)).size, 16);
});
test('newest maps: cover inside the walls, spawns and the King of the Hill spot clear', () => {
  NEW.forEach(id => {
    const m = B.blMap(id);
    assert.ok(m.cover.length >= 12, id);
    m.cover.forEach(([x, z, w, d, h, ci]) => {
      assert.ok(Math.abs(x) + w / 2 <= 30 && Math.abs(z) + d / 2 <= 30, id + ' cover inside');
      assert.ok(h > 0 && h <= 7 && ci >= 0 && ci < m.cols.length, id + ' cover size/colour');
    });
    B.BL_SPAWNS.forEach(([x, z]) => m.cover.forEach(c => assert.ok(!inside(x, z, c, .6), id + ' spawn ' + x + ',' + z)));
    m.cover.forEach(c => assert.ok(!(inside(m.hill[0], m.hill[1], c) && c[4] > .6), id + ' hill on a block'));
  });
});
test('newest maps: spawns, hill and middle all connect, with plenty of open floor', () => {
  NEW.forEach(id => {
    const m = B.blMap(id), N = 120, cell = 60 / N, r = .45;
    const blocked = (x, z) => Math.abs(x) > 30 - r || Math.abs(z) > 30 - r || m.cover.some(c => c[4] > .6 && inside(x, z, c, r));
    const at = (x, z) => [Math.floor((x + 30) / cell), Math.floor((z + 30) / cell)];
    const seen = new Set(), [sx, sz] = at(B.BL_SPAWNS[0][0], B.BL_SPAWNS[0][1]), q = [[sx, sz]]; seen.add(sx + ',' + sz);
    while (q.length){ const [i, j] = q.pop(); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= N || b >= N || seen.has(a + ',' + b)) continue;
      if (blocked(-30 + (a + .5) * cell, -30 + (b + .5) * cell)) continue; seen.add(a + ',' + b); q.push([a, b]); } }
    const reach = (x, z) => { const [i, j] = at(x, z); return seen.has(i + ',' + j); };
    B.BL_SPAWNS.forEach(([x, z]) => assert.ok(reach(x, z), id + ' spawn reachable ' + x + ',' + z));
    assert.ok(reach(m.hill[0], m.hill[1]), id + ' hill reachable');
    assert.ok(seen.size / (N * N) > .55, id + ' walkable');
  });
});
test('Sunstone Ruins has short ramps up its pyramid; the other two are flat', () => {
  assert.equal(B.blMap('sunstone').ramps.length, 6);
  B.blMap('sunstone').ramps.forEach(([, , , dir, n]) => { assert.ok(['x', '-x', 'z', '-z'].includes(dir)); assert.ok(n * .5 <= 1.3); });
  ['coralcove', 'moongrove'].forEach(id => assert.deepEqual(B.blMap(id).ramps, []));
});
test('newest maps save as the chosen map, have decorations, and the build carries them', () => {
  NEW.forEach(id => { assert.equal(B.blLoad({map: id}).map, id); assert.ok(B.blMap(id).deco.length >= 5, id); });
  const rt = fs.readFileSync(path.join(ROOT, 'dev/blaster/runtime.js'), 'utf8');
  ['pearl', 'seaweed', 'cactus', 'shroom', 'moon'].forEach(k => assert.ok(rt.includes("kind === '" + k + "'"), k));
  assert.ok(html.includes(rt.trim().slice(0, 2000)) && html.includes(fs.readFileSync(path.join(ROOT, 'dev/blaster/blaster_logic.js'), 'utf8').trim().slice(-2000)), 'dev copies inlined');
  assert.match(html, /16 maps and 5 modes/);
});
