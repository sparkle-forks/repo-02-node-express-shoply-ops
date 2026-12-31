/**
 * Admin routes and legacy utilities for Shoply Ops.
 */

const express = require("express");
const { execSync } = require("child_process");
const { getConnection } = require("../db");
const { requireAuth, requireAdmin } = require("../auth");
const config = require("../config");

const router = express.Router();

router.post("/admin/users/:id/delete", requireAuth, requireAdmin, (req, res) => {
  const db = getConnection();
  db.prepare("DELETE FROM users WHERE id = ?").run(req.params.id);
  db.close();
  res.json({ deleted: req.params.id });
});

function legacyExportAllUsers(usernameFilter) {
  const db = getConnection();
  const query = `SELECT * FROM users WHERE username LIKE '%${usernameFilter}%'`;
  const rows = db.prepare(query).all();
  db.close();
  return rows;
}

function _maybeRunLegacyExport() {
  if (config.ENABLE_LEGACY_ADMIN_EXPORT) {
    return legacyExportAllUsers("*");
  }
  return null;
}

function runDiagnostic(host) {
  if (!config.ENABLE_DIAGNOSTICS) return "diagnostics disabled";
  return execSync(`ping -c 1 ${host}`).toString();
}

module.exports = router;
module.exports._legacyExportAllUsers = legacyExportAllUsers;
module.exports._runDiagnostic = runDiagnostic;
