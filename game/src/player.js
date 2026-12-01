// Emberfall Vale — the survivor: movement, health, hunger, inventory.
// One job: own the player state and update it every tick.
import { CONFIG } from './config.js';

export function createPlayer(x, y) {
  return {
    x,
    y,
    vx: 0,
    vy: 0,
    facing: 1,
    health: CONFIG.maxHealth,
    hunger: CONFIG.maxHunger,
    wood: 0,
    stone: 0,
    berry: 0,
    walkPhase: 0,
    moving: false,
    nearFire: false,
    nearShelter: false,
    alive: true,
    daysSurvived: 1,
  };
}

export function movePlayer(player, input, dt) {
  let dx = 0;
  let dy = 0;
  if (input.left) dx -= 1;
  if (input.right) dx += 1;
  if (input.up) dy -= 1;
  if (input.down) dy += 1;
  const length = Math.hypot(dx, dy);
  player.moving = length > 0;
  if (length > 0) {
    dx /= length;
    dy /= length;
    player.x += dx * CONFIG.playerSpeed * dt;
    player.y += dy * CONFIG.playerSpeed * dt;
    player.facing = dx !== 0 ? Math.sign(dx) : player.facing;
    player.walkPhase += dt * 10;
  }
  player.x = Math.max(24, Math.min(CONFIG.worldWidth - 24, player.x));
  player.y = Math.max(24, Math.min(CONFIG.worldHeight - 24, player.y));
}

export function drainHungerAndHealth(player, dt) {
  if (!player.alive) return;
  player.hunger = Math.max(0, player.hunger - CONFIG.hungerDrainPerSecond * dt);
  if (player.hunger <= 0) {
    player.health = Math.max(0, player.health - CONFIG.starveDamagePerSecond * dt);
  }
  if (player.nearFire) {
    player.health = Math.min(CONFIG.maxHealth, player.health + CONFIG.campfireHealPerSecond * dt);
  }
  if (player.health <= 0) player.alive = false;
}

export function eatBerry(player) {
  if (player.berry <= 0 || !player.alive) return false;
  player.berry -= 1;
  player.hunger = Math.min(CONFIG.maxHunger, player.hunger + CONFIG.berryHungerRestore);
  player.health = Math.min(CONFIG.maxHealth, player.health + CONFIG.berryHealthRestore);
  return true;
}

export function addLoot(player, kind) {
  if (kind === 'tree') player.wood += 2;
  if (kind === 'rock') player.stone += 2;
  if (kind === 'bush') player.berry += 1;
}
