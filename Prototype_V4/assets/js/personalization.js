(function () {
  "use strict";
  const key = "etcp.v4.settings.display";
  const defaults = { theme: "forest", language: "en", font: 100, contrast: false, motion: false, underline: false };
  const dictionaries = {
    si: {
      "Home": "මුල් පිටුව", "Discover": "සොයා ගන්න", "Eco-Passes": "පරිසර අවසරපත්", "My Journeys": "මගේ ගමන්", "My journeys": "මගේ ගමන්", "Voyager": "සංචාර සැලසුම", "Become a Provider": "සේවා සපයන්නෙකු වන්න", "Become a provider": "සේවා සපයන්නෙකු වන්න", "Settings": "සැකසුම්", "Privacy": "පෞද්ගලිකත්වය", "Sign in": "පිවිසෙන්න", "Sign out": "ඉවත් වන්න", "My dashboard": "මගේ පුවරුව", "Provider dashboard": "සේවා සපයන්නාගේ පුවරුව", "Join the journey": "එක්වන්න", "Overview": "දළ විශ්ලේෂණය", "My bookings": "මගේ වෙන් කිරීම්", "Wishlist": "කැමති ලැයිස්තුව", "My Eco-Passes": "මගේ අවසරපත්", "Reviews & feedback": "සමාලෝචන සහ ප්‍රතිචාර", "Experiences": "අත්දැකීම්", "Bookings": "වෙන් කිරීම්", "Analytics": "විශ්ලේෂණ", "Payments": "ගෙවීම්", "Reviews": "සමාලෝචන", "Sustainability": "තිරසාරත්වය", "Personal profile": "පුද්ගලික පැතිකඩ", "Environmental themes": "පරිසර තේමා", "Language preferences": "භාෂා මනාප", "Accessibility": "ප්‍රවේශ පහසුකම්", "Notification preferences": "දැනුම්දීම් මනාප", "Payment preferences": "ගෙවීම් මනාප", "Subscription management": "දායකත්ව කළමනාකරණය", "Data and privacy": "දත්ත සහ පෞද්ගලිකත්වය", "Save profile": "පැතිකඩ සුරකින්න", "Save preferences": "මනාප සුරකින්න", "Cancel": "අවලංගු කරන්න", "Save": "සුරකින්න", "Search": "සොයන්න", "Edit": "සංස්කරණය", "Delete": "මකන්න", "Remove": "ඉවත් කරන්න", "View details": "විස්තර බලන්න", "Continue exploring": "තවදුරටත් සොයන්න", "Book now (demo)": "දැන් වෙන් කරන්න (ආදර්ශය)", "Skip to content": "අන්තර්ගතයට යන්න"
    },
    ta: {
      "Home": "முகப்பு", "Discover": "கண்டறிய", "Eco-Passes": "சூழல் பாஸ்கள்", "My Journeys": "எனது பயணங்கள்", "My journeys": "எனது பயணங்கள்", "Voyager": "பயணத் திட்டம்", "Become a Provider": "வழங்குநராகுங்கள்", "Become a provider": "வழங்குநராகுங்கள்", "Settings": "அமைப்புகள்", "Privacy": "தனியுரிமை", "Sign in": "உள்நுழைக", "Sign out": "வெளியேறு", "My dashboard": "எனது பலகை", "Provider dashboard": "வழங்குநர் பலகை", "Join the journey": "இணையுங்கள்", "Overview": "மேலோட்டம்", "My bookings": "எனது முன்பதிவுகள்", "Wishlist": "விருப்பப் பட்டியல்", "My Eco-Passes": "எனது சூழல் பாஸ்கள்", "Reviews & feedback": "மதிப்புரைகள் மற்றும் கருத்துகள்", "Experiences": "அனுபவங்கள்", "Bookings": "முன்பதிவுகள்", "Analytics": "பகுப்பாய்வு", "Payments": "கொடுப்பனவுகள்", "Reviews": "மதிப்புரைகள்", "Sustainability": "நிலைத்தன்மை", "Personal profile": "தனிப்பட்ட சுயவிவரம்", "Environmental themes": "சுற்றுச்சூழல் கருப்பொருள்கள்", "Language preferences": "மொழி விருப்பங்கள்", "Accessibility": "அணுகல்தன்மை", "Notification preferences": "அறிவிப்பு விருப்பங்கள்", "Payment preferences": "கொடுப்பனவு விருப்பங்கள்", "Subscription management": "சந்தா மேலாண்மை", "Data and privacy": "தரவு மற்றும் தனியுரிமை", "Save profile": "சுயவிவரத்தைச் சேமி", "Save preferences": "விருப்பங்களைச் சேமி", "Cancel": "ரத்துசெய்", "Save": "சேமி", "Search": "தேடு", "Edit": "திருத்து", "Delete": "நீக்கு", "Remove": "அகற்று", "View details": "விவரங்களைக் காண்க", "Continue exploring": "தொடர்ந்து கண்டறிய", "Book now (demo)": "இப்போது முன்பதிவு (மாதிரி)", "Skip to content": "உள்ளடக்கத்திற்குச் செல்"
    }
  };
  Object.assign(dictionaries.si, {
    "Some prototype content, including listings and form instructions, remains in English.": "අත්දැකීම් විස්තර සහ පෝරම උපදෙස් ඇතුළු සමහර අන්තර්ගතය ඉංග්‍රීසියෙන් පවතී.",
    "Theme": "තේමාව", "Country": "රට", "Travel interests": "සංචාරක රුචිකත්ව", "Preferred activities": "කැමති ක්‍රියාකාරකම්", "Fictional full name": "ආදර්ශ සම්පූර්ණ නම", "Fictional email": "ආදර්ශ විද්‍යුත් තැපෑල", "Increase font size": "අකුරු විශාල කරන්න", "Decrease font size": "අකුරු කුඩා කරන්න", "High contrast mode": "ඉහළ ප්‍රතිවිරුද්ධතා ආකාරය", "Reduced motion": "අඩු චලනය", "Underline links": "සබැඳි යටින් ඉරි අඳින්න", "Reset accessibility settings": "ප්‍රවේශ සැකසුම් යළි පිහිටුවන්න", "Booking notifications": "වෙන් කිරීමේ දැනුම්දීම්", "Subscription notifications": "දායකත්ව දැනුම්දීම්", "Promotional notifications": "ප්‍රවර්ධන දැනුම්දීම්", "Search bookings": "වෙන් කිරීම් සොයන්න", "Sort by": "පිළිවෙළ", "Destination": "ගමනාන්තය", "Activity": "ක්‍රියාකාරකම", "Booking summary": "වෙන් කිරීමේ සාරාංශය", "Traveller information": "සංචාරක තොරතුරු", "Create itinerary": "ගමන් සැලැස්ම සාදන්න", "Add experience": "අත්දැකීම එක් කරන්න", "Plan a more thoughtful journey.": "වඩාත් සැලකිලිමත් ගමනක් සැලසුම් කරන්න."
  });
  Object.assign(dictionaries.ta, {
    "Some prototype content, including listings and form instructions, remains in English.": "அனுபவ விவரங்கள் மற்றும் படிவ வழிமுறைகள் உட்பட சில உள்ளடக்கம் ஆங்கிலத்தில் உள்ளது.",
    "Theme": "கருப்பொருள்", "Country": "நாடு", "Travel interests": "பயண விருப்பங்கள்", "Preferred activities": "விரும்பிய செயல்பாடுகள்", "Fictional full name": "கற்பனை முழுப் பெயர்", "Fictional email": "கற்பனை மின்னஞ்சல்", "Increase font size": "எழுத்தை பெரிதாக்கு", "Decrease font size": "எழுத்தை சிறிதாக்கு", "High contrast mode": "அதிக வேறுபாட்டு முறை", "Reduced motion": "குறைந்த அசைவு", "Underline links": "இணைப்புகளை அடிக்கோடிடு", "Reset accessibility settings": "அணுகல் அமைப்புகளை மீட்டமை", "Booking notifications": "முன்பதிவு அறிவிப்புகள்", "Subscription notifications": "சந்தா அறிவிப்புகள்", "Promotional notifications": "விளம்பர அறிவிப்புகள்", "Search bookings": "முன்பதிவுகளைத் தேடு", "Sort by": "வரிசைப்படுத்து", "Destination": "இலக்கு", "Activity": "செயல்பாடு", "Booking summary": "முன்பதிவுச் சுருக்கம்", "Traveller information": "பயணி தகவல்", "Create itinerary": "பயணத் திட்டத்தை உருவாக்கு", "Add experience": "அனுபவத்தைச் சேர்", "Plan a more thoughtful journey.": "சிந்தனையுடன் ஒரு பயணத்தைத் திட்டமிடுங்கள்."
  });
  let settings = Object.assign({}, defaults);
  let storageFailure = null;
  try {
    const stored = JSON.parse(localStorage.getItem(key) || "{}");
    if (!stored || Array.isArray(stored) || typeof stored !== "object") throw new Error("Display preferences are invalid.");
    settings.theme = ["forest", "ocean", "mountain", "dark"].includes(stored.theme) ? stored.theme : defaults.theme;
    settings.language = ["en", "si", "ta"].includes(stored.language) ? stored.language : defaults.language;
    settings.font = [80, 90, 100, 110, 120, 130].includes(stored.font) ? stored.font : defaults.font;
    ["contrast", "motion", "underline"].forEach(function (name) { settings[name] = stored[name] === true; });
  } catch (error) { storageFailure = error; console.error("Unable to read display preferences:", error); }
  const originals = new WeakMap();
  function apply() {
    const html = document.documentElement;
    html.dataset.theme = settings.theme;
    html.dataset.contrast = String(settings.contrast);
    html.dataset.motion = String(settings.motion);
    html.dataset.underline = String(settings.underline);
    html.style.fontSize = settings.font + "%";
    translate();
  }
  function translate() {
    if (!document.body) return;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent || parent.closest("script, style, textarea, option, [data-no-translate]")) continue;
      if (!originals.has(node)) originals.set(node, node.nodeValue);
      const original = originals.get(node);
      const trimmed = original.trim();
      const value = settings.language !== "en" && dictionaries[settings.language][trimmed];
      const translated = value ? original.replace(trimmed, value) : original;
      if (node.nodeValue !== translated) node.nodeValue = translated;
      if (value) parent.setAttribute("lang", settings.language);
      else if (parent.getAttribute("lang") === "si" || parent.getAttribute("lang") === "ta") parent.removeAttribute("lang");
    }
    const notice = document.getElementById("translation-notice");
    if (notice) notice.hidden = settings.language === "en";
  }
  function save(next) {
    const updated = Object.assign({}, settings, next);
    localStorage.setItem(key, JSON.stringify(updated));
    settings = updated;
    apply();
    window.dispatchEvent(new CustomEvent("etcp-display-change"));
  }
  window.ETCPDisplay = { get: function () { return Object.assign({}, settings); }, save: save, defaults: defaults, translate: translate };
  window.ETCPPreferences = {
    key: "etcp.v4.settings.accounts",
    read: function () {
      const records = JSON.parse(localStorage.getItem(this.key) || "[]");
      if (!Array.isArray(records)) throw new Error("Account preferences are invalid.");
      return records;
    },
    get: function (user) {
      const record = this.read().find(function (entry) { return entry.alias === user.alias && entry.role === user.role; });
      return Object.assign({ alias: user.alias, role: user.role, booking: true, subscription: true, promotional: false, payment: "" }, record || {});
    },
    save: function (user, values) {
      const records = this.read();
      const index = records.findIndex(function (entry) { return entry.alias === user.alias && entry.role === user.role; });
      const record = Object.assign(this.get(user), values);
      if (index < 0) records.push(record); else records[index] = record;
      localStorage.setItem(this.key, JSON.stringify(records));
    },
    notify: function (kind, message) {
      try {
        const user = window.ETCP && ETCP.currentUser();
        if (user && this.get(user)[kind]) ETCP.toast(message);
      } catch (error) {
        console.error("Unable to read notification preferences:", error);
        if (window.ETCP) ETCP.toast("Unable to read notification preferences.", "error");
      }
    }
  };
  apply();
  document.addEventListener("DOMContentLoaded", function () {
    if (storageFailure && window.ETCP) ETCP.toast("Unable to read display preferences. Check browser storage.", "error");
    const notice = document.createElement("p");
    notice.id = "translation-notice";
    notice.className = "translation-notice";
    notice.textContent = "Some prototype content, including listings and form instructions, remains in English.";
    notice.hidden = settings.language === "en";
    document.body.insertBefore(notice, document.querySelector("main"));
    translate();
    const observer = new MutationObserver(translate);
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  });
}());
