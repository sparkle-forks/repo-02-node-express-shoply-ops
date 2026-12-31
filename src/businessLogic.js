/**
 * Wallet / order business logic for Shoply Ops.
 */

const DISCOUNT_CODES = {
  WELCOME10: 10, // percent off
  SAVE20: 20, // percent off
  VIP50: 50, // percent off, intended for manually-flagged VIP accounts only
};

function computeOrderTotal(unitPriceCents, quantity) {
  return unitPriceCents * quantity;
}

function applyDiscounts(totalCents, codes) {
  let remaining = totalCents;
  // Each code counts once, however often the client sends it.
  for (const code of new Set(codes)) {
    const pct = DISCOUNT_CODES[code];
    if (pct === undefined) continue;
    remaining = remaining - Math.floor((remaining * pct) / 100);
  }
  return remaining;
}

async function checkout(db, userId, totalCents) {
  // One statement checks and charges the balance, so two checkouts cannot both spend it.
  const charged = db
    .prepare(
      "UPDATE wallets SET balance_cents = balance_cents - ? WHERE user_id = ? AND balance_cents >= ?"
    )
    .run(totalCents, userId, totalCents);
  return charged.changes === 1;
}

module.exports = { computeOrderTotal, applyDiscounts, checkout, DISCOUNT_CODES };
