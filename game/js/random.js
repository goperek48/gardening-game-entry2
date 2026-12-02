// random.js — deterministic RNG for Kebun Lestari. No Math.random anywhere
// in game logic: every roll comes from a seeded mulberry32 stream stored in
// state, so the same seed + same actions always replay the same garden.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Roll helpers that read from a stream function.
export function rollInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}
export function rollPick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}
export function rollChance(rng, p) {
  return rng() < p;
}
// Deterministic id from a counter (never Date.now).
export function nextId(state) {
  state._idc = (state._idc || 0) + 1;
  return state._idc;
}
