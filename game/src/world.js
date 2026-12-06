// Senja Antariksa — the map and the mission state. One job: build a deterministic
// star system from a seed and advance it one fixed step at a time.
import {
  ASTEROID_COUNT, BEACON, FUEL_MAX, HULL_MAX, PLANETS, PLANET_BASES,
  SHIP_RADIUS, STATION, STAR_COUNT, WORLD_H, WORLD_W,
} from './config.js';
import { applyThrust, integrateShip, collideAsteroids } from './ship.js';

export const EVENT_SCAN = 1;
export const EVENT_HARVEST = 2;
export const EVENT_HIT = 4;
export const EVENT_COMPLETE = 8;
export const EVENT_FAILED = 16;

/** mulberry32: small, fast, deterministic — the same seed always maps the same sky. */
export function createRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function jitteredPlanets(random) {
  return PLANETS.map((def, i) => {
    const [bx, by] = PLANET_BASES[i];
    return {
      ...def,
      x: bx + (random() - 0.5) * 160,
      y: by + (random() - 0.5) * 160,
      scanned: false,
      harvested: false,
    };
  });
}

function scatteredAsteroids(random, planets) {
  const rocks = [];
  let guard = 0;
  while (rocks.length < ASTEROID_COUNT && guard < 4000) {
    guard += 1;
    const x = 500 + random() * (WORLD_W - 1000);
    const y = 350 + random() * (WORLD_H - 700);
    const radius = 14 + random() * 26;
    const clearOfPlanets = planets.every((p) => Math.hypot(p.x - x, p.y - y) > p.radius + radius + 130);
    const clearOfStation = Math.hypot(STATION.x - x, STATION.y - y) > 260;
    if (!clearOfPlanets || !clearOfStation) continue;
    rocks.push({
      x, y, radius,
      vx: (random() - 0.5) * 14, vy: (random() - 0.5) * 14,
      spin: (random() - 0.5) * 0.6, angle: random() * Math.PI * 2,
      vertices: Array.from({ length: 8 }, () => 0.72 + random() * 0.45),
    });
  }
  return rocks;
}

function scatteredStars(random) {
  return Array.from({ length: STAR_COUNT }, () => ({
    x: random() * WORLD_W,
    y: random() * WORLD_H,
    layer: 0.25 + random() * 0.6,
    size: 0.6 + random() * 1.7,
    twinkle: random() * Math.PI * 2,
  }));
}

export function createWorld(random) {
  const planets = jitteredPlanets(random);
  const world = {
    seed: 0,
    state: freshState(),
    planets,
    asteroids: scatteredAsteroids(random, planets),
    stars: scatteredStars(random),
  };
  return world;
}

function freshState() {
  return {
    ship: { x: STATION.x + 90, y: STATION.y + 40, vx: 0, vy: 0, angle: -Math.PI / 4, thrusting: false },
    fuel: FUEL_MAX,
    hull: HULL_MAX,
    mineral: 0,
    artefak: 0,
    time: 0,
    surveyed: 0,
    status: 'title', // title | play | complete | failed
    failReason: '',
    log: [],
    scanInfo: null, // { planet, until } — the panel the last scan opened
    beaconReached: false,
    refuelFlash: 0,
  };
}

export function resetWorld(world) {
  world.planets.forEach((p) => { p.scanned = false; p.harvested = false; });
  world.state = freshState();
  world.state.status = 'play';
}

export function addLog(world, text) {
  world.state.log.push(text);
  if (world.state.log.length > 40) world.state.log.shift();
}

/**
 * One fixed step. `thrust` is {x, y} in -1..1 screen directions (WASD/arrows).
 * Returns an event bitmask for sounds and announcements.
 */
export function stepWorld(world, dt, thrust) {
  const s = world.state;
  if (s.status !== 'play') return 0;
  let events = 0;
  s.time += dt;
  if (s.scanInfo && s.time > s.scanInfo.until) s.scanInfo = null;
  if (s.refuelFlash > 0) s.refuelFlash -= dt;

  const thrusting = (thrust.x !== 0 || thrust.y !== 0) && s.fuel > 0;
  s.ship.thrusting = thrusting;
  if (thrusting) {
    applyThrust(s.ship, thrust, dt);
    s.fuel = Math.max(0, s.fuel - 5.5 * dt);
    if (s.fuel <= 0) {
      s.status = 'failed';
      s.failReason = 'Bahan bakar habis — kapal hanyut di kehampaan.';
      addLog(world, '⚠ Bahan bakar habis. Misi gagal.');
      return events | EVENT_FAILED;
    }
  }
  integrateShip(s.ship, dt);

  const hit = collideAsteroids(s.ship, world.asteroids, dt);
  if (hit) {
    s.hull = Math.max(0, s.hull - 12);
    events |= EVENT_HIT;
    addLog(world, `⚠ Tabrakan asteroid! Lambung ${Math.round(s.hull)}%.`);
    if (s.hull <= 0) {
      s.status = 'failed';
      s.failReason = 'Lambung hancur setelah tabrakan asteroid.';
      addLog(world, '⚠ Lambung hancur. Misi gagal.');
      return events | EVENT_FAILED;
    }
  }

  if (!s.beaconReached && Math.hypot(s.ship.x - BEACON.x, s.ship.y - BEACON.y) < 130) {
    s.beaconReached = true;
    addLog(world, '◆ Suar Terjauh tercapai — sinyal pulang menyala.');
    events |= EVENT_SCAN;
  }
  if (s.beaconReached && s.surveyed >= world.planets.length) {
    s.status = 'complete';
    addLog(world, '★ Katalog lengkap — misi selesai!');
    return events | EVENT_COMPLETE;
  }
  return events;
}

/** Distance from the ship to the nearest unscanned planet inside scan range, else null. */
export function nearestScannable(world) {
  const s = world.state;
  let best = null;
  let bestD = Infinity;
  for (const p of world.planets) {
    if (p.scanned) continue;
    const d = Math.hypot(p.x - s.ship.x, p.y - s.ship.y);
    if (d < 460 && d < bestD) { best = p; bestD = d; }
  }
  return best ? { planet: best, distance: bestD } : null;
}

/** Distance from the ship to the nearest planet close enough to harvest, else null. */
export function nearestHarvestable(world) {
  const s = world.state;
  for (const p of world.planets) {
    if (!p.scanned || p.harvested) continue;
    const d = Math.hypot(p.x - s.ship.x, p.y - s.ship.y);
    if (d < p.radius + 90) return { planet: p, distance: d };
  }
  return null;
}

/** True when the ship sits close enough to the home station to refuel. */
export function nearStation(world) {
  const s = world.state;
  return Math.hypot(s.ship.x - STATION.x, s.ship.y - STATION.y) < 110;
}

export { SHIP_RADIUS, STATION, BEACON, WORLD_W, WORLD_H };
