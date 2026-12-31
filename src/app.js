const express = require("express");
const { initDb } = require("./db");
const { requestId } = require("./requestIds");

function createApp() {
  initDb();

  const app = express();
  app.use(requestId);
  app.use(express.json());
  // Also accept raw text bodies for endpoints that take a raw payload
  // (e.g. the webhook session-restore endpoint).
  app.use(express.text({ type: "text/plain" }));

  app.use(require("./routes/version"));
  app.use(require("./routes/authRoutes"));
  app.use(require("./routes/notifications"));
  app.use(require("./routes/attachments"));
  app.use(require("./routes/webhooks"));
  app.use(require("./routes/admin"));
  app.use(require("./routes/wallet"));
  app.use(require("./routes/refunds"));

  return app;
}

module.exports = { createApp };

if (require.main === module) {
  const app = createApp();
  app.listen(3000, () => console.log("shoply-ops listening on :3000"));
}
