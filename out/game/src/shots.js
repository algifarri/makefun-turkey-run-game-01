// Gobble Run — the screenshot scenes behind ?shot=start|play|kitchen|end.
// Each one plays the real rules forward from a fresh world for a fixed
// stretch, steered by a simple autopilot, so the frame is what a short
// game really looks like and the same seed always gives the same frame.
// The end scene's pilot jumps the moment it sees a hazard — far too
// early, so it lands on it once the kitchen speeds up, as a hurried
// player does. The play and kitchen pilots time the jump: they wait until
// the whole hazard will pass while the turkey is high.
import { EVENT_OVER, EVENT_WIN } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { GROUND_Y, PLAYER_X, STEP, VIEW_WIDTH } from './config.js';

const START_SECONDS = 6;
const PLAY_SECONDS = 20;
const KITCHEN_DISTANCE = 1300;
const END_LIMIT_SECONDS = 600;

/** The nearest hazard ahead of the turkey, or null when the road is clear. */
function nextHazard(state) {
  let best = null;
  for (const ob of state.obstacles) {
    if (ob.hit || ob.passed || ob.x + ob.w < PLAYER_X) continue;
    if (best === null || ob.x < best.x) best = ob;
  }
  return best;
}

/**
 * Steer one step. `early` jumps the moment a hazard appears (the hurried
 * pilot); otherwise the jump waits until the hazard's front is close
 * enough that the turkey is above it when it arrives, and its tail will
 * clear before the turkey comes back down — the window comes from the
 * jump's own physics, so each hazard height gets its own timing.
 */
function autopilot(world, early) {
  const state = world.state;
  const player = state.player;
  const hazard = nextHazard(state);
  if (hazard) {
    const gap = hazard.x - (PLAYER_X + 76);
    if (hazard.kind === 'knife') {
      // Duck once the blade is close; the blade only bites while standing.
      if (gap < 200) return { jump: false, duck: true };
      return { jump: false, duck: false };
    }
    if (!player.onGround) return { jump: false, duck: false };
    const speed = Math.min(640, 310 + state.distance * 0.16);
    const timeToFront = gap / speed;
    const timeToBack = (gap + hazard.w + 76) / speed;
    if (early) {
      if (timeToFront < 0.95) return { jump: true, duck: false };
      return { jump: false, duck: false };
    }
    const window = world.jumpWindowFor(world.obstacleBox(hazard).h);
    // A small margin for the step boundary: the jump is spent on the
    // next fixed step, by which the hazard has crept a few pixels closer.
    if (timeToFront >= window.rise + 0.02 && timeToBack <= window.fall - 0.02) return { jump: true, duck: false };
    return { jump: false, duck: false };
  }
  // No hazard: hop for a high corn or feather floating overhead.
  for (const pk of state.pickups) {
    if (!pk.taken && pk.x > PLAYER_X && pk.x < PLAYER_X + 220 && pk.y < GROUND_Y - 120 && player.onGround) {
      return { jump: true, duck: false };
    }
  }
  return { jump: false, duck: false };
}

function runForward(world, seconds, early) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const events = world.step(STEP, autopilot(world, early), false);
    if (events & (EVENT_OVER | EVENT_WIN)) break;
  }
}

/**
 * Set `world` to the named scene and return the screen to draw over it
 * and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'play') {
    runForward(world, PLAY_SECONDS, false);
    const screen = world.state.over ? SCREEN_OVER : world.state.won ? SCREEN_WIN : SCREEN_PLAY;
    return { screen, best: world.score() };
  }
  if (name === 'kitchen') {
    const steps = Math.floor(300 / STEP);
    for (let i = 0; i < steps; i += 1) {
      world.step(STEP, autopilot(world, false), false);
      if (world.state.distance >= KITCHEN_DISTANCE) break;
      if (world.state.over || world.state.won) break;
    }
    const screen = world.state.over ? SCREEN_OVER : world.state.won ? SCREEN_WIN : SCREEN_PLAY;
    return { screen, best: world.score() };
  }
  if (name === 'end') {
    runForward(world, END_LIMIT_SECONDS, true);
    if (world.state.won) return { screen: SCREEN_WIN, best: world.score() };
    return { screen: SCREEN_OVER, best: world.score() };
  }
  // start: the title screen over a turkey running through the farmyard.
  const steps = Math.floor(START_SECONDS / STEP);
  for (let i = 0; i < steps; i += 1) world.step(STEP, { jump: false, duck: false }, true);
  return { screen: SCREEN_TITLE, best: 0 };
}

export { VIEW_WIDTH };
