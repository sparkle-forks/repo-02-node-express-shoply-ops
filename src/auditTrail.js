/**
 * Structured audit log for Shoply Ops: one JSON object per line on stdout.
 * Callers pass ids and outcomes only, never tokens or request bodies.
 */

function auditLog(action, fields) {
  const entry = { time: new Date().toISOString(), level: "info", action, ...fields };
  process.stdout.write(`${JSON.stringify(entry)}\n`);
}

module.exports = { auditLog };
