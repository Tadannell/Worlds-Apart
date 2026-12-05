// Shapes of the authored data in data/ (D-070: the engine knows no story; all content is data).
// These types describe structure only. Every value lives in data/ and most of it is PLACEHOLDER.

export type Dir = 'up' | 'down' | 'left' | 'right';
export type Season = 'warm' | 'cold';
export type Mood = 'magical' | 'psychological' | 'ordinary'; // D-009

/** Calendar structure (D-043, D-044, D-076, D-080, D-083). Generic labels only: no real month, holiday or country names. */
export interface CalendarLayout {
  weeksPerMonth: number;
  terms: Record<string, string>;
  slotLabels: Record<string, string>;
  months: { n: number; term: string; slot: 'settling' | 'world' | 'festival' | 'finale'; block?: string; season: Season }[];
  blocks: Record<string, string[]>;
}

export interface Spawn { x: number; y: number; dir?: Dir }

/** A tile area. Legend (shared with the prototypes): # wall, w window, . floor, b bench, P portal door, x void, o marker, R return door. */
export interface AreaDef {
  mood: Mood;
  rows: string[];
  start?: Spawn;
  npcs?: { id: string; x: number; y: number }[];
  portals?: Record<string, { to: string; spawn: Spawn; needsFlag?: string }>;
  /** Interactable marker tiles ('o'), keyed "x,y": facing one and pressing act starts the puzzle (M5) or the encounter (M6). */
  markers?: Record<string, { puzzle?: string; encounter?: string }>;
}

export interface LanguageData {
  levels: string[];
  maxLevel: number;
  growth: Record<string, number>;
  levelUpNote?: string;
  puzzleSolvedNote?: string;
}

/** One unit of speech: readable text, its glyph form, and the language stage that unlocks it (D-035). */
export interface DialogueToken { g: string; t: string; lv: number }
/** setFlag sets a flag once; growth (a key in LanguageData.growth) is added the first time only. */
export interface DialogueEffect { setFlag: string; growth?: string }
export interface DialogueNode {
  emo: string;            // the NPC's emotion on this line (D-057)
  cue?: string;           // what is seen when the words are not understood
  tokens: DialogueToken[];
  choices?: string[];
  effects?: DialogueEffect[];
  end?: boolean;
}
/** What the protagonist can say or do; minLang gates expression (D-006); emo is what they FEEL (D-058). */
export interface DialogueChoice { minLang: number; emo: string; label: string; next: string }
/** A JSON scene file under data/dialogue/ (D-073). */
export interface Scene {
  id: string;
  npc: string;
  speaker: string;
  start: { ifFlag?: string; node: string }[];
  nodes: Record<string, DialogueNode>;
  choices: Record<string, DialogueChoice>;
}

export interface RosterEntry { label: string; block: string; host: { role: string; want: string } }

/** PLACEHOLDER exploration and presentation tuning (D-056, D-088). */
export interface ExploreTuning {
  movement: { walkSecsPerTile: number; runSecsPerTile: number; stepsPerTileWalk: number; stepsPerTileRun: number };
  camera: { fovDeg: number; fovPortraitDeg: number; height: number; back: number; follow: number; clampMargin: { x: number; zNear: number; zFar: number } };
  post: { motionBlurWalk: number; motionBlurRun: number; motionBlurSamples: number; bloomThreshold: number; bloomWeight: number; bloomKernel: number; dofFStop: number; dofFocalLength: number; vignette: number };
  /** heightTiles: on-screen size in tiles; tiltFactor: lean as a fraction of the camera pitch (0 = upright). */
  sprite: { heightTiles: number; tiltFactor: number };
}

/** PLACEHOLDER puzzle type 'clue-pick' (D-079, D-094). Hobby clues use tokens at lv 0; language clues are gated by token lv (D-035). */
export interface PuzzleClue { kind: 'hobby' | 'language'; tokens: DialogueToken[]; rulesOut: string[] }
export interface Puzzle {
  id: string; type: 'clue-pick'; title: string; prompt: string;
  order: string[]; options: Record<string, string>; answer: string; clues: PuzzleClue[];
  effects?: { setFlag: string; growth?: string };
}

/** PLACEHOLDER combat data (D-072, D-083, D-084). */
export interface UnitDef { id: string; name: string; hp: number; mp?: number; atk: number; def: number; spd: number }
export interface CombatData {
  flee: { base: number; perFail: number; max: number };
  damage: { spread: number; min: number; defendFactor: number };
  maxParty: number;
  party: Record<string, Omit<UnitDef, 'id'>>;
  enemies: Record<string, Omit<UnitDef, 'id'>>;
  /** Named enemy groups an encounter marker can start. */
  encounters: Record<string, string[]>;
  defeat: { regular: { weeksLost: number }; boss: { retryFree: boolean; reload: boolean } };
  /** Where a regular defeat returns the player (D-084: what the safe spot is stays UNCONFIRMED, so this is a placeholder). */
  safeSpot: { area: string; x: number; y: number; dir?: Dir };
}

/** PLACEHOLDER growth data (D-025 hypothesis, D-027, D-096). Attributes are hidden from the player (D-024). */
export interface ProgressionData {
  attributes: Record<string, { kind: 'thematic' | 'combat' }>;
  /** A thematic attribute raises a combat stat: stat += floor(points * perPoint). */
  mirror: Record<string, { stat: 'hp' | 'atk' | 'def' | 'spd'; perPoint: number }>;
  gains: Record<string, Record<string, number>>;
  hub: { area: string; x: number; y: number; dir?: Dir };
}

/** Everything the engine reads from data/, after validation. */
/** One emotion in the shared table (D-057). minShown is the language stage at which the protagonist's face can show it (D-006, D-058). */
export interface EmotionDef { label: string; family: string; minShown: number; fallback: string; gesture: string; p: Record<string, number> }
export interface EmotionTable { levels: number; defs: Record<string, EmotionDef>; order: string[] }

export interface Content {
  calendar: CalendarLayout;
  roster: Record<string, RosterEntry>;
  maps: Record<string, AreaDef>;
  language: LanguageData;
  explore: ExploreTuning;
  scenes: Record<string, Scene>;
  emotions: EmotionTable;
  puzzles: Record<string, Puzzle>;
  combat: CombatData;
  progression: ProgressionData;
}
