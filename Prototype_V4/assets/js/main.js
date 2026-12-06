(function () {
  "use strict";
  const current = document.querySelector('.navigation a[href="index.html"]');
  if (current) current.setAttribute("aria-current", "page");
  const form = document.getElementById("search-form");
  const cards = Array.from(document.querySelectorAll(".experience-card[data-destination]"));
  const status = document.getElementById("search-status");
  const empty = document.getElementById("search-empty");

  function search(scroll) {
    const destination = form.elements.destination.value;
    const activity = form.elements.activity.value;
    let count = 0;
    cards.forEach(function (card) {
      const matches = (!destination || card.dataset.destination === destination) && (!activity || card.dataset.activity === activity);
      card.hidden = !matches;
      if (matches) count += 1;
    });
    empty.hidden = count !== 0;
    status.textContent = "Showing " + count + " demonstration experience" + (count === 1 ? "" : "s") + (form.elements.date.value ? ". Date selected; availability is not checked." : ".");
    if (scroll) {
      status.focus({ preventScroll: true });
      status.scrollIntoView({ behavior: "auto", block: "start" });
    }
  }
  form.addEventListener("submit", function (event) { event.preventDefault(); search(true); });
  document.querySelectorAll("[data-destination-filter], [data-activity-filter]").forEach(function (button) {
    button.addEventListener("click", function () {
      form.elements.destination.value = button.dataset.destinationFilter || "";
      form.elements.activity.value = button.dataset.activityFilter || "";
      form.elements.date.value = "";
      search(true);
    });
  });
  document.getElementById("clear-search").addEventListener("click", function () { form.reset(); search(false); });

  const newsletter = document.getElementById("newsletter-form");
  const email = document.getElementById("newsletter-email");
  const newsletterError = document.getElementById("newsletter-error");
  const newsletterStatus = document.getElementById("newsletter-status");
  email.addEventListener("input", function () {
    newsletterError.textContent = "";
    newsletterStatus.textContent = "";
    email.removeAttribute("aria-invalid");
  });
  newsletter.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!email.value.trim() || !email.validity.valid) {
      newsletterError.textContent = "Please enter a valid email address.";
      email.setAttribute("aria-invalid", "true");
      email.focus();
      return;
    }
    newsletterError.textContent = "";
    email.removeAttribute("aria-invalid");
    newsletterStatus.textContent = "Simulation complete! No subscription was created and no email was saved or sent.";
    newsletter.reset();
    ETCP.toast("Newsletter subscription simulated.");
  });
}());
