import { room, tick, X, Y } from "../src/game.js";
import assert from "node:assert/strict";
for (let n = 0; n < 18; n++) {
  let s = room(n),
    result,
    route = [];
  function step(k) {
    route.push(k);
    result = tick(s, k);
    if (result === "dead" || s.t > 5000)
      throw Error(JSON.stringify([n, s.x, s.y, s.t]));
  }
  for (let i = 0; i < 60; i++) step({});
  assert.equal(s.v, 0);
  function walk(c) {
    let x = X(c),
      y = Y(c);
    for (let i = 0; i < 400; i++) {
      let dx = x - s.x,
        d = Math.sign(dx);
      if (Math.abs(dx) < 9 && s.ground && s.y === y) {
        for (let j = 0; j < 5; j++) step({});
        return;
      }
      let jump =
        s.ground &&
        (s.traps.some((t) => Y(t) === y && Math.abs(X(t) - s.x - 80 * d) < 3) ||
          !s.floors.some(
            ([a, b, h]) => h === y && s.x + 46 * d >= a && s.x + 46 * d <= b,
          ));
      step({ jump, hold: true, left: dx < -8, right: dx > 8 });
    }
    throw Error([n, c, s.x, s.y]);
  }
  for (let c of [s.key, s.lever, s.exit]) {
    if (c == null) continue;
    while (s.y !== Y(c)) {
      let up = s.y > Y(c),
        l = s.ladders.find((l) => Y(l) === s.y + (up ? 0 : 155));
      walk(up ? l : l + 10);
      for (let i = 0; i < 52; i++) step({ up, down: !up });
    }
    walk(c);
    step({ up: true });
  }
  assert.equal(result, "win");
  console.log(n + 1, s.t);
  if (n === 0 && process.env.ROUTE)
    (await import("node:fs")).writeFileSync(
      process.env.ROUTE,
      JSON.stringify(route),
    );
}
