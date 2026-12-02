// INTERIM prototype systems (D-083). Pure logic, no DOM, so Node can test it. The production versions are TypeScript ports in the Babylon.js build (D-070, D-071).
// Calendar and worlds: D-044, D-076, D-080 (+ Bible section 11). Saves: D-069, D-073. Battle: D-068, D-072, D-066. Defeat: D-084. Boss/finale rules are not here (UNCONFIRMED).
(function (root) {
  'use strict';
  const clone = (o) => JSON.parse(JSON.stringify(o));

  // ---------- Calendar: one major opportunity completed = one week (Bible section 11) ----------
  const Calendar = {
    create() { return { month: 1, week: 1, done: 0 }; },
    isOver(layout, s) { return s.month > layout.months.length; },
    slot(layout, s) { return layout.months[Math.min(s.month, layout.months.length) - 1]; },
    season(layout, s) { return Calendar.slot(layout, s).season; },
    termLabel(layout, s) { return layout.terms[Calendar.slot(layout, s).term]; },
    advance(layout, s) {
      if (Calendar.isOver(layout, s)) return { over: true, monthChanged: false, weekChanged: false };
      s.done++;
      if (s.week >= layout.weeksPerMonth) { s.week = 1; s.month++; return { over: Calendar.isOver(layout, s), monthChanged: true, weekChanged: true }; }
      s.week++; return { over: false, monthChanged: false, weekChanged: true };
    }
  };

  // ---------- Worlds: player picks the order within each block (D-076) ----------
  const Worlds = {
    create() { return { picked: {} }; },
    used(w) { return Object.keys(w.picked).map((k) => w.picked[k]); },
    needsChoice(layout, cal, w) { const m = Calendar.slot(layout, cal); return !Calendar.isOver(layout, cal) && m.slot === 'world' && !w.picked[cal.month]; },
    choices(layout, cal, w) {
      if (!Worlds.needsChoice(layout, cal, w)) return [];
      const used = Worlds.used(w); return layout.blocks[Calendar.slot(layout, cal).block].filter((id) => used.indexOf(id) < 0);
    },
    choose(layout, cal, w, id) {
      if (Worlds.choices(layout, cal, w).indexOf(id) < 0) throw new Error('world not available now: ' + id);
      w.picked[cal.month] = id; return id;
    },
    ensure(layout, cal, w) { const c = Worlds.choices(layout, cal, w); if (c.length === 1) Worlds.choose(layout, cal, w, c[0]); return c.length === 1 ? c[0] : null; },
    current(cal, w) { return w.picked[cal.month] || null; }
  };

  // ---------- Saves: 10 manual slots plus the weekly autosave; blocked in battle and cutscenes (D-069, D-073) ----------
  const BLOCKED = ['battle', 'cutscene', 'transition'];
  function memoryStorage() { const m = {}; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; } }; }
  const Save = {
    SLOTS: 10, VERSION: 1, memoryStorage,
    canSave(mode) { return BLOCKED.indexOf(mode) < 0; },
    create(storage, key) {
      key = key || 'ew-proto-save';
      const get = (k) => { try { const r = storage.getItem(key + ':' + k); if (!r) return null; const o = JSON.parse(r); return o && o.version === Save.VERSION && o.state ? o : null; } catch (e) { return null; } };
      const put = (k, rec) => { storage.setItem(key + ':' + k, JSON.stringify(rec)); };
      const chk = (i) => { if (!(i >= 1 && i <= Save.SLOTS) || i !== Math.floor(i)) throw new Error('slot must be 1..' + Save.SLOTS); };
      return {
        read(i) { chk(i); return get('slot' + i); },
        readAuto() { return get('auto'); },
        list() { const a = []; for (let i = 1; i <= Save.SLOTS; i++) a.push(get('slot' + i)); return a; },
        write(i, state, mode, now, label) { chk(i); if (!Save.canSave(mode)) return { ok: false, reason: 'blocked in ' + mode }; put('slot' + i, { version: Save.VERSION, savedAt: now, label: label || '', state: clone(state) }); return { ok: true }; },
        autosave(state, now, label) { put('auto', { version: Save.VERSION, savedAt: now, label: label || '', state: clone(state) }); return { ok: true }; },
        clear(i) { chk(i); storage.removeItem(key + ':slot' + i); }
      };
    }
  };

  // ---------- Battle: classic turn-based, speed order each round (D-068, D-072) ----------
  const Battle = {
    create(o) {
      const T = o.tuning; if (o.party.length < 1 || o.party.length > T.maxParty) throw new Error('party must be 1..' + T.maxParty);
      const mk = (u, side, i) => Object.assign({ mp: 0 }, u, { side, idx: i, hpMax: u.hp, alive: true, defending: false });
      const units = o.party.map((u, i) => mk(u, 'party', i)).concat(o.enemies.map((u, i) => mk(u, 'enemy', o.party.length + i)));
      const b = { units, T, boss: !!o.boss, rng: o.rng || Math.random, round: 0, queue: [], at: 0, fleeFails: 0, over: null, log: [] };
      Battle._round(b); return b;
    },
    order(units) { return units.filter((u) => u.alive).sort((a, c) => (c.spd - a.spd) || (a.side === c.side ? 0 : a.side === 'party' ? -1 : 1) || (a.idx - c.idx)); },
    _round(b) { b.round++; b.queue = Battle.order(b.units); b.at = 0; Battle._arm(b); },
    _arm(b) { const u = b.queue[b.at]; if (u) u.defending = false; },
    current(b) { return b.over ? null : b.queue[b.at] || null; },
    fleeChance(b) { return Math.min(b.T.flee.max, b.T.flee.base + b.T.flee.perFail * b.fleeFails); },
    damage(b, a, t) {
      const base = Math.max(0, a.atk - Math.floor(t.def / 2)), s = 1 + (b.rng() * 2 - 1) * b.T.damage.spread;
      let d = Math.max(b.T.damage.min, Math.round(base * s)); if (t.defending) d = Math.max(b.T.damage.min, Math.floor(d * b.T.damage.defendFactor)); return d;
    },
    targets(b, actor) { return b.units.filter((u) => u.alive && u.side !== actor.side); },
    act(b, action) {
      if (b.over) return b; const a = Battle.current(b); if (!a) return b;
      if (action.type === 'attack') {
        const t = b.units.find((u) => u.idx === action.target); if (!t || !t.alive || t.side === a.side) throw new Error('bad target');
        const d = Battle.damage(b, a, t); t.hp = Math.max(0, t.hp - d); if (t.hp === 0) t.alive = false; b.log.push({ t: 'attack', actor: a.idx, target: t.idx, dmg: d, down: !t.alive });
      } else if (action.type === 'defend') { a.defending = true; b.log.push({ t: 'defend', actor: a.idx });
      } else if (action.type === 'flee') {
        if (a.side !== 'party') throw new Error('only the party can flee');
        const c = Battle.fleeChance(b), ok = b.rng() < c;
        if (ok) { b.over = 'fled'; b.log.push({ t: 'flee', actor: a.idx, ok: true, chance: c }); return b; }
        b.fleeFails++; b.log.push({ t: 'flee', actor: a.idx, ok: false, chance: c });
      } else throw new Error('UNCONFIRMED action: ' + action.type + ' (skills and items are not designed yet)');
      if (!b.units.some((u) => u.side === 'enemy' && u.alive)) { b.over = 'win'; return b; }
      if (!b.units.some((u) => u.side === 'party' && u.alive)) { b.over = 'lose'; return b; }
      do { b.at++; } while (b.at < b.queue.length && !b.queue[b.at].alive);
      if (b.at >= b.queue.length) Battle._round(b); else Battle._arm(b);
      return b;
    },
    defeat(b) { // D-084: what a lost battle means depends on whether it was a boss fight
      if (b.over !== 'lose') return null;
      return b.boss ? { kind: 'boss', weeksLost: 0, retry: !!b.T.defeat.boss.retryFree, reload: !!b.T.defeat.boss.reload } : { kind: 'regular', weeksLost: b.T.defeat.regular.weeksLost, retry: false, reload: false };
    },
    auto(b) { // let enemies act until it is a party member's turn
      let guard = 50; while (!b.over && guard-- > 0) { const a = Battle.current(b); if (!a || a.side === 'party') break; const ts = Battle.targets(b, a); Battle.act(b, { type: 'attack', target: ts[Math.floor(b.rng() * ts.length)].idx }); }
      return b;
    }
  };

  root.EWSystems = { Calendar, Worlds, Save, Battle };
  if (typeof module !== 'undefined') module.exports = root.EWSystems;
})(typeof window !== 'undefined' ? window : globalThis);
