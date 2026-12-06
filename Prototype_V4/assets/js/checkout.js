(function () {
  "use strict";
  const root = document.getElementById("checkout-content");
  try {
    const user = Discovery.requireTraveller(root, "checkout.html");
    if (!user) return;
    const draft = Discovery.read("drafts").find(function (entry) { return entry.alias === user.alias; });
    const rawItem = draft && Discovery.experience(draft.id);
    const item = rawItem && Object.assign({}, rawItem, { title: Discovery.escape(rawItem.title), destination: Discovery.escape(rawItem.destination), country: Discovery.escape(rawItem.country) });
    if (!draft || !item || !item.dates.includes(draft.date) || draft.date < Discovery.localDate(new Date()) || !Number.isInteger(draft.participants) || draft.participants < 1 || draft.participants > item.maxParticipants) {
      root.innerHTML = '<div class="module-panel empty-state"><h1>No valid booking in progress</h1><p>Start again and select an available date and participant count.</p><a class="button button-primary" href="discover.html">Explore experiences</a></div>';
      return;
    }
    const total = item.price * draft.participants;
    root.innerHTML = '<div class="module-heading"><span class="eyebrow"><span></span> STEP 2 OF 2 · DEMO CHECKOUT</span><h1>Review and confirm.</h1><p>This is a simulation. No payment is processed and no real booking is created.</p></div><div class="detail-layout"><form id="checkout-form" class="module-panel" novalidate><h2>Traveller information</h2><p>Demo alias: <strong>' + Discovery.escape(user.alias) + '</strong></p><p class="fine-print">No personal information is required. Do not enter real card details anywhere in this prototype.</p><fieldset class="payment-options"><legend>Choose a simulated payment method</legend><label><input type="radio" name="payment" value="Demo card" required> Demo card (no card details)</label><label><input type="radio" name="payment" value="Demo wallet"> Demo wallet</label><label><input type="radio" name="payment" value="Demo bank transfer"> Demo bank transfer</label></fieldset><label class="checkbox-label"><input type="checkbox" id="terms"> I understand this is a demonstration: no real payment, reservation, cancellation or refund will be processed.</label><p id="checkout-error" class="field-error" role="alert"></p><button type="submit" class="button button-primary">Simulate payment &amp; confirm <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button></form><aside class="module-panel summary-panel"><h2>Booking summary</h2><h3>' + item.title + '</h3><p>' + item.destination + ', ' + item.country + '<br>' + Discovery.dateLabel(draft.date) + ' · ' + draft.participants + ' participant(s)</p><p><strong>Additional requirements:</strong> ' + (Array.isArray(draft.requirements) && draft.requirements.length ? Discovery.escape(draft.requirements.join(", ")) : 'None') + '</p><div class="summary-row"><span>' + Discovery.money(item.price) + ' × ' + draft.participants + '</span><strong>' + Discovery.money(total) + '</strong></div><div class="summary-row"><span>Demo fees</span><strong>$0.00</strong></div><div class="summary-row summary-total"><span>Total (USD)</span><strong>' + Discovery.money(total) + '</strong></div><a class="text-link" href="booking.html?id=' + item.id + '">Edit booking</a></aside></div>';
    ETCP.bookingProgress(root, 2);
    root.querySelector(".module-heading .eyebrow").textContent = "STEP 2 OF 3 · DEMO CHECKOUT";
    const form = document.getElementById("checkout-form");
    const preference = ETCPPreferences.get(user).payment;
    const preferredMethod = Array.from(form.querySelectorAll('input[name="payment"]')).find(function (input) { return input.value === preference; });
    if (preferredMethod) preferredMethod.checked = true;
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const error = document.getElementById("checkout-error");
      const selected = form.querySelector('input[name="payment"]:checked');
      if (!selected) { error.textContent = "Please select a simulated payment method."; form.querySelector('input[name="payment"]').focus(); return; }
      if (!document.getElementById("terms").checked) { error.textContent = "Please accept the demonstration terms."; document.getElementById("terms").focus(); return; }
      try {
        const current = Discovery.user();
        if (!current || current.alias !== user.alias) { error.textContent = "Your demo session changed. Sign in again before confirming."; return; }
        const bookings = Discovery.read("bookings");
        const currentDraft = Discovery.read("drafts").find(function (entry) { return entry.alias === user.alias; });
        const sameDraft = currentDraft && currentDraft.reference === draft.reference && currentDraft.id === draft.id && currentDraft.date === draft.date && currentDraft.participants === draft.participants && JSON.stringify(currentDraft.requirements) === JSON.stringify(draft.requirements);
        if (!sameDraft && !bookings.some(function (booking) { return booking.reference === draft.reference && booking.alias === user.alias; })) { error.textContent = "This booking was changed in another tab. Please start checkout again."; return; }
        if (!bookings.some(function (booking) { return booking.reference === draft.reference; })) {
          bookings.push({ reference: draft.reference, alias: user.alias, id: rawItem.id, title: rawItem.title, destination: rawItem.destination, country: rawItem.country, date: draft.date, participants: draft.participants, requirements: draft.requirements, price: rawItem.price, total: total, payment: selected.value, status: "Simulated payment successful", bookingStatus: rawItem.providerAlias ? "pending" : "confirmed", providerAlias: rawItem.providerAlias || "", sustainability: rawItem.sustainability, impact: rawItem.impact, lat: rawItem.lat, lng: rawItem.lng, createdAt: new Date().toISOString() });
          Discovery.write("bookings", bookings);
        }
        Discovery.write("drafts", Discovery.read("drafts").filter(function (entry) { return entry.reference !== draft.reference; }));
        location.href = "confirmation.html?ref=" + encodeURIComponent(draft.reference);
      } catch (exception) { error.textContent = "Could not save your demo booking. Check browser storage and try again."; console.error(exception); }
    });
  } catch (error) {
    root.innerHTML = '<div class="module-panel"><h1>Unable to load checkout</h1><p>Check your browser storage settings and try again.</p></div>';
    console.error(error);
  }
}());
