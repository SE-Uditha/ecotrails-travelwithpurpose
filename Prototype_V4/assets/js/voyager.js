(function () {
  "use strict";
  const root = document.getElementById("voyager-content");
  const e = Discovery.escape;
  const factors = { walking: 0, cycling: 0, "public transport": 0.06, "private vehicle": 0.17 };
  let user;
  let selected = "";
  let map;
  let markers;
  let route;
  let destinationFilter = "";
  let categoryFilter = "";
  const pendingId = new URLSearchParams(location.search).get("add");
  try {
    user = Discovery.requireTraveller(root, pendingId ? "voyager.html?add=" + pendingId : "voyager.html");
    if (!user) return;
    Discovery.seedTraveller(user.alias);
  } catch (error) {
    root.textContent = "Unable to access demonstration data. Check your browser storage settings.";
    console.error(error);
    return;
  }
  function trips() { return Discovery.read("itineraries").filter(function (trip) { return trip.alias === user.alias; }); }
  function current() { return trips().find(function (trip) { return trip.reference === selected; }); }
  function save(trip) {
    const active = Discovery.user();
    if (!active || active.alias !== user.alias) throw new Error("Your session changed. Sign in again.");
    const all = Discovery.read("itineraries");
    const index = all.findIndex(function (entry) { return entry.reference === trip.reference && entry.alias === user.alias; });
    if (index < 0) all.push(trip); else all[index] = trip;
    Discovery.write("itineraries", all);
  }
  function report(error) { console.error(error); ETCP.toast(error.message || "Unable to save itinerary.", "error"); }
  function activityExperience(entry) {
    const item = Discovery.experience(entry.id);
    if (item) return item;
    const booking = entry.bookingRef && Discovery.read("bookings").find(function (record) { return record.alias === user.alias && record.reference === entry.bookingRef && record.id === entry.id; });
    if (!booking) return null;
    if (Number.isFinite(booking.lat) && Number.isFinite(booking.lng)) return booking;
    return Discovery.read("offerings").find(function (offering) { return offering.id === entry.id; }) || null;
  }
  function distance(a, b) {
    const radians = Math.PI / 180;
    const dLat = (b.lat - a.lat) * radians, dLng = (b.lng - a.lng) * radians;
    const v = Math.min(1, Math.max(0, Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * radians) * Math.cos(b.lat * radians) * Math.sin(dLng / 2) ** 2));
    return 6371 * 2 * Math.atan2(Math.sqrt(v), Math.sqrt(1 - v));
  }
  function metrics(trip) {
    const items = trip.activities.map(activityExperience).filter(Boolean);
    let km = 0;
    for (let i = 1; i < items.length; i += 1) km += distance(items[i - 1], items[i]);
    return { km: km, carbon: km * factors[trip.transport], budget: items.reduce(function (sum, item) { return sum + item.price; }, 0), points: items };
  }
  function add(id, bookingRef, bookingDate) {
    try {
      const trip = current();
      const item = activityExperience({ id: id, bookingRef: bookingRef });
      if (!trip) { ETCP.toast("Create or select an itinerary first.", "error"); return; }
      if (!item) { ETCP.toast("That experience is unavailable.", "error"); return; }
      if (trip.activities.some(function (entry) { return entry.id === id; })) { ETCP.toast("This experience is already in your itinerary.", "error"); return; }
      if (bookingDate && (bookingDate < trip.start || bookingDate > trip.end)) { ETCP.toast("The booking date is outside this itinerary's travel dates.", "error"); return; }
      trip.activities.push({ id: id, date: bookingDate || trip.start, bookingRef: bookingRef || "" });
      save(trip);
      render();
      ETCP.toast("Experience added to your itinerary.");
    } catch (error) { report(error); }
  }
  function render() {
    if (map) { map.remove(); map = null; markers = null; route = null; }
    const all = trips();
    const trip = current();
    const bookings = Discovery.read("bookings").filter(function (entry) { return entry.alias === user.alias && !["cancelled", "rejected"].includes(Discovery.bookingStatus(entry)); });
    const destinations = Array.from(new Set(DiscoveryData.experiences.map(function (item) { return item.destination; }))).sort();
    const categories = Array.from(new Set(DiscoveryData.experiences.map(function (item) { return item.category; }))).sort();
    const option = function (value, label, chosen) { return '<option value="' + e(value) + '"' + (value === chosen ? " selected" : "") + '>' + e(label) + '</option>'; };
    root.innerHTML = '<div class="voyager-layout"><div><section class="module-panel"><h2>Itinerary details</h2><label>Choose an itinerary<select id="trip-select"><option value="">Create a new itinerary</option>' + all.map(function (entry) { return option(entry.reference, entry.name, selected); }).join("") + '</select></label><form id="trip-form"><label>Itinerary name<input name="name" maxlength="80" required value="' + e(trip ? trip.name : "") + '" placeholder="e.g. Hill country escape"></label><label>Destination<input name="destination" maxlength="80" required value="' + e(trip ? trip.destination : "") + '" placeholder="e.g. Sri Lanka"></label><div class="filter-pair"><label>Start date<input name="start" type="date" required value="' + (trip ? trip.start : "") + '"></label><label>End date<input name="end" type="date" required value="' + (trip ? trip.end : "") + '"></label></div><label>Travel method<select name="transport">' + Object.keys(factors).map(function (method) { return option(method, method.charAt(0).toUpperCase() + method.slice(1), trip ? trip.transport : "walking"); }).join("") + '</select></label><p class="fine-print">Use fictional names and do not enter personal information.</p><p id="trip-error" class="field-error" role="alert"></p><button class="button button-primary" type="submit">' + (trip ? "Save itinerary details" : "Create itinerary") + '</button>' + (trip ? ' <button class="button button-outline" id="delete-trip" type="button">Delete itinerary</button>' : "") + '</form></section>' +
      (trip ? '<section class="module-panel voyager-section"><h2>Activities</h2><p>Select an experience or add a booked activity. Choose its day and use the arrows to reorder. Changes are saved automatically.</p><label>Experience<select id="add-experience"><option value="">Choose an experience</option>' + DiscoveryData.experiences.map(function (item) { return option(item.id, item.title + " · " + item.destination, pendingId); }).join("") + '</select></label><button class="button button-outline" type="button" id="add-activity">Add experience</button><label class="spaced-label">Add a booking<select id="add-booking"><option value="">Choose a booking</option>' + bookings.map(function (booking) { return option(booking.reference, booking.title + " · " + Discovery.dateLabel(booking.date), ""); }).join("") + '</select></label><button class="button button-outline" type="button" id="add-booked">Add booked experience</button><div id="activities">' + (trip.activities.length ? trip.activities.map(function (entry, index) {
        const item = activityExperience(entry);
        return '<div class="itinerary-item"><div><strong>' + e(item ? item.title : "Unavailable experience") + '</strong><span>' + e(item ? item.destination : entry.id) + (entry.bookingRef ? " · booked (demo)" : " · suggested") + '</span><label>Activity day<input type="date" min="' + trip.start + '" max="' + trip.end + '" value="' + entry.date + '" data-day="' + index + '"></label></div><div class="item-actions"><button type="button" data-move="' + index + '" data-direction="-1" aria-label="Move activity up"' + (index === 0 ? " disabled" : "") + '>↑</button><button type="button" data-move="' + index + '" data-direction="1" aria-label="Move activity down"' + (index === trip.activities.length - 1 ? " disabled" : "") + '>↓</button><button type="button" data-remove="' + index + '">Remove</button></div></div>';
      }).join("") : '<p>No activities yet. Add one from the list or map.</p>') + '</div></section><section class="module-panel voyager-section" id="itinerary-summary"></section>' : "") + '</div><div><section class="module-panel"><h2>Explore the map</h2><div class="filter-pair"><label>Destination<select id="map-destination"><option value="">All destinations</option>' + destinations.map(function (value) { return option(value, value, destinationFilter); }).join("") + '</select></label><label>Activity<select id="map-category"><option value="">All activities</option>' + categories.map(function (value) { return option(value, value, categoryFilter); }).join("") + '</select></label></div><p class="fine-print">Green markers are booked; blue markers are suggestions. Locations are approximate.</p><div id="voyager-map" class="map" aria-label="Interactive destination map"></div><p id="voyager-map-status" role="status"></p><p class="fine-print">If the map is unavailable, choose activities using the list in the itinerary panel.</p></section></div></div>';
    document.getElementById("voyager-map").previousElementSibling.textContent = "Map legend: green = booked, orange = saved to wishlist, blue = suggested. Booked takes priority over saved. Locations are approximate.";
    document.getElementById("trip-select").addEventListener("change", function (event) { selected = event.target.value; render(); });
    document.getElementById("trip-form").addEventListener("submit", function (event) {
      event.preventDefault();
      const f = event.currentTarget;
      const error = document.getElementById("trip-error");
      if (!f.elements.name.value.trim() || !f.elements.destination.value.trim() || !f.elements.start.value || !f.elements.end.value || f.elements.start.value > f.elements.end.value) { error.textContent = "Enter a name, destination and valid travel dates in order."; return; }
      try {
        const existing = current();
        if (existing && existing.activities.some(function (entry) { return entry.date < f.elements.start.value || entry.date > f.elements.end.value; })) { error.textContent = "Move activities within the new date range before changing dates."; return; }
        const record = existing || { reference: Discovery.ref("TRIP", Discovery.read("itineraries")), alias: user.alias, activities: [] };
        Object.assign(record, { name: f.elements.name.value.trim(), destination: f.elements.destination.value.trim(), start: f.elements.start.value, end: f.elements.end.value, transport: f.elements.transport.value });
        save(record); selected = record.reference; render(); ETCP.toast("Itinerary saved.");
      } catch (exception) { report(exception); }
    });
    const deleteButton = document.getElementById("delete-trip");
    if (deleteButton) deleteButton.addEventListener("click", async function () {
      if (!await ETCP.confirm({ title: "Delete itinerary?", message: "This removes the saved itinerary, not your bookings.", confirmLabel: "Delete" })) return;
      try {
        if (!Discovery.user() || Discovery.user().alias !== user.alias) throw new Error("Your session changed. Sign in again.");
        Discovery.write("itineraries", Discovery.read("itineraries").filter(function (entry) { return entry.reference !== selected || entry.alias !== user.alias; }));
        selected = ""; render(); ETCP.toast("Itinerary deleted.");
      } catch (error) { report(error); }
    });
    if (trip) {
      document.getElementById("add-activity").addEventListener("click", function () { add(document.getElementById("add-experience").value); });
      document.getElementById("add-booked").addEventListener("click", function () {
        const booking = bookings.find(function (entry) { return entry.reference === document.getElementById("add-booking").value; });
        if (!booking) { ETCP.toast("Choose a booking first.", "error"); return; }
        add(booking.id, booking.reference, booking.date);
      });
      root.querySelectorAll("[data-day]").forEach(function (input) { input.addEventListener("change", function () {
        if (!input.validity.valid || !input.value) { ETCP.toast("Choose a day within your travel dates.", "error"); input.value = trip.activities[Number(input.dataset.day)].date; return; }
        try { const latest = current(); latest.activities[Number(input.dataset.day)].date = input.value; save(latest); render(); } catch (error) { report(error); }
      }); });
      root.querySelectorAll("[data-move], [data-remove]").forEach(function (button) { button.addEventListener("click", function () {
        try {
          const latest = current();
          if (button.hasAttribute("data-remove")) latest.activities.splice(Number(button.dataset.remove), 1);
          else {
            const index = Number(button.dataset.move), target = index + Number(button.dataset.direction);
            if (target < 0 || target >= latest.activities.length) return;
            const item = latest.activities.splice(index, 1)[0]; latest.activities.splice(target, 0, item);
          }
          save(latest); render();
        } catch (error) { report(error); }
      }); });
      const metric = metrics(trip);
      document.getElementById("itinerary-summary").innerHTML = '<h2>Itinerary summary</h2><p>' + e(trip.name) + ' · ' + e(trip.destination) + '<br>' + Discovery.dateLabel(trip.start) + ' – ' + Discovery.dateLabel(trip.end) + '</p><div class="summary-row"><span>Experiences</span><strong>' + trip.activities.length + '</strong></div><div class="summary-row"><span>Estimated budget (one person)</span><strong>' + Discovery.money(metric.budget) + '</strong></div><div class="summary-row"><span>Estimated straight-line distance</span><strong>' + metric.km.toFixed(1) + ' km</strong></div><div class="summary-row"><span>Estimated travel emissions</span><strong>' + metric.carbon.toFixed(2) + ' kg CO₂e</strong></div><p class="fine-print">Educational estimates only, not verified carbon assessments or road navigation. We sum straight-line distances between activities in the displayed order. Factors in kg CO₂e per person-km: walking 0, cycling 0, public transport 0.06, private vehicle 0.17. These illustrative factors exclude accommodation and travel to the first location.</p><p>' + (trip.transport === "private vehicle" ? "Consider public transport, cycling or walking where practical." : "Consider local transport and walking where practical; follow local guidance.") + '</p><button class="button button-outline" id="print-itinerary" type="button">Print itinerary</button>';
      const comparison = document.createElement("div");
      comparison.innerHTML = '<h3>Compare travel methods</h3><p class="fine-print">Illustrative emissions for the same straight-line distance, per person:</p><ul>' + Object.keys(factors).map(function (method) { return '<li>' + e(method.charAt(0).toUpperCase() + method.slice(1)) + ': ' + (metric.km * factors[method]).toFixed(2) + ' kg CO₂e</li>'; }).join("") + '</ul>';
      document.getElementById("print-itinerary").before(comparison);
      document.getElementById("print-itinerary").addEventListener("click", function () { window.print(); });
    }
    document.getElementById("map-destination").addEventListener("change", function (event) { destinationFilter = event.target.value; updateMap(bookings); });
    document.getElementById("map-category").addEventListener("change", function (event) { categoryFilter = event.target.value; updateMap(bookings); });
    if (window.L) {
      map = L.map("voyager-map").setView([7.4, 80.7], 7);
      markers = L.layerGroup().addTo(map);
      route = L.layerGroup().addTo(map);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).on("tileerror", function () { document.getElementById("voyager-map-status").textContent = "Some map tiles could not be loaded. Use the activity list instead."; }).addTo(map);
      updateMap(bookings);
    } else document.getElementById("voyager-map-status").textContent = "The map could not be loaded. You can still add activities from the list.";
  }
  function updateMap(bookings) {
    if (!markers) return;
    markers.clearLayers(); route.clearLayers();
    const saved = Discovery.read("wishlist").filter(function (entry) { return entry.alias === user.alias; }).map(function (entry) { return entry.id; });
    DiscoveryData.experiences.filter(function (item) { return (!destinationFilter || item.destination === destinationFilter) && (!categoryFilter || item.category === categoryFilter); }).forEach(function (item) {
      const booked = bookings.some(function (entry) { return entry.id === item.id; });
      const markerState = booked ? "Booked" : (saved.includes(item.id) ? "Saved to wishlist" : "Suggested");
      const popup = document.createElement("div");
      const title = document.createElement("strong"); title.textContent = item.title;
      const description = document.createElement("p"); description.textContent = markerState + " · " + item.destination + " · " + item.category + " · " + Discovery.money(item.price) + " · Sustainability " + item.sustainability + "/5";
      const link = document.createElement("a"); link.href = "experience.html?id=" + encodeURIComponent(item.id); link.textContent = "View details";
      const button = document.createElement("button"); button.type = "button"; button.textContent = "Add to itinerary"; button.addEventListener("click", function () { add(item.id); });
      popup.append(title, description, link, document.createElement("br"), button);
      L.circleMarker([item.lat, item.lng], { radius: 8, color: booked ? "#1b5e20" : (saved.includes(item.id) ? "#ae5200" : "#3168a8"), fillOpacity: 0.8 }).bindPopup(popup).addTo(markers);
    });
    const trip = current();
    if (trip) {
      const points = metrics(trip).points.map(function (item) { return [item.lat, item.lng]; });
      if (points.length > 1) L.polyline(points, { color: "#1b5e20", dashArray: "6 8" }).addTo(route);
    }
  }
  try { render(); } catch (error) { root.textContent = "Unable to load itineraries. Check your browser storage settings."; console.error(error); }
}());
