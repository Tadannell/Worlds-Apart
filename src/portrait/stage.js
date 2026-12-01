// Dialogue stage for the portrait rig (D-055 tier 3, D-057/D-058/D-059 — all "Recommended — confirm", not Approved).
// Character-agnostic: it only needs a character definition (see rig.js) and the shared emotion table (data/characters/PLACEHOLDER-emotions.js).
//
//   const stage = EWStage.create(containerEl, { chars: {id: def}, emotions: EW_DATA.emotions, player: 'protagonist-m', cast: {left:'protagonist-m', right:'npc'} });
//   stage.setLanguageLevel(0..4);               // D-007 stage; gates what the PLAYER'S face can show (D-006)
//   stage.say({ speaker:'npc', emo:'curious', text:'...' });
//   stage.setView(id, 'front'|'side');          // hand-drawn characters only; side falls back to front until that art exists (D-063); say({view}) also works
//   say({ views: { idA:'side', idB:'side' } }) turns several figures at once (D-065: authors pick side view per scene or line)
//   stage.setBust(true|false);                  // bust close-up panel for the speaker
//   opts.hideBox: true skips the stage's own text box (a host page supplies the text); the inner-voice frame still shows
//   stage.state()                               // for tests: {shown, felt, speaker, innerVoice, ...}
(function (root) {
  const W = 960, H = 540, FIG_SCALE = 0.46, BUST_SCALE = 0.5, TWEEN = 0.28;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t);

  // Felt vs shown (D-006): walk the fallback chain until the emotion is allowed at this language level.
  function shownEmotion(emotions, felt, level, isPlayer) {
    if (!isPlayer) return felt;
    let e = felt, guard = 8;
    while (guard-- > 0) { const d = emotions.defs[e]; if (!d) return 'neutral'; if (d.minShown <= level) return e; e = d.fallback; }
    return 'neutral';
  }

  function create(container, opts) {
    const E = opts.emotions, chars = opts.chars, level0 = opts.languageLevel || 0;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.style.cssText = 'width:100%;height:auto;display:block;border-radius:10px;background:#1a1d2b';
    container.appendChild(cv); const g = cv.getContext('2d');
    const S = { level: level0, bust: false, speaker: null, text: '', typed: 0, felt: 'neutral', shown: 'neutral', cast: Object.assign({ left: null, right: null }, opts.cast), figs: {}, time: 0, name: '', renders: 0 };

    function fig(id, side) {
      if (!S.figs[id]) S.figs[id] = { id, side, from: 'neutral', to: 'neutral', t: 1, blinkAt: 1 + Math.random() * 2, blink: 0, x: side === 'left' ? -200 : W + 200, dim: 0, talk: 0, key: '', canvas: document.createElement('canvas'), bust: document.createElement('canvas'), bkey: '' };
      return S.figs[id];
    }
    const isPlayer = (id) => id === opts.player;
    const pose = (f) => { const a = E.defs[f.from], b = E.defs[f.to]; const P = EWPortrait.mixParams(a.p, b.p, ease(clamp(f.t, 0, 1))); P.gesture = (f.t < 0.5 ? a : b).gesture; return P; };

    function setEmotion(id, shown) { const f = fig(id); if (f.to === shown) return; f.from = f.to; f.to = shown; f.t = 0; }

    function refresh(f, mode, force) {
      // re-render only when the quantised visual state changes (cheap enough for a 2.5D dialogue scene)
      const talkQ = f.talk > 0.66 ? 2 : f.talk > 0.25 ? 1 : 0, breathQ = Math.round(Math.sin(S.time * 1.7) * 2), blinkQ = f.blink > 0.5 ? 1 : f.blink > 0.15 ? 0.5 : 0;
      const key = [mode, f.view || 'front', f.from, f.to, Math.round(f.t * 8), talkQ, breathQ, blinkQ].join('|'), slot = mode === 'bust' ? 'bkey' : 'key';
      if (!force && f[slot] === key) return; f[slot] = key; S.renders++;
      const cd = chars[f.id], target = mode === 'bust' ? 260 : 442;
      f.empty = !!(cd.art && !cd.art.body('base'));
      if (cd.art) EWArt.render(mode === 'bust' ? f.bust : f.canvas, cd.art, { from: f.from, to: f.to, t: ease(clamp(f.t, 0, 1)), gesture: E.defs[f.t < 0.5 ? f.from : f.to].gesture, view: f.view, flip: f.side === 'right', blink: blinkQ, talk: talkQ / 2, breath: breathQ / 2 }, { mode, targetHeight: target }); // hand-drawn PNG layers (D-060)
      else EWPortrait.render(mode === 'bust' ? f.bust : f.canvas, cd, pose(f), { mode, outfit: (opts.outfits || {})[f.id], scale: mode === 'bust' ? BUST_SCALE : FIG_SCALE, breath: breathQ / 2, blink: blinkQ, talk: talkQ / 2 });
    }

    function sync() {
      Object.keys(S.cast).forEach((side) => { const id = S.cast[side]; if (id) fig(id, side).side = side; });
      Object.keys(S.figs).forEach((id) => { const f = S.figs[id]; if (S.cast[f.side] !== id) delete S.figs[id]; });
    }

    function say(line) {
      sync();
      S.speaker = line.speaker; S.felt = line.emo || 'neutral'; S.text = line.text || ''; S.typed = 0; S.name = (opts.names || {})[line.speaker] || line.speaker;
      S.shown = shownEmotion(E, S.felt, S.level, isPlayer(line.speaker));
      Object.keys(S.figs).forEach((id) => { if (id !== line.speaker) setEmotion(id, S.figs[id].to); });
      setEmotion(line.speaker, S.shown);
      if (line.view !== undefined) setView(line.speaker, line.view);
      if (line.views) Object.keys(line.views).forEach((id) => setView(id, line.views[id])); // e.g. { man: 'side', npc: 'side' } so both figures turn to face each other
    }
    function setView(id, v) { const f = S.figs[id]; if (f) { f.view = v === 'side' ? 'side' : 'front'; f.key = f.bkey = ''; } }
    function setLanguageLevel(n) { S.level = clamp(n | 0, 0, E.levels - 1); if (S.speaker && isPlayer(S.speaker)) S.shown = shownEmotion(E, S.felt, S.level, true), setEmotion(S.speaker, S.shown); }
    function setCast(c) { S.cast = Object.assign(S.cast, c); sync(); }
    function setBust(v) { S.bust = !!v; }

    function roundRect(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

    function wrap(text, maxW, font) {
      g.font = font; const words = text.split(' '), lines = []; let cur = '';
      words.forEach((w) => { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
      if (cur) lines.push(cur); return lines;
    }

    function draw() {
      // backdrop (PLACEHOLDER — a neutral gradient, no location is implied)
      const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#2b3350'); bg.addColorStop(0.62, '#4a5478'); bg.addColorStop(1, '#202436'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 7; i++) g.fillRect(60 + i * 140, 0, 3, 360);
      // figures: speaker slides inward and stays bright; listener is tinted (D-057 staging)
      Object.keys(S.figs).forEach((id) => {
        const f = S.figs[id]; if (f.canvas.width < 2) return;
        const speaking = S.speaker === id, home = f.side === 'left' ? 24 : W - 24 - f.canvas.width;
        f.x = lerp(f.x, speaking ? home + (f.side === 'left' ? 34 : -34) : home, 0.14); f.dim = lerp(f.dim, speaking || !S.speaker ? 0 : 1, 0.12);
        if (f.empty) { // hand-drawn art not delivered yet: show an honest empty slot instead of a fake figure
          const w = f.canvas.width, h = f.canvas.height; g.save(); g.setLineDash([8, 6]); g.strokeStyle = 'rgba(190,205,255,0.5)'; g.lineWidth = 2; roundRect(f.x + 20, 28, w - 40, h - 30, 16); g.stroke(); g.setLineDash([]);
          g.fillStyle = 'rgba(190,205,255,0.08)'; g.beginPath(); g.ellipse(f.x + w / 2, 120, 46, 56, 0, 0, 7); g.fill(); roundRect(f.x + w / 2 - 70, 180, 140, 230, 40); g.fill();
          g.fillStyle = 'rgba(220,228,255,0.8)'; g.font = '600 15px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('no hand-drawn art yet', f.x + w / 2, 300); g.font = '13px system-ui, sans-serif'; g.fillText(f.id, f.x + w / 2, 322); g.restore(); return;
        }
        let src = f.canvas;
        if (f.dim > 0.01) {
          if (!f.mask) f.mask = document.createElement('canvas');
          if (f.mask.width !== f.canvas.width || f.mask.height !== f.canvas.height) { f.mask.width = f.canvas.width; f.mask.height = f.canvas.height; }
          const m = f.mask.getContext('2d'); m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, f.mask.width, f.mask.height); m.drawImage(f.canvas, 0, 0);
          m.globalCompositeOperation = 'source-atop'; m.fillStyle = 'rgba(16,20,42,' + (f.dim * 0.5).toFixed(3) + ')'; m.fillRect(0, 0, f.mask.width, f.mask.height); src = f.mask;
        }
        g.drawImage(src, f.x, 8, f.canvas.width, f.canvas.height);
      });
      // dialogue box
      const bx = 150, by = opts.hideBox ? 292 : 376, bw = W - 300, bh = 140; // with hideBox the host's taller text box sits lower, so the inner-voice frame moves up
      if (!opts.hideBox) { g.fillStyle = 'rgba(12,15,32,0.88)'; roundRect(bx, by, bw, bh, 14); g.fill(); g.strokeStyle = 'rgba(190,205,255,0.55)'; g.lineWidth = 2; g.stroke(); }
      if (S.speaker && !opts.hideBox) { // opts.hideBox: the host page draws its own text box (the 2.5D game does)
        g.font = '700 18px system-ui, sans-serif'; g.fillStyle = '#ffd9a0'; g.textBaseline = 'alphabetic'; g.fillText(S.name, bx + 22, by + 32);
        const shown = S.text.slice(0, Math.floor(S.typed)); const lines = wrap(shown, bw - 44, '400 20px system-ui, sans-serif');
        g.font = '400 20px system-ui, sans-serif'; g.fillStyle = '#f2f4ff'; lines.slice(0, 3).forEach((l, i) => g.fillText(l, bx + 22, by + 66 + i * 28));
      }
      // bust close-up panel for the speaker
      const sp = S.speaker && S.figs[S.speaker];
      if (S.bust && sp && sp.bust.width > 2) {
        const pw = sp.bust.width * 0.86, ph = sp.bust.height * 0.86, px = sp.side === 'left' ? W - pw - 24 : 24, py = 24;
        g.fillStyle = 'rgba(12,15,32,0.7)'; roundRect(px - 8, py - 8, pw + 16, ph + 16, 14); g.fill(); g.strokeStyle = 'rgba(190,205,255,0.55)'; g.stroke();
        g.save(); roundRect(px, py, pw, ph, 10); g.clip(); g.fillStyle = '#aebcd4'; g.fillRect(px, py, pw, ph); g.drawImage(sp.bust, px, py, pw, ph); g.restore();
      }
      // inner voice: the FELT emotion is shown here when the player's face cannot show it yet (D-006)
      if (S.speaker && isPlayer(S.speaker) && S.felt !== S.shown) {
        const f = fig(S.speaker); const iv = f.innerCanvas || (f.innerCanvas = document.createElement('canvas'));
        if (f.ivKey !== S.felt) { f.ivKey = S.felt; if (chars[S.speaker].art) EWArt.render(iv, chars[S.speaker].art, { to: S.felt, gesture: 'down' }, { mode: 'bust', targetHeight: 156 }); else EWPortrait.render(iv, chars[S.speaker], Object.assign({}, E.defs[S.felt].p, { gesture: 'down' }), { mode: 'bust', outfit: (opts.outfits || {})[S.speaker], scale: 0.3 }); }
        const w = iv.width * 0.8, h = iv.height * 0.8, x = bx + bw - w - 18, y = by - h * 0.62;
        g.fillStyle = 'rgba(40,30,80,0.92)'; roundRect(x - 10, y - 10, w + 20, h * 0.62 + 40, 12); g.fill(); g.strokeStyle = '#b59cff'; g.setLineDash([5, 4]); g.stroke(); g.setLineDash([]);
        g.save(); roundRect(x, y, w, h * 0.62, 8); g.clip(); g.fillStyle = '#aebcd4'; g.fillRect(x, y, w, h); g.drawImage(iv, x, y - 4, w, h); g.restore();
        g.font = 'italic 600 13px system-ui, sans-serif'; g.fillStyle = '#d8ccff'; g.textAlign = 'center'; g.fillText('inner voice: ' + E.defs[S.felt].label.toLowerCase(), x + w / 2, y + h * 0.62 + 22); g.textAlign = 'left';
      }
    }

    let last = performance.now(), raf = 0, running = true;
    function frame(now) {
      const dt = Math.min(0.1, (now - last) / 1000); last = now; S.time += dt;
      S.typed = Math.min(S.text.length, S.typed + dt * 42);
      Object.keys(S.figs).forEach((id) => {
        const f = S.figs[id];
        f.t = Math.min(1, f.t + dt / TWEEN);
        f.blinkAt -= dt; if (f.blinkAt < 0) { f.blink = 1; f.blinkAt = 2 + Math.random() * 3; }
        f.blink = Math.max(0, f.blink - dt / 0.16);
        f.talk = S.speaker === id && S.typed < S.text.length ? (Math.sin(S.time * 16) * 0.5 + 0.5) * (0.4 + 0.6 * Math.abs(Math.sin(S.time * 5.3))) : 0;
        refresh(f, 'full'); if (S.bust && S.speaker === id) refresh(f, 'bust');
      });
      draw(); if (running) raf = requestAnimationFrame(frame);
    }
    sync(); raf = requestAnimationFrame(frame);
    return {
      canvas: cv, say, setLanguageLevel, setCast, setBust, setView,
      invalidate() { Object.keys(S.figs).forEach((id) => { S.figs[id].key = ''; S.figs[id].bkey = ''; S.figs[id].ivKey = ''; }); },
      destroy() { running = false; cancelAnimationFrame(raf); cv.remove(); },
      state() { return { speaker: S.speaker, felt: S.felt, shown: S.shown, level: S.level, innerVoice: !!(S.speaker && isPlayer(S.speaker) && S.felt !== S.shown), renders: S.renders, cast: Object.assign({}, S.cast), views: Object.keys(S.figs).reduce((o, id) => { o[id] = S.figs[id].view || 'front'; return o; }, {}) }; },
      shownEmotion: (felt, level, player) => shownEmotion(E, felt, level, player !== false)
    };
  }
  root.EWStage = { create, shownEmotion };
})(window);
