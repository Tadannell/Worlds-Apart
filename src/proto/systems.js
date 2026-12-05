// INTERIM prototype systems (D-083). Pure logic, no DOM, so Node can test it. The production versions are TypeScript ports in the Babylon.js build (D-070, D-071).
// Calendar and worlds: D-044, D-076, D-080 (+ Bible section 11). Saves: D-069, D-073. Battle moved to src/systems/battle.ts (D-095). Boss/finale rules are not here (UNCONFIRMED).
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

  root.EWSystems = { Calendar, Worlds, Save };
  if (typeof module !== 'undefined') module.exports = root.EWSystems;
})(typeof window !== 'undefined' ? window : globalThis);
