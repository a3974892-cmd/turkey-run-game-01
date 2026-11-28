// The world: everything that moves, collides and ends a run. The turkey runs
// on its own; the player jumps the fences, hay bales and the oven, and slides
// under the farmer's thrown carving knives. Every hit costs a life and lets
// the farmer close in; reaching the forest at the escape distance wins.
import { FARMER, GAME, RUN, SPAWN, TURKEY, VIEW } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

export const OVER_CAUGHT = 'caught';
export const OVER_ESCAPED = 'escaped';

export const KIND_FENCE = 'fence';
export const KIND_HAY = 'hay';
export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';
export const KIND_CORN = 'corn';
export const KIND_PIE = 'pie';

const GROUND_OBSTACLES = [KIND_FENCE, KIND_HAY, KIND_OVEN];

// Height of a thrown knife above the ground: it flies at the standing
// turkey's head height, so the turkey must slide under it (a slide lowers
// the hit box below the blade) or jump over it at the right moment.
const KNIFE_HEIGHT = 52;

function obstacleSize(kind) {
  if (kind === KIND_FENCE) return { width: 48, height: 64 };
  if (kind === KIND_HAY) return { width: 74, height: 86 };
  if (kind === KIND_OVEN) return { width: 100, height: 72 };
  return { width: 56, height: 18 }; // knife
}

function overlaps(a, b, shrink) {
  return (
    a.x + shrink < b.x + b.width - shrink &&
    a.x + a.width - shrink > b.x + shrink &&
    a.y + shrink < b.y + b.height - shrink &&
    a.y + a.height - shrink > b.y + shrink
  );
}

export function createWorld(random) {
  const state = {
    screen: SCREEN_TITLE,
    overKind: null,
    time: 0,
    metres: 0,
    score: 0,
    bonus: 0,
    lives: GAME.lives,
    farmerGap: FARMER.startGapMetres,
    speed: RUN.startSpeed,
    turkey: {
      x: TURKEY.x,
      y: VIEW.groundY - TURKEY.height,
      width: TURKEY.width,
      height: TURKEY.height,
      vy: 0,
      onGround: true,
      sliding: false,
      slideTimer: 0,
      runPhase: 0,
      flash: 0,
    },
    obstacles: [],
    pickups: [],
    particles: [],
    nextSpawnAt: 25,
    pieAt: 320,
    shake: 0,
  };

  function reset() {
    state.screen = SCREEN_PLAY;
    state.overKind = null;
    state.time = 0;
    state.metres = 0;
    state.score = 0;
    state.bonus = 0;
    state.lives = GAME.lives;
    state.farmerGap = FARMER.startGapMetres;
    state.speed = RUN.startSpeed;
    state.turkey.y = VIEW.groundY - TURKEY.height;
    state.turkey.vy = 0;
    state.turkey.onGround = true;
    state.turkey.sliding = false;
    state.turkey.slideTimer = 0;
    state.turkey.flash = 0;
    state.obstacles = [];
    state.pickups = [];
    state.particles = [];
    state.nextSpawnAt = 25;
    state.pieAt = 320;
    state.shake = 0;
  }

  function burst(x, y, color, count, speed) {
    for (let i = 0; i < count; i += 1) {
      state.particles.push({
        x,
        y,
        vx: random.range(-speed, speed),
        vy: random.range(-speed, -20),
        life: random.range(0.3, 0.8),
        maxLife: 0.8,
        size: random.range(3, 7),
        color,
      });
    }
  }

  function addObstacle(kind, x) {
    const size = obstacleSize(kind);
    state.obstacles.push({
      kind,
      x,
      y: kind === KIND_KNIFE ? VIEW.groundY - KNIFE_HEIGHT : VIEW.groundY - size.height,
      width: size.width,
      height: size.height,
      passed: false,
      spin: random.range(0, Math.PI * 2),
    });
  }

  function addPickup(kind, x, y) {
    state.pickups.push({ kind, x, y, width: 30, height: 30, bob: random.range(0, Math.PI * 2) });
  }

  function cornArc(x, groundY) {
    // Three cobs in an arc over a jump: the reward for clearing the fence.
    addPickup(KIND_CORN, x - 46, groundY - 150);
    addPickup(KIND_CORN, x, groundY - 190);
    addPickup(KIND_CORN, x + 46, groundY - 150);
  }

  function spawnGroup() {
    const d = state.metres;
    const x = VIEW.width + 90;
    const roll = random.next();
    if (d < 150) {
      if (roll < 0.55) {
        addObstacle(KIND_FENCE, x);
        cornArc(x, VIEW.groundY);
      } else {
        addPickup(KIND_CORN, x, VIEW.groundY - 46);
        addPickup(KIND_CORN, x + 44, VIEW.groundY - 46);
        addPickup(KIND_CORN, x + 88, VIEW.groundY - 46);
      }
      return;
    }
    if (d < 400) {
      if (roll < 0.3) {
        addObstacle(KIND_FENCE, x);
        cornArc(x, VIEW.groundY);
      } else if (roll < 0.55) {
        addObstacle(KIND_HAY, x);
      } else if (roll < 0.8) {
        addObstacle(KIND_KNIFE, x);
      } else {
        addObstacle(KIND_FENCE, x);
        addObstacle(KIND_FENCE, x + 170);
      }
      return;
    }
    if (d < 800) {
      if (roll < 0.25) {
        addObstacle(KIND_OVEN, x);
        cornArc(x + 66, VIEW.groundY);
      } else if (roll < 0.45) {
        addObstacle(KIND_KNIFE, x);
        addObstacle(KIND_FENCE, x + 240);
      } else if (roll < 0.65) {
        addObstacle(KIND_HAY, x);
        addObstacle(KIND_KNIFE, x + 320);
      } else if (roll < 0.85) {
        addObstacle(KIND_FENCE, x);
        addObstacle(KIND_FENCE, x + 280);
        addObstacle(KIND_FENCE, x + 560);
      } else {
        addObstacle(KIND_OVEN, x);
      }
      return;
    }
    if (roll < 0.3) {
      addObstacle(KIND_OVEN, x);
      addObstacle(KIND_KNIFE, x + 420);
    } else if (roll < 0.55) {
      addObstacle(KIND_HAY, x);
      addObstacle(KIND_HAY, x + 400);
    } else if (roll < 0.75) {
      addObstacle(KIND_KNIFE, x);
      addObstacle(KIND_KNIFE, x + 200);
    } else {
      addObstacle(KIND_FENCE, x);
      addObstacle(KIND_OVEN, x + 320);
    }
  }

  function endRun(kind) {
    state.screen = SCREEN_OVER;
    state.overKind = kind;
  }

  function hurt(audio) {
    if (state.turkey.flash > 0) return;
    state.lives -= 1;
    state.farmerGap = Math.max(0, state.farmerGap - FARMER.closeOnHit);
    state.turkey.flash = GAME.mercySeconds;
    state.shake = 0.35;
    burst(state.turkey.x + 30, state.turkey.y + 20, '#8b5a2b', 14, 220);
    burst(state.turkey.x + 30, state.turkey.y + 20, '#f5f0e1', 8, 180);
    if (audio) audio.hit();
    if (state.lives <= 0 || state.farmerGap <= 0) {
      if (audio) audio.lose();
      endRun(OVER_CAUGHT);
    }
  }

  function step(dt, input, audio) {
    state.time += dt;
    const turkey = state.turkey;

    // Speed grows with distance, so the farm gets meaner the further you run.
    state.speed = Math.min(
      RUN.maxSpeed,
      RUN.startSpeed + Math.floor(state.metres / 100) * RUN.speedGainPer100m,
    );
    const metresNow = state.metres;
    state.metres += (state.speed * dt) / RUN.pxPerMetre;
    state.score = Math.floor(state.metres) + state.bonus;

    // Jump and slide.
    if (input.wasPressed('jump') && turkey.onGround && !turkey.sliding) {
      turkey.vy = TURKEY.jumpVelocity;
      turkey.onGround = false;
      if (audio) audio.jump();
    }
    if (input.wasPressed('slide') && turkey.onGround) {
      turkey.sliding = true;
      turkey.slideTimer = 0.5;
      if (audio) audio.slide();
    }
    if (turkey.sliding) {
      turkey.slideTimer -= dt;
      if (turkey.slideTimer <= 0 || !turkey.onGround) turkey.sliding = false;
    }
    turkey.vy += TURKEY.gravity * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= VIEW.groundY - TURKEY.height) {
      turkey.y = VIEW.groundY - TURKEY.height;
      turkey.vy = 0;
      turkey.onGround = true;
    } else {
      turkey.onGround = false;
    }
    turkey.runPhase += (state.speed * dt) / 26;
    if (turkey.flash > 0) turkey.flash -= dt;
    if (state.shake > 0) state.shake -= dt;

    // Spawning: a group every gap, measured in metres of ground covered.
    if (metresNow >= state.nextSpawnAt) {
      spawnGroup();
      const gap = Math.max(SPAWN.minGap, SPAWN.baseGap - state.metres * 0.12) + state.speed * SPAWN.speedGap;
      state.nextSpawnAt = metresNow + gap / RUN.pxPerMetre;
    }
    if (metresNow >= state.pieAt) {
      addPickup(KIND_PIE, VIEW.width + 90, VIEW.groundY - 56);
      state.pieAt = metresNow + random.range(300, 460);
    }

    // Move and cull obstacles; knives fly at the same speed as the world, so
    // a thrown knife keeps the separation it was spawned with.
    for (const obstacle of state.obstacles) {
      obstacle.x -= state.speed * dt;
      obstacle.spin += dt * 9;
    }
    state.obstacles = state.obstacles.filter((o) => o.x + o.width > -80);
    for (const pickup of state.pickups) {
      pickup.x -= state.speed * dt;
      pickup.bob += dt * 5;
    }
    state.pickups = state.pickups.filter((p) => p.x + p.width > -80);

    // The turkey's hit box: smaller when sliding, forgiving at the edges.
    const box = {
      x: turkey.x + 6,
      y: turkey.y + (turkey.sliding ? TURKEY.height - TURKEY.slideHeight : 0),
      width: turkey.width - 12,
      height: turkey.sliding ? TURKEY.slideHeight : TURKEY.height,
    };

    for (const obstacle of state.obstacles) {
      if (obstacle.passed) continue;
      if (overlaps(box, obstacle, 9)) {
        if (GROUND_OBSTACLES.includes(obstacle.kind) || obstacle.kind === KIND_KNIFE) {
          obstacle.passed = true;
          hurt(audio);
          if (state.screen !== SCREEN_PLAY) return;
        }
      } else if (obstacle.x + obstacle.width < turkey.x) {
        obstacle.passed = true;
      }
    }

    for (const pickup of state.pickups) {
      if (pickup.x < -100) continue;
      if (overlaps(box, pickup, 4)) {
        pickup.x = -1000;
        if (pickup.kind === KIND_CORN) {
          state.bonus += GAME.cornPoints;
          if (audio) audio.pickup();
          burst(pickup.x + 15, pickup.y + 15, '#ffd23e', 8, 140);
        } else {
          state.bonus += GAME.piePoints;
          state.farmerGap = Math.min(FARMER.startGapMetres, state.farmerGap + FARMER.piePushBack);
          if (audio) audio.pie();
          burst(pickup.x + 15, pickup.y + 15, '#c96f2e', 10, 160);
        }
      }
    }
    state.pickups = state.pickups.filter((p) => p.x > -100);

    // Dust puffs while running on the ground.
    if (turkey.onGround && Math.floor(state.time * 12) !== Math.floor((state.time - dt) * 12)) {
      state.particles.push({
        x: turkey.x + 8,
        y: VIEW.groundY - 4,
        vx: random.range(-40, -10),
        vy: random.range(-50, -10),
        life: 0.45,
        maxLife: 0.45,
        size: random.range(3, 6),
        color: '#d9c49a',
      });
    }
    for (const particle of state.particles) {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 300 * dt;
      particle.life -= dt;
    }
    state.particles = state.particles.filter((p) => p.life > 0);

    if (state.metres >= RUN.escapeMetres) {
      if (audio) audio.win();
      endRun(OVER_ESCAPED);
    }
  }

  return {
    state,
    start() {
      reset();
    },
    restart() {
      reset();
    },
    toTitle() {
      state.screen = SCREEN_TITLE;
      state.overKind = null;
    },
    togglePause() {
      if (state.screen === SCREEN_PLAY) state.screen = SCREEN_PAUSED;
      else if (state.screen === SCREEN_PAUSED) state.screen = SCREEN_PLAY;
    },
    update(dt, input, audio) {
      if (state.screen !== SCREEN_PLAY) return;
      step(dt, input, audio);
    },
  };
}
