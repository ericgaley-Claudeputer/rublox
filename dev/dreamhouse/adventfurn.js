  /* ===== Advent Calendar furniture for Dream House Builders =====
     11 festive pieces (original Rublox art, built from boxes/cones/spheres). They are free furniture that only show in the
     Furniture Store once the matching Advent door was opened (advHasFurn). They are normal floor furniture after that, so they
     save in the house like any other piece and friends who visit see them in the host's snapshot. */
  function dhAdvHas(id){ try { return typeof advHasFurn === 'function' && !!advHasFurn(id); } catch (e){ return false; } }
  function dhAdvIs(id){ return DH_ADV_FURN.some(f => f.id === id); }
  function dhAdvBox(id){ const f = DH_ADV_FURN.find(x => x.id === id); return f ? {w: f.w, h: f.h, d: f.d} : null; }
  function dhAdvBuild(id, g, add, box, solid, M){
    const T = THREE, mat = (c, o) => dhMat(c, o), glow = (c, i) => dhMat(c, {emissive: c, emissiveIntensity: i == null ? .6 : i});
    const cyl = (r0, r1, h, m, x, y, z, seg) => add(new T.Mesh(new T.CylinderGeometry(r0, r1, h, seg || 12), m), x, y, z);
    const sph = (r, m, x, y, z) => add(new T.Mesh(new T.SphereGeometry(r, 10, 8), m), x, y, z);
    const tor = (r, t, m, x, y, z, rx) => { const o = add(new T.Mesh(new T.TorusGeometry(r, t, 8, 20), m), x, y, z); if (rx) o.rotation.x = rx; return o; };
    const blk = (w, h, d, x, y, z) => { const s = solid(w, h, d, x, y, z, mat('#ffffff')); s.visible = false; return s; };   // walls the player bumps into, not drawn
    const anim = []; g.userData.advAnim = anim;
    const f = DH_ADV_FURN.find(x => x.id === id); if (f) blk(f.w * .9, f.h, f.d * .9, 0, f.h / 2, 0);
    const wood = mat('#8a5a36'), dark = mat('#3b2a20'), red = mat('#d63a4a'), white = mat('#fffaf0'), gold = glow('#ffd23f', .5);
    if (id === 'advtree'){
      add(box(.4, .22, .4, mat('#b5413a')), 0, .11, 0);
      cyl(.07, .09, .3, dark, 0, .33, 0, 8);
      [[.6, .55, .22], [.48, .5, .72], [.34, .46, 1.18]].forEach(([r, h, y], i) => cyl(0, r, h, mat(['#1f8a4c', '#2ea35e', '#3bb86f'][i]), 0, y + .1 + h / 2 - .2, 0, 9));
      const lights = [];
      ['#ff4d5e', '#ffd23f', '#4cc9f0', '#ff6fb5', '#7ee0c3', '#ffd23f', '#ff4d5e', '#4cc9f0'].forEach((c, i) => {
        const a = i * 2.4, lv = i % 3, r = [.48, .36, .24][lv], y = [.42, .9, 1.34][lv] + (i % 2) * .08;
        lights.push(sph(.055, glow(c, .6), Math.sin(a) * r, y, Math.cos(a) * r));
      });
      const star = add(box(.2, .2, .06, gold), 0, 1.8, 0); star.rotation.z = Math.PI / 4; const star2 = add(box(.2, .2, .06, gold), 0, 1.8, 0);
      anim.push(t => { lights.forEach((l, i) => { l.material.emissiveIntensity = .25 + .55 * (.5 + .5 * Math.sin(t * 3 + i * 1.3)); }); star.rotation.y = t * .8; star2.rotation.y = t * .8; });
    }
    else if (id === 'advwreath'){
      add(box(.5, .05, .34, dark), 0, .025, 0); cyl(.035, .035, 1.0, wood, 0, .55, 0, 8);
      const ring = tor(.36, .1, mat('#1f8a4c'), 0, 1.22, 0); ring.scale.set(1, 1, .6);
      for (let i = 0; i < 12; i++){ const a = i / 12 * Math.PI * 2; sph(.07, mat(i % 2 ? '#2ea35e' : '#1c7a42'), Math.cos(a) * .36, 1.22 + Math.sin(a) * .36, .03); }
      [[.28, 1.4], [-.2, 1.46], [.05, 1.0], [-.3, 1.12]].forEach(([x, y]) => sph(.04, mat('#d63a4a'), x, y, .09));
      const b1 = add(box(.2, .14, .05, red), -.1, .88, .09); b1.rotation.z = .5; const b2 = add(box(.2, .14, .05, red), .1, .88, .09); b2.rotation.z = -.5; add(box(.07, .07, .06, mat('#a02634')), 0, .88, .1);
      const tails = [add(box(.07, .28, .03, red), -.06, .7, .09), add(box(.07, .28, .03, red), .06, .7, .09)]; tails[0].rotation.z = .2; tails[1].rotation.z = -.2;
    }
    else if (id === 'advcocoa'){
      cyl(.34, .34, .04, white, 0, .02, 0, 18);
      cyl(.24, .21, .36, mat('#e8f4ff'), 0, .22, 0, 18); cyl(.245, .245, .09, red, 0, .3, 0, 18);
      [0, 1, 2, 3, 4, 5].forEach(i => { const a = i / 6 * Math.PI * 2; sph(.02, white, Math.cos(a) * .23, .3, Math.sin(a) * .23); });
      tor(.12, .035, mat('#e8f4ff'), .27, .24, 0, 0).rotation.y = Math.PI / 2;
      cyl(.2, .2, .02, mat('#6b3a1a'), 0, .4, 0, 18);
      [[-.06, -.04], [.07, .0], [0, .08]].forEach(([x, z], i) => { const m = add(box(.11, .09, .11, white), x, .46, z); m.rotation.y = i; });
      const steam = [0, 1, 2].map(i => cyl(.025, .04, .16, mat('#ffffff', {transparent: true, opacity: .45, depthWrite: false}), (i - 1) * .08, .6, 0, 8));
      anim.push(t => steam.forEach((s, i) => { s.position.y = .56 + ((t * .25 + i * .33) % 1) * .3; s.material.opacity = .5 * (1 - ((t * .25 + i * .33) % 1)); }));
    }
    else if (id === 'advginger'){
      add(box(1.2, .05, 1.0, white), 0, .025, 0);
      add(box(1.0, .46, .8, mat('#b9772f')), 0, .28, 0);
      [-1, 1].forEach(k => { const r = add(box(.72, .07, .96, mat('#8a4f22')), k * .27, .68, 0); r.rotation.z = -k * .62; add(box(.74, .03, .98, white), k * .27, .7, 0).rotation.z = -k * .62; });
      add(box(.16, .3, .16, mat('#8a4f22')), .28, .86, -.15); add(box(.18, .04, .18, white), .28, 1.0, -.15);
      add(box(.22, .34, .04, mat('#5a2d12')), 0, .22, .41); sph(.02, gold, .07, .22, .44);
      [-.3, .3].forEach(x => { add(box(.2, .18, .03, glow('#ffe08a', .55)), x, .34, .41); add(box(.22, .03, .04, white), x, .45, .41); });
      ['#ff4d5e', '#4cc9f0', '#ffd23f', '#2ec27e', '#ff6fb5'].forEach((c, i) => sph(.045, mat(c), -.38 + i * .19, .56 + (i % 2) * .04, .46));
      [[-.5, .5], [.5, .5]].forEach(([x, z], i) => { cyl(.025, .025, .5, mat('#ffffff'), x, .3, z, 6); for (let y = .12; y < .5; y += .14) add(box(.06, .05, .06, red), x, y, z); });
    }
    else if (id === 'advstocking'){
      add(box(.9, .05, .3, dark), 0, .025, 0); cyl(.035, .035, 1.25, wood, -.38, .65, 0, 8);
      add(box(.86, .04, .04, wood), 0, 1.25, 0);
      [[-.22, '#d63a4a'], [.08, '#2ea35e'], [.36, '#4c7be0']].forEach(([x, c]) => {
        add(box(.1, .05, .02, mat('#d4a574')), x, 1.22, .02);
        add(box(.2, .5, .1, mat(c)), x, .94, .03); add(box(.3, .15, .1, mat(c)), x + .05, .64, .03); add(box(.24, .09, .12, white), x, 1.14, .03);
        sph(.03, white, x + .17, .66, .08);
      });
    }
    else if (id === 'advpresents'){
      const col = [['#4c7be0', '#ffd23f'], ['#ff6fb5', '#ffffff'], ['#2ea35e', '#d63a4a']];
      const one = (w, h, x, y, z, i, ry) => { const b = add(box(w, h, w, mat(col[i][0])), x, y + h / 2, z); b.rotation.y = ry || 0; const r1 = add(box(w + .02, h + .02, .07, mat(col[i][1])), x, y + h / 2, z); r1.rotation.y = ry || 0; const r2 = add(box(.07, h + .02, w + .02, mat(col[i][1])), x, y + h / 2, z); r2.rotation.y = ry || 0;
        [-1, 1].forEach(k => { const bow = add(box(.14, .08, .05, mat(col[i][1])), x + k * .07, y + h + .04, z); bow.rotation.z = k * .5; }); };
      one(.7, .6, 0, 0, 0, 0); one(.5, .42, .06, .6, -.02, 1, .4); one(.36, .3, -.05, 1.02, 0, 2, -.3);
      sph(.03, gold, -.05, 1.34, 0);
    }
    else if (id === 'advnutcracker'){
      const blue = mat('#2c4db3'), skin = mat('#f1c27d');
      [-.09, .09].forEach(x => { add(box(.14, .4, .16, red), x, .38, 0); add(box(.16, .1, .2, mat('#1a1a22')), x, .08, .02); });
      add(box(.36, .5, .24, blue), 0, .85, 0); add(box(.38, .06, .26, gold), 0, .64, 0);
      [.78, .9, 1.02].forEach(y => sph(.025, gold, 0, y, .13));
      [-1, 1].forEach(k => { add(box(.1, .42, .12, blue), k * .25, .86, 0); sph(.06, white, k * .25, .62, 0); });
      sph(.17, skin, 0, 1.24, 0); add(box(.22, .1, .1, white), 0, 1.15, .1);
      [-.06, .06].forEach(x => sph(.025, mat('#1d2340'), x, 1.27, .15)); sph(.03, mat('#e08a6a'), 0, 1.21, .16);
      cyl(.17, .15, .5, mat('#c4262e'), 0, 1.6, 0, 10); add(box(.36, .06, .3, gold), 0, 1.4, 0); sph(.05, white, 0, 1.88, 0);
    }
    else if (id === 'advsnowman'){
      const snow = mat('#fafdff');
      sph(.42, snow, 0, .42, 0); sph(.31, snow, 0, .98, 0); sph(.23, snow, 0, 1.4, 0);
      cyl(.0, .035, .24, mat('#ff9f1c'), 0, 1.4, .3, 8).rotation.x = Math.PI / 2;
      [-.08, .08].forEach(x => sph(.025, mat('#1d2340'), x, 1.47, .2));
      [.9, 1.0, 1.1].forEach(y => sph(.03, mat('#1d2340'), 0, y, .3));
      tor(.2, .045, red, 0, 1.2, 0, Math.PI / 2); add(box(.1, .3, .05, red), .12, 1.05, .2);
      cyl(.17, .17, .03, mat('#1d2340'), 0, 1.6, 0, 14); cyl(.12, .12, .2, mat('#1d2340'), 0, 1.72, 0, 14); cyl(.125, .125, .05, red, 0, 1.64, 0, 14);
      [-1, 1].forEach(k => { const a = add(box(.5, .035, .035, wood), k * .5, 1.05, 0); a.rotation.z = k * .4; });
    }
    else if (id === 'advlanterns'){
      add(box(1.1, .06, .4, wood), 0, .03, 0);
      const lamps = [];
      [[-.36, .5], [0, .75], [.36, .5]].forEach(([x, h], i) => {
        cyl(.025, .025, h - .1, dark, x, .06 + (h - .1) / 2, 0, 6);
        cyl(.13, .1, .05, dark, x, h, 0, 8);
        lamps.push(cyl(.12, .12, .3, glow(['#ffd98a', '#ffb38a', '#ffe9a8'][i], .6), x, h + .17, 0, 8));
        cyl(.0, .15, .1, dark, x, h + .37, 0, 8); sph(.025, gold, x, h + .44, 0);
      });
      anim.push(t => lamps.forEach((l, i) => { l.material.emissiveIntensity = .4 + .3 * (.5 + .5 * Math.sin(t * 2.2 + i * 2)); }));
    }
    else if (id === 'advfireplace'){
      const brick = mat('#a9432f'), brick2 = mat('#8e3626');
      add(box(1.7, .12, .6, mat('#6e6a73')), 0, .06, .05);
      [-1, 1].forEach(k => add(box(.34, 1.2, .5, k > 0 ? brick : brick2), k * .63, .72, 0));
      add(box(1.7, .16, .56, wood), 0, 1.38, 0); add(box(1.0, .5, .5, brick), 0, 1.16, 0);
      add(box(1.0, .84, .06, mat('#1d1620')), 0, .6, -.2);
      [-.18, .12].forEach((x, i) => { const l = cyl(.07, .07, .5, wood, x, .2, 0, 8); l.rotation.z = Math.PI / 2; l.rotation.y = i * .5; });
      const flames = [[-.18, .5, '#ff6a2b'], [0, .62, '#ffb02b'], [.18, .48, '#ff6a2b'], [0, .4, '#ffe066']].map(([x, h, c]) => cyl(0, .12, h, glow(c, .9), x, .12 + h / 2, -.02, 6));
      const hl = add(box(.8, .02, .3, glow('#ff9f43', .5)), 0, .13, 0);
      [-.3, 0, .3].forEach((x, i) => { add(box(.1, .28, .06, mat(['#d63a4a', '#2ea35e', '#4c7be0'][i])), x, 1.22, .28); });
      anim.push(t => { flames.forEach((fl, i) => { const s = .85 + .25 * Math.sin(t * 7 + i * 2.1); fl.scale.set(1, s, 1); fl.rotation.z = Math.sin(t * 5 + i) * .08; }); hl.material.emissiveIntensity = .35 + .2 * Math.sin(t * 6); });
    }
    else if (id === 'advstar'){
      cyl(.3, .34, .1, mat('#6f5a2a'), 0, .05, 0, 14); cyl(.07, .1, .8, mat('#c9a13a'), 0, .5, 0, 8);
      const shape = new T.Shape(); for (let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .22 : .5; const px = Math.cos(a) * r, py = Math.sin(a) * r; i ? shape.lineTo(px, py) : shape.moveTo(px, py); } shape.closePath();
      const geo = new T.ExtrudeGeometry(shape, {depth: .1, bevelEnabled: false});
      const star = new T.Mesh(geo, glow('#ffd23f', .75)); add(star, 0, 1.4, -.05);
      const orbit = [0, 1, 2, 3, 4, 5].map(i => sph(.035, glow(['#ffffff', '#ffe08a', '#bfe6ff'][i % 3], .8), 0, 1.4, 0));
      anim.push(t => { star.rotation.y = Math.sin(t * .8) * .6; star.position.y = 1.4 + Math.sin(t * 1.6) * .05; star.material.emissiveIntensity = .55 + .3 * Math.sin(t * 3);
        orbit.forEach((o, i) => { const a = t * 1.2 + i * 1.047; o.position.set(Math.cos(a) * .6, star.position.y + Math.sin(a * 2 + i) * .12, Math.sin(a) * .25); }); });
    }
  }
  function dhAdvAnimate(dt){
    if (!dh || !dh.meshes) return;
    const t = (dhAdvAnimate._t = (dhAdvAnimate._t || 0) + Math.min(.05, dt || .016));
    Object.keys(dh.meshes).forEach(k => (dh.meshes[k] || []).forEach(mesh => {
      const list = mesh && mesh.userData && mesh.userData.advAnim; if (!list || !list.length) return;
      list.forEach(fn => { try { fn(t); } catch (e){} });
    }));
  }
