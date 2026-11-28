// The renderer: every pixel of Gobble Dash is drawn here with canvas paths —
// the autumn farm, the turkey, the chasing farmer, the oven and the knives,
// the HUD and the title and end screens. No images are loaded at all.
import { FARMER, RUN, TURKEY, VIEW } from './config.js';
import {
  KIND_CORN,
  KIND_FENCE,
  KIND_HAY,
  KIND_KNIFE,
  KIND_OVEN,
  KIND_PIE,
  OVER_CAUGHT,
  OVER_ESCAPED,
  SCREEN_OVER,
  SCREEN_PAUSED,
  SCREEN_PLAY,
  SCREEN_TITLE,
} from './world.js';

const SKY_TOP = '#ffb347';
const SKY_MID = '#ff8c42';
const SKY_LOW = '#ffd9a0';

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
  ctx.fillStyle = '#fff3e0';
  ellipse(ctx, x, y, 42 * scale, 18 * scale);
  ellipse(ctx, x + 30 * scale, y + 4 * scale, 30 * scale, 14 * scale);
  ellipse(ctx, x - 32 * scale, y + 5 * scale, 26 * scale, 12 * scale);
  ctx.restore();
}

function drawTree(ctx, x, baseY, scale, colors) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-5, -70, 10, 70);
  const blobs = [
    [-26, -78, 26],
    [0, -96, 30],
    [26, -78, 24],
    [-12, -60, 20],
    [14, -62, 20],
  ];
  for (let i = 0; i < blobs.length; i += 1) {
    ctx.fillStyle = colors[i % colors.length];
    ellipse(ctx, blobs[i][0], blobs[i][1], blobs[i][2], blobs[i][2] * 0.85);
  }
  ctx.restore();
}

function drawBarn(ctx, x, baseY, scale) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#a33327';
  ctx.fillRect(-70, -90, 140, 90);
  ctx.fillStyle = '#7e241b';
  ctx.beginPath();
  ctx.moveTo(-80, -90);
  ctx.lineTo(0, -140);
  ctx.lineTo(80, -90);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f5f0e1';
  ctx.fillRect(-22, -58, 44, 58);
  ctx.strokeStyle = '#7e241b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-22, -29);
  ctx.lineTo(22, -29);
  ctx.moveTo(0, -58);
  ctx.lineTo(0, 0);
  ctx.stroke();
  ctx.fillStyle = '#ffd23e';
  ctx.fillRect(-52, -76, 18, 18);
  ctx.fillRect(34, -76, 18, 18);
  ctx.restore();
}

export function drawTurkey(ctx, x, y, opts) {
  const { phase = 0, sliding = false, airborne = false, flash = 0, scale = 1, facing = 1 } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);
  if (flash > 0 && Math.floor(flash * 12) % 2 === 0) ctx.globalAlpha = 0.35;

  const legSwing = airborne ? 0.5 : Math.sin(phase) * 0.9;
  const bodyY = sliding ? 26 : 0;
  const bodyRx = sliding ? 34 : 30;
  const bodyRy = sliding ? 16 : 26;

  // Tail fan.
  ctx.fillStyle = '#c96f2e';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(-26, -6 + bodyY);
    ctx.rotate(-0.5 + (i + 2) * 0.25);
    ctx.beginPath();
    ctx.ellipse(-14, -16, 7, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#8b5a2b';
  for (let i = -1; i <= 1; i += 1) {
    ctx.save();
    ctx.translate(-26, -6 + bodyY);
    ctx.rotate(-0.25 + (i + 1) * 0.25);
    ctx.beginPath();
    ctx.ellipse(-13, -15, 5, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Legs.
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const hipY = 34 + bodyY;
  ctx.beginPath();
  ctx.moveTo(-6, hipY - 6);
  ctx.lineTo(-6 + Math.sin(legSwing) * 12, 52);
  ctx.moveTo(8, hipY - 6);
  ctx.lineTo(8 + Math.sin(legSwing + Math.PI) * 12, 52);
  ctx.stroke();

  // Body.
  ctx.fillStyle = '#8b5a2b';
  ellipse(ctx, 0, 8 + bodyY, bodyRx, bodyRy);
  ctx.fillStyle = '#a06a35';
  ellipse(ctx, 6, 12 + bodyY, 20, 16);

  // Wing.
  ctx.fillStyle = '#6b4423';
  ctx.save();
  ctx.translate(-2, 6 + bodyY);
  ctx.rotate(airborne ? -0.9 : Math.sin(phase * 2) * 0.25 - 0.2);
  ctx.beginPath();
  ctx.ellipse(-4, 0, 18, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Head and neck.
  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(20, -22 + bodyY, 12, 26);
  ctx.fillStyle = '#a06a35';
  ellipse(ctx, 28, -26 + bodyY, 13, 12);
  // Wattle and beak.
  ctx.fillStyle = '#d9382b';
  ellipse(ctx, 34, -16 + bodyY, 4, 7);
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.moveTo(38, -28 + bodyY);
  ctx.lineTo(50, -24 + bodyY);
  ctx.lineTo(38, -20 + bodyY);
  ctx.closePath();
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, 32, -30 + bodyY, 2.6, 2.6);
  ctx.fillStyle = '#ffffff';
  ellipse(ctx, 33, -31 + bodyY, 1, 1);
  ctx.restore();
}

function drawFarmer(ctx, x, groundY, phase, scale = 1) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  const swing = Math.sin(phase) * 0.7;
  // Legs: blue overalls.
  ctx.strokeStyle = '#2e4a7a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -52);
  ctx.lineTo(-4 + Math.sin(swing) * 14, 0);
  ctx.moveTo(6, -52);
  ctx.lineTo(6 + Math.sin(swing + Math.PI) * 14, 0);
  ctx.stroke();
  // Body: red plaid shirt.
  ctx.fillStyle = '#b3372c';
  roundRect(ctx, -16, -96, 34, 48, 8);
  ctx.fill();
  ctx.strokeStyle = '#7e241b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-16, -80);
  ctx.lineTo(18, -80);
  ctx.moveTo(-16, -64);
  ctx.lineTo(18, -64);
  ctx.stroke();
  // Arms pumping, one hand gripping a carving knife.
  ctx.strokeStyle = '#e8b48a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(14, -90);
  ctx.lineTo(30 + Math.sin(swing) * 8, -70);
  ctx.moveTo(-14, -90);
  ctx.lineTo(-30 + Math.sin(swing + Math.PI) * 8, -72);
  ctx.stroke();
  // Knife in the raised hand.
  ctx.save();
  ctx.translate(32 + Math.sin(swing) * 8, -72);
  ctx.rotate(-0.6);
  ctx.fillStyle = '#dfe6ee';
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(26, 0);
  ctx.lineTo(0, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(-8, -4, 9, 8);
  ctx.restore();
  // Head: beard and straw hat.
  ctx.fillStyle = '#e8b48a';
  ellipse(ctx, 2, -108, 13, 12);
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath();
  ctx.ellipse(2, -100, 11, 8, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ellipse(ctx, 2, -118, 20, 6);
  ctx.fillRect(-8, -134, 20, 12);
  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(-8, -126, 20, 4);
  // Angry eyes.
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, 6, -110, 2, 2);
  ellipse(ctx, 12, -110, 2, 2);
  ctx.restore();
}

function drawOven(ctx, x, y, width, height, time) {
  ctx.save();
  ctx.translate(x, y);
  // Brick body.
  ctx.fillStyle = '#9c4a2f';
  roundRect(ctx, 0, 0, width, height, 6);
  ctx.fill();
  ctx.strokeStyle = '#7e3a22';
  ctx.lineWidth = 2;
  for (let row = 1; row < 4; row += 1) {
    ctx.beginPath();
    ctx.moveTo(0, (height / 4) * row);
    ctx.lineTo(width, (height / 4) * row);
    ctx.stroke();
  }
  // Chimney with smoke.
  ctx.fillStyle = '#7e3a22';
  ctx.fillRect(width - 34, -26, 22, 28);
  ctx.fillStyle = 'rgba(245,240,225,0.75)';
  const puff = (time * 0.7) % 1;
  ellipse(ctx, width - 23, -30 - puff * 46, 8 + puff * 8, 6 + puff * 6);
  ellipse(ctx, width - 14, -44 - puff * 40, 6 + puff * 6, 5 + puff * 5);
  // Fire mouth.
  const flicker = Math.sin(time * 11) * 3;
  ctx.fillStyle = '#3a1c10';
  ctx.beginPath();
  ctx.ellipse(width / 2, height - 16, 30, 18, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#ff7b24';
  ctx.beginPath();
  ctx.ellipse(width / 2, height - 14, 22 + flicker, 12, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.ellipse(width / 2, height - 12, 12 + flicker * 0.6, 7, 0, Math.PI, 0);
  ctx.fill();
  // Danger sign.
  ctx.fillStyle = '#f5f0e1';
  ctx.fillRect(8, 8, 26, 18);
  ctx.fillStyle = '#d9382b';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HOT!', 21, 18);
  ctx.restore();
}

function drawKnife(ctx, x, y, spin) {
  ctx.save();
  ctx.translate(x + 28, y + 9);
  ctx.rotate(Math.sin(spin) * 0.35 - 0.15);
  ctx.fillStyle = '#dfe6ee';
  ctx.beginPath();
  ctx.moveTo(-28, -5);
  ctx.lineTo(20, -7);
  ctx.lineTo(30, 0);
  ctx.lineTo(20, 7);
  ctx.lineTo(-28, 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-18, -3, 26, 2);
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(-38, -6, 12, 12);
  ctx.restore();
}

function drawCorn(ctx, x, y, bob) {
  ctx.save();
  ctx.translate(x + 15, y + 15 + Math.sin(bob) * 3);
  ctx.fillStyle = '#2f7d32';
  ctx.beginPath();
  ctx.moveTo(-8, 8);
  ctx.lineTo(-14, 16);
  ctx.lineTo(-4, 14);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(8, 8);
  ctx.lineTo(14, 16);
  ctx.lineTo(4, 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ellipse(ctx, 0, 0, 9, 13);
  ctx.fillStyle = '#e8a33d';
  for (let row = -2; row <= 2; row += 1) {
    ctx.beginPath();
    ctx.moveTo(-7, row * 4);
    ctx.lineTo(7, row * 4);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPie(ctx, x, y, bob) {
  ctx.save();
  ctx.translate(x + 15, y + 15 + Math.sin(bob) * 3);
  ctx.fillStyle = '#c96f2e';
  ctx.beginPath();
  ctx.moveTo(-14, 8);
  ctx.lineTo(14, 8);
  ctx.lineTo(10, -10);
  ctx.lineTo(-10, -10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8a33d';
  ctx.beginPath();
  ctx.moveTo(-14, 8);
  ctx.lineTo(14, 8);
  ctx.lineTo(10, 2);
  ctx.lineTo(-10, 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff3e0';
  ellipse(ctx, 0, -10, 7, 5);
  ctx.restore();
}

function drawHud(ctx, state, best) {
  const { score, metres, lives, farmerGap } = state;
  ctx.save();
  // Top bar.
  ctx.fillStyle = 'rgba(26,18,10,0.55)';
  roundRect(ctx, 16, 14, 300, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SCORE ${score}`, 32, 46);
  ctx.fillStyle = '#fff3e0';
  ctx.font = '16px sans-serif';
  ctx.fillText(`BEST ${best}`, 32, 68);

  // Distance progress: farm on the left, forest on the right. The bar sits
  // on top, the labels and the distance text sit below it, and a little
  // turkey marks the run on the bar itself.
  const barX = 340;
  const barW = 600;
  const barY = 26;
  ctx.fillStyle = 'rgba(26,18,10,0.55)';
  roundRect(ctx, barX - 12, barY - 12, barW + 24, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#6b4423';
  roundRect(ctx, barX, barY, barW, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#2f7d32';
  roundRect(ctx, barX, barY, barW * Math.min(1, metres / RUN.escapeMetres), 12, 6);
  ctx.fill();
  const markerX = barX + barW * Math.min(1, metres / RUN.escapeMetres);
  ctx.fillStyle = '#8b5a2b';
  ctx.beginPath();
  ctx.moveTo(markerX, barY + 16);
  ctx.lineTo(markerX - 7, barY + 4);
  ctx.lineTo(markerX + 7, barY + 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.moveTo(markerX + 6, barY + 8);
  ctx.lineTo(markerX + 12, barY + 11);
  ctx.lineTo(markerX + 6, barY + 13);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('FARM', barX, barY + 30);
  ctx.fillStyle = '#7ddb7d';
  ctx.textAlign = 'right';
  ctx.fillText('FOREST', barX + barW, barY + 30);
  ctx.fillStyle = '#fff3e0';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${Math.floor(metres)} m  /  ${RUN.escapeMetres} m to the forest`, barX + barW / 2, barY + 30);

  // Lives, drawn as hearts so they never depend on an emoji font. The
  // farmer distance sits on the top row, the hearts below it.
  ctx.fillStyle = 'rgba(26,18,10,0.55)';
  roundRect(ctx, 964, 14, 300, 64, 12);
  ctx.fill();
  ctx.fillStyle = farmerGap < 30 ? '#ff6b5e' : '#fff3e0';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`FARMER ${Math.max(0, Math.round(farmerGap))} m BEHIND`, 980, 30);
  for (let i = 0; i < 3; i += 1) {
    const hx = 998 + i * 36;
    const hy = 58;
    ctx.fillStyle = i < lives ? '#e8452c' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 8);
    ctx.bezierCurveTo(hx - 12, hy - 4, hx - 7, hy - 12, hx, hy - 5);
    ctx.bezierCurveTo(hx + 7, hy - 12, hx + 12, hy - 4, hx, hy + 8);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawPanel(ctx, title, lines, accent, button) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,12,6,0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const panelW = 720;
  const panelH = 380;
  const x = (VIEW.width - panelW) / 2;
  const y = (VIEW.height - panelH) / 2 - 20;
  ctx.fillStyle = '#fff8ea';
  roundRect(ctx, x, y, panelW, panelH, 18);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  roundRect(ctx, x, y, panelW, panelH, 18);
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.font = 'bold 64px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, VIEW.width / 2, y + 74);
  ctx.fillStyle = '#3a2a1a';
  ctx.font = '22px sans-serif';
  lines.forEach((line, i) => {
    ctx.fillText(line, VIEW.width / 2, y + 150 + i * 36);
  });
  ctx.fillStyle = accent;
  roundRect(ctx, VIEW.width / 2 - 190, y + panelH - 86, 380, 56, 12);
  ctx.fill();
  ctx.fillStyle = '#fff8ea';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(button, VIEW.width / 2, y + panelH - 57);
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const clouds = [
    { x: 120, y: 90, s: 1, v: 12 },
    { x: 520, y: 60, s: 0.7, v: 9 },
    { x: 900, y: 120, s: 1.2, v: 14 },
    { x: 1150, y: 70, s: 0.8, v: 10 },
  ];
  const trees = [
    { x: 80, s: 1.1 },
    { x: 260, s: 0.9 },
    { x: 640, s: 1.2 },
    { x: 1010, s: 1 },
    { x: 1210, s: 1.15 },
  ];
  const leafColors = ['#e8862e', '#d94f2b', '#f2a541', '#c96f2e'];

  function drawBackground(state, dt) {
    const grad = ctx.createLinearGradient(0, 0, 0, VIEW.groundY);
    grad.addColorStop(0, SKY_TOP);
    grad.addColorStop(0.55, SKY_MID);
    grad.addColorStop(1, SKY_LOW);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW.width, VIEW.groundY);
    // Sun.
    ctx.fillStyle = '#fff3c4';
    ellipse(ctx, 1080, 110, 46, 46);
    ctx.fillStyle = '#ffe98a';
    ellipse(ctx, 1080, 110, 34, 34);
    // Clouds drift slowly.
    for (const cloud of clouds) {
      cloud.x += cloud.v * dt;
      if (cloud.x > VIEW.width + 120) cloud.x = -120;
      drawCloud(ctx, cloud.x, cloud.y, cloud.s, 0.85);
    }
    // Hills.
    ctx.fillStyle = '#c98a4b';
    ctx.beginPath();
    ctx.moveTo(0, VIEW.groundY);
    ctx.quadraticCurveTo(320, 470, 700, VIEW.groundY);
    ctx.quadraticCurveTo(1000, 500, 1280, VIEW.groundY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#a06a35';
    ctx.beginPath();
    ctx.moveTo(0, VIEW.groundY);
    ctx.quadraticCurveTo(420, 520, 900, VIEW.groundY);
    ctx.quadraticCurveTo(1120, 540, 1280, VIEW.groundY);
    ctx.closePath();
    ctx.fill();
    // Barn and trees, placed by distance so they parallax a little.
    const parallax = (state.metres * RUN.pxPerMetre * 0.25) % 1600;
    drawBarn(ctx, 980 - parallax, VIEW.groundY, 1);
    for (const tree of trees) {
      const tx = (((tree.x - parallax * 0.5) % 1400) + 1400) % 1400 - 60;
      drawTree(ctx, tx, VIEW.groundY, tree.s, leafColors);
    }
    // Ground.
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(0, VIEW.groundY, VIEW.width, VIEW.height - VIEW.groundY);
    ctx.fillStyle = '#7c4f2c';
    ctx.fillRect(0, VIEW.groundY, VIEW.width, 6);
    ctx.fillStyle = '#6da344';
    ctx.fillRect(0, VIEW.groundY, VIEW.width, 10);
    // Speed lines on the dirt.
    ctx.strokeStyle = 'rgba(60,35,15,0.5)';
    ctx.lineWidth = 3;
    const offset = (state.metres * RUN.pxPerMetre) % 90;
    for (let x = -offset; x < VIEW.width; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, VIEW.groundY + 34);
      ctx.lineTo(x + 34, VIEW.groundY + 34);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 40, VIEW.groundY + 68);
      ctx.lineTo(x + 66, VIEW.groundY + 68);
      ctx.stroke();
    }
    // A fence running along the back of the field.
    ctx.fillStyle = '#7c5a36';
    for (let x = -((state.metres * RUN.pxPerMetre) % 120); x < VIEW.width; x += 120) {
      ctx.fillRect(x, VIEW.groundY - 34, 8, 34);
      ctx.fillRect(x + 52, VIEW.groundY - 34, 8, 34);
    }
    ctx.fillRect(0, VIEW.groundY - 30, VIEW.width, 5);
    ctx.fillRect(0, VIEW.groundY - 16, VIEW.width, 5);
  }

  function drawWorld(state, dt) {
    drawBackground(state, dt);
    for (const pickup of state.pickups) {
      if (pickup.kind === KIND_CORN) drawCorn(ctx, pickup.x, pickup.y, pickup.bob);
      else drawPie(ctx, pickup.x, pickup.y, pickup.bob);
    }
    for (const obstacle of state.obstacles) {
      if (obstacle.kind === KIND_FENCE) {
        ctx.fillStyle = '#7c5a36';
        ctx.fillRect(obstacle.x, obstacle.y, 8, obstacle.height);
        ctx.fillRect(obstacle.x + obstacle.width - 8, obstacle.y, 8, obstacle.height);
        ctx.fillRect(obstacle.x - 4, obstacle.y + 8, obstacle.width + 8, 7);
        ctx.fillRect(obstacle.x - 4, obstacle.y + 30, obstacle.width + 8, 7);
        ctx.fillStyle = '#a06a35';
        ctx.fillRect(obstacle.x - 4, obstacle.y + 8, obstacle.width + 8, 3);
      } else if (obstacle.kind === KIND_HAY) {
        ctx.fillStyle = '#e8c85a';
        ctx.beginPath();
        ctx.ellipse(obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height / 2, obstacle.width / 2, obstacle.height / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#c9a227';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height / 2, obstacle.width / 2 - 8, obstacle.height / 2 - 8, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height / 2, obstacle.width / 4, obstacle.height / 4, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (obstacle.kind === KIND_OVEN) {
        drawOven(ctx, obstacle.x, obstacle.y, obstacle.width, obstacle.height, state.time);
      } else if (obstacle.kind === KIND_KNIFE) {
        drawKnife(ctx, obstacle.x, obstacle.y, obstacle.spin);
      }
    }
    // Particles.
    for (const particle of state.particles) {
      ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
      ctx.fillStyle = particle.color;
      ellipse(ctx, particle.x, particle.y, particle.size, particle.size);
    }
    ctx.globalAlpha = 1;

    // The farmer, closing in from the left as the gap shrinks.
    const gapRatio = state.farmerGap / FARMER.startGapMetres;
    const farmerX = TURKEY.x - 40 - gapRatio * 190;
    drawFarmer(ctx, farmerX, VIEW.groundY, state.turkey.runPhase, 1.05);

    // The turkey.
    const turkey = state.turkey;
    drawTurkey(ctx, turkey.x + 33, turkey.y + TURKEY.height, {
      phase: turkey.runPhase,
      sliding: turkey.sliding,
      airborne: !turkey.onGround,
      flash: turkey.flash,
    });
  }

  function drawTitle(state, best) {
    drawBackground(state, 0);
    // A big turkey posing on the title screen.
    drawTurkey(ctx, 640, 452, { phase: 1.2, scale: 1.9 });
    drawFarmer(ctx, 180, VIEW.groundY, 1.2, 1.3);
    drawFarmer(ctx, 1130, VIEW.groundY, 2.1, 1.1);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(26,18,10,0.45)';
    roundRect(ctx, 240, 60, 800, 210, 20);
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 96px sans-serif';
    ctx.fillText('GOBBLE DASH', 640, 140);
    ctx.fillStyle = '#fff3e0';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('THE GREAT TURKEY ESCAPE', 640, 205);
    ctx.font = '22px sans-serif';
    ctx.fillText('Thanksgiving is coming. The farmer is coming faster. RUN!', 640, 248);
    ctx.fillStyle = '#fff8ea';
    roundRect(ctx, 380, 560, 520, 64, 14);
    ctx.fill();
    ctx.fillStyle = '#b3372c';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('▶  PRESS ENTER OR CLICK TO RUN', 640, 592);
    ctx.fillStyle = '#fff3e0';
    ctx.font = '20px sans-serif';
    ctx.fillText('SPACE / ↑ jump  •  ↓ slide under knives  •  P pause  •  R restart', 640, 648);
    ctx.fillText('Grab corn and pie. Dodge fences, hay bales and the oven. Don\'t let the farmer catch you.', 640, 676);
    if (best > 0) {
      ctx.fillStyle = '#ffd23e';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText(`BEST SCORE: ${best}`, 640, 300);
    }
    ctx.restore();
  }

  return {
    draw(state, screen, best, dt = 0) {
      ctx.save();
      if (state.shake > 0) {
        ctx.translate((Math.random() - 0.5) * 10 * state.shake, (Math.random() - 0.5) * 8 * state.shake);
      }
      if (screen === SCREEN_TITLE) {
        drawTitle(state, best);
      } else if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) {
        drawWorld(state, dt);
        drawHud(ctx, state, best);
        if (screen === SCREEN_PAUSED) {
          drawPanel(ctx, 'PAUSED', ['Take a breath. The farmer waits for no turkey.', ''], '#2f7d32', 'PRESS P TO KEEP RUNNING');
        }
      } else if (screen === SCREEN_OVER) {
        drawWorld(state, dt);
        drawHud(ctx, state, best);
        if (state.overKind === OVER_CAUGHT) {
          drawPanel(
            ctx,
            'CAUGHT!',
            [
              'The farmer got you — Thanksgiving dinner awaits.',
              `You ran ${Math.floor(state.metres)} m and scored ${state.score} points.`,
              '',
            ],
            '#b3372c',
            'PRESS R TO RUN AGAIN',
          );
        } else if (state.overKind === OVER_ESCAPED) {
          drawPanel(
            ctx,
            'ESCAPED!',
            [
              'You reached the forest. Free at last — no dinner table for you!',
              `You ran ${Math.floor(state.metres)} m and scored ${state.score} points.`,
              '',
            ],
            '#2f7d32',
            'PRESS R TO RUN AGAIN',
          );
        }
      }
      ctx.restore();
    },
  };
}

export { SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE };
