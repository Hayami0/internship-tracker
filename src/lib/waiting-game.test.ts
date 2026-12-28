import { describe, expect, test } from "vitest";
import {
  daysWaited,
  EXCUSES,
  newGame,
  EYE_X,
  readRecord,
  speed,
  step,
  type Game,
} from "./waiting-game";

const FRAME = 1 / 60;

// The same "random" numbers every time.
function dice(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

describe("the game", () => {
  test("holding rises, letting go falls, and the edges do not end it", () => {
    const up = newGame();
    const down = newGame();
    for (let i = 0; i < 60; i++) {
      step(up, FRAME, true, 200);
      step(down, FRAME, false, 200);
    }
    expect(up.y).toBe(6);
    expect(down.y).toBe(94);
    expect(up.over || down.over).toBe(false);
  });

  test("a ghost ends it, and then nothing moves", () => {
    const game = { ...newGame(), things: [{ kind: "ghost" as const, x: EYE_X + 5, y: 50 }] };
    step(game, FRAME, false, 200);
    expect(game.over).toBe(true);
    const { distance } = game;
    step(game, FRAME, true, 200);
    expect(game.distance).toBe(distance);
  });

  test("a reply is counted once and disappears", () => {
    const game = { ...newGame(), things: [{ kind: "reply" as const, x: EYE_X + 5, y: 50 }] };
    step(game, FRAME, false, 200);
    step(game, FRAME, false, 200);
    expect(game).toMatchObject({ replies: 1, things: [], over: false });
  });

  // A robot player. Ten times a second it imagines flying to nine heights for
  // the next second, and picks the best one that does not hit a ghost.
  const steer = (game: Game, goal: number) => game.y + game.climb * 0.18 > goal;

  function choose(game: Game, width: number): number {
    let best = { goal: 50, value: -Infinity };
    for (let goal = 10; goal <= 90; goal += 10) {
      const dream = { ...game, trail: [], nextAt: Infinity, things: game.things.map((t) => ({ ...t })) };
      let value = -Math.abs(goal - 50) / 100;
      for (let t = 0; t < 1.1 && !dream.over; t += FRAME) {
        step(dream, FRAME, steer(dream, goal), width);
        value += dream.over ? -100 : FRAME;
      }
      value += (dream.replies - game.replies) * 2;
      if (value > best.value) best = { goal, value };
    }
    return best.goal;
  }

  function play(seed: number, width: number, seconds: number) {
    const game = newGame();
    const random = dice(seed);
    let goal = 50;
    for (let i = 0; i < seconds * 60 && !game.over; i++) {
      if (i % 6 === 0) goal = choose(game, width);
      step(game, FRAME, steer(game, goal), width, random);
    }
    return game;
  }

  test.each([110, 200, 330])("it is always possible to pass, on a field %i wide", (width) => {
    for (let seed = 1; seed <= 10; seed++) {
      const game = play(seed, width, 60);
      expect(game.over, `seed ${seed}, day ${daysWaited(game)}`).toBe(false);
      expect(game.replies).toBeGreaterThan(15);
    }
  });

  test("doing nothing does not work, and neither does holding all the time", () => {
    for (const holding of [true, false]) {
      const game = newGame();
      const random = dice(7);
      for (let i = 0; i < 60 * 60; i++) step(game, FRAME, holding, 200, random);
      expect(game.over).toBe(true);
    }
  });

  test("it gets faster, up to a limit", () => {
    expect(speed(newGame())).toBe(48);
    expect(speed({ ...newGame(), distance: 1e6 })).toBe(96);
  });
});

test("a broken saved record becomes a fresh start", () => {
  for (const bad of [null, "", "x", "null", "[]", '{"best":-1,"found":0}', '{"best":"9","found":1}']) {
    expect(readRecord(bad)).toEqual({ best: 0, found: 0 });
  }
  expect(readRecord('{"best":3,"found":99}')).toEqual({ best: 3, found: EXCUSES.length });
});
