// Turkey Run — every pixel the game draws, all original vector art on one canvas.
// One job: paint the current state (title, run, caught, escaped) so the scene reads
// at a glance: an autumn farm, a brown turkey mid-run, a farmer on its tail, the
// oven and the carving knife ahead, and a HUD of score, distance and lives.

import { VIEW_WIDTH, VIEW_HEIGHT, GROUND_Y, TURKEY_X, ESCAPE_DISTANCE_M, PIXELS_PER_METER, MAX_LIVES, PALETTE, STAGES } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawCloud(ctx, x, y, scale, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#fff8e6';
  ellipse(ctx, x, y, 34 * scale, 16 * scale);
  ellipse(ctx, x + 26 * scale, y + 4 * scale, 26 * scale, 13 * scale);
  ellipse(ctx, x - 26 * scale, y + 5 * scale, 22 * scale, 12 * scale);
  ctx.restore();
}

function drawBackground(ctx, world, time) {
  const stage = STAGES[world.stageIndex];
  const scroll = world.distancePx;
  // Sky and low autumn sun.
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, stage.sky);
  sky.addColorStop(1, stage.horizon);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_WIDTH, GROUND_Y);
  ctx.fillStyle = '#ffe9a8';
  ellipse(ctx, 830, 76, 42, 42);
  ctx.fillStyle = '#fff3c4';
  ellipse(ctx, 830, 76, 32, 32);
  drawCloud(ctx, 180 - ((scroll * 0.12) % 1100), 70, 1, 0.9);
  drawCloud(ctx, 620 - ((scroll * 0.2) % 1100), 110, 0.7, 0.8);
  drawCloud(ctx, 980 - ((scroll * 0.08) % 1100), 48, 1.2, 0.7);

  // Rolling hills and the barn silhouette on the horizon.
  ctx.fillStyle = stage.grass;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 66);
  for (let x = 0; x <= VIEW_WIDTH; x += 24) {
    const hill = Math.sin((x + scroll * 0.3) / 190) * 16;
    ctx.lineTo(x, GROUND_Y - 66 + hill);
  }
  ctx.lineTo(VIEW_WIDTH, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  const barnX = 700 - ((scroll * 0.5) % 1200);
  ctx.fillStyle = '#a03d28';
  ctx.fillRect(barnX, GROUND_Y - 132, 110, 72);
  ctx.beginPath();
  ctx.moveTo(barnX - 8, GROUND_Y - 132);
  ctx.lineTo(barnX + 55, GROUND_Y - 168);
  ctx.lineTo(barnX + 118, GROUND_Y - 132);
  ctx.closePath();
  ctx.fillStyle = '#7c2c1c';
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.fillRect(barnX + 42, GROUND_Y - 104, 26, 44);
  ctx.strokeStyle = '#7c2c1c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(barnX + 42, GROUND_Y - 82);
  ctx.lineTo(barnX + 68, GROUND_Y - 82);
  ctx.moveTo(barnX + 55, GROUND_Y - 104);
  ctx.lineTo(barnX + 55, GROUND_Y - 60);
  ctx.stroke();

  // The kitchen stage swaps the fence line for a brick wall and a window.
  if (world.stageIndex === 2) {
    ctx.fillStyle = '#8a4a34';
    ctx.fillRect(0, GROUND_Y - 150, VIEW_WIDTH, 150);
    ctx.fillStyle = '#6e3826';
    for (let y = GROUND_Y - 146; y < GROUND_Y - 8; y += 18) {
      for (let x = (y % 36 === 0 ? 0 : -22); x < VIEW_WIDTH; x += 44) {
        ctx.fillRect(x, y, 40, 4);
      }
    }
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(120, GROUND_Y - 132, 90, 70);
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(162, GROUND_Y - 132, 6, 70);
    ctx.fillRect(120, GROUND_Y - 99, 90, 6);
  } else {
    // Fence posts scrolling past.
    ctx.fillStyle = PALETTE.fence;
    for (let i = 0; i < 9; i++) {
      const fx = ((i * 130 - scroll * 1) % 1170 + 1170) % 1170 - 60;
      ctx.fillRect(fx, GROUND_Y - 58, 10, 58);
    }
    ctx.fillRect(0, GROUND_Y - 56, VIEW_WIDTH, 8);
    ctx.fillRect(0, GROUND_Y - 34, VIEW_WIDTH, 8);
  }

  // Ground: dirt with grass tufts and the odd fallen leaf.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, VIEW_HEIGHT - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 10);
  ctx.fillStyle = '#c98a3f';
  for (let i = 0; i < 14; i++) {
    const lx = ((i * 173 - scroll) % 1100 + 1100) % 1100 - 40;
    const ly = GROUND_Y + 22 + ((i * 37) % 38);
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(0.6 + (i % 3) * 0.4);
    ctx.fillRect(-6, -2, 12, 5);
    ctx.restore();
  }
  // The forest gate: the finish line, visible as the turkey nears escape.
  const gateAt = ESCAPE_DISTANCE_M * PIXELS_PER_METER - world.distancePx + TURKEY_X;
  if (gateAt > -100 && gateAt < VIEW_WIDTH + 200) {
    ctx.fillStyle = '#4a6b2f';
    ctx.fillRect(gateAt - 60, GROUND_Y - 150, 14, 150);
    ctx.fillRect(gateAt + 46, GROUND_Y - 150, 14, 150);
    ctx.fillStyle = '#7fae4e';
    ctx.fillRect(gateAt - 70, GROUND_Y - 162, 140, 18);
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('FOREST — FREEDOM!', gateAt, GROUND_Y - 170);
  }
  void time;
}

function drawTurkey(ctx, turkey, time) {
  const bob = turkey.onGround ? Math.sin(turkey.runPhase * 2) * 2 : 0;
  const y = turkey.y + bob;
  const blink = turkey.invulnerable > 0 && Math.floor(time * 12) % 2 === 0;
  ctx.save();
  if (blink) ctx.globalAlpha = 0.35;
  ctx.translate(TURKEY_X, y);

  // Tail feathers, fanned and bouncing with the run.
  for (let i = -2; i <= 2; i++) {
    const sway = Math.sin(turkey.runPhase * 2 + i) * 3;
    ctx.save();
    ctx.rotate(-0.5 + i * 0.32);
    ctx.translate(-26, -26 + sway);
    ctx.fillStyle = i % 2 === 0 ? PALETTE.feather : PALETTE.featherTip;
    ellipse(ctx, 0, 0, 9, 26);
    ctx.restore();
  }
  // Body and wing.
  ctx.fillStyle = PALETTE.turkeyBody;
  ellipse(ctx, 0, -26, 26, 30);
  ctx.fillStyle = PALETTE.turkeyLight;
  ellipse(ctx, 4, -20, 16, 20);
  ctx.fillStyle = PALETTE.turkeyDark;
  const wingFlap = turkey.onGround ? Math.sin(turkey.runPhase * 2) * 4 : -8;
  ctx.save();
  ctx.translate(-4, -28);
  ctx.rotate(wingFlap * 0.06);
  ellipse(ctx, 0, 0, 14, 9);
  ctx.restore();
  // Head, beak and wattle.
  ctx.fillStyle = PALETTE.turkeyBody;
  ellipse(ctx, 22, -52, 12, 12);
  ctx.fillStyle = PALETTE.beak;
  ctx.beginPath();
  ctx.moveTo(30, -54);
  ctx.lineTo(44, -49);
  ctx.lineTo(30, -46);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wattle;
  ellipse(ctx, 32, -42, 4, 7);
  ctx.fillStyle = '#1d1210';
  ellipse(ctx, 25, -55, 2.4, 2.4);
  // Legs, mid-stride.
  ctx.strokeStyle = PALETTE.beak;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const legSwing = turkey.onGround ? Math.sin(turkey.runPhase * 2) * 10 : 6;
  ctx.beginPath();
  ctx.moveTo(-6, -4);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(6, -4);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();
  ctx.restore();
}

function drawFarmer(ctx, farmer, world) {
  const x = TURKEY_X - farmer.gap;
  const bob = Math.sin(farmer.runPhase * 2) * 2;
  ctx.save();
  ctx.translate(x, GROUND_Y + bob);
  // Legs and overalls, arms pumping.
  const swing = Math.sin(farmer.runPhase * 2) * 12;
  ctx.strokeStyle = '#2c3e5e';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -34);
  ctx.lineTo(-4 + swing, 0);
  ctx.moveTo(6, -34);
  ctx.lineTo(6 - swing, 0);
  ctx.stroke();
  ctx.fillStyle = PALETTE.farmerOveralls;
  roundRect(ctx, -14, -62, 30, 32, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerShirt;
  roundRect(ctx, -16, -84, 34, 26, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.farmerSkin;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(14, -78);
  ctx.lineTo(26 - swing * 0.5, -58);
  ctx.moveTo(-12, -78);
  ctx.lineTo(-24 + swing * 0.5, -58);
  ctx.stroke();
  // Head, beard, straw hat.
  ctx.fillStyle = PALETTE.farmerSkin;
  ellipse(ctx, 2, -96, 12, 13);
  ctx.fillStyle = '#e8e0c8';
  ellipse(ctx, 2, -88, 10, 7);
  ctx.fillStyle = PALETTE.farmerHat;
  ellipse(ctx, 2, -106, 20, 6);
  ctx.fillRect(-12, -122, 28, 16);
  ctx.fillStyle = '#1d1210';
  ellipse(ctx, 6, -98, 2, 2);
  ctx.strokeStyle = '#1d1210';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(2, -92);
  ctx.quadraticCurveTo(8, -88, 14, -92);
  ctx.stroke();
  ctx.restore();

  // His shout, when he is closing in: above his hat, clear of the turkey's jump arc.
  if (farmer.gap < 70 && farmer.shoutTimer > 0) {
    ctx.save();
    ctx.fillStyle = '#fff3d6';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    roundRect(ctx, x - 58, GROUND_Y - 216, 168, 34, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HEY! GET BACK HERE!', x + 26, GROUND_Y - 194);
    ctx.restore();
  }
}

function drawOven(ctx, ob, time) {
  const flicker = Math.sin(ob.flame + time * 2) * 3;
  ctx.fillStyle = PALETTE.ovenBody;
  roundRect(ctx, ob.x, GROUND_Y - ob.h, ob.w, ob.h, 8);
  ctx.fill();
  ctx.fillStyle = '#46464f';
  ctx.fillRect(ob.x, GROUND_Y - ob.h, ob.w, 10);
  ctx.fillStyle = PALETTE.ovenDoor;
  roundRect(ctx, ob.x + 10, GROUND_Y - 62, ob.w - 20, 44, 6);
  ctx.fill();
  // Fire glowing in the oven window.
  ctx.fillStyle = PALETTE.flame;
  ellipse(ctx, ob.x + ob.w / 2, GROUND_Y - 40, 14 + flicker * 0.3, 12);
  ctx.fillStyle = PALETTE.flameCore;
  ellipse(ctx, ob.x + ob.w / 2, GROUND_Y - 38, 8, 7);
  ctx.fillStyle = '#dfe6ee';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', ob.x + ob.w / 2, GROUND_Y - 76);
  // Chimney smoke.
  ctx.fillStyle = 'rgba(240,240,240,0.55)';
  ellipse(ctx, ob.x + ob.w - 12, GROUND_Y - ob.h - 14 - Math.sin(time * 3) * 4, 7, 9);
}

function drawKnife(ctx, ob) {
  const swing = Math.sin(ob.swing) * 0.55;
  const pivotX = ob.x + 8;
  const pivotY = GROUND_Y - 178;
  // The blade hangs from its hook and swings like a pendulum: its tip rides the
  // arc below the pivot, the handle at the top of the blade, the point at the bottom.
  const tipX = pivotX + Math.sin(swing) * 96;
  const tipY = pivotY + Math.cos(swing) * 96;
  ctx.save();
  ctx.strokeStyle = '#8a8f98';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(pivotX, GROUND_Y - 200);
  ctx.lineTo(pivotX, pivotY);
  ctx.lineTo(tipX, tipY - 58);
  ctx.stroke();
  ctx.translate(tipX, tipY);
  ctx.rotate(-swing);
  ctx.fillStyle = PALETTE.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(-7, -52);
  ctx.lineTo(7, -52);
  ctx.lineTo(7, 26);
  ctx.lineTo(0, 44);
  ctx.lineTo(-7, 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.knifeHandle;
  roundRect(ctx, -6, -70, 12, 22, 5);
  ctx.fill();
  ctx.restore();
  // A warning glint where the blade will fall.
  ctx.fillStyle = 'rgba(255,210,62,0.5)';
  ellipse(ctx, ob.x + 8, GROUND_Y - 4, 16, 4);
}

function drawFence(ctx, ob) {
  ctx.fillStyle = PALETTE.fence;
  ctx.fillRect(ob.x, GROUND_Y - ob.h, 8, ob.h);
  ctx.fillRect(ob.x + ob.w - 8, GROUND_Y - ob.h, 8, ob.h);
  ctx.fillRect(ob.x, GROUND_Y - ob.h, ob.w, 8);
  ctx.fillRect(ob.x, GROUND_Y - ob.h + 24, ob.w, 8);
}

function drawHay(ctx, ob) {
  ctx.fillStyle = PALETTE.hay;
  ellipse(ctx, ob.x + ob.w / 2, GROUND_Y - ob.h / 2, ob.w / 2, ob.h / 2);
  ctx.strokeStyle = '#b98f2e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(ob.x + ob.w / 2, GROUND_Y - ob.h / 2, ob.w / 2 - 8, ob.h / 2 - 8, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawPickups(ctx, world, time) {
  for (const pk of world.pickups) {
    const bobY = Math.sin(time * 4 + pk.x * 0.05) * 3;
    if (pk.kind === 'corn') {
      ctx.fillStyle = PALETTE.corn;
      ellipse(ctx, pk.x, pk.y + bobY, 10, 14);
      ctx.fillStyle = '#b98f2e';
      ctx.fillRect(pk.x - 1, pk.y + bobY - 8, 2, 16);
    } else {
      ctx.fillStyle = '#e8f4ff';
      ctx.save();
      ctx.translate(pk.x, pk.y + bobY);
      ctx.rotate(Math.sin(time * 3) * 0.3);
      ellipse(ctx, 0, 0, 7, 16);
      ctx.fillStyle = '#ffd23e';
      ellipse(ctx, 0, -8, 4, 8);
      ctx.restore();
    }
  }
}

function drawHearts(ctx, lives) {
  for (let i = 0; i < MAX_LIVES; i++) {
    const x = 24 + i * 30;
    const y = 30;
    ctx.fillStyle = i < lives ? PALETTE.heart : 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    ctx.bezierCurveTo(x - 11, y - 2, x - 6, y - 12, x, y - 5);
    ctx.bezierCurveTo(x + 6, y - 12, x + 11, y - 2, x, y + 8);
    ctx.closePath();
    ctx.fill();
  }
}

function drawHud(ctx, world) {
  // Top bar.
  ctx.fillStyle = 'rgba(58,36,18,0.55)';
  roundRect(ctx, 12, 10, 380, 62, 12);
  ctx.fill();
  drawHearts(ctx, world.lives);
  ctx.fillStyle = '#fff3d6';
  ctx.textAlign = 'left';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(`SCORE ${world.score}`, 110, 36);
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(`${Math.floor(world.distanceM)} m  ·  ${STAGES[world.stageIndex].name}`, 110, 58);

  // Farmer closeness meter, right side.
  ctx.fillStyle = 'rgba(58,36,18,0.55)';
  roundRect(ctx, VIEW_WIDTH - 232, 10, 220, 62, 12);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('FARMER', VIEW_WIDTH - 220, 30);
  const closeness = 1 - (world.farmer.gap - 26) / (220 - 26);
  ctx.fillStyle = '#3f5a2a';
  roundRect(ctx, VIEW_WIDTH - 220, 40, 196, 16, 8);
  ctx.fill();
  ctx.fillStyle = closeness > 0.7 ? '#e03a2f' : '#ffd23e';
  roundRect(ctx, VIEW_WIDTH - 220, 40, Math.max(8, 196 * closeness), 16, 8);
  ctx.fill();

  // Escape progress: a thin track along the bottom.
  const progress = Math.min(1, world.distanceM / ESCAPE_DISTANCE_M);
  ctx.fillStyle = 'rgba(58,36,18,0.5)';
  ctx.fillRect(0, VIEW_HEIGHT - 14, VIEW_WIDTH, 14);
  ctx.fillStyle = '#7fae4e';
  ctx.fillRect(0, VIEW_HEIGHT - 14, VIEW_WIDTH * progress, 14);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`FOREST ${Math.max(0, Math.ceil(ESCAPE_DISTANCE_M - world.distanceM))} m`, VIEW_WIDTH - 8, VIEW_HEIGHT - 3);

  // Stage banner.
  if (world.stageBanner > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, world.stageBanner);
    ctx.fillStyle = 'rgba(58,36,18,0.75)';
    roundRect(ctx, VIEW_WIDTH / 2 - 150, 96, 300, 46, 12);
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.stageBannerText, VIEW_WIDTH / 2, 126);
    ctx.restore();
  }
}

function drawTitle(ctx, world, time) {
  ctx.fillStyle = 'rgba(58,36,18,0.45)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  // Title card.
  ctx.fillStyle = '#fff3d6';
  roundRect(ctx, VIEW_WIDTH / 2 - 330, 56, 660, 240, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#a03d28';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TURKEY RUN', VIEW_WIDTH / 2, 138);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('Escape the Dinner Table!', VIEW_WIDTH / 2, 176);
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', VIEW_WIDTH / 2, 206);
  ctx.fillText('Outrun him 1,200 m to the forest — dodge the oven,', VIEW_WIDTH / 2, 230);
  ctx.fillText('duck the carving knife, grab the corn on the way.', VIEW_WIDTH / 2, 254);
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('SPACE / CLICK — jump      ↓ / S — duck      P — pause      M — mute', VIEW_WIDTH / 2, 282);

  // The turkey and the farmer posing on the title screen.
  const bounce = Math.sin(time * 3) * 4;
  ctx.save();
  ctx.translate(0, bounce);
  drawTurkey(ctx, { ...world.turkey, y: 400, runPhase: time * 4, onGround: true, invulnerable: 0, ducking: false }, time);
  ctx.restore();
  drawFarmer(ctx, { gap: 150, runPhase: time * 4, shoutTimer: 0 }, world);

  // Start prompt, blinking.
  if (Math.floor(time * 2) % 2 === 0) {
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('PRESS SPACE OR CLICK TO RUN!', VIEW_WIDTH / 2, 480);
  }
  if (world.bestScore > 0) {
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(`BEST SCORE THIS VISIT: ${world.bestScore}`, VIEW_WIDTH / 2, 510);
  }
}

function drawEnd(ctx, world, kind, time) {
  const escaped = kind === 'escaped';
  ctx.fillStyle = escaped ? 'rgba(46,90,40,0.55)' : 'rgba(120,30,20,0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = '#fff3d6';
  roundRect(ctx, VIEW_WIDTH / 2 - 320, 90, 640, 260, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = escaped ? '#2e5a28' : '#a03d28';
  ctx.font = 'bold 58px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', VIEW_WIDTH / 2, 168);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '20px Georgia, serif';
  ctx.fillText(
    escaped
      ? 'You made it to the forest. No Thanksgiving dinner for you!'
      : 'The farmer got you... Thanksgiving dinner awaits.',
    VIEW_WIDTH / 2, 206,
  );
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(
    `SCORE ${world.score}   ·   ${Math.floor(world.distanceM)} m   ·   ${world.obstaclesDodged} hazards dodged   ·   ${world.cornEaten} corn`,
    VIEW_WIDTH / 2, 248,
  );
  ctx.font = '17px Georgia, serif';
  ctx.fillText(
    escaped ? 'A narrow escape — the farmer is still looking for you.' : 'Three stumbles and he was on you. Run again, faster!',
    VIEW_WIDTH / 2, 284,
  );
  if (Math.floor(time * 2) % 2 === 0) {
    ctx.fillStyle = escaped ? '#2e5a28' : '#a03d28';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', VIEW_WIDTH / 2, 330);
  }
  // The turkey, free or in the farmer's arms.
  if (escaped) {
    ctx.save();
    ctx.translate(0, Math.sin(time * 3) * 5);
    drawTurkey(ctx, { ...world.turkey, y: 430, runPhase: time * 5, onGround: true, invulnerable: 0, ducking: false }, time);
    ctx.restore();
  } else {
    drawFarmer(ctx, { gap: 60, runPhase: 0, shoutTimer: 0 }, world);
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('"GOTCHA, DINNER!"', 150, GROUND_Y - 180);
  }
}

export function renderGame(ctx, game, time) {
  const { world } = game;
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  drawBackground(ctx, world, time);
  for (const ob of world.obstacles) {
    if (ob.kind === 'oven') drawOven(ctx, ob, time);
    else if (ob.kind === 'knife') drawKnife(ctx, ob);
    else if (ob.kind === 'fence') drawFence(ctx, ob);
    else drawHay(ctx, ob);
  }
  drawPickups(ctx, world, time);
  drawFarmer(ctx, world.farmer, world);
  drawTurkey(ctx, world.turkey, time);
  if (game.state === 'playing' || game.state === 'paused') {
    drawHud(ctx, world);
    if (game.state === 'paused') {
      ctx.fillStyle = 'rgba(58,36,18,0.6)';
      ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
      ctx.fillStyle = '#fff3d6';
      ctx.font = 'bold 44px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED', VIEW_WIDTH / 2, VIEW_HEIGHT / 2 - 10);
      ctx.font = '18px Georgia, serif';
      ctx.fillText('Press P to keep running', VIEW_WIDTH / 2, VIEW_HEIGHT / 2 + 24);
    }
  } else if (game.state === 'title') {
    drawTitle(ctx, world, time);
  } else if (game.state === 'caught' || game.state === 'escaped') {
    drawHud(ctx, world);
    drawEnd(ctx, world, game.state, time);
  }
}
