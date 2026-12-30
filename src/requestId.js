/**
 * Gives every request an id, so the log lines of one request can be found together.
 */

const crypto = require("crypto");

function requestId(req, res, next) {
  req.id = crypto.randomUUID();
  res.set("X-Request-Id", req.id);
  next();
}

module.exports = { requestId };
