// Turkey Run — the game loop and state machine.
// One job: own the frame (title -> playing -> caught/escaped -> restart), read the
// input, step the world, play the sounds for what happened, and paint the result.

import { VIEW_WIDTH, VIEW_HEIGHT } from './config.js';
import { makeRandom } from './random.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { makeWorld, updateWorld } from './world.js';
import { renderGame } from './render.js';
import { applyShotState } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const sound = new SoundBank();
const input = new Input(canvas);

const game = {
  state: 'title', // 'title' | 'playing' | 'paused' | 'caught' | 'escaped'
  world: makeWorld(Date.now() % 2147483647),
  random: makeRandom((Date.now() % 2147483647) || 1),
  bestScore: 0,
  time: 0,
  shotMode: false,
};

function startRun() {
  game.world = makeWorld((Math.random() * 2147483647) | 0);
  game.random = makeRandom(game.world.seed);
  game.state = 'playing';
  sound.unlock();
  sound.gobble();
}

function endRun(kind) {
  game.state = kind;
  if (game.world.score > game.bestScore) game.bestScore = game.world.score;
  if (kind === 'escaped') sound.escapedFanfare();
  else sound.caughtSlide();
}

function playEventSounds(events) {
  for (const event of events) {
    if (event === 'jump') sound.jump();
    else if (event === 'duck') sound.duck();
    else if (event === 'corn') sound.pickup();
    else if (event === 'feather') sound.feather();
    else if (event === 'stumble') sound.stumble();
    else if (event === 'farmerClose') sound.farmerShout();
    else if (event === 'stage') sound.stageBell();
  }
}

function step(dt) {
  game.time += dt;
  if (input.mutePressed) {
    const muted = sound.toggleMute();
    document.getElementById('mute-note').textContent = muted ? 'Muted (M)' : 'Sound on (M)';
  }

  if (game.state === 'title') {
    if (input.startPressed || input.clicked) startRun();
  } else if (game.state === 'playing') {
    if (input.pausePressed) {
      game.state = 'paused';
    } else {
      const events = updateWorld(
        game.world,
        dt,
        { jump: input.jumpPressed, duck: input.duckPressed, duckHeld: input.duckHeld },
        game.random,
      );
      playEventSounds(events);
      if (game.world.finished === 'escaped') endRun('escaped');
      else if (game.world.finished === 'caught') endRun('caught');
    }
  } else if (game.state === 'paused') {
    if (input.pausePressed || input.startPressed) game.state = 'playing';
  } else if (game.state === 'caught' || game.state === 'escaped') {
    if (input.restartPressed || input.clicked) startRun();
  }
  input.consumeFrame();
}

function frame(now) {
  const dt = Math.min(0.05, (now - frame.last) / 1000 || 0.016);
  frame.last = now;
  if (!game.shotMode) step(dt);
  renderGame(ctx, game, game.time);
  renderGame(ctx, game, game.time);
  requestAnimationFrame(frame);
}
frame.last = 0;

// A screenshot state freezes the frame loop's stepping and the clock, so the
// staged pose holds exactly and every ?shot= renders the same frame.
game.shotMode = applyShotState(game);

requestAnimationFrame(frame);

// A small handle for automated play-testing: state, score and distance, plus a
// way to jump the run near the forest gate. The game itself never reads it.
window.__turkeyRun = {
  get state() {
    return game.state;
  },
  get score() {
    return game.world.score;
  },
  get distanceM() {
    return Math.floor(game.world.distanceM);
  },
  get lives() {
    return game.world.lives;
  },
  get farmerGap() {
    return Math.round(game.world.farmer.gap);
  },
  skipTo(distanceM) {
    game.world.distanceM = distanceM;
    game.world.distancePx = distanceM * 3.2;
  },
};
