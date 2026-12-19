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
function fox(x, y, z, t, s = {}) {
  g.save();
  g.translate(x, y);
  g.scale(z * (s.dir || 1), z);
  let stride = s.climb != null || s.v ? Math.sin(t * 0.38) * 4 : 0;
  if (s.duck) g.scale(1, 0.48);
  if (s.dead) g.rotate(t * 0.25);
  let orange = "#ff8835";
  g.rotate(Math.sin(t * 0.06) * 0.025);
  g.save();
  g.translate(-10, -10);
  g.rotate(0.3 + Math.sin(t * 0.09) * 0.15);
  dot(-10, 0, 14, 7, ink);
  dot(-10, 0, 13, 6, orange);
  dot(-19, 0, 4, 5, white);
  g.restore();
  for (let d of [-1, 1]) {
    dot(d * (7 + stride), -4, 5, 4, ink);
    dot(d * 7, -5, 4, 3, "#b34a2b");
  }
  dot(0, -12, 12, 10, ink);
  dot(0, -12, 10, 9, orange);
  dot(1, -11, 6, 6, white);
  poly("#00adab", -8, -20, -30, -24 + stride, -25, -19, -31, -16, -7, -15);
  rect(-13, -21, 26, 6, "#15e1c2", 3);
  g.translate(0, Math.sin(t * 0.07) * 1.1);
  for (let d of [-1, 1]) {
    poly(ink, d * 20, -31, d * 18, -55, d * 3, -42);
    poly(orange, d * 18, -32, d * 17, -51, d * 5, -40);
    poly("#a93b38", d * 16, -36, d * 15, -46, d * 9, -40);
  }
  dot(0, -32, 21, 15, ink);
  dot(0, -32, 19.5, 14, orange);
  for (let d of [-1, 1]) {
    dot(d * 8, -27, 11, 8, white);
    dot(d * 8 + 1, -32, 2.4, t % 183 < 6 ? 0.5 : 3.6, ink);
    if (t % 183 >= 6) dot(d * 8 + 1.6, -33, 0.8, 1, "white");
    dot(d * 13, -27, 3, 1.5, "#ff9877");
  }
  dot(1, -28, 2.3, 1.6, ink);
  if (s.dead || s.w > 4) dot(1, -24, 2, 2, ink);
  else {
    g.strokeStyle = ink;
    g.lineWidth = 1;
    g.beginPath();
    g.arc(1, -26, 2, 0, Math.PI);
    g.stroke();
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
function dudu(x, y, t, z) {
  g.save();
  g.translate(x, y + 5 * Math.sin(t * 0.09));
  g.scale(z, z);
  for (let d of [-1, 1]) {
    dot(d * 12, -5, 6, 6 + 4 * Math.sin(t * 0.31), mint);
    dot(d * 5, -10, 2, 3, gold);
  }
  dot(0, 0, 12, 11, ink);
  dot(0, 0, 10, 9, gold);
  for (let d of [-1, 1]) dot(d * 4, -1, 1.6, 2.4, ink);
  dot(0, 3, 2, 1.4, "#ed6424");
  g.restore();
}
export function draw(s, t, home) {
  let w = home ? 0 : Math.floor(s.n / 6);
  sky(w, t, home);
  if (home) {
    for (let i = 0; i < 12; i++)
      dot(i * 40, 508 + 25 * Math.sin(i), 61, 75, "#10233c");
    ledge(40, 440, 428, 0);
    fox(244, 430, 5.3, t);
    dudu(372, 175, t, 2.7);
    gem(84, 230 + 10 * Math.sin(t * 0.05), 2);
    gem(386, 316 + 8 * Math.cos(t * 0.06), 1.6);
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
  label(open ? "↑" : "×", x, y - 24, 30);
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
  if (open) dudu(X(s.exit), Y(s.exit) - 85, t, 1);
  if (s.n === 0 && s.t < 480 && !navigator.maxTouchPoints)
    label(
      "← →   •   " +
        (document.documentElement.lang === "fr" ? "Espace" : "Space") +
        " ↥    •    ↑ ↓",
      245,
      405,
      20,
    );
  fox(s.x, s.y - (s.bounce || 0), 1, t, s);
}
