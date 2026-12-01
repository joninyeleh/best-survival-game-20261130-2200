// Emberfall Vale — gathering and building.
// One job: turn nearby resources into inventory, and inventory into
// campfires, shelters and palisade walls placed in the world.
import { BUILD_RECIPES, CONFIG } from './config.js';
import { addLoot } from './player.js';
import { nearestResource as findNearest, removeResource as takeResource } from './world.js';

export function createBuildState() {
  return {
    campfires: [],
    shelters: [],
    walls: [],
    gatherTarget: null,
    gatherProgress: 0,
    floaters: [],
    message: '',
    messageTimer: 0,
  };
}

export function addFloater(build, x, y, text, color) {
  build.floaters.push({ x, y, text, color, life: 1.2 });
}

export function updateGather(build, world, player, dt) {
  const target = findNearest(world, player.x, player.y, CONFIG.gatherRadius);
  build.gatherTarget = target;
  if (!target) {
    build.gatherProgress = 0;
    return;
  }
  build.gatherProgress += dt / CONFIG.gatherSeconds;
  if (build.gatherProgress >= 1) {
    build.gatherProgress = 0;
    takeResource(world, target);
    addLoot(player, target.kind);
    const label = target.kind === 'tree' ? '+2 Wood' : target.kind === 'rock' ? '+2 Stone' : '+1 Berry';
    addFloater(build, target.item.x, target.item.y - 30, label, '#ffe08a');
  }
}

export function canAfford(player, recipe) {
  return player.wood >= recipe.wood && player.stone >= recipe.stone;
}

export function tryBuild(build, player, kind) {
  const recipe = BUILD_RECIPES[kind];
  if (!recipe) return false;
  if (!canAfford(player, recipe)) {
    build.message = `Need ${recipe.wood} wood, ${recipe.stone} stone for ${recipe.label}`;
    build.messageTimer = 2.5;
    return false;
  }
  player.wood -= recipe.wood;
  player.stone -= recipe.stone;
  const spot = { x: player.x + player.facing * 70, y: player.y + 26 };
  if (kind === 'campfire') build.campfires.push({ ...spot, flame: 0 });
  if (kind === 'shelter') build.shelters.push({ ...spot, width: 110, height: 70 });
  if (kind === 'wall') build.walls.push({ ...spot, width: 90, height: 16 });
  build.message = `${recipe.label} built!`;
  build.messageTimer = 2.5;
  addFloater(build, spot.x, spot.y - 40, `${recipe.label} built`, '#9dff9d');
  return true;
}

export function updateBuildState(build, player, dt) {
  for (const fire of build.campfires) fire.flame += dt * 9;
  for (const floater of build.floaters) {
    floater.y -= 34 * dt;
    floater.life -= dt;
  }
  build.floaters = build.floaters.filter((f) => f.life > 0);
  build.messageTimer = Math.max(0, build.messageTimer - dt);
  player.nearFire = build.campfires.some(
    (f) => Math.hypot(f.x - player.x, f.y - player.y) < 150,
  );
  player.nearShelter = build.shelters.some(
    (s) => Math.abs(s.x - player.x) < 90 && Math.abs(s.y - player.y) < 70,
  );
}
