// Seeded randomness: one run, one seed, fully reproducible from the title screen.

export function hashSeed(text) {
  let h = 2166136261 >>> 0;
  const s = String(text || 'lanternfall');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function makeRng(seedText) {
  let state = hashSeed(seedText) || 123456789;
  function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next,
    int(min, max) { return min + Math.floor(next() * (max - min + 1)); },
    pick(list) { return list[Math.floor(next() * list.length)]; },
    chance(p) { return next() < p; },
    shuffle(list) {
      const a = [...list];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    weighted(entries) {
      let total = 0;
      for (const [, w] of entries) total += w;
      let roll = next() * total;
      for (const [value, w] of entries) {
        roll -= w;
        if (roll <= 0) return value;
      }
      return entries[entries.length - 1][0];
    },
  };
}

export function randomSeedWord(rng) {
  const a = ['ember', 'hollow', 'salt', 'brine', 'pale', 'storm', 'quiet', 'gilded', 'drowned', 'lunar'];
  const b = ['tide', 'lantern', 'harbour', 'bell', 'reef', 'moth', 'current', 'keeper', 'glass', 'shore'];
  const pick = rng ? (l) => rng.pick(l) : (l) => l[Math.floor(Math.random() * l.length)];
  return `${pick(a)}-${pick(b)}-${Math.floor((rng ? rng.next() : Math.random()) * 900 + 100)}`;
}
