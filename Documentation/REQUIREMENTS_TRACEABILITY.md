# Requirements traceability

Paths are relative to each `Prototype_V1`–`Prototype_V4` folder. All versions inherit baseline behavior; V2–V4 add the changes listed below. “Present” means implemented, not exhaustively verified. See [TEST_RESULTS.md](TEST_RESULTS.md) for actual checks.

| ID | Assignment feature | Page and JavaScript | V1 | V2 | V3 | V4 | Verification / limitation |
|---|---|---|---|---|---|---|---|
| D01 | Search, filters and sorting | discover.html / discover.js | Present | Chips and persistence | V2 | V2 | 17 initial static records; filter checked V2–V4 |
| D02 | Details, practices and reviews | experience.html / experience.js | Present | V1 | V1 | Recent views | Reviews remain demo content; detail view checked V4 |
| D03 | Booking, checkout, confirmation | booking.html, checkout.html, confirmation.html / booking.js, checkout.js, confirmation.js | Present | V1 | Progress and recovery | V3 | End-to-end demo tested V3 only |
| D04 | Eco-Pass subscriptions | eco-passes.html / passes.js | Present | V1 | V1 | V1 | Full pass flows not tested in this iteration |
| J01 | Dashboard, bookings and sorting | traveller-dashboard.html / journeys.js | Present | V1 | V1 | Recent views | Login and dashboard loaded in all versions |
| J02 | Wishlist, sharing and recommendations | traveller-dashboard.html, experience.html / journeys.js, experience.js | Present | V1 | V1 | Recommendation reasons | V4 reasons observed; sharing needs testing |
| E01 | Provider registration and profile | register.html, provider-dashboard.html / auth.js, provider.js | Present | V1 | V1 | V1 | Registration needs manual testing |
| E02 | Provider experience and booking management | provider-dashboard.html / provider.js | Present | V1 | V1 | V1 | CRUD and status transitions need manual testing |
| E03 | Analytics, payments and reviews | provider-dashboard.html / provider.js | Present | V1 | V1 | Chart text | V4 text summaries observed; payouts and chart values need further checks |
| E04 | Sustainability profile | provider-dashboard.html / provider.js | Present | V1 | V1 | V1 | Claims are not independently verified |
| V01 | Map, booked and potential activities | voyager.html / voyager.js | Present | V1 | V1 | Saved marker legend | Map depends on Leaflet/OpenStreetMap; marker behavior needs further testing |
| V02 | Itinerary, route and impacts | voyager.html / voyager.js | Present | V1 | V1 | Transport comparison | V4 two-activity itinerary and comparison observed; distances are straight-line estimates |
| S01 | Themes, language, accessibility | settings.html / settings.js, personalization.js | Present | V1 | V1 | V1 | Translations partial; no formal accessibility compliance claim |
| S02 | Profile, payment and passes | settings.html / settings.js | Present | V1 | V1 | V1 | Fictional data and simulated payment only |
| S03 | Export and reset | settings.html / settings.js | Present | Version keys and filters | V2 keys | V3 keys and recent views | Namespace keys inspected; complete reset/export workflows need per-version testing |
| C01 | Comparison and documentation | comparison.html, Documentation/ | Outside task flows | Outside task flows | Outside task flows | Outside task flows | Real participant validation remains outstanding |
