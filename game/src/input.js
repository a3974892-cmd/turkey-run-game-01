// Keyboard and mouse input, reduced to the game's own verbs. The game reads
// the edge of a press (jumpPressed, slidePressed, confirmPressed, pausePressed)
// once per frame, so holding a key never double-fires an action.
export const ACTION_JUMP = 'jump';
export const ACTION_SLIDE = 'slide';
export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';
export const ACTION_RESTART = 'restart';

const KEY_ACTIONS = {
  Space: ACTION_JUMP,
  ArrowUp: ACTION_JUMP,
  KeyW: ACTION_JUMP,
  ArrowDown: ACTION_SLIDE,
  KeyS: ACTION_SLIDE,
  Enter: ACTION_CONFIRM,
  KeyP: ACTION_PAUSE,
  Escape: ACTION_PAUSE,
  KeyR: ACTION_RESTART,
};

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  let pointerDown = false;

  function note(action) {
    held.add(action);
    pressed.add(action);
  }

  function onKeyDown(event) {
    const action = KEY_ACTIONS[event.code];
    if (!action) return;
    event.preventDefault();
    if (!event.repeat) note(action);
  }

  function onKeyUp(event) {
    const action = KEY_ACTIONS[event.code];
    if (action) held.delete(action);
  }

  function onPointerDown(event) {
    event.preventDefault();
    pointerDown = true;
    // A click is a jump while running, and a confirm on the menus.
    note(ACTION_JUMP);
    note(ACTION_CONFIRM);
  }

  function onPointerUp() {
    pointerDown = false;
    held.delete(ACTION_JUMP);
    held.delete(ACTION_CONFIRM);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);

  return {
    isHeld(action) {
      return held.has(action);
    },
    wasPressed(action) {
      return pressed.has(action);
    },
    endFrame() {
      pressed.clear();
    },
    get pointerDown() {
      return pointerDown;
    },
  };
}
