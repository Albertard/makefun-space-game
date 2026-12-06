// Senja Antariksa — scan and harvest. One job: turn a nearby world into a logged
// discovery and its resource into cargo the next decision can spend.
import { FUEL_MAX, FUEL_SCAN_COST } from './config.js';
import { addLog, nearestHarvestable, nearestScannable, nearStation } from './world.js';

/**
 * Scan the nearest unscanned planet in range. Costs a little fuel, reveals the
 * planet's resource, and writes the discovery into the log. Returns the planet
 * scanned, or null when nothing is in range.
 */
export function scanNearest(world) {
  const s = world.state;
  if (s.status !== 'play' || s.fuel < FUEL_SCAN_COST) return null;
  const found = nearestScannable(world);
  if (!found) return null;
  const p = found.planet;
  p.scanned = true;
  s.surveyed += 1;
  s.fuel = Math.max(0, s.fuel - FUEL_SCAN_COST);
  s.scanInfo = { planet: p, until: s.time + 5 };
  const resourceWord = p.resource === 'fuel' ? `${p.amount} bahan bakar`
    : p.resource === 'mineral' ? `${p.amount} mineral`
    : `${p.amount} artefak`;
  addLog(world, `◉ ${p.name} (${p.kind}) — ${p.blurb} Temuan: ${resourceWord}.`);
  return p;
}

/**
 * Harvest a scanned planet the ship is docked beside, or refuel at the station.
 * Returns a short label of what was taken, or null when nothing is in reach.
 */
export function harvestNearest(world) {
  const s = world.state;
  if (s.status !== 'play') return null;
  if (nearStation(world) && s.fuel < FUEL_MAX) {
    s.fuel = FUEL_MAX;
    s.refuelFlash = 1.2;
    addLog(world, '⛽ Stasiun Senja — tangki bahan bakar penuh kembali.');
    return 'refuel';
  }
  const found = nearestHarvestable(world);
  if (!found) return null;
  const p = found.planet;
  p.harvested = true;
  if (p.resource === 'fuel') {
    s.fuel = Math.min(FUEL_MAX, s.fuel + p.amount);
    addLog(world, `⛽ ${p.name}: +${p.amount} bahan bakar disedot dari awan ${p.name}.`);
  } else if (p.resource === 'mineral') {
    s.mineral += p.amount;
    addLog(world, `⛏ ${p.name}: +${p.amount} mineral dimuat ke kargo.`);
  } else {
    s.artefak += p.amount;
    addLog(world, `◆ ${p.name}: +${p.amount} artefak kuno diamankan.`);
  }
  return p.resource;
}
