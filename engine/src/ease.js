// Easing library. Every function maps [0,1] -> [0,1] (back/elastic overshoot by design) and is pure.
const c1 = 1.70158, c3 = c1 + 1, c4 = (2 * Math.PI) / 3;
export const ease = {
  linear: x => x,
  hold: x => (x >= 1 ? 1 : 0),
  inSine: x => 1 - Math.cos((x * Math.PI) / 2),
  outSine: x => Math.sin((x * Math.PI) / 2),
  inOutSine: x => -(Math.cos(Math.PI * x) - 1) / 2,
  inCubic: x => x ** 3,
  outCubic: x => 1 - (1 - x) ** 3,
  inOutCubic: x => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2),
  outQuint: x => 1 - (1 - x) ** 5,
  inOutQuint: x => (x < 0.5 ? 16 * x ** 5 : 1 - (-2 * x + 2) ** 5 / 2),
  inBack: x => c3 * x ** 3 - c1 * x ** 2,
  outBack: x => 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2,
  outElastic: x => (x === 0 ? 0 : x === 1 ? 1 : 2 ** (-10 * x) * Math.sin((x * 10 - 0.75) * c4) + 1),
};
export const clamp01 = x => (x < 0 ? 0 : x > 1 ? 1 : x);
