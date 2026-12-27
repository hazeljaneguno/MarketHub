# MarketHub trust and assistance update

Implemented: role-specific searchable help (English/Filipino sample guides), policy draft pages, footer links, profile help, announcement details with recipient-scoped backend lookup, notification-only campaigns, manual data refresh controls. Existing upload compression and modular admin files retained.

Before public launch: replace policy drafts with operator-approved policies, actual business identity, privacy/support contact, delivery fees and refund rules. No policy acceptance recording is implemented. Hybrid seller-owned rider affiliation, invitations, secure dispatch, onboarding tours, support tickets and purchase protection are not implemented in this update. Existing central rider assignment remains unchanged. No live browser or database testing performed.

Keep your local .env and .git. Configure Google IDs in Vercel and Render. Redeploy both services. Run npm ci and npm run build in client; npm ci and npm start in server. Test announcement access with two distinct accounts and verify existing order flows.
