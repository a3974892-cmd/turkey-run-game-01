// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps (several in a slow frame, none in a fast one), and the
// renderer paints what is there. The game moves between four screens: title,
// play, paused and game over.
//
// ?seed=N fixes the run's random spawns. ?shot=start|play|caught|escaped
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.
import { GAME } from './config.js';
import { createRandom } from './random.js';
import { createAudio } from './audio.js';
import { ACTION_CONFIRM, ACTION_JUMP, ACTION_PAUSE, ACTION_RESTART, createInput } from './input.js';
import { SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, createWorld } from './world.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;
const STEP = 1 / 60;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();
const input = createInput(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(GAME.bestKey) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(GAME.bestKey, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

let best = readBest();

function announce(text) {
  status.textContent = text;
}

function runShot(name) {
  const scene = stageShot(name, world, null);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

if (shot) {
  runShot(shot);
} else {
  let last = performance.now();
  let accumulator = 0;

  function frame(now) {
    const elapsed = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;

    const state = world.state;
    if (state.screen === SCREEN_TITLE) {
      accumulator = 0;
      if (input.wasPressed(ACTION_CONFIRM) || input.wasPressed(ACTION_JUMP)) {
        audio.unlock();
        audio.gobble();
        world.start();
        announce('Running! Jump the fences, slide under the knives.');
      }
    } else if (state.screen === SCREEN_PLAY) {
      if (input.wasPressed(ACTION_PAUSE)) {
        world.togglePause();
        announce('Paused.');
      } else {
        accumulator += elapsed;
        while (accumulator >= STEP) {
          world.update(STEP, input, audio);
          accumulator -= STEP;
          if (world.state.screen !== SCREEN_PLAY) break;
        }
        if (world.state.screen === SCREEN_OVER) {
          const finalScore = world.state.score;
          if (finalScore > best) {
            best = finalScore;
            saveBest(best);
          }
          announce(
            world.state.overKind === 'escaped'
              ? `Escaped! You scored ${finalScore} points. Press R to run again.`
              : `Caught! You scored ${finalScore} points. Press R to run again.`,
          );
        }
      }
    } else if (state.screen === SCREEN_PAUSED) {
      accumulator = 0;
      if (input.wasPressed(ACTION_PAUSE)) {
        world.togglePause();
        announce('Running!');
      }
    } else if (state.screen === SCREEN_OVER) {
      accumulator = 0;
      if (input.wasPressed(ACTION_RESTART) || input.wasPressed(ACTION_CONFIRM)) {
        audio.unlock();
        world.restart();
        announce('Running! Jump the fences, slide under the knives.');
      }
    }

    renderer.draw(world.state, world.state.screen, best, elapsed);
    input.endFrame();
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

// A handle for play-testing from the console or a script.
window.__game = {
  world,
  get best() {
    return best;
  },
};
