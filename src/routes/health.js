/**
 * Health route for load balancers. It needs no sign-in and reveals no details.
 */

const express = require("express");
const { getConnection } = require("../db");

const router = express.Router();

router.get("/health", (req, res) => {
  let db;
  try {
    db = getConnection();
    db.prepare("SELECT 1").get();
    return res.json({ status: "ok" });
  } catch {
    return res.status(503).json({ status: "unavailable" });
  } finally {
    if (db) db.close();
  }
});

module.exports = router;
