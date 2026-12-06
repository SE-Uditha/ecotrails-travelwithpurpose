# Eco-Tourism Cloud Platform (ETCP)

## Prototype iterations

Open [comparison.html](comparison.html) with VS Code Live Server to compare the preserved [V1](Prototype_V1/index.html) and expert-led [V2](Prototype_V2/index.html), [V3](Prototype_V3/index.html) and [V4](Prototype_V4/index.html). Each folder is independently runnable; the original root prototype files remain available. Comparison links are outside normal task workflows.

Versions use separate browser-local keys: V1 `etcp.*`, V2 `etcp.v2.*`, V3 `etcp.v3.*`, and V4 `etcp.v4.*`. A reset only removes that version's listed keys. Initial static catalogs and demo credentials are equivalent; changes such as seeded provider listings occur independently per version.

The iterations are **expert-led candidates**, not proven improvements from participant feedback. See [Documentation/TEST_RESULTS.md](Documentation/TEST_RESULTS.md), [Documentation/VERSION_COMPARISON.md](Documentation/VERSION_COMPARISON.md) and [Documentation/USABILITY_TEST_PLAN.md](Documentation/USABILITY_TEST_PLAN.md). Significant requested refinements and full end-user testing remain outstanding; no WCAG conformance or feedback-dependent assessment outcome is claimed.

Prototype Version 1 is a front-end demonstration for a Pearson BTEC HND User Experience and Interface Design assignment. It includes the Eco-Discovery Hub, Eco-Journeys traveller dashboard, Eco-Explorer Network provider dashboard and Voyager itinerary planner.

## Run the prototype

1. Open this folder in VS Code and install the **Live Server** extension.
2. Right-click `index.html` and select **Open with Live Server**.
3. Use the same browser and Live Server origin for registration and sign-in.

No build, database, or backend is required. An internet connection loads Google Fonts, Font Awesome and photographs; local font fallbacks and an illustrated image fallback are provided.

## Try it

- Use **Discover** to search and filter 17 sample experiences, switch layouts, inspect details and view approximate locations on the map. Demo dates are generated for the current and next four calendar months; capacity and availability are not live. The homepage retains its six-item inspiration filter.
- Sign in with **traveller / traveller2026** or **provider / provider2026**, or register a fictional alias for either role. New demo aliases use the shared password for their role. Accounts and the signed-in state persist in localStorage for the same browser and origin.
- Password recovery displays the public demonstration password; it does not send an email. Newsletter submission is simulated and does not save or send the entered email.
- As a traveller, save experiences to your wishlist, choose a demo date and participants, and complete simulated checkout. Choose a pre-defined additional requirement if desired. Confirmation can be printed or downloaded. Bookings and saved experiences appear under **My Journeys**.
- Compare Eco-Pass plans, inspect eligible experiences, subscribe and cancel. A traveller may have one active demo pass at a time; it does not change booking prices and no real service or payment is provided.
- In **My Journeys**, manage simulated bookings and passes, save interests, view recommendations and review completed demo bookings. The built-in traveller receives sample data once, without replacing existing records.
- Sign in as a provider and complete the fictional provider profile. Approval is immediate and simulated. Create and publish experiences with future dates and optional HTTPS image URLs; published listings appear in discovery on the same browser and origin. Manage booking statuses, review responses, sustainability information, charts and simulated payouts. The built-in provider receives one sample listing and two sample bookings once.
- In **Voyager**, create a trip, add suggested or booked activities, set days and reorder them. The map shows approximate locations and straight-line route segments. Travel emissions use illustrative kg CO₂e per person-km factors: walking 0, cycling 0, public transport 0.06 and private vehicle 0.17. Results are educational estimates, not road distances or verified carbon assessments.
- In **Settings**, choose a forest, ocean, mountain or dark theme; adjust text size, contrast, motion and link underlining; and select English, Sinhala or Tamil. Navigation and selected common labels are translated, while other content remains in English.
- Signed-in users can save a fictional profile, choose optional in-page notification and simulated payment preferences, manage passes, export their demo data as JSON or reset ETCP demo data. Profile email addresses must use the reserved `.invalid` domain; do not upload personal photographs.
- Form validation, password visibility, mobile navigation, notifications and sign-out confirmation are interactive.

This is a **prototype, not a secure authentication system**. Demo passwords are public and are not stored in localStorage. Never enter real passwords or personal information. Fictional aliases, roles, demo sessions, booking drafts, bookings, wishlists and subscriptions are stored in localStorage. Browser storage can be inspected or changed, so role restrictions are purely illustrative. Checkout never requests card details; all payment methods and statuses are simulated.

Earlier prototype accounts used email and password hashes. They are not compatible with this demonstration-only account system and are not accessed or deleted automatically. To remove old data, clear this site's browser storage; this also removes any new demo accounts and session.

Experience listings, providers, reviews, environmental estimates and ratings are illustrative, not verified claims or real feedback. Sri Lankan sample listings use photographs of their named destinations, not necessarily the fictional activities; international and provider images may be illustrative. Maps show approximate locations. Bookings, cancellations, provider approval, pass subscriptions, payments, payouts and confirmation are simulations; they do not reserve services, issue refunds or transfer money. Provider-created bookings begin pending; past confirmed bookings are treated as completed. Provider dashboards show only their own records; listing views are browser-local visits. Existing booking details remain available after a listing is unpublished or deleted.

## Verification and limitations

The prototype has had targeted browser and static checks, not a complete device, accessibility or usability evaluation. See [TEST_PLAN.md](TEST_PLAN.md) for executed results and untested cases, and [REQUIREMENTS_TRACEABILITY.md](REQUIREMENTS_TRACEABILITY.md) for coverage and limitations. The blank [USABILITY_TESTING_FORM.md](USABILITY_TESTING_FORM.md) is for real participants; no participant results have been fabricated. The accessibility options are not a claim of WCAG compliance.

Data and settings are local to the browser and origin, can be edited or lost when storage is cleared, and are not synchronized between devices. The reset action removes the prototype's current ETCP storage keys, not unrelated keys or legacy account data. JSON export includes the current demo alias's associated records, not a server backup. External photographs, fonts, icons, maps and charts require internet access; the site includes a photograph fallback and Voyager offers list-based planning if its map is unavailable. Actual print/download behavior, offline conditions and responsive layouts need further manual testing across browsers and devices.

## Project structure

- `index.html`, `login.html`, `register.html` — homepage and demonstration account pages.
- `traveller-dashboard.html`, `provider-dashboard.html` — role-specific demo dashboards.
- `voyager.html`, `settings.html`, `privacy.html`, `photo-credits.html` — itinerary planning, personalization, demonstration privacy information and photography credits.
- `discover.html`, `experience.html`, `booking.html`, `checkout.html`, `confirmation.html`, `eco-passes.html` — discovery and simulated booking/pass flows.
- `assets/css/styles.css` — shared design system and responsive layouts.
- `assets/css/discovery.css` — discovery module layouts using the shared design tokens.
- `assets/css/journeys.css` — responsive dashboard and itinerary layouts.
- `assets/css/personalization.css`, `assets/js/personalization.js` — shared themes, language and accessibility preferences.
- `assets/js/settings.js` — profile, notification, payment, subscription, export and reset controls.
- `assets/js/components.js` — shared navigation, footer, sidebar factory, notifications and dialogs.
- `assets/js/auth.js` — local demonstration account and validation logic.
- `assets/js/journeys.js`, `assets/js/provider.js`, `assets/js/voyager.js` — traveller dashboard, provider management and itinerary planning.
- `assets/js/main.js` — search and newsletter simulations.
- `assets/js/discovery-data.js`, `assets/js/discovery-common.js` and the page-specific discovery scripts — demonstration catalog, persistence and module behaviour.
- `assets/images/nature-fallback.svg` — local illustration shown if a photograph fails to load.

## Photography and external libraries

Sri Lankan destination photographs are hosted by Wikimedia Commons and credited individually with their Creative Commons licenses on [photo-credits.html](photo-credits.html); they are resized and may be cropped in the layout. Other illustrative photographs are served by [Unsplash](https://unsplash.com/license). External images require internet access and use a local fallback on failure. Providers must use images they have permission to use. This prototype uses [Google Fonts](https://fonts.google.com/) (Inter and Poppins), [Font Awesome Free](https://fontawesome.com/license/free), [Chart.js](https://www.chartjs.org/), [Leaflet](https://leafletjs.com/) and [OpenStreetMap](https://www.openstreetmap.org/copyright). Maps require internet access; Voyager still supports list-based planning when the map cannot load.
