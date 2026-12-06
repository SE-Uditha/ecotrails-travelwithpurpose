(function () {
  "use strict";
  const plansRoot = document.getElementById("plans");
  const status = document.getElementById("pass-status");
  function render() {
    try {
      const user = Discovery.user();
      const subscriptions = Discovery.read("subscriptions");
      const active = user && subscriptions.find(function (entry) { return entry.alias === user.alias && entry.status === "active" && new Date(entry.expiresAt).getTime() > Date.now(); });
      if (active) {
        const plan = DiscoveryData.plans.find(function (entry) { return entry.id === active.planId; });
        if (!plan) throw new Error("Stored plan is unavailable.");
        status.innerHTML = '<div class="module-panel current-pass"><div><span class="eyebrow"><span></span> YOUR ACTIVE DEMO PASS</span><h2>' + plan.name + ' · ' + plan.days + ' days</h2><p>Subscribed ' + new Date(active.startedAt).toLocaleDateString() + ' · expires ' + new Date(active.expiresAt).toLocaleDateString() + ' · ' + Discovery.money(plan.price) + ' simulated</p><p>Eligible activities: ' + plan.categories.join(", ") + '. No discounts are applied to demo bookings.</p></div><button type="button" class="button button-outline" id="cancel-pass">Cancel demo pass</button></div>';
        document.getElementById("cancel-pass").addEventListener("click", async function () {
          if (!await ETCP.confirm({ title: "Cancel this demo pass?", message: "Your simulated pass will end immediately. No payment or refund is processed.", confirmLabel: "Cancel pass", cancelLabel: "Keep pass" })) return;
          try {
            const current = Discovery.user();
            if (!current || current.alias !== user.alias) { ETCP.toast("Your demo session changed. Sign in again.", "error"); return; }
            const updated = Discovery.read("subscriptions");
            const subscription = updated.find(function (entry) { return entry.reference === active.reference && entry.alias === current.alias; });
            if (!subscription) { ETCP.toast("This demo pass is no longer available.", "error"); return; }
            subscription.status = "cancelled";
            subscription.cancelledAt = new Date().toISOString();
            Discovery.write("subscriptions", updated);
            render();
            ETCP.toast("Your demo pass has been cancelled.");
            ETCPPreferences.notify("subscription", "Optional demo notification: your pass was cancelled.");
          } catch (error) { Discovery.storageError(error); }
        });
      } else {
        status.innerHTML = '<div class="demo-notice pass-info"><i class="fa-solid fa-circle-info" aria-hidden="true"></i><p>' + (user ? "You have no active demo pass. Choose a plan below." : "Sign in as a traveller to subscribe to a demo plan.") + '</p></div>';
      }
      plansRoot.innerHTML = DiscoveryData.plans.map(function (plan) {
        const eligible = DiscoveryData.experiences.filter(function (item) { return plan.categories.includes(item.category); });
        return '<article class="module-panel plan-card"><span class="eyebrow"><span></span> ' + plan.days + ' DAYS</span><h2>' + plan.name + '</h2><div class="price-large">' + Discovery.money(plan.price) + '</div><p>One-time simulated price · USD</p><h3>Eligible activity types</h3><ul>' + plan.categories.map(function (category) { return '<li>' + category + '</li>'; }).join("") + '</ul><details><summary>See ' + eligible.length + ' eligible experiences</summary><ul>' + eligible.map(function (item) { return '<li><a href="experience.html?id=' + encodeURIComponent(item.id) + '">' + Discovery.escape(item.title) + '</a></li>'; }).join("") + '</ul></details><button type="button" class="button button-primary button-full" data-plan="' + plan.id + '"' + (active ? ' disabled' : '') + '>Subscribe (demo)</button></article>';
      }).join("");
      plansRoot.querySelectorAll("[data-plan]").forEach(function (button) {
        button.addEventListener("click", async function () {
          try {
            const current = Discovery.user();
            if (!current) { location.href = "login.html?role=traveller&return=eco-passes.html"; return; }
            const plan = DiscoveryData.plans.find(function (entry) { return entry.id === button.dataset.plan; });
            if (!await ETCP.confirm({ title: "Subscribe to " + plan.name + "?", message: "This simulates a " + plan.days + "-day pass for " + Discovery.money(plan.price) + ". No real payment or service is provided.", confirmLabel: "Subscribe (demo)" })) return;
            const latestUser = Discovery.user();
            if (!latestUser || latestUser.alias !== current.alias) { ETCP.toast("Your demo session changed. Sign in again.", "error"); return; }
            const entries = Discovery.read("subscriptions");
            if (entries.some(function (entry) { return entry.alias === current.alias && entry.status === "active" && new Date(entry.expiresAt).getTime() > Date.now(); })) { render(); ETCP.toast("You already have an active demo pass.", "error"); return; }
            const startedAt = new Date();
            entries.push({ reference: Discovery.ref("PASS", entries), alias: current.alias, planId: plan.id, status: "active", startedAt: startedAt.toISOString(), expiresAt: new Date(startedAt.getTime() + plan.days * 86400000).toISOString() });
            Discovery.write("subscriptions", entries);
            render();
            ETCP.toast("Your demo pass is active.");
            ETCPPreferences.notify("subscription", "Optional demo notification: your pass is active.");
          } catch (error) { Discovery.storageError(error); }
        });
      });
    } catch (error) {
      status.innerHTML = '<div class="module-panel"><p>Unable to load demo passes. Check your browser storage settings and try again.</p></div>';
      console.error(error);
    }
  }
  render();
}());
