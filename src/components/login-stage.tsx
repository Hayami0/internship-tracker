"use client";

import { useEffect, useRef, useState } from "react";
import { EXCUSES, readRecord } from "@/lib/waiting-game";
import { Logo } from "./logo";
import { createScene } from "./stage-scene";

const SAVED_AS = "internline-game"; // only on this device
const HOLD_KEYS = [" ", "Enter", "ArrowUp"];
const REST = 600; // so that the last press of a round does not start a new one

type Result = { replies: number; days: number; best: number; found: number; excuse?: string };

// The stage above the login form. The lines end in eyes that watch what you do,
// and a small game is one button away. The form works without any of this.
export function LoginStage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof createScene>>(null);
  const start = useRef<HTMLButtonElement>(null);
  const endedAt = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [score, setScore] = useState({ replies: 0, days: 0 });
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    const stage = canvas.current!;
    const current = createScene(stage, {
      calm: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      onScore: (replies, days) => setScore({ replies, days }),
      onEnd: (replies, days) => {
        endedAt.current = performance.now();
        setResult({ replies, days, ...keepRecord(replies) });
      },
    });
    scene.current = current;

    let before: { x: number; y: number } | null = null;
    const move = (event: PointerEvent) => {
      const point = { x: event.clientX, y: event.clientY };
      current.look(point);
      if (before && event.target === stage) current.pluck(before, point);
      before = point;
    };
    const press = (event: PointerEvent) => {
      const point = { x: event.clientX, y: event.clientY };
      current.look(point);
      if (event.target !== stage) return;
      current.pluck({ x: point.x, y: point.y - 12 }, { x: point.x, y: point.y + 12 });
      current.openEye(point);
    };
    // The eyes follow the field you are in. They only look at how many letters
    // an ordinary field has. For a password they do not even do that.
    const watchField = () => {
      const field = document.activeElement;
      if (!(field instanceof HTMLInputElement)) return current.feel("watch");
      const box = field.getBoundingClientRect();
      const secret = field.name.includes("password");
      const letters = secret ? 0 : field.value.length;
      current.look({
        x: box.left + Math.min(box.width, 16 + letters * 8),
        y: box.top + box.height / 2,
      });
      current.feel(!secret ? "watch" : field.type === "password" ? "shut" : "away");
    };
    // The "Show password" button changes the field a moment after the click.
    const showPassword = new MutationObserver(watchField);
    for (const field of document.querySelectorAll("input[name*=password]")) {
      showPassword.observe(field, { attributeFilter: ["type"] });
    }

    document.addEventListener("pointermove", move);
    document.addEventListener("pointerdown", press);
    document.addEventListener("focusin", watchField);
    document.addEventListener("focusout", watchField);
    document.addEventListener("input", watchField);
    return () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerdown", press);
      document.removeEventListener("focusin", watchField);
      document.removeEventListener("focusout", watchField);
      document.removeEventListener("input", watchField);
      showPassword.disconnect();
      current.destroy();
    };
  }, []);

  function play() {
    setResult(null);
    setPlaying(true);
    scene.current?.play();
  }

  function stop() {
    scene.current?.stop();
    setPlaying(false);
    setResult(null);
    start.current?.focus();
  }

  // One button does everything: hold it to rise, and press it to play again.
  function press() {
    if (!result) scene.current?.hold(true);
    else if (performance.now() - endedAt.current > REST) play();
  }
  const release = () => scene.current?.hold(false);

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <Logo />
        <button
          ref={start}
          type="button"
          onClick={playing ? stop : play}
          className="min-h-11 rounded-full border-2 border-white px-4 pt-1 font-bold whitespace-nowrap"
        >
          {playing ? "Stop game" : "Play a game"}
        </button>
      </div>
      <div className="relative -mx-5 h-44 md:mx-0 md:h-auto md:min-h-64 md:flex-1">
        <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
        {playing && (
          <button
            type="button"
            autoFocus
            aria-label={
              result ? "Play again" : "Game. Hold to rise, let go to fall. Press Escape to stop."
            }
            onPointerDown={press}
            onPointerUp={release}
            onPointerCancel={release}
            onPointerLeave={release}
            onBlur={release}
            onContextMenu={(event) => event.preventDefault()}
            onKeyDown={(event) => {
              if (event.key === "Escape") stop();
              if (!HOLD_KEYS.includes(event.key)) return;
              event.preventDefault();
              if (!event.repeat) press();
            }}
            onKeyUp={release}
            // A screen reader clicks without pressing.
            onClick={(event) => event.detail === 0 && result && press()}
            className="absolute inset-0 touch-none rounded-lg select-none"
          />
        )}
        {playing && !result && (
          <p className="pointer-events-none absolute inset-x-5 top-2 text-right leading-tight font-bold md:right-3">
            {score.days < 2 && score.replies === 0
              ? "Hold to rise. Catch replies. Avoid ghosts."
              : `${score.replies} ${score.replies === 1 ? "reply" : "replies"}, day ${score.days}`}
          </p>
        )}
        <div role="status" className="pointer-events-none absolute inset-0 grid place-items-center">
          {result && <ResultCard result={result} />}
        </div>
      </div>
    </>
  );
}

function ResultCard({ result }: { result: Result }) {
  const { replies, days, best, found, excuse } = result;
  return (
    <div className="mx-5 max-w-sm rounded-2xl bg-white px-5 py-3 text-center text-[#1e1428]">
      <p className="text-lg leading-tight font-extrabold text-balance md:text-xl">
        {excuse ?? "You have heard every excuse. Now go and get a real reply."}
      </p>
      <p className="mt-1.5 leading-snug">
        {replies} {replies === 1 ? "reply" : "replies"} in {days} days. Your best is {best}.
        <br />
        {found} of {EXCUSES.length} excuses heard.
      </p>
      <p aria-hidden="true" className="mt-1 font-bold text-brand underline">
        Play again
      </p>
    </div>
  );
}

// Saves the best score, and gives the next excuse until all are heard.
function keepRecord(replies: number) {
  let record = readRecord(null);
  try {
    record = readRecord(localStorage.getItem(SAVED_AS));
  } catch {
    // Some browsers block saving. The game still works.
  }
  const excuse = EXCUSES[record.found];
  const next = {
    best: Math.max(record.best, replies),
    found: Math.min(EXCUSES.length, record.found + 1),
  };
  try {
    localStorage.setItem(SAVED_AS, JSON.stringify(next));
  } catch {
    // See above.
  }
  return { ...next, excuse };
}
