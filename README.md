# Eco-Tourism Cloud Platform (ETCP)

Prototype Version 1 is a front-end demonstration for a Pearson BTEC HND User Experience and Interface Design assignment. The initial stage includes a responsive homepage, registration and sign-in for travellers and tourism providers, and shared interface components.

## Run the prototype

1. Open this folder in VS Code and install the **Live Server** extension.
2. Right-click `index.html` and select **Open with Live Server**.
3. Use the same browser and Live Server origin for registration and sign-in.

No build, database, or backend is required. An internet connection loads Google Fonts, Font Awesome and photographs; local font fallbacks and an illustrated image fallback are provided.

## Try it

- Explore the homepage and its travel inspiration and approach sections.
- Create a traveller or provider demonstration account, then sign out and sign back in. Accounts and the signed-in state persist in browser localStorage. They are specific to the browser and origin and can be removed using browser site-data settings.
- Form validation, password visibility controls, a mobile menu, notifications and a sign-out confirmation are interactive.

This is a **prototype, not a secure authentication system**. Passwords are salted and hashed using browser cryptography but all account data is stored locally and can be inspected or changed by anyone with access to the browser. Use a unique demonstration password, never a real one. Live Server on `localhost` provides the secure context required for browser cryptography.

Experience listings on the homepage are editorial inspiration, not bookable offers or sustainability certifications. Search, booking, trip planning, provider management, maps and charts are outside this first stage and are not represented as working features.

## Project structure

- `index.html`, `login.html`, `register.html` — the initial pages.
- `assets/css/styles.css` — shared design system and responsive layouts.
- `assets/js/components.js` — shared navigation, footer, sidebar factory, notifications and dialogs.
- `assets/js/auth.js` — local demonstration account and validation logic.
- `assets/js/main.js` — homepage-specific behaviour.
- `assets/images/nature-fallback.svg` — local illustration shown if a photograph fails to load.

## Photography and external libraries

The photographs are served by [Unsplash](https://unsplash.com/license), which permits free use under its license. They remain subject to that license and may require an internet connection. This prototype uses [Google Fonts](https://fonts.google.com/) (Inter and Poppins) and [Font Awesome Free](https://fontawesome.com/license/free). Leaflet/OpenStreetMap and Chart.js will only be needed if map or dashboard features are implemented in a later stage; they are not loaded by these pages.
