// Senja Antariksa — keyboard and mouse. One job: turn key presses into a thrust
// direction and one-shot actions the loop consumes once.
export const ACTION_CONFIRM = 1;
export const ACTION_SCAN = 2;
export const ACTION_HARVEST = 4;
export const ACTION_PAUSE = 8;
export const ACTION_MUTE = 16;

const KEY_ACTIONS = {
  ' ': ACTION_CONFIRM,
  Enter: ACTION_CONFIRM,
  e: ACTION_SCAN,
  E: ACTION_SCAN,
  f: ACTION_HARVEST,
  F: ACTION_HARVEST,
  p: ACTION_PAUSE,
  P: ACTION_PAUSE,
  Escape: ACTION_PAUSE,
  m: ACTION_MUTE,
  M: ACTION_MUTE,
};

const KEY_DIRECTIONS = {
  w: [-1, 0], W: [-1, 0], ArrowUp: [-1, 0],
  s: [1, 0], S: [1, 0], ArrowDown: [1, 0],
  a: [0, -1], A: [0, -1], ArrowLeft: [0, -1],
  d: [0, 1], D: [0, 1], ArrowRight: [0, 1],
};

export function createInput(canvas) {
  const held = new Set();
  let queued = 0;

  function onKeyDown(event) {
    if (event.repeat) return;
    if (KEY_DIRECTIONS[event.key]) {
      held.add(event.key);
      event.preventDefault();
    }
    const action = KEY_ACTIONS[event.key];
    if (action) {
      queued |= action;
      event.preventDefault();
    }
  }
  function onKeyUp(event) {
    held.delete(event.key);
  }
  function onPointerDown() {
    queued |= ACTION_CONFIRM;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    /** Current thrust direction as {x, y} in screen space, or {0, 0} when idle. */
    direction() {
      let x = 0;
      let y = 0;
      for (const key of held) {
        const d = KEY_DIRECTIONS[key];
        if (d) { y += d[0]; x += d[1]; }
      }
      return { x, y };
    },
    /** Actions pressed since the last call; each is delivered exactly once. */
    takeActions() {
      const actions = queued;
      queued = 0;
      return actions;
    },
  };
}
