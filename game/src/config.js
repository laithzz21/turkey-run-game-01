// Turkey Run: Escape the Dinner Table — tuning constants and the autumn palette.
// One job: every number and colour the rest of the game reads, in one place, so the
// feel of the run (speed, jump, farmer pressure, stage changes) is tuned here.

export const VIEW_WIDTH = 960;
export const VIEW_HEIGHT = 540;
export const GROUND_Y = 468;
export const TURKEY_X = 190;

// The run: how far the turkey must travel to reach the forest gate and escape.
export const ESCAPE_DISTANCE_M = 1200;
export const PIXELS_PER_METER = 3.2;

// Speed ramps up as the turkey gets further from the farmhouse.
export const SPEED_START = 250;
export const SPEED_MAX = 430;
export const SPEED_RAMP_M = 900;

// The turkey's jump and duck.
export const JUMP_VELOCITY = 760;
export const GRAVITY = 2100;
export const DUCK_TIME = 0.55;

// Lives: three stumbles and the farmer catches the turkey.
export const MAX_LIVES = 3;
export const STUMBLE_INVULNERABLE_S = 1.6;

// The farmer: he trails behind the turkey; a stumble pulls him closer, corn pushes him back.
export const FARMER_GAP_START = 150;
export const FARMER_GAP_MIN = 26;
export const FARMER_GAP_MAX = 220;
export const FARMER_GAIN_ON_STUMBLE = 58;
export const FARMER_LOSS_ON_CORN = 6;
export const FARMER_CLOSE_WARN = 70;

// Spawning: the gap between hazards shrinks as the run goes on.
export const SPAWN_GAP_START = 430;
export const SPAWN_GAP_MIN = 250;
export const SPAWN_JITTER = 120;

// Scores.
export const SCORE_PER_METER = 1;
export const SCORE_CORN = 50;
export const SCORE_FEATHER = 150;

// The three stages of the escape: farmyard, barn and kitchen yard, then the kitchen.
export const STAGES = [
  { fromM: 0, name: 'THE FARMYARD', sky: '#f7c873', horizon: '#e89a4e', ground: '#a9702f', grass: '#7fae4e' },
  { fromM: 400, name: 'THE BARN', sky: '#f2a95e', horizon: '#d97e3f', ground: '#96602a', grass: '#6f9c46' },
  { fromM: 800, name: 'THE KITCHEN', sky: '#e88a4f', horizon: '#c65f33', ground: '#8a5a3a', grass: '#5d8440' },
];

// Autumn palette, shared by every drawing routine.
export const PALETTE = {
  turkeyBody: '#8a5a2b',
  turkeyDark: '#6b421e',
  turkeyLight: '#b07a3e',
  feather: '#5d3a1a',
  featherTip: '#c98a3f',
  wattle: '#d43d2a',
  beak: '#e8a13a',
  farmerShirt: '#4a7a3f',
  farmerOveralls: '#3f5a8a',
  farmerHat: '#d9b45b',
  farmerSkin: '#e8b98a',
  ovenBody: '#5b5b66',
  ovenDoor: '#2e2e36',
  flame: '#ff9a2a',
  flameCore: '#ffd23e',
  knifeBlade: '#dfe6ee',
  knifeHandle: '#4a2f1d',
  hay: '#e0b64f',
  fence: '#7a4a22',
  corn: '#ffd23e',
  heart: '#e03a2f',
  ink: '#3a2412',
  cream: '#fff3d6',
};
