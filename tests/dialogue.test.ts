// node tests/dialogue.test.ts — M3 dialogue (D-006, D-007, D-035, D-036, D-037, D-038, D-058, D-073, D-089).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loadContent, ROOT, SCENE_FILES } from './helpers/load-data.ts';
import { choiceAvailable, tokenView } from '../src/systems/dialogue.ts';
import { Language } from '../src/systems/language.ts';
import { Game } from '../src/core/game.ts';
import { memoryStorage } from '../src/core/save.ts';

const C = loadContent(), scene = C.scenes['PLACEHOLDER-scene-invite'];
const newGame = () => new Game(C, memoryStorage(), { area: 'school' });
const text = (g: Game) => g.dialogue!.scene.nodes[g.dialogue!.node].tokens.map((t) => tokenView(t, g.languageLevel()).text).join(' ');

// --- D-035 display rule: glyphs -> "almost" -> text ---
{
  const tok = { g: '△□', t: 'club', lv: 2 };
  assert.deepEqual(tokenView(tok, 0), { kind: 'glyph', text: '△□' });
  assert.deepEqual(tokenView(tok, 1), { kind: 'almost', text: '…' });
  assert.deepEqual(tokenView(tok, 2), { kind: 'text', text: 'club' });
  assert.deepEqual(tokenView(tok, 4), { kind: 'text', text: 'club' });
  const one = { g: '△', t: 'Hi', lv: 1 };
  assert.equal(tokenView(one, 0).kind, 'glyph', 'no "almost" state below stage 2');
}

// --- language progress is permanent (D-036) and capped ---
{
  assert.equal(Language.level(2.9, 4), 2); assert.equal(Language.level(99, 4), 4);
  assert.equal(Language.add(1, -5, 4), 1, 'never regresses'); assert.equal(Language.add(1, 0.5, 4), 1.5);
  assert(Language.add(4.9, 10, 4) < 5, 'progress stays inside the top stage');
}

// --- choices are gated by stage; the non-verbal route is always open (D-006, D-038) ---
{
  assert.equal(choiceAvailable(scene.choices.nod, 0), true); assert.equal(choiceAvailable(scene.choices.yes, 1), false);
  assert.equal(choiceAvailable(scene.choices.yes, 2), true); assert.equal(choiceAvailable(scene.choices.full, 2), false);
  const g = newGame(); assert.equal(g.talk('student'), true); assert.equal(g.mode, 'dialog');
  assert.deepEqual(g.dialogue!.avail, ['nod', 'shake'], 'at stage 0 only gestures are open');
  assert.equal(text(g).includes('Hello!'), false, 'speech is unreadable at stage 0');
  g.debugSetLanguageLevel(3); assert.deepEqual(g.dialogue!.avail, ['nod', 'yes', 'full', 'ask', 'shake'], 'raising the stage opens choices mid-conversation');
  assert(text(g).includes('Do you want'));
}

// --- a full limited-language route is legitimate: nod at stage 0 still opens the door (D-038) ---
{
  const g = newGame(); g.talk('student');
  g.dialogueConfirm(); // nod
  assert.equal(g.state.world.flags.inviteAccepted, true, 'effect set the flag');
  const afterEffect = g.state.language.progress; assert(Math.abs(afterEffect - C.language.growth.acceptedInvitation) < 1e-9, 'accepting grows language (D-037)');
  const seen: string[] = []; g.events.on('dialogue', (e) => seen.push(String(e.open)));
  g.dialogueConfirm(); // final line ends it
  assert.equal(g.dialogue, null); assert.equal(g.mode, 'explore'); assert.deepEqual(seen, ['false']);
  assert(Math.abs(g.state.language.progress - (afterEffect + C.language.growth.conversation)) < 1e-9, 'talking grows language');
  assert.equal(g.state.language.progress < 1, true, 'one talk is not enough to change stage');
}

// --- starting node depends on flags; effects fire once; stage rise is reported ---
{
  const g = newGame(); g.talk('student'); g.dialogueConfirm(); g.dialogueConfirm();
  g.talk('student'); assert.equal(g.dialogue!.node, 'after_accept', 'the conversation remembers the invitation');
  const before = g.state.language.progress; g.dialogueConfirm();
  assert(Math.abs(g.state.language.progress - (before + C.language.growth.conversation)) < 1e-9);
  const ups: number[] = []; g.events.on('languageUp', (e) => ups.push(e.level));
  g.state.language.progress = 0.9; assert.equal(g.addLanguage(0.2), true); assert.deepEqual(ups, [1]); assert.equal(g.addLanguage(0.05), false);
}

// --- verbal route and the ask branch ---
{
  const g = newGame(); g.debugSetLanguageLevel(3); g.talk('student');
  const ask = g.dialogue!.avail.indexOf('ask'); for (let i = 0; i < ask; i++) g.dialogueMove('down');
  assert.equal(g.dialogue!.felt, true, 'moving the cursor shows what the protagonist feels (D-058)');
  g.dialogueConfirm(); assert.equal(g.dialogue!.node, 'ask_reply'); assert.equal(g.dialogue!.felt, false);
  assert.deepEqual(g.dialogue!.avail, ['nod', 'yes', 'full', 'shake']);
  g.dialogueMove('up'); assert.equal(g.dialogue!.sel, g.dialogue!.avail.length - 1, 'cursor wraps');
}

// --- guards ---
{
  const g = newGame(); assert.equal(g.talk('nobody'), false); g.talk('student'); assert.equal(g.talk('student'), false, 'cannot start a second conversation');
  g.mode = 'dialog'; assert.equal(g.save(1).ok, true, 'saving is allowed in dialogue (D-073)');
  g.dialogueConfirm(); g.save(2); assert.equal(g.saves.read(2)!.state.world.flags.inviteAccepted, true);
  assert.equal(g.load(2), true); assert.equal(g.dialogue, null, 'loading closes any conversation');
}

// --- canon guard: the data file stays name-free and placeholder-labelled (D-003, CLAUDE.md) ---
for (const f of SCENE_FILES) {
  const raw = fs.readFileSync(path.join(ROOT, f), 'utf8');
  assert(/PLACEHOLDER/.test(path.basename(f)) && /PLACEHOLDER/.test(JSON.parse(raw)._header), 'placeholder in filename and header');
  assert(!/january|february|april|japan|japanese|english|spanish|france/i.test(raw), 'no real country, language or month names');
}
console.log('dialogue: ok');
