// Gobble Run — the run itself: a turkey flees the farm for the woods while
// the farmer closes in from behind. Fixed 1/60 s steps, a seeded spawner,
// three stages (Farmyard, Barn Lane, The Kitchen), and an escape at 2000 m.
import {
  BASE_SPEED, DUCK_HEIGHT, ESCAPE_DISTANCE, FARMER_HIT_PUSH, FARMER_RECOVER_PER_SECOND,
  FARMER_START_GAP, GRAVITY, GROUND_Y, JUMP_VELOCITY, MAX_SPEED, PLAYER_WIDTH,
  PLAYER_X, SCORE_CORN, SCORE_FEATHER, SCORE_PER_METER, STAGES, STAND_HEIGHT, START_LIVES,
  STEP, VIEW_WIDTH,
} from './config.js';
import { pick, rangeInt } from './random.js';

export const EVENT_HIT = 1;
export const EVENT_PICKUP = 2;
export const EVENT_OVER = 4;
export const EVENT_WIN = 8;
export const EVENT_STAGE = 16;
export const EVENT_PUDDLE = 32;

const PX_PER_METER = 24;

// Obstacle shapes: ground-anchored unless `hanging` (the carving knife,
// which swings down from the kitchen ceiling and must be ducked under).
const SHAPES = {
  fence: { w: 34, h: 72 },
  hay: { w: 60, h: 58 },
  crate: { w: 52, h: 54 },
  pitchfork: { w: 30, h: 88 },
  oven: { w: 80, h: 88 },
  pot: { w: 72, h: 40 },
  pin: { w: 78, h: 24 },
  puddle: { w: 130, h: 12 },
  knife: { w: 26, h: 0, hanging: true },
};

/**
 * The window of a jump, in seconds after take-off, during which the
 * turkey's feet are above `height` px: rise (going up) to fall (coming
 * down). Computed by stepping the same fixed-step integrator the world
 * uses, so it matches the real jump exactly — the analytic parabola runs
 * up to ~17 px higher near the end of the flight.
 */
export function jumpWindowFor(height) {
  let vy = -JUMP_VELOCITY;
  let y = GROUND_Y;
  let rise = 0;
  let fall = 0;
  let t = 0;
  for (let step = 0; step < 240; step += 1) {
    vy += GRAVITY * STEP;
    y += vy * STEP;
    t += STEP;
    if (y >= GROUND_Y) break;
    if (GROUND_Y - y > height) {
      if (rise === 0) rise = t;
      fall = t;
    }
  }
  return { rise, fall };
}

const STAGE_OBSTACLES = [
  ['fence', 'hay', 'puddle', 'crate'],
  ['fence', 'hay', 'crate', 'pitchfork', 'puddle'],
  ['oven', 'pot', 'pin', 'knife', 'pitchfork', 'crate'],
];

function speedAt(distance) {
  return Math.min(MAX_SPEED, BASE_SPEED + distance * 0.16);
}

function stageIndexAt(distance) {
  let index = 0;
  for (let i = 0; i < STAGES.length; i += 1) if (distance >= STAGES[i].from) index = i;
  return index;
}

export function createWorld(random) {
  const state = {
    distance: 0,
    bonus: 0,
    lives: START_LIVES,
    farmerGap: FARMER_START_GAP,
    time: 0,
    stageIndex: 0,
    over: false,
    won: false,
    player: { y: GROUND_Y, vy: 0, ducking: false, onGround: true, invuln: 0, runPhase: 0 },
    obstacles: [],
    pickups: [],
    nextSpawnAt: 14,
    banner: '',
    bannerTime: 0,
  };

  function reset() {
    state.distance = 0;
    state.bonus = 0;
    state.lives = START_LIVES;
    state.farmerGap = FARMER_START_GAP;
    state.time = 0;
    state.stageIndex = 0;
    state.over = false;
    state.won = false;
    state.player.y = GROUND_Y;
    state.player.vy = 0;
    state.player.ducking = false;
    state.player.onGround = true;
    state.player.invuln = 0;
    state.player.runPhase = 0;
    state.obstacles.length = 0;
    state.pickups.length = 0;
    state.nextSpawnAt = 14;
    state.banner = STAGES[0].name;
    state.bannerTime = 2.2;
  }

  function spawnPattern() {
    const kinds = STAGE_OBSTACLES[state.stageIndex];
    const roll = random();
    const spawnX = VIEW_WIDTH + 80;
    // How far past spawnX the pattern's last hazard sits: the next spawn
    // must wait for it, or hazards from two spawns end up bumper to
    // bumper with no room to land and jump again between them.
    let trailPx = 0;
    if (roll < 0.62) {
      const kind = pick(random, kinds);
      state.obstacles.push(makeObstacle(kind, spawnX));
      if (random() < 0.45) layCornArc(spawnX);
    } else if (roll < 0.82) {
      // Two low hurdles with room to land and jump again between them.
      const kind = pick(random, kinds.filter((k) => k !== 'oven' && k !== 'knife'));
      state.obstacles.push(makeObstacle(kind, spawnX));
      state.obstacles.push(makeObstacle(kind, spawnX + 280));
      trailPx = 280;
    } else {
      // A corn trail, sometimes with a golden feather floating high.
      for (let i = 0; i < 4; i += 1) {
        state.pickups.push({ kind: 'corn', x: spawnX + i * 46, y: GROUND_Y - 34, taken: false });
      }
      if (random() < 0.4) {
        state.pickups.push({ kind: 'feather', x: spawnX + 90, y: GROUND_Y - 190, taken: false });
      }
    }
    if (random() < 0.05) {
      state.pickups.push({ kind: 'heart', x: spawnX + 220, y: GROUND_Y - 34, taken: false });
    }
    // The gap is measured in seconds of running, not metres: at high speed
    // a fixed metre gap would feed hazards faster than one jump lasts.
    const speed = speedAt(state.distance);
    const gapSeconds = 1.05 + random() * 0.25 - Math.min(0.1, state.distance / 20000);
    const gapMeters = (gapSeconds * speed) / PX_PER_METER;
    state.nextSpawnAt = state.distance + gapMeters + trailPx / PX_PER_METER;
  }

  function makeObstacle(kind, x) {
    const shape = SHAPES[kind];
    return {
      kind,
      x,
      w: shape.w,
      h: shape.h,
      y: shape.hanging ? 0 : GROUND_Y - shape.h,
      passed: false,
      hit: false,
      phase: random() * Math.PI * 2,
    };
  }

  function layCornArc(x) {
    for (let i = 0; i < 3; i += 1) {
      state.pickups.push({ kind: 'corn', x: x - 40 + i * 46, y: GROUND_Y - 150 - Math.abs(i - 1) * -30, taken: false });
    }
  }

  function obstacleBox(ob) {
    if (ob.kind === 'knife') {
      // The blade swings: its tip dips from y=380 down to y=500 and back.
      const swing = Math.sin(state.time * 2.4 + ob.phase);
      const tip = 380 + (swing + 1) * 60;
      return { x: ob.x, y: 0, w: ob.w, h: tip };
    }
    return { x: ob.x, y: ob.y, w: ob.w, h: ob.h };
  }

  function playerBox() {
    const height = state.player.ducking ? DUCK_HEIGHT : STAND_HEIGHT;
    return { x: PLAYER_X, y: state.player.y - height, w: PLAYER_WIDTH, h: height };
  }

  function boxesOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  /**
   * Advance the world one fixed step. `control` is { jump, duck }.
   * In attract mode the turkey just runs through the scenery: no hazards,
   * no farmer, no score — that is what the title screen shows.
   */
  function step(dt, control, attract) {
    if (state.over || state.won) return 0;
    let events = 0;
    state.time += dt;
    const speed = speedAt(state.distance);
    const player = state.player;

    if (player.invuln > 0) player.invuln -= dt;
    if (state.bannerTime > 0) state.bannerTime -= dt;

    // Vertical motion: jump on the ground, slam down faster while ducking.
    if (control.jump && player.onGround) {
      player.vy = -JUMP_VELOCITY;
      player.onGround = false;
    }
    player.vy += GRAVITY * dt * (control.duck && !player.onGround ? 1.9 : 1);
    player.y += player.vy * dt;
    if (player.y >= GROUND_Y) {
      player.y = GROUND_Y;
      player.vy = 0;
      player.onGround = true;
    }
    player.ducking = control.duck && player.onGround;
    player.runPhase += (speed / 60) * dt;

    if (!attract) {
      state.distance += (speed * dt) / PX_PER_METER;
      const nextStage = stageIndexAt(state.distance);
      if (nextStage !== state.stageIndex) {
        state.stageIndex = nextStage;
        state.banner = STAGES[nextStage].name;
        state.bannerTime = 2.4;
        events |= EVENT_STAGE;
      }
      if (state.distance >= state.nextSpawnAt) spawnPattern();
      if (state.distance >= ESCAPE_DISTANCE) {
        state.won = true;
        return events | EVENT_WIN;
      }
      // A clean stretch lets the turkey pull away from the farmer.
      state.farmerGap = Math.max(0.3, state.farmerGap - FARMER_RECOVER_PER_SECOND * dt);
    }

    const move = speed * dt;
    for (const ob of state.obstacles) ob.x -= move;
    for (const pk of state.pickups) pk.x -= move;
    state.obstacles = state.obstacles.filter((ob) => ob.x + ob.w > -80);
    state.pickups = state.pickups.filter((pk) => pk.x > -60 && !pk.taken);

    if (attract) return events;

    const box = playerBox();
    for (const ob of state.obstacles) {
      if (ob.hit || ob.passed) continue;
      if (ob.x + ob.w < PLAYER_X) { ob.passed = true; continue; }
      if (player.invuln > 0) continue;
      if (!boxesOverlap(box, obstacleBox(ob))) continue;
      if (ob.kind === 'puddle') {
        ob.hit = true;
        state.farmerGap = Math.min(1, state.farmerGap + 0.05);
        events |= EVENT_PUDDLE;
        continue;
      }
      ob.hit = true;
      state.lives -= 1;
      state.farmerGap = Math.min(1, state.farmerGap + FARMER_HIT_PUSH);
      player.invuln = 1.2;
      events |= EVENT_HIT;
      if (state.lives <= 0 || state.farmerGap >= 1) {
        state.over = true;
        return events | EVENT_OVER;
      }
    }

    for (const pk of state.pickups) {
      if (pk.taken) continue;
      const pkBox = { x: pk.x - 14, y: pk.y - 14, w: 28, h: 28 };
      if (!boxesOverlap(box, pkBox)) continue;
      pk.taken = true;
      if (pk.kind === 'corn') state.bonus += SCORE_CORN;
      else if (pk.kind === 'feather') state.bonus += SCORE_FEATHER;
      else if (pk.kind === 'heart') state.lives = Math.min(START_LIVES, state.lives + 1);
      events |= EVENT_PICKUP;
    }
    return events;
  }

  function score() {
    return Math.floor(state.distance) * SCORE_PER_METER + state.bonus;
  }

  reset();
  return { state, reset, step, score, stageIndexAt, speedAt, playerBox, obstacleBox, jumpWindowFor };
}

export { STEP };
