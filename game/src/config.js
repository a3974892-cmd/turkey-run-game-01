// Gobble Dash — the great turkey escape. Tuned constants for the whole game.
// One place holds every number the world and the renderer agree on, so a
// balance change never has to hunt through the drawing code.
export const VIEW = {
  width: 1280,
  height: 720,
  groundY: 620,
};

export const TURKEY = {
  x: 280,
  width: 66,
  height: 58,
  slideHeight: 34,
  jumpVelocity: -1100,
  gravity: 2700,
};

export const RUN = {
  startSpeed: 330,
  maxSpeed: 640,
  // px per second gained for every 100 m run.
  speedGainPer100m: 9,
  // px of world that make one metre on the HUD.
  pxPerMetre: 28,
  // Run this far to reach the forest and escape.
  escapeMetres: 1200,
};

export const FARMER = {
  startGapMetres: 100,
  // Metres the farmer closes in on every hit.
  closeOnHit: 22,
  // Metres a pumpkin pie pushes him back.
  piePushBack: 12,
  // Screen x when the gap is at its widest; he slides toward the turkey as it shrinks.
  farX: 52,
};

export const GAME = {
  lives: 3,
  cornPoints: 10,
  piePoints: 25,
  // Seconds of mercy after a hit, during which nothing else can hurt the turkey.
  mercySeconds: 1.4,
  bestKey: 'gobble-dash-best',
};

export const SPAWN = {
  // Base gap between obstacle groups, in pixels, shrinking as the run goes on.
  // Groups need real breathing room: a slide plus a jump back to back take
  // about a second, so groups closer than that chain into unfair deaths.
  baseGap: 780,
  minGap: 430,
  // Extra gap bought by speed: the faster the turkey, the more room between groups.
  speedGap: 0.55,
};
