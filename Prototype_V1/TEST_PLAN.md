# Test plan — Prototype Version 1

Actual results describe only checks genuinely executed during development on a local HTTP origin with an integrated browser. A pass is limited to the stated steps; it does not certify the full feature. Cases not executed are **Not Tested**.

| ID | Feature | Preconditions | Test steps | Expected result | Actual result | Status |
|---|---|---|---|---|---|---|
| T01 | JavaScript syntax | Node.js available for development check | Run `node --check` for each `assets/js/*.js` | Scripts parse | All scripts parsed successfully | Pass |
| T02 | Local resource paths | Project files available | Parse HTML `href` and `src` references and check local paths | Referenced local paths exist | 173 local paths checked; none missing; dynamic fragments require runtime checks | Pass |
| T03 | Page smoke check | Local HTTP server | Open the 14 HTML pages and observe uncaught page errors | Pages load without uncaught errors | No uncaught page errors observed during smoke pass | Pass |
| T04 | Demo authentication and seeds | Fresh isolated origin | Sign in as each published demo account; repeat initialization | Role dashboard opens; seed records are not duplicated | Both logins succeeded; repeated initialization did not duplicate demo records | Pass |
| T05 | Discovery filters | Demo catalog | Search and apply discovery filters | Matching experiences displayed | Search and filtering exercised successfully | Pass |
| T06 | Booking and payment | Traveller signed in; available experience | Select date and participants, complete simulated checkout | Booking and confirmation created without card details | Demo checkout succeeded and booking was created | Pass |
| T07 | Cross-module booking status | Demo provider and traveller data | Change a provider booking status and inspect traveller booking | Matching status appears to traveller | Provider status change appeared in traveller dashboard | Pass |
| T08 | Eco-Pass management | Traveller subscription exists | Cancel and renew from settings | Status changes are persisted | Cancellation and renewal succeeded | Pass |
| T09 | Voyager route and impact | Traveller signed in; map available | Create itinerary with two activities and select public transport | Route and educational estimate appear | 78.4 km and 4.70 kg CO₂e displayed | Pass |
| T10 | Language persistence | Settings available | Select Sinhala and Tamil and navigate/reload | Supported navigation labels change and preference persists | Both navigation translations and persistence observed | Pass |
| T11 | Accessibility preferences | Settings available | Enable contrast, reduced motion and underlined links; decrease font, reload and reset | Preferences persist; reset restores defaults | Preferences persisted; links were underlined and reset returned font to 100% | Pass |
| T12 | Profile and notification | Traveller signed in | Save fictional profile and preview image; disable a demo notification | Profile persists and optional notification is suppressed | Profile and image persisted; disabled notification suppressed | Pass |
| T13 | Payment preference | Traveller signed in | Save a simulated default and open checkout | Saved method is preselected | Method was preselected | Pass |
| T14 | JSON export | Traveller signed in | Invoke export and observe generated blob and filename | JSON export is initiated | JSON blob and filename observed; downloaded file contents not inspected | Pass |
| T15 | Reset protection | Isolated test data and unrelated storage key | Confirm reset and inspect storage | Current ETCP data cleared; unrelated key retained | Confirmation was required; unrelated key remained | Pass |
| T16 | Provider CRUD and payouts | Fictional provider account | Register, create/edit/publish/unpublish/delete listing and request payout | Changes persist and published listing appears in discovery | Not Tested | Not Tested |
| T17 | Review and response | Completed demo booking | Submit traveller review and provider response | Both appear on relevant pages | Not Tested | Not Tested |
| T18 | Responsive and keyboard access | Desktop, tablet and phone browsers | Test every page at multiple widths and zoom levels using keyboard and screen reader | No clipping; controls usable with visible focus | Not Tested; integrated browser viewport resizing was unreliable | Not Tested |
| T19 | Downloads and printing | Booking and itinerary exist | Download/open confirmation and exported JSON; print confirmation and itinerary | Files contain correct data and print layouts are readable | Not Tested; export creation only was checked in T14 | Not Tested |
| T20 | Offline and missing assets | Browser network controls | Block map, images and external libraries, then navigate | Appropriate fallback or clear error is shown | Not Tested | Not Tested |
| T21 | Validation and full navigation | Test accounts and test data | Exercise all forms, links, destructive confirmations and invalid input cases | Helpful errors and correct destinations; no accidental changes | Not Tested exhaustively | Not Tested |
| T22 | Live Server compatibility | VS Code with Live Server | Launch index.html using Live Server and repeat key flows | Prototype works on the served origin | Not Tested with the extension; local Python HTTP server was used instead | Not Tested |

See [SCREENSHOT_CHECKLIST.md](SCREENSHOT_CHECKLIST.md) for evidence to capture and [USABILITY_TESTING_FORM.md](USABILITY_TESTING_FORM.md) for actual participant sessions.
