(function () {
  "use strict";
  const photos = [
    "https://images.unsplash.com/photo-1544015759-237f87d55ef3?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1472396961693-142e6e269027?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1200&q=80"
  ];
  const rows = [
    ["ella-trail", "Ella highlands walking trail", "Ella", "Sri Lanka", "Hiking", 35, 4, 10, 4.7, 4.8, 6.8667, 81.0466, "Highland Pathways", 0, 3.2, "Explore tea country and hillside paths with a fictional local guide."],
    ["sinharaja-birds", "Sinharaja rainforest birdwatching", "Sinharaja", "Sri Lanka", "Birdwatching", 48, 5, 8, 4.9, 4.7, 6.4167, 80.5000, "Rainforest Roots", 1, 4.1, "Imagine spotting endemic birds on a quiet rainforest walk."],
    ["yala-wildlife", "Yala wildlife observation", "Yala", "Sri Lanka", "Wildlife watching", 85, 6, 6, 4.3, 4.6, 6.3725, 81.5185, "Wild Earth Trails", 2, 14.5, "Discover the idea of observing wildlife from a respectful distance."],
    ["udawalawe-wildlife", "Udawalawe nature safari", "Udawalawe", "Sri Lanka", "Wildlife watching", 75, 4, 6, 4.4, 4.8, 6.4363, 80.8893, "Wild Earth Trails", 2, 12.0, "A demonstration safari inspired by the park's diverse wildlife."],
    ["knuckles-hike", "Knuckles mountain ridge walk", "Knuckles Mountain Range", "Sri Lanka", "Hiking", 55, 7, 8, 4.8, 4.9, 7.4500, 80.8000, "Highland Pathways", 4, 4.6, "Follow a fictional small-group route through misty mountain scenery."],
    ["kandy-culture", "Kandy heritage and crafts", "Kandy", "Sri Lanka", "Cultural experiences", 32, 3, 12, 4.6, 4.7, 7.2906, 80.6337, "Kandy Heritage Collective", 3, 2.8, "An imagined introduction to local crafts and cultural traditions."],
    ["bentota-lodge", "Bentota garden eco-lodge", "Bentota", "Sri Lanka", "Eco-lodges", 120, 24, 4, 4.5, 4.6, 6.4211, 79.9958, "Green Coast Stays", 3, 18.0, "A sample overnight stay surrounded by tropical gardens."],
    ["galle-photo", "Galle coastal photography walk", "Galle", "Sri Lanka", "Nature photography", 40, 3, 8, 4.4, 4.5, 6.0535, 80.2210, "Green Coast Stays", 5, 2.5, "A gentle photo walk inspired by coastal light and landscapes."],
    ["mirissa-conservation", "Mirissa beach conservation day", "Mirissa", "Sri Lanka", "Conservation volunteering", 25, 4, 15, 4.9, 4.8, 5.9483, 80.4716, "Ocean Care Collective", 5, 3.0, "A fictional beach clean-up and introduction to marine stewardship."],
    ["horton-birds", "Horton Plains birding morning", "Horton Plains", "Sri Lanka", "Birdwatching", 52, 5, 8, 4.7, 4.7, 6.8020, 80.8020, "Highland Pathways", 0, 5.0, "Imagine a guided early-morning search for highland birdlife."],
    ["costa-rica-forest", "Monteverde cloud forest walk", "Monteverde", "Costa Rica", "Hiking", 65, 4, 10, 4.8, 4.9, 10.3167, -84.8167, "Cloud Forest Friends", 1, 4.5, "Explore an imagined route through a misty cloud forest."],
    ["nepal-hike", "Annapurna foothills trek", "Pokhara", "Nepal", "Hiking", 70, 8, 10, 4.6, 4.8, 28.2096, 83.9856, "Mountain Footprints", 4, 6.0, "A sample day walk inspired by Himalayan foothill landscapes."],
    ["kenya-wildlife", "Maasai Mara wildlife watching", "Maasai Mara", "Kenya", "Wildlife watching", 130, 6, 6, 4.3, 4.7, -1.4061, 35.0080, "Savanna Stewards", 2, 16.0, "A demonstration wildlife outing focused on viewing animals responsibly."],
    ["iceland-photo", "South Iceland landscape photography", "Vik", "Iceland", "Nature photography", 110, 5, 8, 4.4, 4.8, 63.4186, -19.0060, "Northern Light Trails", 4, 11.0, "A fictional photography outing inspired by dramatic southern landscapes."],
    ["bali-culture", "Bali village culture experience", "Ubud", "Indonesia", "Cultural experiences", 45, 4, 10, 4.7, 4.6, -8.5069, 115.2625, "Village Connections", 3, 4.0, "An illustrative village visit centred on learning and cultural respect."],
    ["borneo-conservation", "Borneo forest restoration day", "Kota Kinabalu", "Malaysia", "Conservation volunteering", 50, 6, 12, 4.9, 4.8, 5.9804, 116.0735, "Forest Futures", 1, 7.0, "An imagined introduction to forest restoration and local conservation."],
    ["costa-rica-lodge", "Monteverde forest lodge stay", "Monteverde", "Costa Rica", "Eco-lodges", 150, 24, 4, 4.6, 4.7, 10.3150, -84.8250, "Cloud Forest Friends", 3, 20.0, "A sample overnight stay inspired by the cloud forest landscape."]
  ];
  function availableDates(index) {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dates = [];
    for (let month = 0; month < 5; month += 1) {
      [1, 10, 20].forEach(function (day, slot) {
        const date = new Date(today.getFullYear(), today.getMonth() + month, day);
        if (date >= today && (slot + index) % 3 !== 0) dates.push(date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(day).padStart(2, "0"));
      });
    }
    return dates;
  }
  const experiences = rows.map(function (row, index) {
    return {
      id: row[0], title: row[1], destination: row[2], country: row[3], category: row[4],
      price: row[5], duration: row[6], maxParticipants: row[7], sustainability: row[8],
      rating: row[9], lat: row[10], lng: row[11], provider: row[12], image: photos[row[13]],
      gallery: [photos[row[13]], photos[(row[13] + 1) % photos.length], photos[(row[13] + 3) % photos.length]],
      impact: row[14], description: row[15], dates: availableDates(index),
      practices: ["Small-group activities", "Leave-no-trace guidance", "Support for local communities"],
      facilities: ["Fictional local guide", "Safety briefing", "Meeting point shared in the demonstration"],
      accessibility: row[4] === "Hiking" ? "Uneven terrain and inclines; not wheelchair accessible in this demonstration." : "Accessibility varies by route and venue; contact a real operator before travelling.",
      itinerary: ["Meet your demonstration guide and receive a briefing", "Explore the area with time for observation", "Reflect on responsible travel and return to the meeting point"],
      cancellation: "Demo policy example: cancellation up to 48 hours before the activity. Cancellation changes a local demonstration status only; no real service or refund is processed.",
      reviews: [
        { author: "Sample traveller " + (index + 1), rating: 5, text: "A thoughtful way to imagine experiencing this place." },
        { author: "Sample traveller " + (index + 2), rating: 4, text: "I enjoyed the focus on nature and local perspectives." }
      ]
    };
  });
  const plans = [
    { id: "explorer", name: "Explorer", days: 30, price: 19, categories: ["Hiking", "Birdwatching"] },
    { id: "wanderer", name: "Wanderer", days: 90, price: 45, categories: ["Hiking", "Birdwatching", "Wildlife watching", "Nature photography"] },
    { id: "guardian", name: "Guardian", days: 365, price: 120, categories: ["Hiking", "Birdwatching", "Wildlife watching", "Nature photography", "Conservation volunteering", "Eco-lodges", "Cultural experiences"] }
  ];
  window.DiscoveryData = { experiences: experiences, plans: plans };
}());
