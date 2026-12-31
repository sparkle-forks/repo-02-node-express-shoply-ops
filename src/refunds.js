/**
 * Refund business logic for Shoply Ops.
 */

const crypto = require("crypto");

const MAX_REFUND_CENTS = 100000;
const MAX_REASON_LENGTH = 200;
const ALLOWED_FIELDS = new Set(["userId", "amountCents", "reason"]);

/** Returns a list of messages, one per invalid field. Empty means valid. */
function validateRefund(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return ["body must be a JSON object"];
  }
  const errors = [];
  for (const field of Object.keys(body)) {
    if (!ALLOWED_FIELDS.has(field)) errors.push(`${field} is not an accepted field`);
  }
  if (!Number.isSafeInteger(body.userId) || body.userId <= 0) {
    errors.push("userId must be a positive integer");
  }
  if (
    !Number.isSafeInteger(body.amountCents) ||
    body.amountCents <= 0 ||
    body.amountCents > MAX_REFUND_CENTS
  ) {
    errors.push(`amountCents must be an integer from 1 to ${MAX_REFUND_CENTS}`);
  }
  if (
    typeof body.reason !== "string" ||
    body.reason.trim() === "" ||
    body.reason.length > MAX_REASON_LENGTH
  ) {
    errors.push(`reason must be text of 1 to ${MAX_REASON_LENGTH} characters`);
  }
  return errors;
}

/** Credits the wallet and records the refund together. Returns null when the user has no wallet. */
function createRefund(db, { userId, amountCents, reason }, adminId) {
  const run = db.transaction(() => {
    const credited = db
      .prepare("UPDATE wallets SET balance_cents = balance_cents + ? WHERE user_id = ?")
      .run(amountCents, userId);
    if (credited.changes === 0) return null;

    const refund = {
      id: crypto.randomUUID(),
      userId,
      amountCents,
      reason: reason.trim(),
      createdBy: adminId,
      createdAt: new Date().toISOString(),
    };
    db.prepare(
      `INSERT INTO refunds (id, user_id, amount_cents, reason, created_by, created_at)
       VALUES (@id, @userId, @amountCents, @reason, @createdBy, @createdAt)`
    ).run(refund);
    return refund;
  });
  return run.immediate();
}

/** The ownership rule is part of the query: a non-admin can only ever read their own refunds. */
function findRefundFor(db, refundId, { userId, isAdmin }) {
  return db
    .prepare(
      `SELECT id, user_id AS userId, amount_cents AS amountCents, reason, created_at AS createdAt
       FROM refunds WHERE id = ? AND (user_id = ? OR ? = 1)`
    )
    .get(refundId, userId, isAdmin ? 1 : 0);
}

/** The newest refunds of one user, at most 50. */
function listRefundsFor(db, userId) {
  return db
    .prepare(
      `SELECT id, amount_cents AS amountCents, reason, created_at AS createdAt
       FROM refunds WHERE user_id = ? ORDER BY created_at DESC LIMIT 50`
    )
    .all(userId);
}

module.exports = { validateRefund, createRefund, findRefundFor, listRefundsFor, MAX_REFUND_CENTS };
