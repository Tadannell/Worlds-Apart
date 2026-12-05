// PLACEHOLDER — proof-of-concept maps. Not canon. Generic shapes only.
// Legend: # wall, w window (wall), . floor, b bench (solid), P portal door, x void (solid), o marker (solid, interactable), R return door
// "mood" follows D-009: magical -> psychological -> ordinary. Only "ordinary" and "magical" are used in the PoC.
window.EW_DATA = window.EW_DATA || {};
window.EW_DATA.maps = {
  school: {
    mood: "ordinary",
    rows: [
      "####w###w###w##P####",
      "#..................#",
      "#..................#",
      "#..bb..........bb..#",
      "#..................#",
      "#..................#",
      "#..................#",
      "#..bb..........bb..#",
      "#..................#",
      "#..................#",
      "#..................#",
      "####################"
    ],
    start: { x: 10, y: 9, dir: "up" },
    npcs: [{ id: "student", x: 6, y: 5 }],
    portals: { "15,0": { to: "hobby", spawn: { x: 10, y: 9, dir: "up" }, needsFlag: "inviteAccepted" } }
  },
  hobby: {
    mood: "magical",
    rows: [
      "xxxxxxxxxxxxxxxxxxxx",
      "xxxxxx........xxxxxx",
      "xxxx............xxxx",
      "xxx..............xxx",
      "xx................xx",
      "xx................xx",
      "xx.......oo.......xx",
      "xx................xx",
      "xxx..............xxx",
      "xxxx............xxxx",
      "xxxxxx...RR...xxxxxx",
      "xxxxxxxxxxxxxxxxxxxx"
    ],
    npcs: [],
    markers: { "9,6": { puzzle: "sample" }, "10,6": { puzzle: "sample" } },
    portals: {
      "9,10":  { to: "school", spawn: { x: 15, y: 1, dir: "down" } },
      "10,10": { to: "school", spawn: { x: 15, y: 1, dir: "down" } }
    }
  }
};
