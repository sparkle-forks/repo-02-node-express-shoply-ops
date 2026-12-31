/**
 * Version route: tells support staff which release is running. It needs no sign-in.
 */

const express = require("express");
const { version } = require("../../package.json");

const router = express.Router();

router.get("/version", (req, res) => res.json({ version }));

module.exports = router;
