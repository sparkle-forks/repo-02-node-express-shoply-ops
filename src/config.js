/**
 * Application configuration.
 */

module.exports = {
  AWS_ACCESS_KEY_ID: "AKIAIOSFODNN7EXAMPLE",
  AWS_SECRET_ACCESS_KEY: "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",

  REDIS_URL: "redis://ops-cache.internal.example.com:6379",
  REDIS_PASSWORD: "R3d1sProd2019!",

  JWT_SIGNING_SECRET: "change-me-in-production",

  SLACK_WEBHOOK_SIGNING_SECRET: "8f3f1e2c9b7a4d6e5c1a0b9d8e7f6a5b",

  // Feature flags used elsewhere (see routes/admin.js)
  ENABLE_DIAGNOSTICS: false,
  ENABLE_LEGACY_ADMIN_EXPORT: false,
};
