// The rules of the mini game on the login page, without any drawing. The field
// is always 100 high. The eye stays at EYE_X and the world moves to the left.

export const EYE_X = 30;
export const EYE_R = 5;
export const GHOST_R = 9;
export const REPLY_R = 7;

const PULL = 260; // how fast rising and falling speed up
const MAX_CLIMB = 75;
const TOP = 6;
const BOTTOM = 94;
const DAY = 30; // distance that counts as one day of waiting

export type Thing = { kind: "ghost" | "reply"; x: number; y: number };
export type Game = {
  y: number;
  climb: number; // speed up or down
  distance: number;
  replies: number;
  over: boolean;
  things: Thing[];
  trail: { x: number; y: number }[]; // the line that the eye draws
  nextAt: number; // distance at which the next ghost appears
};

export function newGame(): Game {
  return {
    y: 50,
    climb: 0,
    distance: 0,
    replies: 0,
    over: false,
    things: [],
    trail: [{ x: EYE_X, y: 50 }],
    nextAt: 60, // a calm start, to learn the controls
  };
}

export const daysWaited = (game: Game) => Math.floor(game.distance / DAY);

// Slow at first, and never faster than twice the start.
export const speed = (game: Game) => 48 + Math.min(48, game.distance / 60);

// Moves the game forward by "seconds". "width" is how much of the field can be
// seen. "random" is replaced in the tests, so that they always play the same.
export function step(
  game: Game,
  seconds: number,
  holding: boolean,
  width: number,
  random: () => number = Math.random,
): void {
  if (game.over) return;
  game.climb += (holding ? -PULL : PULL) * seconds;
  game.climb = Math.max(-MAX_CLIMB, Math.min(MAX_CLIMB, game.climb));
  game.y += game.climb * seconds;
  // The edges are soft: only a ghost ends the game.
  if (game.y < TOP || game.y > BOTTOM) {
    game.y = Math.max(TOP, Math.min(BOTTOM, game.y));
    game.climb = 0;
  }

  const moved = speed(game) * seconds;
  game.distance += moved;
  for (const thing of game.things) thing.x -= moved;
  for (const point of game.trail) point.x -= moved;
  game.trail.push({ x: EYE_X, y: game.y });

  if (game.distance >= game.nextAt) {
    // Ghosts come closer together over time, but always leave room to pass.
    const gap = 78 - Math.min(26, game.distance / 100);
    // Half of the ghosts aim at you, so waiting in one corner does not work.
    const aim = random() < 0.5 ? game.y : random() * 100;
    const ghost = Math.max(GHOST_R + 3, Math.min(97 - GHOST_R, aim));
    game.things.push({ kind: "ghost", x: width + GHOST_R, y: ghost });
    if (random() < 0.75) {
      // The reply floats on the other side, halfway to the next ghost.
      const free = ghost > 50 ? ghost - 40 : ghost + 40;
      game.things.push({ kind: "reply", x: width + GHOST_R + gap / 2, y: free });
    }
    game.nextAt = game.distance + gap;
  }

  game.things = game.things.filter((thing) => {
    const apart = Math.hypot(thing.x - EYE_X, thing.y - game.y);
    // Ghosts are a little smaller than they look, and replies a little bigger.
    if (thing.kind === "ghost" && apart < EYE_R + GHOST_R - 2) game.over = true;
    if (thing.kind === "reply" && apart < EYE_R + REPLY_R + 2) {
      game.replies++;
      return false;
    }
    return thing.x > -20;
  });
  while (game.trail.length > 2 && game.trail[1].x < 0) game.trail.shift();
}

// One new excuse after each round. The collection has an end on purpose.
export const EXCUSES = [
  "Your CV is being reviewed by the printer.",
  "HR went out for teh tarik in October.",
  "We replied by pigeon. The pigeon has resigned.",
  "Entry level. Ten years of experience needed.",
  "We are still deciding what an intern is.",
  "The CEO's cat got the position.",
  "We will keep your CV on file. We lost the file.",
  "The meeting about you could have been an email. So nobody came.",
  "Please apply again, by hand, in Comic Sans.",
  "Your interview was yesterday. We forgot to tell you.",
  "Good news: you are on the shortlist. It is very long.",
  "We loved your cover letter. It was for another company.",
];

export type Record = { best: number; found: number };

// Reads the saved record. Anything strange becomes a fresh start.
export function readRecord(saved: string | null): Record {
  try {
    const { best, found } = JSON.parse(saved ?? "");
    if (!Number.isInteger(best) || !Number.isInteger(found) || best < 0 || found < 0) throw 0;
    return { best, found: Math.min(found, EXCUSES.length) };
  } catch {
    return { best: 0, found: 0 };
  }
}
