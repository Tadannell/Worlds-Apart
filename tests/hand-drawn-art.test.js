// node tests/hand-drawn-art.test.js — lookup and fallback rules for hand-drawn layers (D-060), and the generated slot manifest (D-061).
const vm = require('vm'), fs = require('fs'), path = require('path'), assert = require('assert'), cp = require('child_process');
const root = path.join(__dirname, '..'), ctx = { window: {} }; ctx.window.window = ctx.window; vm.createContext(ctx);
const load = (f) => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx);
load('data/characters/PLACEHOLDER-emotions.js'); load('src/portrait/art.js');
const E = ctx.window.EW_DATA.emotions, art = ctx.window.EWArt.character({ id: 't', emotions: E, outfit: 'street', poseForGesture: { fist: 'pose_b' } });
const img = (n) => ({ n });
assert.strictEqual(art.expr('joy'), null); assert.strictEqual(art.missing().length, 19);
art.set('expr_neutral', img('neutral')); art.set('expr_content', img('content')); art.set('street/body_base', img('body'));
assert.strictEqual(art.expr('joy').n, 'content', 'joy falls back to content (table fallback)');
assert.strictEqual(art.expr('bittersweet').n, 'content'); assert.strictEqual(art.expr('angry').n, 'neutral', 'angry -> nervous -> neutral chain ends at neutral');
assert.strictEqual(art.expr('joy', '_blink'), null, 'variants never borrow another emotion');
assert.strictEqual(art.poseFor('fist'), 'base', 'pose_b not delivered yet -> base'); art.set('street/body_pose_b', img('b')); assert.strictEqual(art.poseFor('fist'), 'pose_b');
assert.strictEqual(art.body('pose_c').n, 'body'); assert.strictEqual(art.missing().length, 16);
art.set('street/body_base_side', img('side')); assert.strictEqual(art.body('base', 'side').n, 'side'); assert.strictEqual(art.body('base', 'side').n, 'side'); assert.strictEqual(art.body('base', 'back'), null, 'there is no back view for dialogue (D-063)');
// manifest is reproducible and has the expected shape
const out = path.join(require('os').tmpdir(), 'ew-manifest-test.json'); cp.execFileSync('python3', [path.join(root, 'tools/build-asset-manifest.py'), out]);
const M = JSON.parse(fs.readFileSync(out, 'utf8')), P = M.characters.find((c) => c.id === 'protagonist-m');
assert.strictEqual(P.counts.dialogueRequired, 20); assert.strictEqual(P.counts.dialoguePNGs, 68); assert(P.slots.some((s) => s.view === 'side') && !P.slots.some((s) => s.view === 'back'), 'side views yes, back views no (D-063)'); assert.strictEqual(P.counts.battleSheets, 2); assert.strictEqual(M.template.battleFlat2d.poses.reduce((a, p) => a + p.frames, 0), 58); assert(P.slots.filter((s) => s.group === 'battle').every((s) => s.frames === 58)); assert(P.reserved.some((r) => r.group === 'cg')); assert.strictEqual(P.counts.fieldFramesPerSheet, 60); assert(P.slots.every((s) => s.status === 'empty'));
assert(P.root.startsWith('<private-art-root>'), 'likeness art is never routed into the public repo (D-053)');
assert(M.characters.filter((c) => c.visibility === 'public').every((c) => c.root.startsWith('assets/art/')));
console.log('hand-drawn art checks passed');
