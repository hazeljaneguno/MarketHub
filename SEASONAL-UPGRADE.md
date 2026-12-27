# Automatic seasonal announcements

Enabled by default. Settings > Appearance can disable automatic greetings; choose Everyday to disable automatic seasonal appearance. Manual campaigns remain unchanged. Greetings are notifications only, not discounts. Approved non-admin accounts receive one greeting per event per year. No retroactive greetings after the event day. The storefront uses Philippine calendar dates and refreshes its seasonal configuration every minute.

The backend checks on startup and every 15 seconds while awake. For sleeping Render services, configure an external scheduled job to POST https://YOUR-BACKEND/api/internal/seasonal-tick at 16:00 UTC daily (midnight Asia/Manila), with Authorization: Bearer YOUR_SECRET. Set SEASONAL_JOB_SECRET on Render to a long random secret; never put it in Vite or Git. Use retries on failure. The endpoint is optional; without it the running server still checks automatically. Cold starts and network delays mean exact-second delivery is not guaranteed. A missed event is recovered only on the same Philippine calendar day. No scheduler is provisioned automatically.

Calendar tests and backend syntax checks passed. Live MongoDB integration, frontend build and external scheduler are not tested. Existing database records are not modified by extracting the ZIP.
