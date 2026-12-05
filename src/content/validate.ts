// Validates the raw window.EW_DATA object and returns typed Content (D-070: content loading layer).
// Fails loudly with the file to look at, rather than letting a typo surface later as a rendering glitch.
import type { AreaDef, Content, EmotionTable, Puzzle, Scene } from './types.ts';

function need(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error('Content error: ' + msg);
}

function checkArea(id: string, a: AreaDef, maps: Record<string, AreaDef>): void {
  need(Array.isArray(a.rows) && a.rows.length > 0, `map "${id}" has no rows (data/worlds/)`);
  const w = a.rows[0].length;
  need(a.rows.every((r) => r.length === w), `map "${id}" rows are not all ${w} wide`);
  const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < a.rows.length;
  if (a.start) need(inside(a.start.x, a.start.y), `map "${id}" start is outside the map`);
  for (const n of a.npcs ?? []) need(inside(n.x, n.y), `map "${id}" npc "${n.id}" is outside the map`);
  for (const key of Object.keys(a.portals ?? {})) {
    const [x, y] = key.split(',').map(Number);
    need(inside(x, y), `map "${id}" portal ${key} is outside the map`);
    const p = a.portals![key], dest = maps[p.to];
    need(dest, `map "${id}" portal ${key} leads to unknown area "${p.to}"`);
    need(dest.rows[p.spawn.y]?.[p.spawn.x] && !'#wbxoP'.includes(dest.rows[p.spawn.y][p.spawn.x]), `map "${id}" portal ${key} spawns inside a solid tile of "${p.to}"`);
  }
}

type SceneCtx = Pick<Content, 'maps' | 'language' | 'emotions'>;

function checkEmotions(t: EmotionTable): void {
  need(t && t.defs && t.defs.neutral && Number.isInteger(t.levels), 'emotion table missing or has no neutral (data/characters/PLACEHOLDER-emotions.js)');
  for (const [id, e] of Object.entries(t.defs)) {
    need(t.defs[e.fallback], `emotion "${id}" has unknown fallback "${e.fallback}"`);
    // walking the fallbacks must reach an emotion the protagonist can show at stage 0 (D-006)
    let cur = id, guard = 12;
    while (t.defs[cur].minShown > 0 && guard-- > 0) cur = t.defs[cur].fallback;
    need(t.defs[cur].minShown === 0, `emotion "${id}" never falls back to one shown at stage 0`);
  }
}

function checkScene(file: string, s: Scene, c: SceneCtx): void {
  const where = `scene "${file}" (data/dialogue/)`;
  need(s.id && s.speaker && s.nodes && s.choices && Array.isArray(s.start) && s.start.length > 0, `${where} is missing id, speaker, start, nodes or choices`);
  need(Object.values(c.maps).some((m) => m.npcs?.some((n) => n.id === s.npc)), `${where} names npc "${s.npc}", which is in no map`);
  for (const st of s.start) need(s.nodes[st.node], `${where} start names unknown node "${st.node}"`);
  need(!s.start[s.start.length - 1].ifFlag, `${where}: the last start entry must have no ifFlag, so a conversation can always begin`);
  for (const [id, n] of Object.entries(s.nodes)) {
    need(Array.isArray(n.tokens) && n.tokens.length > 0, `${where} node "${id}" has no tokens`);
    need(c.emotions.defs[n.emo], `${where} node "${id}" uses unknown emotion "${n.emo}"`);
    for (const t of n.tokens) need(t.t && t.g && Number.isInteger(t.lv) && t.lv >= 0 && t.lv <= c.language.maxLevel, `${where} node "${id}" has a malformed token`);
    need(n.end || (n.choices && n.choices.length > 0), `${where} node "${id}" neither ends nor offers choices`);
    for (const ch of n.choices ?? []) need(s.choices[ch], `${where} node "${id}" offers unknown choice "${ch}"`);
    for (const fx of n.effects ?? []) need(!fx.growth || fx.growth in c.language.growth, `${where} node "${id}" uses unknown growth "${fx.growth}"`);
    // D-038: a player who stays limited must still be able to continue
    if (n.choices) need(n.choices.some((ch) => s.choices[ch].minLang === 0), `${where} node "${id}" has no choice available at language level 0 (D-038)`);
  }
  for (const [id, ch] of Object.entries(s.choices)) {
    need(s.nodes[ch.next], `${where} choice "${id}" leads to unknown node "${ch.next}"`);
    need(c.emotions.defs[ch.emo], `${where} choice "${id}" uses unknown emotion "${ch.emo}"`);
    need(Number.isInteger(ch.minLang) && ch.minLang >= 0 && ch.minLang <= c.language.maxLevel, `${where} choice "${id}" has a bad minLang`);
  }
}

function checkPuzzle(file: string, p: Puzzle, c: Pick<Content, 'language'>): void {
  const where = `puzzle "${file}" (data/puzzles/)`;
  need(p.id && p.type === 'clue-pick' && Array.isArray(p.order) && p.order.length >= 2 && p.options && p.answer && Array.isArray(p.clues) && p.clues.length > 0, `${where} is missing id, type 'clue-pick', order, options, answer or clues`);
  for (const id of p.order) need(p.options[id], `${where} order names unknown option "${id}"`);
  need(p.order.includes(p.answer), `${where} answer "${p.answer}" is not among the options`);
  const out = new Set<string>(), hobbyOut = new Set<string>();
  for (const cl of p.clues) {
    need(cl.kind === 'hobby' || cl.kind === 'language', `${where} has a clue of unknown kind "${cl.kind}"`);
    need(Array.isArray(cl.tokens) && cl.tokens.length > 0 && cl.tokens.every((t) => t.t && t.g && Number.isInteger(t.lv) && t.lv >= 0 && t.lv <= c.language.maxLevel), `${where} has a malformed clue token`);
    // hobby clues are player knowledge and always readable; language clues need language (D-014)
    if (cl.kind === 'hobby') need(cl.tokens.every((t) => t.lv === 0), `${where}: hobby clue tokens must be level 0`);
    else need(cl.tokens.some((t) => t.lv > 0), `${where}: a language clue needs at least one token above level 0`);
    for (const id of cl.rulesOut) { need(p.options[id], `${where} a clue rules out unknown option "${id}"`); need(id !== p.answer, `${where} a clue rules out the answer`); out.add(id); if (cl.kind === 'hobby') hobbyOut.add(id); }
  }
  need(p.order.every((id) => id === p.answer || out.has(id)), `${where}: the clues together must leave exactly the answer`);
  // D-097 (owner): a player who stays at language stage 0 must be able to solve every puzzle from the hobby clues alone
  need(p.order.filter((id) => !hobbyOut.has(id)).length === 1 && !hobbyOut.has(p.answer), `${where}: the hobby clues alone must leave exactly the answer (non-verbal route, D-097)`);
  if (p.effects?.growth) need(p.effects.growth in c.language.growth, `${where} uses unknown growth "${p.effects.growth}"`);
}

function checkCombat(c: Content['combat'], maps: Record<string, AreaDef>): void {
  need(c && c.flee && c.damage && c.party && c.enemies && c.encounters && c.defeat && c.safeSpot, 'combat data missing or incomplete (data/enemies/PLACEHOLDER-combat-tuning.js)');
  need(c.maxParty >= 1 && c.party.protagonist, 'combat data needs maxParty and a protagonist');
  for (const [id, u] of [...Object.entries(c.party), ...Object.entries(c.enemies)]) need(u.hp > 0 && u.atk >= 0 && u.def >= 0 && u.spd >= 0, `combat unit "${id}" has bad stats`);
  for (const [id, group] of Object.entries(c.encounters)) {
    need(group.length > 0, `encounter "${id}" is empty`);
    for (const e of group) need(c.enemies[e], `encounter "${id}" names unknown enemy "${e}"`);
  }
  const m = maps[c.safeSpot.area], t = m?.rows[c.safeSpot.y]?.[c.safeSpot.x];
  need(t && !'#wbxoP'.includes(t), 'combat safeSpot is not open floor in a known area');
}

function checkProgression(p: Content['progression'], maps: Record<string, AreaDef>): void {
  need(p && p.attributes && p.mirror && p.gains && p.hub, 'progression data missing (data/progression/PLACEHOLDER-growth.js)');
  for (const [id, m] of Object.entries(p.mirror)) need(p.attributes[id] && ['hp', 'atk', 'def', 'spd'].includes(m.stat) && m.perPoint >= 0, `progression mirror "${id}" is malformed`);
  for (const [src, g] of Object.entries(p.gains)) for (const [attr, n] of Object.entries(g)) need(p.attributes[attr] && n > 0, `progression gain "${src}" names unknown attribute "${attr}" or a non-positive amount`);
  const t = maps[p.hub.area]?.rows[p.hub.y]?.[p.hub.x];
  need(t && !'#wbxoP'.includes(t), 'progression hub is not open floor in a known area');
}

export function validateContent(raw: unknown): Content {
  need(raw && typeof raw === 'object', 'window.EW_DATA is missing (are the data/ scripts loaded?)');
  const d = raw as Partial<Content>;
  need(d.calendar && Array.isArray(d.calendar.months) && d.calendar.weeksPerMonth > 0, 'calendar layout missing or malformed (data/calendar/)');
  need(d.roster && Object.keys(d.roster).length > 0, 'world roster missing (data/worlds/world-roster.js)');
  need(d.maps && Object.keys(d.maps).length > 0, 'maps missing (data/worlds/)');
  need(d.language && Array.isArray(d.language.levels), 'language data missing (data/language/)');
  need(d.explore && d.explore.movement && d.explore.camera && d.explore.post && d.explore.sprite, 'explore tuning missing (data/worlds/PLACEHOLDER-explore-tuning.js)');
  need(d.scenes && typeof d.scenes === 'object', 'scenes missing (data/dialogue/*.json)');
  need(d.puzzles && typeof d.puzzles === 'object', 'puzzles missing (data/puzzles/*.json)');
  checkEmotions(d.emotions as EmotionTable);
  checkCombat(d.combat as Content['combat'], d.maps);
  checkProgression(d.progression as Content['progression'], d.maps);
  for (const [id, a] of Object.entries(d.maps)) checkArea(id, a, d.maps!);
  for (const [file, pz] of Object.entries(d.puzzles)) checkPuzzle(file, pz, d as Pick<Content, 'language'>);
  for (const [id, a] of Object.entries(d.maps)) for (const [key, m] of Object.entries(a.markers ?? {})) { need(!!m.puzzle !== !!m.encounter, `map "${id}" marker ${key} must name exactly one of puzzle or encounter`); if (m.puzzle) need(Object.values(d.puzzles).some((pz) => pz.id === m.puzzle), `map "${id}" marker ${key} names unknown puzzle "${m.puzzle}"`); if (m.encounter) need(m.encounter in d.combat!.encounters, `map "${id}" marker ${key} names unknown encounter "${m.encounter}"`); }
  for (const [file, s] of Object.entries(d.scenes)) checkScene(file, s, d as SceneCtx);
  for (const m of d.calendar.months) if (m.block) need(d.calendar.blocks[m.block], `calendar month ${m.n} names unknown block ${m.block}`);
  return d as Content;
}
