// The screenshot scenes behind ?shot=start|play|caught|escaped. Each one runs
// the real rules forward from a fresh world for a fixed number of steps,
// steered by a simple autopilot, so the frame is what a short game really
// looks like and the same seed always gives the same frame.
import { KIND_HAY, KIND_KNIFE, KIND_OVEN, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

const STEP = 1 / 60;
const PLAY_SECONDS = 40;
const END_LIMIT_SECONDS = 300;

// How far ahead, in seconds, the autopilot looks for trouble.
const HORIZON_PLAY = 0.9;
const HORIZON_CAUGHT = 0.06;
const HORIZON_ESCAPED = 1.1;

/** Seconds until an obstacle reaches the turkey's front, at the world's speed. */
function threatTime(state, obstacle) {
  const turkey = state.turkey;
  return (obstacle.x - (turkey.x + turkey.width)) / state.speed;
}

/**
 * The autopilot: it takes the earliest threat in its lookahead and answers
 * it — slide under a knife, jump a fence, a hay bale or the oven. A knife
 * arriving while a fence is also close is jumped instead: the turkey is
 * above the blade for most of its jump, so one jump clears both. The oven
 * is wide, so it is jumped late, when it is close.
 *
 * `delay` makes the pilot react late, as a hurried player does: every lead
 * shrinks by it, so tall obstacles and knives start to catch it out.
 */
export function autopilot(state, horizon, input, delay = 0) {
  const turkey = state.turkey;
  if (!turkey.onGround || turkey.sliding) return;
  const threats = state.obstacles
    .filter((o) => !o.passed && o.x + o.width >= turkey.x)
    .map((o) => ({ obstacle: o, t: threatTime(state, o) }))
    .filter((t) => t.t >= -0.05 && t.t <= horizon)
    .sort((a, b) => a.t - b.t);
  if (threats.length === 0) return;
  const first = threats[0];
  if (first.obstacle.kind === KIND_KNIFE) {
    // A slide lasts 0.5 s and the blade crosses in about 0.24 s: start late
    // enough that the slide still covers the blade, early enough to be done
    // before the next obstacle arrives.
    if (first.t < 0.2 - delay) input.press('slide');
    return;
  }
  const knife = threats.find((t) => t.obstacle.kind === KIND_KNIFE);
  if (knife && knife.t < 0.2 - delay && first.t < 0.55) {
    // Knife and fence together: jump — the arc clears the blade and the fence.
    input.press('jump');
    return;
  }
  if (knife && knife.t < 0.2 - delay && first.t >= 0.55) {
    input.press('slide');
    return;
  }
  // The jump lead depends on the obstacle's height: the taller it is, the
  // later the turkey must jump, so it is still high when the far edge passes.
  const lead =
    first.obstacle.kind === KIND_OVEN
      ? 0.26 - delay
      : first.obstacle.kind === KIND_HAY
        ? 0.27 - delay
        : 0.45 - delay;
  if (first.t < lead) input.press('jump');
}

/** A minimal input stand-in the autopilot drives instead of a keyboard. */
function pilotInput() {
  const pressed = new Set();
  return {
    press(action) {
      pressed.add(action);
    },
    wasPressed(action) {
      return pressed.has(action);
    },
    isHeld() {
      return false;
    },
    endFrame() {
      pressed.clear();
    },
  };
}

function simulate(world, seconds, horizon, audio, until, delay = 0) {
  const input = pilotInput();
  const steps = Math.ceil(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    if (world.state.screen !== SCREEN_PLAY) break;
    autopilot(world.state, horizon, input, delay);
    world.update(STEP, input, audio);
    input.endFrame();
    if (until && until(world.state)) break;
  }
}

/** True when an obstacle is on screen in the right half: a lively frame. */
function obstacleInView(state) {
  return state.obstacles.some((o) => o.x > 520 && o.x < 1150);
}

export function stageShot(name, world, audio) {
  if (name === 'start') {
    world.toTitle();
    return { screen: SCREEN_TITLE, best: 0 };
  }
  world.start();
  if (name === 'play') {
    // Run until the frame shows an obstacle closing in on the turkey.
    simulate(world, PLAY_SECONDS, HORIZON_PLAY, audio, obstacleInView);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'caught') {
    // A hurried pilot that reacts a quarter of a second late: it clears the
    // fences, but the tall hay bales, the oven and the knives catch it out.
    simulate(world, END_LIMIT_SECONDS, HORIZON_CAUGHT, audio, null, 0.25);
    return { screen: SCREEN_OVER, best: 0 };
  }
  if (name === 'escaped') {
    simulate(world, END_LIMIT_SECONDS, HORIZON_ESCAPED, audio);
    return { screen: SCREEN_OVER, best: 0 };
  }
  return { screen: SCREEN_TITLE, best: 0 };
}
