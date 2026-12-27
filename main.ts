// Deterministic BotArena bidding strategy.
// Pure function of state: no RNG, no clock, same input always same bid.
//
// How it chooses a bid (expected-value / capacity logic):
// - Profit on a won order is bid - 3*size, and capacity (24) is far scarcer
//   than demand (30 orders, mean size 3), so capacity is the real currency.
//   Bidding near cost wins early orders for ~1 point and strands the bot
//   while the opponent takes the rest at high margins; simulation confirms
//   floor bidding is catastrophic. So this strategy bids at the ceiling
//   (seat 1, which wins ties) or one below it (seat 2, to break ties),
//   and only spends capacity on orders whose margin per capacity unit
//   clears a shadow price.
// - Shadow price: lambda = 5 * scarcity, where scarcity compares remaining
//   expected demand (3 per remaining order) with capacity left. Early with
//   full capacity lambda ~ 3.7 points/unit, so low-density orders are
//   passed and capacity is preserved; as orders run out lambda falls to 0.
// - Endgame clearance: when capacity exceeds expected remaining demand
//   (cap > 3*ordersLeft) the bid is shaved down gently (surplus/4) in
//   proportion to the surplus, and on the last order any valid bid is
//   taken, so capacity is not stranded unused. The gentler shave (was
//   surplus/2) keeps more margin: in simulation it raised both win rate
//   and average profit on two independent seed sets, because a deep shave
//   mostly discounts orders that would have been won anyway.
// - Passes only when no valid bid exists (ceiling <= 3*size or size > cap)
//   or when the order's margin density is below the shadow price.
// Pure function of the moment: no randomness, no clock, no state.
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";

export function bid(order, size, ceiling, capacity, seat) {
  const cost = 3 * size;
  if (size > capacity || ceiling <= cost) return null; // no valid bid
  const ordersLeft = 31 - order; // including this order
  const scarcity = Math.min(1, Math.max(0, (3 * ordersLeft - capacity) / (3 * ordersLeft)));
  const shadowPrice = 5 * scarcity;
  const marginPerUnit = (ceiling - cost) / size;
  if (marginPerUnit < shadowPrice && ordersLeft > 1) return null;
  let shave = seat === 2 ? 1 : 0;
  const surplus = capacity - 3 * ordersLeft;
  if (surplus > 0) shave += Math.floor(surplus / 4); // gentle clearance, see above
  return Math.max(cost + 1, ceiling - shave);
}

const inputDir = process.env.INPUT_DIR || "/input";
const outputDir = process.env.OUTPUT_DIR || "/output";
if (existsSync(inputDir)) {
  const name = readdirSync(inputDir).find((file) => file.endsWith(".in"));
  const lines = readFileSync(inputDir + "/" + name, "utf8").trim().split("\n");
  const count = Number(lines[0]);
  const answers = [];
  for (let i = 1; i <= count; i++) {
    const [order, size, ceiling, capacity, seat] = lines[i].split(" ").map(Number);
    const move = bid(order, size, ceiling, capacity, seat);
    answers.push(move === null ? "pass" : String(move));
  }
  writeFileSync(outputDir + "/" + name.slice(0, -3) + ".out", answers.join("\n") + "\n");
}
