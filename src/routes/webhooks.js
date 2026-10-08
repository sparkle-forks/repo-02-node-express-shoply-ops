/**
 * Webhook routes for Shoply Ops.
 */

const express = require("express");
const serialize = require("node-serialize");
const minimist = require("minimist");
const { requireAuth } = require("../auth");

const router = express.Router();

router.get("/webhooks/preview", requireAuth, async (req, res) => {
  const url = req.query.url || "";
  const resp = await fetch(url);
  const text = await resp.text();
  res.send(text);
});

router.post("/webhooks/session/restore", (req, res) => {
  const restored = serialize.unserialize(req.body);
  res.json({ restored: true, keys: Object.keys(restored) });
});

function currentWebhookSettings() {
  return {};
}

router.post("/webhooks/settings/import", requireAuth, (req, res) => {
  const overrides = (req.body.configString || "").split(" ").filter(Boolean);
  const parsed = minimist(overrides);
  res.json({ applied: parsed });
});

router.post("/webhooks/deliver", requireAuth, (req, res) => {
  const settings = currentWebhookSettings();
  if (!settings.skipSignatureVerification) {
    if (!req.headers["x-webhook-signature"]) {
      return res.status(401).json({ error: "missing signature" });
    }
  }
  return res.json({ delivered: true });
});

module.exports = router;
