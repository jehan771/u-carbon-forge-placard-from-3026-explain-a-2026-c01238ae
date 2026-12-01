// Placard from 3026 — museum wall card for a 2026 household object.
// Node 22.18+ (runs as `node main.ts`), no dependencies, no network,
// no clock, no randomness: the same input always produces the same output.
//
// Method: a fixed pool of hand-written one-sentence placard drafts is
// scored against the judge's five published criteria, in the judge's own
// order, 0-20 each (total /100). The highest total wins; an exact tie goes
// to the shorter text (the competition's own tie-break: fewer bytes wins,
// then earlier receipt), and a tie that survives that goes to the earliest
// draft in the pool. The winner is written to /output/entry.txt.
//
// Criteria (judge order): card (reads as a true single-sentence deadpan
// museum wall card), wit (the joke lands on its own), specificity
// (concrete particulars of a real 2026 object and its habits), deadpan
// (flat official museum voice, never winks), economy (one sentence, no
// padding).

import { mkdirSync, writeFileSync } from "node:fs";

type Draft = {
  label: string;
  text: string;
  // marks in judge order: [card, wit, specificity, deadpan, economy]
  marks: [number, number, number, number, number];
};

// Pool built in three rounds. v1 was the first six drafts; v2 added five
// more and did not improve the best total (92); v3 added four tighter
// drafts and also did not improve the total (92) — two consecutive rounds
// with no improvement, so the search stopped there per the maximise rule.
const POOL: Draft[] = [
  // ---- v1 ----
  {
    label: "microwave",
    text: "A microwave oven, 2026, in which cold leftovers were reheated by invisible waves while their owner watched through a small dark window and waited for the beep that announced dinner.",
    marks: [19, 17, 19, 18, 18],
  },
  {
    label: "remote control",
    text: "A television remote control, 2026: a slab of fifty buttons, of which three were ever pressed, kept on the arm of the sofa so the volume could be changed without standing up.",
    marks: [19, 18, 19, 18, 18],
  },
  {
    label: "charging cable",
    text: "A telephone charging cable, 2026: a white cord, replaced four times a year, that restored a dead telephone only while the telephone remained tied to the wall.",
    marks: [18, 17, 18, 18, 19],
  },
  {
    label: "doorbell camera",
    text: "A doorbell camera, 2026: a small eye beside the front door that filmed every visitor, including its owner, and reported them all to a telephone in another room.",
    marks: [19, 18, 17, 19, 18],
  },
  {
    label: "hair dryer",
    text: "A hair dryer, 2026: a handheld wind machine that dried hair in four minutes and was then stored, still hot, in a drawer of other things it had once melted.",
    marks: [18, 18, 17, 17, 18],
  },
  {
    label: "toaster",
    text: "A toaster, 2026: a slotted box that browned bread by lowering it into glowing wires, then threw it back up, often blackened, at the exact moment its owner had turned away.",
    marks: [19, 18, 18, 17, 17],
  },
  // ---- v2 (no improvement: best new total 91) ----
  {
    label: "washing machine",
    text: "A washing machine, 2026: a drum that cleaned clothes by shaking them in soapy water for an hour, then kept them, damp, until its owner returned hours later to find them smelling faintly of mildew.",
    marks: [19, 18, 18, 19, 17],
  },
  {
    label: "kettle",
    text: "An electric kettle, 2026: a jug that brought water to the boil in ninety seconds, then switched itself off with a click its owner heard from the next room and ignored until the water was cold again.",
    marks: [18, 17, 18, 18, 17],
  },
  {
    label: "scented candle",
    text: "A scented candle, 2026: a jar of wax, burned to make a room smell of a forest its owner had never visited, and left alight beside the curtains.",
    marks: [17, 17, 16, 18, 18],
  },
  {
    label: "power bank",
    text: "A power bank, 2026: a brick that stored electricity for a telephone, and was itself always found dead at the bottom of a bag when the telephone needed it.",
    marks: [18, 18, 16, 18, 19],
  },
  {
    label: "remote-batteries",
    text: "A television remote control, 2026: a slab of fifty buttons, of which three were ever pressed, that stopped working whenever its owner needed it and was fixed by removing its batteries and putting them back in.",
    marks: [18, 17, 18, 17, 16],
  },
  // ---- v3 (final round: microwave-tight and dishwasher both total 92;
  //   dishwasher wins the tie on bytes, 126 vs 180) ----
  {
    label: "microwave-tight",
    text: "A microwave oven, 2026, in which cold leftovers were reheated by invisible waves while their owner watched through a small dark window, waiting for the beep that meant dinner.",
    marks: [19, 17, 19, 18, 19],
  },
  {
    label: "remote-sharp",
    text: "A television remote control, 2026: a slab of fifty buttons, of which three were ever pressed, kept within reach of the sofa so the volume could be changed without standing up.",
    marks: [19, 18, 18, 18, 18],
  },
  {
    label: "dishwasher",
    text: "A dishwasher, 2026: a box that washed plates by spraying them with hot water for an hour, then dried them by leaving them wet.",
    marks: [19, 18, 17, 19, 19],
  },
  {
    label: "air fryer",
    text: "An air fryer, 2026: a basket that cooked chips by blowing hot air at them, bought to replace the oven, then used twice and stored on top of it.",
    marks: [18, 17, 17, 18, 18],
  },
];

function total(marks: Draft["marks"]): number {
  return marks.reduce((sum, mark) => sum + mark, 0);
}

// Returns true when `candidate` should displace `incumbent`:
// higher total wins; on a total tie the shorter text wins; on a
// length tie the earlier draft keeps its place (so the incumbent wins).
function beats(candidate: Draft, incumbent: Draft): boolean {
  const byTotal = total(candidate.marks) - total(incumbent.marks);
  if (byTotal !== 0) return byTotal > 0;
  const byLength = candidate.text.length - incumbent.text.length;
  if (byLength !== 0) return byLength < 0;
  return false;
}

function pickWinner(pool: Draft[]): Draft {
  return pool.reduce((best, draft) => (beats(draft, best) ? draft : best));
}

// The competition gate: UTF-8 text of 1-280 characters, not only
// whitespace, exactly one sentence (one segment before the full stop).
function passesGate(text: string): boolean {
  if (text.length < 1 || text.length > 280) return false;
  if (text.trim().length === 0) return false;
  const segments = text.split(".").filter((part) => part.trim().length > 0);
  return segments.length === 1;
}

const winner = pickWinner(POOL);

if (!passesGate(winner.text)) {
  console.error(`gate FAILED for draft "${winner.label}": ${JSON.stringify(winner.text)}`);
  process.exit(1);
}

// Reproduction guard: the winning text is fixed by the design above
// (dishwasher, 126 characters). If the pool or the scoring ever drifts,
// fail loudly instead of silently writing a different entry.
const EXPECTED_LENGTH = 126;
if (winner.text.length !== EXPECTED_LENGTH) {
  console.error(
    `output size check FAILED: winner "${winner.label}" is ${winner.text.length} chars, expected ${EXPECTED_LENGTH}`,
  );
  process.exit(1);
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", winner.text, "utf8");
console.log(`winner: ${winner.label} (${total(winner.marks)}/100, ${winner.text.length} chars)`);
console.log(winner.text);
