// Gobble Run — everything the eye sees, drawn on one canvas with plain 2D
// shapes: the farmyard, the barn lane and the kitchen, the turkey, the
// farmer closing in, the hazards, the HUD and the four screens.
import { GROUND_Y, STAGES, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_WIN = 'win';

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

function drawCloud(ctx, x, y, scale, color) {
  ctx.fillStyle = color;
  ellipse(ctx, x, y, 42 * scale, 20 * scale);
  ellipse(ctx, x - 30 * scale, y + 6 * scale, 28 * scale, 15 * scale);
  ellipse(ctx, x + 32 * scale, y + 6 * scale, 30 * scale, 16 * scale);
}

function drawTurkey(ctx, x, feetY, scale, runPhase, ducking, blink) {
  ctx.save();
  // While invulnerable the turkey flickers but never vanishes: a screenshot
  // taken mid-flicker still shows the hero.
  if (blink && Math.floor(runPhase * 14) % 2 === 0) ctx.globalAlpha = 0.35;
  ctx.translate(x, feetY);
  ctx.scale(scale, scale);
  const squash = ducking ? 0.62 : 1;
  const legSwing = Math.sin(runPhase * 10) * (ducking ? 2 : 9);
  const airBob = ducking ? 0 : Math.abs(Math.sin(runPhase * 10)) * -3;

  // Tail fan: five fanned feathers behind the body.
  ctx.save();
  ctx.translate(-26, -34 + airBob);
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.34);
    ctx.fillStyle = i % 2 === 0 ? '#8a5a2b' : '#a06a33';
    ctx.beginPath();
    ctx.ellipse(-16, -14, 9, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d3a17';
    ctx.beginPath();
    ctx.ellipse(-16, -26, 5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Legs, pumping as it runs.
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -12);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(8, -12);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();

  // Body.
  ctx.fillStyle = '#7a4a22';
  ctx.save();
  ctx.translate(0, -30 + airBob);
  ctx.scale(1, squash);
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#5d3413';
  ctx.beginPath();
  ctx.ellipse(-4, -2, 20, 13, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Neck and head.
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(20, -58 + airBob, 12, 30);
  ctx.fillStyle = '#a06a33';
  ellipse(ctx, 28, -62 + airBob, 13, 12);
  // Beak and wattle.
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(38, -64 + airBob);
  ctx.lineTo(52, -59 + airBob);
  ctx.lineTo(38, -55 + airBob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.ellipse(34, -50 + airBob, 4, 7, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#1f2937';
  ellipse(ctx, 31, -65 + airBob, 2.6, 2.6);
  ctx.fillStyle = '#ffffff';
  ellipse(ctx, 32, -66 + airBob, 1, 1);
  ctx.restore();
}

function drawFarmer(ctx, x, feetY, runPhase) {
  ctx.save();
  ctx.translate(x, feetY);
  const swing = Math.sin(runPhase * 10) * 8;
  // Legs in overalls, mid-chase.
  ctx.strokeStyle = '#3b4a6b';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -34);
  ctx.lineTo(-8 + swing, 0);
  ctx.moveTo(8, -34);
  ctx.lineTo(8 - swing, 0);
  ctx.stroke();
  // Body: checked shirt and overalls.
  ctx.fillStyle = '#b91c1c';
  roundRect(ctx, -20, -72, 40, 42, 8);
  ctx.fill();
  ctx.fillStyle = '#3b4a6b';
  ctx.fillRect(-16, -44, 32, 14);
  // Arms pumping forward, one hand gripping a carving fork.
  ctx.strokeStyle = '#b91c1c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(14, -62);
  ctx.lineTo(30 - swing, -44);
  ctx.moveTo(-14, -62);
  ctx.lineTo(-28 + swing, -46);
  ctx.stroke();
  ctx.strokeStyle = '#9ca3af';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(30 - swing, -44);
  ctx.lineTo(40 - swing, -58);
  ctx.moveTo(36 - swing, -50);
  ctx.lineTo(44 - swing, -62);
  ctx.stroke();
  // Head with a straw hat and a very determined moustache.
  ctx.fillStyle = '#f2c89b';
  ellipse(ctx, 0, -82, 13, 13);
  ctx.fillStyle = '#e8c15a';
  ctx.beginPath();
  ctx.ellipse(0, -90, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-11, -104, 22, 14);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-8, -78, 16, 4);
  ctx.restore();
}

function drawObstacle(ctx, ob, time) {
  const { x, y, w, h, kind } = ob;
  ctx.save();
  if (kind === 'fence') {
    ctx.fillStyle = '#8d6e3f';
    ctx.fillRect(x, y + 6, w, h - 6);
    ctx.fillStyle = '#a9834f';
    ctx.fillRect(x - 6, y + 12, w + 12, 10);
    ctx.fillRect(x - 6, y + 44, w + 12, 10);
    ctx.fillStyle = '#6b4f2a';
    ctx.beginPath();
    ctx.moveTo(x, y + 6);
    ctx.lineTo(x + w / 2, y - 8);
    ctx.lineTo(x + w, y + 6);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'hay') {
    ctx.fillStyle = '#d9a441';
    ellipse(ctx, x + w / 2, y + h / 2, w / 2, h / 2);
    ctx.strokeStyle = '#a67c2e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2 - 8, h / 2 - 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 8, y + h / 2);
    ctx.lineTo(x + w - 8, y + h / 2);
    ctx.stroke();
  } else if (kind === 'crate') {
    ctx.fillStyle = '#b0824a';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#7d5a2e';
    ctx.lineWidth = 4;
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y + h);
    ctx.moveTo(x + w, y);
    ctx.lineTo(x, y + h);
    ctx.stroke();
  } else if (kind === 'pitchfork') {
    ctx.strokeStyle = '#7d5a2e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + h);
    ctx.lineTo(x + w / 2, y + 22);
    ctx.stroke();
    ctx.strokeStyle = '#c0c8d0';
    ctx.lineWidth = 4;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + w / 2 + i * 10, y + 24);
      ctx.lineTo(x + w / 2 + i * 10, y + 2);
      ctx.stroke();
    }
  } else if (kind === 'oven') {
    ctx.fillStyle = '#4b5563';
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.fillStyle = '#1f2937';
    roundRect(ctx, x + 10, y + 14, w - 20, 52, 6);
    ctx.fill();
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + 40, 16, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + 40, 8, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9ca3af';
    ctx.fillRect(x + 12, y + h - 22, w - 24, 6);
    ctx.fillStyle = '#6b7280';
    ctx.fillRect(x + w / 2 - 4, y - 18, 8, 18);
  } else if (kind === 'pot') {
    ctx.fillStyle = '#374151';
    roundRect(ctx, x, y + 8, w, h - 8, 10);
    ctx.fill();
    ctx.fillStyle = '#6b7280';
    ctx.fillRect(x - 6, y + 4, w + 12, 8);
    ctx.fillStyle = '#e5e7eb';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + 6, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    // Steam curls.
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + w / 2 - 8, y);
    ctx.quadraticCurveTo(x + w / 2 - 14, y - 14, x + w / 2 - 6, y - 24);
    ctx.moveTo(x + w / 2 + 10, y);
    ctx.quadraticCurveTo(x + w / 2 + 16, y - 14, x + w / 2 + 8, y - 24);
    ctx.stroke();
  } else if (kind === 'pin') {
    ctx.fillStyle = '#c89b6a';
    roundRect(ctx, x + 8, y + 4, w - 16, h - 8, 10);
    ctx.fill();
    ctx.fillStyle = '#8d6e3f';
    ctx.fillRect(x, y + 8, 10, h - 16);
    ctx.fillRect(x + w - 10, y + 8, 10, h - 16);
  } else if (kind === 'puddle') {
    ctx.fillStyle = '#6b4a2f';
    ellipse(ctx, x + w / 2, y + h / 2, w / 2, h / 2 + 4);
    ctx.fillStyle = '#8a6a45';
    ellipse(ctx, x + w / 2 - 18, y + h / 2 - 2, 22, 4);
  } else if (kind === 'knife') {
    const swing = Math.sin(time * 2.4 + ob.phase);
    const tip = 380 + (swing + 1) * 60;
    ctx.save();
    ctx.translate(x + w / 2, 0);
    ctx.rotate(swing * 0.22);
    ctx.fillStyle = '#3f2d1e';
    ctx.fillRect(-7, 0, 14, 64);
    ctx.fillStyle = '#d7dee8';
    ctx.beginPath();
    ctx.moveTo(-9, 60);
    ctx.lineTo(9, 60);
    ctx.lineTo(0, 60 + tip - 60);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(-4, 70);
    ctx.lineTo(4, 70);
    ctx.lineTo(0, 60 + tip - 70);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawPickup(ctx, pk, time) {
  const bob = Math.sin(time * 3 + pk.x * 0.05) * 3;
  ctx.save();
  ctx.translate(pk.x, pk.y + bob);
  if (pk.kind === 'corn') {
    ctx.fillStyle = '#facc15';
    ellipse(ctx, 0, 0, 10, 15);
    ctx.fillStyle = '#65a30d';
    ctx.beginPath();
    ctx.moveTo(-10, 8);
    ctx.lineTo(-16, 20);
    ctx.lineTo(-4, 14);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(10, 8);
    ctx.lineTo(16, 20);
    ctx.lineTo(4, 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#a16207';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-5, -10);
    ctx.lineTo(-5, 10);
    ctx.moveTo(0, -12);
    ctx.lineTo(0, 12);
    ctx.moveTo(5, -10);
    ctx.lineTo(5, 10);
    ctx.stroke();
  } else if (pk.kind === 'feather') {
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 20, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff7d6';
    ctx.beginPath();
    ctx.ellipse(-3, -6, 3, 9, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(4, 18);
    ctx.lineTo(10, 26);
    ctx.stroke();
  } else if (pk.kind === 'heart') {
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.bezierCurveTo(-16, -2, -10, -14, 0, -6);
    ctx.bezierCurveTo(10, -14, 16, -2, 0, 12);
    ctx.fill();
  }
  ctx.restore();
}

function drawBackground(ctx, state) {
  const stage = STAGES[state.stageIndex];
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  grad.addColorStop(0, stage.sky[0]);
  grad.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_WIDTH, GROUND_Y + 2);

  // Sun.
  ctx.fillStyle = '#fff3c4';
  ellipse(ctx, 1080, 96, 46, 46);
  ctx.fillStyle = '#ffe27a';
  ellipse(ctx, 1080, 96, 34, 34);

  // Clouds drift slowly with the run.
  for (let i = 0; i < 5; i += 1) {
    const cx = ((i * 397 - state.distance * 6) % (VIEW_WIDTH + 360) + VIEW_WIDTH + 360) % (VIEW_WIDTH + 360) - 180;
    drawCloud(ctx, cx, 70 + i * 26, 0.8 + (i % 3) * 0.25, 'rgba(255,255,255,0.85)');
  }

  // Rolling hills.
  ctx.fillStyle = 'rgba(90,130,60,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_WIDTH; x += 40) {
    ctx.lineTo(x, GROUND_Y - 60 - Math.sin((x + state.distance * 4) * 0.006) * 34);
  }
  ctx.lineTo(VIEW_WIDTH, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  if (state.stageIndex < 2) {
    // Farmhouse and barn on the horizon.
    const bx = ((900 - state.distance * 14) % (VIEW_WIDTH + 700) + VIEW_WIDTH + 700) % (VIEW_WIDTH + 700) - 350;
    ctx.fillStyle = '#b45309';
    ctx.fillRect(bx, GROUND_Y - 150, 150, 150);
    ctx.fillStyle = '#7c2d12';
    ctx.beginPath();
    ctx.moveTo(bx - 12, GROUND_Y - 150);
    ctx.lineTo(bx + 75, GROUND_Y - 210);
    ctx.lineTo(bx + 162, GROUND_Y - 150);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(bx + 28, GROUND_Y - 120, 26, 26);
    ctx.fillRect(bx + 96, GROUND_Y - 120, 26, 26);
    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(bx + 62, GROUND_Y - 70, 26, 70);
  } else {
    // The kitchen: a big window and hanging pans behind the run.
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(90, 90, 220, 180);
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 8;
    ctx.strokeRect(90, 90, 220, 180);
    ctx.beginPath();
    ctx.moveTo(200, 90);
    ctx.lineTo(200, 270);
    ctx.moveTo(90, 180);
    ctx.lineTo(310, 180);
    ctx.stroke();
    ctx.fillStyle = '#60a5fa';
    ctx.beginPath();
    ctx.arc(150, 140, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#374151';
    for (let i = 0; i < 3; i += 1) {
      ellipse(ctx, 480 + i * 90, 120, 26, 8);
      ctx.fillRect(474 + i * 90, 60, 4, 56);
    }
  }

  // Ground and a grass strip.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, VIEW_HEIGHT - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 14);
  // Fence posts scrolling past in the farm stages.
  if (state.stageIndex < 2) {
    ctx.fillStyle = '#8d6e3f';
    const offset = (state.distance * 24) % 130;
    for (let x = -offset; x < VIEW_WIDTH; x += 130) {
      ctx.fillRect(x, GROUND_Y - 46, 8, 46);
      ctx.fillRect(x - 4, GROUND_Y - 52, 16, 8);
    }
    ctx.fillRect(0, GROUND_Y - 34, VIEW_WIDTH, 6);
  }
}

function drawHud(ctx, state, score, muted) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,16,8,0.55)';
  roundRect(ctx, 16, 14, 330, 92, 12);
  ctx.fill();
  ctx.fillStyle = '#fff7d6';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SCORE ${score}`, 32, 38);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(`Distance ${Math.floor(state.distance)} m / 2000 m`, 32, 70);
  ctx.fillStyle = '#fff7d6';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText(STAGES[state.stageIndex].name, 32, 94);

  // Lives as hearts, top right.
  for (let i = 0; i < 3; i += 1) {
    ctx.save();
    ctx.translate(VIEW_WIDTH - 40 - i * 44, 40);
    ctx.fillStyle = i < state.lives ? '#ef4444' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.bezierCurveTo(-16, -2, -10, -14, 0, -6);
    ctx.bezierCurveTo(10, -14, 16, -2, 0, 12);
    ctx.fill();
    ctx.restore();
  }

  // The farmer's proximity: the closer he gets, the redder the bar.
  const gap = state.farmerGap;
  ctx.fillStyle = 'rgba(20,16,8,0.55)';
  roundRect(ctx, 16, VIEW_HEIGHT - 46, 330, 30, 10);
  ctx.fill();
  ctx.fillStyle = gap > 0.75 ? '#dc2626' : gap > 0.55 ? '#f59e0b' : '#65a30d';
  roundRect(ctx, 22, VIEW_HEIGHT - 40, 318 * gap, 18, 7);
  ctx.fill();
  ctx.fillStyle = '#fff7d6';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText('FARMER', 30, VIEW_HEIGHT - 30);
  ctx.fillText(gap > 0.75 ? 'RIGHT BEHIND YOU!' : 'closing in…', 110, VIEW_HEIGHT - 30);
  if (muted) {
    ctx.fillStyle = '#fff7d6';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('MUTED (M)', VIEW_WIDTH - 16, VIEW_HEIGHT - 24);
  }
  ctx.restore();
}

function drawBanner(ctx, state) {
  if (state.bannerTime <= 0 || !state.banner) return;
  const alpha = Math.min(1, state.bannerTime);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(20,16,8,0.6)';
  roundRect(ctx, VIEW_WIDTH / 2 - 190, 150, 380, 64, 14);
  ctx.fill();
  ctx.fillStyle = '#fff7d6';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.banner, VIEW_WIDTH / 2, 183);
  ctx.restore();
}

function overlay(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(24,16,8,0.72)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = accent;
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, VIEW_WIDTH / 2, 210);
  ctx.fillStyle = '#fff7d6';
  ctx.font = '26px system-ui, sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, VIEW_WIDTH / 2, 300 + i * 40));
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const scale = window.devicePixelRatio || 1;
  canvas.width = VIEW_WIDTH * scale;
  canvas.height = VIEW_HEIGHT * scale;
  ctx.scale(scale, scale);

  function draw(state, screen, score, best, muted) {
    ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    drawBackground(ctx, state);

    for (const pk of state.pickups) drawPickup(ctx, pk, state.time);
    for (const ob of state.obstacles) drawObstacle(ctx, ob, state.time);

    // The farmer trails the turkey: how far left he stands is the gap.
    const farmerX = 160 - (1 - state.farmerGap) * 260;
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) {
      drawFarmer(ctx, farmerX, GROUND_Y, state.player.runPhase);
    }
    const blink = state.player.invuln > 0;
    drawTurkey(ctx, 250 + 38, state.player.y, 1, state.player.runPhase, state.player.ducking, blink && screen === SCREEN_PLAY);

    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(ctx, state, score, muted);
    drawBanner(ctx, state);

    if (screen === SCREEN_TITLE) {
      ctx.fillStyle = 'rgba(24,16,8,0.45)';
      ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
      ctx.fillStyle = '#ffdf6b';
      ctx.font = 'bold 96px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('GOBBLE RUN', VIEW_WIDTH / 2, 150);
      ctx.fillStyle = '#fff7d6';
      ctx.font = 'bold 30px system-ui, sans-serif';
      ctx.fillText('The Great Thanksgiving Escape', VIEW_WIDTH / 2, 215);
      drawTurkey(ctx, VIEW_WIDTH / 2, 470, 1.9, 0.6, false, false);
      ctx.font = '24px system-ui, sans-serif';
      ctx.fillText('You are the turkey. The farmer wants dinner. Run 2000 m to the woods!', VIEW_WIDTH / 2, 540);
      ctx.fillText('SPACE / CLICK — jump      DOWN — duck under the carving knife      P — pause      M — mute', VIEW_WIDTH / 2, 580);
      ctx.fillStyle = '#ffdf6b';
      ctx.font = 'bold 28px system-ui, sans-serif';
      ctx.fillText('Press SPACE or click to run', VIEW_WIDTH / 2, 640);
      if (best > 0) {
        ctx.fillStyle = '#fff7d6';
        ctx.font = '22px system-ui, sans-serif';
        ctx.fillText(`Best score: ${best}`, VIEW_WIDTH / 2, 680);
      }
    } else if (screen === SCREEN_PAUSED) {
      overlay(ctx, 'PAUSED', ['Take a breath. The farmer waits for no bird.', 'Press P or click to keep running.'], '#fff7d6');
    } else if (screen === SCREEN_OVER) {
      drawFarmer(ctx, 250 - 40, GROUND_Y, 0.6);
      overlay(ctx, 'CAUGHT!', [
        `The farmer got you after ${Math.floor(state.distance)} m.`,
        `Score ${score}   •   Best ${Math.max(best, score)}`,
        'Press R or click to run again.',
      ], '#f87171');
    } else if (screen === SCREEN_WIN) {
      overlay(ctx, 'ESCAPED!', [
        'You made it to the woods — no Thanksgiving dinner this year!',
        `Score ${score}   •   Best ${Math.max(best, score)}`,
        'Press R or click to run again.',
      ], '#4ade80');
    }
  }

  return { draw };
}
