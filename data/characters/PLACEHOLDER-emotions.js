// PLACEHOLDER — emotion construct vocabulary (D-057 emotions, D-058 language gating, D-059 staging). Recommended by Claude, NOT approved. No canon: these are art-side parameter poses
// and a proposed gating table, not story. Shared by EVERY character (protagonists and NPCs); a character only supplies its own face, hair and body.
//
// p       parameter pose for src/ui/portrait/rig.ts (see EWPortrait.DEFAULTS); omitted keys stay neutral.
// gesture arm pose key (EWPortrait.GESTURES).
// minShown  proposed language level (D-007 stages 0-4) at which the PROTAGONIST can SHOW this emotion. Below it, the shown face falls back to `fallback`
//           while the felt emotion is revealed only in the inner-voice frame (D-006: expression depends on development). NPCs ignore minShown.
// bubble  field emote balloon id for the 2.5D world (drawn by the engine, not part of the sprite).
// family  grouping for authoring: calm, bright, uneasy, low, intense, tender.
window.EW_DATA = window.EW_DATA || {};
window.EW_DATA.emotions = {
  version: 1,
  levels: 5,
  defs: {
    neutral:     { label: 'Neutral',      family: 'calm',    minShown: 0, fallback: 'neutral',  bubble: null,       gesture: 'down',   p: {} },
    content:     { label: 'Content',      family: 'calm',    minShown: 0, fallback: 'neutral',  bubble: 'note',     gesture: 'down',   p: { lid: 0.9, mCorner: 0.62, browY: -2, blush: 0.15 } },
    curious:     { label: 'Curious',      family: 'bright',  minShown: 0, fallback: 'neutral',  bubble: 'question', gesture: 'chin',   p: { lid: 1.06, iris: 1.05, browY: -6, browR: 9, mW: 0.7, mOpen: 0.14, mCorner: 0.2, gx: 0.25, gy: -0.35, tilt: 5 } },
    confused:    { label: 'Confused',     family: 'uneasy',  minShown: 0, fallback: 'neutral',  bubble: 'dots',     gesture: 'scratch', p: { browTilt: -0.6, browR: 9, slope: -0.18, mWave: 0.8, mCorner: -0.1, mW: 0.8, gx: -0.3, gy: -0.2, tilt: -6, sweat: 0.4 } },
    surprised:   { label: 'Surprised',    family: 'intense', minShown: 0, fallback: 'neutral',  bubble: 'exclaim',  gesture: 'handsUp', p: { lid: 1.2, iris: 0.82, pupil: 0.6, browY: -16, mW: 0.8, mOpen: 0.5, mCorner: 0, headY: -4 } },
    nervous:     { label: 'Nervous',      family: 'uneasy',  minShown: 0, fallback: 'neutral',  bubble: 'sweat',    gesture: 'clasp',  p: { browTilt: -0.5, slope: -0.1, gx: 0.6, gy: 0.2, mW: 0.8, mWave: 0.6, mCorner: -0.05, sweat: 1, blush: 0.2, headY: 3 } },
    excited:     { label: 'Excited',      family: 'bright',  minShown: 0, fallback: 'content',  bubble: 'exclaim',  gesture: 'fist',   p: { lid: 1.1, iris: 1.1, shine: 1, browY: -9, mOpen: 0.55, mCorner: 0.95, mTeeth: 0.7, mTongue: 0.3, blush: 0.3, tilt: 3 } },
    joy:         { label: 'Joy',          family: 'bright',  minShown: 0, fallback: 'content',  bubble: 'note',     gesture: 'wave',   p: { happy: 1, browY: -7, mOpen: 0.62, mCorner: 1, mTeeth: 0.85, mTongue: 0.4, blush: 0.4, tilt: 4 } },
    embarrassed: { label: 'Embarrassed',  family: 'uneasy',  minShown: 0, fallback: 'nervous',  bubble: 'sweat',    gesture: 'behindHead', p: { blush: 1, lid: 0.86, gx: -0.7, gy: 0.4, browTilt: -0.3, mW: 0.8, mWave: 0.5, mCorner: 0.3, sweat: 1, tilt: -4 } },
    worried:     { label: 'Worried',      family: 'low',     minShown: 1, fallback: 'nervous',  bubble: 'dots',     gesture: 'clasp',  p: { browTilt: -0.9, browY: -3, slope: -0.4, mCorner: -0.5, mW: 0.8, mOpen: 0.1, gy: 0.2, headY: 3 } },
    sad:         { label: 'Sad',          family: 'low',     minShown: 1, fallback: 'worried',  bubble: 'drop',     gesture: 'down',   p: { browTilt: -1, lid: 0.76, slope: -0.55, mCorner: -0.85, mW: 0.85, tear: 0.55, gy: 0.5, headY: 6 } },
    tired:       { label: 'Tired',        family: 'low',     minShown: 1, fallback: 'neutral',  bubble: 'zzz',      gesture: 'down',   p: { lid: 0.52, browY: 3, mCorner: -0.15, mOpen: 0.12, mW: 0.8, gloom: 0.5, tilt: 5, headY: 7 } },
    thoughtful:  { label: 'Thoughtful',   family: 'calm',    minShown: 2, fallback: 'neutral',  bubble: 'dots',     gesture: 'chin',   p: { gx: -0.5, gy: -0.5, browR: 5, mCorner: 0, mW: 0.8, tilt: -4 } },
    determined:  { label: 'Determined',   family: 'intense', minShown: 2, fallback: 'content',  bubble: 'spark',    gesture: 'fist',   p: { browTilt: 0.55, browY: 2, lid: 0.96, mCorner: 0.12, mW: 1.05, gx: 0, tilt: 0 } },
    frustrated:  { label: 'Frustrated',   family: 'intense', minShown: 3, fallback: 'confused', bubble: 'anger',    gesture: 'fistDown', p: { browTilt: 0.75, lid: 0.82, mOpen: 0.15, mCorner: -0.6, mTeeth: 0.8, blush: 0.2, headY: 3 } },
    angry:       { label: 'Angry',        family: 'intense', minShown: 3, fallback: 'nervous',  bubble: 'anger',    gesture: 'fistDown', p: { browTilt: 1, lid: 0.86, slope: 0.5, mOpen: 0.4, mCorner: -0.7, mTeeth: 1, blush: 0.15 } },
    moved:       { label: 'Moved',        family: 'tender',  minShown: 3, fallback: 'content',  bubble: 'heart',    gesture: 'chest',  p: { tear: 1, shine: 0.8, browTilt: -0.5, mCorner: 0.7, mOpen: 0.2, blush: 0.4 } },
    bittersweet: { label: 'Bittersweet',  family: 'tender',  minShown: 4, fallback: 'content',  bubble: 'drop',     gesture: 'chest',  p: { tear: 0.45, browTilt: -0.65, lid: 0.86, mCorner: 0.42, mW: 0.9, shine: 0.3, blush: 0.2, tilt: -3 } }
  },
  // Display order for contact sheets and authoring tools.
  order: ['neutral', 'content', 'curious', 'confused', 'surprised', 'nervous', 'excited', 'joy', 'embarrassed', 'worried', 'sad', 'tired', 'thoughtful', 'determined', 'frustrated', 'angry', 'moved', 'bittersweet']
};
