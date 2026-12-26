# MarketHub
Orange responsive multi-vendor marketplace starter. Node 20+ and MongoDB Atlas (or a local replica set) required. MongoDB transactions protect checkout stock; standalone MongoDB is not supported for checkout.

## Run
1. In server, copy .env.example to .env, configure MongoDB URI, a random JWT secret and admin credentials. Run npm install and npm run dev.
2. In client, copy .env.example to .env, run npm install and npm run dev. Open http://localhost:5173.
3. Register a seller and rider. Sign in as admin and approve them. Sign in again as seller/rider after approval. Add products as seller, then register a customer and order.
4. Seller confirms, prepares and marks ready. Admin assigns rider. Rider marks out for delivery, shares GPS and marks delivered. Customer completes order.

## Online payment
Set PAYMONGO_SECRET_KEY to a test secret first. Customer creates an order, opens hosted checkout per seller order, then clicks Verify payment after returning. Provider-side payment status and amount are checked. GCash/card availability depends on provider account. No card details are collected by MarketHub. This integration is not live-tested. Do not use real money until tested. Payment webhooks, expired checkout recovery, refunds, reconciliation and idempotent checkout creation need production hardening. Unpaid orders reserve stock and require a future expiration/cancellation workflow.

## Deployment
Deploy server on Render with environment variables; client on Vercel with VITE_API_URL set to server URL. Set CLIENT_URL to exact frontend origin. Use HTTPS for GPS. Live location works while rider page remains open; background tracking is not implemented. Notifications are in-app via Socket.IO and polling, not email or OS push. Product images use URLs, not upload storage. No shipping fees, commission payouts, tax, reviews, vouchers, returns, or Google login are implemented. Admin approval is manual. This is a functional starter, not a production-certified marketplace. Review authorization, payment lifecycle, privacy, logging and abuse controls before public launch.

## Admin Center update
Responsive sidebar, account management, payment history, category overview and reports use existing API records. Payment settings are informational; Maya is not implemented in this version. Preserve your local .env files when replacing source. The chart groups paid orders by creation date, not settlement date.

## Management details upgrade
Admin Dashboard quick actions open management pages. Create an approved seller before adding products as admin. Accounts can be created, profile fields edited, and suspended; products can be archived/restored. Categories can be created and deleted or renamed when unused. Announcements create in-app notifications. Orders and payments have detail views; existing payment integration is unchanged. Product images use URLs; variations are descriptive text, not separate stock units. Keep existing .env files outside the archive. Back up your database before testing. Backend syntax checked; frontend build and live database tests not performed.

## Messenger upgrade
Uses existing Message documents with additive fields. Approved users can chat with support, customer/seller pairs, and riders connected by an order. Images are stored as data URLs (1 MB limit); production should migrate to object storage. Online presence is per server process and refreshed every five seconds. Product and order shares display references; order shares require both participants on the order. Latest 100 messages are shown. Notifications are in-app only. Existing PayMongo code is unchanged; Maya is not integrated. Keep your private .env files. Test with two approved accounts before deployment.

## Modern React design upgrade
Shared design tokens and responsive styles in client/src/styles/modern.css; refreshed storefront, admin, authentication and messaging. Backend unchanged.

### Messenger receipt upgrade
Private/self chats now support date-aware status labels, recipient acknowledgement when a thread is loaded, read acknowledgement when focused, forwarding with existing access checks, and overlapping reactions. Read avatars use the optional User.avatar field or initials; group chat and avatar upload are not implemented. Retry is best-effort deduplicated by clientId. Test with two separate browser sessions. Frontend build and live database/socket testing were not performed in the packaging environment.

## Cloudinary and rider update
Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in server/.env. Product photos and account avatars upload through authenticated backend routes, max 1 MB JPG/PNG/WebP. Existing product URLs remain readable. Click your account name (or admin avatar) to upload a profile picture. Admin > Orders > View details > Assign delivery rider is available for Ready for pickup orders. Private chat images remain in MongoDB; public Cloudinary URLs are not used for private messages or receipts. No new delivery acceptance or proof-of-delivery workflow is included. The previous reply/swipe UI was restored from the earlier project.

## Sample products
Admin > Products > Sample products: choose an approved seller and click Add sample products. Two demo footwear listings use public Cloudinary demo URLs; no personal photos or private Cloudinary assets are imported. Existing matching listings are preserved. You can edit the image using the existing upload control.

### Rider assignment and account picker update
Admins may assign/reassign approved riders while orders are Pending, Confirmed, Preparing or Ready for pickup. Assignment does not change preparation or payment status. Riders can start delivery only after Ready for pickup. Seller and rider selection use searchable custom controls. Existing .env files must be retained locally.

## Rider Center upgrade
Dedicated responsive rider dashboard, delivery filters, expandable maps, COD totals, profile and linked alerts. Riders accept or decline assignments before pickup; declining releases the assignment for admin reassignment. Pickup and start delivery are one action, available after seller readiness. Existing assigned orders default to pending acceptance. Existing environment files are required. Proof of delivery, ETA routing and availability toggles are not implemented. GPS requires a secure browser context and active page. Backend syntax checked; frontend build blocked by missing offline dependencies.

## Tracking upgrade
Customer checkout supports map pin selection. Rider details show customer and seller names and addresses when available. GPS updates are throttled to five seconds; the map shows last-known versus fresh GPS and requests road estimates from public OSRM during active delivery. Public OSRM receives route coordinates and is for testing, not guaranteed production service. Seller pickup coordinates are not yet collected. Existing orders without pins require address-based navigation or a new checkout. Browser GPS requires permission and HTTPS in production; background tracking is not guaranteed.

### Order cards and password reset
Admin > Sellers/Customers/Riders > View details > Reset password. Existing tokens are invalidated by tokenVersion. Messenger order cards load current authorized order data every 10 seconds. Automatic messages are best-effort after order writes; historical orders are not backfilled. Location links are not a live embedded map. Existing payment provider is unchanged. Keep local .env files.

## Storefront upgrade
Seasonal banners default to the current Philippine month; carousel dots select other themes. These are editorial campaigns, not actual discounts. Product cards use square image frames and uniform text slots, with product detail previews, sorting and stock limits. Checkout displays item subtotals and prevents repeat submission while a request is pending. COD is available by default; set VITE_ONLINE_PAYMENT_ENABLED=true only after configuring and testing the existing online payment backend. No new promotion database or voucher system is included.

### Live GPS upgrade
Starting delivery starts the phone GPS watcher automatically. Allow location permission. Use Resume live GPS after a reload or manual stop. The rider must keep the website open; HTTPS is required except localhost. Updates are limited to one in-flight request and at least five seconds apart. The map labels stale positions after 60 seconds. Only one delivery can be tracked from a rider session at a time.

Walk-in: seller dashboard publishes an optional shop pin; product details show directions. Customers rate delivered orders once; rider center displays reviews. Existing checkout is unchanged.

## Admin order preparation fix
Admin order details now expose Accept order, Start preparing and Ready for pickup. The API permits only sequential admin preparation transitions, preserves the rider assignment and notifies the rider when ready. Rider acceptance and start-delivery rules are unchanged. Restart both services. JSX parsing and backend syntax checked; live integration not tested.

## Usability refresh
Responsive sign-in and registration, persistent field labels, accessible password toggle, clearer error messages, and shared storefront/navigation/notification styling. Existing Google credentials and API configuration are unchanged. Merge into the existing Git checkout; private environment files and dependencies are not included.


## Restored admin center
Quick Actions, Settings and campaign management are restored on top of the latest Google/PWA source. Campaigns support drafts, manual publishing, audience targeting, archive and expiration of storefront banners. Settings persist branding and seasonal banner preferences. Other settings tabs are informational. Quick actions navigate to management pages. No scheduled publishing or discounts are implemented.
