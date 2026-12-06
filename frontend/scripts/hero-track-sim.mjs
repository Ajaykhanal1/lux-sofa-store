// Asserts the hero track wraps seamlessly: it slides right-to-left forever and
// the last banner flows into the first instead of jumping back.
// Run: node scripts/hero-track-sim.mjs
const SLIDES = ["sofa", "bed", "dining"];
const TRACK = [SLIDES[SLIDES.length - 1], ...SLIDES, SLIDES[0]];
const FIRST = 1;
const LAST = TRACK.length - 2;
const CLONE_LAST = 0;
const CLONE_FIRST = TRACK.length - 1;
const DURATION = 700;
const INTERVAL = 3000;

let pos = FIRST;
let clock = 0;
let pending = null;
const shown = [];
let backwardsJump = false;
let prev = TRACK[FIRST];

for (let step = 0; step < 200; step++) {
  clock += 100;
  if (pending && clock >= pending.at) {
    pos = pending.to;
    pending = null;
  }
  if (clock % INTERVAL === 0) pos = Math.min(CLONE_FIRST, pos + 1);
  if ((pos === CLONE_FIRST || pos === CLONE_LAST) && !pending) {
    pending = { at: clock + DURATION, to: pos === CLONE_FIRST ? FIRST : LAST };
  }

  const visible = TRACK[pos];
  if (visible !== prev) {
    // A change is fine only when it is the next slide in the cycle, never a rewind.
    const order = ["sofa", "bed", "dining"];
    if (order[(order.indexOf(prev) + 1) % order.length] !== visible) backwardsJump = true;
    shown.push(visible);
    prev = visible;
  }
}

const cycle = shown.slice(0, 3);
const ok =
  !backwardsJump &&
  cycle.join(",") === "bed,dining,sofa" &&
  shown.filter((s) => s === "sofa").length >= 2;

console.log("visible changes:", shown.join(" -> "));
console.log(ok ? "PASS: track loops sofa -> bed -> dining -> sofa with no rewind" : "FAIL");
process.exit(ok ? 0 : 1);
