// Senja Antariksa — Newtonian ship flight. One job: thrust, drift and bumps, so
// the ship keeps gliding after the keys go quiet.
import { SHIP_DRAG, SHIP_MAX_SPEED, SHIP_RADIUS, SHIP_THRUST, WORLD_H, WORLD_W } from './config.js';

/** Add thrust acceleration in the pressed direction and point the nose that way. */
export function applyThrust(ship, dir, dt) {
  const len = Math.hypot(dir.x, dir.y) || 1;
  const nx = dir.x / len;
  const ny = dir.y / len;
  ship.vx += nx * SHIP_THRUST * dt;
  ship.vy += ny * SHIP_THRUST * dt;
  ship.angle = Math.atan2(ny, nx);
}

/** Coast, damp slightly, cap speed, and bounce softly off the map's edge. */
export function integrateShip(ship, dt) {
  const damp = Math.max(0, 1 - SHIP_DRAG * dt);
  ship.vx *= damp;
  ship.vy *= damp;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP_MAX_SPEED) {
    ship.vx = (ship.vx / speed) * SHIP_MAX_SPEED;
    ship.vy = (ship.vy / speed) * SHIP_MAX_SPEED;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  if (ship.x < SHIP_RADIUS) { ship.x = SHIP_RADIUS; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > WORLD_W - SHIP_RADIUS) { ship.x = WORLD_W - SHIP_RADIUS; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < SHIP_RADIUS) { ship.y = SHIP_RADIUS; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > WORLD_H - SHIP_RADIUS) { ship.y = WORLD_H - SHIP_RADIUS; ship.vy = -Math.abs(ship.vy) * 0.5; }
}

/**
 * Drift the asteroids and bounce the ship off any it touches.
 * Returns true when a fresh collision happened this step.
 */
export function collideAsteroids(ship, asteroids, dt) {
  let hit = false;
  for (const rock of asteroids) {
    rock.x += rock.vx * dt;
    rock.y += rock.vy * dt;
    rock.angle += rock.spin * dt;
    if (rock.x < rock.radius) { rock.x = rock.radius; rock.vx = Math.abs(rock.vx); }
    if (rock.x > WORLD_W - rock.radius) { rock.x = WORLD_W - rock.radius; rock.vx = -Math.abs(rock.vx); }
    if (rock.y < rock.radius) { rock.y = rock.radius; rock.vy = Math.abs(rock.vy); }
    if (rock.y > WORLD_H - rock.radius) { rock.y = WORLD_H - rock.radius; rock.vy = -Math.abs(rock.vy); }
    const dx = ship.x - rock.x;
    const dy = ship.y - rock.y;
    const d = Math.hypot(dx, dy);
    const min = SHIP_RADIUS + rock.radius * 0.85;
    if (d > 0 && d < min) {
      const nx = dx / d;
      const ny = dy / d;
      ship.x = rock.x + nx * min;
      ship.y = rock.y + ny * min;
      const into = ship.vx * nx + ship.vy * ny;
      if (into < 0) {
        ship.vx -= 1.55 * into * nx;
        ship.vy -= 1.55 * into * ny;
      }
      hit = true;
    }
  }
  return hit;
}
