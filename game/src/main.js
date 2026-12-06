// Senja Antariksa — boot and the one loop: input is read every frame, the world
// advances in fixed 1/60 s steps, and the renderer paints what is there. The game
// moves between four screens: title, play, paused and game over.
//
// ?seed=N fixes the star system. ?shot=start|play|end|map (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom, createWorld, EVENT_COMPLETE, EVENT_FAILED, EVENT_HARVEST, EVENT_HIT, EVENT_SCAN, resetWorld, stepWorld } from './world.js';
import { ACTION_CONFIRM, ACTION_HARVEST, ACTION_MUTE, ACTION_PAUSE, ACTION_SCAN, createInput } from './input.js';
import { createAudio } from './audio.js';
import { harvestNearest, scanNearest } from './scan.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world, scene.screen, 0);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  const audio = createAudio();
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes and each discovery.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    resetWorld(world);
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Bermain. Petakan delapan planet, lalu capai Suar Terjauh.');
  }

  function endGame(won) {
    screen = SCREEN_OVER;
    if (won) audio.complete();
    else audio.fail();
    announce(won
      ? `Katalog lengkap. Waktu ${world.state.time.toFixed(0)} detik, ${world.state.mineral} mineral, ${world.state.artefak} artefak.`
      : `Misi gagal. ${world.state.failReason}`);
  }

  function handleEvents(events) {
    if (events & EVENT_HIT) {
      audio.hit();
      announce(`Tabrakan asteroid. Lambung ${Math.round(world.state.hull)}%.`);
    }
    if (events & EVENT_SCAN) announce(world.state.log[world.state.log.length - 1] ?? '');
    if (events & EVENT_COMPLETE) endGame(true);
    else if (events & EVENT_FAILED) endGame(false);
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMute();
      announce(muted ? 'Suara mati.' : 'Suara hidup.');
    }
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) {
      audio.unlock();
      startGame();
    } else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Jeda.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Bermain.');
    }
    if (screen === SCREEN_PLAY) {
      if (actions & ACTION_SCAN) {
        const planet = scanNearest(world);
        if (planet) {
          audio.scan();
          announce(`Terpetakan: ${planet.name}.`);
        }
      }
      if (actions & ACTION_HARVEST) {
        const got = harvestNearest(world);
        if (got) {
          audio.harvest();
          announce(world.state.log[world.state.log.length - 1] ?? '');
        }
      }
    }
  }

  function step() {
    const events = stepWorld(world, STEP, input.direction());
    handleEvents(events);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world, screen, 0);
  }

  // Leaving the tab pauses a running game rather than letting the ship drift unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Jeda.');
    }
  });

  announce('Senja Antariksa. Tekan Spasi atau klik untuk memulai.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
