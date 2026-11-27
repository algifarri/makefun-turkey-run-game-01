// Gobble Run — shared tuning numbers for the turkey escape.
// One place holds every distance, speed and size so the world, the renderer
// and the screenshot autopilot all agree on what the game is.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const GROUND_Y = 560;
export const STEP = 1 / 60;

export const GRAVITY = 2800;
export const JUMP_VELOCITY = 980;
export const DUCK_HEIGHT = 40;
export const STAND_HEIGHT = 66;
export const PLAYER_WIDTH = 76;
export const PLAYER_X = 250;

export const BASE_SPEED = 310;
export const MAX_SPEED = 640;
export const ESCAPE_DISTANCE = 2000;
export const START_LIVES = 3;
export const BEST_KEY = 'gobble-run-best';

// How close the farmer may get before the run ends (1 = caught).
export const FARMER_START_GAP = 0.42;
export const FARMER_HIT_PUSH = 0.26;
export const FARMER_RECOVER_PER_SECOND = 0.012;

// Stages the run passes through on its way to the woods.
export const STAGES = [
  { name: 'Farmyard', from: 0, sky: ['#ffd98a', '#ff9d5c'], ground: '#8a6b3d', grass: '#7fae4e' },
  { name: 'Barn Lane', from: 600, sky: ['#ffb36b', '#e26d4d'], ground: '#7d5a33', grass: '#6d9a44' },
  { name: 'The Kitchen', from: 1200, sky: ['#f7c873', '#c96f3f'], ground: '#6e4a2c', grass: '#5d8440' },
];

export const SCORE_CORN = 25;
export const SCORE_FEATHER = 100;
export const SCORE_PER_METER = 1;
