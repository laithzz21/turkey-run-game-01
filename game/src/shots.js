// Turkey Run — screenshot states for the maker's own renders (?shot=title|play|caught|escaped).
// One job: put the real game into a fixed, readable pose for each screenshot, using
// the same world and renderer the player sees — no fake scene, just a staged run.

import { GROUND_Y } from './config.js';
import { makeWorld, updateWorld } from './world.js';
import { makeRandom } from './random.js';

function stagePlayScene(game) {
  // A mid-run moment with everything in frame: the turkey jumping an oven, a
  // carving knife swinging ahead, corn to grab, the farmer closing in, HUD full.
  const world = game.world;
  world.distanceM = 342;
  world.distancePx = 342 * 3.2;
  world.score = 1250;
  world.lives = 2;
  world.stageIndex = 1;
  world.stageBanner = 0;
  world.stageBannerText = 'THE BARN';
  world.turkey.y = GROUND_Y - 110;
  world.turkey.vy = 180;
  world.turkey.onGround = false;
  world.turkey.runPhase = 3.1;
  world.farmer.gap = 62;
  world.farmer.runPhase = 2.4;
  world.farmer.shoutTimer = 1.5;
  world.obstacles = [
    { kind: 'oven', x: 330, w: 74, h: 96, passed: false, flame: 1.2 },
    { kind: 'knife', x: 620, w: 30, h: 120, passed: false, swing: 0.35, swingSpeed: 2.8 },
    { kind: 'hay', x: 830, w: 62, h: 44, passed: false },
  ];
  world.pickups = [
    { kind: 'corn', x: 470, y: GROUND_Y - 52 },
    { kind: 'corn', x: 504, y: GROUND_Y - 78 },
    { kind: 'corn', x: 538, y: GROUND_Y - 52 },
    { kind: 'feather', x: 700, y: GROUND_Y - 130 },
  ];
}

function stageCaughtScene(game) {
  // The end of a run that went wrong: no lives left, the farmer on the turkey.
  const world = game.world;
  world.distanceM = 512;
  world.distancePx = 512 * 3.2;
  world.score = 1840;
  world.lives = 0;
  world.stageIndex = 1;
  world.stageBanner = 0;
  world.obstaclesDodged = 14;
  world.cornEaten = 9;
  world.turkey.y = GROUND_Y;
  world.turkey.onGround = true;
  world.turkey.runPhase = 0;
  world.farmer.gap = 46;
  world.farmer.runPhase = 0;
  world.farmer.shoutTimer = 0;
  world.obstacles = [{ kind: 'oven', x: 700, w: 74, h: 96, passed: false, flame: 2.0 }];
  world.pickups = [];
  game.state = 'caught';
}

function stageEscapedScene(game) {
  // The winning end: the full 1,200 m behind the turkey, forest gate reached.
  const world = game.world;
  world.distanceM = 1200;
  world.distancePx = 1200 * 3.2;
  world.score = 4860;
  world.lives = 1;
  world.stageIndex = 2;
  world.stageBanner = 0;
  world.obstaclesDodged = 41;
  world.cornEaten = 23;
  world.feathersFound = 2;
  world.turkey.y = GROUND_Y;
  world.turkey.onGround = true;
  world.turkey.runPhase = 1.2;
  world.farmer.gap = 210;
  world.farmer.runPhase = 1.0;
  world.farmer.shoutTimer = 0;
  world.obstacles = [];
  world.pickups = [];
  game.state = 'escaped';
}

// Read ?shot= from the page URL and stage that state. Returns true when a
// screenshot state was applied. The 'play' state also runs a few simulated
// seconds first so the world behind the staged pose is a real, played world.
export function applyShotState(game) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return false;
  // Freeze the clock at a blink-on moment, so the title and end prompts are
  // always visible in the render and every ?shot= renders the same frame.
  game.time = 0.25;
  const random = makeRandom(20261127);
  if (shot === 'title') {
    game.state = 'title';
    return true;
  }
  if (shot === 'play') {
    game.state = 'playing';
    // Let the real update loop run a short stretch so spawns and motion are genuine.
    for (let i = 0; i < 120; i++) updateWorld(game.world, 1 / 60, { jump: false, duck: false, duckHeld: false }, random);
    stagePlayScene(game);
    return true;
  }
  if (shot === 'caught') {
    stageCaughtScene(game);
    return true;
  }
  if (shot === 'escaped') {
    stageEscapedScene(game);
    return true;
  }
  return false;
}

// A fixed seed per screenshot run, so the same ?shot= always renders the same run.
export function shotSeed() {
  return 20261127;
}

export function makeShotWorld() {
  return makeWorld(shotSeed());
}
