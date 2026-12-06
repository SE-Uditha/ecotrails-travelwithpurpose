(function () {
  "use strict";
  const root = document.getElementById("booking-content");
  const rawItem = Discovery.experience(new URLSearchParams(location.search).get("id"));
  const item = rawItem && Object.assign({}, rawItem, { title: Discovery.escape(rawItem.title), destination: Discovery.escape(rawItem.destination), country: Discovery.escape(rawItem.country) });
  if (!item) {
    root.innerHTML = '<div class="module-panel empty-state"><h1>Experience not found</h1><a class="button button-primary" href="discover.html">Explore experiences</a></div>';
    return;
  }
  try {
    const user = Discovery.requireTraveller(root, "booking.html?id=" + item.id);
    if (!user) return;
    item.dates = item.dates.filter(function (date) { return date >= Discovery.localDate(new Date()); });
    root.innerHTML = '<div class="module-heading"><span class="eyebrow"><span></span> STEP 1 OF 2 · DEMO BOOKING</span><h1>Plan your experience.</h1><p>No real reservation or payment will be made.</p></div><div class="detail-layout"><form id="booking-form" class="module-panel" novalidate><h2>Your selections</h2><label>Available date<select id="booking-date" required><option value="">Choose a date</option>' + item.dates.map(function (date) { return '<option value="' + date + '">' + Discovery.dateLabel(date) + '</option>'; }).join("") + '</select></label><label>Participants<input id="participants" type="number" min="1" max="' + item.maxParticipants + '" step="1" value="1" required></label><fieldset class="payment-options"><legend>Additional requirements (optional)</legend><label><input type="checkbox" name="requirements" value="Equipment rental"> Equipment rental</label><label><input type="checkbox" name="requirements" value="Vegetarian meal if offered"> Vegetarian meal if offered</label><label><input type="checkbox" name="requirements" value="Quiet group preference"> Quiet group preference</label></fieldset><p class="fine-print">Options are illustrative and do not affect the price. Availability and capacity are not live.</p><p id="booking-error" class="field-error" role="alert"></p><button class="button button-primary" type="submit">Continue to demo checkout <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button></form><aside class="module-panel summary-panel"><h2>Booking summary</h2><h3>' + item.title + '</h3><p>' + item.destination + ', ' + item.country + '</p><div class="summary-row"><span>Price per person</span><strong>' + Discovery.money(item.price) + '</strong></div><div class="summary-row"><span>Participants</span><strong id="summary-count">1</strong></div><div class="summary-row summary-total"><span>Estimated total</span><strong id="summary-total">' + Discovery.money(item.price) + '</strong></div><p class="fine-print">USD · No fees or real charges.</p></aside></div>';
    const form = document.getElementById("booking-form");
    form.querySelector(".fine-print").textContent = "Choose fictional options only. Options do not affect the price; availability and capacity are not live.";
    const participants = document.getElementById("participants");
    const error = document.getElementById("booking-error");
    function validCount() { return participants.validity.valid && Number.isInteger(Number(participants.value)) && Number(participants.value) >= 1 && Number(participants.value) <= item.maxParticipants; }
    participants.addEventListener("input", function () {
      document.getElementById("summary-count").textContent = validCount() ? participants.value : "—";
      document.getElementById("summary-total").textContent = validCount() ? Discovery.money(item.price * Number(participants.value)) : "—";
    });
    form.addEventListener("input", function () { error.textContent = ""; });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const date = document.getElementById("booking-date");
      if (!item.dates.includes(date.value)) { error.textContent = "Please select an available date."; date.focus(); return; }
      if (!validCount()) { error.textContent = "Choose a whole number between 1 and " + item.maxParticipants + " participants."; participants.focus(); return; }
      const requirements = Array.from(form.querySelectorAll('input[name="requirements"]:checked'), function (input) { return input.value; });
      try {
        const current = Discovery.user();
        if (!current || current.alias !== user.alias) { error.textContent = "Your demo session changed. Sign in again before continuing."; return; }
        const drafts = Discovery.read("drafts").filter(function (draft) { return draft.alias !== user.alias; });
        const reference = Discovery.ref("ETCP", Discovery.read("bookings").concat(drafts));
        drafts.push({ alias: user.alias, id: item.id, date: date.value, participants: Number(participants.value), requirements: requirements, reference: reference });
        Discovery.write("drafts", drafts);
        location.href = "checkout.html";
      } catch (exception) { error.textContent = "Could not save your demo booking. Check browser storage and try again."; console.error(exception); }
    });
  } catch (error) {
    root.innerHTML = '<div class="module-panel"><h1>Unable to load booking</h1><p>Check your browser storage settings and try again.</p></div>';
    console.error(error);
  }
}());
