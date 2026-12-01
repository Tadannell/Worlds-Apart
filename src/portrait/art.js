// Image-asset renderer for HAND-DRAWN character art (D-060, D-061 — D-061 Recommended, not approved).
// Key story characters use drawn PNG layers instead of the code-drawn rig (rig.js). Same emotion table, same stage.
//
// Layer model (see docs/design/hand-drawn-asset-spec.md): body_<pose> (face left blank) -> expr_<emotion>[_blink|_talk] -> hairfront_<pose>
// All layers share one canvas (default 1024x1536) so no per-layer offsets are needed.
//
//   const art = EWArt.character({ id, emotions: EW_DATA.emotions, size:[1024,1536], outfit:'street', poseForGesture:{fist:'pose_b'} });
//   art.set('street/body_base', imageOrCanvas); art.set('expr_joy', img); ...   // slot names as in the manifest
//   EWArt.render(canvas, art, { from:'neutral', to:'joy', t:0.5, gesture:'wave', blink:0, talk:0, breath:0 }, { mode:'full'|'bust', targetHeight:442 });
//   S.view: 'front' (default) | 'side' -> baked single image drawn facing right, no overlays; S.flip mirrors it (D-063). No back view for dialogue.
//   art.missing()  -> required slots with no image yet
(function (root) {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const BUST = { x: 132, y: 150, w: 760, h: 900 };

  function character(cfg) {
    const A = { id: cfg.id, size: cfg.size || [1024, 1536], outfit: cfg.outfit || 'default', emotions: cfg.emotions, bust: cfg.bust || BUST, poseForGesture: cfg.poseForGesture || {}, images: {} };
    A.set = (slot, img) => { if (img) A.images[slot] = img; else delete A.images[slot]; return A; };
    A.has = (slot) => !!A.images[slot];
    A.poseFor = (gesture) => { const p = A.poseForGesture[gesture]; return p && A.has(A.outfit + '/body_' + p) ? p : 'base'; };
    // Expression lookup with the shared fallback chain (table fallback -> neutral). Variants (blink/talk) never fall back to another emotion.
    A.expr = (emotion, variant) => {
      variant = variant || '';
      if (variant) return A.images['expr_' + emotion + variant] || null;
      let e = emotion, guard = 8;
      while (guard-- > 0) { if (A.images['expr_' + e]) return A.images['expr_' + e]; const d = A.emotions && A.emotions.defs[e]; if (!d || d.fallback === e) break; e = d.fallback; }
      return A.images['expr_neutral'] || null;
    };
    A.body = (pose, view) => (view && view !== 'front' ? A.images[A.outfit + '/body_base_' + view] : (A.images[A.outfit + '/body_' + pose] || A.images[A.outfit + '/body_base'])) || null; // side/back are single baked images (D-062)
    A.missing = () => { const m = []; if (!A.body('base')) m.push(A.outfit + '/body_base'); (A.emotions ? A.emotions.order : ['neutral']).forEach((e) => { if (!A.images['expr_' + e]) m.push('expr_' + e); }); return m; };
    return A;
  }

  function render(canvas, A, S, opts) {
    opts = opts || {}; S = S || {};
    const bust = opts.mode === 'bust', reg = bust ? A.bust : { x: 0, y: 0, w: A.size[0], h: A.size[1] };
    const scale = opts.targetHeight ? opts.targetHeight / reg.h : (opts.scale || 1);
    canvas.width = Math.max(1, Math.round(reg.w * scale)); canvas.height = Math.max(1, Math.round(reg.h * scale));
    const c = canvas.getContext('2d'); c.clearRect(0, 0, canvas.width, canvas.height); c.imageSmoothingQuality = 'high';
    // side view (D-063): a baked image drawn facing right; S.flip mirrors it. If it has not been delivered yet, fall back to the front view.
    let view = S.view && S.view !== 'front' ? S.view : null; if (view && !A.body('base', view)) view = null;
    const body = A.body(A.poseFor(S.gesture), view), flip = !!(view && S.flip);
    if (!body) return canvas; // nothing drawn yet: the caller shows its placeholder
    const t = clamp(S.t == null ? 1 : S.t, 0, 1), to = S.to || S.emotion || 'neutral', from = S.from || to;
    const variant = (S.blink || 0) > 0.5 ? '_blink' : (S.talk || 0) > 0.5 ? '_talk' : '';
    const bob = !A.expr(to, '_talk') && (S.talk || 0) > 0.5 ? 2 : 0; // no drawn talk frame: a 2px head-bob instead of a mouth flap
    c.save(); if (flip) { c.translate(canvas.width, 0); c.scale(-1, 1); } c.scale(scale, scale); c.translate(-reg.x, -reg.y);
    c.translate(A.size[0] / 2, A.size[1] - 36); c.scale(1, 1 + (S.breath || 0) * 0.004); c.translate(-A.size[0] / 2, -(A.size[1] - 36 - bob));
    c.drawImage(body, 0, 0);
    if (view) { c.restore(); return canvas; } // baked view: no expression overlays or front hair
    const pick = (e) => (variant && A.expr(e, variant)) || A.expr(e);
    const a = pick(from), b = pick(to);
    if (a && b && a !== b && t < 1) { c.globalAlpha = 1 - t; c.drawImage(a, 0, 0); c.globalAlpha = t; c.drawImage(b, 0, 0); c.globalAlpha = 1; }
    else if (b || a) c.drawImage(b || a, 0, 0);
    const hf = A.images[A.outfit + '/hairfront_' + A.poseFor(S.gesture)] || A.images[A.outfit + '/hairfront_base'];
    if (hf) c.drawImage(hf, 0, 0);
    c.restore(); return canvas;
  }
  root.EWArt = { character, render, BUST };
})(window);
