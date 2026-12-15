# Star Story Studio

An interactive celestial keepsake generator where anyone can enter their own names, birthdates, milestone date/time, and location to generate a personalized multi-chapter night-sky journey, complete with live lunar phases, constellation stories, a cosmic flight from Earth to their dedicated star, and shareable gift links.

## Features

- **Couple & Solo Modes:** Build a 6-chapter **Two Hearts (Couple)** journey or a 5-chapter **One Soul (Individual)** dedication.
- **Pure Client-Side Ephemeris (`ephemeris.js`):** Computes lunar Right Ascension, Declination, illumination percentage, phase classification, solar position angle, zodiac constellation, Local Sidereal Time, and horizon Alt/Az positions using Meeus Ch. 47 equations—with zero backend dependencies or API keys.
- **All-Sky J2000 Catalog (`catalog.js`):** Covers 26 constellations (including all 12 zodiac signs plus major seasonal/polar landmarks) with dynamic personalized lore (`CONS`), 12 selectable featured eternal stars (or **Auto-Pick Brightest Star Overhead**), and 13 built-in city presets plus custom Latitude/Longitude coordinates.
- **Unified Stereographic Sky Canvas (`script.js`):** Renders stars, progressive constellation drawing lines, ecliptic arc, Milky Way band, and real lunar phase geometry in a single celestial coordinate system so panning and zooming stay locked together.
- **4-Stage Cosmic Finale & Surprise Protection:** Keeps your dedicated star anonymous on earlier maps, then launches a staged **Leaving Earth → Solar System → Milky Way → Dedicated Star** journey revealing its J2000 coordinates, magnitude, and dedication card.
- **Zero-Backend Shareable Gift Links:** Encodes all configuration cleanly as Base64URL in the `#g=` URL fragment (`Copy Shareable Gift Link`) so recipients boot straight into Chapter 1 without flashing the builder screen.
- **Desktop & Mobile Responsive (`style.css`):** Adapts controls, sky viewports, moon medallion (`#ch4-moon-pill`), and typography across wide monitors and mobile screens (`<= 768px`).

## Running Locally

No build tools, package installation, `.env` file, or backend server is required (only Google Fonts are loaded via CDN in `index.html`). Open `index.html` directly in a browser or serve the folder over HTTP:

```bash
python -m http.server 8766
```

Then visit `http://127.0.0.1:8766/`.

## How to Use

1. **Create a Story:** Choose **Two Hearts (Couple)** or **One Soul (Individual)**, fill in names, birthdates, milestone date/time, and pick a city preset or **Custom Lat / Lon...** (approximate UTC offset is estimated from longitude when using custom coordinates). Click **Load Example** to preview sample data.
2. **Choose a Star & Message:** Select one of 12 featured stars or **Auto-Pick Brightest Star Overhead**, optionally customize the dedication and final wish, and check the **Live Sky Preview** panel as you type.
3. **Launch or Share:** Click **Launch Your Universe** to enter the animated chapter experience immediately, or **Copy Shareable Gift Link** to copy a ready-to-open `#g=...` URL.
4. **Navigate & Interact:**
   - **Map Controls:** Drag to pan, scroll wheel or use `+` / `−` / `⟲` buttons to zoom and reset, and click constellation tabs (or **Locate ↗** on the milestone Moon badge) to pan between highlights.
   - **Chapter Navigation:** Use the continue buttons, right-hand progress dots, or `←` / `→` keyboard arrow keys.
   - **Edit Anytime:** Click **✦ Create Your Own** in the top corner to return to the studio builder.

## Project Structure

- `index.html` — Studio Builder form (`#studio-screen`) and chapter layout (`#experience-root`)
- `style.css` — Cosmic Violet & Champagne Gold theme, glassmorphism cards, animations, and responsive rules
- `ephemeris.js` — Pure-JS solar/lunar ephemeris, sidereal time, Alt/Az, and city presets
- `catalog.js` — J2000 star coordinates, 26 constellations, dynamic lore, and featured stars
- `script.js` — Canvas sky projection renderer, cosmic journey animation, DOM controller, and `#g=` URL sharing

## Hosting on GitHub Pages

1. Push the repository to GitHub (`main` branch).
2. Open **Settings → Pages** in the repository.
3. Under **Build and deployment**, choose **Deploy from a branch**, select **`main`** and **`/ (root)`**, then save. Shareable `#g=` gift links will work immediately on the live GitHub Pages URL.
