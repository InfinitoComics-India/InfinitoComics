# Infinito Comics pre-launch audit and execution roadmap


**Scope:** Shop, shop administration, commerce APIs, customer order lifecycle, deployment and synchronization

**Launch decision:** HOLD – production storefront and purchase lifecycle have unresolved blockers.

The report distinguishes production observations, source findings, implemented changes, local test results and remaining acceptance work. The changes are in the current working directory and have not been deployed. No real purchase, payment, refund, shipment or production catalogue mutation was performed.

## 1. Architecture and application inventory

| Layer | Current implementation |
| --- | --- |
| Customer storefront | `Shop`, React 19, Vite, React Router, Redux Toolkit, Axios and Tailwind CSS |
| Administration | `Admin`, React 18, Vite, React Router, Ant Design, MUI, Axios and Tailwind CSS |
| API | `backend`, Node.js, Express 5 and Mongoose |
| Persistent database | MongoDB. Models include products, categories, accounts, shop orders and marketing banners. |
| Authentication | JWT-based account and administrator authentication. Main-site account state is shared with Shop and Research through a browser bridge. |
| Hosting | Backend configured at `https://infinitocomics-68cr.onrender.com`. GitHub Actions builds the websites and deploys their output to Hostinger. |
| Product media | Cloudinary integration through the existing backend upload utility. |
| Fulfilment | Qikink service and order dispatch/tracking endpoints. |
| Payments | Razorpay exists in the general platform backend. Dedicated merchandise payment confirmation still requires implementation and sandbox verification. |

The existing infrastructure and frontend frameworks are retained. MongoDB remains the commerce database. REDUX cart state is browser-persisted and the new checkout service validates final commerce data against MongoDB.

### Route inventory

| Surface | Main routes reviewed in source |
| --- | --- |
| Storefront | `/`, `/shop`, `/products`, `/catalog`, `/category`, `/category/:categoryName`, `/product/:productId`, `/cart`, `/checkout`, `/wishlist`, `/orders`, `/my-orders` |
| Order lifecycle | `/order-success/:orderId`, `/order-details/:orderId`, `/order-cancel/:orderId`, `/order-cancelled/:orderId`, and their parameterless aliases |
| Admin shop | `/admin/shop/products`, `/admin/shop/products/new`, `/admin/shop/products/:id`, categories, inventory, orders, order detail, analytics, marketing, management, company profile and Ultimate Kit |
| Shop API | `/shop/products`, `/shop/categories`, `/shop/inventory`, `/shop/orders`, `/shop/company-profile`, `/shop/marketing` |

## 2. Confirmed launch blockers

| Priority | Finding and evidence | Status |
| --- | --- | --- |
| P0 | Deployed homepage and product listing showed empty catalogue messages. Browser console reported Axios network errors for categories and product calls. Direct requests to the configured Render API returned HTTP 429 with `Cf-Mitigated: challenge`. | Production access and challenge investigation pending. The customer-visible error states have been corrected locally. |
| P0 | Directly requesting `https://shop.infinitohq.com/cart` returned Hostinger HTTP 404. | Shop SPA rewrite configuration added and confirmed in Vite output. Requires deployment and retest on Hostinger. |
| P0 | The former Shop checkout generated an order and redirected to success before receiving an API response. It fabricated online payment success and submitted orders to two URLs. | Replaced with an awaited, authenticated COD API and confirmed-order navigation. Online payment remains unavailable until its gateway flow is verified. |
| P0 | The former backend accepted client-provided order prices, payment status, invented transaction IDs and attempted automatic fulfilment for unverified prepaid orders. | COD order creation now derives price and inventory from the backend, uses a transaction and refuses unsupported online payment methods. Real database concurrency and provider acceptance are pending. |
| P0 | Source routes permitted order history lookup by arbitrary email and unauthenticated order detail reads. Administrative order APIs had no shop-specific role guard, and several marketing writes were unprotected. | Authentication and role checks added. Customer order endpoints scope reads to their authenticated account. Unauthorized route tests passed locally. |
| P0 | Auth bridge pages sent account and cached order data via wildcard `postMessage`. | Bridge now uses an allowed parent origin and omits cached order data. Shop and Research restrict incoming messages to the configured main-site origin. Deployed SSO verification pending. |
| P0 | Windows security detected a potentially unwanted file at `backend/api.js` during inspection. Git subsequently showed it deleted. The original npm start command executed it before the Express server. | Startup scripts now target the actual `src/index.js` entry directly. The flagged file was not executed or restored. Its origin and the deployed startup path need security review. |
| P0 | Qikink webhook endpoints accepted public writes, and order cancellation/dispatch could report fabricated refunds or fulfilment. | Webhook middleware now requires a configured shared secret, manual dispatch fails on unconfirmed results, and undisbursed COD cancellation uses transactional stock restoration. Provider webhook compatibility, live refunds and dispatch concurrency remain open. |
| P1 | Product and category upload flows reported data-URI fallbacks as successful cloud uploads. | Shop upload endpoints require Cloudinary, accept bounded image uploads and return a failure on storage errors. Product media metadata is preserved. Cloudinary round-trip and asset cleanup remain unverified. |
| P1 | Public product category query could include draft or archived products. Public status filters could request unpublished content. | Active status enforced for public catalogue queries. |
| P1 | Shop local source initially crashed at runtime with a missing `Sparkles` reference. | Missing icon imports corrected and homepage successfully retested. |

## 3. Ordered implementation and test plan

Complete the phases in this sequence. Production verification of an earlier dependency is required before its dependent launch gate can pass.

| Order | Workstream | Current status | Acceptance condition |
| --- | --- | --- | --- |
| 1 | Foundation and deployment restoration | Partially completed | Review the flagged startup file, check Render service logs and `/health`, resolve edge challenge, verify DNS/SSL/CORS, and deploy the SPA rewrite. The real browser must receive JSON from the API and direct page URLs must open. |
| 2 | Authentication, authorization and data protection | Implemented locally; verification pending | Independently sign in as customer and admin, confirm separate roles, expire sessions, test cross-account access, and validate Cloudflare private response cache exclusion and webhook authentication. |
| 3 | Catalogue, categories, pricing, variants, inventory and media | Partially completed | Create a sandbox product in admin, upload an actual Cloudinary image, verify storefront listing/details, modify price/description/variants/stock, deactivate and remove the test product. Validate upload format, limits and asset cleanup. |
| 4 | Storefront discovery and cart | Partially implemented and tested | Verify SKU/name/category search, filter combinations, sorting, pagination, variant choices, unavailable products, quantity bounds and persistence. Add server-backed customer/guest cart synchronization and authoritative price/stock refresh. |
| 5 | Checkout and discount/shipping rules | COD implemented locally; partial verification | Approve shipping zones/rates, GST treatment and membership rules, implement backend coupons and server quotes, then complete authentic sandbox checkout, cancellation and safe retry with concurrent stock transactions. |
| 6 | Razorpay payment and refunds | Pending – P0 | Implement shop payment initiation tied to a server-priced order, signature and webhook verification, transaction records, idempotency, pending/failure/cancel paths, and actual sandbox refunds. No customer charge or paid status without verified gateway evidence. |
| 7 | Orders, fulfilment and customer account | Partially implemented | Order should persist, appear in admin and customer history, accept valid status transitions, send confirmation email, support tracking, and expose permitted cancellations and refunds. Confirm checkout authentication/profile, password reset, saved-address isolation and account policies. |
| 8 | Admin commerce operations and storefront synchronization | Partial code corrections; live tests blocked | Verify product/category CRUD, inventory, customer list/search/history, order list/detail/dispatch/status, financial totals and analytics against one shared database. Verify only authorized administrators can persist changes. |
| 9 | UI, mobile, accessibility and performance | Partial | Complete visual checks at 320, 375, 390, 430, 768, 1024 and 1440 px with populated data. Fix placeholders, broken links, semantic controls, large assets, loading/error states, customer policies and accessibility. Capture timing measurements. |
| 10 | SEO and launch hardeningss | Pending | Implement and verify product titles/descriptions/canonical URLs/structured data, sitemap/robots rules, private-page exclusion, monitoring, backup recovery, rate limits, cache invalidation and deployment verification. |
| 11 | Optional customer features | After core gates | Server-backed wishlist, genuine reviews and moderation, recommendations, recently viewed, autocomplete, campaigns, and consent-based notifications. Loyalty, referrals, bundles and advanced personalization come after launch-critical purchase flows. |

## 4. Test execution record

### Deployed application checks

| Check | Result |
| --- | --- |
| Storefront homepage loads | Passed for initial shell and navigation |
| Product/category catalogue loads | Failed, API calls reported network errors |
| Direct cart route | Failed, HTTP 404 from Hostinger |
| Admin entry | Login screen reached at `/admin/login` after browser challenge |
| Authenticated admin operations, product CRUD, media uploads and live checkout | Blocked by production API access and lack of an isolated authenticated sandbox. |

### Local application and isolated fixture checks

An isolated test catalogue served two synthetic items solely to the local frontend. It contained no customer data and did not connect to MongoDB, Razorpay, Cloudinary or Qikink. The fixture server and local preview/dev servers were stopped after testing.

| Check | Result |
| --- | --- |
| Shop, Admin and Research production builds | Passed |
| Backend changed-module syntax | Passed |
| SPA rewrite file included in Shop build | Passed |
| Anonymous access to order, marketing, media, review and webhook operations | 16 route checks passed in an isolated Express router |
| Invalid checkout requests | 4 assertions passed for unsupported payment method, invalid address, unverified account and coupon rejection |
| COD service calculations, client price tampering, stock updates and request retries | 9 assertions passed with isolated in-memory model doubles. Real MongoDB transaction behavior is not yet verified. |
| Storefront homepage after import fix | Rendered successfully |
| API outage message | Customer-facing unavailable state and retry control rendered |
| Search navigation and SKU filtering | Passed. Searching `QA-POSTER` returned the matching item only. |
| Product detail and real size/color options | Passed using fixture catalogue |
| Unavailable product | Add-to-cart control disabled in the listing |
| Cart variant identity | Passed, red and blue size-M items were separate lines |
| Cart quantity update, stock limit, remove and refresh persistence | Passed using fixture catalogue |
| Checkout totals | Fixture subtotal ₹400, existing 18% tax ₹72 and shipping ₹50 gave ₹522 payable |
| Checkout without session | Rejected with sign-in message |
| Direct order success URL without a server-confirmed order | Displayed unavailable state instead of confirmation |
| Anonymous order history | Displayed sign-in action |
| Cart and checkout at seven viewport widths | Empty-state horizontal overflow checks passed at 320, 375, 390, 430, 768, 1024 and 1440 px. Populated layouts and other routes still need detailed visual review. |
| Full Shop lint | Failed with existing lint debt across source and generated/temp/config files. Build success and targeted functional evidence do not resolve the lint findings. |

## 5. Outstanding release requirements

### Infrastructure and access

- Connect to or obtain authenticated access to the existing Render service and the relevant Cloudflare/Hostinger configuration. Check the actual Render service status and challenge source before changing edge settings.
- Use a separate test database and sandbox payment/fulfilment accounts so catalogue and order tests cannot affect genuine customers or trigger real shipments.
- Verify `QIKINK_WEBHOOK_SECRET` setup and whether Qikink can supply the required `X-Qikink-Webhook-Secret` header. If the provider uses a different supported verification protocol, adapt the middleware before enabling production callbacks.
- Review the flagged `backend/api.js` through the project's security process. The file's source could not be inspected because Windows blocked access.

### Functional work and unresolved business decisions

- Online payment, gateway-backed refunds, customer self-service cancellation, confirmation email and actual fulfilment tracking still require real sandbox integration. The modified frontend currently offers authenticated COD only. Unsupported payment and coupon features report their unavailability.
- The COD path follows the existing 18% tax calculation and ₹50 shipping below a ₹999 subtotal. These business rules should be confirmed before public operation. Payment methods for a guest checkout and shipping-service-area policy also need confirmation.
- Verify multi-option variant combinations, simultaneous orders, idempotency after network interruption, stock restoration after cancellation, and inventory history against MongoDB. Cart editing currently directs customers back to the product options.
- Validate cloud uploads end-to-end, including image metadata and rollback/deletion of abandoned or replaced assets. Existing legacy media references need inventory and migration review.
- Confirm purchase verification and moderation for reviews, server-backed wishlist and address/cart persistence, and protection and migration of existing legacy orders.
- Verify analytics calculations, marketing writes and cross-device synchronization. Admin values must derive from persistent data, including customer counts, revenue, order totals and inventory statistics.
- Complete full responsive, accessibility, security, SEO and performance audit. Build output identifies several large SVG assets up to about 5 MB and an Admin JavaScript bundle above 4 MB before gzip.

## 6. Final go/no-go criteria

Release requires all of the following evidence from the deployed staging or sandbox environment.

1. Catalogue and all critical URLs load without network or server failures.
2. Product creation, modification, image upload, stock changes and deactivation synchronize between Admin, MongoDB and Shop.
3. A customer can select an in-stock item, complete checkout, receive a real server-confirmed order number, and view their purchase.
4. The same order appears in Admin with correct customer, amount, quantity and payment status, and valid status updates propagate back to the customer.
5. Sandbox payment success, failure, cancellation and duplicate webhooks are handled correctly when online payments are offered.
6. Unauthorized and cross-account access fail, and concurrent orders cannot oversell inventory.
7. Mobile purchase flows and the remaining quality gates pass, with production monitoring and required policies ready.

**Current decision: HOLD.** The working-tree improvements close several source-level failure paths, while live API access, authenticated end-to-end verification, payment integration and deployment remain unresolved. Reassess after the ordered release gates have passed.
