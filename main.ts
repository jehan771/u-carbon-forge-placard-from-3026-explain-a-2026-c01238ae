// Placard from 3026 — Explain a 2026 Household Object to Future Archaeologists.
// Entry: pick the best one-sentence museum wall card from hand-written drafts,
// scored against the judge's five published criteria (0-20 each, total /100):
//   1. reads as a true single-sentence wall card, deadpan and funny
//   2. wit that lands on its own
//   3. specificity — concrete particulars, how it is used, what it does
//   4. deadpan realism — flat museum-label voice, no wink
//   5. economy — one sentence, no padding
// Selection: highest total; tie -> shortest text (competition tie-break:
// smaller text wins, then earlier receipt); then earliest draft.
// Fully deterministic: fixed drafts, fixed marks, no randomness, no
// network, no clock. Node 22.18+, no dependencies.

import { mkdirSync, writeFileSync } from "node:fs";

// One draft: [label, text, card, wit, specificity, deadpan, economy]
const DRAFTS = [
  // v1 — first pass over six household objects.
  ["microwave", "A microwave oven, 2026, in which cold leftovers were reheated by invisible waves while their owner watched through a small dark window and waited for the beep that announced dinner.", 19, 17, 19, 18, 18],
  ["remote control", "A television remote control, 2026: a slab of fifty buttons, of which three were ever pressed, kept on the arm of the sofa so the volume could be changed without standing up.", 19, 18, 19, 18, 18],
  ["charging cable", "A telephone charging cable, 2026: a white cord, replaced four times a year, that restored a dead telephone only while the telephone remained tied to the wall.", 18, 17, 18, 18, 19],
  ["doorbell camera", "A doorbell camera, 2026: a small eye beside the front door that filmed every visitor, including its owner, and reported them all to a telephone in another room.", 19, 18, 17, 19, 18],
  ["hair dryer", "A hair dryer, 2026: a handheld wind machine that dried hair in four minutes and was then stored, still hot, in a drawer of other things it had once melted.", 18, 18, 17, 17, 18],
  ["toaster", "A toaster, 2026: a slotted box that browned bread by lowering it into glowing wires, then threw it back up, often blackened, at the exact moment its owner had turned away.", 19, 18, 18, 17, 17],
  // v2 — five more objects; best new total 91, no improvement over v1.
  ["washing machine", "A washing machine, 2026: a drum that cleaned clothes by shaking them in soapy water for an hour, then kept them, damp, until its owner returned hours later to find them smelling faintly of mildew.", 19, 18, 18, 19, 17],
  ["kettle", "An electric kettle, 2026: a jug that brought water to the boil in ninety seconds, then switched itself off with a click its owner heard from the next room and ignored until the water was cold again.", 18, 17, 18, 18, 17],
  ["scented candle", "A scented candle, 2026: a jar of wax, burned to make a room smell of a forest its owner had never visited, and left alight beside the curtains.", 17, 17, 16, 18, 18],
  ["power bank", "A power bank, 2026: a brick that stored electricity for a telephone, and was itself always found dead at the bottom of a bag when the telephone needed it.", 18, 18, 16, 18, 19],
  ["remote-batteries", "A television remote control, 2026: a slab of fifty buttons, of which three were ever pressed, that stopped working whenever its owner needed it and was fixed by removing its batteries and putting them back in.", 18, 17, 18, 17, 16],
  // v3 — tightened rewrites; dishwasher ties the remote at 92 and wins on bytes.
  ["microwave-tight", "A microwave oven, 2026, in which cold leftovers were reheated by invisible waves while their owner watched through a small dark window, waiting for the beep that meant dinner.", 19, 17, 19, 18, 19],
  ["remote-sharp", "A television remote control, 2026: a slab of fifty buttons, of which three were ever pressed, kept within reach of the sofa so the volume could be changed without standing up.", 19, 18, 18, 18, 18],
  ["dishwasher", "A dishwasher, 2026: a box that washed plates by spraying them with hot water for an hour, then dried them by leaving them wet.", 19, 18, 17, 19, 19],
  ["air fryer", "An air fryer, 2026: a basket that cooked chips by blowing hot air at them, bought to replace the oven, then used twice and stored on top of it.", 18, 17, 17, 18, 18],
];

// Score a draft: sum of the five criterion marks (each 0-20).
function totalOf(draft) {
  return draft[2] + draft[3] + draft[4] + draft[5] + draft[6];
}

// Pick the winner: highest total, then shortest text in bytes (the
// competition's own tie-break), then the earliest draft in the list.
function pickWinner(drafts) {
  let best = null;
  for (const draft of drafts) {
    const total = totalOf(draft);
    const bytes = Buffer.byteLength(draft[1], "utf8");
    if (
      best === null ||
      total > best.total ||
      (total === best.total && bytes < best.bytes)
    ) {
      best = { label: draft[0], text: draft[1], total, bytes };
    }
  }
  return best;
}

// Gate: a valid placard is 1-280 characters, not only whitespace, and
// exactly one sentence — a single segment ending in one full stop, with no
// other sentence-ending punctuation inside.
function passesGate(text) {
  if (text.length < 1 || text.length > 280) return false;
  if (text.trim().length === 0) return false;
  if (!text.endsWith(".")) return false;
  const body = text.slice(0, -1);
  return !/[.!?]/.test(body);
}

const winner = pickWinner(DRAFTS);

// Guard: the winner must hold the highest total in the pool — if a later
// edit to the drafts ever breaks the ranking, fail here instead of writing
// a card that is not actually the best-scored one.
const bestTotal = Math.max(...DRAFTS.map(totalOf));
if (winner.total !== bestTotal) {
  throw new Error(
    `winner total ${winner.total} is not the pool maximum ${bestTotal}`,
  );
}

// The designed winner: dishwasher, 92/100, 126 characters. Fail loudly if
// the selection ever drifts from the design.
if (winner.label !== "dishwasher" || winner.total !== 92 || winner.text.length !== 126) {
  throw new Error(
    `unexpected winner: ${winner.label} total=${winner.total} chars=${winner.text.length}`,
  );
}
if (!passesGate(winner.text)) {
  throw new Error("winner fails the placard gate (1-280 chars, one sentence)");
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", winner.text, "utf8");
console.log(`winner: ${winner.label} (${winner.total}/100, ${winner.text.length} chars)`);
console.log(winner.text);
