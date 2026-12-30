/**
 * Wallet routes for Shoply Ops.
 */

const express = require("express");
const { getConnection } = require("../db");
const { requireAuth } = require("../auth");
const { computeOrderTotal, applyDiscounts, checkout } = require("../businessLogic");

const router = express.Router();

router.post("/wallet/checkout", requireAuth, async (req, res) => {
  const { unitPriceCents, quantity, discountCodes } = req.body;

  const errors = [];
  if (!Number.isSafeInteger(unitPriceCents) || unitPriceCents <= 0) {
    errors.push("unitPriceCents must be a positive integer");
  }
  if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 1000) {
    errors.push("quantity must be an integer from 1 to 1000");
  }
  if (discountCodes !== undefined && !Array.isArray(discountCodes)) {
    errors.push("discountCodes must be a list");
  }
  if (errors.length > 0) return res.status(400).json({ errors });

  let total = computeOrderTotal(unitPriceCents, quantity);
  total = applyDiscounts(total, discountCodes || []);

  const db = getConnection();
  const ok = await checkout(db, req.userId, total);
  db.close();

  if (!ok) return res.status(402).json({ error: "insufficient balance" });
  return res.json({ chargedCents: total });
});

module.exports = router;
