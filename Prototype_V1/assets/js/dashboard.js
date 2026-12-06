(function () {
  "use strict";
  const requiredRole = document.body.dataset.dashboardRole;
  const access = document.getElementById("dashboard-access");
  const content = document.getElementById("dashboard-content");
  try {
    const user = ETCP.currentUser();
    if (user && user.role === requiredRole) {
      document.getElementById("dashboard-alias").textContent = user.alias;
      content.hidden = false;
      if (requiredRole === "traveller") renderTraveller(user);
    } else {
      access.hidden = false;
      if (user) document.getElementById("access-message").textContent = "You are signed in as a " + user.role + ". Sign in with a " + requiredRole + " demo account to view this dashboard.";
    }
  } catch (error) {
    content.hidden = true;
    access.hidden = false;
    document.getElementById("access-message").textContent = "Unable to access browser storage. Check your browser settings and try again.";
  }

  function renderTraveller(user) {
    const bookings = Discovery.read("bookings").filter(function (entry) { return entry.alias === user.alias; }).reverse();
    const wishlist = Discovery.read("wishlist").filter(function (entry) { return entry.alias === user.alias; });
    const subscriptions = Discovery.read("subscriptions").filter(function (entry) { return entry.alias === user.alias; }).reverse();
    document.getElementById("booking-list").innerHTML = bookings.length ? bookings.map(function (entry) {
      return '<div class="saved-item"><strong>' + Discovery.escape(entry.title) + '</strong><span>' + Discovery.dateLabel(entry.date) + ' · ' + entry.participants + ' participant(s) · ' + Discovery.money(entry.total) + '</span><a class="text-link" href="confirmation.html?ref=' + encodeURIComponent(entry.reference) + '">View confirmation</a></div>';
    }).join("") : '<p>No demo bookings yet. Find an experience to get started.</p>';
    document.getElementById("subscription-list").innerHTML = subscriptions.length ? subscriptions.map(function (entry) {
      const plan = DiscoveryData.plans.find(function (item) { return item.id === entry.planId; });
      const state = entry.status === "cancelled" ? "Cancelled" : (new Date(entry.expiresAt).getTime() <= Date.now() ? "Expired" : "Active");
      return '<div class="saved-item"><strong>' + (plan ? plan.name : "Demo pass") + ' · ' + state + '</strong><span>Expires ' + new Date(entry.expiresAt).toLocaleDateString() + '</span></div>';
    }).join("") : '<p>No demo passes yet. Compare the available plans.</p>';
    const wishlistRoot = document.getElementById("wishlist-list");
    const items = wishlist.map(function (entry) { return Discovery.experience(entry.id); }).filter(Boolean);
    wishlistRoot.innerHTML = items.length ? items.map(function (item) { return '<div class="saved-item"><strong>' + item.title + '</strong><span>' + item.destination + ', ' + item.country + '</span><a class="text-link" href="experience.html?id=' + item.id + '">View experience</a> <button class="inline-button remove-wish" type="button" data-id="' + item.id + '">Remove</button></div>'; }).join("") : '<p>Your demo wishlist is empty. Save an experience from its details page.</p><a class="text-link" href="discover.html">Discover experiences</a>';
    wishlistRoot.querySelectorAll(".remove-wish").forEach(function (button) {
      button.addEventListener("click", function () {
        try {
          const current = Discovery.user();
          if (!current || current.alias !== user.alias) { ETCP.toast("Your demo session changed. Sign in again.", "error"); return; }
          Discovery.write("wishlist", Discovery.read("wishlist").filter(function (entry) { return entry.alias !== user.alias || entry.id !== button.dataset.id; }));
          renderTraveller(user);
          ETCP.toast("Removed from your demo wishlist.");
        } catch (error) { Discovery.storageError(error); }
      });
    });
  }
}());
