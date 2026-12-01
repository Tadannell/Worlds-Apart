// node tests/emotion-construct.test.js — checks the emotion table and the felt-vs-shown gating (D-057, D-058).
const vm = require('vm'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..'), ctx = { window: {}, document: {} }; ctx.window.window = ctx.window; vm.createContext(ctx);
const load = (f) => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx);
load('data/characters/PLACEHOLDER-emotions.js'); load('src/portrait/stage.js');
const E = ctx.window.EW_DATA.emotions, shown = ctx.window.EWStage.shownEmotion;
assert.strictEqual(E.order.length, 18); assert.strictEqual(JSON.stringify(Object.keys(E.defs).sort()), JSON.stringify(E.order.slice().sort()));
E.order.forEach((e) => { const d = E.defs[e]; assert(E.defs[d.fallback], e + ' fallback exists'); assert(d.minShown >= 0 && d.minShown < E.levels, e + ' level in range'); assert(d.minShown === 0 || E.defs[d.fallback].minShown <= d.minShown, e + ' fallback is not harder to show'); });
E.order.forEach((e) => { for (let l = 0; l < E.levels; l++) assert(E.defs[shown(E, e, l, true)].minShown <= l, `${e}@${l}`); });
assert.strictEqual(shown(E, 'bittersweet', 0, true), 'content'); assert.strictEqual(shown(E, 'bittersweet', 4, true), 'bittersweet'); assert.strictEqual(shown(E, 'angry', 0, false), 'angry');
console.log('emotion construct checks passed');
