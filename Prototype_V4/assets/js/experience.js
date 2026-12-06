(function () {
  "use strict";
  const root = document.getElementById("experience-content");
  const item = Discovery.experience(new URLSearchParams(location.search).get("id"));
  if (!item) {
    root.innerHTML = '<div class="module-panel empty-state"><h1>Experience not found</h1><p>Choose an experience from the discovery hub.</p><a class="button button-primary" href="discover.html">Explore experiences</a></div>';
    return;
  }
  try {
    const traveller = Discovery.user();
    if (traveller) {
      const recent = Discovery.read("recent").filter(function (entry) { return entry.alias !== traveller.alias || entry.id !== item.id; });
      recent.push({ alias: traveller.alias, id: item.id });
      const own = recent.filter(function (entry) { return entry.alias === traveller.alias; }).slice(-8);
      Discovery.write("recent", recent.filter(function (entry) { return entry.alias !== traveller.alias; }).concat(own));
    }
    if (item.providerAlias) {
      const views = Discovery.read("views");
      views.push({ providerAlias: item.providerAlias, id: item.id, date: Discovery.localDate(new Date()) });
      Discovery.write("views", views);
    }
    const submitted = Discovery.read("reviews").filter(function (review) { return review.id === item.id; });
    item.reviews = item.reviews.concat(submitted.map(function (review) { return { author: review.alias, rating: review.rating, text: review.text, response: review.response }; }));
  } catch (error) { Discovery.storageError(error); }
  document.title = item.title + " | ETCP";
  const list = function (values) { return values.map(function (value) { return "<li>" + Discovery.escape(value) + "</li>"; }).join(""); };
  root.innerHTML = '<div class="module-heading"><span class="eyebrow"><span></span> ' + Discovery.escape(item.category.toUpperCase()) + ' · DEMONSTRATION</span><h1>' + Discovery.escape(item.title) + '</h1><p><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ' + Discovery.escape(item.destination) + ', ' + Discovery.escape(item.country) + ' &nbsp; · &nbsp; <i class="fa-solid fa-star" aria-hidden="true"></i> ' + item.rating.toFixed(1) + ' sample rating</p></div>' +
    '<div class="gallery"><div class="gallery-main">' + Discovery.image(item.image, "Photograph for " + item.destination, 'id="gallery-main"') + '</div><div class="gallery-thumbs' + (item.gallery.length === 2 ? ' gallery-two' : '') + '">' + item.gallery.map(function (src, index) { return '<button type="button" class="gallery-thumb" data-index="' + index + '" aria-label="Show gallery image ' + (index + 1) + '" aria-pressed="' + (index === 0) + '">' + Discovery.image(src, "", 'loading="lazy"') + '</button>'; }).join("") + '</div></div>' +
    '<div class="detail-layout"><div><section class="module-panel"><h2>About this experience</h2><p>' + Discovery.escape(item.description) + ' This listing and provider are fictional and for demonstration only. Destination photographs illustrate the area, not necessarily the activity. International and provider-supplied images may be illustrative.</p><div class="detail-facts"><span><i class="fa-regular fa-clock" aria-hidden="true"></i> ' + item.duration + ' hours</span><span><i class="fa-solid fa-users" aria-hidden="true"></i> Up to ' + item.maxParticipants + ' participants</span><span><i class="fa-solid fa-leaf" aria-hidden="true"></i> ' + item.sustainability.toFixed(1) + ' / 5 sustainability</span></div><h3>Sample provider</h3><p><strong>' + Discovery.escape(item.provider) + '</strong> · Fictional provider, ' + Discovery.escape(item.country) + '</p><h3>Accessibility</h3><p>' + Discovery.escape(item.accessibility) + '</p></section>' +
    '<section class="module-panel"><h2>Travel with care</h2><p>These illustrative practices and ratings are not independently verified.</p><ul>' + list(item.practices) + '</ul><h3>Estimated environmental impact</h3><p>Approximately <strong>' + item.impact.toFixed(1) + ' kg CO₂e per person</strong> for the activity. This fictional estimate is not measured and excludes travel to the destination.</p><h3>Facilities</h3><ul>' + list(item.facilities) + '</ul></section>' +
    '<section class="module-panel"><h2>Sample itinerary</h2><ol>' + list(item.itinerary) + '</ol><h3>Cancellation information</h3><p>' + Discovery.escape(item.cancellation) + '</p></section>' +
    '<section class="module-panel" id="experience-reviews"><h2>Traveller reviews</h2><p>Fictional demonstration reviews, not real customer feedback.</p>' + item.reviews.map(function (review) { return '<blockquote class="demo-review"><strong>' + Discovery.escape(review.author) + '</strong> · ' + Number(review.rating) + ' / 5<p>' + Discovery.escape(review.text) + '</p>' + (review.response ? '<p><strong>Provider response:</strong> ' + Discovery.escape(review.response) + '</p>' : '') + '</blockquote>'; }).join("") + '</section>' +
    '<section class="module-panel"><h2>Location</h2><p>Approximate location for demonstration only.</p><div id="map" class="map" aria-label="Interactive map of the approximate experience location"></div><p id="map-status" role="status"></p><a class="text-link" target="_blank" rel="noopener noreferrer" href="https://www.openstreetmap.org/?mlat=' + item.lat + '&amp;mlon=' + item.lng + '#map=10/' + item.lat + '/' + item.lng + '">View location on OpenStreetMap <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a></section></div>' +
    '<aside><div class="module-panel booking-aside"><span class="price-large">' + Discovery.money(item.price) + '</span> <span class="muted">/ person · USD</span><p>' + item.duration + ' hours · max ' + item.maxParticipants + ' participants</p><h3>Sample available dates</h3><p>' + item.dates.slice(0, 4).map(Discovery.dateLabel).join(" · ") + ' and more</p><a class="button button-primary button-full" href="booking.html?id=' + item.id + '">Book now (demo) <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a><button type="button" class="button button-outline button-full" id="wishlist">Add to wishlist</button><button type="button" class="button button-outline button-full" id="share">Share experience</button><div id="share-box" hidden><label for="share-url">Copy this link</label><input id="share-url" readonly></div><a class="text-link" href="discover.html?category=' + encodeURIComponent(item.category) + '&amp;exclude=' + item.id + '">Discover similar <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a><p class="fine-print">No real reservations or payments are made.</p></div></aside></div>';
  const aside = root.querySelector(".booking-aside");
  const itineraryLink = document.createElement("a");
  itineraryLink.className = "text-link itinerary-link";
  itineraryLink.href = "voyager.html?add=" + encodeURIComponent(item.id);
  itineraryLink.textContent = "Add to itinerary →";
  aside.appendChild(itineraryLink);
  ETCP.setupImages();
  root.querySelectorAll(".gallery-thumb").forEach(function (button) {
    button.addEventListener("click", function () {
      const main = document.getElementById("gallery-main");
      main.dataset.fallbackApplied = "";
      main.src = item.gallery[Number(button.dataset.index)];
      main.alt = "Photograph for " + item.destination + ", image " + (Number(button.dataset.index) + 1);
      root.querySelectorAll(".gallery-thumb").forEach(function (thumb) { thumb.setAttribute("aria-pressed", String(thumb === button)); });
    });
  });
  const wishButton = document.getElementById("wishlist");
  function updateWish() {
    const current = Discovery.user();
    const saved = current && Discovery.read("wishlist").some(function (entry) { return entry.alias === current.alias && entry.id === item.id; });
    wishButton.textContent = saved ? "Remove from wishlist" : "Add to wishlist";
    wishButton.setAttribute("aria-pressed", String(Boolean(saved)));
  }
  try { updateWish(); } catch (error) { Discovery.storageError(error); }
  wishButton.addEventListener("click", function () {
    try {
      const current = Discovery.user();
      if (!current) { location.href = "login.html?role=traveller&return=" + encodeURIComponent("experience.html?id=" + item.id); return; }
      let entries = Discovery.read("wishlist");
      const saved = entries.some(function (entry) { return entry.alias === current.alias && entry.id === item.id; });
      if (saved) entries = entries.filter(function (entry) { return entry.alias !== current.alias || entry.id !== item.id; });
      else entries.push({ alias: current.alias, id: item.id });
      Discovery.write("wishlist", entries);
      updateWish();
      ETCP.toast(saved ? "Removed from your demo wishlist." : "Added to your demo wishlist.");
    } catch (error) { Discovery.storageError(error); }
  });
  document.getElementById("share").addEventListener("click", function () {
    const box = document.getElementById("share-box");
    const input = document.getElementById("share-url");
    box.hidden = false;
    input.value = location.href;
    input.focus();
    input.select();
    ETCP.toast("The link is selected and ready to copy.");
  });
  if (window.L) {
    const map = L.map("map").setView([item.lat, item.lng], 10);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).on("tileerror", function () {
      document.getElementById("map-status").textContent = "Some map tiles could not be loaded. Use the OpenStreetMap link below.";
    }).addTo(map);
    L.marker([item.lat, item.lng]).addTo(map).bindPopup(Discovery.escape(item.destination) + " (approximate)");
  } else {
    document.getElementById("map-status").textContent = "The map could not be loaded. Use the OpenStreetMap link below.";
  }
}());
