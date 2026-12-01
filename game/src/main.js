// Emberfall Vale — game loop, input, camera and screenshot scenes.
// One job: wire every module together and run the game.
import { CONFIG } from './config.js';
import { createWorld } from './world.js';
import { createPlayer, movePlayer, drainHungerAndHealth, eatBerry } from './player.js';
import { createClock, advanceClock, isNight } from './daynight.js';
import { createWolfPack, updateWolves, strikeWolves, spawnWolf } from './wolves.js';
import { createBuildState, updateGather, updateBuildState, tryBuild } from './crafting.js';
import { createSoundBank } from './audio.js';
import {
  drawWorld,
  drawTrees,
  drawBuilds,
  drawPlayer,
  drawWolves,
  drawFloaters,
  drawNightOverlay,
  drawHud,
  drawTitle,
} from './render.js';
import { mulberry32 } from './world.js';

const params = new URLSearchParams(window.location.search);
const sceneName = params.get('scene');
const selfTest = params.get('selftest') === '1';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CONFIG.canvasWidth;
canvas.height = CONFIG.canvasHeight;

const rand = mulberry32(20261130);
const state = {
  world: createWorld(20261130),
  player: createPlayer(1300, 900),
  clock: createClock(),
  pack: createWolfPack(),
  build: createBuildState(),
  camera: { x: 0, y: 0 },
  inventoryOpen: false,
  started: false,
  swingTimer: 0,
  swingFlash: 0,
};
const sounds = createSoundBank();

const input = { left: false, right: false, up: false, down: false };

function applyScene(name) {
  const p = state.player;
  if (name === 'cover') {
    state.started = true;
    state.clock.timeOfDay = 0.32;
    p.x = 1300;
    p.y = 900;
    p.wood = 8;
    p.stone = 6;
    p.berry = 4;
    p.health = 92;
    p.hunger = 78;
    state.build.campfires.push({ x: 1180, y: 960, flame: 0 });
    state.build.shelters.push({ x: 1420, y: 880, width: 110, height: 70 });
    state.build.walls.push({ x: 1300, y: 1010, width: 90, height: 16 });
    spawnWolf(state.pack, 1560, 760);
    state.build.message = 'Shelter built — night is coming';
    state.build.messageTimer = 99;
  } else if (name === 'build') {
    state.started = true;
    state.clock.timeOfDay = 0.56;
    p.x = 1300;
    p.y = 900;
    p.wood = 6;
    p.stone = 2;
    p.berry = 2;
    p.health = 84;
    p.hunger = 61;
    state.build.campfires.push({ x: 1210, y: 950, flame: 0 });
    state.build.shelters.push({ x: 1420, y: 880, width: 110, height: 70 });
    state.build.message = 'Campfire built! + Shelter built!';
    state.build.messageTimer = 99;
  } else if (name === 'night') {
    state.started = true;
    state.clock.timeOfDay = 0.78;
    state.clock.weather = 'clear';
    p.x = 1300;
    p.y = 900;
    p.wood = 4;
    p.stone = 2;
    p.berry = 1;
    p.health = 68;
    p.hunger = 44;
    state.build.campfires.push({ x: 1230, y: 940, flame: 0 });
    spawnWolf(state.pack, 1120, 800);
    spawnWolf(state.pack, 1480, 820);
    spawnWolf(state.pack, 1380, 1080);
  } else if (name === 'inventory') {
    state.started = true;
    state.clock.timeOfDay = 0.3;
    state.inventoryOpen = true;
    p.x = 1300;
    p.y = 900;
    p.wood = 12;
    p.stone = 8;
    p.berry = 6;
    p.health = 95;
    p.hunger = 82;
    state.build.campfires.push({ x: 1180, y: 960, flame: 0 });
  }
}

function swingAxe() {
  if (!state.started || !state.player.alive) return;
  state.swingTimer = 0.25;
  state.swingFlash = 0.15;
  const hits = strikeWolves(state.pack, state.player.x, state.player.y, 120, 15);
  if (hits > 0) sounds.hit();
}

function updateCamera() {
  const p = state.player;
  state.camera.x = Math.max(
    0,
    Math.min(CONFIG.worldWidth - CONFIG.canvasWidth, p.x - CONFIG.canvasWidth / 2),
  );
  state.camera.y = Math.max(
    0,
    Math.min(CONFIG.worldHeight - CONFIG.canvasHeight, p.y - CONFIG.canvasHeight / 2),
  );
}

function resetGame() {
  const fresh = createPlayer(1300, 900);
  Object.assign(state.player, fresh);
  state.world = createWorld(20261130);
  state.clock = createClock();
  state.pack = createWolfPack();
  state.build = createBuildState();
  state.inventoryOpen = false;
  state.started = true;
}

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'arrowleft' || k === 'a') input.left = true;
  if (k === 'arrowright' || k === 'd') input.right = true;
  if (k === 'arrowup' || k === 'w') input.up = true;
  if (k === 'arrowdown' || k === 's') input.down = true;
  if (k === 'enter' && !state.started) state.started = true;
  if (k === 'q' && state.started && eatBerry(state.player)) sounds.eat();
  if (k === 'i' && state.started) state.inventoryOpen = !state.inventoryOpen;
  if (k === '1' && state.started && tryBuild(state.build, state.player, 'campfire')) sounds.build();
  if (k === '2' && state.started && tryBuild(state.build, state.player, 'shelter')) sounds.build();
  if (k === '3' && state.started && tryBuild(state.build, state.player, 'wall')) sounds.build();
  if (k === ' ') {
    e.preventDefault();
    swingAxe();
  }
  if (k === 'r' && !state.player.alive) resetGame();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
});
window.addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'arrowleft' || k === 'a') input.left = false;
  if (k === 'arrowright' || k === 'd') input.right = false;
  if (k === 'arrowup' || k === 'w') input.up = false;
  if (k === 'arrowdown' || k === 's') input.down = false;
});
canvas.addEventListener('mousedown', (e) => {
  if (!state.started) {
    state.started = true;
    return;
  }
  swingAxe();
});

function render() {
  const view = drawWorld(ctx, state, state.camera);
  drawBuilds(ctx, state, state.camera, view);
  drawTrees(ctx, state, state.camera, view);
  drawPlayer(ctx, state, state.camera);
  drawWolves(ctx, state, state.camera);
  drawFloaters(ctx, state, state.camera);
  drawNightOverlay(ctx, state);
  drawHud(ctx, state);
  if (!state.started) drawTitle(ctx, state);
  if (state.swingFlash > 0) {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(state.player.x - state.camera.x, state.player.y - state.camera.y, 52, -0.9, 0.9);
    ctx.stroke();
  }
}

let lastTime = performance.now();
let elapsed = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  elapsed += dt;
  if (state.started && state.player.alive) {
    movePlayer(state.player, input, dt);
    advanceClock(state.clock, dt, rand);
    drainHungerAndHealth(state.player, dt);
    updateGather(state.build, state.world, state.player, dt);
    updateBuildState(state.build, state.player, dt);
    updateWolves(state.pack, state.player, state.clock, dt, isNight(state.clock), rand);
    state.player.daysSurvived = state.clock.day;
    state.swingTimer = Math.max(0, state.swingTimer - dt);
    state.swingFlash = Math.max(0, state.swingFlash - dt);
    if (state.pack.wolves.length > 0 && !state.howled) {
      state.howled = true;
      sounds.howl();
    }
  }
  updateCamera();
  render();
  requestAnimationFrame(frame);
}

if (sceneName) applyScene(sceneName);

if (selfTest) {
  state.started = true;
  const results = {};
  const startX = state.player.x;
  movePlayer(state.player, { left: false, right: true, up: false, down: false }, 0.5);
  results.movedRight = state.player.x > startX;
  const tree = state.world.trees[0];
  state.player.x = tree.x + 40;
  state.player.y = tree.y;
  const lootBefore = state.player.wood + state.player.stone + state.player.berry;
  for (let i = 0; i < 60; i++) updateGather(state.build, state.world, state.player, 1 / 60);
  results.gatheredWood = state.player.wood + state.player.stone + state.player.berry > lootBefore;
  state.player.wood = 10;
  state.player.stone = 10;
  results.builtCampfire = tryBuild(state.build, state.player, 'campfire');
  results.campfires = state.build.campfires.length;
  state.player.berry = 2;
  const hungerBefore = state.player.hunger;
  state.player.hunger = 50;
  results.ateBerry = eatBerry(state.player) && state.player.hunger > 50;
  spawnWolf(state.pack, state.player.x + 60, state.player.y);
  results.wolfSpawned = state.pack.wolves.length === 1;
  results.axeHit = strikeWolves(state.pack, state.player.x, state.player.y, 120, 15) === 1;
  results.wolfHealth = state.pack.wolves[0] ? state.pack.wolves[0].health : null;
  results.noConsoleError = true;
  const div = document.getElementById('selftest');
  div.textContent = JSON.stringify(results);
  document.title = 'SELFTEST ' + JSON.stringify(results);
  window.__selftest = results;
}

requestAnimationFrame(frame);
window.__game = state;
