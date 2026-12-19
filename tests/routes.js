import { room, tick, X, Y } from "../src/game.js";
import assert from "node:assert/strict";
for (let n = 0; n < 18; n++) {
  let s = room(n),
    result,
    route = [],
    attempts = 0;
  function step(k) {
    route.push(k);
    result = tick(s, k);
    assert.notEqual(result, "dead");
    assert(s.t < 10000);
  }
  for (let i = 0; i < 60; i++) step({});
  assert.equal(s.v, 0);
  function walk(c) {
    let x = X(c);
    while (Math.abs(x - s.x) > 10) {
      let d = Math.sign(x - s.x),
        target = Math.round((s.x - 90) / 130) * 130 + 90 + 130 * d;
      let h = s.traps.find(
        (h) => h.y === s.y && Math.abs(h.x - (target - 65 * d)) < 1,
      );
      let move = { left: d < 0, right: d > 0 };
      let solved = false;
      for (let [offset, hold] of [
        [-1, 0],
        [0, 45],
        [20, 0],
        [12, 5],
        [4, 10],
        [8, 10],
        [8, 7],
        [16, 7],
        [8, 4],
        [12, 6],
        [24, 1],
        [4, 45],
      ]) {
        let sim = structuredClone(s),
          inputs = [],
          age = -1;
        for (let i = 0; i < 190; i++) {
          let dist = Math.abs(target - sim.x);
          let gate = sim.traps.find((t) => t.x === h.x && t.y === h.y);
          let k = dist < 8 ? {} : { ...move, down: h.kind === "C" };
          if (
            ["D", "L"].includes(h.kind) &&
            gate.born != null &&
            sim.t - gate.born < (h.kind === "D" ? 66 : 70) &&
            dist > 85
          ) {
            k = {};
          }
          if (age < 0 && offset >= 0 && dist <= 130 - offset) age = 0;
          if (age >= 0) {
            k.jump = age === 0;
            k.hold = age++ < hold;
          }
          inputs.push(k);
          if (tick(sim, k) === "dead") {
            attempts++;
            break;
          }
          if (Math.abs(target - sim.x) < 9 && sim.v === 0 && sim.ground) {
            for (let input of inputs) step(input);
            solved = true;
            break;
          }
        }
        if (solved) break;
      }
      assert(solved, JSON.stringify([n, s.x, s.y, h, target]));
    }
  }
  for (let c of [s.key, s.lever, s.exit, s.escape]) {
    if (c == null) continue;
    while (s.y !== Y(c)) {
      let up = s.y > Y(c),
        l = s.ladders.find((l) => Y(l) === s.y + (up ? 0 : 155));
      walk(up ? l : l + 10);
      for (let i = 0; i < 52; i++) {
        step({ up, down: !up });
        if (i === 7 && n >= 7) for (let j = 0; j < 57; j++) step({});
      }
    }
    walk(c);
    step({ up: true });
    if (result !== "win") step({});
  }
  assert.equal(result, "win");
  let replay = room(n);
  for (let input of route)
    assert.equal(
      tick(replay, input),
      input === route.at(-1) ? "win" : undefined,
    );
  assert.deepEqual(replay, s);
  console.log(n + 1, s.t, attempts);
  if (process.env.ROUTE)
    (await import("node:fs")).writeFileSync(
      process.env.ROUTE + n,
      JSON.stringify(route),
    );
}
for (let n = 0; n < 18; n++) {
  const s = room(n),
    x = s.x;
  for (let i = 0; i < 120; i++) tick(s, {});
  assert.equal(s.x, x);
  const k = x > 480 ? { left: true } : { right: true };
  let outcome;
  for (let i = 0; i < 180 && !outcome; i++) outcome = tick(s, k);
  assert.equal(outcome, "dead");
  assert(s.hit);
}
