let ctx,
  beat = 0;
export function unlock() {
  if (window.AudioContext) {
    ctx ??= new AudioContext();
    ctx.resume();
  }
}
export function tone(f, d = 0.13, v = 0.08) {
  if (!ctx || !v) return;
  let a = ctx.createOscillator(),
    b = ctx.createGain(),
    t = ctx.currentTime;
  a.frequency.value = f;
  a.type = "triangle";
  b.gain.setValueAtTime(v, t);
  b.gain.exponentialRampToValueAtTime(0.0001, t + d);
  a.connect(b).connect(ctx.destination);
  a.start();
  a.stop(t + d);
}
export function music(w) {
  let i = beat++ % 16,
    root = [220, 196, 164.81][w];
  tone(
    root *
      2 ** ([0, 7, 12, 16, 14, 7, 12, 7, -3, 4, 9, 12, 7, 2, 4, 7][i] / 12),
    0.38,
    0.034,
  );
  if (i % 4 === 0) tone(root * (i < 8 ? 0.5 : 0.42), 0.72, 0.06);
}
