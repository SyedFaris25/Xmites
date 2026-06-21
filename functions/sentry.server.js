import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN || "",
  environment: process.env.FUNCTIONS_EMULATOR ? "development" : "production",
  tracesSampleRate: 1.0,
});

export default Sentry;
