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

  let total = computeOrderTotal(unitPriceCents, quantity);
  total = applyDiscounts(total, discountCodes || []);

  const db = getConnection();
  const ok = await checkout(db, req.userId, total);
  db.close();

  if (!ok) return res.status(402).json({ error: "insufficient balance" });
  return res.json({ chargedCents: total });
});

module.exports = router;
