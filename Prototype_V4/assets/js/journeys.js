(function () {
  "use strict";
  const content = document.getElementById("dashboard-content");
  const access = document.getElementById("dashboard-access");
  const root = document.getElementById("journeys-root");
  const esc = Discovery.escape;
  let user;
  let tab = "upcoming";
  let query = "";
  let sort = "date";
  try {
    user = ETCP.currentUser();
    if (!user || user.role !== "traveller") {
      access.hidden = false;
      if (user) document.getElementById("access-message").textContent = "Sign in with a traveller demo account to view this dashboard.";
      return;
    }
    Discovery.seedTraveller(user.alias);
    document.getElementById("dashboard-alias").textContent = user.alias;
    content.hidden = false;
    root.addEventListener("click", handleClick);
    render();
  } catch (error) {
    content.hidden = true;
    access.hidden = false;
    document.getElementById("access-message").textContent = "Unable to access demonstration data. Check your browser storage settings.";
    console.error(error);
  }
  function own(key) { return Discovery.read(key).filter(function (entry) { return entry.alias === user.alias; }); }
  function assertSession() {
    const active = Discovery.user();
    if (!active || active.alias !== user.alias) throw new Error("Your session changed. Sign in again.");
  }
  function report(error) { console.error(error); ETCP.toast(error.message || "Unable to save changes.", "error"); }
  function category(booking) {
    const status = Discovery.bookingStatus(booking);
    return status === "completed" ? "completed" : (status === "cancelled" || status === "rejected" ? "cancelled" : "upcoming");
  }
  function passState(pass) {
    return pass.status === "cancelled" ? "cancelled" : (new Date(pass.expiresAt).getTime() <= Date.now() ? "expired" : "active");
  }
  function recommendations(bookings, wishlist, interests) {
    const savedIds = wishlist.map(function (entry) { return entry.id; });
    const bookedIds = bookings.map(function (entry) { return entry.id; });
    const categories = interests.concat(savedIds.concat(bookedIds).map(function (id) { const item = Discovery.experience(id); return item && item.category; }).filter(Boolean));
    return DiscoveryData.experiences.filter(function (item) { return !savedIds.includes(item.id) && !bookedIds.includes(item.id); }).map(function (item) { return { item: item, score: categories.filter(function (value) { return value === item.category; }).length }; }).sort(function (a, b) { return b.score - a.score || b.item.rating - a.item.rating; }).slice(0, 3);
  }
  function render() {
    const bookings = own("bookings");
    const wishlist = own("wishlist");
    const passes = own("subscriptions");
    const reviews = own("reviews");
    const interest = own("interests")[0];
    const interests = interest ? interest.categories : [];
    const itineraries = own("itineraries").filter(function (trip) { return trip.end >= Discovery.localDate(new Date()); }).sort(function (a, b) { return a.start.localeCompare(b.start); });
    const upcoming = bookings.filter(function (entry) { return category(entry) === "upcoming"; });
    const completed = bookings.filter(function (entry) { return category(entry) === "completed"; });
    const impact = bookings.filter(function (entry) { return category(entry) !== "cancelled"; }).reduce(function (sum, entry) { const item = Discovery.experience(entry.id); return sum + (entry.impact != null ? entry.impact : (item ? item.impact : 0)) * entry.participants; }, 0);
    const recommended = recommendations(bookings, wishlist, interests);
    const eligible = completed.filter(function (entry) { return !reviews.some(function (review) { return review.bookingRef === entry.reference; }); });
    const categories = Array.from(new Set(DiscoveryData.experiences.map(function (item) { return item.category; }))).sort();
    const stat = function (label, value, icon) { return '<div class="journey-stat"><i class="' + icon + '" aria-hidden="true"></i><strong>' + value + '</strong><span>' + label + '</span></div>'; };
    root.innerHTML = '<section id="overview"><span class="eyebrow"><span></span> ECO-JOURNEYS</span><h1>Welcome back, ' + esc(user.alias) + '.</h1><p class="dashboard-lead">Your personal demonstration dashboard. No real bookings, payments or services.</p><div class="journey-stats">' +
      stat("Total bookings", bookings.length, "fa-solid fa-ticket") + stat("Upcoming", upcoming.length, "fa-regular fa-calendar") + stat("Completed", completed.length, "fa-solid fa-check") + stat("Active passes", passes.filter(function (pass) { return passState(pass) === "active"; }).length, "fa-solid fa-leaf") + stat("Wishlist", wishlist.length, "fa-regular fa-heart") + stat("Estimated impact", impact.toFixed(1) + " kg", "fa-solid fa-earth-asia") + '</div><p class="fine-print">Impact sums available illustrative activity estimates per participant and excludes travel. It is not a verified carbon assessment.</p><div class="module-panel"><h2>Upcoming itinerary</h2>' + (itineraries.length ? '<p><strong>' + esc(itineraries[0].name) + '</strong> · ' + Discovery.dateLabel(itineraries[0].start) + ' – ' + Discovery.dateLabel(itineraries[0].end) + '</p>' : '<p>No upcoming itinerary. Plan a demo journey in Voyager.</p>') + '<a class="text-link" href="voyager.html">Open Voyager →</a></div></section>' +
      '<section class="module-panel journey-section" id="bookings"><h2>My bookings</h2><p>Dates and statuses are simulations. Past confirmed bookings are treated as completed.</p><div class="booking-tabs" role="group" aria-label="Booking status">' + ["upcoming", "completed", "cancelled"].map(function (value) { return '<button type="button" data-tab="' + value + '" aria-pressed="' + (tab === value) + '">' + value.charAt(0).toUpperCase() + value.slice(1) + '</button>'; }).join("") + '</div><div class="journey-filters"><label>Search bookings<input id="booking-search" type="search" value="' + esc(query) + '" placeholder="Experience or location"></label><label>Sort by<select id="booking-sort"><option value="date">Date</option><option value="location">Location</option><option value="sustainability">Sustainability rating</option></select></label></div><div id="booking-list"></div></section>' +
      '<section class="module-panel journey-section" id="wishlist"><h2>My wishlist</h2><div id="wishlist-list">' + (wishlist.length ? wishlist.map(function (entry) {
        const item = Discovery.experience(entry.id);
        if (!item) return '<div class="saved-item"><strong>Experience unavailable</strong><button class="inline-button remove-wish" type="button" data-wish="' + esc(entry.id) + '">Remove</button></div>';
        return '<div class="saved-item"><strong>' + esc(item.title) + '</strong><span>' + esc(item.destination) + ', ' + esc(item.country) + '</span><div class="saved-actions"><a href="experience.html?id=' + encodeURIComponent(item.id) + '">Details</a><a href="booking.html?id=' + encodeURIComponent(item.id) + '">Book (demo)</a><button type="button" data-share="' + esc(item.id) + '">Share</button><button type="button" data-wish="' + esc(item.id) + '">Remove</button></div></div>';
      }).join("") : '<p>Your wishlist is empty. Save an experience from its details page.</p><a class="text-link" href="discover.html">Discover experiences →</a>') + '</div><div id="share-area" hidden><label>Copy experience link<input id="share-link" readonly></label></div></section>' +
      '<section class="module-panel journey-section" id="subscriptions"><h2>My Eco-Passes</h2>' + (passes.length ? passes.slice().reverse().map(function (pass) {
        const plan = DiscoveryData.plans.find(function (entry) { return entry.id === pass.planId; });
        if (!plan) return "";
        const state = passState(pass);
        return '<div class="saved-item"><strong>' + esc(plan.name) + ' · ' + state + '</strong><span>Started ' + esc(new Date(pass.startedAt).toLocaleDateString()) + ' · expires ' + esc(new Date(pass.expiresAt).toLocaleDateString()) + '</span><p>Eligible: ' + esc(plan.categories.join(", ")) + '</p><details><summary>Eligible experiences</summary><ul>' + DiscoveryData.experiences.filter(function (item) { return plan.categories.includes(item.category); }).map(function (item) { return '<li><a href="experience.html?id=' + encodeURIComponent(item.id) + '">' + esc(item.title) + '</a></li>'; }).join("") + '</ul></details><button type="button" class="button button-outline button-small" data-pass="' + esc(pass.reference) + '" data-action="' + (state === "active" ? "cancel" : "renew") + '">' + (state === "active" ? "Cancel demo pass" : "Renew demo pass") + '</button></div>';
      }).join("") : '<p>No demo passes yet.</p>') + '<a class="text-link" href="eco-passes.html">Compare plans →</a></section>' +
      '<section class="module-panel journey-section" id="recommendations"><h2>Discover similar</h2><p>Recommendations match your activity interests, saved experiences and booking history. When no match exists, highly rated demo experiences are shown.</p><form id="interests-form"><fieldset><legend>Your activity interests</legend><div class="interest-grid">' + categories.map(function (name) { return '<label><input type="checkbox" name="interest" value="' + esc(name) + '"' + (interests.includes(name) ? " checked" : "") + '> ' + esc(name) + '</label>'; }).join("") + '</div></fieldset><button type="submit" class="button button-outline button-small">Save interests</button></form><div class="recommendations">' + recommended.map(function (result) { return '<div class="saved-item"><strong>' + esc(result.item.title) + '</strong><span>' + esc(result.item.category + " · " + result.item.destination) + '</span><p>' + (result.score ? 'Matches your interests, saved experiences or bookings in ' + esc(result.item.category) + '.' : 'Suggested by demonstration customer rating.') + '</p><a class="text-link" href="experience.html?id=' + encodeURIComponent(result.item.id) + '">View experience →</a></div>'; }).join("") + '</div></section>' +
      '<section class="module-panel journey-section" id="reviews"><h2>Reviews &amp; feedback</h2><p>Only completed demo bookings can be reviewed. Use fictional feedback and do not enter personal information.</p>' + (eligible.length ? '<form id="review-form"><label>Completed booking<select name="booking" required><option value="">Choose a booking</option>' + eligible.map(function (entry) { return '<option value="' + esc(entry.reference) + '">' + esc(entry.title) + ' · ' + Discovery.dateLabel(entry.date) + '</option>'; }).join("") + '</select></label><fieldset class="stars"><legend>Rating</legend>' + [1, 2, 3, 4, 5].map(function (number) { return '<label><input type="radio" name="rating" value="' + number + '" required> ' + number + ' <span aria-hidden="true">★</span></label>'; }).join("") + '</fieldset><label>Written feedback<textarea name="feedback" rows="3" maxlength="500" required placeholder="Write fictional demo feedback"></textarea></label><p class="field-error" id="review-error" role="alert"></p><button class="button button-primary" type="submit">Submit demo review</button></form>' : '<p>No unreviewed completed bookings.</p>') + '<h3>Submitted reviews</h3>' + (reviews.length ? reviews.slice().reverse().map(function (review) { return '<div class="saved-item"><strong>' + esc(review.title) + ' · ' + review.rating + ' / 5</strong><p>' + esc(review.text) + '</p>' + (review.response ? '<p><strong>Provider response:</strong> ' + esc(review.response) + '</p>' : "") + '</div>'; }).join("") : '<p>No reviews submitted yet.</p>') + '</section>';
    const recent = own("recent").slice().reverse().map(function (entry) { return Discovery.experience(entry.id); }).filter(Boolean);
    const recentPanel = document.createElement("section");
    recentPanel.className = "module-panel journey-section";
    recentPanel.innerHTML = '<h2>Recently viewed</h2>' + (recent.length ? '<ul>' + recent.map(function (item) { return '<li><a href="experience.html?id=' + encodeURIComponent(item.id) + '">' + esc(item.title) + '</a> · ' + esc(item.destination) + '</li>'; }).join("") + '</ul>' : '<p>No recently viewed experiences yet.</p><a class="text-link" href="discover.html">Explore experiences →</a>');
    document.getElementById("overview").appendChild(recentPanel);
    document.getElementById("booking-sort").value = sort;
    renderBookings(bookings);
    wire();
  }
  function renderBookings(bookings) {
    const filtered = bookings.filter(function (entry) { return category(entry) === tab && (entry.title + " " + entry.destination + " " + entry.country).toLowerCase().includes(query.toLowerCase()); });
    filtered.sort(function (a, b) {
      if (sort === "location") return a.destination.localeCompare(b.destination);
      if (sort === "sustainability") return (b.sustainability || (Discovery.experience(b.id) || {}).sustainability || 0) - (a.sustainability || (Discovery.experience(a.id) || {}).sustainability || 0);
      return a.date.localeCompare(b.date);
    });
    document.getElementById("booking-list").innerHTML = filtered.length ? filtered.map(function (entry) {
      const state = Discovery.bookingStatus(entry);
      return '<div class="saved-item"><strong>' + esc(entry.title) + '</strong><span>' + Discovery.dateLabel(entry.date) + ' · ' + esc(entry.destination) + ' · ' + esc(state) + ' · ' + Discovery.money(entry.total) + '</span><div class="saved-actions"><a href="confirmation.html?ref=' + encodeURIComponent(entry.reference) + '">Details / download / print</a>' + (category(entry) === "upcoming" ? '<button type="button" data-cancel-booking="' + esc(entry.reference) + '">Cancel (demo)</button>' : "") + '</div></div>';
    }).join("") : '<p>No matching ' + tab + ' bookings.</p>';
  }
  function wire() {
    root.querySelectorAll("[data-tab]").forEach(function (button) { button.addEventListener("click", function () { tab = button.dataset.tab; render(); }); });
    document.getElementById("booking-search").addEventListener("input", function (event) { query = event.target.value; renderBookings(own("bookings")); });
    document.getElementById("booking-sort").addEventListener("change", function (event) { sort = event.target.value; renderBookings(own("bookings")); });
    document.getElementById("interests-form").addEventListener("submit", function (event) {
      event.preventDefault();
      try {
        assertSession();
        const all = Discovery.read("interests").filter(function (entry) { return entry.alias !== user.alias; });
        all.push({ alias: user.alias, categories: Array.from(event.currentTarget.querySelectorAll('input:checked'), function (input) { return input.value; }) });
        Discovery.write("interests", all); render(); ETCP.toast("Demo interests saved.");
      } catch (error) { report(error); }
    });
    const reviewForm = document.getElementById("review-form");
    if (reviewForm) reviewForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const f = event.currentTarget;
      const selected = f.querySelector('[name="rating"]:checked');
      const booking = own("bookings").find(function (entry) { return entry.reference === f.elements.booking.value && category(entry) === "completed"; });
      if (!booking || !selected || !f.elements.feedback.value.trim()) { document.getElementById("review-error").textContent = "Choose a completed booking, rating and written feedback."; return; }
      try {
        assertSession();
        const entries = Discovery.read("reviews");
        if (entries.some(function (entry) { return entry.alias === user.alias && entry.bookingRef === booking.reference; })) { document.getElementById("review-error").textContent = "This booking has already been reviewed."; return; }
        entries.push({ reference: Discovery.ref("REVIEW", entries), alias: user.alias, bookingRef: booking.reference, id: booking.id, providerAlias: booking.providerAlias || "", title: booking.title, rating: Number(selected.value), text: f.elements.feedback.value.trim(), createdAt: new Date().toISOString() });
        Discovery.write("reviews", entries); render(); ETCP.toast("Demo review submitted.");
      } catch (error) { report(error); }
    });
  }
  async function handleClick(event) {
    const button = event.target.closest("button");
    if (!button) return;
    try {
      if (button.dataset.cancelBooking) {
        if (await ETCP.confirm({ title: "Cancel this demo booking?", message: "This changes the demonstration status only. No real cancellation or refund is processed.", confirmLabel: "Cancel booking" })) {
          assertSession(); const records = Discovery.read("bookings"); const booking = records.find(function (entry) { return entry.alias === user.alias && entry.reference === button.dataset.cancelBooking; });
          if (!booking || category(booking) !== "upcoming") throw new Error("This booking can no longer be cancelled.");
          booking.bookingStatus = "cancelled"; Discovery.write("bookings", records); ETCP.toast("Demo booking cancelled."); ETCPPreferences.notify("booking", "Optional demo notification: your booking was cancelled.");
        }
      } else if (button.dataset.wish) {
        assertSession(); Discovery.write("wishlist", Discovery.read("wishlist").filter(function (entry) { return entry.alias !== user.alias || entry.id !== button.dataset.wish; })); ETCP.toast("Removed from your wishlist.");
      } else if (button.dataset.share) {
        const area = document.getElementById("share-area"); area.hidden = false;
        const input = document.getElementById("share-link"); input.value = new URL("experience.html?id=" + encodeURIComponent(button.dataset.share), location.href).href; input.focus(); input.select();
        return;
      } else if (button.dataset.pass) {
        const records = Discovery.read("subscriptions"); const pass = records.find(function (entry) { return entry.alias === user.alias && entry.reference === button.dataset.pass; });
        if (!pass) throw new Error("Demo pass not found.");
        const plan = DiscoveryData.plans.find(function (entry) { return entry.id === pass.planId; });
        if (button.dataset.action === "cancel") {
          if (await ETCP.confirm({ title: "Cancel demo pass?", message: "The pass ends immediately. No real payment or refund is processed.", confirmLabel: "Cancel pass" })) { assertSession(); pass.status = "cancelled"; pass.cancelledAt = new Date().toISOString(); Discovery.write("subscriptions", records); ETCP.toast("Demo pass cancelled."); ETCPPreferences.notify("subscription", "Optional demo notification: your pass was cancelled."); }
        } else {
          if (records.some(function (entry) { return entry.alias === user.alias && passState(entry) === "active"; })) throw new Error("Cancel the active demo pass before renewing.");
          if (await ETCP.confirm({ title: "Renew " + plan.name + "?", message: "A new " + plan.days + "-day demo pass will be created. No money is charged.", confirmLabel: "Renew" })) {
            assertSession(); const latest = Discovery.read("subscriptions");
            if (latest.some(function (entry) { return entry.alias === user.alias && passState(entry) === "active"; })) throw new Error("An active demo pass already exists.");
            const now = new Date(); latest.push({ reference: Discovery.ref("PASS", latest), alias: user.alias, planId: plan.id, status: "active", startedAt: now.toISOString(), expiresAt: new Date(now.getTime() + plan.days * 86400000).toISOString() }); Discovery.write("subscriptions", latest); ETCP.toast("Demo pass renewed."); ETCPPreferences.notify("subscription", "Optional demo notification: your pass was renewed.");
          }
        }
      } else return;
      render();
    } catch (error) { report(error); }
  }
}());
