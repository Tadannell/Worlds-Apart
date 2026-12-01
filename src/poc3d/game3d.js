// Exchange Worlds — INTERIM 2.5D prototype on Three.js (r128). PLACEHOLDER art and content.
// The chosen engine is Babylon.js (P-010); this Three.js build is a stand-in so the look can be seen now (P-011).
// Implements the visual mechanics of D-047/D-048: tilted camera with diorama depth, dynamic lighting and bloom,
// tilt-shift depth-of-field blur, layered parallax. Gameplay logic matches src/poc (D-006, D-007, D-035, D-038).
(() => {
  "use strict";
  const D = window.EW_DATA, COLS = 20, ROWS = 12;
  const $ = (id) => document.getElementById(id);
  const wrap = $("wrap"), canvas = $("c");
  function fail(msg) { const el = $("fail"); if (el) { el.hidden = false; el.querySelector("span").textContent = msg; } console.error(msg); }
  if (!window.THREE) { fail("Three.js did not load, so the 3D view cannot start. Check your connection and reload."); return; }
  const THREE = window.THREE;

  // ================= game state & logic (same rules as the 2D proof of concept) =================
  const state = {
    mode: "explore", mapId: "school", lang: 0, flags: {}, entered: {}, time: 0,
    player: { x: 10, y: 9, dir: "up", px: 10, py: 9, moving: false, t: 0, fx: 0, fy: 0, tx: 0, ty: 0, dur: 0.2, anim: 0, runMode: false },
    running: false,
    dlg: null, trans: null, note: null, levelUpPending: false, worldDirty: true
  };
  const level = () => Math.min(D.language.maxLevel, Math.floor(state.lang));
  const maps = {};
  for (const id in D.maps) maps[id] = { ...D.maps[id], grid: D.maps[id].rows.map((r) => r.split("")) };
  const curMap = () => maps[state.mapId];
  const tileAt = (m, x, y) => (x < 0 || y < 0 || x >= COLS || y >= ROWS) ? "#" : m.grid[y][x];
  const npcAt = (m, x, y) => (m.npcs || []).find((n) => n.x === x && n.y === y);
  const portalAt = (m, x, y) => (m.portals || {})[x + "," + y];
  const portalOpen = (m, x, y) => { const p = portalAt(m, x, y); return !!(p && (!p.needsFlag || state.flags[p.needsFlag])); };
  function blocked(m, x, y) {
    const c = tileAt(m, x, y);
    if ("#wbxo".includes(c)) return true;
    if (c === "P") return !portalOpen(m, x, y);
    return !!npcAt(m, x, y);
  }
  const DIRV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  function placePlayer(sp) { const p = state.player; p.x = sp.x; p.y = sp.y; p.dir = sp.dir || "down"; p.px = p.x; p.py = p.y; p.moving = false; p.anim = 0; }
  function addLang(n) { const b = level(); state.lang = Math.min(D.language.maxLevel + 0.999, state.lang + n); if (level() > b) state.levelUpPending = true; }
  function showNote(text, secs) { const el = $("note"); el.textContent = text; el.hidden = false; state.note = { t: secs || 2.6 }; }

  function tokenView(tok) {
    const L = level();
    if (L >= tok.lv) return { cls: "text", s: tok.t };
    if (tok.lv >= 2 && L === tok.lv - 1) return { cls: "almost", s: "…" };
    return { cls: "glyph", s: tok.g };
  }
  const choiceAvailable = (id) => D.dialogue.choices[id].minLang <= level();
  function startDialog() { state.mode = "dialog"; state.dlg = { node: state.flags.inviteAccepted ? "after_accept" : "invite", sel: 0 }; enterNode(state.dlg.node); }
  function enterNode(id) {
    const d = state.dlg; d.node = id; const n = D.dialogue.nodes[id];
    for (const fx of n.effects || []) if (fx === "acceptInvite" && !state.flags.inviteAccepted) { state.flags.inviteAccepted = true; addLang(D.language.growth.acceptedInvitation); }
    d.avail = (n.choices || []).filter(choiceAvailable); d.sel = 0; d.preview = false; renderDialog();
  }
  function renderDialog(fromMenu) {
    const d = state.dlg, n = D.dialogue.nodes[d.node];
    $("dialog").hidden = false; $("dspeaker").textContent = D.dialogue.speaker;
    $("dtext").innerHTML = n.tokens.map((t) => { const v = tokenView(t); return `<span class="tok ${v.cls}">${v.s}</span>`; }).join("");
    $("dcue").textContent = level() < 3 ? n.cue : "";
    const ul = $("dchoices"); ul.innerHTML = "";
    (n.choices || []).forEach((id) => {
      const li = document.createElement("li"), c = D.dialogue.choices[id];
      if (choiceAvailable(id)) { li.textContent = c.label; if (id === d.avail[d.sel]) li.classList.add("sel"); li.addEventListener("click", () => { d.sel = d.avail.indexOf(id); confirmDialog(); }); }
      else { li.textContent = "…"; li.classList.add("locked"); }
      ul.appendChild(li);
    });
    $("dnext").hidden = !!n.choices;
    if (window.EWDlgHook) { // dialogue stage (D-059): the NPC speaks each node; moving the choice cursor previews the player's FELT emotion, gated by language level (D-058)
      if (fromMenu === true) d.preview = true;
      const sel = d.preview && d.avail.length ? D.dialogue.choices[d.avail[d.sel]] : null;
      window.EWDlgHook.render(sel ? { who: "player", emo: sel.emo || "neutral", level: level(), mapId: state.mapId } : { who: "npc", emo: n.emo || "neutral", level: level(), mapId: state.mapId });
    }
  }
  function confirmDialog() {
    const d = state.dlg, n = D.dialogue.nodes[d.node];
    if (n.choices) { enterNode(D.dialogue.choices[d.avail[d.sel]].next); return; }
    $("dialog").hidden = true; state.dlg = null; state.mode = "explore"; addLang(D.language.growth.conversation);
    if (window.EWDlgHook) window.EWDlgHook.close();
  }
  function menuMove(dir) {
    const d = state.dlg; if (!d || !d.avail.length) return;
    if (dir === "up" || dir === "left") d.sel = (d.sel + d.avail.length - 1) % d.avail.length;
    if (dir === "down" || dir === "right") d.sel = (d.sel + 1) % d.avail.length;
    renderDialog(true);
  }
  function interact() {
    const p = state.player, m = curMap(), [dx, dy] = DIRV[p.dir], fx = p.x + dx, fy = p.y + dy;
    if (npcAt(m, fx, fy)) return startDialog();
    const c = tileAt(m, fx, fy);
    if (c === "o") return showNote(D.dialogue.narration.orb, 4);
    if (c === "P" && blocked(m, fx, fy)) return showNote(D.dialogue.narration.lockedDoor);
  }
  function startTransition(portal) { state.mode = "transition"; state.trans = { phase: "out", t: 0, dur: 0.7, portal }; }
  function updateTransition(dt) {
    const tr = state.trans; tr.t += dt; if (tr.t < tr.dur) return;
    if (tr.phase === "out") {
      const to = tr.portal.to; state.mapId = to; placePlayer(tr.portal.spawn); state.worldDirty = true;
      if (!state.entered[to] && to !== "school") { state.entered[to] = true; addLang(D.language.growth.firstWorldEntry); }
      tr.phase = "in"; tr.t = 0;
    } else { state.trans = null; state.mode = "explore"; }
  }

  const held = [];
  const DIRS = { ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down", ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right" };
  const ACT = new Set(["Space", "Enter", "KeyZ"]);
  function pressDir(d, repeat) { if (!held.includes(d)) held.push(d); if (state.mode === "dialog" && !repeat) menuMove(d); }
  function releaseDir(d) { const i = held.indexOf(d); if (i >= 0) held.splice(i, 1); }
  function pressAct() { if (state.mode === "explore" && !state.player.moving) interact(); else if (state.mode === "dialog") confirmDialog(); }
  function cycleLang() { state.lang = (level() + 1) % (D.language.maxLevel + 1); if (state.dlg) renderDialog(); }
  function reset() {
    Object.assign(state, { mode: "explore", mapId: "school", lang: 0, flags: {}, entered: {}, dlg: null, trans: null, note: null, levelUpPending: false, worldDirty: true });
    held.length = 0; $("dialog").hidden = true; $("note").hidden = true; placePlayer(D.maps.school.start);
    if (window.EWDlgHook) window.EWDlgHook.close();
  }
  // Planner support (D-083): a snapshot of this game's own state, so the planner's saves cover it.
  function snapshot() { return { lang: state.lang, flags: JSON.parse(JSON.stringify(state.flags)), entered: JSON.parse(JSON.stringify(state.entered)), mapId: state.mapId }; }
  function loadSnapshot(s) {
    state.lang = s.lang || 0; state.flags = s.flags || {}; state.entered = s.entered || {}; state.mapId = maps[s.mapId] ? s.mapId : "school";
    state.mode = "explore"; state.dlg = null; state.trans = null; $("dialog").hidden = true; held.length = 0; placePlayer(D.maps[state.mapId].start); state.worldDirty = true;
    if (window.EWDlgHook) window.EWDlgHook.close();
  }
  const hint = $("startHint"), hideHint = () => { if (hint) hint.hidden = true; };
  window.addEventListener("keydown", (e) => {
    if (DIRS[e.code] || ACT.has(e.code)) hideHint();
    if (DIRS[e.code]) { pressDir(DIRS[e.code], e.repeat); e.preventDefault(); }
    else if (ACT.has(e.code)) { if (!e.repeat) pressAct(); e.preventDefault(); }
    else if (e.code === "KeyL" && !e.repeat) cycleLang();
    else if (e.code === "KeyR" && !e.repeat) reset();
  });
  window.addEventListener("keydown", (e) => { if (e.code === "ShiftLeft" || e.code === "ShiftRight" || e.code === "KeyB") state.running = true; });
  window.addEventListener("keyup", (e) => { if (DIRS[e.code]) releaseDir(DIRS[e.code]); if (e.code === "ShiftLeft" || e.code === "ShiftRight" || e.code === "KeyB") state.running = false; });
  document.querySelectorAll("#pad [data-dir]").forEach((b) => {
    const d = b.dataset.dir;
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); pressDir(d, false); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => b.addEventListener(ev, () => releaseDir(d)));
  });
  $("btnA").addEventListener("pointerdown", (e) => { e.preventDefault(); pressAct(); });
  if ($("btnRun")) { $("btnRun").addEventListener("pointerdown", (e) => { e.preventDefault(); state.running = true; }); ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => $("btnRun").addEventListener(ev, () => { state.running = false; })); }
  wrap.addEventListener("pointerdown", hideHint);
  if ($("btnLang")) $("btnLang").addEventListener("click", cycleLang);
  if ($("btnReset")) $("btnReset").addEventListener("click", reset);

  // Movement timing (tunable; D-056 proposal). Walk and run animation phase advances with distance: STEPS_* = footfalls per tile.
  const WALK_SECS = 0.2, RUN_SECS = 0.11, STEPS_WALK = 1.0, STEPS_RUN = 0.7;
  function update(dt) {
    state.time += dt;
    if (state.note) { state.note.t -= dt; if (state.note.t <= 0) { $("note").hidden = true; state.note = null; } }
    if (state.mode === "transition") return updateTransition(dt);
    if (state.mode !== "explore") return;
    const p = state.player, m = curMap();
    if (p.moving) {
      p.t += dt / p.dur; p.anim += (dt / p.dur) * (p.runMode ? STEPS_RUN : STEPS_WALK) / 2; const k = Math.min(1, p.t);
      p.px = p.fx + (p.tx - p.fx) * k; p.py = p.fy + (p.ty - p.fy) * k;
      if (p.t >= 1) {
        p.moving = false; p.x = p.tx; p.y = p.ty; p.px = p.x; p.py = p.y;
        const portal = portalAt(m, p.x, p.y);
        if (portal && portalOpen(m, p.x, p.y)) { startTransition(portal); return; }
        if (!held.length) p.anim = 0;
      } else return;
    }
    if (state.levelUpPending && !state.note) { state.levelUpPending = false; showNote(D.dialogue.narration.levelUp, 3); }
    if (held.length) {
      const d = held[held.length - 1]; p.dir = d; const [dx, dy] = DIRV[d];
      if (!blocked(m, p.x + dx, p.y + dy)) { p.moving = true; p.runMode = state.running; p.dur = p.runMode ? RUN_SECS : WALK_SECS; p.t = 0; p.fx = p.x; p.fy = p.y; p.tx = p.x + dx; p.ty = p.y + dy; }
    }
    if (!p.moving && !held.length) p.anim = 0;
  }

  // ================= pixel sprites (PLACEHOLDER art drawn in code) =================
  function drawCharacter(dir, frame, pal) {
    const W = 26, H = 38, c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d"), R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const side = dir === "left" || dir === "right", back = dir === "up";
    const swing = frame === 1 ? 1 : frame === 2 ? -1 : 0, bob = frame ? 1 : 0;
    // legs and shoes
    const ly = 28 - bob;
    R(9, ly - (swing > 0 ? 1 : 0), 4, 7 + (swing > 0 ? 1 : 0) + bob, pal.pants); R(14, ly - (swing < 0 ? 1 : 0), 4, 7 + (swing < 0 ? 1 : 0) + bob, pal.pants);
    R(9, 34 - (swing > 0 ? 1 : 0), 4, 2, pal.shoes); R(14, 34 - (swing < 0 ? 1 : 0), 4, 2, pal.shoes);
    // torso and arms
    const ty = 17 - bob;
    R(8, ty, 11, 11, pal.outfit); R(8, ty, 11, 2, pal.accent);
    if (side) { R(11, ty + 2, 5, 8, pal.outfitDark); } else { R(5, ty + 1, 3, 9, pal.outfit); R(19, ty + 1, 3, 9, pal.outfit); R(5, ty + 10, 3, 2, pal.skin); R(19, ty + 10, 3, 2, pal.skin); }
    // head
    const hy = 4 - bob;
    R(7, hy, 13, 13, pal.skin);
    if (back) { R(6, hy - 1, 15, 15, pal.hair); }
    else if (side) { R(6, hy - 1, 15, 5, pal.hair); R(13, hy, 8, 12, pal.hair); R(9, hy + 7, 2, 3, "#1b1530"); }
    else { R(6, hy - 1, 15, 5, pal.hair); R(6, hy + 3, 2, 8, pal.hair); R(19, hy + 3, 2, 8, pal.hair); R(10, hy + 7, 2, 3, "#1b1530"); R(15, hy + 7, 2, 3, "#1b1530"); R(9, hy + 10, 2, 1, "#e8a08c"); R(16, hy + 10, 2, 1, "#e8a08c"); }
    // outline pass
    const id = g.getImageData(0, 0, W, H), a = id.data, o = new Uint8ClampedArray(a.length); o.set(a);
    const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : a[(y * W + x) * 4 + 3];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (at(x, y) === 0 && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) { const i = (y * W + x) * 4; o[i] = 27; o[i + 1] = 21; o[i + 2] = 48; o[i + 3] = 255; }
    }
    id.data.set(o); g.putImageData(id, 0, 0);
    if (dir === "right") { const f = document.createElement("canvas"); f.width = W; f.height = H; const fg = f.getContext("2d"); fg.translate(W, 0); fg.scale(-1, 1); fg.drawImage(c, 0, 0); return f; }
    return c;
  }
  function makeTex(canvasEl, repeat) {
    const t = new THREE.CanvasTexture(canvasEl); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
    if (repeat) { t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
    return t;
  }
  function charTextures(pal) {
    const out = {}; ["down", "up", "left", "right"].forEach((d) => { out[d] = [0, 1, 2].map((f) => makeTex(drawCharacter(d, f, pal))); }); return out;
  }
  const PAL_PLAYER = { skin: "#f2c9a0", hair: "#3b2a20", outfit: "#4aa3df", outfitDark: "#3a86bb", accent: "#ffffff", pants: "#2c2a44", shoes: "#1b1530" };
  const PAL_NPC = { skin: "#f2c9a0", hair: "#2f2a45", outfit: "#e07a5f", outfitDark: "#c0614a", accent: "#ffd98c", pants: "#3a3450", shoes: "#1b1530" };
  function bubbleCanvas() {
    const c = document.createElement("canvas"); c.width = 16; c.height = 12; const g = c.getContext("2d");
    g.fillStyle = "#1b1530"; g.fillRect(0, 0, 16, 9); g.fillStyle = "#ffffff"; g.fillRect(1, 1, 14, 7); g.fillStyle = "#1b1530"; g.fillRect(3, 9, 3, 2); g.fillStyle = "#ffffff"; g.fillRect(4, 8, 1, 2);
    g.fillStyle = "#1b1530"; [4, 7, 10].forEach((x) => g.fillRect(x, 4, 2, 2)); return c;
  }
  function blobCanvas() {
    const c = document.createElement("canvas"); c.width = 32; c.height = 32; const g = c.getContext("2d"), gr = g.createRadialGradient(16, 16, 1, 16, 16, 15);
    gr.addColorStop(0, "rgba(0,0,0,.55)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return c;
  }

  // ================= renderer, camera, post-processing =================
  let renderer, scene, camera, rtScene, rtA, rtB, quad, quadScene, quadCam, blurMat, compMat, dpr = 1;
  let world = null, W3 = null;   // W3 holds per-world animated references
  const camTarget = new THREE.Vector3(10, 0, 6), tmpV = new THREE.Vector3();
  const CAM_OFFSET = new THREE.Vector3(0, 9, 8), PITCH = Math.atan2(9, 8);
  const sprites = { player: null, npc: null, bubble: null };

  const VERT = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
  const FRAG_BLUR = [
    "uniform sampler2D tDiffuse; uniform vec2 dir; uniform float threshold; varying vec2 vUv;",
    "vec3 pick(vec2 uv){ vec3 c = texture2D(tDiffuse, uv).rgb; return max(c - vec3(threshold), vec3(0.0)); }",
    "void main(){",
    "  vec3 s = pick(vUv) * 0.227027;",
    "  s += pick(vUv + dir * 1.3846153846) * 0.3162162162; s += pick(vUv - dir * 1.3846153846) * 0.3162162162;",
    "  s += pick(vUv + dir * 3.2307692308) * 0.0702702703; s += pick(vUv - dir * 3.2307692308) * 0.0702702703;",
    "  gl_FragColor = vec4(s, 1.0);",
    "}"
  ].join("\n");
  const FRAG_COMP = [
    "uniform sampler2D tScene; uniform sampler2D tBloom; uniform vec2 res; uniform float focus; uniform float band; uniform float blurMax;",
    "uniform float bloomK; uniform float vig; uniform float pixel; uniform float flash; uniform vec3 flashCol; varying vec2 vUv;",
    "void main(){",
    "  vec2 uv = vUv;",
    "  if (pixel > 1.0) { vec2 b = vec2(pixel) / res; uv = (floor(uv / b) + 0.5) * b; }",
    "  float d = abs(uv.y - focus);",
    "  float r = smoothstep(band, band + 0.38, d) * blurMax;",
    "  vec3 col = texture2D(tScene, uv).rgb;",
    "  if (r > 0.0004) {",
    "    vec3 acc = col; float ws = 1.0;",
    "    for (int i = 0; i < 12; i++) {",
    "      float fi = float(i) + 1.0; float ang = fi * 2.39996; float rad = sqrt(fi / 12.0) * r;",
    "      vec2 o = vec2(cos(ang) * rad * res.y / res.x, sin(ang) * rad);",
    "      acc += texture2D(tScene, uv + o).rgb; ws += 1.0;",
    "    }",
    "    col = acc / ws;",
    "  }",
    "  col += texture2D(tBloom, uv).rgb * bloomK;",
    "  vec2 q = vUv - 0.5; col *= 1.0 - vig * dot(q, q) * 2.2;",
    "  col = mix(col, flashCol, flash);",
    "  gl_FragColor = vec4(col, 1.0);",
    "}"
  ].join("\n");
  window.__EW3_SHADERS = { VERT, FRAG_BLUR, FRAG_COMP };

  function initThree() {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!renderer.getContext()) throw new Error("WebGL is not available in this browser.");
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(32, 16 / 9, 0.1, 90);
    const rtOpts = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat };
    rtScene = new THREE.WebGLRenderTarget(16, 16, rtOpts); rtA = new THREE.WebGLRenderTarget(8, 8, rtOpts); rtB = new THREE.WebGLRenderTarget(8, 8, rtOpts);
    quadScene = new THREE.Scene(); quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    blurMat = new THREE.ShaderMaterial({ uniforms: { tDiffuse: { value: null }, dir: { value: new THREE.Vector2(1, 0) }, threshold: { value: 0 } }, vertexShader: VERT, fragmentShader: FRAG_BLUR, depthTest: false, depthWrite: false });
    compMat = new THREE.ShaderMaterial({
      uniforms: { tScene: { value: null }, tBloom: { value: null }, res: { value: new THREE.Vector2(1, 1) }, focus: { value: 0.5 }, band: { value: 0.17 }, blurMax: { value: 0.0045 },
        bloomK: { value: 0.5 }, vig: { value: 0.3 }, pixel: { value: 0 }, flash: { value: 0 }, flashCol: { value: new THREE.Vector3(1, 1, 1) } },
      vertexShader: VERT, fragmentShader: FRAG_COMP, depthTest: false, depthWrite: false
    });
    quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blurMat); quad.frustumCulled = false; quadScene.add(quad);
    // characters
    // Optional external sprite set (D-054): window.__EW_SPRITES = { player: {down:[c,c,c], up, left, right}, npc: {...}, aspect: w/h } of canvases.
    // The repo ships none (D-053); a private build may inject its own. Without it the PLACEHOLDER drawCharacter art is used.
    const EXT = window.__EW_SPRITES;
    // New format (D-056): ext = { idle: {dir:[c]}, walk?: {dir:[8 c]}, run?: {dir:[8 c]} }. Old format: ext = { dir:[c,c,c] }.
    const toTex = (set) => Object.fromEntries(Object.keys(set).map((d) => [d, set[d].map((c) => makeTex(c))]));
    const mk = (pal, h, ext) => {
      const tex = ext ? (ext.idle ? Object.assign({ idle: toTex(ext.idle) }, ext.walk ? { walk: toTex(ext.walk), run: toTex(ext.run || ext.walk) } : {}) : toTex(ext)) : charTextures(pal), g = new THREE.Group();
      const first = ext && ext.idle ? tex.idle.down[0] : tex.down[0];
      const geo = new THREE.PlaneGeometry(ext ? h * EXT.aspect : 1.0, h); geo.translate(0, h / 2, 0);
      const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial(ext ? { map: first, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide } : { map: first, alphaTest: 0.5, side: THREE.DoubleSide }));
      mesh.rotation.x = -PITCH * 0.8; mesh.castShadow = false; g.add(mesh);
      const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), new THREE.MeshBasicMaterial({ map: makeTex(blobCanvas()), transparent: true, depthWrite: false }));
      blob.rotation.x = -Math.PI / 2; blob.position.y = 0.02; g.add(blob);
      return { group: g, mesh, tex };
    };
    sprites.player = mk(PAL_PLAYER, EXT ? 1.9 : 1.46, EXT && EXT.player); sprites.npc = mk(PAL_NPC, EXT ? 1.9 : 1.46, EXT && EXT.npc);
    const bg = new THREE.PlaneGeometry(0.75, 0.56); bg.translate(0, 0.28, 0);
    sprites.bubble = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ map: makeTex(bubbleCanvas()), transparent: true, alphaTest: 0.1 }));
    sprites.bubble.rotation.x = -PITCH * 0.8;
    resize();
    if (window.ResizeObserver) new ResizeObserver(resize).observe(wrap); else window.addEventListener("resize", resize);
  }
  function resize() {
    const w = Math.max(2, wrap.clientWidth), h = Math.max(2, wrap.clientHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const pw = Math.floor(w * dpr), ph = Math.floor(h * dpr);
    rtScene.setSize(pw, ph); rtA.setSize(Math.max(2, pw >> 2), Math.max(2, ph >> 2)); rtB.setSize(Math.max(2, pw >> 2), Math.max(2, ph >> 2));
    compMat.uniforms.res.value.set(pw, ph);
  }

  // ================= building each world as a lit 3D diorama =================
  const box = (w, h, d, color, x, y, z, shadow) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color }));
    m.position.set(x, y, z); if (shadow !== false) { m.castShadow = true; m.receiveShadow = true; } return m;
  };
  const glow = (w, h, color, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color })); m.position.set(x, y, z); return m; };
  function checkerTexture(c1, c2, rep) {
    const c = document.createElement("canvas"); c.width = 2; c.height = 2; const g = c.getContext("2d");
    g.fillStyle = c1; g.fillRect(0, 0, 2, 2); g.fillStyle = c2; g.fillRect(1, 0, 1, 1); g.fillRect(0, 1, 1, 1); return makeTex(c, rep);
  }
  function disposeGroup(grp) {
    grp.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach((mt) => { if (mt.map && !mt.map.__keep) mt.map.dispose(); mt.dispose(); }); } });
  }
  function buildWorld() {
    if (world) { scene.remove(world); disposeGroup(world); }
    world = new THREE.Group(); scene.add(world);
    const m = curMap(), magical = m.mood === "magical"; W3 = { portal: null, portalLight: null, orbs: [], exits: [], sparkles: null, lamps: [] };
    if (!magical) {
      scene.background = new THREE.Color(0xb9c8e6); scene.fog = new THREE.Fog(0xb9c8e6, 24, 62);
      world.add(new THREE.AmbientLight(0x9aa0d0, 0.62));
      const sun = new THREE.DirectionalLight(0xffe6bf, 0.85); sun.position.set(-6, 11, 9); sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = -15; sun.shadow.camera.right = 15; sun.shadow.camera.top = 15; sun.shadow.camera.bottom = -15; sun.shadow.camera.near = 1; sun.shadow.camera.far = 40; sun.shadow.bias = -0.0006;
      sun.target.position.set(10, 0, 6); world.add(sun); world.add(sun.target);
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(COLS, ROWS), new THREE.MeshLambertMaterial({ map: checkerTexture("#d8c9a3", "#cfbf97", [COLS / 2, ROWS / 2]) }));
      floor.rotation.x = -Math.PI / 2; floor.position.set(COLS / 2, 0, ROWS / 2); floor.receiveShadow = true; world.add(floor);
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
        const c = m.grid[y][x], cx = x + 0.5, cz = y + 0.5;
        if ((c === "#" || c === "w") && (y === 0 || x === 0 || x === COLS - 1) && y < ROWS - 1) {
          world.add(box(1, y === 0 ? 2.7 : 1.7, 1, 0x5b6b7a, cx, y === 0 ? 1.35 : 0.85, cz));
          if (c === "w") world.add(glow(0.72, 0.95, 0xbfe6ff, cx, 1.55, cz + 0.505));
        } else if (c === "b") world.add(box(0.95, 0.55, 0.9, 0x8a5a3a, cx, 0.275, cz));
        else if (c === "P") {
          world.add(box(1.0, 2.2, 0.3, 0x2b2240, cx, 1.1, cz + 0.35));
          W3.portal = glow(0.72, 1.85, 0x3a2d4a, cx, 1.0, cz + 0.52); world.add(W3.portal);
          W3.portalLight = new THREE.PointLight(0xb48cff, 0, 9, 1.5); W3.portalLight.position.set(cx, 1.4, cz + 1.2); world.add(W3.portalLight);
        }
      }
      [[5, 3.4, 4], [14, 3.4, 5], [9, 3.4, 9]].forEach((p) => {
        const l = new THREE.PointLight(0xffd9a0, 0.55, 10, 1.5); l.position.set(p[0], p[1], p[2]); world.add(l);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff2c0 })); bulb.position.set(p[0], p[1], p[2]); world.add(bulb);
        world.add(box(0.03, 1.2, 0.03, 0x333344, p[0], p[1] + 0.6, p[2], false));
      });
      // background layers: grounds, trees, far buildings (parallax)
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.MeshLambertMaterial({ color: 0x4a6b52 })); ground.rotation.x = -Math.PI / 2; ground.position.set(10, -0.05, -18); ground.receiveShadow = true; world.add(ground);
      for (let i = 0; i < 9; i++) {
        const tx = -6 + i * 4.1, tz = -4.5 - (i % 3) * 2.6, th = 1.8 + (i % 4) * 0.5;
        world.add(box(0.35, th, 0.35, 0x5b4636, tx, th / 2, tz)); const f = new THREE.Mesh(new THREE.SphereGeometry(1.5 + (i % 3) * 0.25, 10, 8), new THREE.MeshLambertMaterial({ color: 0x3f7a55 })); f.position.set(tx, th + 1.0, tz); f.castShadow = true; world.add(f);
      }
      [[-4, 9, -22], [8, 7, -24], [20, 11, -23], [31, 8, -22]].forEach((b) => world.add(box(6, b[1], 5, 0x8a9ab4, b[0], b[1] / 2, b[2], false)));
      // foreground layer: pillars and plants at the near edge, out of focus and moving faster than the room
      world.add(box(0.8, 4.2, 0.8, 0x6b7a8c, -0.8, 2.1, 12.2)); world.add(box(0.8, 4.2, 0.8, 0x6b7a8c, COLS + 0.8, 2.1, 12.2));
      [[3, 12.6], [17, 12.6]].forEach((p) => { world.add(box(0.7, 0.55, 0.7, 0x9a5a3c, p[0], 0.275, p[1], false)); const l = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 8), new THREE.MeshLambertMaterial({ color: 0x3f8a55 })); l.position.set(p[0], 1.0, p[1]); world.add(l); });
    } else {
      scene.background = new THREE.Color(0x0d0924); scene.fog = new THREE.Fog(0x0d0924, 15, 42);
      world.add(new THREE.AmbientLight(0x7a66c8, 0.6));
      const moon = new THREE.DirectionalLight(0x9fb7ff, 0.45); moon.position.set(6, 12, 6); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024);
      moon.shadow.camera.left = -14; moon.shadow.camera.right = 14; moon.shadow.camera.top = 14; moon.shadow.camera.bottom = -14; moon.target.position.set(10, 0, 6); world.add(moon); world.add(moon.target);
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
        const c = m.grid[y][x], cx = x + 0.5, cz = y + 0.5;
        if (c === "x") continue;
        const tile = box(1, 0.5, 1, (x + y) % 2 ? 0x3b2f73 : 0x43377f, cx, -0.25, cz); world.add(tile);
        if (c === "o") {
          const orb = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 12), new THREE.MeshBasicMaterial({ color: 0x78e6ff })); orb.position.set(cx, 0.9, cz); world.add(orb); W3.orbs.push(orb);
          const l = new THREE.PointLight(0x78e6ff, 0.9, 8, 1.5); l.position.set(cx, 1.2, cz); world.add(l);
        } else if (c === "R") {
          const g = glow(1, 1, 0xffd98c, cx, 0.02, cz); g.rotation.x = -Math.PI / 2; world.add(g); W3.exits.push(g);
        }
      }
      const el = new THREE.PointLight(0xffd98c, 0.9, 9, 1.5); el.position.set(10, 1.2, 10.4); world.add(el);
      for (let i = 0; i < 7; i++) world.add(box(3 + (i % 3), 1.2, 3 + (i % 2), 0x2b2160, -8 + i * 5.2, -1.5 + (i % 3) * 1.8, -8 - (i % 4) * 3, false));
      const N = 160, pos = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) { pos[i * 3] = Math.random() * 24 - 2; pos[i * 3 + 1] = Math.random() * 6; pos[i * 3 + 2] = Math.random() * 22 - 8; }
      const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      W3.sparkles = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xcdb8ff, size: 0.09, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));
      world.add(W3.sparkles);
    }
    world.add(sprites.player.group);
    if ((m.npcs || []).length) { world.add(sprites.npc.group); world.add(sprites.bubble); }
    state.worldDirty = false;
  }

  // ================= per-frame render =================
  const walkFrame = () => (state.player.moving ? 1 + (Math.floor(state.time * 8) % 2) : 0);
  function updateRender(dt) {
    if (state.worldDirty) buildWorld();
    const m = curMap(), p = state.player, magical = m.mood === "magical", t = state.time;
    // sprites
    const ps = sprites.player; ps.group.position.set(p.px + 0.5, 0, p.py + 0.5);
    if (ps.tex.walk) ps.mesh.material.map = (p.moving ? ps.tex[p.runMode ? "run" : "walk"][p.dir][Math.floor((p.anim % 1) * 8) & 7] : ps.tex.idle[p.dir][0]);
    else ps.mesh.material.map = ps.tex[p.dir][walkFrame()];
    const npc = (m.npcs || [])[0];
    if (npc) {
      const near = Math.abs(p.x - npc.x) + Math.abs(p.y - npc.y) <= 4;
      const nd = near ? (Math.abs(p.x - npc.x) > Math.abs(p.y - npc.y) ? (p.x > npc.x ? "right" : "left") : (p.y > npc.y ? "down" : "up")) : "down";
      sprites.npc.group.position.set(npc.x + 0.5, 0, npc.y + 0.5); sprites.npc.mesh.material.map = (sprites.npc.tex.idle ? sprites.npc.tex.idle[nd][0] : sprites.npc.tex[nd][0]);
      sprites.bubble.visible = !state.flags.inviteAccepted && state.mode === "explore";
      sprites.bubble.position.set(npc.x + 0.5, 1.5 + Math.sin(t * 4) * 0.05, npc.y + 0.5);
    }
    // animated pieces
    if (W3.portal) {
      const open = portalOpen(m, 15, 0), g = 0.65 + 0.35 * Math.sin(t * 4);
      W3.portal.material.color.setRGB(open ? 0.7 * g + 0.1 : 0.23, open ? 0.5 * g + 0.1 : 0.18, open ? 1.0 : 0.29);
      W3.portalLight.intensity = open ? 0.9 + 0.4 * Math.sin(t * 4) : 0;
    }
    W3.orbs.forEach((o, i) => { o.position.y = 0.9 + Math.sin(t * 2 + i) * 0.12; });
    W3.exits.forEach((e) => { const g = 0.6 + 0.35 * Math.sin(t * 3); e.material.color.setRGB(1.0 * g, 0.85 * g, 0.55 * g); });
    if (W3.sparkles) { const a = W3.sparkles.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) + dt * (0.25 + (i % 5) * 0.06); if (y > 6) y = 0; a.setY(i, y); } a.needsUpdate = true; }
    // camera: follows the player, clamped so the diorama edge stays in view
    tmpV.set(Math.min(13.2, Math.max(6.8, p.px + 0.5)), 0, Math.min(8.2, Math.max(3.6, p.py + 0.5)));
    camTarget.lerp(tmpV, 1 - Math.exp(-6 * dt));
    camera.position.copy(camTarget).add(CAM_OFFSET); camera.lookAt(camTarget);
    // tilt-shift focus follows the player's position on screen
    tmpV.set(p.px + 0.5, 0.7, p.py + 0.5).project(camera);
    const U = compMat.uniforms; U.focus.value = Math.min(0.85, Math.max(0.15, (tmpV.y + 1) / 2));
    U.bloomK.value = magical ? 0.85 : 0.45; U.vig.value = magical ? 0.45 : 0.3;
    const tr = state.trans;
    if (tr) {
      const prog = Math.min(1, tr.t / tr.dur), k = tr.phase === "out" ? prog : 1 - prog;
      U.pixel.value = 1 + Math.floor(k * k * 26) * 1.0; U.flash.value = k * k * k;
      if (tr.portal.to === "hobby") U.flashCol.value.set(0.75, 0.6, 1.0); else U.flashCol.value.set(1.0, 0.96, 0.86);
    } else { U.pixel.value = 0; U.flash.value = 0; }
  }
  function pass(mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(quadScene, quadCam); }
  function renderFrame() {
    renderer.setRenderTarget(rtScene); renderer.render(scene, camera);
    const U = blurMat.uniforms;
    U.tDiffuse.value = rtScene.texture; U.dir.value.set(1 / rtA.width, 0); U.threshold.value = 0.72; pass(blurMat, rtA);
    U.tDiffuse.value = rtA.texture; U.dir.value.set(0, 1 / rtA.height); U.threshold.value = 0; pass(blurMat, rtB);
    U.tDiffuse.value = rtB.texture; U.dir.value.set(1 / rtB.width, 0); pass(blurMat, rtA);
    U.tDiffuse.value = rtA.texture; U.dir.value.set(0, 1 / rtA.height); pass(blurMat, rtB);
    compMat.uniforms.tScene.value = rtScene.texture; compMat.uniforms.tBloom.value = rtB.texture; pass(compMat, null);
  }
  function renderHud() {
    $("where").textContent = state.mapId === "school" ? "SCHOOL" : "HOBBY SPACE";
    const L = level();
    $("debug").innerHTML = `DEBUG (hidden in real game, D-024)<br>language: ${L} · ${D.language.levels[L]} (${state.lang.toFixed(2)})<br>L = cycle level · R = restart`;
  }

  let last = performance.now(), dead = false;
  function frame(now) {
    if (dead) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    try { update(dt); updateRender(dt); renderFrame(); renderHud(); }
    catch (e) { dead = true; fail("The 3D view stopped: " + (e && e.message ? e.message : e)); return; }
    requestAnimationFrame(frame);
  }
  try { initThree(); placePlayer(D.maps.school.start); camTarget.set(10.5, 0, 8); requestAnimationFrame(frame); }
  catch (e) { fail("The 3D view could not start: " + (e && e.message ? e.message : e)); }

  window.__EW3 = { state, level, cycleLang, snapshot, loadSnapshot, setMode: (m) => { if (state.mode === "explore" || state.mode === "menu") state.mode = m; }, pressAct, pressDir, releaseDir, setRun: (v) => { state.running = !!v; }, drawCharacter, PAL_PLAYER, PAL_NPC };
})();
