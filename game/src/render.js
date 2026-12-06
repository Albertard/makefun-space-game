// Senja Antariksa — everything on screen. One job: paint the world, the HUD and
// the screens from state, in a dusk palette the fiction can live in.
import { BEACON, STATION, WORLD_H, WORLD_W } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const DUSK_BG = '#14101f';
const PANEL = 'rgba(16, 12, 30, 0.82)';
const PANEL_EDGE = 'rgba(232, 164, 92, 0.45)';
const TEXT = '#f2e7d5';
const DIM = '#b8a98f';
const AMBER = '#e8a45c';
const TEAL = '#6fd3c9';

function fmtTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function bar(ctx, x, y, w, h, frac, color) {
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, Math.max(0, Math.min(1, frac)) * w, h);
}

function roundPanel(ctx, x, y, w, h) {
  ctx.fillStyle = PANEL;
  ctx.strokeStyle = PANEL_EDGE;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let scale = 1;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scale = Math.min(width / 1280, height / 720);
    if (scale <= 0 || !Number.isFinite(scale)) scale = 1;
  }
  window.addEventListener('resize', resize);
  resize();

  function cameraFor(state) {
    const vw = width / scale;
    const vh = height / scale;
    const cx = Math.max(vw / 2, Math.min(WORLD_W - vw / 2, state.ship.x));
    const cy = Math.max(vh / 2, Math.min(WORLD_H - vh / 2, state.ship.y));
    return { x: cx - vw / 2, y: cy - vh / 2, vw, vh };
  }

  function drawStars(world, cam, time) {
    ctx.fillStyle = DUSK_BG;
    ctx.fillRect(0, 0, width, height);
    for (const star of world.stars) {
      const rawX = (star.x - cam.x * star.layer) * scale;
      const rawY = (star.y - cam.y * star.layer) * scale;
      const px = ((rawX % width) + width) % width;
      const py = ((rawY % height) + height) % height;
      const tw = 0.55 + 0.45 * Math.sin(time * 1.7 + star.twinkle);
      ctx.globalAlpha = tw;
      ctx.fillStyle = star.size > 1.6 ? '#ffe9c4' : '#dfe6ff';
      ctx.fillRect(px, py, star.size * scale, star.size * scale);
    }
    ctx.globalAlpha = 1;
    // A dusk nebula wash, fixed to the world so it reads as a place.
    const neb = ctx.createRadialGradient(900, 500, 60, 900, 500, 900);
    neb.addColorStop(0, 'rgba(214, 110, 90, 0.10)');
    neb.addColorStop(1, 'rgba(214, 110, 90, 0)');
    ctx.fillStyle = neb;
    ctx.fillRect(0, 0, width, height);
  }

  function drawPlanet(ctx2, p, cam) {
    const x = (p.x - cam.x) * scale;
    const y = (p.y - cam.y) * scale;
    const r = p.radius * scale;
    if (x < -r - 90 || y < -r - 90 || x > width + 90 || y > height + 90) return;
    if (p.ring) {
      ctx2.strokeStyle = 'rgba(240, 220, 180, 0.55)';
      ctx2.lineWidth = Math.max(1.5, 4 * scale);
      ctx2.beginPath();
      ctx2.ellipse(x, y, r * 1.7, r * 0.5, -0.35, 0, Math.PI * 2);
      ctx2.stroke();
    }
    const grad = ctx2.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    grad.addColorStop(0, p.color);
    grad.addColorStop(1, '#1a1226');
    ctx2.fillStyle = grad;
    ctx2.beginPath();
    ctx2.arc(x, y, r, 0, Math.PI * 2);
    ctx2.fill();
    // Terminator shadow so each world reads round.
    ctx2.fillStyle = 'rgba(10, 6, 20, 0.35)';
    ctx2.beginPath();
    ctx2.arc(x + r * 0.25, y + r * 0.2, r * 0.92, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.strokeStyle = p.scanned ? TEAL : AMBER;
    ctx2.lineWidth = p.scanned ? 2 : 1.5;
    ctx2.setLineDash(p.scanned ? [] : [6, 5]);
    ctx2.beginPath();
    ctx2.arc(x, y, r + 7 * scale, 0, Math.PI * 2);
    ctx2.stroke();
    ctx2.setLineDash([]);
    // Marker: diamond while unknown, check once surveyed.
    const mx = x;
    const my = y - r - 22 * scale;
    ctx2.fillStyle = p.scanned ? TEAL : AMBER;
    ctx2.beginPath();
    if (p.scanned) {
      ctx2.moveTo(mx - 6, my);
      ctx2.lineTo(mx - 1, my + 6);
      ctx2.lineTo(mx + 7, my - 6);
      ctx2.lineTo(mx + 2, my - 2);
      ctx2.lineTo(mx - 1, my + 1);
      ctx2.closePath();
    } else {
      ctx2.moveTo(mx, my - 7);
      ctx2.lineTo(mx + 7, my);
      ctx2.lineTo(mx, my + 7);
      ctx2.lineTo(mx - 7, my);
      ctx2.closePath();
    }
    ctx2.fill();
    ctx2.fillStyle = TEXT;
    ctx2.font = `600 ${Math.round(13 * scale + 3)}px system-ui, sans-serif`;
    ctx2.textAlign = 'center';
    ctx2.fillText(p.scanned ? `${p.name} ✓` : p.name, x, y + r + 20 * scale);
    if (p.scanned && !p.harvested) {
      ctx2.fillStyle = DIM;
      ctx2.font = `${Math.round(11 * scale + 3)}px system-ui, sans-serif`;
      const word = p.resource === 'fuel' ? `bahan bakar +${p.amount}` : p.resource === 'mineral' ? `mineral +${p.amount}` : `artefak +${p.amount}`;
      ctx2.fillText(`F: panen ${word}`, x, y + r + 38 * scale);
    }
  }

  function drawStation(ctx2, cam) {
    const x = (STATION.x - cam.x) * scale;
    const y = (STATION.y - cam.y) * scale;
    ctx2.strokeStyle = '#e8a45c';
    ctx2.lineWidth = 2;
    ctx2.beginPath();
    ctx2.arc(x, y, 26 * scale, 0, Math.PI * 2);
    ctx2.stroke();
    ctx2.beginPath();
    ctx2.moveTo(x - 34 * scale, y);
    ctx2.lineTo(x + 34 * scale, y);
    ctx2.moveTo(x, y - 34 * scale);
    ctx2.lineTo(x, y + 34 * scale);
    ctx2.stroke();
    ctx2.fillStyle = '#e8a45c';
    ctx2.beginPath();
    ctx2.arc(x, y, 5 * scale, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = TEXT;
    ctx2.font = `600 ${Math.round(13 * scale + 3)}px system-ui, sans-serif`;
    ctx2.textAlign = 'center';
    ctx2.fillText('Stasiun Senja ⛽', x, y + 48 * scale);
  }

  function drawBeacon(ctx2, cam, time) {
    const x = (BEACON.x - cam.x) * scale;
    const y = (BEACON.y - cam.y) * scale;
    const pulse = 0.5 + 0.5 * Math.sin(time * 2.4);
    ctx2.strokeStyle = `rgba(111, 211, 201, ${0.35 + 0.45 * pulse})`;
    ctx2.lineWidth = 2;
    ctx2.beginPath();
    ctx2.arc(x, y, (30 + 8 * pulse) * scale, 0, Math.PI * 2);
    ctx2.stroke();
    ctx2.fillStyle = TEAL;
    ctx2.beginPath();
    ctx2.arc(x, y, 6 * scale, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = TEXT;
    ctx2.font = `600 ${Math.round(13 * scale + 3)}px system-ui, sans-serif`;
    ctx2.textAlign = 'center';
    ctx2.fillText('Suar Terjauh', x, y + 52 * scale);
  }

  function drawAsteroid(ctx2, rock, cam) {
    const x = (rock.x - cam.x) * scale;
    const y = (rock.y - cam.y) * scale;
    const r = rock.radius * scale;
    if (x < -r - 20 || y < -r - 20 || x > width + 20 || y > height + 20) return;
    ctx2.fillStyle = '#6b6258';
    ctx2.strokeStyle = '#8a7f70';
    ctx2.lineWidth = 1.5;
    ctx2.beginPath();
    rock.vertices.forEach((v, i) => {
      const a = rock.angle + (i / rock.vertices.length) * Math.PI * 2;
      const px = x + Math.cos(a) * r * v;
      const py = y + Math.sin(a) * r * v;
      if (i === 0) ctx2.moveTo(px, py); else ctx2.lineTo(px, py);
    });
    ctx2.closePath();
    ctx2.fill();
    ctx2.stroke();
  }

  function drawShip(ctx2, ship, cam, time) {
    const x = (ship.x - cam.x) * scale;
    const y = (ship.y - cam.y) * scale;
    ctx2.save();
    ctx2.translate(x, y);
    ctx2.rotate(ship.angle);
    if (ship.thrusting) {
      const flick = 14 + Math.random() * 10;
      ctx2.fillStyle = '#ffb347';
      ctx2.beginPath();
      ctx2.moveTo(-13 * scale, 5 * scale);
      ctx2.lineTo((-13 - flick) * scale, 0);
      ctx2.lineTo(-13 * scale, -5 * scale);
      ctx2.closePath();
      ctx2.fill();
    }
    ctx2.fillStyle = '#f2e7d5';
    ctx2.strokeStyle = '#e8a45c';
    ctx2.lineWidth = 1.5;
    ctx2.beginPath();
    ctx2.moveTo(18 * scale, 0);
    ctx2.lineTo(-10 * scale, -11 * scale);
    ctx2.lineTo(-5 * scale, 0);
    ctx2.lineTo(-10 * scale, 11 * scale);
    ctx2.closePath();
    ctx2.fill();
    ctx2.stroke();
    ctx2.fillStyle = '#6fd3c9';
    ctx2.beginPath();
    ctx2.arc(4 * scale, 0, 3.5 * scale, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.restore();
    void time;
  }

  function drawHud(state, totalPlanets) {
    const pad = 14;
    roundPanel(ctx, pad, pad, 300, 108);
    ctx.textAlign = 'left';
    ctx.fillStyle = TEXT;
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillText('KALA SENJA — kapal survei', pad + 12, pad + 20);
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillStyle = DIM;
    ctx.fillText('BAHAN BAKAR', pad + 12, pad + 42);
    bar(ctx, pad + 108, pad + 32, 170, 10, state.fuel / 100, state.fuel < 25 ? '#d95f4b' : AMBER);
    ctx.fillStyle = TEXT;
    ctx.fillText(`${Math.round(state.fuel)}%`, pad + 282, pad + 42);
    ctx.fillStyle = DIM;
    ctx.fillText('LAMBUNG', pad + 12, pad + 62);
    bar(ctx, pad + 108, pad + 52, 170, 10, state.hull / 100, state.hull < 30 ? '#d95f4b' : TEAL);
    ctx.fillStyle = TEXT;
    ctx.fillText(`${Math.round(state.hull)}%`, pad + 282, pad + 62);
    ctx.fillStyle = TEXT;
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillText(`⛏ Mineral ${state.mineral}    ◆ Artefak ${state.artefak}`, pad + 12, pad + 88);
    ctx.fillStyle = DIM;
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(`Waktu ${fmtTime(state.time)}    Survei ${state.surveyed}/${totalPlanets}`, pad + 12, pad + 106 - 4);
  }

  function drawObjective(state, totalPlanets) {
    const text = state.beaconReached
      ? 'Katalog lengkap — misi selesai!'
      : state.surveyed >= totalPlanets
        ? 'Semua terpetakan — capai Suar Terjauh!'
        : `Survei ${totalPlanets} planet (E: pindai) → Suar Terjauh`;
    ctx.font = '600 13px system-ui, sans-serif';
    // Cap the panel so a long string can never run off the right edge: the text
    // is drawn right-aligned inside the panel, never past it.
    const w = Math.min(ctx.measureText(text).width + 24, 620);
    const x = width - w - 14;
    roundPanel(ctx, x, 14, w, 32);
    ctx.fillStyle = AMBER;
    ctx.textAlign = 'right';
    ctx.fillText(text, width - 26, 14 + 21);
    ctx.textAlign = 'left';
  }

  function drawLog(state) {
    const lines = state.log.slice(-5);
    const h = 30 + lines.length * 18;
    const y = height - h - 14;
    roundPanel(ctx, 14, y, 430, h);
    ctx.textAlign = 'left';
    ctx.fillStyle = AMBER;
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillText('LOG PENEMUAN', 26, y + 18);
    ctx.font = '12px system-ui, sans-serif';
    lines.forEach((line, i) => {
      ctx.fillStyle = i === lines.length - 1 ? TEXT : DIM;
      ctx.fillText(line.length > 52 ? line.slice(0, 52) + '…' : line, 26, y + 38 + i * 18);
    });
    if (lines.length === 0) {
      ctx.fillStyle = DIM;
      ctx.fillText('Belum ada penemuan — terbang ke planet terdekat, tekan E.', 26, y + 38);
    }
  }

  function drawScanPanel(state) {
    if (!state.scanInfo) return;
    const p = state.scanInfo.planet;
    const w = 300;
    const h = 108;
    const x = width - w - 14;
    const y = 56;
    roundPanel(ctx, x, y, w, h);
    ctx.textAlign = 'left';
    ctx.fillStyle = TEAL;
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.fillText(`◉ ${p.name} — ${p.kind}`, x + 12, y + 22);
    ctx.fillStyle = TEXT;
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(p.blurb, x + 12, y + 44);
    const word = p.resource === 'fuel' ? `Bahan bakar +${p.amount}` : p.resource === 'mineral' ? `Mineral +${p.amount}` : `Artefak +${p.amount}`;
    ctx.fillStyle = AMBER;
    ctx.fillText(p.harvested ? `${word} — sudah dipanen` : `${word} — tekan F di dekat planet`, x + 12, y + 66);
    ctx.fillStyle = DIM;
    ctx.fillText(p.scanned ? 'Status: terpetakan ✓' : 'Status: belum terpetakan', x + 12, y + 88);
  }

  function drawMinimap(world, state) {
    const w = 190;
    const h = Math.round((w * WORLD_H) / WORLD_W);
    const x = width - w - 14;
    const y = height - h - 14;
    roundPanel(ctx, x, y, w, h);
    const sx = (wx) => x + (wx / WORLD_W) * w;
    const sy = (wy) => y + (wy / WORLD_H) * h;
    ctx.fillStyle = '#e8a45c';
    ctx.beginPath();
    ctx.arc(sx(STATION.x), sy(STATION.y), 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = TEAL;
    ctx.beginPath();
    ctx.arc(sx(BEACON.x), sy(BEACON.y), 3, 0, Math.PI * 2);
    ctx.fill();
    for (const p of world.planets) {
      ctx.fillStyle = p.scanned ? TEAL : AMBER;
      ctx.beginPath();
      ctx.arc(sx(p.x), sy(p.y), p.scanned ? 3.5 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(sx(state.ship.x), sy(state.ship.y), 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath();
    ctx.arc(sx(state.ship.x), sy(state.ship.y), 6.5, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawHint(state) {
    ctx.textAlign = 'center';
    ctx.fillStyle = DIM;
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('WASD / panah: dorong   •   E: pindai   •   F: panen / isi bahan bakar   •   P: jeda   •   M: suara', width / 2, height - 16);
  }

  function drawTitle(state, world) {
    ctx.fillStyle = 'rgba(10, 7, 18, 0.55)';
    ctx.fillRect(0, 0, width, height);
    ctx.textAlign = 'center';
    ctx.fillStyle = AMBER;
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillText('SURVEI GUGUS BINTANG TAK DIKENAL', width / 2, height * 0.3);
    ctx.fillStyle = TEXT;
    ctx.font = '800 64px system-ui, sans-serif';
    ctx.fillText('SENJA ANTARIKSA', width / 2, height * 0.3 + 78);
    ctx.fillStyle = DIM;
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillText('Pilot kapal survei Kala Senja. Petakan delapan planet, kumpulkan', width / 2, height * 0.3 + 116);
    ctx.fillText('mineral dan artefak, jaga bahan bakar — lalu capai Suar Terjauh.', width / 2, height * 0.3 + 140);
    ctx.fillStyle = TEXT;
    ctx.font = '600 15px system-ui, sans-serif';
    ctx.fillText('WASD / panah — dorong (kapal melayang, ada inersia)      E — pindai planet', width / 2, height * 0.3 + 188);
    ctx.fillText('F — panen di dekat planet / isi bahan bakar di stasiun      P — jeda', width / 2, height * 0.3 + 212);
    const pulse = 0.6 + 0.4 * Math.sin(state.time * 3 + performance.now() / 400);
    ctx.globalAlpha = pulse;
    ctx.fillStyle = AMBER;
    ctx.font = '700 18px system-ui, sans-serif';
    ctx.fillText('Tekan SPASI atau klik untuk memulai', width / 2, height * 0.3 + 262);
    ctx.globalAlpha = 1;
    void world;
  }

  function drawEnd(state, totalPlanets) {
    ctx.fillStyle = 'rgba(10, 7, 18, 0.68)';
    ctx.fillRect(0, 0, width, height);
    ctx.textAlign = 'center';
    const won = state.status === 'complete';
    ctx.fillStyle = won ? TEAL : '#d95f4b';
    ctx.font = '800 44px system-ui, sans-serif';
    ctx.fillText(won ? '★ KATALOG LENGKAP ★' : 'MISI GAGAL', width / 2, height * 0.32);
    ctx.fillStyle = TEXT;
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillText(
      won ? 'Delapan planet terpetakan dan Suar Terjauh tercapai. Gugus ini kini bernama.' : state.failReason,
      width / 2, height * 0.32 + 36,
    );
    ctx.fillStyle = DIM;
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText(
      `Survei ${state.surveyed}/${totalPlanets} planet   •   Mineral ${state.mineral}   •   Artefak ${state.artefak}   •   Waktu ${fmtTime(state.time)}   •   Lambung ${Math.round(state.hull)}%`,
      width / 2, height * 0.32 + 72,
    );
    ctx.fillStyle = AMBER;
    ctx.font = '700 16px system-ui, sans-serif';
    ctx.fillText('Tekan SPASI untuk terbang lagi', width / 2, height * 0.32 + 116);
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(10, 7, 18, 0.6)';
    ctx.fillRect(0, 0, width, height);
    ctx.textAlign = 'center';
    ctx.fillStyle = TEXT;
    ctx.font = '800 40px system-ui, sans-serif';
    ctx.fillText('JEDA', width / 2, height / 2 - 8);
    ctx.fillStyle = DIM;
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('Tekan P atau Spasi untuk melanjutkan', width / 2, height / 2 + 24);
  }

  return {
    /** Paint one frame. `screen` is title | play | paused | over; `best` is unused here. */
    draw(world, screen, best) {
      const state = world.state;
      const cam = cameraFor(state);
      drawStars(world, cam, state.time);
      for (const p of world.planets) drawPlanet(ctx, p, cam);
      drawStation(ctx, cam);
      drawBeacon(ctx, cam, state.time);
      for (const rock of world.asteroids) drawAsteroid(ctx, rock, cam);
      drawShip(ctx, state.ship, cam, state.time);
      if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED || screen === SCREEN_OVER) {
        drawHud(state, world.planets.length);
        drawObjective(state, world.planets.length);
        drawLog(state);
        drawScanPanel(state);
        drawMinimap(world, state);
        if (screen === SCREEN_PLAY) drawHint(state);
      }
      if (screen === SCREEN_TITLE) drawTitle(state, world);
      if (screen === SCREEN_PAUSED) drawPaused();
      if (screen === SCREEN_OVER) drawEnd(state, world.planets.length);
      void best;
    },
    get size() { return { width, height }; },
  };
}
