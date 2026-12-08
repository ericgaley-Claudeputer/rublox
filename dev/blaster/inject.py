#!/usr/bin/env python3
"""Wire Blockshot Arena (mode 'blaster') into index.html. Safe to re-run: every step checks first."""
from __future__ import annotations
from pathlib import Path
import json
import sys

ROOT = Path(__file__).resolve().parents[2]
BUILD = "2026.11.30-40"
OLD_BUILD = "2026.11.30-39"


class InjectError(RuntimeError):
    pass


def replace_once(html, old, new, label):
    if new.strip() and new in html and old not in html:
        return html
    n = html.count(old)
    if n == 0:
        raise InjectError(f"missing needle for {label}")
    if n > 1:
        raise InjectError(f"needle for {label} matched {n} times")
    return html.replace(old, new, 1)


def insert_after(html, needle, extra, label, once=None):
    if once and once in html:
        return html
    return replace_once(html, needle, needle + extra, label)


def insert_before(html, needle, extra, label, once=None):
    if once and once in html:
        return html
    return replace_once(html, needle, extra + needle, label)


OLD_GAME_LINE = "  {id:'blaster', name:'Blockshot Arena', emoji:'🎯', tag:'A blocky first-person arena shooter! Pick one of 6 maps, poof silly bots (or real friends) with blocky handguns, rifles and shotguns, level up to unlock 10 guns, and collect skins. No blood, just poofs!', draw: drawBlaster, playable: true, isNew: true},\n"
GAME_LINE = "  {id:'blaster', name:'Blockshot Arena', emoji:'🎯', tag:'A blocky first-person arena shooter! 10 maps and 5 modes: Free-for-All, Team Battle, Gun Game, King of the Hill and Last One Standing. Poof silly bots (or real friends) with blocky guns, level up to unlock 10 guns, and collect gun skins, outfits and victory emotes. No blood, just poofs!', draw: drawBlaster, playable: true, isNew: true},\n"
RESET_LINE = "    {id:'blaster', name:'Blockshot Arena', emoji:'🎯', keys:['rubloxBlasterV1']},\n"
OLD_CTRL_LINE = "  blaster: {kb: ['Mouse: look (click to lock)', 'Click or F: fire', 'R: reload', 'Right-click or Z: sniper zoom', '1-0, Q/E or scroll: swap gun'], pad: ['Right stick: look', 'RT: fire', 'Ⓧ: reload', 'LT: sniper zoom', 'LB / RB: swap gun', 'Ⓐ: jump'], touch: ['Swipe the right side: look', '🎯: fire (hold)', '🔄: reload', '🔁: swap gun'], walk: true},\n"
CTRL_LINE = "  blaster: {kb: ['Mouse: look (click to lock)', 'Click or F: fire', 'R: reload', 'Right-click or Z: sniper zoom', '1-0, Q/E or scroll: swap gun', 'G: victory emote'], pad: ['Right stick: look', 'RT: fire', 'Ⓧ: reload', 'LT: sniper zoom', 'LB / RB: swap gun', 'Ⓨ: victory emote', 'Ⓐ: jump'], touch: ['Swipe the right side: look', '🎯: fire (hold)', '🔄: reload', '🔁: swap gun', '😎: victory emote'], walk: true},\n"
ACH_LINES = (
    "    {id:'bl-tag', cat:'adventure', emoji:'🎯', name:'First Poof', desc:'Poof someone out in Blockshot Arena.', coins:8, prove:s => !!(s.notes && s.notes['bl:tag'])},\n"
    "    {id:'bl-win', cat:'adventure', emoji:'🏆', name:'Arena Champ', desc:'Win a round of Blockshot Arena.', coins:15, prove:s => !!(s.notes && s.notes['bl:win'])},\n"
    "    {id:'bl-lvl5', cat:'adventure', emoji:'⭐', name:'Blaster Pro', desc:'Reach level 5 in Blockshot Arena.', coins:15, prove:s => !!(s.notes && s.notes['bl:lvl5'])},\n"
    "    {id:'bl-skin', cat:'adventure', emoji:'🎨', name:'Fresh Paint', desc:'Buy a gun skin in Blockshot Arena.', coins:10, prove:s => !!(s.notes && s.notes['bl:skin'])},\n"
)
DRAW = (
    "function drawBlaster(ctx){\n"
    "  const g = ctx.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, '#9fdcff'); g.addColorStop(1, '#ffe9a8'); ctx.fillStyle = g; ctx.fillRect(0, 0, 320, 200);\n"
    "  ctx.fillStyle = '#ffd77a'; ctx.fillRect(0, 140, 320, 60);\n"
    "  [['#ff595e', 30, 96, 46, 50], ['#8ac926', 250, 90, 44, 56], ['#1982c4', 120, 112, 34, 34], ['#ffca3a', 196, 118, 30, 28]].forEach(([c, x, y, w, h]) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); ctx.strokeStyle = '#1d2340'; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h); });\n"
    "  ctx.fillStyle = '#ff70a6'; ctx.beginPath(); ctx.arc(150, 60, 16, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#7ad7ff'; ctx.beginPath(); ctx.arc(196, 44, 10, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#8ac926'; ctx.beginPath(); ctx.arc(112, 40, 8, 0, Math.PI * 2); ctx.fill();\n"
    "  ctx.save(); ctx.translate(214, 166); ctx.rotate(-.3); ctx.strokeStyle = '#1d2340'; ctx.lineWidth = 3;\n"
    "  [['#3a3f48', -70, -16, 110, 26], ['#25282f', -108, -10, 40, 12], ['#25282f', -20, -30, 40, 14], ['#25282f', -36, 10, 18, 30], ['#30333a', 6, 8, 18, 26], ['#3a3f48', 36, -12, 40, 22]].forEach(([c, x, y, w, h]) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h); });\n"
    "  ctx.fillStyle = '#ffd24a'; ctx.beginPath(); for (let i = 0; i < 10; i++){ const a = i / 10 * Math.PI * 2, r = i % 2 ? 7 : 18; ctx.lineTo(-118 + Math.cos(a) * r, -4 + Math.sin(a) * r); } ctx.fill(); ctx.restore();\n"
    "  ctx.font = '26px sans-serif'; ctx.fillText('🎯', 18, 40); ctx.fillText('💥', 140, 104);\n"
    "  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(160, 88); ctx.lineTo(160, 80); ctx.moveTo(160, 96); ctx.lineTo(160, 104); ctx.stroke();\n"
    "}\n"
)
TEXT_UPGRADES = (
    ("      blaster: ['Click or F fire · R reload · right-click zoom · 1-0 / scroll swap', '🎯 Tag the others to poof them out. First to 15 tags wins!'],\n",
     "      blaster: ['Click or F fire · R reload · right-click zoom · 1-0 / scroll swap · G emote', '🎯 Pick a mode: Free-for-All, Team Battle, Gun Game, King of the Hill or Last One Standing!'],\n"),
    ("'🕹️ Left thumb to move · swipe to look · 🎯 fire · 🔄 reload · 🔁 swap'", "'🕹️ Left thumb to move · swipe to look · 🎯 fire · 🔄 reload · 🔁 swap · 😎 emote'"),
    ("'🎮 Left stick move · right stick look · RT fire · LT zoom · Ⓧ reload · LB/RB swap · Ⓐ jump · ☰ menu'", "'🎮 Left stick move · right stick look · RT fire · LT zoom · Ⓧ reload · LB/RB swap · Ⓨ emote · Ⓐ jump · ☰ menu'"),
    ("    else if (mode === 'blaster') banner('🎯 Welcome to Blockshot Arena! Pick a map, grab a gun and get ready!');\n", "    else if (mode === 'blaster') banner('🎯 Welcome to Blockshot Arena! Pick a mode and a map, grab a gun and get ready!');\n"),
)


def refresh_block(html, start, end, new, label, end_after=None):
    """Swap an already-injected block for the current dev copy (so re-running after edits updates it)."""
    i = html.find(start)
    if i < 0:
        return html
    j = html.find(end, html.find(end_after, i) if end_after else i + 1)
    if j < 0:
        raise InjectError(f"refresh end marker missing for {label}")
    return html[:i] + new + html[j:]


GORE_OLD = "Used in Campfire Grove and Afterbell School."
GORE_NEW = "Used in Campfire Grove, Afterbell School and Blockshot Arena."


def main():
    html_path = ROOT / "index.html"
    html = html_path.read_text()
    logic = (ROOT / "dev/blaster/blaster_logic.js").read_text()
    rt = (ROOT / "dev/blaster/runtime.js").read_text()
    css = (ROOT / "dev/blaster/hud.css").read_text()
    hud = (ROOT / "dev/blaster/hud.html").read_text()

    # refresh blocks that an earlier run already injected
    html = refresh_block(html, "/* Blockshot Arena — original kid-friendly", "/* New optional avatar looks", logic.rstrip() + "\n\n", "logic")
    html = refresh_block(html, "  /* ---------- 🎯 Blockshot Arena", "\n  function stop(){", rt.rstrip() + "\n", "runtime")
    html = refresh_block(html, '  <div id="blBox"', '  <div class="opanel" id="blUnlock">', "", "hud head")
    if '<div class="opanel" id="blUnlock">' in html and 'id="blBox"' not in html:
        i = html.find('  <div class="opanel" id="blUnlock">'); j = html.find("</div></div>\n", i) + len("</div></div>\n")
        html = html[:i] + hud.rstrip("\n") + "\n" + html[j:]
    if '<style id="blCss">\n' in html:
        i = html.find('<style id="blCss">\n') + len('<style id="blCss">\n'); j = html.find("</style>", i)
        html = html[:i] + css + html[j:]
    html = html.replace(OLD_GAME_LINE, GAME_LINE).replace(OLD_CTRL_LINE, CTRL_LINE)

    html = html.replace(f"const BUILD = '{OLD_BUILD}';", f"const BUILD = '{BUILD}';", 1)
    if f"const BUILD = '{BUILD}';" not in html:
        raise InjectError("BUILD stamp missing")

    if "/* Blockshot Arena — original kid-friendly" not in html:
        end = html.find("/* New optional avatar looks")
        if end < 0:
            raise InjectError("logic block end marker missing")
        html = html[:end] + logic.rstrip() + "\n\n" + html[end:]

    html = insert_before(html, "\nconst GAMES = [\n", "\n" + DRAW.rstrip("\n"), "drawBlaster", "function drawBlaster(ctx){")
    html = insert_after(html, "const GAMES = [\n", GAME_LINE, "GAMES blaster", "{id:'blaster', name:'Blockshot Arena', emoji:'🎯', tag:")
    html = insert_after(html, "    {id:'vet', name:'Pawsley Vet Clinic', emoji:'🩺', keys:['rubloxVet']},\n", RESET_LINE, "RESET_GAMES blaster", "keys:['rubloxBlasterV1']")
    vet_ctrl = "  vet: {kb: ['E or Space: help / use / get in the ambulance'"
    if "  blaster: {kb:" not in html:
        i = html.find(vet_ctrl)
        if i < 0:
            raise InjectError("MODE_CONTROLS vet missing")
        j = html.find("\n", i) + 1
        html = html[:j] + CTRL_LINE + html[j:]
    lh = "coins:10, prove:s => !!(s.notes && s.notes['lh:decor'])},\n"
    html = insert_after(html, lh, ACH_LINES, "achievements blaster", "id:'bl-tag'")
    html = replace_once(html, "'aquarium', 'museum', 'farm', 'winter'];", "'aquarium', 'museum', 'blaster', 'farm', 'winter'];", "WX_SKIP blaster")
    html = html.replace(GORE_OLD, GORE_NEW)

    if "/* ---------- 🎯 Blockshot Arena" not in html:
        rt_s = html.find("  /* ---------- Pawsley Vet Clinic ---------- */")
        rt_e = html.find("\n  function stop(){", rt_s)
        if rt_s < 0 or rt_e < 0:
            raise InjectError("stop() marker missing")
        html = html[:rt_e] + "\n" + rt.rstrip() + "\n" + html[rt_e:]

    html = insert_after(html, '  <button type="button" id="vtAct">🩺 Do it</button>\n', hud.rstrip("\n") + "\n", "blaster hud", 'id="blBox"')
    if "#blBox{" not in html:
        i = html.find('<style id="vtCss">')
        if i < 0:
            raise InjectError("vtCss missing")
        html = html[:i] + '<style id="blCss">\n' + css + "</style>\n" + html[i:]

    html = insert_after(html, "else if (mode === 'vet') buildVet();", " else if (mode === 'blaster') buildBlaster();", "build blaster", "buildBlaster();")
    html = replace_once(html, "'museum', 'farm'].includes(m) ? m : 'obby';", "'museum', 'farm', 'blaster'].includes(m) ? m : 'obby';", "start whitelist")
    html = replace_once(html, "mode === 'museum' || mode === 'farm' ? null : d;", "mode === 'museum' || mode === 'farm' || mode === 'blaster' ? null : d;", "start diff")
    html = replace_once(html, "if ((mode === 'tag' || mode === 'pets' || mode === 'hide'", "if ((mode === 'tag' || mode === 'blaster' || mode === 'pets' || mode === 'hide'", "walk-up steps")
    html = insert_after(html, "    if (mode === 'vet'){ if (P.y < -25) respawn(); return; }", "\n    if (mode === 'blaster'){ if (P.y < -25) respawn(); return; }", "fall catch", "mode === 'blaster'){ if (P.y < -25)")
    html = insert_after(html, "$('#obby').classList.toggle('vtmode', mode === 'vet');", " $('#obby').classList.toggle('blmode', mode === 'blaster');", "blmode class", "toggle('blmode'")
    html = insert_after(html, "    if (mode === 'museum' && typeof muEnter === 'function') muEnter();\n",
                        "    { const _bl = document.getElementById('blBox'); if (_bl && mode !== 'blaster') _bl.style.display = 'none'; }\n    if (mode === 'blaster' && typeof blEnter === 'function') blEnter();\n",
                        "blaster enter", "typeof blEnter === 'function') blEnter();")
    html = insert_after(html, "    else if (mode === 'vet') banner('🩺 Welcome to Pawsley Vet Clinic! First-person only — walk the rooms, check the chart, and help every pal feel better.');\n",
                        "    else if (mode === 'blaster') banner('🎯 Welcome to Blockshot Arena! Pick a map, grab a gun and get ready!');\n", "banner", "mode === 'blaster') banner(")
    html = insert_after(html, "if (typeof vtUpdate === 'function' && mode === 'vet') vtUpdate(dt);", " if (typeof blUpdate === 'function' && mode === 'blaster') blUpdate(dt);", "update", "mode === 'blaster') blUpdate(dt)")
    html = insert_after(html, "animate(paused ? 0 : frameDt); updateCamera();", " if (mode === 'blaster' && typeof blView === 'function') blView();", "view", "typeof blView === 'function') blView();")
    vk = "if (mode === 'vet' && typeof vtKey === 'function' && vtKey(e)) return;"
    if "typeof blKey === 'function'" not in html:
        if html.count(vk) != 2:
            raise InjectError("vtKey hook count")
        html = html.replace(vk, vk + "\n      if (mode === 'blaster' && typeof blKey === 'function' && blKey(e)) return;")
    html = insert_before(html, "    if (mode !== 'dreamhouse' && fp.on && (s.v[6] || 0) > .6 && performance.now() - fp.wt > 400) setFP(false);",
                         "    if (mode === 'blaster' && typeof blPad === 'function' && blPad(s, jp)) return;\n", "pad", "typeof blPad === 'function' && blPad(s, jp)")
    html = insert_after(html, "if (typeof vetStop === 'function') vetStop();", " if (typeof blasterStop === 'function') blasterStop();", "stop", "blasterStop();")
    html = insert_after(html, "    else if (d.t === 'vt'){ try { if (typeof vtFromNet === 'function') vtFromNet(g, d); } catch (e){} }",
                        "\n    else if (d.t === 'bla'){ try { if (typeof blFromNet === 'function') blFromNet(g, d); } catch (e){} }", "net host", "d.t === 'bla'")
    html = insert_after(html, "      case 'vt': try { if (typeof vtFromHost === 'function') vtFromHost(d); } catch (e){} break;",
                        "\n      case 'bla': try { if (typeof blFromHost === 'function') blFromHost(d); } catch (e){} break;", "net guest", "case 'bla':")
    html = replace_once(html, "|| (mode === 'vet' && !(typeof vtDriving === 'function' && vtDriving()))))); }",
                        "|| (mode === 'vet' && !(typeof vtDriving === 'function' && vtDriving())) || mode === 'blaster'))); }", "fpOn")
    html = insert_after(html, "if (!on && typeof mode !== 'undefined' && mode === 'vet' && !(typeof vtDriving === 'function' && vtDriving())){ on = true; if (fp.on) return; }",
                        "\nif (!on && typeof mode !== 'undefined' && mode === 'blaster'){ on = true; if (fp.on) return; }", "setFP", "mode === 'blaster'){ on = true;")
    html = insert_after(html, "      snowfest: ['E play a booth', '❄️ Try the snowball toss, the sled hill, the snowman yard, and the ice rink.'],\n",
                        "      blaster: ['Click or F fire · R reload · right-click zoom · 1-0 / scroll swap', '🎯 Tag the others to poof them out. First to 15 tags wins!'],\n", "newtip", "blaster: ['Click or F fire")
    if "mode === 'blaster' ? '🕹️" not in html:
      html = replace_once(html, "        ? (mode === 'vet' ? '🕹️ Left thumb to move · swipe to look · tap the big buttons to help' :",
                        "        ? (mode === 'blaster' ? '🕹️ Left thumb to move · swipe to look · 🎯 fire · 🔄 reload · 🔁 swap' : mode === 'vet' ? '🕹️ Left thumb to move · swipe to look · tap the big buttons to help' :", "touch tip")
    if "const line = mode === 'blaster'" not in html:
      html = replace_once(html, "    const line = mode === 'dreamhouse' ?", "    const line = mode === 'blaster' ? '🎮 Left stick move · right stick look · RT fire · LT zoom · Ⓧ reload · LB/RB swap · Ⓐ jump · ☰ menu' : mode === 'dreamhouse' ?", "pad tip")

    for a, b in TEXT_UPGRADES:
        html = html.replace(a, b)
    # v3: Blockshot may now show a Closet outfit (the player picks it in the loadout); only the Fashion Show still drops it
    html = replace_once(html, "(running && (mode === 'fashion' || mode === 'blaster'))) delete av.closet;", "(running && mode === 'fashion')) delete av.closet;", "closet in blaster")
    html_path.write_text(html)
    (ROOT / "version.json").write_text(json.dumps({"build": BUILD}) + "\n")

    for rel, needle, line, once in (
        ("dev/reset/reset_logic.js", "    {id:'vet', name:'Pawsley Vet Clinic', emoji:'🩺', keys:['rubloxVet']},\n", RESET_LINE, "keys:['rubloxBlasterV1']"),
        ("dev/achievements/achievements.js", lh, ACH_LINES, "id:'bl-tag'"),
    ):
        p = ROOT / rel; t = p.read_text()
        if once not in t:
            if needle not in t:
                raise InjectError(f"{rel} needle missing")
            p.write_text(t.replace(needle, needle + line, 1))
    p = ROOT / "dev/controls/mode_controls.js"; t = p.read_text()
    if "  blaster: {kb:" not in t:
        i = t.find(vet_ctrl)
        if i < 0:
            raise InjectError("mode_controls vet missing")
        j = t.find("\n", i) + 1
        p.write_text(t[:j] + CTRL_LINE + t[j:])
    elif OLD_CTRL_LINE in t:
        p.write_text(t.replace(OLD_CTRL_LINE, CTRL_LINE))
    p = ROOT / "dev/gore/runtime.js"; t = p.read_text()
    if GORE_OLD in t:
        p.write_text(t.replace(GORE_OLD, GORE_NEW))

    for p in (ROOT / "tests").glob("*.js"):
        t = p.read_text()
        nt = t.replace(OLD_BUILD, BUILD).replace(OLD_BUILD.replace(".", r"\."), BUILD.replace(".", r"\."))
        if nt != t:
            p.write_text(nt)
    print("inject ok, BUILD", BUILD)
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except InjectError as exc:
        print("inject failed:", exc, file=sys.stderr)
        raise SystemExit(1)
