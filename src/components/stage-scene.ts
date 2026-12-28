import {
  daysWaited,
  EYE_R,
  EYE_X,
  GHOST_R,
  newGame,
  REPLY_R,
  step,
  type Game,
} from "@/lib/waiting-game";

// Draws the purple stage on the login page: lines that end in eyes, or the
// game. It only draws while something moves, so it does not empty a battery.

const BRAND = "#5a2a82";
const PUPIL = "#1e1428";
const COLOURS = ["#ffa552", "#6fb9ff", "#55d3a0"];
const MAX_EYES = 24;

// Start and end of each line and the size of its eye, as parts of the stage.
const LINES = [
  { from: 0, to: 0.8, size: 0.09 },
  { from: 0.18, to: 0.93, size: 0.06 },
  { from: 0.08, to: 0.5, size: 0.11 },
  { from: 0.34, to: 0.86, size: 0.07 },
  { from: 0, to: 0.64, size: 0.08 },
];
const PEEKER = 2; // this eye cannot resist

type Eye = {
  line: number;
  at: number; // place on the stage, from 0 (left) to 1 (right)
  size: number;
  colour: string;
  open: number; // 0 is shut, 1 is open. It moves towards the wanted value.
  lookX: number; // -1 to 1
  lookY: number;
};

export type Mood = "watch" | "shut" | "away";
type Point = { x: number; y: number };
type Options = {
  calm: boolean; // the device asks for less movement
  onScore: (replies: number, days: number) => void;
  onEnd: (replies: number, days: number) => void;
};

export function createScene(canvas: HTMLCanvasElement, { calm, onScore, onEnd }: Options) {
  const pen = canvas.getContext("2d")!;
  let width = 0;
  let height = 0;
  let frame = 0;
  let last = 0;

  const eyes: Eye[] = LINES.map(({ to, size }, line) => newEye(line, to, size, 1));
  const strings = LINES.map(() => ({ swing: 0, at: 0.5, time: 0 }));
  let target: Point | null = null; // where the eyes look, on the screen
  let mood: Mood = "watch";
  let moodAt = 0;

  let game: Game | null = null;
  let holding = false;
  let score = "";

  function newEye(line: number, at: number, size: number, open: number): Eye {
    return { line, at, size, colour: COLOURS[(line + (open ? 0 : 1)) % 3], open, lookX: 0, lookY: 0 };
  }

  const lineY = (line: number) => (height * (line + 0.7)) / (LINES.length + 0.4);

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function tick(now: number) {
    // After a pause, such as another tab, continue instead of jumping ahead.
    const seconds = Math.min(0.05, (now - last) / 1000);
    last = now;
    frame = 0;
    pen.clearRect(0, 0, width, height);
    if (game ? playFrame(game, seconds) : watchFrame(seconds, now)) {
      frame = requestAnimationFrame(tick);
    }
  }

  // ----- The eyes ------------------------------------------------------------

  // Draws one picture, and says if something is still moving.
  function watchFrame(seconds: number, now: number): boolean {
    let moving = false;
    const box = canvas.getBoundingClientRect();
    const ease = calm ? 1 : Math.min(1, seconds * 14);

    strings.forEach((string, i) => {
      string.time += seconds;
      string.swing *= Math.exp(-seconds * 3.2);
      if (Math.abs(string.swing) < 0.3) string.swing = 0;
      else moving = true;
      const { from, to } = LINES[i];
      const y = lineY(i);
      const bend = string.swing * Math.sin(string.time * 34);
      pen.beginPath();
      pen.moveTo(from * width, y);
      pen.quadraticCurveTo(string.at * width, y + bend * 2, to * width, y);
      pen.lineWidth = Math.max(4, height * 0.022);
      pen.strokeStyle = "rgb(255 255 255 / 0.55)";
      pen.stroke();
    });

    eyes.forEach((eye, i) => {
      const x = eye.at * width;
      const y = lineY(eye.line);
      const peeks = i === PEEKER && now - moodAt > 1200;
      const wanted = mood === "shut" ? (peeks ? 0.35 : 0) : 1;
      eye.open += (wanted - eye.open) * ease;
      if (Math.abs(wanted - eye.open) > 0.01) moving = true;
      else eye.open = wanted;
      if (mood === "shut" && i === PEEKER && !peeks) moving = true;

      let lookX = 0;
      let lookY = 0;
      if (mood === "away") [lookX, lookY] = [-0.7, -0.75];
      else if (target) {
        const dx = target.x - box.left - x;
        const dy = target.y - box.top - y;
        const far = Math.hypot(dx, dy) || 1;
        const reach = Math.min(1, far / (height * 0.3));
        [lookX, lookY] = [(dx / far) * reach, (dy / far) * reach];
      }
      eye.lookX += (lookX - eye.lookX) * ease;
      eye.lookY += (lookY - eye.lookY) * ease;
      if (Math.hypot(lookX - eye.lookX, lookY - eye.lookY) > 0.01) moving = true;

      // The line stops just before the eye.
      pen.beginPath();
      pen.arc(x, y, eye.size * height * 1.14, 0, Math.PI * 2);
      pen.fillStyle = BRAND;
      pen.fill();
      drawEye(x, y, eye.size * height, eye.open, eye.lookX, eye.lookY, eye.colour);
    });
    return moving;
  }

  function drawEye(
    x: number,
    y: number,
    r: number,
    open: number,
    lookX: number,
    lookY: number,
    colour: string,
  ) {
    pen.save();
    pen.translate(x, y);
    pen.lineCap = "round";
    pen.lineWidth = Math.max(2, r * 0.16);
    pen.strokeStyle = "#fff";
    // The eyelids are two curves. The upper one comes down onto the lower one.
    const lower = r * (0.62 + 0.71 * open);
    const upper = r * (0.62 - 1.95 * open);
    const lids = () => {
      pen.beginPath();
      pen.moveTo(-r, 0);
      pen.bezierCurveTo(-r * 0.75, upper, r * 0.75, upper, r, 0);
      pen.bezierCurveTo(r * 0.75, lower, -r * 0.75, lower, -r, 0);
      pen.closePath();
    };
    lids();
    pen.fillStyle = "#fff";
    pen.fill();
    pen.save();
    pen.clip();
    const px = lookX * r * 0.42;
    const py = lookY * r * 0.42;
    for (const [size, fill] of [
      [0.56, colour],
      [0.3, PUPIL],
    ] as const) {
      pen.beginPath();
      pen.arc(px, py, r * size, 0, Math.PI * 2);
      pen.fillStyle = fill;
      pen.fill();
    }
    pen.beginPath();
    pen.arc(px - r * 0.12, py - r * 0.14, r * 0.1, 0, Math.PI * 2);
    pen.fillStyle = "#fff";
    pen.fill();
    pen.restore();
    lids();
    pen.stroke();
    if (open < 0.5) {
      // Shut eyes get eyelashes.
      pen.beginPath();
      for (const a of [-0.62, -0.22, 0.22, 0.62]) {
        const lid = lower * 0.75 * (1 - a * a);
        pen.moveTo(a * r, lid);
        pen.lineTo(a * r * 1.35, lid + r * 0.34);
      }
      pen.stroke();
    }
    pen.restore();
  }

  // ----- The game ------------------------------------------------------------

  function playFrame(play: Game, seconds: number): boolean {
    const scale = height / 100;
    step(play, seconds, holding, width / scale);
    pen.save();
    pen.scale(scale, scale);

    pen.beginPath();
    for (const { x, y } of play.trail) pen.lineTo(x, y);
    pen.lineWidth = 2.6;
    pen.lineJoin = "round";
    pen.lineCap = "round";
    pen.strokeStyle = "#fff";
    pen.stroke();

    let nearest = Infinity;
    for (const thing of play.things) {
      if (thing.kind === "reply") drawReply(thing.x, thing.y);
      else {
        drawGhost(thing.x, thing.y, play.y);
        nearest = Math.min(nearest, Math.hypot(thing.x - EYE_X, thing.y - play.y));
      }
    }
    pen.restore();

    // The eye looks ahead, and grows when a ghost comes too close.
    const fear = Math.max(0, Math.min(1, (34 - nearest) / 20));
    const size = EYE_R * scale * (1.1 + fear * 0.35);
    drawEye(EYE_X * scale, play.y * scale, size, play.over ? 0 : 1, 0.9, play.climb / 75, COLOURS[0]);

    const days = daysWaited(play);
    if (score !== `${play.replies} ${days}`) {
      score = `${play.replies} ${days}`;
      onScore(play.replies, days);
    }
    if (play.over) onEnd(play.replies, days);
    return !play.over;
  }

  function drawGhost(x: number, y: number, eyeY: number) {
    const r = GHOST_R;
    pen.beginPath();
    pen.arc(x, y, r, Math.PI, 0);
    pen.lineTo(x + r, y + r);
    for (let i = 1; i <= 6; i++) pen.lineTo(x + r - (i * r) / 3, y + (i % 2 ? r * 0.6 : r));
    pen.closePath();
    pen.fillStyle = "#d9c6ec";
    pen.fill();
    pen.fillStyle = PUPIL;
    const look = Math.max(-1.5, Math.min(1.5, (eyeY - y) / 12));
    pen.beginPath();
    pen.arc(x - 4, y - 1 + look, 1.7, 0, Math.PI * 2);
    pen.arc(x + 2, y - 1 + look, 1.7, 0, Math.PI * 2);
    pen.fill();
  }

  function drawReply(x: number, y: number) {
    const w = REPLY_R;
    const h = REPLY_R * 0.7;
    pen.fillStyle = COLOURS[2];
    pen.beginPath();
    pen.roundRect(x - w, y - h, w * 2, h * 2, 1.5);
    pen.fill();
    pen.beginPath();
    pen.moveTo(x - w + 1, y - h + 1);
    pen.lineTo(x, y + 1);
    pen.lineTo(x + w - 1, y - h + 1);
    pen.lineWidth = 1.4;
    pen.strokeStyle = PUPIL;
    pen.stroke();
  }

  // ----- What the page can ask -------------------------------------------------

  const resize = new ResizeObserver(() => {
    const sharp = Math.min(2, window.devicePixelRatio || 1);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * sharp;
    canvas.height = height * sharp;
    pen.setTransform(sharp, 0, 0, sharp, 0, 0);
    wake();
  });
  resize.observe(canvas);

  return {
    look(point: Point) {
      target = point;
      if (!game) wake();
    },
    feel(next: Mood) {
      // Typing again makes the eye that peeks shut quickly.
      moodAt = performance.now();
      mood = next;
      if (!game) wake();
    },
    // Plucks every line that lies between two points on the screen.
    pluck(from: Point, to: Point) {
      if (game || calm) return;
      const box = canvas.getBoundingClientRect();
      const at = (to.x - box.left) / width;
      strings.forEach((string, i) => {
        const y = lineY(i) + box.top;
        const inside = at > LINES[i].from && at < LINES[i].to;
        if (inside && Math.min(from.y, to.y) <= y && Math.max(from.y, to.y) >= y) {
          string.swing = Math.min(height * 0.09, 5 + Math.abs(to.y - from.y));
          string.at = at;
          string.time = 0;
        }
      });
      wake();
    },
    // A tap near a line opens another eye there.
    openEye(point: Point) {
      if (game) return;
      const box = canvas.getBoundingClientRect();
      const at = (point.x - box.left) / width;
      const y = point.y - box.top;
      const line = LINES.findIndex(
        ({ from, to }, i) =>
          at > from && at < to && Math.abs(lineY(i) - y) < height / LINES.length / 2,
      );
      const free = eyes.every(
        (eye) =>
          eye.line !== line || Math.abs(eye.at - at) * width > (eye.size + 0.05) * height * 1.2,
      );
      if (line < 0 || !free || eyes.length >= MAX_EYES) return;
      eyes.push(newEye(line, at, 0.05, 0));
      wake();
    },
    play() {
      game = newGame();
      holding = false;
      score = "";
      wake();
    },
    hold(down: boolean) {
      holding = down;
    },
    stop() {
      game = null;
      wake();
    },
    destroy() {
      cancelAnimationFrame(frame);
      resize.disconnect();
    },
  };
}
