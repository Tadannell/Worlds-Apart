// Planner overlay for the 2.5D prototype (D-083, INTERIM). Calendar and world order (D-076, D-080), saves (D-069, D-073), party and a test battle (D-068, D-072).
// Press P (or the Planner button). Logic is in src/proto/systems.js; every number is data (data/calendar, data/enemies). Placeholder numbers: D-083.
(() => {
  'use strict';
  const D = window.EW_DATA, S = window.EWSystems, wrap = document.getElementById('wrap');
  if (!D || !S || !D.calendar || !wrap) return;
  const L = D.calendar, R = D.roster, T = D.combat, { Calendar, Worlds, Save, Battle } = S;
  const G = { cal: Calendar.create(), worlds: Worlds.create(), party: ['protagonist'], tab: 'calendar', battle: null, open: false, msg: '', last: null };
  let store; try { const k = '__ew'; localStorage.setItem(k, '1'); localStorage.removeItem(k); store = localStorage; } catch (e) { store = Save.memoryStorage(); }
  const sv = Save.create(store, 'ew-proto-save');

  const css = document.createElement('style');
  css.textContent = `#planner{position:absolute;inset:0;z-index:20;background:#0a081c;color:#f4f1ff;font-family:"Courier New",ui-monospace,monospace;font-size:clamp(9px,1.55cqw,17px);display:flex;flex-direction:column;overflow:hidden}
  #planner[hidden]{display:none}#planner .bar{display:flex;gap:.5em;align-items:center;padding:.6em .9em;border-bottom:1px solid #3c3770;flex-wrap:wrap}#planner .bar b{color:#ffd98c;margin-right:auto;letter-spacing:.08em}
  #planner button{font:inherit;color:#f4f1ff;background:#1d1a40;border:1px solid #4a43a0;border-radius:5px;padding:.25em .7em;cursor:pointer}#planner button:disabled{opacity:.4;cursor:default}#planner button.on{background:#3a3480;border-color:#ffd98c}
  #planner .body{flex:1;overflow:auto;padding:.8em .9em}#planner .dim{color:#8e86c9}#planner .acc{color:#ffd98c}#planner h4{margin:.2em 0 .5em;color:#ffd98c;font-size:1.05em}
  .months{display:grid;grid-template-columns:repeat(5,1fr);gap:.4em;margin-bottom:.8em}.mo{border:1px solid #3c3770;border-radius:6px;padding:.4em;min-width:0;background:#15133a}.mo.cur{border-color:#ffd98c;box-shadow:0 0 0 1px #ffd98c}.mo.past{opacity:.55}
  .mo small{display:block;color:#8e86c9}.pips{display:flex;gap:3px;margin-top:.3em}.pip{width:.8em;height:.8em;border:1px solid #6a63b8;border-radius:50%}.pip.on{background:#ffd98c;border-color:#ffd98c}
  .sl-settling{border-left:4px solid #6fd0a8}.sl-world{border-left:4px solid #8fa6ff}.sl-festival{border-left:4px solid #ff9ec3}.sl-finale{border-left:4px solid #ffd98c}
  .row{display:flex;gap:.5em;flex-wrap:wrap;align-items:center;margin:.35em 0}.slot{display:flex;gap:.6em;align-items:center;border:1px solid #3c3770;border-radius:6px;padding:.3em .5em;margin:.25em 0;background:#15133a}.slot .t{flex:1;min-width:0}
  .arena{display:grid;grid-template-columns:1fr 1fr;gap:1em}.unit{border:1px solid #3c3770;border-radius:6px;padding:.4em .5em;margin:.3em 0;background:#15133a}.unit.act{border-color:#ffd98c}.unit.dead{opacity:.35}.unit.tgt{cursor:pointer;border-color:#ff9ec3}
  .hp{height:.7em;background:#2a2650;border-radius:4px;overflow:hidden;margin-top:.25em}.hp i{display:block;height:100%;background:#6fd0a8}.order{display:flex;gap:.3em;flex-wrap:wrap;margin:.3em 0}.chip{border:1px solid #4a43a0;border-radius:4px;padding:.1em .4em}.chip.cur{border-color:#ffd98c;color:#ffd98c}.chip.e{color:#ff9ec3}
  .log{border-top:1px solid #3c3770;margin-top:.6em;padding-top:.4em;min-height:5em}@media (max-width:640px){.months{grid-template-columns:repeat(2,1fr)}.arena{grid-template-columns:1fr}}`;
  document.head.appendChild(css);
  const root = document.createElement('div'); root.id = 'planner'; root.hidden = true; wrap.appendChild(root);
  const btn = document.createElement('button'); btn.id = 'btnPlanner'; btn.textContent = 'Planner (P)'; btn.style.cssText = 'position:absolute;left:1.2cqw;top:9cqw;z-index:6;font:inherit;font-size:clamp(9px,1.5cqw,16px);color:#ffd98c;background:rgba(10,8,30,.78);border:1px solid #3c3770;border-radius:4px;padding:.25em .7em;cursor:pointer';
  wrap.appendChild(btn);

  const mode = () => (G.battle && !G.battle.over ? 'battle' : G.open ? 'menu' : (window.__EW3 && window.__EW3.state.mode) || 'explore');
  const snap = () => ({ cal: G.cal, worlds: G.worlds, party: G.party, game: window.__EW3 ? window.__EW3.snapshot() : {} });
  const when = (t) => { const d = new Date(t); return d.toTimeString().slice(0, 5); };
  const label = (c) => `Month ${c.month} week ${c.week}`;
  function autosave() { sv.autosave(snap(), Date.now(), label(G.cal)); }

  function advance() {
    if (Worlds.needsChoice(L, G.cal, G.worlds) || Calendar.isOver(L, G.cal)) return;
    const r = Calendar.advance(L, G.cal); if (r.weekChanged) autosave();
    Worlds.ensure(L, G.cal, G.worlds); render();
  }
  function slotText(m) {
    if (m.slot === 'settling') return 'Arrival, school orientation, and meeting each host (D-080).';
    if (m.slot === 'festival') return 'Festival month. What happens here is UNCONFIRMED.';
    if (m.slot === 'finale') return 'Finale. The finale is never combat (D-046). Content UNCONFIRMED.';
    return '';
  }
  function tabCalendar() {
    const m = Calendar.slot(L, G.cal), over = Calendar.isOver(L, G.cal), pick = Worlds.choices(L, G.cal, G.worlds), cur = Worlds.current(G.cal, G.worlds);
    let h = `<div class="months">` + L.months.map((x) => { const past = x.n < G.cal.month || over, here = x.n === G.cal.month && !over, w = G.worlds.picked[x.n];
      return `<div class="mo sl-${x.slot} ${here ? 'cur' : ''} ${past ? 'past' : ''}"><b>Month ${x.n}</b><small>${L.slotLabels[x.slot]}${x.block ? ' · block ' + x.block : ''}</small><small>${L.terms[x.term]} · ${x.season}</small><div class="acc">${w ? R[w].label : ''}</div><div class="pips">${[1, 2, 3, 4].map((k) => `<span class="pip ${past || (here && k < G.cal.week) ? 'on' : ''}"></span>`).join('')}</div></div>`; }).join('') + `</div>`;
    if (over) h += `<h4>The year is complete.</h4><div class="dim">Nothing after the finale is designed yet.</div>`;
    else {
      h += `<h4>${label(G.cal)} · ${L.terms[m.term]} · ${m.season} season</h4><div class="dim">${L.slotLabels[m.slot]}${m.block ? ' (block ' + m.block + ')' : ''}. ${slotText(m)}</div>`;
      if (pick.length) h += `<div class="row">Choose the next world (your order, D-076):</div><div class="row">` + pick.map((id) => `<button data-world="${id}">${R[id].label}</button>`).join('') + `</div>`;
      if (cur) h += `<div class="slot"><div class="t"><b class="acc">${R[cur].label}</b><br>Host: ${R[cur].host.role}.<br><span class="dim">Wants: ${R[cur].host.want}.</span></div></div><div class="dim">The world itself is a placeholder; host names, looks and puzzles are UNCONFIRMED.</div>`;
      h += `<div class="row"><button id="adv" ${pick.length ? 'disabled' : ''}>Complete an opportunity (advance 1 week)</button>${pick.length ? '<span class="dim">pick a world first</span>' : ''}</div>`;
    }
    return h;
  }
  function tabSaves() {
    const ok = Save.canSave(mode() === 'menu' ? 'menu' : mode()), list = sv.list(), au = sv.readAuto();
    const row = (name, rec, i) => `<div class="slot"><div class="t"><b>${name}</b> ${rec ? `<span class="acc">${rec.label}</span> <span class="dim">· language ${(rec.state.game.lang || 0).toFixed(1)} · saved ${when(rec.savedAt)}</span>` : '<span class="dim">empty</span>'}</div>` +
      (i ? `<button data-save="${i}" ${ok ? '' : 'disabled'}>Save</button>` : '') + `<button data-load="${i || 'auto'}" ${rec ? '' : 'disabled'}>Load</button>` + (i ? `<button data-clear="${i}" ${rec ? '' : 'disabled'}>Clear</button>` : '') + `</div>`;
    return `<div class="dim">10 slots plus a weekly autosave (D-069, D-073). Saving is blocked in battle and cutscenes. ${ok ? '' : '<b class="acc">Saving is blocked right now.</b>'}</div>` + row('Autosave', au, 0) + list.map((r, k) => row('Slot ' + (k + 1), r, k + 1)).join('');
  }
  function tabParty() {
    const comps = Object.keys(T.party).filter((id) => id !== 'protagonist');
    return `<div class="dim">Party of up to ${T.maxParty} (D-072). All six hosts are companions (D-082); who joins and when is UNCONFIRMED, so any can be toggled here.</div><div class="slot"><div class="t"><b>${T.party.protagonist.name}</b> <span class="dim">always</span></div></div>` +
      comps.map((id) => { const on = G.party.includes(id); return `<div class="slot"><div class="t">${T.party[id].name}</div><button data-comp="${id}" class="${on ? 'on' : ''}" ${!on && G.party.length >= T.maxParty ? 'disabled' : ''}>${on ? 'In party' : 'Add'}</button></div>`; }).join('');
  }
  const nm = (b, i) => b.units[i].name;
  function fmt(b, e) {
    if (e.t === 'attack') return `${nm(b, e.actor)} hits ${nm(b, e.target)} for ${e.dmg}${e.down ? ' — down!' : ''}`;
    if (e.t === 'defend') return `${nm(b, e.actor)} defends`;
    return e.ok ? `${nm(b, e.actor)} runs away (${Math.round(e.chance * 100)}%)` : `${nm(b, e.actor)} tries to flee and fails (${Math.round(e.chance * 100)}%). Pose: advance reversed, then ready (D-072)`;
  }
  function tabBattle() {
    const b = G.battle;
    if (!b) return `<div class="dim">Test battle: classic turn-based, speed order each round, side view (D-065, D-068, D-072). Party: ${G.party.map((id) => T.party[id].name).join(', ')}. Placeholder enemies; skills and items are UNCONFIRMED. Defeat depends on the battle (D-084): a regular loss costs a week; a boss loss allows a free retry or a reload.</div><div class="row"><button id="bstart">Start regular battle</button><button id="bstartboss">Start boss battle</button></div>`;
    const cur = Battle.current(b), pt = b.units.filter((u) => u.side === 'party'), en = b.units.filter((u) => u.side === 'enemy');
    const targeting = G.targeting && cur && cur.side === 'party';
    const card = (u) => `<div class="unit ${cur && cur.idx === u.idx ? 'act' : ''} ${u.alive ? '' : 'dead'} ${targeting && u.side === 'enemy' && u.alive ? 'tgt' : ''}" data-unit="${u.idx}"><b>${u.name}</b> <span class="dim">${u.hp}/${u.hpMax}${u.defending ? ' · defending' : ''}</span><div class="hp"><i style="width:${u.hp / u.hpMax * 100}%"></i></div></div>`;
    let h = `<div class="order"><span class="dim">Turn order:</span>` + b.queue.slice(b.at).filter((u) => u.alive).map((u, i) => `<span class="chip ${i === 0 ? 'cur' : ''} ${u.side === 'enemy' ? 'e' : ''}">${u.name}</span>`).join('') + `</div>`;
    h += `<div class="arena"><div>${en.map(card).join('')}</div><div>${pt.map(card).join('')}</div></div>`;
    if (b.over) { const df = Battle.defeat(b);
      h += `<h4>${{ win: 'Victory', fled: 'Got away', lose: 'Defeat' }[b.over]}${b.boss ? ' (boss battle)' : ''}</h4>`;
      if (df && df.kind === 'regular') h += `<div>You return to a safe spot. A week passes (D-084).</div><div class="dim">${b.defeatNote || ''} The safe spot and any story text are UNCONFIRMED.</div><div class="row"><button id="bend">Continue</button></div>`;
      else if (df) h += `<div>Boss defeat: retry the fight from the start (free) or reload a save (D-084).</div><div class="row"><button id="bretry">Retry the fight</button><button id="breload">Reload a save</button></div>`;
      else h += `<div class="row"><button id="bend">Back</button></div>`; }
    else if (cur && cur.side === 'party') h += `<div class="row"><b class="acc">${cur.name}</b><button id="batk" class="${targeting ? 'on' : ''}">Attack</button><button disabled title="UNCONFIRMED">Skill</button><button disabled title="UNCONFIRMED">Item</button><button id="bdef">Defend</button><button id="bflee">Flee</button><span class="dim">flee chance ${Math.round(Battle.fleeChance(b) * 100)}%${targeting ? ' · choose a target' : ''}</span></div>`;
    h += `<div class="log">` + b.log.slice(-6).map((e) => `<div>${fmt(b, e)}</div>`).join('') + `</div>`;
    return h;
  }
  function render() {
    if (!G.open) return;
    const tabs = [['calendar', 'Calendar'], ['saves', 'Saves'], ['party', 'Party'], ['battle', 'Battle']];
    root.innerHTML = `<div class="bar"><b>PLANNER · PLACEHOLDER (D-083)</b>` + tabs.map(([k, n]) => `<button data-tab="${k}" class="${G.tab === k ? 'on' : ''}">${n}</button>`).join('') + `<button id="pclose">Close (P)</button></div><div class="body">${G.tab === 'calendar' ? tabCalendar() : G.tab === 'saves' ? tabSaves() : G.tab === 'party' ? tabParty() : tabBattle()}<div class="dim" style="margin-top:.8em">${G.msg}</div></div>`;
  }
  function open() { if (G.open) return; const m = window.__EW3 && window.__EW3.state.mode; if (m && m !== 'explore') return; G.open = true; root.hidden = false; if (window.__EW3) window.__EW3.setMode('menu'); Worlds.ensure(L, G.cal, G.worlds); G.msg = ''; render(); }
  function close() { if (!G.open) return; G.open = false; root.hidden = true; if (window.__EW3) window.__EW3.setMode('explore'); }
  function startBattle(boss) {
    const mk = (id, src) => Object.assign({ id }, src[id]); G.lastBoss = !!boss;
    G.battle = Battle.create({ party: G.party.map((id) => mk(id, T.party)), enemies: T.encounter.map((id) => mk(id, T.enemies)), tuning: T, boss: !!boss }); G.targeting = false; Battle.auto(G.battle); settle(); render();
  }
  function settle() { // D-084: a regular defeat costs a week (once); a boss defeat costs nothing
    const b = G.battle, df = b && Battle.defeat(b); if (!df || b.settled) return; b.settled = true;
    if (df.weeksLost && !Calendar.isOver(L, G.cal)) { for (let i = 0; i < df.weeksLost; i++) { if (Worlds.needsChoice(L, G.cal, G.worlds)) break; const r = Calendar.advance(L, G.cal); if (r.weekChanged) autosave(); Worlds.ensure(L, G.cal, G.worlds); } b.defeatNote = 'Now ' + label(G.cal) + '.'; }
  }
  function pact(a) { Battle.act(G.battle, a); G.targeting = false; Battle.auto(G.battle); settle(); render(); }

  root.addEventListener('click', (ev) => {
    const t = ev.target.closest('button,[data-unit]'); if (!t || t.disabled) return; const d = t.dataset;
    if (d.tab) { G.tab = d.tab; G.msg = ''; }
    else if (t.id === 'pclose') return close();
    else if (d.world) { Worlds.choose(L, G.cal, G.worlds, d.world); G.msg = ''; }
    else if (t.id === 'adv') return advance();
    else if (d.save) { const r = sv.write(+d.save, snap(), mode(), Date.now(), label(G.cal)); G.msg = r.ok ? 'Saved to slot ' + d.save + '.' : 'Not saved: ' + r.reason + '.'; }
    else if (d.load) { const rec = d.load === 'auto' ? sv.readAuto() : sv.read(+d.load); if (rec) { G.cal = rec.state.cal; G.worlds = rec.state.worlds; G.party = rec.state.party; G.battle = null; if (window.__EW3) window.__EW3.loadSnapshot(rec.state.game); if (window.__EW3) window.__EW3.setMode('menu'); G.msg = 'Loaded ' + (d.load === 'auto' ? 'the autosave' : 'slot ' + d.load) + '.'; } }
    else if (d.clear) { sv.clear(+d.clear); G.msg = 'Cleared slot ' + d.clear + '.'; }
    else if (d.comp) { const i = G.party.indexOf(d.comp); if (i >= 0) G.party.splice(i, 1); else if (G.party.length < T.maxParty) G.party.push(d.comp); }
    else if (t.id === 'bstart') return startBattle(false);
    else if (t.id === 'bstartboss') return startBattle(true);
    else if (t.id === 'bretry') return startBattle(true);
    else if (t.id === 'breload') { G.battle = null; G.tab = 'saves'; G.msg = 'Choose a save to reload (the autosave is the last weekly one).'; }
    else if (t.id === 'bend') { G.battle = null; }
    else if (t.id === 'batk') { G.targeting = !G.targeting; }
    else if (t.id === 'bdef') return pact({ type: 'defend' });
    else if (t.id === 'bflee') return pact({ type: 'flee' });
    else if (d.unit !== undefined && G.targeting) { const u = G.battle.units[+d.unit]; if (u && u.side === 'enemy' && u.alive) return pact({ type: 'attack', target: u.idx }); }
    render();
  });
  btn.addEventListener('click', () => (G.open ? close() : open()));
  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyP' && !e.repeat) { G.open ? close() : open(); e.preventDefault(); e.stopImmediatePropagation(); }
    else if (G.open && e.code === 'Escape') { close(); e.preventDefault(); }
    else if (G.open) e.stopImmediatePropagation(); // the game must not move or reset behind the planner
  }, true);

  window.EWPlanner = { open, close, state: G, context: () => ({ season: Calendar.season(L, G.cal), month: G.cal.month, week: G.cal.week }), advance, mode, snapshot: snap, autosave };
  Worlds.ensure(L, G.cal, G.worlds);
})();
