// Senja Antariksa — tuning and content constants. One job: the numbers and names
// every other module reads, so balance and fiction live in exactly one place.
export const WORLD_W = 4200;
export const WORLD_H = 3000;

export const STEP = 1 / 60;
export const SHIP_THRUST = 300; // world units per second squared
export const SHIP_DRAG = 0.12; // gentle damping so drift still feels like drift
export const SHIP_RADIUS = 14;
export const SHIP_MAX_SPEED = 420;

export const FUEL_MAX = 100;
export const FUEL_THRUST_DRAIN = 5.5; // per second of thrust
export const FUEL_SCAN_COST = 2;
export const HULL_MAX = 100;
export const ASTEROID_HIT_DAMAGE = 12;
export const ASTEROID_BOUNCE = 0.55;

export const SCAN_RANGE = 460;
export const HARVEST_RANGE = 90; // added to the planet's radius
export const BEACON_RANGE = 130;
export const STATION_RANGE = 110;

export const MISSION_MINUTES = 12; // soft clock: the mission log stamps elapsed time

// The survey catalogue: eight original worlds, each with one resource to find.
// Positions are base anchors; world.js jitters them with the seeded RNG.
export const PLANETS = [
  { name: 'Arunika', kind: 'Batu', color: '#c98a5a', ring: false, radius: 52, resource: 'mineral', amount: 40, blurb: 'Dataran basal retak, kaya bijih besi.' },
  { name: 'Senja Biru', kind: 'Samudra', color: '#4f8fd0', ring: false, radius: 64, resource: 'artefak', amount: 2, blurb: 'Laut tenang menyimpan reruntuhan kuno.' },
  { name: 'Kala', kind: 'Gas', color: '#d8b36a', ring: true, radius: 78, resource: 'fuel', amount: 60, blurb: 'Awan hidrogen — isi ulang bahan bakar di sini.' },
  { name: 'Mira', kind: 'Gurun', color: '#d9a05b', ring: false, radius: 48, resource: 'mineral', amount: 55, blurb: 'Bukit pasir kaca, urat kristal di bawahnya.' },
  { name: 'Lestari', kind: 'Hutan', color: '#5da864', ring: false, radius: 58, resource: 'artefak', amount: 3, blurb: 'Kanopi hijau menutupi kota yang hilang.' },
  { name: 'Nusa', kind: 'Es', color: '#bcd8e8', ring: false, radius: 46, resource: 'mineral', amount: 30, blurb: 'Gletser biru, inti logam beku.' },
  { name: 'Pelita', kind: 'Vulkanik', color: '#c65a3c', ring: false, radius: 50, resource: 'artefak', amount: 1, blurb: 'Lava lambat, satu menara obsidian.' },
  { name: 'Cakrawala', kind: 'Bercincin', color: '#9a86d8', ring: true, radius: 70, resource: 'artefak', amount: 4, blurb: 'Cincin debu menyembunyikan arsip kuno.' },
];

export const PLANET_BASES = [
  [760, 620], [1350, 420], [2050, 760], [2650, 500],
  [1150, 1500], [2100, 1750], [2950, 1450], [3450, 950],
];

export const STATION = { x: 320, y: 300, name: 'Stasiun Senja' };
export const BEACON = { x: 3850, y: 2620, name: 'Suar Terjauh' };

export const ASTEROID_COUNT = 26;
export const STAR_COUNT = 420;

export const BEST_KEY = 'senja-antariksa-best-time';
