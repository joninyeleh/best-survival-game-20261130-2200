// Emberfall Vale — the night threat: grey wolves.
// One job: spawn wolves after dark, hunt the player, and take hits.
import { CONFIG } from './config.js';

export function createWolfPack() {
  return { wolves: [], spawnTimer: 6, howlTimer: 0 };
}

export function spawnWolf(pack, x, y) {
  pack.wolves.push({
    x,
    y,
    health: 30,
    attackTimer: 0,
    lunge: 0,
    phase: Math.random() * Math.PI * 2,
    flash: 0,
  });
}

export function updateWolves(pack, player, clock, dt, isNightNow, rand) {
  if (isNightNow) {
    pack.spawnTimer -= dt;
    if (pack.spawnTimer <= 0 && pack.wolves.length < 3 + Math.floor(clock.day / 2)) {
      const angle = rand() * Math.PI * 2;
      spawnWolf(pack, player.x + Math.cos(angle) * 520, player.y + Math.sin(angle) * 380);
      pack.spawnTimer = 9 + rand() * 6;
    }
  }
  for (const wolf of pack.wolves) {
    const dx = player.x - wolf.x;
    const dy = player.y - wolf.y;
    const dist = Math.hypot(dx, dy) || 1;
    const speed = CONFIG.wolfSpeed * (isNightNow ? 1 : 0.55);
    wolf.x += (dx / dist) * speed * dt;
    wolf.y += (dy / dist) * speed * dt;
    wolf.phase += dt * 8;
    wolf.attackTimer -= dt;
    wolf.flash = Math.max(0, wolf.flash - dt * 4);
    if (dist < CONFIG.wolfAttackRange && wolf.attackTimer <= 0 && player.alive) {
      player.health = Math.max(0, player.health - CONFIG.wolfAttackDamage);
      wolf.attackTimer = CONFIG.wolfAttackCooldownSeconds;
      wolf.lunge = 0.25;
      if (player.health <= 0) player.alive = false;
    }
    wolf.lunge = Math.max(0, wolf.lunge - dt);
  }
  pack.wolves = pack.wolves.filter((w) => w.health > 0);
}

export function strikeWolves(pack, x, y, range, damage) {
  let hits = 0;
  for (const wolf of pack.wolves) {
    if (Math.hypot(wolf.x - x, wolf.y - y) < range) {
      wolf.health -= damage;
      wolf.flash = 1;
      hits += 1;
    }
  }
  return hits;
}
