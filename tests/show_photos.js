const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const R = require('../dev/t297/showphotos_logic.js');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const src = fs.readFileSync(path.join(__dirname, '..', 'dev/t297/showphotos_logic.js'), 'utf8');

const tiny = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';

test('showphotos_logic.js lives in index.html verbatim', () => {
  assert.ok(html.includes(src.replace(/\n$/, '')) || html.includes(src), 'showphotos_logic.js is in index.html verbatim');
  assert.match(html, /rubloxShowPhotos/);
  assert.equal(R.SPW_KEY, 'rubloxShowPhotos');
  assert.equal(R.SPW_COINS, 0);
  assert.equal(R.SPW_MAX, 12);
  assert.equal(R.SPW_SLOTS, 6);
  assert.match(html, /psSnapBtn/);
  assert.match(html, /Photo Wall/);
  assert.match(html, /Snap Moment/);
});

test('snaps pay 0 coins, cap at 12, and keep pinned photos when trimming', () => {
  let st = R.spwFresh();
  const first = R.spwAdd(st, {id:'snap-keep', title:'Gold Trophy', thumb:tiny, ring:'Talent Show', when:1}, 1);
  assert.equal(first.ok, true);
  assert.equal(first.coins, 0);
  st = first.state;
  const pin = R.spwPin(st, 0, 'snap-keep');
  assert.equal(pin.ok, true);
  st = pin.state;
  for (let i = 0; i < 14; i++){
    const rec = R.spwAdd(st, {id:'snap-' + i, title:'Moment ' + i, thumb:tiny, ring:'Trick Contest', when:10 + i}, 10 + i);
    assert.equal(rec.ok, true);
    assert.equal(rec.coins, 0);
    st = rec.state;
  }
  assert.equal(st.photos.length, 12);
  assert.ok(st.photos.some(p => p.id === 'snap-keep'), 'pinned photo is kept when the cap trims oldest snaps');
  assert.equal(st.wall[0], 'snap-keep');
  const gone = R.spwDelete(st, 'snap-keep');
  assert.equal(gone.ok, true);
  assert.equal(gone.coins, 0);
  assert.equal(gone.state.wall[0], null);
  assert.equal(gone.state.photos.some(p => p.id === 'snap-keep'), false);
});

test('snap button is only armed during or after a show', () => {
  assert.equal(R.spwCanSnap({}), false);
  assert.equal(R.spwCanSnap({show:true}), true);
  assert.equal(R.spwCanSnap({runwayOn:true}), true);
  assert.equal(R.spwCanSnap({after:true}), true);
  assert.equal(R.spwCanSnap({scorecards:true}), true);
  assert.match(R.spwTitle('Pet Fashion Runway', 'Stage Pal', 'Gold Trophy'), /Fashion Runway/);
});
