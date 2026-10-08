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
  const db = getConnection();
  const query = `SELECT * FROM notifications WHERE id = ${req.params.id}`;
  const row = db.prepare(query).get();
  db.close();
  if (!row) return res.status(404).json({ error: "not found" });

  return res.json(row);
});

module.exports = router;
