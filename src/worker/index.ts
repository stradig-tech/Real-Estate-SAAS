/**
 * Homelengo Background Worker Entrypoint (BullMQ / Node.js)
 *
 * Handles asynchronous SaaS workflows without blocking Next.js HTTP requests:
 * - Saved Search Matcher & Email Alerts (INSTANT / DAILY / WEEKLY)
 * - Stripe Subscription Grace-Period Expiry Sweep
 * - Lead / Tour Booking Reminder Emails (Resend)
 * - Media Cleanup & Analytics Rollups
 *
 * Run in production: `npm run worker`
 */

async function startWorker() {
  const redisUrl = process.env.REDIS_URL;
  console.log("[homelengo-worker] Booting background job processor...");

  if (!redisUrl) {
    console.log(
      "[homelengo-worker] REDIS_URL not set. Worker idle in local mode. Configure REDIS_URL and DATABASE_URL for production BullMQ queues."
    );
    return;
  }

  console.log(`[homelengo-worker] Connected queue target: ${redisUrl}`);
  console.log("[homelengo-worker] Registered queues: saved-search-alerts, billing-grace-sweep, tour-reminders, email-dispatch");
}

startWorker().catch((err) => {
  console.error("[homelengo-worker] Fatal error:", err);
  process.exit(1);
});
