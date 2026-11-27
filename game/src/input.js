// Gobble Run — keyboard and mouse input, read once per frame.
// Space / Up / W / click = jump (and confirm on the menus); Down / S = duck;
// P or Escape = pause; M = mute; R = restart after the run ends.
export const ACTION_JUMP = 1;
export const ACTION_DUCK = 2;
export const ACTION_CONFIRM = 4;
export const ACTION_PAUSE = 8;
export const ACTION_RESTART = 16;
export const ACTION_MUTE = 32;

const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW']);
const DUCK_KEYS = new Set(['ArrowDown', 'KeyS']);
const CONFIRM_KEYS = new Set(['Space', 'Enter', 'ArrowUp', 'KeyW']);
const PAUSE_KEYS = new Set(['KeyP', 'Escape']);
const RESTART_KEYS = new Set(['KeyR']);
const MUTE_KEYS = new Set(['KeyM']);

export function createInput(canvas) {
  const held = new Set();
  let queued = 0;
  let pointerDown = false;

  function press(code) {
    if (JUMP_KEYS.has(code)) queued |= ACTION_JUMP;
    if (CONFIRM_KEYS.has(code)) queued |= ACTION_CONFIRM;
    if (PAUSE_KEYS.has(code)) queued |= ACTION_PAUSE;
    if (RESTART_KEYS.has(code)) queued |= ACTION_RESTART;
    if (MUTE_KEYS.has(code)) queued |= ACTION_MUTE;
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (JUMP_KEYS.has(event.code) || DUCK_KEYS.has(event.code) || event.code === 'Space') event.preventDefault();
    held.add(event.code);
    press(event.code);
  });
  window.addEventListener('keyup', (event) => { held.delete(event.code); });

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    pointerDown = true;
    queued |= ACTION_JUMP | ACTION_CONFIRM;
  });
  window.addEventListener('pointerup', () => { pointerDown = false; });

  return {
    /** Edge-triggered actions since the last read; reading clears them. */
    takeActions() {
      const actions = queued;
      queued = 0;
      return actions;
    },
    /** Is the duck key (or the mouse button) held right now? */
    duckHeld() {
      for (const code of DUCK_KEYS) if (held.has(code)) return true;
      return pointerDown;
    },
  };
}
