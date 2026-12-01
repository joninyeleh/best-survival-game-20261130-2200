// Emberfall Vale — deterministic randomness and world generation.
// One job: build the valley (trees, rocks, berry bushes, pond, grass)
// from a fixed seed so every load draws the same world.
import { CONFIG } from './config.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createWorld(seed = 20261130) {
  const rand = mulberry32(seed);
  const trees = [];
  const rocks = [];
  const bushes = [];
  const grass = [];
  const flowers = [];
  for (let i = 0; i < 150; i++) {
    trees.push({
      x: 60 + rand() * (CONFIG.worldWidth - 120),
      y: 60 + rand() * (CONFIG.worldHeight - 120),
      size: 26 + rand() * 22,
      kind: rand() < 0.6 ? 'pine' : 'oak',
      sway: rand() * Math.PI * 2,
    });
  }
  for (let i = 0; i < 46; i++) {
    rocks.push({
      x: 60 + rand() * (CONFIG.worldWidth - 120),
      y: 60 + rand() * (CONFIG.worldHeight - 120),
      size: 16 + rand() * 18,
    });
  }
  for (let i = 0; i < 34; i++) {
    bushes.push({
      x: 80 + rand() * (CONFIG.worldWidth - 160),
      y: 80 + rand() * (CONFIG.worldHeight - 160),
      berries: 3,
      size: 20 + rand() * 8,
    });
  }
  for (let i = 0; i < 420; i++) {
    grass.push({
      x: rand() * CONFIG.worldWidth,
      y: rand() * CONFIG.worldHeight,
      lean: (rand() - 0.5) * 0.6,
    });
  }
  for (let i = 0; i < 90; i++) {
    flowers.push({
      x: rand() * CONFIG.worldWidth,
      y: rand() * CONFIG.worldHeight,
      color: ['#ff8fb3', '#ffd166', '#c77dff', '#ffffff'][Math.floor(rand() * 4)],
    });
  }
  return {
    seed,
    trees,
    rocks,
    bushes,
    grass,
    flowers,
    pond: { x: 2050, y: 420, rx: 220, ry: 130 },
    clearing: { x: 1300, y: 900, r: 320 },
  };
}

export function nearestResource(world, x, y, maxDistance) {
  let best = null;
  let bestDistance = maxDistance;
  const consider = (list, kind) => {
    for (const item of list) {
      const dx = item.x - x;
      const dy = item.y - y;
      const d = Math.hypot(dx, dy);
      if (d < bestDistance) {
        bestDistance = d;
        best = { kind, item, distance: d };
      }
    }
  };
  consider(world.trees, 'tree');
  consider(world.rocks, 'rock');
  consider(world.bushes.filter((b) => b.berries > 0), 'bush');
  return best;
}

export function removeResource(world, target) {
  if (target.kind === 'tree') world.trees = world.trees.filter((t) => t !== target.item);
  if (target.kind === 'rock') world.rocks = world.rocks.filter((r) => r !== target.item);
  if (target.kind === 'bush') target.item.berries -= 1;
}
