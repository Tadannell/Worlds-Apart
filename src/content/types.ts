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
}

export interface LanguageData {
  levels: string[];
  maxLevel: number;
  growth: Record<string, number>;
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

/** Everything the engine reads from data/, after validation. */
export interface Content {
  calendar: CalendarLayout;
  roster: Record<string, RosterEntry>;
  maps: Record<string, AreaDef>;
  language: LanguageData;
  explore: ExploreTuning;
}
