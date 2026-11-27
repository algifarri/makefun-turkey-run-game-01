// Gobble Run — the screenshot scenes behind ?shot=start|play|kitchen|end.
// Each one plays the real rules forward from a fresh world for a fixed
// stretch, steered by a simple autopilot (jump the low hazards, duck under
// the swinging knife, grab the corn when it is safe), so the frame is what
// a short game really looks like and the same seed always gives the same
// frame. The end scene's pilot looks only a moment ahead, so it gets
// caught once the kitchen speeds up — as a hurried player is.
import { EVENT_OVER, EVENT_WIN } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { GROUND_Y, PLAYER_X, STEP, VIEW_WIDTH } from './config.js';

const START_SECONDS = 6;
const PLAY_SECONDS = 20;
const KITCHEN_DISTANCE = 1300;
const END_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;

/** The nearest hazard ahead of the turkey, or null when the road is clear. */
function nextHazard(state) {
  let best = null;
  for (const ob of state.obstacles) {
    if (ob.hit || ob.passed || ob.x + ob.w < PLAYER_X) continue;
    if (best === null || ob.x < best.x) best = ob;
  }
  return best;
}

/** Jump for low hazards, duck for the knife, chase corn when it is safe. */
function autopilot(state, horizon) {
  const player = state.player;
  const hazard = nextHazard(state);
  if (hazard) {
    const gap = hazard.x - (PLAYER_X + 76);
    const timeToReach = gap / 340;
    if (hazard.kind === 'knife') {
      // Duck once the blade is close; the blade only bites while standing.
      if (gap < 190) return { jump: false, duck: true };
      return { jump: false, duck: false };
    }
    if (hazard.kind === 'puddle') return { jump: false, duck: false };
    if (player.onGround && timeToReach < horizon && gap < 260) return { jump: true, duck: false };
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

function runForward(world, seconds, horizon) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const events = world.step(STEP, autopilot(world.state, horizon), false);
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
    runForward(world, PLAY_SECONDS, 0.7);
    return { screen: SCREEN_PLAY, best: world.score() };
  }
  if (name === 'kitchen') {
    const steps = Math.floor(300 / STEP);
    for (let i = 0; i < steps; i += 1) {
      world.step(STEP, autopilot(world.state, 0.7), false);
      if (world.state.distance >= KITCHEN_DISTANCE) break;
      if (world.state.over || world.state.won) break;
    }
    return { screen: world.state.over ? SCREEN_OVER : SCREEN_PLAY, best: world.score() };
  }
  if (name === 'end') {
    runForward(world, END_LIMIT_SECONDS, 0.22);
    if (world.state.won) return { screen: SCREEN_WIN, best: world.score() };
    return { screen: SCREEN_OVER, best: world.score() };
  }
  // start: the title screen over a turkey running through the farmyard.
  const steps = Math.floor(START_SECONDS / STEP);
  for (let i = 0; i < steps; i += 1) world.step(STEP, { jump: false, duck: false }, true);
  return { screen: SCREEN_TITLE, best: 0 };
}

export { VIEW_WIDTH };
