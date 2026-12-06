(function () {
  "use strict";
  const form = document.getElementById("filters");
  const results = document.getElementById("results");
  const count = document.getElementById("result-count");
  const empty = document.getElementById("no-results");
  const sort = document.getElementById("sort");
  const params = new URLSearchParams(location.search);
  const filterKey = "etcp.v2.discovery.filters";
  const filterNames = ["query", "destination", "category", "minPrice", "maxPrice", "sustainability", "rating", "duration", "date"];
  const filterLabels = { query: "Search", destination: "Destination", category: "Activity", minPrice: "Minimum price", maxPrice: "Maximum price", sustainability: "Sustainability", rating: "Customer rating", duration: "Maximum hours", date: "Date" };
  let excluded = params.get("exclude");
  const locations = Array.from(new Set(DiscoveryData.experiences.map(function (item) { return item.destination + ", " + item.country; }))).sort();
  const categories = Array.from(new Set(DiscoveryData.experiences.map(function (item) { return item.category; }))).sort();
  locations.forEach(function (value) { const option = document.createElement("option"); option.value = value; option.textContent = value; form.elements.destination.appendChild(option); });
  categories.forEach(function (value) { const option = document.createElement("option"); option.value = value; option.textContent = value; form.elements.category.appendChild(option); });
  try {
    const saved = JSON.parse(localStorage.getItem(filterKey) || "{}");
    filterNames.forEach(function (name) { if (typeof saved[name] === "string") form.elements[name].value = saved[name]; });
    if (typeof saved.sort === "string" && Array.from(sort.options).some(function (option) { return option.value === saved.sort; })) sort.value = saved.sort;
  } catch (error) { console.error("Unable to read discovery filters:", error); ETCP.toast("Could not restore saved discovery filters.", "error"); }
  if (categories.includes(params.get("category"))) form.elements.category.value = params.get("category");

  const toggle = document.getElementById("filter-toggle");
  document.documentElement.classList.add("discovery-ready");
  toggle.addEventListener("click", function () {
    const open = form.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Hide filters" : "Show filters";
  });
  function showFilters() {
    const container = document.getElementById("active-filters");
    container.replaceChildren();
    filterNames.forEach(function (name) {
      const input = form.elements[name];
      if (!input.value) return;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "filter-chip";
      button.textContent = filterLabels[name] + ": " + input.value + " ×";
      button.setAttribute("aria-label", "Remove " + filterLabels[name] + " filter");
      button.addEventListener("click", function () { input.value = ""; render(); });
      container.appendChild(button);
    });
    if (excluded) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "filter-chip";
      button.textContent = "Similar experiences ×";
      button.setAttribute("aria-label", "Include the original experience");
      button.addEventListener("click", function () { excluded = null; render(); });
      container.appendChild(button);
    }
  }
  function render() {
    const min = form.elements.minPrice.value;
    const max = form.elements.maxPrice.value;
    const error = document.getElementById("filter-error");
    if ((min && Number(min) < 0) || (max && Number(max) < 0) || (min && max && Number(min) > Number(max))) {
      error.textContent = "Enter a valid price range with the minimum no greater than the maximum.";
      return;
    }
    error.textContent = "";
    showFilters();
    try {
      const saved = { sort: sort.value };
      filterNames.forEach(function (name) { saved[name] = form.elements[name].value; });
      localStorage.setItem(filterKey, JSON.stringify(saved));
    } catch (exception) { console.error("Unable to save discovery filters:", exception); ETCP.toast("Could not save discovery filters.", "error"); }
    const query = form.elements.query.value.trim().toLowerCase();
    const matches = DiscoveryData.experiences.filter(function (item) {
      return item.id !== excluded && (!query || [item.title, item.destination, item.country, item.provider, item.category].join(" ").toLowerCase().includes(query)) &&
        (!form.elements.destination.value || item.destination + ", " + item.country === form.elements.destination.value) &&
        (!form.elements.category.value || item.category === form.elements.category.value) &&
        (!min || item.price >= Number(min)) && (!max || item.price <= Number(max)) &&
        (!form.elements.sustainability.value || item.sustainability >= Number(form.elements.sustainability.value)) &&
        (!form.elements.rating.value || item.rating >= Number(form.elements.rating.value)) &&
        (!form.elements.duration.value || item.duration <= Number(form.elements.duration.value)) &&
        (!form.elements.date.value || item.dates.includes(form.elements.date.value));
    });
    const comparators = {
      "price-low": function (a, b) { return a.price - b.price; },
      "price-high": function (a, b) { return b.price - a.price; },
      rating: function (a, b) { return b.rating - a.rating; },
      sustainability: function (a, b) { return b.sustainability - a.sustainability; },
      duration: function (a, b) { return a.duration - b.duration; }
    };
    if (comparators[sort.value]) matches.sort(comparators[sort.value]);
    count.textContent = matches.length + " demonstration experience" + (matches.length === 1 ? "" : "s") + " found";
    empty.hidden = matches.length !== 0;
    results.innerHTML = matches.map(function (item) {
      return '<article class="discovery-card"><a class="discovery-image" href="experience.html?id=' + encodeURIComponent(item.id) + '" tabindex="-1" aria-hidden="true">' + Discovery.image(item.image, "", 'loading="lazy"') + '<span class="image-tag">' + Discovery.escape(item.category) + '</span></a><div class="discovery-card-body"><span class="card-location"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ' + Discovery.escape(item.destination) + ', ' + Discovery.escape(item.country) + '</span><h2><a href="experience.html?id=' + encodeURIComponent(item.id) + '">' + Discovery.escape(item.title) + '</a></h2><p>' + Discovery.escape(item.description) + '</p><div class="card-facts"><span><i class="fa-solid fa-star" aria-hidden="true"></i> ' + item.rating.toFixed(1) + ' demo rating</span><span><i class="fa-solid fa-leaf" aria-hidden="true"></i> ' + item.sustainability.toFixed(1) + ' / 5</span><span>' + item.duration + ' hours</span></div><div class="card-bottom"><span>From <strong>' + Discovery.money(item.price) + '</strong> / person</span><a class="text-link" href="experience.html?id=' + encodeURIComponent(item.id) + '">View details <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a></div></div></article>';
    }).join("");
    ETCP.setupImages();
  }
  form.addEventListener("submit", function (event) { event.preventDefault(); render(); });
  form.addEventListener("reset", function () { excluded = null; window.setTimeout(render, 0); });
  sort.addEventListener("change", render);
  document.getElementById("clear-results").addEventListener("click", function () { form.reset(); });
  ["grid", "list"].forEach(function (mode) {
    document.getElementById(mode + "-view").addEventListener("click", function () {
      results.classList.toggle("list-view", mode === "list");
      document.getElementById("grid-view").setAttribute("aria-pressed", String(mode === "grid"));
      document.getElementById("list-view").setAttribute("aria-pressed", String(mode === "list"));
    });
  });
  render();
}());
