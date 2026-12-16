// Twin Scrolls 双卷寻异 — the three night-market scrolls and every
// difference hidden between the left (original) and right (altered) panel.
// Coordinates are fractions of one panel: x 0..1 left to right, y 0..1 top
// to bottom. `kind` names the trick the right panel plays; scene.js reads it.

export const LEVELS = [
  {
    id: "lantern-lane",
    name: "Lantern Lane",
    hanzi: "灯巷初寻",
    time: 180,
    hints: 3,
    sky: ["#131a3d", "#2b2a5e", "#5a3566"],
    accent: "#ffb84d",
    diffs: [
      { id: "moon",    x: 0.82, y: 0.16, r: 0.075, kind: "moon-bite",   label: "the moon loses a bite" },
      { id: "crane",   x: 0.30, y: 0.20, r: 0.065, kind: "crane-gone",  label: "a crane leaves the flock" },
      { id: "banner",  x: 0.16, y: 0.42, r: 0.060, kind: "banner-word", label: "the tea banner changes its word" },
      { id: "lantern", x: 0.52, y: 0.34, r: 0.058, kind: "lantern-teal",label: "one lantern turns teal" },
      { id: "cat",     x: 0.68, y: 0.66, r: 0.062, kind: "cat-gone",    label: "the roof cat slips away" },
      { id: "jars",    x: 0.24, y: 0.78, r: 0.065, kind: "jar-extra",   label: "an extra wine jar appears" },
      { id: "window",  x: 0.88, y: 0.52, r: 0.055, kind: "window-dark", label: "a lit window goes dark" },
    ],
  },
  {
    id: "moon-market",
    name: "Moon Market",
    hanzi: "月市寻踪",
    time: 210,
    hints: 3,
    sky: ["#0d1b3a", "#1d3468", "#3d4a7d"],
    accent: "#ffd166",
    diffs: [
      { id: "star",    x: 0.14, y: 0.13, r: 0.055, kind: "star-gone",    label: "the bright star winks out" },
      { id: "kite",    x: 0.62, y: 0.18, r: 0.065, kind: "kite-gone",    label: "the carp kite is gone" },
      { id: "awning",  x: 0.34, y: 0.50, r: 0.070, kind: "awning-blue",  label: "a stall awning turns blue" },
      { id: "sword",   x: 0.48, y: 0.62, r: 0.060, kind: "sword-glow",   label: "the cultivator's sword glows" },
      { id: "sign",    x: 0.78, y: 0.40, r: 0.058, kind: "sign-round",   label: "the inn sign turns round" },
      { id: "buns",    x: 0.20, y: 0.72, r: 0.062, kind: "bun-missing",  label: "a steamer basket loses a bun" },
      { id: "boat",    x: 0.86, y: 0.84, r: 0.068, kind: "sail-down",    label: "the ferry lowers its sail" },
      { id: "lantern2",x: 0.56, y: 0.30, r: 0.052, kind: "lantern-out",  label: "one string lantern goes out" },
      { id: "plum",    x: 0.08, y: 0.58, r: 0.060, kind: "plum-extra",   label: "extra plum blossoms bloom" },
    ],
  },
  {
    id: "cloud-bazaar",
    name: "Cloud Bazaar",
    hanzi: "云集夜市",
    time: 240,
    hints: 2,
    sky: ["#1a1038", "#33215e", "#6b2d5c"],
    accent: "#ff9e6d",
    diffs: [
      { id: "moon2",   x: 0.18, y: 0.15, r: 0.070, kind: "moon-bite",    label: "the moon loses a bite" },
      { id: "crane2",  x: 0.72, y: 0.22, r: 0.060, kind: "crane-gone",   label: "a crane leaves the flock" },
      { id: "banner2", x: 0.84, y: 0.44, r: 0.058, kind: "banner-word",  label: "the wine banner changes its word" },
      { id: "teal2",   x: 0.40, y: 0.32, r: 0.052, kind: "lantern-teal", label: "one lantern turns teal" },
      { id: "cat2",    x: 0.30, y: 0.64, r: 0.060, kind: "cat-gone",     label: "the roof cat slips away" },
      { id: "jar2",    x: 0.76, y: 0.76, r: 0.062, kind: "jar-extra",    label: "an extra wine jar appears" },
      { id: "win2",    x: 0.10, y: 0.50, r: 0.052, kind: "window-dark",  label: "a lit window goes dark" },
      { id: "kite2",   x: 0.52, y: 0.16, r: 0.062, kind: "kite-gone",    label: "the carp kite is gone" },
      { id: "awning2", x: 0.62, y: 0.54, r: 0.066, kind: "awning-blue",  label: "a stall awning turns blue" },
      { id: "sword2",  x: 0.44, y: 0.70, r: 0.058, kind: "sword-glow",   label: "the cultivator's sword glows" },
      { id: "boat2",   x: 0.14, y: 0.86, r: 0.066, kind: "sail-down",    label: "the ferry lowers its sail" },
    ],
  },
];

export function diffKinds(level) {
  return new Set(level.diffs.map((d) => d.kind));
}
