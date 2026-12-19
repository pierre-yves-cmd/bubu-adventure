// Run with Playwright and a local server. Pass the game directory URL as argument.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
  });
  try {
    const p = await browser.newPage();
    await p.addInitScript(() => {
      window.requestAnimationFrame = (f) => (window.run = f);
      window.frameNumber = 0;
    });
    await p.route("**/src/main.js", async (route) => {
      const response = await route.fetch();
      await route.fulfill({
        response,
        body:
          (await response.text()) +
          "\nwindow.inspect=()=>({x:s.x,y:s.y,v:s.v,duck:s.duck,state});",
      });
    });
    const step = (n) =>
      p.evaluate((n) => {
        while (n--) window.run((++window.frameNumber * 1000) / 60 + 0.01);
        return window.inspect();
      }, n);
    const k = p.keyboard;
    for (const d of ["ArrowLeft", "ArrowRight"]) {
      const other = d === "ArrowLeft" ? "ArrowRight" : "ArrowLeft",
        sign = d === "ArrowLeft" ? -1 : 1;
      await p.goto(process.argv[2] || "http://localhost:8000/");
      await p.locator("[data-a=start]").click();
      await k.down(d);
      await k.down("ArrowDown");
      let s = await step(6);
      assert(s.duck && s.v === 2 * sign);
      await k.up("ArrowDown");
      await k.press("r");
      await step(36);
      await k.down("Space");
      s = await step(6);
      assert(s.y < 490 && s.v === 4 * sign);
      await k.up(d);
      await k.down(other);
      s = await step(9);
      assert(s.y < 490 && s.v === -4 * sign);
      await k.press("r");
      await k.up(other);
      s = await step(40);
      assert(s.x === 90 && s.y === 490);
      await k.up("Space");
    }
    await k.down("ArrowRight");
    let s = await step(1);
    for (let i = 0; i < 80 && s.state === "play"; i++) s = await step(1);
    assert.equal(s.state, "dead");
    await step(36);
    await k.down("Space");
    s = await step(8);
    assert(s.x > 90 && s.y < 490);
    console.log("Keyboard checks passed");
  } finally {
    await browser.close();
  }
})();
