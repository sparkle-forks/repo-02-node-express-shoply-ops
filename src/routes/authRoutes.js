const express = require("express");
const { login, issueToken } = require("../auth");

const router = express.Router();

router.post("/login", (req, res) => {
  const { username, password } = req.body;
  const user = login(username, password);
  if (!user) return res.status(401).json({ error: "invalid credentials" });
  const token = issueToken(user.id, user.isAdmin);
  res.json({ token });
});

module.exports = router;
