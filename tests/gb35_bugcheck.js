const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const E = require('../dev/elevator/elev_logic.js');
const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const runtime = fs.readFileSync(path.join(ROOT, 'dev/elevator/runtime.js'), 'utf8');
const logic = fs.readFileSync(path.join(ROOT, 'dev/elevator/elev_logic.js'), 'utf8');

test('GB-35: lit floors fade over seconds, not after a few frames', () => {
  const run = {phase: 'floor', lit: 1};
  for (let i = 0; i < 60; i++) E.elevStayLit(run, false, 1/60);   // one second outside the glow
  assert.equal(run.wantFail, undefined, 'one second outside the circle must not end the floor');
  assert.ok(run.lit > 0.5 && run.lit < 0.8, 'lit=' + run.lit);
  for (let i = 0; i < 180; i++) E.elevStayLit(run, false, 1/60);
  assert.equal(run.wantFail, true, 'staying out ~4s still ends the floor');
  const soft = {phase: 'floor', lit: 1, lessScary: true};
  for (let i = 0; i < 240; i++) E.elevStayLit(soft, false, 1/60);
  assert.equal(soft.wantFail, undefined, 'Less scary gives ~5s');
  const back = {phase: 'floor', lit: 0.3};
  E.elevStayLit(back, true, 1/60);
  assert.equal(back.lit, 1, 'stepping back in refills the glow');
  const legacy = {phase: 'floor', lit: 1};
  E.elevStayLit(legacy, false);
  assert.ok(Math.abs(legacy.lit - 0.85) < 1e-9, 'no dt keeps the old per-call drain for net events');
});

test('GB-35: runtime passes dt, hints when the glow fades, and has a safe moment for hazards', () => {
  assert.ok(runtime.includes('ElevRules.elevStayLit(run, lit, dt);'));
  assert.ok(runtime.includes("Hop back into the night-light circle!"));
  assert.ok(runtime.includes('elv.safeT = 1.0; elv.litHint = false;'));
  assert.ok(runtime.includes("if (hr && hr.why === 'guard'){"));
  assert.ok(!/ElevRules\.elevTouchHazard\(run\);\n\s*\}\);/.test(runtime), 'hazards go through elevHazardHit');
  // dev files stay verbatim in index.html
  for (const s of ['ElevRules.elevStayLit(run, lit, dt);', 'const elevHazardHit = () => {', 'elv.safeT = 1.0; elv.litHint = false;', "const drain = (dt != null && isFinite(+dt)) ? Math.max(0, +dt) * (soft ? 0.2 : 0.34) : (soft ? 0.08 : 0.15);"]) assert.ok(html.includes(s), 'index.html missing: ' + s);
  assert.ok(logic.includes('function elevStayLit(run, lit, dt){'));
});

test('GB-35: a damaged owned-items save cannot stop the hub from loading', () => {
  assert.ok(html.includes("let owned = new Set((v => Array.isArray(v) ? v.filter(x => typeof x === 'string' || typeof x === 'number') : [])(load('rubloxOwned', [])));"));
  assert.ok(!html.includes("let owned = new Set(load('rubloxOwned', []));"));
});

test('GB-35: accessibility and polish bits are wired', () => {
  assert.match(html, /@media \(prefers-reduced-motion: reduce\)\{/);
  assert.match(html, /id="themeBtn"[^>]*aria-label="Light or dark mode"/);
  assert.match(html, /id="oMute"[^>]*aria-label="Sound on or off"/);
  assert.match(html, /id="oPause"[^>]*aria-label="Pause"/);
  const css = fs.readFileSync(path.join(ROOT, 'dev/t302/hud.css'), 'utf8');
  const rule = '#hiveQuestList [data-hq]{flex:0 0 auto;min-height:40px';
  assert.ok(css.includes(rule) && html.includes(rule), 'hive quest buttons styled in dev and index.html');
});
