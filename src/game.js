// Start, two ladder columns, key, exit, lever, then six crossings per floor.
// S spikes, C crawl, H high leap, T tap jump, L laser, D double slam,
// M medium leap, B swinging blade. A dot is safe on the outward journey.
const rooms = [
  [0, 5, 1, 16, 25, null, ".S.CS. SC.S.S .S.CS."],
  [6, 1, 4, 10, 20, null, "S.HSCS C.SCHS SH.C.S"],
  [1, 3, 6, 20, 6, null, "HCS.CS SCT.SS CT.SHC"],
  [6, 0, 3, 16, 26, null, "TCSHCS HSCTSH SHCTSC"],
  [0, 6, 0, 23, 13, null, "SCSTLH THCSLS CSLHST"],
  [3, 1, 5, 6, 21, null, "TCHLST LHCTSH STCLHS"],
  [0, 4, 1, 26, 10, 16, "SDCTHS TCHLDS HCDSTL"],
  [6, 2, 6, 0, 20, 11, "HCSTDL DSHCTL TLCSDH"],
  [0, 6, 3, 10, 26, 21, "CDBTHS TBCSHD HSBTCL"],
  [6, 0, 5, 22, 6, 16, "BTHDCL LBCSTH DSHBTC"],
  [2, 5, 0, 6, 24, 11, "THBDLC CHLDBT HCBTHD"],
  [4, 1, 4, 20, 16, 0, "DBTCHL HBCTLD CBHTBD"],
  [0, 5, 2, 26, 10, 16, "TCHMBD MBLCTH DTHBCM"],
  [6, 3, 0, 16, 25, 1, "BMDCTL HCTMBL CTHBDM"],
  [1, 6, 1, 20, 0, 26, "MBHTCD TLMBHC DBMTCH"],
  [5, 0, 4, 6, 21, 16, "CHMTBD MDTBHL BHTMCD"],
  [0, 3, 6, 10, 26, 20, "DTMBHC BMLCHT MHDBTM"],
  [6, 1, 5, 0, 26, 20, "MBTHMD HMTBCM TMBHMD"],
];
export const X = (c) => 90 + (c % 10) * 130,
  Y = (c) => 490 - Math.floor(c / 10) * 155;
export function room(n) {
  let [start, a, b, key, exit, lever, pattern] = rooms[n];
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
    escape: [5, 6, 25, 5, 0, 6][n - 12],
    pattern: pattern.replaceAll(" ", ""),
    phase: 0,
    seen: new Set(),
    traps: [],
    lever,
    on: lever == null,
    ladders,
    gems,
    secret: gems.at(-1),
    loot: 0,
    floors: tiles.map((c) => [X(c) - 65, X(c) + 65, Y(c)]),
  };
}
function arm(s, phase) {
  s.phase = phase;
  const swap = ["", "CHTSSLDBM", "TSCBHDMLC", "MBDCLHTSM"][phase];
  s.traps = Array.from(s.pattern, (symbol, i) => {
    const kind =
      phase && (i + s.n + phase) % 3 !== 0
        ? swap[".SCHTLDMB".indexOf(symbol)]
        : symbol;
    return {
      id: phase + "-" + i,
      kind,
      x: 155 + 130 * (i % 6),
      y: 490 - 155 * Math.floor(i / 6),
      born: null,
    };
  });
  if (s.n >= 7)
    for (let l of s.ladders)
      s.traps.push({
        id: phase + "-r" + l,
        kind: "R",
        x: X(l),
        y: Y(l) - 75,
        born: null,
      });
}
export function geometry(s, h) {
  const age = s.t - h.born,
    cycle = age % 100;
  // Clearance interval for the character's feet. Upper walls leave room for the head.
  switch (h.kind) {
    case "C":
      return [0, 27];
    case "S":
      return [26, 155];
    case "H":
      return [s.n < 10 ? 76 : 88, 155];
    case "T":
      return [30, 121];
    case "M":
      return [82, 145];
    case "B":
      return [54 + 34 * Math.sin(age * 0.12), 155];
    case "D":
      return [age < 26 || (age >= 39 && age < 66) ? 155 : 0, 155];
    case "R":
    case "L":
      return [cycle < (s.n >= 12 ? 69 : 56) ? 155 : 0, 155];
    default:
      return [0, 155];
  }
}
function collide(s) {
  let phase = s.fled ? 3 : !s.has ? 0 : s.lever != null && s.on ? 2 : 1;
  if (!s.traps.length || s.phase !== phase) arm(s, phase);
  for (let h of s.traps) {
    if (h.kind === ".") continue;
    let dx = Math.abs(h.x - s.x),
      z = h.y - s.y;
    if (h.kind === "R") {
      if (s.climb == null || dx > 22 || Math.abs(z) > 63) continue;
      h.born ??= s.t;
      if (Math.abs(z) > 14) continue;
    } else {
      if (z < 0 || z >= 155 || dx > (h.kind === "D" ? 51 : 39)) continue;
      h.born ??= s.t;
      if (dx > (s.n >= 12 ? 18 : 15)) continue;
    }
    let [low, high] = geometry(s, h);
    if (
      h.kind === "R"
        ? low > 0
        : z < low || (high < 155 && z + (s.duck ? 20 : 38) > high)
    ) {
      s.hit = h.id;
      return true;
    }
  }
  return false;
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
  if (collide(s)) return "dead";
  if (near(s.key)) s.has = true;
  if (s.has && s.lever != null && near(s.lever) && k.up) s.on = true;
  s.gems = s.gems.filter((c) => {
    if (!near(c) || (c === s.secret && !k.down)) return true;
    s.loot += c === s.secret ? 500 : 100;
    return false;
  });
  if (s.has && s.on && near(s.exit) && k.up) {
    if (s.escape == null || s.fled) return "win";
    s.fled = true;
    s.exit = s.escape;
    s.alarm = 100;
  }
  if (s.alarm > 0) s.alarm--;
}
export const score = (s, deaths) =>
  1000 + s.loot + (deaths ? 0 : 300) + Math.max(0, 600 - Math.floor(s.t / 6));
