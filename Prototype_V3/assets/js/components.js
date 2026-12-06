(function () {
  "use strict";

  const USERS_KEY = "etcp.v3.demo.aliases";
  const SESSION_KEY = "etcp.v3.demo.session";
  const demoUsers = [
    { alias: "traveller", role: "traveller" },
    { alias: "provider", role: "provider" }
  ];

  function readUsers() {
    const stored = localStorage.getItem(USERS_KEY);
    if (!stored) return [];
    const users = JSON.parse(stored);
    if (!Array.isArray(users)) throw new Error("Account data is invalid.");
    return users;
  }

  function currentUser() {
    const stored = localStorage.getItem(SESSION_KEY);
    if (!stored) return null;
    const session = JSON.parse(stored);
    return demoUsers.concat(readUsers()).find(function (user) {
      return user.alias === session.alias && user.role === session.role;
    }) || null;
  }

  function toast(message, type) {
    const root = document.querySelector("[data-notifications]");
    if (!root) return;
    const item = document.createElement("div");
    item.className = "toast" + (type === "error" ? " toast-error" : "");
    item.setAttribute("role", type === "error" ? "alert" : "status");
    const icon = document.createElement("i");
    icon.className = type === "error" ? "fa-solid fa-circle-exclamation" : "fa-solid fa-circle-check";
    icon.setAttribute("aria-hidden", "true");
    const text = document.createElement("span");
    text.textContent = message;
    const close = document.createElement("button");
    close.type = "button";
    close.className = "toast-close";
    close.setAttribute("aria-label", "Dismiss notification");
    close.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i>';
    close.addEventListener("click", function () { item.remove(); });
    item.append(icon, text, close);
    root.appendChild(item);
    window.setTimeout(function () { item.remove(); }, 6000);
  }

  function modal(options) {
    const root = document.querySelector("[data-dialog-root]");
    if (!root) throw new Error("Dialog container is missing.");
    const dialog = document.createElement("dialog");
    dialog.className = "dialog";
    const title = document.createElement("h2");
    title.id = "dialog-title";
    title.textContent = options.title;
    const description = document.createElement("p");
    description.id = "dialog-description";
    description.textContent = options.message;
    dialog.setAttribute("aria-labelledby", title.id);
    dialog.setAttribute("aria-describedby", description.id);
    const actions = document.createElement("div");
    actions.className = "dialog-actions";
    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.className = "button button-outline";
    cancel.textContent = options.cancelLabel || "Cancel";
    const confirm = document.createElement("button");
    confirm.type = "button";
    confirm.className = "button button-primary";
    confirm.textContent = options.confirmLabel || "Confirm";
    cancel.addEventListener("click", function () { dialog.close("cancel"); });
    confirm.addEventListener("click", function () { dialog.close("confirm"); });
    actions.append(cancel, confirm);
    dialog.append(title, description, actions);
    root.appendChild(dialog);
    return new Promise(function (resolve) {
      dialog.addEventListener("close", function () {
        const result = dialog.returnValue === "confirm";
        dialog.remove();
        resolve(result);
      }, { once: true });
      dialog.showModal();
      cancel.focus();
    });
  }

  // Available to future dashboard pages without coupling the component to a role.
  function createSidebar(label, items) {
    const sidebar = document.createElement("nav");
    sidebar.className = "sidebar";
    sidebar.setAttribute("aria-label", label);
    const list = document.createElement("ul");
    items.forEach(function (item) {
      const li = document.createElement("li");
      const link = document.createElement("a");
      link.href = item.href;
      link.textContent = item.label;
      if (item.current) link.setAttribute("aria-current", "page");
      li.appendChild(link);
      list.appendChild(li);
    });
    sidebar.appendChild(list);
    return sidebar;
  }

  function renderHeader() {
    const root = document.querySelector("[data-site-header]");
    if (!root) return;
    root.innerHTML = '<header class="site-header"><div class="container header-inner">' +
      '<a class="brand" href="index.html" aria-label="ETCP home"><span class="brand-icon"><i class="fa-solid fa-leaf" aria-hidden="true"></i></span><span class="brand-name">ETCP<small>TRAVEL WITH PURPOSE</small></span></a>' +
      '<button class="menu-toggle" type="button" aria-label="Open navigation" aria-expanded="false" aria-controls="primary-navigation"><i class="fa-solid fa-bars" aria-hidden="true"></i></button>' +
      '<nav class="navigation" id="primary-navigation" aria-label="Main navigation"><a href="index.html">Home</a><a href="discover.html">Discover</a><a href="eco-passes.html">Eco-Passes</a><a href="traveller-dashboard.html">My Journeys</a><a href="voyager.html">Voyager</a><a href="register.html?role=provider">Become a Provider</a><a href="settings.html">Settings</a><div class="nav-auth"></div></nav></div></header>';
    const menu = root.querySelector(".menu-toggle");
    const nav = root.querySelector(".navigation");
    const page = location.pathname.split("/").pop() || "index.html";
    const activePage = ["experience.html", "booking.html", "checkout.html", "confirmation.html"].includes(page) ? "discover.html" : page;
    const currentLink = Array.from(nav.querySelectorAll("a")).find(function (link) { return link.getAttribute("href") === activePage; });
    if (currentLink) currentLink.setAttribute("aria-current", "page");
    menu.addEventListener("click", function () {
      const open = menu.getAttribute("aria-expanded") !== "true";
      menu.setAttribute("aria-expanded", String(open));
      menu.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      nav.classList.toggle("is-open", open);
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        nav.classList.remove("is-open");
        menu.setAttribute("aria-expanded", "false");
        menu.setAttribute("aria-label", "Open navigation");
      }
    });
    const auth = root.querySelector(".nav-auth");
    try {
      const user = currentUser();
      if (user) {
        const greeting = document.createElement("span");
        greeting.className = "nav-greeting";
        greeting.textContent = "Hi, " + user.alias;
        const dashboard = document.createElement("a");
        dashboard.className = "nav-signin";
        dashboard.href = user.role === "provider" ? "provider-dashboard.html" : "traveller-dashboard.html";
        dashboard.textContent = user.role === "provider" ? "Provider dashboard" : "My dashboard";
        const signOut = document.createElement("button");
        signOut.className = "button button-outline button-small";
        signOut.type = "button";
        signOut.textContent = "Sign out";
        signOut.addEventListener("click", async function () {
          if (await modal({ title: "Sign out?", message: "You can sign back in on this browser whenever you're ready.", confirmLabel: "Sign out" })) {
            try {
              localStorage.removeItem(SESSION_KEY);
              window.location.href = "index.html";
            } catch (error) {
              toast("Could not sign out. Please check your browser storage settings.", "error");
            }
          }
        });
        auth.append(greeting, dashboard, signOut);
      } else {
        auth.innerHTML = '<a class="nav-signin" href="login.html">Sign in</a><a class="button button-primary button-small" href="register.html">Join the journey <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>';
      }
    } catch (error) {
      auth.innerHTML = '<a class="nav-signin" href="login.html">Sign in</a>';
      toast("Unable to read account data. Check your browser storage settings.", "error");
    }
  }

  function renderFooter() {
    const root = document.querySelector("[data-site-footer]");
    if (!root) return;
    root.innerHTML = '<footer class="site-footer"><div class="container"><div class="footer-grid">' +
      '<div><a class="brand footer-brand" href="index.html" aria-label="ETCP home"><span class="brand-icon"><i class="fa-solid fa-leaf" aria-hidden="true"></i></span><span class="brand-name">ETCP<small>TRAVEL WITH PURPOSE</small></span></a><p>Thoughtful travel for a more beautiful world. Discover the extraordinary, responsibly.</p></div>' +
      '<div><h2>EXPLORE</h2><a href="discover.html">Discover</a><a href="index.html#destinations">Destinations</a><a href="eco-passes.html">Eco-Passes</a><a href="index.html#our-story">Our approach</a><a href="photo-credits.html">Photo credits</a></div>' +
      '<div><h2>YOUR ACCOUNT</h2><a href="login.html">Traveller sign in</a><a href="login.html?role=provider">Provider sign in</a><a href="register.html?role=provider">Become a provider</a><a href="traveller-dashboard.html">My journeys</a><a href="settings.html">Settings</a><a href="privacy.html">Privacy</a></div>' +
      '<div><h2>ABOUT THIS PROTOTYPE</h2><p>Made for curious travellers, from Sri Lanka to the world. All bookings, payments and subscriptions are simulations.</p></div></div>' +
      '<div class="footer-bottom"><span>&copy; ' + new Date().getFullYear() + ' Eco-Tourism Cloud Platform. Prototype Version 3.</span><span>Made with care for our planet <i class="fa-solid fa-heart" aria-hidden="true"></i></span></div></div></footer>';
  }

  function setupImages() {
    document.querySelectorAll("img[data-fallback]").forEach(function (image) {
      if (image.dataset.fallbackBound) return;
      image.dataset.fallbackBound = "true";
      function applyFallback() {
        if (image.dataset.fallbackApplied) return;
        image.dataset.fallbackApplied = "true";
        image.src = image.dataset.fallback;
        if (image.alt) image.alt = "Illustration of a green mountain landscape";
      }
      image.addEventListener("error", applyFallback);
      if (image.complete && image.naturalWidth === 0 && image.loading !== "lazy") applyFallback();
    });
  }

  function bookingProgress(root, step) {
    const nav = document.createElement("nav");
    nav.className = "booking-progress";
    nav.setAttribute("aria-label", "Booking progress");
    const list = document.createElement("ol");
    ["Choose details", "Review and pay", "Confirmation"].forEach(function (label, index) {
      const item = document.createElement("li");
      item.textContent = (index + 1) + ". " + label;
      if (index + 1 === step) item.setAttribute("aria-current", "step");
      list.appendChild(item);
    });
    nav.appendChild(list);
    root.prepend(nav);
  }
  window.ETCP = { readUsers: readUsers, demoUsers: demoUsers, currentUser: currentUser, usersKey: USERS_KEY, sessionKey: SESSION_KEY, toast: toast, modal: modal, confirm: modal, createSidebar: createSidebar, setupImages: setupImages, bookingProgress: bookingProgress };
  setupImages();
  renderHeader();
  renderFooter();
}());
