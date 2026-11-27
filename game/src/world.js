// Turkey Run — the world of one run: the turkey, the chasing farmer, the hazards
// (oven, carving knife, fence, hay bale), the corn and feathers, the three stages
// and every collision. One job: advance the run and say what happened.

import {
  GROUND_Y, TURKEY_X, ESCAPE_DISTANCE_M, PIXELS_PER_METER, SPEED_START, SPEED_MAX,
  SPEED_RAMP_M, JUMP_VELOCITY, GRAVITY, DUCK_TIME, MAX_LIVES, STUMBLE_INVULNERABLE_S,
  FARMER_GAP_START, FARMER_GAP_MIN, FARMER_GAP_MAX, FARMER_GAIN_ON_STUMBLE,
  FARMER_LOSS_ON_CORN, FARMER_CLOSE_WARN, SPAWN_GAP_START, SPAWN_GAP_MIN, SPAWN_JITTER,
  SCORE_PER_METER, SCORE_CORN, SCORE_FEATHER, STAGES,
} from './config.js';
import { pick, range, chance } from './random.js';

export const OBSTACLE_KINDS = ['oven', 'knife', 'fence', 'hay'];

export function makeTurkey() {
  return {
    y: GROUND_Y,
    vy: 0,
    ducking: false,
    duckTimer: 0,
    runPhase: 0,
    invulnerable: 0,
    stumbleTimer: 0,
    onGround: true,
  };
}

export function makeFarmer() {
  return {
    gap: FARMER_GAP_START,
    runPhase: 0,
    shoutTimer: 0,
    lunging: false,
  };
}

export function makeWorld(seed) {
  return {
    seed,
    distanceM: 0,
    distancePx: 0,
    score: 0,
    lives: MAX_LIVES,
    stageIndex: 0,
    stageBanner: 0,
    stageBannerText: STAGES[0].name,
    speed: SPEED_START,
    turkey: makeTurkey(),
    farmer: makeFarmer(),
    obstacles: [],
    pickups: [],
    spawnIn: 420,
    elapsed: 0,
    cornEaten: 0,
    feathersFound: 0,
    obstaclesDodged: 0,
    finished: null, // 'escaped' | 'caught' | null
  };
}

export function currentStage(world) {
  let index = 0;
  for (let i = 0; i < STAGES.length; i++) {
    if (world.distanceM >= STAGES[i].fromM) index = i;
  }
  return index;
}

export function currentSpeed(world) {
  const ramp = Math.min(1, world.distanceM / SPEED_RAMP_M);
  return SPEED_START + (SPEED_MAX - SPEED_START) * ramp;
}

function spawnHazard(world, random) {
  const stage = currentStage(world);
  let kind = pick(random, OBSTACLE_KINDS);
  // The kitchen stage is knife-and-oven country: no gentle fences there.
  if (stage === 2 && kind === 'fence') kind = chance(random, 0.5) ? 'oven' : 'knife';
  // Knives only start swinging once the turkey is past the first stretch.
  if (stage === 0 && kind === 'knife' && world.distanceM < 60) kind = 'hay';
  const x = 1000;
  if (kind === 'oven') {
    world.obstacles.push({ kind, x, w: 74, h: 96, passed: false, flame: random() * 6 });
  } else if (kind === 'knife') {
    world.obstacles.push({ kind, x, w: 30, h: 120, passed: false, swing: range(random, 0, Math.PI * 2), swingSpeed: range(random, 2.2, 3.4) });
  } else if (kind === 'fence') {
    world.obstacles.push({ kind, x, w: 46, h: 58, passed: false });
  } else {
    world.obstacles.push({ kind, x, w: 62, h: 44, passed: false });
  }
  // Corn often trails a hazard as a reward for clearing it.
  if (chance(random, 0.55)) {
    const n = 2 + Math.floor(random() * 3);
    for (let i = 0; i < n; i++) {
      world.pickups.push({ kind: 'corn', x: x + 110 + i * 34, y: GROUND_Y - 52 - (i % 2) * 26 });
    }
  }
  if (chance(random, 0.08)) {
    world.pickups.push({ kind: 'feather', x: x + 190, y: GROUND_Y - 130 });
  }
}

function turkeyBox(turkey) {
  if (turkey.ducking) return { x: TURKEY_X - 26, y: GROUND_Y - 30, w: 56, h: 30 };
  return { x: TURKEY_X - 24, y: turkey.y - 56, w: 48, h: 56 };
}

function obstacleBox(ob) {
  if (ob.kind === 'oven') return { x: ob.x, y: GROUND_Y - ob.h, w: ob.w, h: ob.h };
  if (ob.kind === 'knife') {
    // The blade hangs from its hook and swings like a pendulum; its danger zone
    // is the blade itself, riding the arc below the pivot.
    const swing = Math.sin(ob.swing) * 0.55;
    const tipX = ob.x + 8 + Math.sin(swing) * 96;
    const tipY = GROUND_Y - 178 + Math.cos(swing) * 96;
    return { x: tipX - 13, y: tipY - 70, w: 26, h: 114 };
  }
  if (ob.kind === 'fence') return { x: ob.x, y: GROUND_Y - ob.h, w: ob.w, h: ob.h };
  return { x: ob.x, y: GROUND_Y - ob.h, w: ob.w, h: ob.h };
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function stumble(world) {
  world.lives -= 1;
  world.turkey.invulnerable = STUMBLE_INVULNERABLE_S;
  world.turkey.stumbleTimer = 0.5;
  world.farmer.gap = Math.max(FARMER_GAP_MIN, world.farmer.gap - FARMER_GAIN_ON_STUMBLE);
  world.farmer.lunging = true;
  world.farmer.shoutTimer = 0.9;
  // The farmer only catches the turkey when the lives run out: three stumbles,
  // never a single bad gap — the gap is pressure, not a second death.
  if (world.lives <= 0) {
    world.finished = 'caught';
  }
  return world.finished;
}

// Advance the world one frame. `actions` is { jump, duck } for this frame.
// Returns a list of events the game loop turns into sound and flashes:
// 'jump' | 'duck' | 'corn' | 'feather' | 'stumble' | 'dodge' | 'stage' | 'escaped' | 'caught'.
export function updateWorld(world, dt, actions, random) {
  const events = [];
  world.elapsed += dt;
  world.speed = currentSpeed(world);
  const move = world.speed * dt;
  world.distancePx += move;
  const newDistanceM = world.distancePx / PIXELS_PER_METER;
  world.score += Math.floor(newDistanceM - world.distanceM) * SCORE_PER_METER;
  world.distanceM = newDistanceM;

  const stage = currentStage(world);
  if (stage !== world.stageIndex) {
    world.stageIndex = stage;
    world.stageBanner = 2.2;
    world.stageBannerText = STAGES[stage].name;
    events.push('stage');
  }
  if (world.stageBanner > 0) world.stageBanner -= dt;

  // The turkey: jump, gravity, duck.
  const turkey = world.turkey;
  if (actions.jump && turkey.onGround && !turkey.ducking) {
    turkey.vy = -JUMP_VELOCITY;
    turkey.onGround = false;
    events.push('jump');
  }
  if (actions.duck && turkey.onGround && !turkey.ducking) {
    turkey.ducking = true;
    turkey.duckTimer = DUCK_TIME;
    events.push('duck');
  }
  if (turkey.ducking) {
    turkey.duckTimer -= dt;
    if (turkey.duckTimer <= 0 || !actions.duckHeld) turkey.ducking = false;
  }
  if (!turkey.onGround) {
    turkey.vy += GRAVITY * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= GROUND_Y) {
      turkey.y = GROUND_Y;
      turkey.vy = 0;
      turkey.onGround = true;
    }
  }
  turkey.runPhase += dt * (turkey.onGround ? world.speed / 24 : 6);
  if (turkey.invulnerable > 0) turkey.invulnerable -= dt;
  if (turkey.stumbleTimer > 0) turkey.stumbleTimer -= dt;

  // The farmer: he gains slowly when the turkey dawdles, falls back on corn.
  const farmer = world.farmer;
  farmer.runPhase += dt * (world.speed / 26);
  const drift = turkey.stumbleTimer > 0 ? -26 : 9;
  farmer.gap = Math.min(FARMER_GAP_MAX, Math.max(FARMER_GAP_MIN, farmer.gap + drift * dt));
  if (farmer.gap <= FARMER_CLOSE_WARN && farmer.shoutTimer <= 0) {
    farmer.shoutTimer = 2.6;
    events.push('farmerClose');
  }
  if (farmer.shoutTimer > 0) farmer.shoutTimer -= dt;
  if (farmer.lunging) {
    // The lunge closes the gap fast, but stops short of the turkey: it is
    // pressure, and the gap drifts back out once the stumble is over.
    farmer.gap = Math.max(48, farmer.gap - 40 * dt);
    if (farmer.gap <= 52) farmer.lunging = false;
  }

  // Spawning.
  world.spawnIn -= move;
  if (world.spawnIn <= 0) {
    spawnHazard(world, random);
    const gap = Math.max(SPAWN_GAP_MIN, SPAWN_GAP_START - world.distanceM * 0.16);
    world.spawnIn = gap + range(random, -SPAWN_JITTER / 2, SPAWN_JITTER / 2);
  }

  // Hazards move left, swing, and are counted as dodged once passed.
  for (const ob of world.obstacles) {
    ob.x -= move;
    if (ob.kind === 'knife') ob.swing += ob.swingSpeed * dt;
    if (ob.kind === 'oven') ob.flame += dt * 7;
    if (!ob.passed && ob.x + ob.w < TURKEY_X - 24) {
      ob.passed = true;
      world.obstaclesDodged += 1;
      events.push('dodge');
    }
  }
  world.obstacles = world.obstacles.filter((ob) => ob.x + ob.w > -80);

  // Pickups drift left and are collected on touch.
  for (const pk of world.pickups) {
    pk.x -= move;
    const box = { x: pk.x - 12, y: pk.y - 12, w: 24, h: 24 };
    if (!pk.taken && overlaps(turkeyBox(turkey), box)) {
      pk.taken = true;
      if (pk.kind === 'corn') {
        world.score += SCORE_CORN;
        world.cornEaten += 1;
        farmer.gap = Math.min(FARMER_GAP_MAX, farmer.gap + FARMER_LOSS_ON_CORN);
        events.push('corn');
      } else {
        world.score += SCORE_FEATHER;
        world.feathersFound += 1;
        events.push('feather');
      }
    }
  }
  world.pickups = world.pickups.filter((pk) => !pk.taken && pk.x > -40);

  // Collisions: a stumble costs a life and pulls the farmer closer.
  if (turkey.invulnerable <= 0) {
    for (const ob of world.obstacles) {
      if (overlaps(turkeyBox(turkey), obstacleBox(ob))) {
        stumble(world);
        events.push('stumble');
        if (world.finished === 'caught') events.push('caught');
        break;
      }
    }
  }

  // Escape: the forest gate at the end of the run.
  if (world.finished === null && world.distanceM >= ESCAPE_DISTANCE_M) {
    world.finished = 'escaped';
    events.push('escaped');
  }
  return events;
}
