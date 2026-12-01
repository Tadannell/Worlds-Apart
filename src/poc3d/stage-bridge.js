// Dialogue stage for the 2.5D prototype (D-059 staging, D-058 felt vs shown, D-066 outfits). INTERIM (P-011).
// game3d.js calls window.EWDlgHook.render({who, emo, level, mapId}) and .close(). Needs rig.js, art.js, outfit.js, stage.js and data/characters.
// Public build: both figures are the generic grey mannequin. A private build may put protagonist definitions in window.EW_PORTRAIT_CHARS (D-053).
(() => {
  'use strict';
  const layer = document.getElementById('stageLayer');
  if (!layer || !window.EWStage || !window.EW_PORTRAIT_CHARS) return;
  const chars = window.EW_PORTRAIT_CHARS, E = window.EW_DATA.emotions, hash = (location.hash || '').toLowerCase();
  const mine = hash.indexOf('woman') >= 0 ? 'woman' : 'man';
  if (!chars['player-placeholder']) chars['player-placeholder'] = Object.assign({}, chars['npc-placeholder'], { id: 'player-placeholder' });
  const player = chars[mine] ? mine : 'player-placeholder', npc = 'npc-placeholder';
  const ALIAS = { school_summer: 'school', school_winter: 'school', hobby_world: 'street' }; // stand-in rig outfits only (D-078 has four real outfits)
  let stage = null, opts = null;

  async function schedule() {
    if (window.EW_DATA.outfitSchedule) return window.EW_DATA.outfitSchedule;
    try { const r = await fetch('../../data/characters/PLACEHOLDER-outfit-schedule.json'); return await r.json(); } catch (e) { return null; }
  }
  let sched = null; schedule().then((s) => { sched = s; });

  function outfitFor(id, ctx) { // D-080 rules decide the story outfit; the rig only has stand-ins, so map to what exists
    const c = chars[id]; if (!c || !c.outfits) return undefined;
    const rule = sched && sched.characters && sched.characters[id === player ? 'protagonist-' + (mine === 'woman' ? 'w' : 'm') : ''];
    const want = rule && window.EWOutfit ? window.EWOutfit.resolve(rule, { setting: ctx.mapId === 'school' ? 'school' : 'hobby_world', season: ctx.season }) : null;
    return c.outfits[want] ? want : c.outfits[ALIAS[want]] ? ALIAS[want] : undefined;
  }
  function ctx() { const p = window.EWPlanner && window.EWPlanner.context(); return { season: p ? p.season : 'warm', mapId: 'school' }; }

  function open(info) {
    const c = ctx(); c.mapId = info.mapId;
    opts = { chars, emotions: E, player, cast: { left: player, right: npc }, names: { [player]: 'You', [npc]: 'Student' }, outfits: {}, hideBox: true, languageLevel: info.level };
    const o = outfitFor(player, c); if (o) opts.outfits[player] = o;
    layer.hidden = false; stage = window.EWStage.create(layer, opts);
    stage.canvas.style.cssText = 'width:100%;height:100%;object-fit:contain;display:block;border-radius:0;background:#1a1d2b';
    layer.dataset.outfit = o || '';
  }
  window.EWDlgHook = {
    render(info) {
      if (!stage) open(info);
      stage.setLanguageLevel(info.level);
      stage.say({ speaker: info.who === 'player' ? player : npc, emo: info.emo, text: '' });
    },
    close() { if (stage) { stage.destroy(); stage = null; } layer.hidden = true; },
    state() { return stage ? Object.assign({ outfit: layer.dataset.outfit, player }, stage.state()) : null; }
  };
})();
