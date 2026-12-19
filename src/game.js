// Columns 0..6. Start, ladders, key (row/column), exit, traps, gaps, switch.
const rooms = [
  [0, 5, 1, 16, 25, [], [23]],
  [6, 1, 4, 10, 20, [4], [12]],
  [1, 3, 6, 20, 6, [14, 23], [5]],
  [6, 0, 3, 16, 26, [3, 24], [12]],
  [0, 6, 0, 23, 13, [2, 14], [4, 21]],
  [3, 1, 5, 6, 21, [4, 13, 22], [24]],
  [0, 4, 1, 26, 10, [2, 13, 24], [22], 16],
  [6, 2, 6, 0, 20, [4, 14, 23], [21], 11],
  [0, 6, 3, 10, 26, [3, 12, 24], [1, 15], 21],
  [6, 0, 5, 22, 6, [2, 13, 24], [4, 11], 16],
  [2, 5, 0, 6, 24, [3, 12, 21], [14, 23], 11],
  [4, 1, 4, 20, 16, [2, 13, 22], [5, 25], 0],
  [0, 5, 2, 26, 10, [3, 14, 24], [1, 21], 16],
  [6, 3, 0, 16, 25, [5, 12, 23], [14, 21], 1],
  [1, 6, 1, 20, 0, [4, 13, 23], [2, 15, 25], 26],
  [5, 0, 4, 6, 21, [2, 13, 22], [4, 11, 25], 16],
  [0, 3, 6, 10, 26, [2, 15, 24], [11, 22], 20],
  [6, 1, 5, 0, 26, [4, 13, 23], [2, 14, 21], 20],
];
export const X = (c) => 90 + (c % 10) * 130,
  Y = (c) => 490 - Math.floor(c / 10) * 155;
export function room(n) {
  let [start, a, b, key, exit, traps, gaps, lever] = rooms[n];
  let tiles = Array.from(
    { length: 21 },
    (_, i) => (i % 7) + 10 * Math.floor(i / 7),
  );
  let ladders = [a, b + 10];
  let gems = tiles.filter(
    (c) =>
      ![
        start,
        key,
        exit,
        lever,
        ...traps,
        ...gaps,
        ...ladders,
        ...ladders.map((x) => x + 10),
      ].includes(c),
  );
  return {
    n,
    x: X(start),
    y: 490,
    v: 0,
    w: 0,
    t: 0,
    ground: true,
    grace: 6,
    buffer: 0,
    dir: start > 3 ? -1 : 1,
    key,
    exit,
    traps,
    lever,
    on: lever == null,
    ladders,
    gems,
    secret: gems.at(-1),
    loot: 0,
    floors: tiles
      .map((c) => [X(c) - 65, X(c) + 65, Y(c)])
      .filter((_, i) => !gaps.includes(tiles[i]))
      .concat(
        gaps.flatMap((c) => [
          [X(c) - 65, X(c) - 38, Y(c)],
          [X(c) + 38, X(c) + 65, Y(c)],
        ]),
      ),
  };
}
export function hazard(s, c) {
  let phase = (s.t + c * 17) % 150;
  return s.n >= 12 && c >= 10 && c < 20
    ? "bat"
    : s.n >= 6 && phase < 72
      ? phase < 50
        ? "off"
        : "warn"
      : "spike";
}
export function tick(s, k) {
  s.t++;
  let near = (c) => Math.abs(s.x - X(c)) < 27 && Math.abs(s.y - Y(c)) < 34;
  let d = +!!k.right - !!k.left,
    u = +!!k.down - !!k.up;
  if (k.jump) s.buffer = 7;
  if (d) s.dir = d;
  s.duck = s.ground && k.down;
  let l = s.ladders.find(
    (c) =>
      Math.abs(s.x - X(c)) < 26 &&
      s.y <= Y(c) &&
      s.y >= Y(c) - 155 &&
      (u < 0 ? s.y > Y(c) - 155 : s.y < Y(c)),
  );
  if (u && l != null && !d) {
    s.climb = l;
    s.x = X(l);
    s.v = s.w = 0;
  }
  if (d) s.climb = null;
  if (s.buffer > 0 && (s.grace > 0 || s.climb != null)) {
    s.w = -11;
    s.climb = null;
    s.grace = s.buffer = 0;
    s.ground = false;
    s.duck = false;
  }
  s.buffer--;
  if (s.climb != null) {
    let base = Y(s.climb);
    s.y += u * 3;
    s.ground = false;
    if (s.y <= base - 155 || s.y >= base) {
      s.y = u < 0 ? base - 155 : base;
      s.climb = null;
      s.ground = true;
      s.grace = 6;
    }
  } else {
    s.v += Math.min(1, Math.max(-1, d * (s.duck ? 2 : 4) - s.v));
    s.x = Math.max(36, Math.min(924, s.x + s.v));
    s.w = Math.min(13, s.w + (!k.hold && s.w < 0 ? 0.95 : 0.5));
    s.ground = false;
    for (let [a, b, y] of s.floors)
      if (s.x >= a - 6 && s.x <= b + 6 && s.y <= y && s.y + s.w >= y) {
        s.y = y;
        s.ground = true;
        s.w = 0;
        break;
      }
    s.y += s.w;
    s.grace = s.ground ? 6 : s.grace - 1;
  }
  if (s.y > 560) return "dead";
  for (let c of s.traps) {
    let h = hazard(s, c);
    if (
      h === "bat"
        ? Math.abs(s.x - X(c) - 35 * Math.sin(s.t / 28)) < 23 &&
          Math.abs(s.y - Y(c) + 44 - (s.duck ? 9 : 20)) < (s.duck ? 17 : 28)
        : h === "spike" &&
          Math.abs(s.x - X(c)) < 25 &&
          s.y > Y(c) - 19 &&
          s.y < Y(c) + 24
    )
      return "dead";
  }
  if (near(s.key)) s.has = true;
  if (s.lever != null && near(s.lever) && k.up) s.on = true;
  s.gems = s.gems.filter((c) => {
    if (!near(c) || (c === s.secret && !k.down)) return true;
    s.loot += c === s.secret ? 500 : 100;
    return false;
  });
  if (s.has && s.on && near(s.exit) && k.up) return "win";
}
export const score = (s, deaths) =>
  1000 + s.loot + (deaths ? 0 : 300) + Math.max(0, 600 - Math.floor(s.t / 6));
