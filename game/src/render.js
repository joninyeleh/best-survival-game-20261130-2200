// Emberfall Vale — all canvas drawing: world, creatures, HUD.
// One job: turn the game state into one readable 1280x800 picture.
import { CONFIG, BUILD_RECIPES } from './config.js';
import { daylightLevel, isNight, timeLabel } from './daynight.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBar(ctx, x, y, w, h, frac, fill, label, icon) {
  ctx.fillStyle = 'rgba(20,16,10,0.72)';
  roundRect(ctx, x - 6, y - 6, w + 12, h + 12, 8);
  ctx.fill();
  ctx.fillStyle = '#2a2118';
  roundRect(ctx, x, y, w, h, 5);
  ctx.fill();
  ctx.fillStyle = fill;
  if (frac > 0) {
    roundRect(ctx, x, y, Math.max(8, w * frac), h, 5);
    ctx.fill();
  }
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${icon} ${label} ${Math.round(frac * 100)}`, x + 8, y + h / 2 + 1);
}

export function drawWorld(ctx, state, camera) {
  const { world, clock } = state;
  const light = daylightLevel(clock);
  const sky = isNight(clock) ? '#1d2b45' : '#9fd3e8';
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);
  const ground = ctx.createLinearGradient(0, 0, 0, CONFIG.canvasHeight);
  ground.addColorStop(0, isNight(clock) ? '#2c4630' : '#7cbf5e');
  ground.addColorStop(1, isNight(clock) ? '#223826' : '#5da244');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);
  const view = (x, y) => [x - camera.x, y - camera.y];
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(...view(world.pond.x, world.pond.y), world.pond.rx, world.pond.ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = isNight(clock) ? '#1e4a63' : '#4fb3d9';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
  for (const g of world.grass) {
    const [sx, sy] = view(g.x, g.y);
    if (sx < -10 || sx > 1290 || sy < -10 || sy > 810) continue;
    ctx.strokeStyle = isNight(clock) ? '#3a5c3a' : '#4c8f3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + g.lean * 10, sy - 9);
    ctx.stroke();
  }
  for (const f of world.flowers) {
    const [sx, sy] = view(f.x, f.y);
    if (sx < -10 || sx > 1290 || sy < -10 || sy > 810) continue;
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const bush of world.bushes) {
    const [sx, sy] = view(bush.x, bush.y);
    if (sx < -60 || sx > 1340 || sy < -60 || sy > 860) continue;
    ctx.fillStyle = '#2f7a33';
    ctx.beginPath();
    ctx.arc(sx, sy, bush.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3f9e46';
    ctx.beginPath();
    ctx.arc(sx - 8, sy - 6, bush.size * 0.55, 0, Math.PI * 2);
    ctx.fill();
    if (bush.berries > 0) {
      ctx.fillStyle = '#e63946';
      for (let i = 0; i < bush.berries; i++) {
        ctx.beginPath();
        ctx.arc(sx - 10 + i * 10, sy - 4 + (i % 2) * 8, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  for (const rock of world.rocks) {
    const [sx, sy] = view(rock.x, rock.y);
    if (sx < -60 || sx > 1340 || sy < -60 || sy > 860) continue;
    ctx.fillStyle = '#8d99ae';
    ctx.beginPath();
    ctx.ellipse(sx, sy, rock.size, rock.size * 0.7, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#adb5bd';
    ctx.beginPath();
    ctx.ellipse(sx - 5, sy - 5, rock.size * 0.5, rock.size * 0.35, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  return view;
}

export function drawTrees(ctx, state, camera, view) {
  for (const tree of state.world.trees) {
    const [sx, sy] = view(tree.x, tree.y);
    if (sx < -80 || sx > 1360 || sy < -120 || sy > 900) continue;
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(sx - 5, sy - 6, 10, 26);
    if (tree.kind === 'pine') {
      ctx.fillStyle = '#1d5c2e';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(sx, sy - 66 + i * 18);
        ctx.lineTo(sx - 26 + i * 5, sy - 14 + i * 12);
        ctx.lineTo(sx + 26 - i * 5, sy - 14 + i * 12);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      ctx.fillStyle = '#2e7d32';
      ctx.beginPath();
      ctx.arc(sx, sy - 34, tree.size * 0.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#43a047';
      ctx.beginPath();
      ctx.arc(sx - 12, sy - 44, tree.size * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawBuilds(ctx, state, camera, view) {
  const { build } = state;
  for (const shelter of build.shelters) {
    const [sx, sy] = view(shelter.x, shelter.y);
    ctx.fillStyle = '#8d5a2b';
    ctx.beginPath();
    ctx.moveTo(sx - 55, sy + 10);
    ctx.lineTo(sx, sy - 52);
    ctx.lineTo(sx + 55, sy + 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(sx - 55, sy + 10, 110, 8);
    ctx.fillStyle = '#2b1d0e';
    ctx.fillRect(sx - 14, sy - 12, 28, 22);
  }
  for (const wall of build.walls) {
    const [sx, sy] = view(wall.x, wall.y);
    ctx.fillStyle = '#7a4a21';
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(sx - 45 + i * 18, sy - 26, 14, 34);
      ctx.beginPath();
      ctx.moveTo(sx - 45 + i * 18, sy - 26);
      ctx.lineTo(sx - 38 + i * 18, sy - 36);
      ctx.lineTo(sx - 31 + i * 18, sy - 26);
      ctx.closePath();
      ctx.fill();
    }
  }
  for (const fire of build.campfires) {
    const [sx, sy] = view(fire.x, fire.y);
    const glow = ctx.createRadialGradient(sx, sy, 4, sx, sy, CONFIG.campfireLightRadius * 0.55);
    glow.addColorStop(0, 'rgba(255,170,40,0.5)');
    glow.addColorStop(1, 'rgba(255,170,40,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sx, sy, CONFIG.campfireLightRadius * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6b7280';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(sx + Math.cos(a) * 14, sy + Math.sin(a) * 8, 10, 6, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(sx - 16, sy - 4, 32, 6);
    ctx.fillRect(sx - 16, sy + 2, 32, 6);
    const flick = Math.sin(fire.flame) * 5;
    ctx.fillStyle = '#ff7b00';
    ctx.beginPath();
    ctx.moveTo(sx - 12, sy);
    ctx.quadraticCurveTo(sx - 8, sy - 30 - flick, sx, sy - 40 - flick);
    ctx.quadraticCurveTo(sx + 8, sy - 30 - flick, sx + 12, sy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(sx - 6, sy);
    ctx.quadraticCurveTo(sx - 3, sy - 18, sx, sy - 24);
    ctx.quadraticCurveTo(sx + 3, sy - 18, sx + 6, sy);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawPlayer(ctx, state, camera) {
  const { player } = state;
  const sx = player.x - camera.x;
  const sy = player.y - camera.y;
  const bob = player.moving ? Math.sin(player.walkPhase) * 3 : 0;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(sx, sy + 20, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(sx - 9, sy + 2 - bob, 8, 18);
  ctx.fillRect(sx + 1, sy + 2 + bob, 8, 18);
  ctx.fillStyle = '#c0392b';
  roundRect(ctx, sx - 14, sy - 14, 28, 24, 6);
  ctx.fill();
  ctx.fillStyle = '#8d6e63';
  ctx.fillRect(sx - 16, sy - 8, 5, 14);
  ctx.fillRect(sx + 11, sy - 8, 5, 14);
  ctx.fillStyle = '#f1c27d';
  ctx.beginPath();
  ctx.arc(sx, sy - 22, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d4037';
  ctx.beginPath();
  ctx.arc(sx, sy - 26, 11, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#2b2b2b';
  ctx.beginPath();
  ctx.arc(sx - 4 + player.facing * 2, sy - 22, 1.8, 0, Math.PI * 2);
  ctx.arc(sx + 4 + player.facing * 2, sy - 22, 1.8, 0, Math.PI * 2);
  ctx.fill();
  if (state.build.gatherTarget && state.build.gatherProgress > 0) {
    ctx.fillStyle = 'rgba(20,16,10,0.8)';
    roundRect(ctx, sx - 26, sy - 58, 52, 8, 4);
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    roundRect(ctx, sx - 24, sy - 56, 48 * state.build.gatherProgress, 4, 2);
    ctx.fill();
  }
}

export function drawWolves(ctx, state, camera) {
  for (const wolf of state.pack.wolves) {
    const sx = wolf.x - camera.x;
    const sy = wolf.y - camera.y;
    if (sx < -80 || sx > 1360 || sy < -80 || sy > 880) continue;
    const wag = Math.sin(wolf.phase) * 4;
    ctx.fillStyle = wolf.flash > 0 ? '#ffdddd' : '#5a5a66';
    ctx.beginPath();
    ctx.ellipse(sx, sy, 26, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(sx + 20, sy - 8);
    ctx.lineTo(sx + 34, sy - 4);
    ctx.lineTo(sx + 20, sy + 2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(sx - 20, sy - 6);
    ctx.lineTo(sx - 34, sy - 14 + wag);
    ctx.lineTo(sx - 30, sy - 2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(sx + 16, sy - 12);
    ctx.lineTo(sx + 12, sy - 24);
    ctx.lineTo(sx + 22, sy - 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ff3b30';
    ctx.beginPath();
    ctx.arc(sx + 24, sy - 8, 2.6, 0, Math.PI * 2);
    ctx.fill();
    if (wolf.lunge > 0) {
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('SNAP!', sx, sy - 34);
    }
  }
}

export function drawFloaters(ctx, state, camera) {
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  for (const f of state.build.floaters) {
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x - camera.x, f.y - camera.y);
  }
  ctx.globalAlpha = 1;
}

export function drawNightOverlay(ctx, state) {
  const light = daylightLevel(state.clock);
  if (light < 0.98) {
    ctx.fillStyle = `rgba(8,12,38,${(1 - light) * 0.62})`;
    ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);
    for (const fire of state.build.campfires) {
      const sx = fire.x - state.camera.x;
      const sy = fire.y - state.camera.y;
      const glow = ctx.createRadialGradient(sx, sy, 10, sx, sy, CONFIG.campfireLightRadius);
      glow.addColorStop(0, 'rgba(255,180,60,0.28)');
      glow.addColorStop(1, 'rgba(255,180,60,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx, sy, CONFIG.campfireLightRadius, 0, Math.PI * 2);
      ctx.fill();
    }
    const px = state.player.x - state.camera.x;
    const py = state.player.y - state.camera.y;
    const lamp = ctx.createRadialGradient(px, py, 10, px, py, 130);
    lamp.addColorStop(0, 'rgba(255,220,150,0.16)');
    lamp.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = lamp;
    ctx.beginPath();
    ctx.arc(px, py, 130, 0, Math.PI * 2);
    ctx.fill();
  }
  if (state.clock.weather === 'rain') {
    ctx.strokeStyle = 'rgba(180,200,255,0.5)';
    ctx.lineWidth = 1.5;
    for (const drop of state.clock.rainDrops) {
      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x - 4, drop.y + 16);
      ctx.stroke();
    }
  }
}

export function drawHud(ctx, state) {
  const { player, clock } = state;
  ctx.fillStyle = 'rgba(20,16,10,0.66)';
  roundRect(ctx, 12, 10, 470, 96, 12);
  ctx.fill();
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('EMBERFALL VALE', 26, 38);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = isNight(clock) ? '#9db8ff' : '#ffd166';
  const moon = isNight(clock) ? '☾' : '☀';
  ctx.fillText(`${moon} ${timeLabel(clock)}${clock.weather === 'rain' ? '  •  Rain' : ''}`, 26, 60);
  drawBar(ctx, 26, 70, 200, 18, player.health / CONFIG.maxHealth, '#e63946', 'Health', '♥');
  drawBar(ctx, 250, 70, 200, 18, player.hunger / CONFIG.maxHunger, '#f4a259', 'Hunger', '◆');
  ctx.fillStyle = 'rgba(20,16,10,0.66)';
  roundRect(ctx, CONFIG.canvasWidth - 190, 10, 178, 96, 12);
  ctx.fill();
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(`Day ${clock.day}`, CONFIG.canvasWidth - 176, 38);
  ctx.font = '15px Georgia, serif';
  ctx.fillText(`Wolves near: ${state.pack.wolves.length}`, CONFIG.canvasWidth - 176, 60);
  ctx.fillText(player.nearFire ? 'Warm by the fire' : player.nearShelter ? 'Sheltered' : 'In the wild', CONFIG.canvasWidth - 176, 82);
  drawInventory(ctx, state, false);
  if (state.build.messageTimer > 0) {
    ctx.fillStyle = 'rgba(20,16,10,0.75)';
    const w = ctx.measureText(state.build.message).width + 28;
    roundRect(ctx, (CONFIG.canvasWidth - w) / 2, 116, w, 34, 10);
    ctx.fill();
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.build.message, CONFIG.canvasWidth / 2, 139);
  }
  if (state.inventoryOpen) drawInventoryPanel(ctx, state);
  if (!player.alive) {
    ctx.fillStyle = 'rgba(10,0,0,0.72)';
    ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);
    ctx.fillStyle = '#ff6b6b';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('YOU DID NOT SURVIVE', CONFIG.canvasWidth / 2, 360);
    ctx.fillStyle = '#fff8e7';
    ctx.font = '22px Georgia, serif';
    ctx.fillText(`The vale kept you for ${clock.day} day${clock.day > 1 ? 's' : ''}. Press R to try again.`, CONFIG.canvasWidth / 2, 410);
  }
}

export function drawInventory(ctx, state, big) {
  const { player } = state;
  const slots = [
    { icon: '●', color: '#c89b6a', name: 'Wood', count: player.wood },
    { icon: '●', color: '#adb5bd', name: 'Stone', count: player.stone },
    { icon: '●', color: '#e63946', name: 'Berry', count: player.berry },
  ];
  const builds = [
    { key: '1', name: 'Campfire', cost: `${BUILD_RECIPES.campfire.wood} wood · ${BUILD_RECIPES.campfire.stone} stone` },
    { key: '2', name: 'Shelter', cost: `${BUILD_RECIPES.shelter.wood} wood · ${BUILD_RECIPES.shelter.stone} stone` },
    { key: '3', name: 'Wall', cost: `${BUILD_RECIPES.wall.wood} wood` },
  ];
  const y = CONFIG.canvasHeight - 100;
  ctx.fillStyle = 'rgba(20,16,10,0.66)';
  roundRect(ctx, 12, y, 560, 88, 12);
  ctx.fill();
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY  (I: details   Q: eat berry)', 26, y + 18);
  slots.forEach((slot, i) => {
    const x = 26 + i * 110;
    ctx.fillStyle = 'rgba(255,248,231,0.12)';
    roundRect(ctx, x, y + 26, 100, 40, 8);
    ctx.fill();
    ctx.fillStyle = slot.color;
    ctx.font = '20px Georgia, serif';
    ctx.fillText(slot.icon, x + 8, y + 55);
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(`${slot.count} ${slot.name}`, x + 38, y + 54);
  });
  ctx.fillStyle = 'rgba(20,16,10,0.66)';
  roundRect(ctx, 584, y, 420, 88, 12);
  ctx.fill();
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('BUILD  (stand still, press key)', 598, y + 18);
  builds.forEach((b, i) => {
    const x = 598 + i * 138;
    ctx.fillStyle = 'rgba(255,248,231,0.12)';
    roundRect(ctx, x, y + 26, 128, 40, 8);
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(`[${b.key}] ${b.name}`, x + 8, y + 44);
    ctx.fillStyle = '#fff8e7';
    ctx.font = '13px Georgia, serif';
    ctx.fillText(b.cost, x + 8, y + 60);
  });
  ctx.fillStyle = 'rgba(20,16,10,0.66)';
  roundRect(ctx, 1016, y, 252, 88, 12);
  ctx.fill();
  ctx.fillStyle = '#ffe9b8';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Move: WASD / Arrows', 1030, y + 24);
  ctx.fillText('Gather: walk close to a tree,', 1030, y + 44);
  ctx.fillText('rock or berry bush — auto.', 1030, y + 62);
  ctx.fillText('Click / Space: swing axe', 1030, y + 78);
}

function drawInventoryPanel(ctx, state) {
  const { player } = state;
  const w = 460;
  const h = 300;
  const x = (CONFIG.canvasWidth - w) / 2;
  const y = (CONFIG.canvasHeight - h) / 2 - 40;
  ctx.fillStyle = 'rgba(20,16,10,0.88)';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 14);
  ctx.stroke();
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('BACKPACK', CONFIG.canvasWidth / 2, y + 42);
  ctx.font = '17px Georgia, serif';
  ctx.textAlign = 'left';
  const rows = [
    ['Wood', `${player.wood}`, 'Chopped from pine & oak. Burns in a campfire.'],
    ['Stone', `${player.stone}`, 'Cracked from grey boulders. Holds a fire ring.'],
    ['Berry', `${player.berry}`, 'Picked from bushes. Press Q to eat: +26 hunger.'],
  ];
  rows.forEach((row, i) => {
    const ry = y + 78 + i * 56;
    ctx.fillStyle = '#fff8e7';
    ctx.fillText(row[0], x + 26, ry);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText(`× ${row[1]}`, x + 170, ry);
    ctx.fillStyle = '#d8cdb4';
    ctx.font = '14px Georgia, serif';
    ctx.fillText(row[2], x + 26, ry + 22);
  });
  ctx.fillStyle = '#9dff9d';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Tip: a campfire heals you at night. A shelter keeps wolves wary.', x + 26, y + h - 24);
  ctx.textAlign = 'left';
}

export function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(10,14,8,0.55)';
  ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 72px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('EMBERFALL VALE', CONFIG.canvasWidth / 2, 300);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText('Gather by day. Build before dark. Survive the wolves.', CONFIG.canvasWidth / 2, 350);
  ctx.fillStyle = '#fff8e7';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('WASD move  •  walk close to trees, rocks & bushes to gather', CONFIG.canvasWidth / 2, 430);
  ctx.fillText('1 campfire  •  2 shelter  •  3 palisade wall  •  Q eat a berry  •  I backpack', CONFIG.canvasWidth / 2, 462);
  ctx.fillText('Click or Space swings your axe at wolves. Firelight heals. Hunger kills.', CONFIG.canvasWidth / 2, 494);
  ctx.fillStyle = '#9dff9d';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('Press ENTER or click to begin', CONFIG.canvasWidth / 2, 560);
  ctx.textAlign = 'left';
}
