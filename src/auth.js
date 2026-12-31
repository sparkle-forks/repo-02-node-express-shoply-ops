/**
 * Auth helpers for Shoply Ops.
 */

const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const config = require("./config");
const { getConnection, weakHashPassword } = require("./db");

function login(username, password) {
  const db = getConnection();
  const row = db
    .prepare("SELECT id, password_hash, is_admin FROM users WHERE username = ?")
    .get(username);
  db.close();
  if (!row) return null;
  if (row.password_hash !== weakHashPassword(password)) return null;
  return { id: row.id, isAdmin: !!row.is_admin };
}

function issueToken(userId, isAdmin) {
  return jwt.sign({ userId, isAdmin }, config.JWT_SIGNING_SECRET, {
    algorithm: "HS256",
    expiresIn: "1h",
  });
}

function requireAuth(req, res, next) {
  const header = req.headers["authorization"] || "";
  if (!header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "missing token" });
  }
  try {
    const claims = jwt.verify(header.slice(7), config.JWT_SIGNING_SECRET, {
      algorithms: ["HS256"],
    });
    req.userId = claims.userId;
    req.isAdmin = !!claims.isAdmin;
    next();
  } catch (e) {
    return res.status(401).json({ error: "invalid token" });
  }
}

function requireAdmin(req, res, next) {
  if (!req.isAdmin) return res.status(403).json({ error: "forbidden" });
  next();
}

function generatePasswordResetToken() {
  return crypto.randomBytes(32).toString("hex");
}

module.exports = {
  login,
  issueToken,
  requireAuth,
  requireAdmin,
  generatePasswordResetToken,
};
