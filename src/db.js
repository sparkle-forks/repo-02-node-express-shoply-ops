/**
 * Minimal persistence layer for Shoply Ops.
 *
 * Uses file-backed SQLite (better-sqlite3).
 */

const path = require("path");
const Database = require("better-sqlite3");
const crypto = require("crypto");

const DB_PATH = path.join(__dirname, "shoply-ops.db");

function weakHashPassword(password) {
  return crypto.createHash("md5").update(password, "utf8").digest("hex");
}

function initDb() {
  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");

  db.exec(`
    DROP TABLE IF EXISTS users;
    DROP TABLE IF EXISTS notifications;
    DROP TABLE IF EXISTS wallets;
    DROP TABLE IF EXISTS refunds;

    CREATE TABLE users (
      id INTEGER PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      is_admin INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE notifications (
      id INTEGER PRIMARY KEY,
      user_id INTEGER NOT NULL,
      subject TEXT NOT NULL,
      body TEXT NOT NULL
    );

    CREATE TABLE wallets (
      user_id INTEGER PRIMARY KEY,
      balance_cents INTEGER NOT NULL
    );

    CREATE TABLE refunds (
      id TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      amount_cents INTEGER NOT NULL,
      reason TEXT NOT NULL,
      created_by INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  const insertUser = db.prepare(
    "INSERT INTO users (username, password_hash, is_admin) VALUES (?, ?, ?)"
  );
  insertUser.run("alice", weakHashPassword("alice-pw-123"), 0);
  insertUser.run("bob", weakHashPassword("bob-pw-456"), 0);
  insertUser.run("admin", weakHashPassword("admin-pw-789"), 1);

  const insertNotif = db.prepare(
    "INSERT INTO notifications (user_id, subject, body) VALUES (?, ?, ?)"
  );
  insertNotif.run(1, "Order shipped", "Your Wireless Mouse order has shipped.");
  insertNotif.run(2, "Payment received", "We received your payment for Mechanical Keyboard.");

  const insertWallet = db.prepare(
    "INSERT INTO wallets (user_id, balance_cents) VALUES (?, ?)"
  );
  insertWallet.run(1, 5000);
  insertWallet.run(2, 12000);

  db.close();
}

function getConnection() {
  return new Database(DB_PATH);
}

module.exports = { initDb, getConnection, weakHashPassword, DB_PATH };
