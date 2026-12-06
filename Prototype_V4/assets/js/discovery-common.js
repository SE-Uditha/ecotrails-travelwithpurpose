(function () {
  "use strict";
  const keys = { bookings: "etcp.v4.discovery.bookings", wishlist: "etcp.v4.discovery.wishlist", subscriptions: "etcp.v4.discovery.subscriptions", drafts: "etcp.v4.discovery.drafts", reviews: "etcp.v4.journeys.reviews", itineraries: "etcp.v4.voyager.itineraries", interests: "etcp.v4.journeys.interests", recent: "etcp.v4.journeys.recent", providers: "etcp.v4.een.providers", offerings: "etcp.v4.een.offerings", views: "etcp.v4.een.views", payouts: "etcp.v4.een.payouts" };
  function read(key) {
    const value = localStorage.getItem(keys[key]);
    if (!value) return [];
    const data = JSON.parse(value);
    if (!Array.isArray(data)) throw new Error("Stored demonstration data is invalid.");
    return data;
  }
  function write(key, value) { localStorage.setItem(keys[key], JSON.stringify(value)); }
  function escape(value) {
    return String(value).replace(/[&<>"']/g, function (char) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]; });
  }
  function money(value) { return "$" + Number(value).toFixed(2); }
  function experience(id) { return DiscoveryData.experiences.find(function (item) { return item.id === id; }); }
  function user() {
    const current = ETCP.currentUser();
    return current && current.role === "traveller" ? current : null;
  }
  function requireTraveller(container, returnTo) {
    const current = ETCP.currentUser();
    if (current && current.role === "traveller") return current;
    container.innerHTML = '<div class="module-panel"><h2>Traveller sign in required</h2><p>' + (current ? "You are signed in as a provider. Switch to a traveller demo account to continue." : "Sign in with a traveller demo account to continue.") + '</p><a class="button button-primary" href="login.html?role=traveller&amp;return=' + encodeURIComponent(returnTo) + '">Sign in as a traveller</a></div>';
    return null;
  }
  function image(src, alt, extra) {
    return '<img src="' + escape(src) + '" alt="' + escape(alt) + '" data-fallback="assets/images/nature-fallback.svg" ' + (extra || "") + '>';
  }
  function ref(prefix, existing) {
    let value;
    do { value = prefix + "-" + Date.now().toString(36).toUpperCase() + "-" + Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, "0"); }
    while (existing.some(function (item) { return item.reference === value; }));
    return value;
  }
  function dateLabel(date) {
    const parts = date.split("-").map(Number);
    return new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(new Date(parts[0], parts[1] - 1, parts[2]));
  }
  function localDate(date) {
    return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
  }
  function bookingStatus(booking) {
    const status = booking.bookingStatus || "confirmed";
    if (status === "confirmed" && booking.date < localDate(new Date())) return "completed";
    return status;
  }
  function seedTraveller(alias) {
    if (alias !== "traveller" || localStorage.getItem("etcp.v4.journeys.seeded.traveller")) return;
    const bookings = read("bookings");
    const past = new Date();
    past.setDate(past.getDate() - 10);
    const future = new Date();
    future.setDate(future.getDate() + 14);
    [["ETCP-DEMO-COMPLETED", "ella-trail", past, "completed"], ["ETCP-DEMO-UPCOMING", "sinharaja-birds", future, "confirmed"]].forEach(function (seed) {
      if (bookings.some(function (entry) { return entry.reference === seed[0]; })) return;
      const item = experience(seed[1]);
      bookings.push({ reference: seed[0], alias: alias, id: item.id, title: item.title, destination: item.destination, country: item.country, date: localDate(seed[2]), participants: 1, requirements: [], price: item.price, total: item.price, payment: "Demo card", status: "Simulated payment successful", bookingStatus: seed[3], createdAt: past.toISOString(), seeded: true });
    });
    write("bookings", bookings);
    const wishlist = read("wishlist");
    if (!wishlist.some(function (entry) { return entry.alias === alias && entry.id === "knuckles-hike"; })) {
      wishlist.push({ alias: alias, id: "knuckles-hike", seeded: true });
      write("wishlist", wishlist);
    }
    localStorage.setItem("etcp.v4.journeys.seeded.traveller", "1");
  }
  function storageError(error) {
    console.error("ETCP demonstration storage error:", error);
    ETCP.toast("Unable to access demonstration data. Check your browser storage settings.", "error");
  }
  try {
    read("offerings").filter(function (item) { return item.published && !item.deleted; }).forEach(function (item) {
      DiscoveryData.experiences.push(item);
    });
    const reviews = read("reviews");
    DiscoveryData.experiences.forEach(function (item) {
      const ratings = reviews.filter(function (review) { return review.id === item.id; });
      if (ratings.length) item.rating = ratings.reduce(function (sum, review) { return sum + Number(review.rating); }, 0) / ratings.length;
    });
  } catch (error) {
    storageError(error);
  }
  window.Discovery = { read: read, write: write, escape: escape, money: money, experience: experience, user: user, requireTraveller: requireTraveller, image: image, ref: ref, dateLabel: dateLabel, localDate: localDate, bookingStatus: bookingStatus, seedTraveller: seedTraveller, storageError: storageError };
}());
