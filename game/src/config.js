// Emberfall Vale — shared tuning constants for the whole game.
// One job: every number the other modules agree on lives here.
export const CONFIG = {
  canvasWidth: 1280,
  canvasHeight: 800,
  worldWidth: 2600,
  worldHeight: 1800,
  dayLengthSeconds: 100,
  playerRadius: 18,
  playerSpeed: 230,
  gatherRadius: 90,
  gatherSeconds: 0.9,
  wolfSpeed: 150,
  wolfAttackRange: 46,
  wolfAttackDamage: 8,
  wolfAttackCooldownSeconds: 1.1,
  maxHealth: 100,
  maxHunger: 100,
  hungerDrainPerSecond: 0.55,
  starveDamagePerSecond: 2.0,
  campfireHealPerSecond: 3.0,
  campfireLightRadius: 260,
  berryHungerRestore: 26,
  berryHealthRestore: 6,
};

export const BUILD_RECIPES = {
  campfire: { wood: 3, stone: 2, label: 'Campfire', key: '1' },
  shelter: { wood: 6, stone: 2, label: 'Shelter', key: '2' },
  wall: { wood: 4, stone: 0, label: 'Palisade Wall', key: '3' },
};

export const RESOURCE_NAMES = { wood: 'Wood', stone: 'Stone', berry: 'Berry' };
