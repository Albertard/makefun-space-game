// Senja Antariksa — deterministic screenshot scenes. One job: stage one fixed
// mission state per ?shot= name so a screenshot is the same every run.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/**
 * Stage `name` on the world and return { screen } for the renderer.
 * start: title over the home station. play: mid-mission beside a planet with a
 * scan panel and a log. end: the completed catalogue. map: a long route across
 * the system with a full log.
 */
export function stageShot(name, world) {
  const s = world.state;
  const [first, second, third, fourth, fifth] = world.planets;
  if (name === 'start') {
    s.status = 'title';
    s.ship.x = 410;
    s.ship.y = 340;
    s.ship.vx = 0;
    s.ship.vy = 0;
    s.ship.angle = -Math.PI / 4;
    return { screen: SCREEN_TITLE };
  }
  if (name === 'play') {
    s.status = 'play';
    s.time = 187;
    s.fuel = 62;
    s.hull = 88;
    s.mineral = 40;
    s.artefak = 2;
    for (const p of [first, second, third]) {
      p.scanned = true;
    }
    first.harvested = true;
    s.surveyed = 3;
    s.ship.x = first.x + first.radius + 110;
    s.ship.y = first.y - 40;
    s.ship.vx = 60;
    s.ship.vy = -25;
    s.ship.angle = Math.atan2(-25, 60);
    s.ship.thrusting = true;
    s.scanInfo = { planet: second, until: 9999 };
    s.log = [
      '◉ Arunika (Batu) — Dataran basal retak, kaya bijih besi. Temuan: 40 mineral.',
      '⛏ Arunika: +40 mineral dimuat ke kargo.',
      '◉ Senja Biru (Samudra) — Laut tenang menyimpan reruntuhan kuno. Temuan: 2 artefak.',
      '◆ Senja Biru: +2 artefak kuno diamankan.',
      '◉ Kala (Gas) — Awan hidrogen — isi ulang bahan bakar di sini. Temuan: 60 bahan bakar.',
    ];
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    s.status = 'complete';
    s.time = 486;
    s.fuel = 34;
    s.hull = 81;
    s.mineral = 150;
    s.artefak = 10;
    s.surveyed = world.planets.length;
    s.beaconReached = true;
    for (const p of world.planets) p.scanned = true;
    s.ship.x = 3850 - 160;
    s.ship.y = 2620 - 60;
    s.ship.vx = 0;
    s.ship.vy = 0;
    s.ship.angle = Math.atan2(-60, -160);
    s.log = [
      '◉ Arunika (Batu) — Temuan: 40 mineral.',
      '◉ Senja Biru (Samudra) — Temuan: 2 artefak.',
      '◉ Kala (Gas) — Temuan: 60 bahan bakar.',
      '◉ Mira (Gurun) — Temuan: 55 mineral.',
      '◉ Lestari (Hutan) — Temuan: 3 artefak.',
      '◉ Nusa (Es) — Temuan: 30 mineral.',
      '◉ Pelita (Vulkanik) — Temuan: 1 artefak.',
      '◉ Cakrawala (Bercincin) — Temuan: 4 artefak.',
      '◆ Suar Terjauh tercapai — sinyal pulang menyala.',
      '★ Katalog lengkap — misi selesai!',
    ];
    return { screen: SCREEN_OVER };
  }
  if (name === 'map') {
    s.status = 'play';
    s.time = 342;
    s.fuel = 47;
    s.hull = 92;
    s.mineral = 95;
    s.artefak = 5;
    for (const p of [first, second, third, fourth, fifth]) p.scanned = true;
    first.harvested = true;
    third.harvested = true;
    s.surveyed = 5;
    s.ship.x = 1950;
    s.ship.y = 950;
    s.ship.vx = 150;
    s.ship.vy = -60;
    s.ship.angle = Math.atan2(-60, 150);
    s.ship.thrusting = true;
    s.scanInfo = { planet: third, until: 9999 };
    s.log = [
      '◉ Arunika (Batu) — Temuan: 40 mineral.',
      '⛏ Arunika: +40 mineral dimuat ke kargo.',
      '◉ Senja Biru (Samudra) — Temuan: 2 artefak.',
      '◉ Kala (Gas) — Temuan: 60 bahan bakar.',
      '⛽ Kala: +60 bahan bakar disedot dari awan Kala.',
      '◉ Mira (Gurun) — Temuan: 55 mineral.',
      '◉ Lestari (Hutan) — Temuan: 3 artefak.',
    ];
    return { screen: SCREEN_PLAY };
  }
  return { screen: SCREEN_TITLE };
}
