(function () {
  "use strict";
  const profileKey = "etcp.v4.settings.profiles";
  const categories = ["Wildlife watching", "Hiking", "Birdwatching", "Conservation volunteering", "Eco-lodges", "Cultural experiences", "Nature photography"];
  const methods = ["Demo card", "Demo wallet", "Demo bank transfer"];
  const esc = Discovery.escape;
  let user;
  let image = "";
  let readingImage = false;
  let imageVersion = 0;
  try { user = ETCP.currentUser(); } catch (error) { report(error); }
  function report(error) { console.error(error); ETCP.toast(error.message || "Unable to access settings.", "error"); }
  function requireSession() {
    const active = ETCP.currentUser();
    if (!user || !active || active.alias !== user.alias || active.role !== user.role) throw new Error("Your session changed. Sign in again.");
  }
  function readProfiles() {
    const records = JSON.parse(localStorage.getItem(profileKey) || "[]");
    if (!Array.isArray(records)) throw new Error("Profile data is invalid.");
    return records;
  }
  function syncDisplay() {
    const s = ETCPDisplay.get();
    document.getElementById("theme").value = s.theme;
    document.getElementById("language-select").value = s.language;
    ["contrast", "motion", "underline"].forEach(function (name) { document.getElementById(name).checked = s[name]; });
    document.getElementById("font-size").textContent = s.font + "%";
    document.getElementById("font-decrease").disabled = s.font <= 80;
    document.getElementById("font-increase").disabled = s.font >= 130;
  }
  function updateDisplay(values) {
    try { ETCPDisplay.save(values); syncDisplay(); return true; } catch (error) { report(error); syncDisplay(); return false; }
  }
  document.getElementById("theme").addEventListener("change", function (event) { updateDisplay({ theme: event.target.value }); });
  document.getElementById("language-select").addEventListener("change", function (event) { updateDisplay({ language: event.target.value }); });
  ["contrast", "motion", "underline"].forEach(function (name) { document.getElementById(name).addEventListener("change", function (event) { const values = {}; values[name] = event.target.checked; updateDisplay(values); }); });
  document.getElementById("font-decrease").addEventListener("click", function () { updateDisplay({ font: Math.max(80, ETCPDisplay.get().font - 10) }); });
  document.getElementById("font-increase").addEventListener("click", function () { updateDisplay({ font: Math.min(130, ETCPDisplay.get().font + 10) }); });
  document.getElementById("reset-accessibility").addEventListener("click", function () { if (updateDisplay({ font: 100, contrast: false, motion: false, underline: false })) ETCP.toast("Accessibility settings reset."); });
  syncDisplay();
  function renderAccount() {
    const access = document.getElementById("profile-access");
    if (!user) {
      access.innerHTML = '<p>Sign in with a demo alias to manage a fictional profile.</p><a class="button button-outline" href="login.html">Sign in</a>';
      ["notification-content", "payment-content", "subscription-content"].forEach(function (id) { document.getElementById(id).innerHTML = '<p>Sign in to manage these demo settings.</p>'; });
      return;
    }
    const profile = readProfiles().find(function (entry) { return entry.alias === user.alias && entry.role === user.role; }) || {};
    const form = document.getElementById("profile-form");
    form.hidden = false;
    ["fullName", "email", "country", "interests"].forEach(function (name) { form.elements.namedItem(name).value = profile[name] || ""; });
    const interests = user.role === "traveller" && Discovery.read("interests").find(function (entry) { return entry.alias === user.alias; });
    const selected = interests ? interests.categories : (profile.activities || []);
    document.getElementById("profile-activities").innerHTML = categories.map(function (category) { return '<label><input type="checkbox" name="activity" value="' + esc(category) + '"' + (selected.includes(category) ? " checked" : "") + '> ' + esc(category) + '</label>'; }).join("");
    image = profile.image || "";
    document.getElementById("profile-preview").src = image || "assets/images/nature-fallback.svg";
    const prefs = ETCPPreferences.get(user);
    document.getElementById("notification-content").innerHTML = '<form id="notification-form"><div class="interest-grid">' + [["booking", "Booking notifications"], ["subscription", "Subscription notifications"], ["promotional", "Promotional notifications"]].map(function (entry) { return '<label><input name="' + entry[0] + '" type="checkbox"' + (prefs[entry[0]] ? " checked" : "") + '> ' + entry[1] + '</label>'; }).join("") + '</div><button type="submit" class="button button-primary">Save preferences</button></form><div class="settings-options"><button type="button" class="button button-outline button-small" data-notification="booking">Test booking notification</button><button type="button" class="button button-outline button-small" data-notification="subscription">Test subscription notification</button><button type="button" class="button button-outline button-small" data-notification="promotional">Test promotional notification</button></div><p id="notification-result" role="status"></p>';
    document.getElementById("payment-content").innerHTML = '<form id="payment-form"><label>Default simulated method<select name="method"><option value="">No default</option>' + methods.map(function (method) { return '<option value="' + esc(method) + '"' + (prefs.payment === method ? " selected" : "") + '>' + esc(method) + '</option>'; }).join("") + '</select></label><button class="button button-primary" type="submit">Save preferences</button></form>';
    renderSubscriptions();
  }
  function renderSubscriptions() {
    const root = document.getElementById("subscription-content");
    if (user.role !== "traveller") { root.innerHTML = '<p>Demo passes are available to traveller accounts.</p><a class="text-link" href="eco-passes.html">Compare Eco-Passes →</a>'; return; }
    const passes = Discovery.read("subscriptions").filter(function (entry) { return entry.alias === user.alias; });
    root.innerHTML = (passes.length ? passes.slice().reverse().map(function (pass) {
      const plan = DiscoveryData.plans.find(function (p) { return p.id === pass.planId; });
      if (!plan) return '<p>Stored plan unavailable.</p>';
      const active = pass.status === "active" && new Date(pass.expiresAt).getTime() > Date.now();
      const state = pass.status === "cancelled" ? "cancelled" : (active ? "active" : "expired");
      return '<div class="saved-item"><strong>' + esc(plan.name) + ' · ' + state + '</strong><span>Started ' + esc(new Date(pass.startedAt).toLocaleDateString()) + ' · expires ' + esc(new Date(pass.expiresAt).toLocaleDateString()) + '</span><p>Eligible: ' + esc(plan.categories.join(", ")) + '</p><button class="button button-outline button-small" type="button" data-pass="' + esc(pass.reference) + '" data-action="' + (active ? "cancel" : "renew") + '">' + (active ? "Cancel demo pass" : "Renew demo pass") + '</button></div>';
    }).join("") : '<p>No demo subscriptions yet.</p>') + '<a class="text-link" href="eco-passes.html">Compare Eco-Passes →</a>';
  }
  document.getElementById("profile-image").addEventListener("change", function (event) {
    const file = event.target.files[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 300 * 1024) { document.getElementById("profile-error").textContent = "Choose a PNG, JPEG or WebP image no larger than 300 KB."; event.target.value = ""; return; }
    readingImage = true;
    const version = ++imageVersion;
    const reader = new FileReader();
    reader.onload = function () { if (version !== imageVersion) return; image = reader.result; document.getElementById("profile-preview").src = image; readingImage = false; document.getElementById("profile-error").textContent = ""; };
    reader.onerror = function () { if (version !== imageVersion) return; readingImage = false; document.getElementById("profile-error").textContent = "Unable to read the image. Try another file."; };
    reader.readAsDataURL(file);
  });
  document.getElementById("remove-image").addEventListener("click", function () { imageVersion += 1; readingImage = false; image = ""; document.getElementById("profile-image").value = ""; document.getElementById("profile-preview").src = "assets/images/nature-fallback.svg"; });
  document.getElementById("profile-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const form = event.currentTarget;
    const email = form.elements.email.value.trim();
    const error = document.getElementById("profile-error");
    if (readingImage) { error.textContent = "Wait for the image preview before saving."; return; }
    if (email && (!form.elements.email.validity.valid || !/^[^@\s]+@[^@\s]+\.invalid$/i.test(email))) { error.textContent = "Use a fictional email ending in .invalid, or leave it blank."; return; }
    try {
      requireSession();
      const records = readProfiles();
      const profile = { alias: user.alias, role: user.role, fullName: form.elements.fullName.value.trim(), email: email, country: form.elements.country.value.trim(), interests: form.elements.interests.value.trim(), activities: Array.from(form.querySelectorAll('input[name="activity"]:checked'), function (input) { return input.value; }), image: image };
      const index = records.findIndex(function (entry) { return entry.alias === user.alias && entry.role === user.role; });
      if (index < 0) records.push(profile); else records[index] = profile;
      if (user.role === "traveller") {
        const interests = Discovery.read("interests").filter(function (entry) { return entry.alias !== user.alias; });
        interests.push({ alias: user.alias, categories: profile.activities });
        Discovery.write("interests", interests);
      }
      localStorage.setItem(profileKey, JSON.stringify(records)); error.textContent = ""; ETCP.toast("Fictional profile saved.");
    } catch (exception) { report(exception); }
  });
  document.addEventListener("submit", function (event) {
    if (!["notification-form", "payment-form"].includes(event.target.id)) return;
    event.preventDefault();
    try {
      requireSession();
      if (event.target.id === "notification-form") {
        const form = event.target;
        ETCPPreferences.save(user, { booking: form.elements.booking.checked, subscription: form.elements.subscription.checked, promotional: form.elements.promotional.checked });
      } else {
        const method = event.target.elements.method.value;
        if (method && !methods.includes(method)) throw new Error("Choose a valid demonstration payment method.");
        ETCPPreferences.save(user, { payment: method });
      }
      ETCP.toast("Demo preferences saved.");
    } catch (error) { report(error); }
  });
  document.addEventListener("click", async function (event) {
    const button = event.target.closest("button"); if (!button) return;
    try {
      if (button.dataset.notification) {
        requireSession();
        const enabled = ETCPPreferences.get(user)[button.dataset.notification];
        document.getElementById("notification-result").textContent = enabled ? "Optional demo notification displayed." : "This optional notification is disabled.";
        ETCPPreferences.notify(button.dataset.notification, "Optional demo " + button.dataset.notification + " notification.");
      } else if (button.dataset.pass) {
        requireSession();
        const action = button.dataset.action;
        if (!await ETCP.confirm({ title: action === "cancel" ? "Cancel demo pass?" : "Renew demo pass?", message: "This changes demonstration data only. No money or real service is involved.", confirmLabel: action === "cancel" ? "Cancel pass" : "Renew pass" })) return;
        requireSession();
        const entries = Discovery.read("subscriptions");
        const pass = entries.find(function (entry) { return entry.alias === user.alias && entry.reference === button.dataset.pass; });
        if (!pass) throw new Error("This demo pass is unavailable.");
        const active = pass.status === "active" && new Date(pass.expiresAt).getTime() > Date.now();
        if (action === "cancel") {
          if (!active) throw new Error("This pass is no longer active.");
          pass.status = "cancelled"; pass.cancelledAt = new Date().toISOString();
        } else {
          if (entries.some(function (entry) { return entry.alias === user.alias && entry.status === "active" && new Date(entry.expiresAt).getTime() > Date.now(); })) throw new Error("Cancel the active demo pass before renewing.");
          const plan = DiscoveryData.plans.find(function (entry) { return entry.id === pass.planId; });
          if (!plan) throw new Error("This demo plan is unavailable.");
          const now = new Date();
          entries.push({ reference: Discovery.ref("PASS", entries), alias: user.alias, planId: plan.id, status: "active", startedAt: now.toISOString(), expiresAt: new Date(now.getTime() + plan.days * 86400000).toISOString() });
        }
        Discovery.write("subscriptions", entries); renderSubscriptions(); ETCP.toast("Demo subscription updated."); ETCPPreferences.notify("subscription", "Optional demo notification: your pass was updated.");
      }
    } catch (error) { report(error); }
  });
  document.getElementById("export-data").addEventListener("click", function () {
    try {
      requireSession();
      const output = { version: 1, exportedAt: new Date().toISOString(), account: { alias: user.alias, role: user.role }, displayPreferences: ETCPDisplay.get(), preferences: ETCPPreferences.get(user), profile: readProfiles().find(function (entry) { return entry.alias === user.alias && entry.role === user.role; }) || null, data: {} };
      ["bookings", "wishlist", "subscriptions", "drafts", "reviews", "itineraries", "interests", "recent", "providers", "offerings", "views", "payouts"].forEach(function (key) { output.data[key] = Discovery.read(key).filter(function (entry) { return user.role === "provider" ? entry.providerAlias === user.alias : entry.alias === user.alias; }); });
      const url = URL.createObjectURL(new Blob([JSON.stringify(output, null, 2)], { type: "application/json" }));
      const link = document.createElement("a"); link.href = url; link.download = "etcp-demo-" + user.alias + ".json"; document.body.appendChild(link); link.click(); link.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 1000); ETCP.toast("Demo data export prepared.");
    } catch (error) { report(error); }
  });
  document.getElementById("reset-data").addEventListener("click", async function () {
    if (!await ETCP.confirm({ title: "Reset all ETCP demo data?", message: "This removes all current demo accounts, settings, listings and activities on this browser and origin, and signs you out. Downloads and unrelated storage are not removed.", confirmLabel: "Reset demo data" })) return;
    try {
      ["etcp.v4.demo.aliases", "etcp.v4.demo.session", "etcp.v4.discovery.bookings", "etcp.v4.discovery.wishlist", "etcp.v4.discovery.subscriptions", "etcp.v4.discovery.drafts", "etcp.v4.discovery.filters", "etcp.v4.journeys.reviews", "etcp.v4.journeys.interests", "etcp.v4.journeys.recent", "etcp.v4.journeys.seeded.traveller", "etcp.v4.voyager.itineraries", "etcp.v4.een.providers", "etcp.v4.een.offerings", "etcp.v4.een.views", "etcp.v4.een.payouts", "etcp.v4.een.seeded.provider", "etcp.v4.settings.profiles", "etcp.v4.settings.accounts", "etcp.v4.settings.display"].forEach(function (key) { localStorage.removeItem(key); });
      location.href = "index.html";
    } catch (error) { report(error); }
  });
  try { renderAccount(); } catch (error) { report(error); document.getElementById("profile-access").textContent = "Unable to load account settings. Check browser storage."; }
}());
