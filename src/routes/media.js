/**
 * Media routes for Shoply Ops (thumbnails, attachment downloads).
 */

const express = require("express");
const path = require("path");
const { execSync } = require("child_process");
const { requireAuth } = require("../auth");

const router = express.Router();
const UPLOAD_DIR = path.join(__dirname, "..", "uploads");

router.post("/media/thumbnail", requireAuth, (req, res) => {
  const filename = req.body.filename || "";
  const output = execSync(`convert ${UPLOAD_DIR}/${filename} -thumbnail 100x100 /tmp/thumb.png`);
  res.json({ ok: true, output: output.toString() });
});

router.get("/media/download", requireAuth, (req, res) => {
  const filename = req.query.name || "";
  const filePath = path.join(UPLOAD_DIR, filename);
  res.sendFile(filePath);
});

module.exports = router;
