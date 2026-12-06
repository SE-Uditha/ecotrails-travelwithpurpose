# Technical test results

Executed on 2026-12-06 using a local Python HTTP server and headless Chrome with an isolated browser profile. These are technical checks, not participant tests. **P** means the specific described check passed, not complete feature acceptance; **N** means Not Tested. The test ID and each version column together identify an individual case. Common preconditions are a local server, browser, and fictional demo accounts where needed. For every N, actual result, issue, correction and retest are **Not Tested / none recorded**. No failures or retests are claimed.

| ID | Feature and test steps | Expected | V1 actual/status | V2 actual/status | V3 actual/status | V4 actual/status |
|---|---|---|---|---|---|---|
| T01 | Register fictional traveller | Alias created | N | N | N | N |
| T02 | Sign in as traveller | Dashboard opens | P: dashboard opened | P: dashboard opened | P: dashboard opened | P: dashboard opened |
| T03 | Register fictional provider | Profile created | N | N | N | N |
| T04 | Sign in as provider | Provider dashboard opens | N | N | N | P: dashboard opened |
| T05 | Confirm sign out | Session ends | N | N | N | N |
| T06 | Search experiences by text | Matching items | N | N | N | N |
| T07 | Apply hiking filter and remove chip | Matching cards, removable filter | N | P: 4, chip removed | P: 4, chip removed | P: 5, chip removed; provider demo listing existed |
| T08 | Sort results | Correct order | N | N | N | N |
| T09 | Open experience details | Details display | N | N | N | P: Yala details opened |
| T10 | Add/remove wishlist | Saved state updates | N | N | N | N |
| T11 | Create demo booking | Record created | N | N | P: one record created | N |
| T12 | Select two participants for Ella | USD 70 total | N | N | P: $70.00 displayed | N |
| T13 | Select demo method and confirm checkout | Simulated success | N | N | P: confirmation reached | N |
| T14 | View confirmation | Reference and status visible | N | N | P: confirmed state and step 3 | N |
| T15 | Cancel a booking | Status changes | N | N | N | N |
| T16 | Subscribe to Eco-Pass | Demo pass saved | N | N | N | N |
| T17 | Cancel subscription | Status changes | N | N | N | N |
| T18 | Open traveller dashboard | Dashboard loads | P | P | P | P: recent-view section also observed |
| T19 | Open provider dashboard | Dashboard loads | N | N | N | P |
| T20 | Create provider experience | Record created | N | N | N | N |
| T21 | Edit provider experience | Changes saved | N | N | N | N |
| T22 | Publish provider experience | Listing appears in discovery | N | N | N | N |
| T23 | Delete provider experience | Listing removed after confirmation | N | N | N | N |
| T24 | Change provider booking status | Traveller sees status | N | N | N | N |
| T25 | Inspect analytics | Accurate chart values | N | N | N | N: six text summaries observed; accuracy not independently checked |
| T26 | Request simulated payout | Demo payout recorded | N | N | N | N |
| T27 | Submit review and provider response | Both display | N | N | N | N |
| T28 | Interact with map markers | Correct markers and popups | N | N | N | N: legend text observed only |
| T29 | Create itinerary | Itinerary saved | N | N | N | P: one created |
| T30 | Add and reorder activities | Changes persist | N | N | N | N: two activities added; reordering not tested |
| T31 | Verify impact calculation | Correct illustrative emissions | N | N | N | N: comparison text observed; arithmetic not independently verified |
| T32 | Switch themes and reload | Preference persists | N | N | N | N |
| T33 | Switch languages and reload | Translated labels persist | N | N | N | N |
| T34 | Change accessibility settings | Preferences persist | N | N | N | N |
| T35 | Measure home/discovery at 360, 390, 768, 1024 and 1440 px | No horizontal document overflow | P: 10 page-width combinations | P: 10 combinations | P: 10 combinations | P: 10 combinations |
| T36 | Navigate with keyboard and screen reader | Controls usable and focus visible | N | N | N | N |
| T37 | Trigger invalid form inputs | Helpful errors and recovery | N | N | N | N |
| T38 | Edit booking from checkout | Selections persist | N | N | P: date, count and requirement restored | N |
| T39 | Compare version storage keys | Sessions remain separate | P: `etcp.demo.session` | P: `etcp.v2.demo.session` | P: `etcp.v3.demo.session` | P: `etcp.v4.demo.session`; all four keys coexisted |
| T40 | Check every link and JavaScript error | No broken links/errors | N | N | N | N |

Additional executed checks: all 68 JavaScript files across the four versions passed `node --check`; 593 local HTML paths in the versions and comparison page existed; the comparison page rendered four cards with links to the four version homepages; V1 snapshot's 43 files matched source hashes at copy time; and V2 discovery rendered an active navigation indicator and 17 cards. The static catalog was checked as 17 records in each version. V4 displayed the recently viewed Yala experience, a category-match explanation, a two-activity itinerary with a 65.6 km straight-line distance, a transport comparison and six provider text summaries. Four genuine screenshots were captured in [Screenshots](Screenshots/). The V4 catalog had 18 entries after the built-in provider was signed in and seeded its listing; the baseline static catalog is 17.

The width checks cover only homepage and discovery document overflow, with external resources blocked; they do not prove mobile usability. Integrated browser automation was unavailable, so headless Chrome was used. Full registration, CRUD, cross-module synchronization, offline, keyboard, screen-reader, print, download and Live Server extension testing remain open.
