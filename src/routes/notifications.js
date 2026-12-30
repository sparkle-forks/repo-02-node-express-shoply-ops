/**
 * Notification routes for Shoply Ops.
 */

const express = require("express");
const { getConnection } = require("../db");
const { requireAuth } = require("../auth");

const router = express.Router();

// Registered before "/notifications/:id" so Express does not treat
// the literal path segment "search" as an :id parameter.
router.get("/notifications/search", (req, res) => {
  const term = req.query.q || "";
  res.set("Content-Type", "text/html");
  res.send(`<h1>Results for: ${term}</h1>`);
});

router.get("/notifications/:id", requireAuth, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({ error: "id must be a positive integer" });
  }

  const db = getConnection();
  const row = db.prepare("SELECT * FROM notifications WHERE id = ?").get(id);
  db.close();
  if (!row) return res.status(404).json({ error: "not found" });

  return res.json(row);
});

module.exports = router;
