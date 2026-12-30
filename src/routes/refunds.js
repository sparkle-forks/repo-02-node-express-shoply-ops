/**
 * Refund routes for Shoply Ops.
 */

const express = require("express");
const { getConnection } = require("../db");
const { requireAuth, requireAdmin } = require("../auth");
const { validateRefund, createRefund, findRefundFor } = require("../refunds");
const { auditLog } = require("../auditTrail");

const router = express.Router();

router.post("/refunds", requireAuth, requireAdmin, (req, res) => {
  const errors = validateRefund(req.body);
  if (errors.length > 0) return res.status(400).json({ errors });

  const db = getConnection();
  try {
    const refund = createRefund(db, req.body, req.userId);
    if (!refund) return res.status(404).json({ error: "wallet not found" });
    auditLog("refund_created", {
      requestId: req.id,
      refundId: refund.id,
      adminId: req.userId,
      userId: refund.userId,
      amountCents: refund.amountCents,
      sourceIp: req.ip,
      outcome: "success",
    });
    return res.status(201).json(refund);
  } finally {
    db.close();
  }
});

router.get("/refunds/:id", requireAuth, (req, res) => {
  const db = getConnection();
  try {
    const refund = findRefundFor(db, req.params.id, { userId: req.userId, isAdmin: req.isAdmin });
    // Same answer for "missing" and "not yours", so ids cannot be probed.
    if (!refund) return res.status(404).json({ error: "refund not found" });
    return res.json(refund);
  } finally {
    db.close();
  }
});

module.exports = router;
