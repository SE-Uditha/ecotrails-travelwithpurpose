# UI/UX improvements

Evidence source for all entries: expert inspection of the existing prototype, not participant feedback. Expected benefits are hypotheses.

| ID | Version / original interface | Identified issue and proposed solution | Implemented solution | Expected UX benefit | Technical verification | User validation |
|---|---|---|---|---|---|---|
| U01 | V2 / shared navigation | Current location could be unclear; indicate the active section. | `aria-current` and underline for the current route, including discovery booking pages. | Better orientation. | Discover active link observed in headless browser. | Pending |
| U02 | V2 / discovery | Filter context was not visible after applying it; provide removable selections. | Active filter chips, saved fields and mobile disclosure. | Easier filter recovery. | Hiking filter, chip removal and saved value checked in V2–V4. | Pending |
| U03 | V3 / booking | Editing checkout could reset selections; preserve valid draft. | Restore date, participant count and requirements; retain draft reference and check stale checkout state. | Less repeated entry and fewer accidental duplicates. | Edit restored selections and one demo booking was recorded. | Pending |
| U04 | V3 / booking and mobile | Progress and small targets could be hard to understand. | Three-step progress, availability explanation and selected 44px mobile targets. | Clearer progress and easier touch. | Steps 1 and 3 observed; homepage/discovery widths measured. Full touch testing pending. | Pending |
| U05 | V4 / homepage | Environmental information needed actionable examples. | Guidance on wildlife, local communities, waste and transport; demo-estimate caveat. | Better understanding of responsible choices. | Page and screenshot captured; content comprehension not tested. | Pending |
| U06 | V4 / traveller dashboard | Recommendations lacked immediate explanation; revisiting required searching. | Category-match reasons and up to eight recent views per traveller. | More transparent suggestions and quicker return. | Recent Yala view and a matching explanation observed. | Pending |
| U07 | V4 / Voyager | Saved, booked and suggested places and travel impacts needed clearer comparison. | Three-state marker legend and popup labels; comparable illustrative emissions. | Easier planning and understanding of estimates. | Legend and comparison observed for a two-activity itinerary; individual marker colors not independently checked. | Pending |
| U08 | V4 / provider analytics | Charts needed text equivalents. | Text values generated from the same datasets, including when Chart.js is unavailable. | More accessible access to demo data. | Six text summaries observed. Screen-reader use not tested. | Pending |

Remaining proposed changes, including comprehensive dashboard redesign, improved multilingual coverage, full mobile and accessibility review, and all user-requested refinements, have not been completed.
