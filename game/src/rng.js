// Seeded randomness for Emberfall. Every shuffle, map, encounter and reward in a run
// draws from one mulberry32 stream, so a seed always replays the same climb and the
// screenshot scenes are the same frame every time.

/** A small fast PRNG: same seed, same stream, on every machine. */
export function makeRng(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Integer in [low, high], both ends included. */
export function randInt(rng, low, high) {
  return low + Math.floor(rng() * (high - low + 1));
}

/** One element of `list`, chosen by the stream. */
export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

/** A shuffled copy of `list`; the original is left alone. */
export function shuffled(rng, list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const held = copy[i];
    copy[i] = copy[j];
    copy[j] = held;
  }
  return copy;
}

/** `count` distinct elements of `list`, in stream order. */
export function sample(rng, list, count) {
  return shuffled(rng, list).slice(0, Math.min(count, list.length));
}

/** True with probability `chance` (0..1). */
export function roll(rng, chance) {
  return rng() < chance;
}
