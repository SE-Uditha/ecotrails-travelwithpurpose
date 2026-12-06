(function () {
  "use strict";
  const root = document.getElementById("confirmation-content");
  try {
    const user = Discovery.user();
    const reference = new URLSearchParams(location.search).get("ref");
    const booking = user && Discovery.read("bookings").find(function (entry) { return entry.alias === user.alias && entry.reference === reference; });
    if (!booking) {
      root.innerHTML = '<div class="module-panel empty-state"><h1>Confirmation unavailable</h1><p>Sign in as the traveller who made this demo booking, or visit your bookings.</p><a class="button button-primary" href="traveller-dashboard.html#bookings">View my bookings</a></div>';
      return;
    }
    const created = new Date(booking.createdAt).toLocaleString();
    const bookingState = Discovery.bookingStatus(booking);
    const text = ["ETCP DEMONSTRATION BOOKING", "No real reservation or payment was made.", "Reference: " + booking.reference, "Experience: " + booking.title, "Location: " + booking.destination + ", " + booking.country, "Activity date: " + Discovery.dateLabel(booking.date), "Participants: " + booking.participants, "Demo alias: " + booking.alias, "Additional requirements: " + (Array.isArray(booking.requirements) && booking.requirements.length ? booking.requirements.join(", ") : "None"), "Booking date: " + created, "Booking status: " + bookingState, "Payment method: " + booking.payment, "Payment status: " + booking.status, "Total: " + Discovery.money(booking.total) + " USD"].join("\n");
    root.innerHTML = '<div class="confirmation-card module-panel"><span class="confirmation-icon"><i class="fa-solid fa-check" aria-hidden="true"></i></span><span class="eyebrow"><span></span> DEMONSTRATION COMPLETE</span><h1>Your demo booking is confirmed.</h1><p>No real reservation or payment has been made.</p><div class="confirmation-details"><div class="summary-row"><span>Reference</span><strong>' + Discovery.escape(booking.reference) + '</strong></div><div class="summary-row"><span>Experience</span><strong>' + Discovery.escape(booking.title) + '</strong></div><div class="summary-row"><span>Location</span><strong>' + Discovery.escape(booking.destination + ", " + booking.country) + '</strong></div><div class="summary-row"><span>Activity date</span><strong>' + Discovery.dateLabel(booking.date) + '</strong></div><div class="summary-row"><span>Participants</span><strong>' + booking.participants + '</strong></div><div class="summary-row"><span>Booked on</span><strong>' + Discovery.escape(created) + '</strong></div><div class="summary-row"><span>Payment</span><strong>' + Discovery.escape(booking.status) + '</strong></div><div class="summary-row summary-total"><span>Total (USD)</span><strong>' + Discovery.money(booking.total) + '</strong></div></div><div class="confirmation-actions"><a class="button button-primary" href="traveller-dashboard.html#bookings">View my bookings</a><button type="button" class="button button-outline" id="download">Download confirmation</button><button type="button" class="button button-outline" id="print">Print</button><a class="button button-outline" href="discover.html">Continue exploring</a></div></div>';
    root.querySelector("h1").textContent = "Demo booking: " + bookingState + ".";
    ETCP.bookingProgress(root, 3);
    const statusRow = document.createElement("div");
    statusRow.className = "summary-row";
    const statusLabel = document.createElement("span");
    statusLabel.textContent = "Booking status";
    const statusValue = document.createElement("strong");
    statusValue.textContent = bookingState;
    statusRow.append(statusLabel, statusValue);
    root.querySelector(".confirmation-details").prepend(statusRow);
    document.getElementById("download").addEventListener("click", function () {
      const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = booking.reference + ".txt";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    });
    document.getElementById("print").addEventListener("click", function () { window.print(); });
  } catch (error) {
    root.innerHTML = '<div class="module-panel"><h1>Unable to load confirmation</h1><p>Check your browser storage settings and try again.</p></div>';
    console.error(error);
  }
}());
