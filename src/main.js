import { room, tick, score } from "./game.js";
import { draw, dance } from "./art.js";
import {
  unlock,
  tone,
  music,
  beginDance,
  danceClock,
  stopDance,
} from "./sound.js";
const $ = (q) => document.querySelector(q),
  panel = $("section"),
  hud = $("#hud"),
  pad = $("footer");
let data = {};
try {
  data = JSON.parse(localStorage.bubu2) || {};
} catch {}
const valid = (x) => Number.isSafeInteger(x) && x >= 0 && x < 1e6;
let save = {
  en:
    typeof data.en === "boolean"
      ? data.en
      : !navigator.language.startsWith("fr"),
  fx: data.fx !== false,
  music: data.music !== false,
  still: data.still ?? matchMedia("(prefers-reduced-motion: reduce)").matches,
  best: Array.from({ length: 18 }, (_, i) =>
    valid(data.best?.[i]) ? data.best[i] : 0,
  ),
  top: Array.isArray(data.top) ? data.top.filter(valid).slice(0, 5) : [],
};
function store() {
  try {
    localStorage.bubu2 = JSON.stringify(save);
  } catch {}
}
let state,
  s,
  arc,
  lives,
  total,
  deaths,
  delay,
  frame = 0,
  keys = new Set(),
  touch = new Map(),
  jump = false;
const tr = (a, b) => (save.en ? b : a),
  world = (i) =>
    [
      tr("Jungle", "Jungle"),
      tr("Tombeaux", "Tombs"),
      tr("Citadelle", "Citadel"),
    ][Math.floor(i / 6)];
const btn = (a, t, c = "") =>
  '<button class="' + c + '" data-a="' + a + '">' + t + "</button>";
function reset() {
  keys.clear();
  touch.clear();
  jump = false;
}
function screen(name, html) {
  // Respawning preserves held inputs. Menus and focus loss clear them.
  if (state !== "dead" || name !== "play") reset();
  state = name;
  panel.className = name;
  panel.innerHTML = html;
  pad.hidden = name !== "play";
  hud.innerHTML = "";
}
function home() {
  document.documentElement.lang = tr("fr", "en");
  screen(
    "home",
    "<h1>BUBU<span>ADVENTURE</span></h1>" +
      btn("start", "▶ " + tr("Enfer V2", "Hell V2"), "wide primary") +
      btn("arc", "★ Arcade", "wide") +
      "<div>" +
      btn("levels", tr("Tableaux", "Rooms")) +
      " " +
      btn("settings", tr("Options", "Settings")) +
      " " +
      btn("lang", tr("EN", "FR")) +
      "</div><small>" +
      tr("Record arcade", "Arcade best") +
      " • " +
      (save.top[0] || 0) +
      "</small>",
  );
}
const back = () => btn("home", tr("Accueil", "Home"));
function levels() {
  screen(
    "levels",
    "<h2>" +
      tr("Aventure", "Adventure") +
      " • " +
      save.best.reduce((a, b) => a + b, 0) +
      "</h2>" +
      [0, 6, 12]
        .map(
          (i) =>
            world(i) +
            '<div class="grid">' +
            save.best
              .slice(i, i + 6)
              .map((v, j) =>
                i + j && !save.best[i + j - 1]
                  ? "<button disabled>–</button>"
                  : btn(i + j, (v ? "★ " : "") + (j + 1), v ? "" : "primary"),
              )
              .join("") +
            "</div>",
        )
        .join("") +
      "<small>" +
      [5, 11, 17]
        .map((i) => (save.best[i] ? "★ " : "☆ ") + world(i))
        .join(" • ") +
      "</small>" +
      back(),
  );
}
function settings() {
  screen(
    "settings",
    "<h2>Options</h2>" +
      ["fx", "music", "still"]
        .map((a, i) =>
          btn(
            a,
            [
              tr("Effets sonores", "Sound effects"),
              tr("Musique", "Music"),
              tr("Animations réduites", "Reduced motion"),
            ][i] +
              " " +
              (save[a] ? "✓" : "–"),
            "wide",
          ),
        )
        .join("") +
      "<p>← → • Q D / A D &nbsp; ↑ ↓ • Z S / W S<br>" +
      tr(
        "Espace • Saut &nbsp; Échap • Pause &nbsp; R • Rejouer",
        "Space • Jump &nbsp; Esc • Pause &nbsp; R • Retry",
      ) +
      "</p>" +
      back(),
  );
}
function play() {
  screen("play", "");
  hud.innerHTML = "<span></span><span></span>" + btn("pause", "Ⅱ");
  status();
}
function status() {
  hud.children[0].textContent =
    world(s.n) +
    " " +
    ((s.n % 6) + 1) +
    "  ·  " +
    (arc ? "♥ " + lives : "★ " + (s.n + 1) + "/18 · ×" + deaths);
  hud.children[1].textContent =
    (s.has ? "✓ " : "") +
    tr("Clé", "Key") +
    (s.lever != null
      ? " • " + (s.on ? "✓ " : "") + tr("Levier", "Lever")
      : "") +
    "   ◆ " +
    (total + s.loot);
}
let memory = new Set();
function load(n) {
  if (!deaths || arc) memory.clear();
  s = room(n);
  s.seen = memory;
  play();
}
function start(n, ranked = false) {
  arc = ranked;
  lives = 3;
  deaths = total = 0;
  load(n);
}
function pause() {
  if (state === "play")
    screen(
      "pause",
      "<h2>Pause</h2><p>" +
        tr(
          "Clé puis levier puis porte ↑<br>↓ pour ramper. Dose la durée du saut.<br>Les pièges changent à chaque objectif.",
          "Key, then lever, then door ↑<br>↓ to crawl. Vary jump duration.<br>Traps change after each objective.",
        ) +
        "</p>" +
        btn("resume", tr("Reprendre", "Resume"), "primary") +
        btn("retry", tr("Rejouer", "Retry") + (arc ? " −1 ♥" : "")) +
        back(),
    );
  else if (state === "pause") play();
}
function fx(f) {
  if (save.fx) tone(f);
}
function die() {
  deaths++;
  if (s.hit && !arc) memory.add(s.hit);
  if (arc) lives--;
  s.dead = true;
  state = "dead";
  delay = 36;
  jump = false;
  fx(96);
}
function finish(lost = false) {
  if (arc) {
    save.top = [...save.top, total].sort((a, b) => b - a).slice(0, 5);
    store();
  }
  screen(
    "end",
    "<h2>" +
      (lost ? tr("Fin de partie", "Game over") : tr("Victoire !", "Victory!")) +
      "</h2><p>★ " +
      total +
      "</p>" +
      (arc
        ? "Top 5<br>" + save.top.join(" · ")
        : tr("Les trois mondes sont sauvés !", "All three worlds are safe!")) +
      btn(arc ? "arc" : "0", tr("Rejouer", "Play again"), "primary") +
      back(),
  );
}
function win() {
  let pts = score(s, deaths);
  total += pts;
  fx(1047);
  if (!arc) {
    save.best[s.n] = Math.max(pts, save.best[s.n]);
    store();
  }
  screen("dance", "");
  hud.innerHTML = "<i></i>" + btn("skip", tr("Passer", "Skip") + " »");
  beginDance(save.music, s.n === 17 ? 2 : 1);
}
function endDance() {
  if (state !== "dance") return;
  stopDance();
  const pts = score(s, deaths);
  if (s.n === 17) return finish();
  screen(
    "win",
    "<h2>" +
      tr("Tableau réussi !", "Room cleared!") +
      "</h2><p>★ +" +
      pts +
      "</p><small>" +
      tr("Trésors", "Treasure") +
      " +" +
      s.loot +
      " · " +
      tr("Sans faute", "Perfect") +
      " +" +
      (deaths ? 0 : 300) +
      " · " +
      tr("Temps", "Time") +
      " +" +
      Math.max(0, 600 - Math.floor(s.t / 6)) +
      "</small>" +
      btn("next", tr("Continuer", "Continue") + " ▶", "primary") +
      back(),
  );
}
document.onclick = (e) => {
  let a = e.target.dataset.a;
  if (a == null) return;
  if (a === "skip") return endDance();
  unlock();
  if (a in save && typeof save[a] === "boolean") {
    save[a] = !save[a];
    store();
    settings();
    return;
  }
  if (/^\d+$/.test(a)) return start(+a);
  ({
    home,
    levels,
    settings,
    lang() {
      save.en = !save.en;
      store();
      home();
    },
    start() {
      start(Math.max(0, save.best.indexOf(0)));
    },
    arc() {
      start(0, true);
    },
    next() {
      deaths = 0;
      load(s.n + 1);
    },
    pause,
    resume: play,
    retry() {
      play();
      die();
    },
  })[a]();
};
const map = {
  ArrowUp: "up",
  KeyW: "up",
  KeyZ: "up",
  ArrowDown: "down",
  KeyS: "down",
  ArrowLeft: "left",
  KeyQ: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  Space: "hold",
};
onkeydown = (e) => {
  if (state === "dance" && ["Escape", "Space", "Enter"].includes(e.code)) {
    e.preventDefault();
    if (!e.repeat) endDance();
    return;
  }
  const action = map[e.code];
  if (action && (state === "play" || state === "dead")) {
    e.preventDefault();
    if (e.repeat || keys.has(e.code)) return;
    keys.add(e.code);
    if (action === "hold" && state === "play") jump = true;
    return;
  }
  if (e.repeat) return;
  if (e.code === "Escape") return pause();
  if (e.code === "KeyR" && state === "play") return die();
  if (e.code === "Space" && document.activeElement.tagName !== "BUTTON")
    panel.querySelector(".primary")?.click();
};
onkeyup = (e) => keys.delete(e.code);
pad.onpointerdown = (e) => {
  let k = e.target.dataset.k;
  if (!k || (state !== "play" && state !== "dead")) return;
  unlock();
  e.target.setPointerCapture(e.pointerId);
  touch.set(e.pointerId, k);
  if (k === "hold" && state === "play") jump = true;
};
pad.onpointerup =
  pad.onpointercancel =
  pad.onlostpointercapture =
    (e) => touch.delete(e.pointerId);
onblur = () => {
  reset();
  if (state === "play") pause();
};
document.onvisibilitychange = () => {
  if (document.hidden) onblur();
};
setInterval(() => {
  if (state === "play" && save.music) music(Math.floor(s.n / 6));
}, 230);
function update() {
  if (state === "celebrate" && !--delay) {
    win();
    return;
  }
  if (state === "dead" && !--delay) {
    if (lives === 0) finish(true);
    else load(s.n);
    return;
  }
  if (state !== "play") return;
  let k = { jump };
  for (const code of keys) k[map[code]] = true;
  jump = false;
  for (let key of touch.values()) k[key] = true;
  let old = s.loot,
    key = s.has,
    on = s.on,
    w = s.w;
  let r = tick(s, k);
  if (old !== s.loot || key !== s.has || on !== s.on) {
    fx(784);
    status();
  } else if (s.w < w - 6) fx(392);
  if (r === "dead") die();
  if (r === "win") {
    state = "celebrate";
    delay = 30;
    s.w = s.v = 0;
    s.duck = false;
    reset();
    fx(660);
  }
}
let last = 0,
  acc = 0;
function animate(now) {
  acc += Math.min(100, now - last);
  last = now;
  while (acc >= 1000 / 60) {
    frame++;
    update();
    acc -= 1000 / 60;
  }
  if (state === "celebrate" && !save.still)
    s.bounce = Math.sin((delay * Math.PI) / 30) * 40;
  if (state === "dance") {
    const elapsed = danceClock();
    if (elapsed === null) endDance();
    else
      dance(
        elapsed,
        s.n,
        s.n === 17 ? tr("Victoire !", "Victory!") : tr("Bravo !", "Well done!"),
        score(s, deaths),
        save.still,
      );
  } else
    draw(
      s,
      save.still ? 12 : frame,
      !["play", "pause", "dead", "win", "end", "celebrate"].includes(state),
    );
  requestAnimationFrame(animate);
}
home();
requestAnimationFrame(animate);
