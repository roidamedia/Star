# Star Story Studio

An interactive celestial keepsake generator where anyone can enter their names, birthdates, and milestone date/location to generate a personalized multi-chapter night-sky journey, complete with live lunar phases, constellation stories, a cosmic flight from Earth to their dedicated star, and shareable gift links.

## Features

- **Pure Client-Side Astronomy (`ephemeris.js` + `catalog.js`):** Computes real Moon Right Ascension, Declination, illumination %, phase, Sun position angle, zodiac constellation, and Local Sidereal Time overhead sky for any date (1900–2100) and any city or custom coordinates—with zero backend dependencies.
- **Couple & Solo Modes:** Build a 6-chapter **Two Hearts (Couple)** journey or a 5-chapter **One Soul (Individual)** dedication.
- **Unified Interactive Sky Maps:** Stereographic canvas projection renders stars, progressive constellation drawing lines, ecliptic arc, Milky Way, and Moon phases in one coordinate system for smooth pan & zoom.
- **Shareable Gift URLs:** Encodes the story cleanly into the `#g=` URL fragment so recipients open directly into Chapter 1 on GitHub Pages.
- **Desktop & Mobile Responsive:** Tailored layouts for wide displays and mobile screens (`<= 768px`).

## Running Locally

Open `index.html` directly or serve via any static server:

```bash
python -m http.server 8766
```
