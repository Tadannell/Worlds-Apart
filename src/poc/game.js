// Exchange Worlds — proof of concept engine (dependency-free). PLACEHOLDER art and content.
// Proves: language-limited dialogue (D-006, D-007, D-035, D-038), one school area, one portal to a placeholder hobby
// space (D-009 magical mood). Content is data in /data; this file contains no story.
(() => {
  "use strict";
  const D = window.EW_DATA;
  const T = 16, COLS = 20, ROWS = 12, W = COLS * T, H = ROWS * T;
  const cv = document.getElementById("c"), ctx = cv.getContext("2d");
  const off = document.createElement("canvas"); off.width = W; off.height = H;
  const octx = off.getContext("2d");
  const small = document.createElement("canvas"), sctx = small.getContext("2d");
  const $ = (id) => document.getElementById(id);

  const state = {
    mode: "explore",              // explore | dialog | transition
    mapId: "school",
    lang: 0,                      // float; level = floor (D-036: never decreases)
    flags: {}, entered: {}, time: 0,
    player: { x: 10, y: 9, dir: "up", px: 0, py: 0, moving: false, t: 0, tx: 0, ty: 0, fx: 0, fy: 0 },
    dlg: null, trans: null, note: null, levelUpPending: false
  };
  const level = () => Math.min(D.language.maxLevel, Math.floor(state.lang));

  // ---------- maps ----------
  const maps = {};
  for (const id in D.maps) maps[id] = { ...D.maps[id], grid: D.maps[id].rows.map((r) => r.split("")) };
  const curMap = () => maps[state.mapId];
  const tileAt = (m, x, y) => (x < 0 || y < 0 || x >= COLS || y >= ROWS) ? "#" : m.grid[y][x];
  const npcAt = (m, x, y) => (m.npcs || []).find((n) => n.x === x && n.y === y);
  const portalAt = (m, x, y) => (m.portals || {})[x + "," + y];
  function blocked(m, x, y) {
    const c = tileAt(m, x, y);
    if ("#wbxo".includes(c)) return true;
    if (c === "P") { const p = portalAt(m, x, y); return !(p && (!p.needsFlag || state.flags[p.needsFlag])); }
    return !!npcAt(m, x, y);
  }
  const DIRV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

  function placePlayer(sp) {
    const p = state.player;
    p.x = sp.x; p.y = sp.y; p.dir = sp.dir || "down"; p.px = p.x * T; p.py = p.y * T; p.moving = false;
  }

  // ---------- language growth (D-037; tuning is PLACEHOLDER) ----------
  function addLang(n) {
    const before = level();
    state.lang = Math.min(D.language.maxLevel + 0.999, state.lang + n);
    if (level() > before) state.levelUpPending = true;
  }

  // ---------- notes ----------
  function showNote(text, secs = 2.6) {
    const el = $("note"); el.textContent = text; el.hidden = false; state.note = { t: secs };
  }

  // ---------- dialogue ----------
  function tokenView(tok) {
    const L = level();
    if (L >= tok.lv) return { cls: "text", s: tok.t };
    if (tok.lv >= 2 && L === tok.lv - 1) return { cls: "almost", s: "…" };
    return { cls: "glyph", s: tok.g };
  }
  const choiceAvailable = (id) => D.dialogue.choices[id].minLang <= level();

  function startDialog() {
    state.mode = "dialog";
    state.dlg = { node: state.flags.inviteAccepted ? "after_accept" : "invite", sel: 0 };
    enterNode(state.dlg.node);
  }
  function enterNode(id) {
    const d = state.dlg; d.node = id;
    const n = D.dialogue.nodes[id];
    for (const fx of n.effects || []) {
      if (fx === "acceptInvite" && !state.flags.inviteAccepted) {
        state.flags.inviteAccepted = true; addLang(D.language.growth.acceptedInvitation);
      }
    }
    const avail = (n.choices || []).filter(choiceAvailable);
    d.sel = 0; d.avail = avail;
    renderDialog();
  }
  function renderDialog() {
    const d = state.dlg, n = D.dialogue.nodes[d.node];
    $("dialog").hidden = false;
    $("dspeaker").textContent = D.dialogue.speaker;
    $("dtext").innerHTML = n.tokens.map((t) => { const v = tokenView(t); return `<span class="tok ${v.cls}">${v.s}</span>`; }).join("");
    $("dcue").textContent = level() < 3 ? n.cue : "";
    const ul = $("dchoices"); ul.innerHTML = "";
    (n.choices || []).forEach((id) => {
      const li = document.createElement("li"), c = D.dialogue.choices[id];
      if (choiceAvailable(id)) {
        li.textContent = c.label;
        if (id === d.avail[d.sel]) li.classList.add("sel");
        li.addEventListener("click", () => { d.sel = d.avail.indexOf(id); confirmDialog(); });
      } else { li.textContent = "…"; li.classList.add("locked"); }  // can't find the words (D-006)
      ul.appendChild(li);
    });
    $("dnext").hidden = !!n.choices;
  }
  function confirmDialog() {
    const d = state.dlg, n = D.dialogue.nodes[d.node];
    if (n.choices) { enterNode(D.dialogue.choices[d.avail[d.sel]].next); return; }
    closeDialog();
  }
  function closeDialog() {
    $("dialog").hidden = true; state.dlg = null; state.mode = "explore";
    addLang(D.language.growth.conversation);
  }
  function menuMove(dir) {
    const d = state.dlg; if (!d || !d.avail.length) return;
    if (dir === "up" || dir === "left") d.sel = (d.sel + d.avail.length - 1) % d.avail.length;
    if (dir === "down" || dir === "right") d.sel = (d.sel + 1) % d.avail.length;
    renderDialog();
  }

  // ---------- interaction & transitions ----------
  function interact() {
    const p = state.player, m = curMap(), [dx, dy] = DIRV[p.dir], fx = p.x + dx, fy = p.y + dy;
    if (npcAt(m, fx, fy)) return startDialog();
    const c = tileAt(m, fx, fy);
    if (c === "o") return showNote(D.dialogue.narration.orb, 4);
    if (c === "P" && blocked(m, fx, fy)) return showNote(D.dialogue.narration.lockedDoor);
  }
  function startTransition(portal) {
    state.mode = "transition";
    state.trans = { phase: "out", t: 0, dur: 0.6, portal };
  }
  function updateTransition(dt) {
    const tr = state.trans; tr.t += dt;
    if (tr.t < tr.dur) return;
    if (tr.phase === "out") {
      const to = tr.portal.to;
      state.mapId = to; placePlayer(tr.portal.spawn);
      if (!state.entered[to] && to !== "school") { state.entered[to] = true; addLang(D.language.growth.firstWorldEntry); }
      tr.phase = "in"; tr.t = 0;
    } else { state.trans = null; state.mode = "explore"; }
  }

  // ---------- input ----------
  const held = [];
  const DIRS = { ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down", ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right" };
  const ACT = new Set(["Space", "Enter", "KeyZ"]);
  function pressDir(d, repeat) {
    if (!held.includes(d)) held.push(d);
    if (state.mode === "dialog" && !repeat) menuMove(d);
  }
  function releaseDir(d) { const i = held.indexOf(d); if (i >= 0) held.splice(i, 1); }
  function pressAct() {
    if (state.mode === "explore" && !state.player.moving) interact();
    else if (state.mode === "dialog") confirmDialog();
  }
  function cycleLang() { state.lang = (level() + 1) % (D.language.maxLevel + 1); if (state.dlg) renderDialog(); }
  function reset() {
    Object.assign(state, { mode: "explore", mapId: "school", lang: 0, flags: {}, entered: {}, dlg: null, trans: null, note: null, levelUpPending: false });
    held.length = 0; $("dialog").hidden = true; $("note").hidden = true; placePlayer(D.maps.school.start);
  }
  // optional page hooks (present in the single-file build): start hint, level and restart buttons
  const hint = $("startHint"), hideHint = () => { if (hint) hint.hidden = true; };
  const bLang = $("btnLang"), bReset = $("btnReset");
  if (bLang) bLang.addEventListener("click", cycleLang);
  if (bReset) bReset.addEventListener("click", reset);
  $("wrap").addEventListener("pointerdown", hideHint);
  window.addEventListener("keydown", (e) => {
    if (DIRS[e.code] || ACT.has(e.code)) hideHint();
    if (DIRS[e.code]) { pressDir(DIRS[e.code], e.repeat); e.preventDefault(); }
    else if (ACT.has(e.code)) { if (!e.repeat) pressAct(); e.preventDefault(); }
    else if (e.code === "KeyL" && !e.repeat) cycleLang();
    else if (e.code === "KeyR" && !e.repeat) reset();
  });
  window.addEventListener("keyup", (e) => { if (DIRS[e.code]) releaseDir(DIRS[e.code]); });
  document.querySelectorAll("#pad [data-dir]").forEach((b) => {
    const d = b.dataset.dir;
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); pressDir(d, false); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => b.addEventListener(ev, () => releaseDir(d)));
  });
  $("btnA").addEventListener("pointerdown", (e) => { e.preventDefault(); pressAct(); });

  // ---------- update ----------
  const MOVE_SECS = 0.15;
  function update(dt) {
    state.time += dt;
    if (state.note) { state.note.t -= dt; if (state.note.t <= 0) { $("note").hidden = true; state.note = null; } }
    if (state.mode === "transition") return updateTransition(dt);
    if (state.mode !== "explore") return;
    const p = state.player, m = curMap();
    if (p.moving) {
      p.t += dt / MOVE_SECS;
      const k = Math.min(1, p.t);
      p.px = p.fx + (p.tx - p.fx) * k; p.py = p.fy + (p.ty - p.fy) * k;
      if (p.t >= 1) {
        p.moving = false; p.x = Math.round(p.tx / T); p.y = Math.round(p.ty / T); p.px = p.x * T; p.py = p.y * T;
        const portal = portalAt(m, p.x, p.y);
        if (portal && (!portal.needsFlag || state.flags[portal.needsFlag])) { startTransition(portal); return; }
      }
      return;
    }
    if (state.levelUpPending && !state.note) { state.levelUpPending = false; showNote(D.dialogue.narration.levelUp, 3); }
    if (held.length) {
      const d = held[held.length - 1]; p.dir = d;
      const [dx, dy] = DIRV[d];
      if (!blocked(m, p.x + dx, p.y + dy)) {
        p.moving = true; p.t = 0; p.fx = p.x * T; p.fy = p.y * T; p.tx = (p.x + dx) * T; p.ty = (p.y + dy) * T;
      }
    }
  }

  // ---------- drawing (all PLACEHOLDER art) ----------
  const PAL = {
    ordinary: { bg: "#1b1a2e", f1: "#d8c9a3", f2: "#cfbf97", wall: "#5b6b7a", wallHi: "#7a8da0", win: "#9fd3f0", winFr: "#e8e2d0", bench: "#8a5a3a", benchHi: "#a8734c" },
    magical:  { bg: "#120d2b", f1: "#3b2f73", f2: "#43377f", wall: "#120d2b", wallHi: "#2b2160", win: "#9fd3f0", winFr: "#e8e2d0", bench: "#8a5a3a", benchHi: "#a8734c" }
  };
  const sparkles = Array.from({ length: 36 }, (_, i) => ({ x: (i * 53) % W, y: (i * 97) % H, s: 0.4 + (i % 5) * 0.25, ph: i }));

  function drawTiles(m) {
    const pal = PAL[m.mood], tt = state.time;
    ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const c = m.grid[y][x], X = x * T, Y = y * T;
      if (c === "x") continue;
      const floor = () => { ctx.fillStyle = (x + y) % 2 ? pal.f1 : pal.f2; ctx.fillRect(X, Y, T, T); };
      if (c === "#") { ctx.fillStyle = pal.wall; ctx.fillRect(X, Y, T, T); ctx.fillStyle = pal.wallHi; ctx.fillRect(X, Y, T, 3); }
      else if (c === "w") { ctx.fillStyle = pal.wall; ctx.fillRect(X, Y, T, T); ctx.fillStyle = pal.winFr; ctx.fillRect(X + 2, Y + 3, 12, 10); ctx.fillStyle = pal.win; ctx.fillRect(X + 3, Y + 4, 10, 8); ctx.fillStyle = pal.winFr; ctx.fillRect(X + 7, Y + 4, 2, 8); }
      else if (c === "b") { floor(); ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.fillRect(X + 1, Y + 12, 14, 3); ctx.fillStyle = pal.bench; ctx.fillRect(X + 1, Y + 5, 14, 8); ctx.fillStyle = pal.benchHi; ctx.fillRect(X + 1, Y + 5, 14, 3); }
      else if (c === "P") {
        const open = blocked(m, x, y) === false;
        floor(); ctx.fillStyle = "#2b2240"; ctx.fillRect(X + 1, Y, 14, T);
        if (open) { const g = 0.6 + 0.4 * Math.sin(tt * 4); ctx.fillStyle = `rgba(180,140,255,${g})`; ctx.fillRect(X + 3, Y + 1, 10, 15); ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.fillRect(X + 6, Y + 4, 4, 9); }
        else { ctx.fillStyle = "#3a2d4a"; ctx.fillRect(X + 3, Y + 1, 10, 15); ctx.fillStyle = "#cfc7ff"; ctx.fillRect(X + 10, Y + 9, 2, 2); }
      }
      else if (c === "R") { floor(); const g = 0.55 + 0.35 * Math.sin(tt * 3); ctx.fillStyle = `rgba(255,217,140,${g})`; ctx.fillRect(X, Y + 2, T, T - 2); }
      else if (c === "o") { floor(); const g = 0.6 + 0.4 * Math.sin(tt * 3.3); ctx.fillStyle = `rgba(120,230,255,${0.25 * g})`; ctx.fillRect(X - 2, Y - 2, T + 4, T + 4); ctx.fillStyle = `rgba(120,230,255,${g})`; ctx.fillRect(X + 3, Y + 3, 10, 10); ctx.fillStyle = "#fff"; ctx.fillRect(X + 5, Y + 5, 3, 3); }
      else floor();
    }
    if (m.mood === "magical") {
      for (const s of sparkles) {
        const y = (s.y - tt * 8 * s.s + H * 4) % H, a = 0.4 + 0.6 * Math.abs(Math.sin(tt * s.s * 2 + s.ph));
        ctx.fillStyle = `rgba(200,180,255,${a})`; ctx.fillRect(Math.floor(s.x), Math.floor(y), 1, 1);
      }
    }
  }
  function drawPerson(px, py, dir, body, hair, walking) {
    const bob = walking ? (Math.floor(state.time * 8) % 2) : 0, X = Math.round(px), Y = Math.round(py);
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(X + 4, Y + 13, 8, 2);
    ctx.fillStyle = "#2c2a44"; ctx.fillRect(X + 5, Y + 10 + bob, 2, 4 - bob); ctx.fillRect(X + 9, Y + 10 + (1 - bob), 2, 3 + bob);
    ctx.fillStyle = body; ctx.fillRect(X + 4, Y + 6, 8, 5);
    ctx.fillStyle = "#f2c9a0"; ctx.fillRect(X + 4, Y + 1, 8, 6);
    ctx.fillStyle = hair; ctx.fillRect(X + 4, Y, 8, 3);
    if (dir === "up") ctx.fillRect(X + 4, Y + 3, 8, 3);
    if (dir === "left") ctx.fillRect(X + 9, Y + 3, 3, 3);
    if (dir === "right") ctx.fillRect(X + 4, Y + 3, 3, 3);
    ctx.fillStyle = "#222";
    if (dir === "down") { ctx.fillRect(X + 6, Y + 4, 1, 2); ctx.fillRect(X + 9, Y + 4, 1, 2); }
    if (dir === "left") ctx.fillRect(X + 5, Y + 4, 1, 2);
    if (dir === "right") ctx.fillRect(X + 10, Y + 4, 1, 2);
  }
  function drawBubble(x, y) {
    const X = x * T + 2, Y = y * T - 9 + Math.round(Math.sin(state.time * 4));
    ctx.fillStyle = "#fff"; ctx.fillRect(X, Y, 12, 8); ctx.fillRect(X + 3, Y + 8, 3, 2);
    ctx.fillStyle = "#222"; ctx.fillRect(X + 2, Y + 3, 2, 2); ctx.fillRect(X + 5, Y + 3, 2, 2); ctx.fillRect(X + 8, Y + 3, 2, 2);
  }
  function drawScene() {
    const m = curMap(), p = state.player;
    drawTiles(m);
    for (const n of m.npcs || []) {
      const toward = Math.abs(p.x - n.x) + Math.abs(p.y - n.y) <= 4;
      const dir = toward ? (Math.abs(p.x - n.x) > Math.abs(p.y - n.y) ? (p.x > n.x ? "right" : "left") : (p.y > n.y ? "down" : "up")) : "down";
      drawPerson(n.x * T, n.y * T, dir, "#e07a5f", "#2f2a45", false);
      if (!state.flags.inviteAccepted && state.mode === "explore") drawBubble(n.x, n.y);
    }
    drawPerson(p.px, p.py, p.dir, "#4aa3df", "#3b2a20", p.moving);
  }
  function applyTransition() {
    const tr = state.trans; if (!tr) return;
    const prog = Math.min(1, tr.t / tr.dur), k = tr.phase === "out" ? prog : 1 - prog;
    const s = 1 + Math.floor(k * k * 22);
    octx.clearRect(0, 0, W, H); octx.drawImage(cv, 0, 0);
    small.width = Math.ceil(W / s); small.height = Math.ceil(H / s);
    sctx.imageSmoothingEnabled = false; sctx.drawImage(off, 0, 0, small.width, small.height);
    ctx.imageSmoothingEnabled = false; ctx.clearRect(0, 0, W, H);
    ctx.drawImage(small, 0, 0, small.width, small.height, 0, 0, small.width * s, small.height * s);
    const toMagic = tr.portal.to === "hobby";
    ctx.fillStyle = (toMagic ? "rgba(190,150,255," : "rgba(255,245,220,") + (k * k * k) + ")"; ctx.fillRect(0, 0, W, H);
  }
  function renderHud() {
    $("where").textContent = state.mapId === "school" ? "SCHOOL" : "HOBBY SPACE";
    const L = level();
    $("debug").innerHTML = `DEBUG (hidden in real game, D-024)<br>language: ${L} · ${D.language.levels[L]} (${state.lang.toFixed(2)})<br>L = cycle level · R = restart`;
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    update(dt); drawScene(); applyTransition(); renderHud();
    requestAnimationFrame(frame);
  }
  placePlayer(D.maps.school.start);
  requestAnimationFrame(frame);

  // test hook
  window.__EW = { state, level, cycleLang, pressAct, pressDir, releaseDir };
})();
