(function () {
  "use strict";
  const root = document.getElementById("provider-root");
  const content = document.getElementById("dashboard-content");
  let user;
  try { user = ETCP.currentUser(); } catch (error) {
    console.error(error);
    document.getElementById("dashboard-access").hidden = false;
    document.querySelector("#dashboard-access p").textContent = "Unable to access demonstration data. Check your browser storage settings.";
    return;
  }
  if (!user || user.role !== "provider") { document.getElementById("dashboard-access").hidden = false; return; }
  const e = Discovery.escape;
  const categories = ["Wildlife watching", "Hiking", "Birdwatching", "Conservation volunteering", "Eco-lodges", "Cultural experiences", "Nature photography"];
  let editing = "";
  let search = "";
  let filter = "";
  let charts = [];
  function own(key) { return Discovery.read(key).filter(function (x) { return x.providerAlias === user.alias; }); }
  function session() {
    const active = ETCP.currentUser();
    if (!active || active.role !== "provider" || active.alias !== user.alias) throw new Error("Your session changed. Sign in again.");
  }
  function report(error) { console.error(error); ETCP.toast(error.message || "Unable to save demonstration data.", "error"); }
  function option(value, selected) { return '<option value="' + e(value) + '"' + (value === selected ? " selected" : "") + '>' + e(value) + '</option>'; }
  function input(name, label, value, type, attrs) { return '<label>' + label + '<input name="' + name + '" type="' + (type || "text") + '" value="' + e(value == null ? "" : value) + '" ' + (attrs || "") + '></label>'; }
  function area(name, label, value, required) { return '<label>' + label + '<textarea name="' + name + '" rows="3" maxlength="500"' + (required ? " required" : "") + '>' + e(value || "") + '</textarea></label>'; }
  function seed() {
    if (user.alias !== "provider" || localStorage.getItem("etcp.v4.een.seeded.provider")) return;
    const profiles = Discovery.read("providers");
    if (!profiles.some(function (p) { return p.providerAlias === user.alias; })) {
      profiles.push({ providerAlias: user.alias, organization: "Green Trails Demo", category: "Tour company", contact: "demo@example.invalid", destination: "Ella", description: "A fictional small-group eco-tourism provider.", practices: "Leave no trace and local guides.", conservation: "Sample habitat restoration.", waste: "Reusable supplies.", community: "Work with local guides.", commitments: "Review impacts annually.", approval: "Approved (simulation)" });
      Discovery.write("providers", profiles);
    }
    const offerings = Discovery.read("offerings");
    if (!offerings.some(function (x) { return x.id === "provider-demo-walk"; })) {
      const sample = Object.assign({}, DiscoveryData.experiences.find(function (x) { return x.id === "ella-trail"; }), { id: "provider-demo-walk", title: "Green Trails highland demo walk", provider: "Green Trails Demo", providerAlias: user.alias, published: true, seeded: true });
      offerings.push(sample); Discovery.write("offerings", offerings);
    }
    const bookings = Discovery.read("bookings");
    const today = new Date();
    [["EEN-DEMO-PENDING", 14, "pending"], ["EEN-DEMO-COMPLETED", -10, "completed"]].forEach(function (row) {
      if (bookings.some(function (x) { return x.reference === row[0]; })) return;
      const date = new Date(today); date.setDate(date.getDate() + row[1]);
      bookings.push({ reference: row[0], alias: "traveller", providerAlias: user.alias, id: "provider-demo-walk", title: "Green Trails highland demo walk", destination: "Ella", country: "Sri Lanka", date: Discovery.localDate(date), participants: 1, requirements: [], price: 35, total: 35, payment: "Demo card", status: "Simulated payment successful", bookingStatus: row[2], sustainability: 4.7, createdAt: today.toISOString(), seeded: true });
    });
    Discovery.write("bookings", bookings);
    localStorage.setItem("etcp.v4.een.seeded.provider", "1");
  }
  function render() {
    charts.forEach(function (chart) { chart.destroy(); }); charts = [];
    const profile = own("providers")[0] || {};
    const offerings = own("offerings").filter(function (x) { return !x.deleted; });
    const bookings = own("bookings");
    const reviews = own("reviews");
    const views = own("views");
    const payouts = own("payouts");
    const completed = bookings.filter(function (b) { return Discovery.bookingStatus(b) === "completed"; });
    const earned = completed.reduce(function (sum, b) { return sum + b.total; }, 0);
    const requested = payouts.reduce(function (sum, p) { return sum + p.amount; }, 0);
    const current = offerings.find(function (x) { return x.id === editing; }) || {};
    const stats = [["Published", offerings.filter(function (x) { return x.published; }).length], ["Bookings", bookings.length], ["Pending", bookings.filter(function (b) { return Discovery.bookingStatus(b) === "pending"; }).length], ["Completed", completed.length], ["Demo revenue", Discovery.money(earned)], ["Average rating", reviews.length ? (reviews.reduce(function (sum, r) { return sum + r.rating; }, 0) / reviews.length).toFixed(1) + " / 5" : "No reviews"], ["Listing views", views.length]];
    root.innerHTML = '<section id="overview"><span class="eyebrow"><span></span> ECO-EXPLORER NETWORK</span><h1>Welcome, ' + e(user.alias) + '.</h1><p>Manage fictional experiences and bookings. No real approval, service, payment or payout occurs.</p><div class="journey-stats">' + stats.map(function (s) { return '<div class="journey-stat"><strong>' + s[1] + '</strong><span>' + s[0] + '</span></div>'; }).join("") + '</div><div class="module-panel"><h2>Recent bookings</h2>' + (bookings.slice().reverse().slice(0, 3).map(function (b) { return '<p>' + e(b.title) + ' · ' + Discovery.dateLabel(b.date) + ' · ' + e(Discovery.bookingStatus(b)) + '</p>'; }).join("") || '<p>No demo bookings yet.</p>') + '<h3>Recent reviews</h3>' + (reviews.slice().reverse().slice(0, 3).map(function (r) { return '<p>' + e(r.title) + ' · ' + Number(r.rating) + '/5 · ' + e(r.text) + '</p>'; }).join("") || '<p>No reviews yet.</p>') + '</div></section>' +
      '<section class="module-panel journey-section" id="profile"><h2>Provider registration &amp; settings</h2><p>Enter fictional business and contact details only. Approval is simulated immediately.</p><p>Status: <strong>' + e(profile.approval || "Not registered") + '</strong></p><form id="profile-form"><div class="provider-form-grid">' + input("organization", "Organization name", profile.organization, "text", "required maxlength=\"80\"") + '<label>Provider category<select name="category" required><option value="">Select category</option>' + ["Eco-lodge", "Tour company", "Conservation project"].map(function (v) { return option(v, profile.category); }).join("") + '</select></label>' + input("contact", "Fictional contact information", profile.contact, "text", 'required maxlength="100" placeholder="demo@example.invalid"') + input("destination", "Destination", profile.destination, "text", 'required maxlength="80"') + '</div>' + area("description", "Business description", profile.description, true) + area("practices", "Sustainability practices", profile.practices, true) + '<button class="button button-primary" type="submit">Save provider profile</button></form></section>' +
      '<section class="module-panel journey-section" id="experiences"><h2>Experience management</h2><p>Complete your provider profile before publishing. Dates and ratings are illustrative.</p><form id="experience-form"><h3>' + (editing ? "Edit experience" : "Add experience") + '</h3><div class="provider-form-grid">' + input("title", "Title", current.title, "text", 'required maxlength="100"') + input("destination", "Destination", current.destination, "text", 'required maxlength="80"') + input("country", "Country", current.country || "Sri Lanka", "text", 'required maxlength="80"') + '<label>Activity category<select name="category" required>' + categories.map(function (v) { return option(v, current.category); }).join("") + '</select></label>' + input("price", "Price per person (USD)", current.price, "number", 'required min="0" max="100000" step="0.01"') + input("duration", "Duration (hours)", current.duration, "number", 'required min="0.1" max="1000" step="0.1"') + input("capacity", "Maximum participants", current.maxParticipants, "number", 'required min="1" max="1000" step="1"') + input("sustainability", "Illustrative sustainability rating (0–5)", current.sustainability, "number", 'required min="0" max="5" step="0.1"') + input("impact", "Illustrative impact (kg CO₂e per person)", current.impact, "number", 'required min="0" max="100000" step="0.1"') + input("lat", "Latitude", current.lat, "number", 'required min="-90" max="90" step="any"') + input("lng", "Longitude", current.lng, "number", 'required min="-180" max="180" step="any"') + input("image", "Image URL (HTTPS, optional)", current.image && current.image.indexOf("https://") === 0 ? current.image : "", "url", 'maxlength="1000" placeholder="https://..."') + '</div>' + input("dates", "Available dates (comma-separated YYYY-MM-DD)", (current.dates || []).join(", "), "text", 'required placeholder="2027-01-15, 2027-01-20"') + area("description", "Description", current.description, true) + area("practices", "Environmental practices (one per line)", (current.practices || []).join("\n"), true) + area("accessibility", "Accessibility information", current.accessibility, true) + '<button class="button button-primary" type="submit">Save experience</button>' + (editing ? ' <button class="button button-outline" id="stop-edit" type="button">Cancel edit</button>' : "") + '</form><h3>Your experiences</h3>' + (offerings.map(function (x) { return '<div class="saved-item"><strong>' + e(x.title) + '</strong><span>' + e(x.destination) + ' · ' + (x.published ? "Published" : "Unpublished") + ' · ' + Discovery.money(x.price) + '</span><div class="saved-actions"><button type="button" data-edit="' + e(x.id) + '">Edit</button><button type="button" data-publish="' + e(x.id) + '">' + (x.published ? "Unpublish" : "Publish") + '</button><button type="button" data-delete="' + e(x.id) + '">Delete</button>' + (x.published ? '<a href="experience.html?id=' + encodeURIComponent(x.id) + '">View listing</a>' : "") + '</div></div>'; }).join("") || '<p>No experiences yet.</p>') + '</section>' +
      '<section class="module-panel journey-section" id="bookings"><h2>Booking management</h2><div class="journey-filters"><label>Search<input id="provider-search" type="search" value="' + e(search) + '" placeholder="Title, reference or location"></label><label>Status<select id="provider-filter"><option value="">All statuses</option>' + ["pending", "confirmed", "completed", "rejected", "cancelled"].map(function (v) { return option(v, filter); }).join("") + '</select></label></div><div id="provider-bookings"></div></section>' +
      '<section class="module-panel journey-section" id="analytics"><h2>Demonstration analytics</h2><p>Charts use locally stored demo records. Listing views count visits in this browser, not unique visitors.</p><div class="provider-charts">' + ["Monthly bookings", "Monthly revenue (USD)", "Popular experiences", "Booking status distribution", "Customer rating distribution", "Visitor engagement (monthly views)"].map(function (label, i) { return '<div><h3>' + label + '</h3><div class="provider-chart"><canvas id="chart-' + i + '" role="img" aria-label="' + label + '"></canvas></div></div>'; }).join("") + '</div><p id="chart-status" role="status"></p></section>' +
      '<section class="module-panel journey-section" id="payments"><h2>Simulated payments</h2><p>Completed demo earnings: ' + Discovery.money(earned) + ' · Pending booking payments: ' + Discovery.money(bookings.filter(function (b) { return ["pending", "confirmed"].includes(Discovery.bookingStatus(b)); }).reduce(function (sum, b) { return sum + b.total; }, 0)) + ' · Available for demo payout: ' + Discovery.money(Math.max(0, earned - requested)) + '</p><button class="button button-outline" type="button" id="payout"' + (earned <= requested ? " disabled" : "") + '>Request simulated payout</button><h3>Payment history</h3>' + (bookings.map(function (b) { return '<p>' + e(b.reference) + ' · ' + e(b.title) + ' · ' + Discovery.money(b.total) + ' · ' + e(Discovery.bookingStatus(b)) + ' · ' + e(b.status) + '</p>'; }).join("") || '<p>No simulated transactions.</p>') + '<h3>Payout requests</h3>' + (payouts.map(function (p) { return '<p>' + e(p.reference) + ' · ' + Discovery.money(p.amount) + ' · pending simulation</p>'; }).join("") || '<p>No payout requests.</p>') + '</section>' +
      '<section class="module-panel journey-section" id="reviews"><h2>Reviews &amp; feedback</h2>' + (reviews.map(function (r) { return '<div class="saved-item"><strong>' + e(r.title) + ' · ' + Number(r.rating) + '/5</strong><p>' + e(r.text) + '</p><form class="response-form" data-review="' + e(r.reference) + '">' + area("response", "Provider response (fictional)", r.response, true) + '<button class="button button-outline button-small" type="submit">Save response</button></form></div>'; }).join("") || '<p>No traveller-submitted reviews yet.</p>') + '</section>' +
      '<section class="module-panel journey-section" id="sustainability"><h2>Sustainability profile</h2><p>These are self-reported demonstration statements, not verified claims.</p><form id="sustainability-form">' + area("conservation", "Conservation initiatives", profile.conservation, false) + area("waste", "Waste management", profile.waste, false) + area("community", "Local community support", profile.community, false) + area("commitments", "Sustainability commitments", profile.commitments, false) + '<button class="button button-primary" type="submit">Save sustainability profile</button></form></section>';
    renderBookings(bookings);
    renderCharts(bookings, reviews, views);
  }
  function renderBookings(bookings) {
    const matching = bookings.filter(function (b) { return (!filter || Discovery.bookingStatus(b) === filter) && (b.title + " " + b.reference + " " + b.destination).toLowerCase().includes(search.toLowerCase()); });
    document.getElementById("provider-bookings").innerHTML = matching.map(function (b) {
      const status = Discovery.bookingStatus(b);
      const actions = status === "pending" ? ["confirmed", "rejected"] : status === "confirmed" ? ["completed", "cancelled"] : [];
      return '<div class="saved-item"><strong>' + e(b.title) + ' · ' + e(b.reference) + '</strong><span>' + Discovery.dateLabel(b.date) + ' · ' + e(b.destination) + ' · ' + e(status) + '</span><details><summary>Booking details</summary><p>Demo traveller: ' + e(b.alias) + ' · Participants: ' + Number(b.participants) + ' · Total: ' + Discovery.money(b.total) + '</p><p>Requirements: ' + e((b.requirements || []).join(", ") || "None") + '</p></details><div class="saved-actions">' + actions.map(function (action) { return '<button type="button" data-booking="' + e(b.reference) + '" data-status="' + action + '">' + ({ confirmed: "Accept", rejected: "Reject", completed: "Complete", cancelled: "Cancel" })[action] + '</button>'; }).join("") + '</div></div>';
    }).join("") || '<p>No matching bookings.</p>';
  }
  function renderCharts(bookings, reviews, views) {
    const months = [];
    for (let i = 5; i >= 0; i--) { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i); months.push(Discovery.localDate(d).slice(0, 7)); }
    const monthOf = function (x) { return (x.createdAt || x.date || "").slice(0, 7); };
    const statuses = ["pending", "confirmed", "completed", "rejected", "cancelled"];
    const names = Array.from(new Set(bookings.map(function (b) { return b.title; })));
    const datasets = [
      [months, months.map(function (m) { return bookings.filter(function (b) { return monthOf(b) === m; }).length; })],
      [months, months.map(function (m) { return bookings.filter(function (b) { return monthOf(b) === m && Discovery.bookingStatus(b) === "completed"; }).reduce(function (s, b) { return s + b.total; }, 0); })],
      [names, names.map(function (n) { return bookings.filter(function (b) { return b.title === n; }).length; })],
      [statuses, statuses.map(function (s) { return bookings.filter(function (b) { return Discovery.bookingStatus(b) === s; }).length; })],
      [["1", "2", "3", "4", "5"], [1, 2, 3, 4, 5].map(function (n) { return reviews.filter(function (r) { return r.rating === n; }).length; })],
      [months, months.map(function (m) { return views.filter(function (v) { return monthOf(v) === m; }).length; })]
    ];
    datasets.forEach(function (data, i) {
      const canvas = document.getElementById("chart-" + i);
      const summary = document.createElement("p");
      summary.className = "fine-print";
      summary.textContent = data[0].length ? data[0].map(function (label, index) { return label + ": " + data[1][index]; }).join(" · ") : "No demonstration data yet.";
      canvas.parentElement.insertAdjacentElement("afterend", summary);
      if (window.Chart) charts.push(new Chart(canvas, { type: i === 3 || i === 4 ? "doughnut" : "bar", data: { labels: data[0], datasets: [{ label: "Demo", data: data[1], backgroundColor: ["#388e3c", "#81a86d", "#d4a373", "#6b8c76", "#b3c9a8"] }] }, options: { maintainAspectRatio: false, plugins: { legend: { display: i === 3 || i === 4 } } } }));
    });
    if (!window.Chart) document.getElementById("chart-status").textContent = "Charts could not load. Text summaries remain available.";
  }
  function saveProfile(form, sustainability) {
    session();
    const records = Discovery.read("providers");
    let profile = records.find(function (x) { return x.providerAlias === user.alias; });
    if (!profile) {
      if (sustainability) throw new Error("Save your provider registration first.");
      profile = { providerAlias: user.alias }; records.push(profile);
    }
    const fields = sustainability ? ["conservation", "waste", "community", "commitments"] : ["organization", "category", "contact", "destination", "description", "practices"];
    fields.forEach(function (field) { profile[field] = form.elements.namedItem(field).value.trim(); });
    if (!sustainability && fields.some(function (field) { return !profile[field]; })) throw new Error("Complete all provider registration fields.");
    if (!sustainability) profile.approval = "Approved (simulation)";
    Discovery.write("providers", records);
  }
  function saveExperience(form) {
    session();
    const profile = own("providers")[0];
    if (!profile) throw new Error("Save your provider registration first.");
    const val = function (name) { return form.elements.namedItem(name).value.trim(); };
    const dates = val("dates").split(",").map(function (v) { return v.trim(); }).filter(Boolean);
    if (!dates.length || dates.some(function (d) { const date = new Date(d + "T00:00:00"); return !/^\d{4}-\d{2}-\d{2}$/.test(d) || isNaN(date.getTime()) || Discovery.localDate(date) !== d || d < Discovery.localDate(new Date()); })) throw new Error("Enter valid future or current dates in YYYY-MM-DD format.");
    const image = val("image");
    if (image && !/^https:\/\//i.test(image)) throw new Error("Use an HTTPS image URL or leave it empty.");
    const text = ["title", "destination", "country", "description", "practices", "accessibility"];
    if (text.some(function (name) { return !val(name); })) throw new Error("Complete all required fields.");
    const records = Discovery.read("offerings");
    let item = records.find(function (x) { return x.id === editing && x.providerAlias === user.alias && !x.deleted; });
    if (editing && !item) throw new Error("Experience no longer exists.");
    if (!item) {
      item = { id: Discovery.ref("exp", records.map(function (x) { return { reference: x.id }; })).toLowerCase(), providerAlias: user.alias, published: false, rating: 0, reviews: [], facilities: ["Demo meeting point", "Safety briefing"], itinerary: ["Meet your demonstration guide", "Enjoy the activity", "Return to the meeting point"], cancellation: "Demo cancellation only; no real service or refund is provided." };
      records.push(item);
    }
    Object.assign(item, { title: val("title"), destination: val("destination"), country: val("country"), category: val("category"), price: Number(val("price")), duration: Number(val("duration")), maxParticipants: Number(val("capacity")), sustainability: Number(val("sustainability")), impact: Number(val("impact")), lat: Number(val("lat")), lng: Number(val("lng")), image: image || "assets/images/nature-fallback.svg", gallery: [image || "assets/images/nature-fallback.svg"], dates: Array.from(new Set(dates)).sort(), description: val("description"), practices: val("practices").split("\n").map(function (v) { return v.trim(); }).filter(Boolean), accessibility: val("accessibility"), provider: profile.organization });
    Discovery.write("offerings", records); editing = "";
  }
  root.addEventListener("submit", function (event) {
    event.preventDefault();
    try {
      const form = event.target;
      if (form.id === "profile-form") saveProfile(form, false);
      else if (form.id === "sustainability-form") saveProfile(form, true);
      else if (form.id === "experience-form") saveExperience(form);
      else if (form.classList.contains("response-form")) {
        session(); const records = Discovery.read("reviews"); const review = records.find(function (x) { return x.reference === form.dataset.review && x.providerAlias === user.alias; });
        if (!review || !form.elements.response.value.trim()) throw new Error("Enter a response to an available review.");
        review.response = form.elements.response.value.trim(); Discovery.write("reviews", records);
      } else return;
      render(); ETCP.toast("Demo changes saved.");
    } catch (error) { report(error); }
  });
  root.addEventListener("input", function (event) { if (event.target.id === "provider-search") { search = event.target.value; renderBookings(own("bookings")); } });
  root.addEventListener("change", function (event) { if (event.target.id === "provider-filter") { filter = event.target.value; renderBookings(own("bookings")); } });
  root.addEventListener("click", async function (event) {
    const b = event.target.closest("button"); if (!b || b.type === "submit") return;
    try {
      if (b.id === "stop-edit") { editing = ""; render(); return; }
      if (b.dataset.edit) { editing = b.dataset.edit; render(); document.getElementById("experience-form").scrollIntoView(); return; }
      if (b.dataset.publish || b.dataset.delete) {
        const id = b.dataset.publish || b.dataset.delete;
        if (b.dataset.delete && !await ETCP.confirm({ title: "Delete experience?", message: "The listing will be removed from discovery. Existing booking snapshots remain available.", confirmLabel: "Delete" })) return;
        session(); const records = Discovery.read("offerings"); const item = records.find(function (x) { return x.id === id && x.providerAlias === user.alias && !x.deleted; });
        if (!item) throw new Error("Experience no longer exists.");
        if (b.dataset.delete) { item.deleted = true; item.published = false; if (editing === id) editing = ""; }
        else { if (!own("providers").length) throw new Error("Save your provider registration first."); item.published = !item.published; }
        Discovery.write("offerings", records);
      } else if (b.dataset.booking) {
        if (!await ETCP.confirm({ title: "Update demo booking?", message: "This changes the demonstration booking status only.", confirmLabel: "Update" })) return;
        session(); const records = Discovery.read("bookings"); const booking = records.find(function (x) { return x.reference === b.dataset.booking && x.providerAlias === user.alias; });
        const state = booking && Discovery.bookingStatus(booking);
        if (!booking || !(state === "pending" && ["confirmed", "rejected"].includes(b.dataset.status) || state === "confirmed" && ["completed", "cancelled"].includes(b.dataset.status))) throw new Error("Booking status has changed; refresh the dashboard.");
        booking.bookingStatus = b.dataset.status; Discovery.write("bookings", records);
      } else if (b.id === "payout") {
        if (!await ETCP.confirm({ title: "Request demo payout?", message: "No money is transferred. This creates a pending demonstration request.", confirmLabel: "Request payout" })) return;
        session(); const earned = own("bookings").filter(function (x) { return Discovery.bookingStatus(x) === "completed"; }).reduce(function (s, x) { return s + x.total; }, 0); const payouts = Discovery.read("payouts"); const requested = payouts.filter(function (x) { return x.providerAlias === user.alias; }).reduce(function (s, x) { return s + x.amount; }, 0);
        if (earned <= requested) throw new Error("No demo earnings are available for payout.");
        payouts.push({ reference: Discovery.ref("PAYOUT", payouts), providerAlias: user.alias, amount: earned - requested, createdAt: new Date().toISOString() }); Discovery.write("payouts", payouts);
      } else return;
      render(); ETCP.toast("Demo changes saved.");
    } catch (error) { report(error); }
  });
  try { seed(); document.getElementById("dashboard-alias").textContent = user.alias; content.hidden = false; render(); } catch (error) { report(error); content.hidden = false; root.textContent = "Unable to load provider data. Check browser storage and try again."; }
}());
