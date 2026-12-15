  /* ===== New Dream House furniture (Dream House furniture pack 2) =====
     12 original cozy pieces sold in the Furniture Store for Dream House milestone coins, priced like the existing
     furniture (4-14). Bought pieces go into stock like any other furniture, save in the house, and friends who visit see them. */
  function dhNewIs(id){ return typeof DH_NEW_FURN !== 'undefined' && DH_NEW_FURN.some(f => f.id === id); }
  function dhNewBox(id){ const f = (typeof DH_NEW_FURN !== 'undefined') ? DH_NEW_FURN.find(x => x.id === id) : null; return f ? {w: f.w, h: f.h, d: f.d} : null; }
  function dhNewBuild(id, g, add, box, solid, M){
    const T = THREE, mat = (c, o) => dhMat(c, o), glow = (c, i) => dhMat(c, {emissive: c, emissiveIntensity: i == null ? .6 : i});
    const cyl = (r0, r1, h, m, x, y, z, seg) => add(new T.Mesh(new T.CylinderGeometry(r0, r1, h, seg || 12), m), x, y, z);
    const sph = (r, m, x, y, z) => add(new T.Mesh(new T.SphereGeometry(r, 10, 8), m), x, y, z);
    const tor = (r, t, m, x, y, z, rx) => { const o = add(new T.Mesh(new T.TorusGeometry(r, t, 8, 20), m), x, y, z); if (rx) o.rotation.x = rx; return o; };
    const flat = id === 'nfflakerug' || id === 'nfbeanbag';
    const f = DH_NEW_FURN.find(x => x.id === id);
    if (f && !flat){ const s = solid(f.w * .9, f.h, f.d * .9, 0, f.h / 2, 0, mat('#ffffff')); s.visible = false; }   // bump box, not drawn
    const wood = mat('#a8703f'), dark = mat('#5a3a24'), white = mat('#fffaf0'), pink = mat('#ff9ec4'), mint = mat('#8fe3c0'), lav = mat('#c3a6f5'), sky = mat('#8fd0ff'), gold = glow('#ffd23f', .45);
    if (id === 'nfcanopybed'){
      [[-.72, -.52], [.72, -.52], [-.72, .52], [.72, .52]].forEach(([x, z]) => cyl(.035, .035, 1.55, white, x, .775, z, 8));
      add(box(1.6, .22, 1.2, wood), 0, .11, 0);
      add(box(1.5, .16, 1.1, white), 0, .3, 0);
      add(box(1.5, .1, .72, lav), 0, .42, .19);
      add(box(.5, .12, .32, pink), 0, .43, -.36);
      add(box(1.62, .08, 1.22, white), 0, 1.56, 0);
      add(box(1.66, .16, .05, pink), 0, 1.46, .6); add(box(1.66, .16, .05, pink), 0, 1.46, -.6);
      [-.8, .8].forEach(x => add(box(.05, .5, 1.22, mat('#ffe3f0', {transparent: true, opacity: .55, depthWrite: false})), x, 1.25, 0));
      [[-.72, -.52], [.72, -.52], [-.72, .52], [.72, .52]].forEach(([x, z]) => sph(.06, gold, x, 1.6, z));
      const heart = sph(.07, pink, 0, 1.72, 0); heart.scale.set(1.2, .9, .6);
    }
    else if (id === 'nfmoonlamp'){
      cyl(.18, .22, .06, dark, 0, .03, 0, 14); cyl(.025, .025, .9, mat('#c9a13a'), 0, .5, 0, 8);
      const moon = tor(.22, .07, glow('#fff1b0', .8), 0, 1.2, 0); moon.scale.set(1, 1, .8);
      sph(.1, glow('#fff7d6', .9), .04, 1.2, 0);
      [[-.26, 1.45], [.3, 1.38], [.26, 1.0]].forEach(([x, y]) => { const s = add(box(.07, .07, .03, gold), x, y, 0); s.rotation.z = Math.PI / 4; });
    }
    else if (id === 'nfflakerug'){
      cyl(1.0, 1.0, .025, sky, 0, .013, 0, 28); cyl(.82, .82, .026, white, 0, .014, 0, 28); cyl(.3, .3, .027, lav, 0, .015, 0, 20);
      for (let i = 0; i < 6; i++){
        const a = i / 6 * Math.PI * 2;
        const arm = add(box(.56, .028, .07, sky), Math.cos(a) * .5, .016, Math.sin(a) * .5); arm.rotation.y = -a;
        [-1, 1].forEach(k => { const br = add(box(.16, .028, .05, sky), Math.cos(a) * .66 - Math.sin(a) * k * .07, .016, Math.sin(a) * .66 + Math.cos(a) * k * .07); br.rotation.y = -a - k * .7; });
      }
    }
    else if (id === 'nfminitree'){
      cyl(.22, .18, .3, mat('#c8453a'), 0, .15, 0, 12); cyl(.23, .23, .05, white, 0, .3, 0, 12);
      [[.38, .42, .32], [.3, .38, .66], [.2, .34, .96]].forEach(([r, h, y], i) => cyl(0, r, h, mat(['#2b8f52', '#37a862', '#45bd74'][i]), 0, y + h / 2, 0, 8));
      ['#ff4d5e', '#ffd23f', '#4cc9f0', '#ff6fb5', '#ffd23f', '#ff4d5e'].forEach((c, i) => { const a = i * 1.9, lv = i % 3, r = [.3, .22, .14][lv]; sph(.035, mat(c), Math.sin(a) * r, [.5, .82, 1.08][lv], Math.cos(a) * r); });
      const st = add(box(.12, .12, .04, gold), 0, 1.34, 0); st.rotation.z = Math.PI / 4;
    }
    else if (id === 'nffern'){
      cyl(.16, .12, .26, mat('#e8a36b'), 0, .13, 0, 10);
      for (let i = 0; i < 7; i++){
        const a = i / 7 * Math.PI * 2, leaf = add(box(.06, .5, .02, mat(i % 2 ? '#3fae63' : '#2f8f4e')), Math.sin(a) * .14, .5, Math.cos(a) * .14);
        leaf.rotation.y = a; leaf.rotation.x = Math.cos(a) * .55; leaf.rotation.z = -Math.sin(a) * .55;
      }
      sph(.08, mat('#57c878'), 0, .34, 0);
    }
    else if (id === 'nfcubby'){
      solid(1.2, 1.0, .36, 0, .5, 0, wood);
      add(box(1.08, .88, .02, mat('#f3dcc0')), 0, .5, .17);
      [-.36, 0, .36].forEach(x => { add(box(.03, .88, .04, dark), x, .5, .18); });
      add(box(1.08, .03, .04, dark), 0, .5, .18);
      // top row: books and a teddy; bottom row: toy blocks and a ball
      ['#ff6fb5', '#3a86ff', '#ffd23f', '#2ec27e'].forEach((c, i) => add(box(.06, .24, .2, mat(c)), -.68 + i * .07, .66, .1));
      sph(.09, mat('#b5793f'), -.02, .64, .08); sph(.06, mat('#b5793f'), -.02, .76, .08); [-.07, .03].forEach(x => sph(.03, mat('#b5793f'), x, .8, .08));
      [[-.01, .0], [.05, .0]].forEach(([x]) => sph(.012, dark, x, .77, .135));
      add(box(.12, .12, .12, mat('#ff4d5e')), .52, .6, .08);
      add(box(.12, .12, .12, sky), .6, .72, .08);
      sph(.1, mint, -.52, .18, .08); add(box(.14, .14, .14, lav), -.16, .16, .08);
      add(box(.12, .12, .12, mat('#ffd23f')), .2, .16, .08); sph(.08, pink, .52, .16, .08);
    }
    else if (id === 'nfbeanbag'){
      const body = sph(.5, lav, 0, .3, 0); body.scale.set(1, .62, 1);
      const top = sph(.3, mat('#d8c6fa'), 0, .5, -.08); top.scale.set(1, .6, .9);
      sph(.05, pink, .2, .5, .25);
    }
    else if (id === 'nfarmchair'){
      [[-.34, -.3], [.34, -.3], [-.34, .3], [.34, .3]].forEach(([x, z]) => add(box(.07, .1, .07, dark), x, .05, z));
      solid(.8, .26, .76, 0, .23, 0, mint);
      add(box(.6, .14, .6, mat('#b6f0d8')), 0, .42, .04);
      add(box(.8, .62, .16, mint), 0, .62, -.32);
      add(box(.62, .46, .08, mat('#b6f0d8')), 0, .62, -.22);
      [-1, 1].forEach(k => { add(box(.14, .36, .76, mint), k * .4, .5, 0); add(box(.16, .08, .6, white), k * .4, .7, .02); });
      add(box(.3, .26, .1, pink), 0, .64, -.16);
    }
    else if (id === 'nfnightstand'){
      [[-.2, -.16], [.2, -.16], [-.2, .16], [.2, .16]].forEach(([x, z]) => add(box(.05, .12, .05, dark), x, .06, z));
      solid(.52, .5, .42, 0, .37, 0, white);
      add(box(.42, .16, .02, lav), 0, .46, .215); sph(.025, gold, 0, .46, .23);
      add(box(.42, .14, .02, pink), 0, .24, .215); sph(.025, gold, 0, .24, .23);
      add(box(.56, .05, .46, wood), 0, .645, 0);
      cyl(.06, .05, .1, mat('#e8f4ff'), .12, .72, .04, 10); sph(.045, white, .12, .79, .04);
      add(box(.16, .05, .12, mat('#ff6fb5')), -.12, .67, -.04);
    }
    else if (id === 'nfchest'){
      solid(1.0, .5, .56, 0, .25, 0, sky);
      const lid = add(box(1.04, .12, .6, mat('#b5e1ff')), 0, .56, 0);
      add(box(.1, .52, .58, white), -.3, .26, 0); add(box(.1, .52, .58, white), .3, .26, 0);
      add(box(.1, .12, .62, white), -.3, .56, 0); add(box(.1, .12, .62, white), .3, .56, 0);
      add(box(.08, .1, .03, gold), 0, .46, .29);
      sph(.09, mat('#b5793f'), -.36, .7, -.05); sph(.05, pink, .34, .66, .05);
      add(box(.14, .14, .14, mat('#ffd23f')), .05, .68, -.08);
    }
    else if (id === 'nfbasket'){
      cyl(.26, .22, .34, mat('#c99a5b'), 0, .17, 0, 14);
      for (let y = .06; y < .34; y += .08) tor(.245 - (0.34 - y) * .1, .012, mat('#a87a3f'), 0, y, 0, Math.PI / 2);
      tor(.26, .025, mat('#a87a3f'), 0, .34, 0, Math.PI / 2);
      [[-.1, '#ff6fb5'], [.08, '#8fd0ff'], [0, '#ffd23f']].forEach(([x, c], i) => sph(.1, mat(c), x, .38 + (i === 2 ? .06 : 0), (i - 1) * .05));
      const n1 = cyl(.008, .008, .34, mat('#d9d9e3'), .1, .5, .06, 5); n1.rotation.z = .5; const n2 = cyl(.008, .008, .34, mat('#d9d9e3'), .13, .5, .02, 5); n2.rotation.z = .3; n2.rotation.x = .3;
    }
    else if (id === 'nfbench'){
      solid(1.4, .4, .5, 0, .2, 0, white);
      add(box(1.44, .14, .54, pink), 0, .47, 0);
      add(box(1.4, .5, .08, white), 0, .7, -.22);
      [-.66, .66].forEach(x => add(box(.08, .34, .5, white), x, .66, 0));
      add(box(.3, .22, .12, lav), -.36, .64, -.12); add(box(.3, .22, .12, mint), .36, .64, -.12);
      [-.6, -.3, 0, .3, .6].forEach(x => sph(.02, lav, x, .2, .255));
    }
    else if (id === 'nfdesk'){
      add(box(1.2, .06, .6, white), 0, .72, 0);
      [[-.54, -.24], [.54, -.24], [-.54, .24], [.54, .24]].forEach(([x, z]) => add(box(.06, .7, .06, lav), x, .35, z));
      add(box(.36, .22, .5, lav), .38, .58, 0); sph(.025, gold, .38, .58, .26);
      add(box(.3, .02, .22, white), -.2, .76, .02);
      add(box(.26, .012, .18, sky), -.2, .775, .02);
      cyl(.05, .05, .12, pink, .18, .81, -.14, 10);
      ['#ff4d5e', '#ffd23f', '#2ec27e'].forEach((c, i) => cyl(.008, .008, .16, mat(c), .16 + i * .02, .9, -.14, 5));
      // little stool in front
      cyl(.16, .16, .04, pink, 0, .4, .52, 12); [[-.1, .44], [.1, .44], [0, .62]].forEach(([x, z]) => add(box(.04, .38, .04, lav), x, .19, z));
    }
  }
