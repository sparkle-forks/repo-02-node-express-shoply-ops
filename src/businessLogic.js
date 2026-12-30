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
  const row = db
    .prepare("SELECT balance_cents FROM wallets WHERE user_id = ?")
    .get(userId);
  if (!row || row.balance_cents < totalCents) return false;

  // Simulated async step (e.g. a fraud-check call).
  await new Promise((resolve) => setImmediate(resolve));

  const newBalance = row.balance_cents - totalCents;
  db.prepare("UPDATE wallets SET balance_cents = ? WHERE user_id = ?").run(
    newBalance,
    userId
  );
  return true;
}

module.exports = { computeOrderTotal, applyDiscounts, checkout, DISCOUNT_CODES };
