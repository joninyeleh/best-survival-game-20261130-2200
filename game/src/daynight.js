// Emberfall Vale — the day/night cycle and weather.
// One job: track the clock, decide daylight, and roll the weather.
import { CONFIG } from './config.js';

export function createClock() {
  return {
    timeOfDay: 0.18,
    day: 1,
    weather: 'clear',
    weatherTimer: 40,
    rainDrops: [],
  };
}

export function advanceClock(clock, dt, rand) {
  clock.timeOfDay += dt / CONFIG.dayLengthSeconds;
  if (clock.timeOfDay >= 1) {
    clock.timeOfDay -= 1;
    clock.day += 1;
  }
  clock.weatherTimer -= dt;
  if (clock.weatherTimer <= 0) {
    clock.weather = rand() < 0.3 ? 'rain' : 'clear';
    clock.weatherTimer = 35 + rand() * 40;
  }
  if (clock.weather === 'rain') {
    for (let i = 0; i < 3; i++) {
      clock.rainDrops.push({ x: rand() * 1280, y: -10, speed: 520 + rand() * 200 });
    }
  }
  for (const drop of clock.rainDrops) drop.y += drop.speed * dt;
  clock.rainDrops = clock.rainDrops.filter((d) => d.y < 820);
}

export function isNight(clock) {
  return clock.timeOfDay < 0.08 || clock.timeOfDay > 0.62;
}

export function daylightLevel(clock) {
  const t = clock.timeOfDay;
  if (t < 0.05) return 0.12;
  if (t < 0.12) return 0.12 + ((t - 0.05) / 0.07) * 0.88;
  if (t < 0.55) return 1;
  if (t < 0.68) return 1 - ((t - 0.55) / 0.13) * 0.88;
  return 0.12;
}

export function timeLabel(clock) {
  const hour = Math.floor(((clock.timeOfDay * 24 + 6) % 24));
  const minute = Math.floor((((clock.timeOfDay * 24 + 6) % 1) * 60));
  const phase = isNight(clock) ? 'Night' : 'Day';
  return `${phase} ${clock.day} — ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}
