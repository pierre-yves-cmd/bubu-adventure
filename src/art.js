import { X, Y, geometry } from "./game.js";
const g = document.querySelector("canvas").getContext("2d"),
  ink = "#201839",
  gold = "#ffd454",
  white = "#fff5d6",
  mint = "#62ffcf";
function rect(x, y, w, h, c, r = 0) {
  g.fillStyle = c;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}
function dot(x, y, w, h, c) {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, w, h, 0, 0, 7);
  g.fill();
}
function poly(c, ...p) {
  g.fillStyle = c;
  g.beginPath();
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.closePath();
  g.fill();
}
function label(t, x, y, size, c = white) {
  g.font = "900 " + size + "px system-ui";
  g.textAlign = "center";
  g.fillStyle = c;
  g.fillText(t, x, y);
}
function gem(x, y, z = 1) {
  g.save();
  g.translate(x, y);
  g.scale(z, z);
  poly("#922658", -14, -4, -7, -13, 7, -13, 14, -4, 0, 15);
  poly("#ff5290", -12, -4, -6, -11, 6, -11, 12, -4, 0, 12);
  poly("#ffbbcf", -12, -4, 0, -11, 12, -4);
  poly("#fff", -6, -4, 0, -11, 4, -4, 0, 3);
  g.restore();
}
const head = new Path2D(
  "M-19 -28 C-19 -42 -11 -50 0 -50 C12 -50 19 -41 19 -28 Q19 -19 11 -18 Q0 -16 -11 -18 Q-19 -19 -19 -28Z",
);
const body = new Path2D(
  "M-10 -21 Q-14 -14 -12 -4 Q-12 0 -8 0 Q-5 0 -5 -2 Q0 -1 5 -2 Q5 0 8 0 Q12 0 12 -4 Q14 -14 10 -21Z",
);
const smile = new Path2D(
  "M-2.2 -29 C-2.2 -27.3 -.5 -27.3 0 -28.5 C.5 -27.3 2.2 -27.3 2.2 -29",
);
function bear(x, y, z, t, s = {}, brown = false) {
  const cocoa = "#432522",
    fur = brown ? "#dca388" : "#fffafa",
    cheek = brown ? "#ffbf81" : "#ffb5b4";
  const climbing = s.climb != null,
    air = !!s.w || s.bounce > 0,
    step = s.step ?? (climbing || s.v ? Math.sin(t * 0.34) : 0);
  g.save();
  g.translate(x, y);
  g.scale(z * (s.dir || 1), z * (s.duck ? 0.48 : 1));
  g.strokeStyle = cocoa;
  g.lineWidth = z < 2 ? 1.55 : 0.91;
  g.lineCap = "round";
  function shape(path) {
    g.fillStyle = fur;
    g.fill(path);
    g.stroke(path);
  }
  function paw(x, y, angle) {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.beginPath();
    g.ellipse(0, 0, 3, 5.3, 0, 0, Math.PI * 2);
    g.fillStyle = fur;
    g.fill();
    g.stroke();
    g.restore();
  }
  if (s.dead) {
    g.translate(0, -24);
    g.rotate(0.38);
    g.translate(0, 24);
  }
  g.translate(0, -Math.abs(step) * 2);
  if (step || air)
    for (let d of [-1, 1]) paw(d * (8 + step * 3), -2 + step * d * 2, -d * 0.5);
  shape(body);
  if (!brown) for (let d of [-1, 1]) dot(d * 1.7, -16, 2, 2.4, cocoa);
  g.save();
  g.translate(0, Math.sin(t * 0.063) * 0.6);
  g.rotate(step * 0.065 + (brown ? -0.06 : 0));
  for (let d of [-1, 1]) {
    dot(d * 14.2, -46.5, 4.35, 4.35, cocoa);
    if (brown) {
      dot(d * 14.2, -46.5, 3.55, 3.55, fur);
      dot(d * 14.2, -46.5, 2.6, 2.6, cocoa);
    }
  }
  shape(head);
  g.translate(s.v ? 2 : 0, climbing ? -2 : 0);
  for (let d of [-1, 1]) {
    dot(d * 12.1, -25.1, 3.65, 3.7, cheek);
    if (s.dead || s.bounce || t % 193 < 6) {
      g.beginPath();
      g.arc(d * 7.7, -28, 1.9, Math.PI, 2 * Math.PI);
      g.stroke();
    } else dot(d * 7.7, -29.3, 1.8, 1.9, cocoa);
  }
  if (s.dead || s.w > 3) dot(0, -27, 1.85, 2.3, cocoa);
  else {
    if (!brown && !s.duck) {
      dot(0, -26.6, 1.95, 2.95, cocoa);
      dot(0, -26.5, 1.17, 2.1, "#ff8985");
    }
    g.lineWidth = z < 2 ? 1.12 : 0.7;
    g.stroke(smile);
  }
  g.restore();
  for (let d of [-1, 1]) {
    if (s.dance) {
      const lift =
        s.move === 3 ? 1 : s.move === 1 ? Math.abs(step) : (1 + d * step) / 2;
      const clap = s.move === 2 ? Math.abs(step) : 0;
      paw(
        d * (14 - 10 * clap),
        -12 - 10 * lift + 3 * clap,
        d * (1.9 * lift - 0.8 - clap),
      );
      continue;
    }
    const raised = air || (s.wave && d === 1);
    paw(
      d * (raised ? 14 : 12),
      raised ? -18 : -14 + step * d * (climbing ? 6 : 3),
      d * (raised ? 0.7 + 0.32 * Math.sin(t * 0.14) : -0.58),
    );
  }
  g.restore();
}
const palettes = [
  ["#101844", "#427ca1", "#ffbc78", "#235779", "#133951", "#57df99"],
  ["#211344", "#a34e79", "#ffce76", "#713867", "#422453", "#ffb54d"],
  ["#130b38", "#623fab", "#f488bc", "#402d79", "#241849", "#80cdff"],
];
function sky(w, t, home) {
  let [a, b, c, d, e, f] = palettes[w],
    bg = g.createLinearGradient(0, 0, 0, 490);
  bg.addColorStop(0, a);
  bg.addColorStop(0.64, b);
  bg.addColorStop(1, c);
  rect(0, 0, 960, 540, bg);
  let x = home ? 234 : 470;
  for (let r of [132, 110, 93, 82])
    dot(x, 192, r, r, r === 82 ? "#fff1c1" : "#fff4bd19");
  for (let i = 0; i < 95; i++)
    dot((i * 313) % 960, (i * i * 47) % 350, 1.4, 1.4, "#fff9");
  for (let i = 0; i < 14; i++) {
    let x = i * 84 - 45,
      y = 300 + 60 * Math.sin(i * 12.9);
    poly(d, x - 110, 450, x, y, x + 115, 450);
    if (i % 3 === 0) {
      rect(x - 25, y - 65, 50, 100, d);
      for (let j = 0; j < 4; j++)
        rect(x - 40 + j * 8, y - 62 - j * 14, 80 - j * 16, 15, d);
      rect(x - 5, y - 50, 10, 30, c, 5);
    }
  }
  for (let i = 0; i < 10; i++) {
    let x = i * 112,
      y = 416 - 70 * Math.cos(i * 1.53);
    dot(x, y + 100, 130, 120, e);
    if (!w) {
      rect(x, y - 5, 24, 200, "#59bbee88");
      rect(x + 5, y, 4, 200, "#abf7ff88");
    }
  }
  for (let i = 0; i < 33; i++) {
    let x = i * 31,
      y = 28 + 37 * Math.cos(x / 87);
    if (!w) {
      rect(x, 0, 3, Math.max(1, y + 15), e);
      dot(x, y + 11, 6, 10, f);
    } else poly(e, x, 0, x + 10, y + 32, x + 19, 0);
    dot(x, 0, 36, Math.max(8, y), e);
    dot(x, -12, 37, Math.max(18, y), a);
  }
  for (let i = 0; i < 48; i++)
    dot((i * 317) % 960, 540 - ((i * 97 + t * 0.35) % 540), 2, 2, "#ffeb8baa");
}
function ledge(a, b, y, w) {
  rect(a, y, b - a, 31, ink, 6);
  for (let x = a + 2; x < b - 3; x += 32) {
    rect(x, y + 4, Math.min(30, b - x - 2), 21, "#544264", 4);
    rect(x, y + 12, Math.min(20, b - x - 2), 3, "#725376", 1);
  }
  rect(a, y, b - a, 9, palettes[w][5], 4);
  rect(a + 2, y, b - a - 4, 3, white, 2);
}
export function draw(s, t, home) {
  let w = home ? 0 : Math.floor(s.n / 6);
  sky(w, t, home);
  if (home) {
    for (let i = 0; i < 12; i++)
      dot(i * 40, 508 + 25 * Math.sin(i), 61, 75, "#10233c");
    ledge(40, 440, 428, 0);
    dot(239, 427, 185, 10, "#211a3c77");
    bear(335, 427, 4.5, t + 52, { wave: true }, true);
    bear(148, 427, 5.05, t, { wave: true });
    gem(60, 125 + 7 * Math.sin(t * 0.05), 1.25);
    gem(396, 146 + 8 * Math.cos(t * 0.06), 1.5);
    g.save();
    g.translate(247, 141 + 6 * Math.sin(t * 0.07));
    g.fillStyle = "#ff678a";
    g.fill(new Path2D("M0 19 C-39 -6 -12 -27 0 -10 C12 -27 39 -6 0 19"));
    g.restore();
    return;
  }
  for (let c of s.ladders) {
    let x = X(c),
      y = Y(c);
    for (let j = 0; j < 155; j += 15) rect(x - 17, y - j, 34, 6, "#ffca73", 2);
    for (let d of [-17, 13]) rect(x + d, y - 168, 5, 168, "#ae653f");
  }
  for (let p of s.floors) ledge(...p, w);
  let x = X(s.exit),
    y = Y(s.exit),
    open = s.has && s.on;
  rect(x - 34, y - 82, 68, 82, ink, [34, 34, 0, 0]);
  rect(x - 28, y - 76, 56, 76, open ? mint : "#955062", [28, 28, 0, 0]);
  rect(x - 22, y - 70, 44, 70, open ? "#158384" : ink, [22, 22, 0, 0]);
  label(open ? "↑" : "×", x, y - (open ? 49 : 24), 30);
  if (!s.has) {
    x = X(s.key);
    y = Y(s.key) - 37 + 4 * Math.sin(t * 0.07);
    rect(x - 6, y - 4, 32, 8, gold);
    rect(x + 18, y, 7, 12, gold);
    dot(x - 9, y, 13, 13, gold);
    dot(x - 9, y, 6, 6, ink);
  }
  if (s.lever != null) {
    x = X(s.lever);
    y = Y(s.lever);
    rect(x - 20, y - 12, 40, 12, ink, 4);
    let d = s.on ? 13 : -13;
    poly(
      white,
      x - 5,
      y - 10,
      x + d - 5,
      y - 37,
      x + d + 5,
      y - 37,
      x + 5,
      y - 10,
    );
    dot(x + d, y - 37, 10, 10, s.on ? mint : "#ff5667");
    label("↑", x, y - 55, 21);
  }
  for (let c of s.gems)
    if (c === s.secret) label("✦", X(c), Y(c) - 5, 16, gold);
    else gem(X(c), Y(c) - 34 + 4 * Math.sin(t * 0.06 + c));
  for (let h of s.traps) {
    if (h.kind === "." || (h.born == null && !s.seen.has(h.id))) continue;
    let { x, y } = h;
    let [low, high] = geometry(s, h.born == null ? { ...h, born: s.t } : h);
    let red = s.hit === h.id ? "#ffed50" : "#ff3159";
    if (h.kind === "R") {
      rect(x - 25, y - 5, 50, 10, ink, 4);
      rect(x - 24, y - 3, 48, 6, low ? red : mint, 3);
      continue;
    }
    if (["L", "D"].includes(h.kind)) {
      for (let a of [y - 145, y - 7])
        rect(x - 16, a, 32, 8, low ? red : mint, 3);
      if (low) {
        rect(x - 13, y - 140, 26, 136, "#ff164f66");
        rect(x - 4, y - 140, 8, 136, red);
        rect(x - 1, y - 140, 2, 136, white);
      }
      continue;
    }
    if (high < 155) {
      rect(x - 12, y - 151, 24, 151 - high, ink, 3);
      for (let a of [-8, 0, 8])
        poly(
          red,
          x + a - 5,
          y - high - 14,
          x + a,
          y - high,
          x + a + 5,
          y - high - 14,
        );
    }
    if (low) {
      rect(x - 12, y - low + 14, 24, low - 14, "#7f194b", 3);
      for (let a of [-9, 0, 9]) {
        poly(
          red,
          x + a - 6,
          y - low + 18,
          x + a,
          y - low,
          x + a + 6,
          y - low + 18,
        );
        poly(
          white,
          x + a - 3,
          y - low + 9,
          x + a,
          y - low,
          x + a + 2,
          y - low + 9,
        );
      }
    }
  }
  if (s.alarm > 0) {
    rect(305, 64, 350, 44, ink, 18);
    label(
      document.documentElement.lang === "fr"
        ? "La porte s’est enfuie !"
        : "The door escaped!",
      480,
      94,
      23,
      gold,
    );
  }
  if (open) bear(X(s.exit), Y(s.exit) - 4, 0.84, t, { wave: true }, true);
  if (s.n === 0 && s.t < 480 && !navigator.maxTouchPoints)
    label(
      "← →   •   " +
        (document.documentElement.lang === "fr" ? "Espace" : "Space") +
        " ↥    •    ↑ ↓",
      245,
      405,
      20,
    );
  bear(s.x, s.y - (s.bounce || 0), 1, t, s);
}

const love = new Path2D("M0 19 C-39 -6 -12 -27 0 -10 C12 -27 39 -6 0 19");
export function dance(seconds, n, title, points, still) {
  const time = still ? 1 : seconds;
  // First accents near 0.27, 0.75, 1.23 seconds.
  const beat = ((time % 8.046) - 0.27) / 0.48;
  const swing = Math.cos(Math.PI * beat),
    bounce = Math.sin(Math.PI * beat) ** 2;
  const move = Math.floor((beat + 0.6) / 4) % 4;
  const w = Math.floor(n / 6);
  sky(w, time * 60, false);
  rect(0, 0, 960, 540, "#190d4199");
  for (const side of [-1, 1]) {
    const x = 480 + side * 310;
    poly(
      "#fff4d519",
      x - 40,
      0,
      x + 40,
      0,
      690 + side * 110,
      435,
      270 + side * 110,
      435,
    );
  }
  for (let i = 0; i < 80; i++) {
    g.save();
    g.translate(
      (i * 313 + time * 24) % 960,
      (i * 73 + time * (60 + (i % 7) * 13)) % 555,
    );
    g.rotate(i + time * 3);
    rect(-3, -6, 6, 12, [gold, mint, "#ff83a0", white][i % 4], 2);
    g.restore();
  }
  ledge(112, 848, 442, w);
  label(title, 480, 88, 44, white);
  label("★  +" + points, 480, 135, 32, gold);
  for (const side of [-1, 1]) {
    let x =
      480 +
      side * (move === 2 ? 133 : 158) +
      swing * (move === 1 ? side : 1) * 27;
    dot(x, 440, 70 - 12 * bounce, 10, "#21173388");
    g.save();
    g.translate(x, 440 - bounce * (move === 3 ? 46 : 17));
    g.rotate(swing * 0.11 * (move === 2 ? side : 1));
    bear(
      0,
      0,
      5,
      time * 60,
      {
        dance: true,
        step: swing,
        move,
        dir: -side,
        bounce: move === 3 ? bounce : 0,
      },
      side === 1,
    );
    g.restore();
  }
  g.save();
  g.translate(480, 225 - 20 * bounce);
  g.scale(1 + bounce * 0.38, 1 + bounce * 0.38);
  g.fillStyle = "#ff6086";
  g.fill(love);
  g.restore();
  rect(225, 499, 510, 7, ink, 4);
  rect(
    225,
    499,
    510 * Math.min(1, seconds / (n === 17 ? 16.092 : 8.046)),
    7,
    gold,
    4,
  );
}
