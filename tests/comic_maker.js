// GB-23: Comic Strip Maker standalone creation.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(ROOT, 'comic-maker/index.html'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const OG = require(path.join(ROOT, 'dev/othergames/othergames.js'));

function loadComic() {
  const a = page.indexOf('// ----- BEGIN COMIC_MAKER -----');
  const b = page.indexOf('// ----- END COMIC_MAKER -----');
  assert.ok(a >= 0 && b > a, 'COMIC_MAKER helpers are marked for tests');
  const keys = ['COMIC_LAYOUTS','COMIC_BACKGROUNDS','COMIC_STICKERS','COMIC_BUBBLES','COMIC_STORAGE_KEY','COMIC_EXPORT_SCALE','comicLayout','comicPageSize','comicPanelRects','comicTitleRect','comicBlankPanel','comicNew','comicClone','comicResizeLayout','comicValid','comicParseStore','comicCount','comicHitPanel','comicHitBubble','comicHitSticker','comicExportSize'];
  const ctx = { Math, Array };
  vm.runInNewContext(
    page.slice(a, b + '// ----- END COMIC_MAKER -----'.length)
      + '\n' + keys.map(k => 'this.' + k + '=' + k + ';').join(''),
    ctx
  );
  return ctx;
}

test('Comic Strip Maker is self-contained and wired for mouse, touch, and Xbox', () => {
  assert.match(page, /<title>Comic Strip Maker<\/title>/);
  assert.match(page, /viewport-fit=cover/);
  assert.match(page, /width=device-width/);
  assert.match(page, /100dvh/);
  assert.match(page, /🏠 Tessa's Home/);
  assert.match(page, /href="\.\.\/"/);
  assert.match(page, /pointerdown/);
  assert.match(page, /touch-action:\s*none/);
  assert.match(page, /getGamepads/);
  assert.match(page, /edge\(4\)/); // LB
  assert.match(page, /edge\(5\)/); // RB
  assert.match(page, /edge\(0\)/); // A
  assert.match(page, /edge\(1\).*location\.href = '\.\.\//);
  assert.doesNotMatch(page, /src="[^"]+\.(png|jpg|js|css|mp3|wav|ogg)"/);
  assert.doesNotMatch(page, /Obby\.|GAMES|setCoins|buildGames/);
  assert.doesNotMatch(page, /disney|pokemon|barbie|mario|nintendo|fortnite/i);
  for (const id of ['drawBtn','eraserBtn','undoBtn','speechBtn','thoughtBtn','captionBtn','saveBtn','galleryBtn','downloadBtn','homeLink','editText','page']) {
    assert.match(page, new RegExp('id="' + id + '"'));
  }
  for (const bg of ['sky','meadow','bedroom','space','sunset','halftone','white']) {
    assert.match(page, new RegExp("id: '" + bg + "'"));
  }
  for (const s of ['girl','cat','bunny','dog','sparkles','pow','yay','whoa','zap','smile']) {
    assert.match(page, new RegExp("id: '" + s + "'"));
  }
});

test('comicMakerV1 is an optional gallery key with 2, 3, 4 and 6 panel layouts', () => {
  const C = loadComic();
  assert.equal(C.COMIC_STORAGE_KEY, 'comicMakerV1');
  assert.equal(C.COMIC_EXPORT_SCALE, 2);
  assert.deepEqual([...C.COMIC_LAYOUTS].map(l => l.id), ['2', '3', '4', '6']);
  assert.equal(C.comicLayout('4').count, 4);
  assert.equal(C.comicLayout('6').cols, 2);
  assert.equal(C.comicLayout('6').rows, 3);
  const c3 = C.comicNew('3');
  assert.equal(c3.layout, '3');
  assert.equal(c3.panels.length, 3);
  assert.equal(c3.title, 'My Comic');
  assert.ok(C.comicValid(c3));
  const c6 = C.comicResizeLayout(c3, '6');
  assert.equal(c6.panels.length, 6);
  const c2 = C.comicResizeLayout(c6, '2');
  assert.equal(c2.panels.length, 2);
  assert.equal(C.comicParseStore(undefined).comics.length, 0);
  assert.equal(C.comicCount('nope'), 0);
  assert.equal(C.comicCount({ v: 1, comics: [c3, { layout: 'nope' }] }), 1);
  const sz = C.comicPageSize('4');
  const rects = [...C.comicPanelRects('4', sz.w, sz.h, sz.titleH)];
  assert.equal(rects.length, 4);
  assert.ok(rects[0].y >= sz.titleH, 'panels sit below the title banner');
  assert.equal(C.comicHitPanel(rects, rects[3].x + 2, rects[3].y + 2), 3);
  assert.equal(C.comicHitPanel(rects, 0, 0), -1);
  const ex = C.comicExportSize(c3, 2);
  assert.equal(ex.width, C.comicPageSize('3').w * 2);
  const tr = C.comicTitleRect(sz.w, sz.titleH);
  assert.ok(tr.w > 100 && tr.h > 20);
});

test('speech bubbles and stickers can be hit-tested and backgrounds cover the set', () => {
  const C = loadComic();
  assert.deepEqual([...C.COMIC_BACKGROUNDS].map(b => b.id), ['sky','meadow','bedroom','space','sunset','halftone','white']);
  assert.ok(C.COMIC_STICKERS.some(s => s.id === 'girl'));
  assert.ok(C.COMIC_STICKERS.some(s => s.id === 'pow' && s.name === 'POW!'));
  assert.deepEqual([...C.COMIC_BUBBLES].map(b => b.id), ['speech','thought','caption']);
  const p = C.comicBlankPanel();
  p.bubbles.push({ type: 'speech', x: 0.5, y: 0.4, w: 0.4, h: 0.24, text: 'Hi!' });
  p.stickers.push({ id: 'cat', x: 0.2, y: 0.7, s: 0.3 });
  assert.equal(C.comicHitBubble(p, 0.5, 0.4), 0);
  assert.equal(C.comicHitBubble(p, 0.05, 0.05), -1);
  assert.equal(C.comicHitSticker(p, 0.2, 0.7), 0);
});

test('Comic Strip Maker is listed on Tessa\'s Creations with a live save badge', () => {
  const g = OG.OTHER_GAMES.find(x => x.id === 'comic-maker');
  assert.ok(g);
  assert.equal(g.name, 'Comic Strip Maker');
  assert.equal(OG.otherGameHref(g), 'comic-maker/');
  assert.match(g.tag, /comic|speech|panel/i);
  assert.ok(fs.existsSync(path.join(ROOT, 'comic-maker/index.html')));
  assert.equal(typeof OG.drawComicMakerThumb, 'function');
  assert.equal(OG.tessaComicCount({}), 0);
  assert.equal(OG.tessaComicCount({ comicMakerV1: 'nope' }), 0);
  const rec = { id: 'a', title: 'Wow', layout: '3', panels: [{ bg: 'white', strokes: [], stickers: [], bubbles: [] }, { bg: 'white', strokes: [], stickers: [], bubbles: [] }, { bg: 'white', strokes: [], stickers: [], bubbles: [] }] };
  assert.equal(OG.tessaComicCount({ comicMakerV1: { v: 1, comics: [rec, rec] } }), 2);
  const empty = OG.tessaBadgeHtml({ id: 'comic-maker' }, { comic: 0 });
  assert.match(empty, /Make a comic/);
  const some = OG.tessaBadgeHtml({ id: 'comic-maker' }, { comic: 2 });
  assert.match(some, /2 comics/);
  const counts = OG.tessaCountsFromStore({ comicMakerV1: { v: 1, comics: [rec] } });
  assert.equal(counts.comic, 1);
  const calls = [];
  const ctx = {
    createLinearGradient(){ return { addColorStop(){} }; },
    fillRect(...a){ calls.push(['fillRect', a]); },
    beginPath(){}, moveTo(){}, lineTo(){}, arc(){}, ellipse(){}, closePath(){}, fill(){}, stroke(){}, strokeRect(){}, fillText(){},
    set fillStyle(v){}, set strokeStyle(v){}, set lineWidth(v){}, set lineCap(v){}, set font(v){}, set textAlign(v){}, set textBaseline(v){}
  };
  OG.drawComicMakerThumb(ctx, 320, 200);
  OG.drawOtherGameThumb({ id: 'comic-maker' }, ctx, 320, 200);
  assert.ok(calls.length >= 1);
  assert.match(html, /id: 'comic-maker'/);
  assert.match(html, /comicMakerV1/);
});
