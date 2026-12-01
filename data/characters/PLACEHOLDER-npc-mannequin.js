// PLACEHOLDER — generic mannequin character (D-057). NOT a canon character: no name, no personality, no lore. Its only job is to prove that any
// speaking character can reuse the shared emotion table + portrait rig by supplying nothing but face / hair / body / outfit data (see
// docs/design/emotion-construct.md, "Adding a character"). Neutral grey palette on purpose so nobody mistakes it for a design.
window.EW_PORTRAIT_CHARS = window.EW_PORTRAIT_CHARS || {};
window.EW_PORTRAIT_CHARS['npc-placeholder'] = {
  id: 'npc-placeholder', build: { sh: 98, wa: 62, hi: 78, legGap: 35 },
  skin: { b: '#d9c3b4', s: '#b9a191', l: '#ece0d6', d: '#8f7a6d', blush: '#d99a94' },
  face: { hw: 70, jaw: 0.7, chinY: 263, eyeW: 52, eyeH: 60, eyeGap: 37, eyeY: 180, eyeSlant: 0.1, lashWing: false, browW: 4.6, mouthY: 237, mouthW: 0.92, noseY: 217, nose: 'small', blush: 0.15 },
  eye: { top: '#4a4a52', mid: '#8a8a96', bot: '#c9c9d2', pupil: '#22222a', lash: '#35323a', sclera: '#f6f6f8' },
  brow: '#4a4650', lip: '#b98a86', mouthLine: '#7c5a5a',
  hair: {
    colors: { b: '#6f6f7a', s: '#4e4e58', d: '#3a3a44', l: '#9a9aa6', h: '#c4c4cc' },
    behindBody: [], overBody: [],
    back: [{ pts: [[244, 160], [238, 108], [254, 68], [296, 42], [348, 40], [392, 66], [406, 110], [398, 160]], tone: 'd', line: true }],
    front: [
      { pts: [[238, 200, 1], [226, 140], [234, 90], [264, 52], [318, 30], [374, 40], [408, 78], [414, 132], [402, 200, 1], [392, 152], [386, 112], [344, 94], [300, 92], [256, 112], [246, 152]], tone: 'b', hi: true },
      { pts: [[262, 60], [316, 42], [372, 52], [400, 84], [356, 76], [312, 80]], tone: 'l', shade: false, line: false }
    ]
  },
  outfit: 'plain',
  outfits: {
    plain: { top: { kind: 'crew', b: '#7a7f8c', s: '#585d6a', l: '#9aa0ae', inner: '#e4e4e8' }, bottom: { kind: 'trousers', b: '#55586a', s: '#3b3e4e', l: '#707488' }, shoes: { b: '#cfcfd6', s: '#9a9aa6', sole: '#85858f' } }
  }
};
