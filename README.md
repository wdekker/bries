# Bries

A fast, privacy-first, ad-free, open-source weather Progressive Web App built with Vite, React 19, and TypeScript.

Live site: [https://bries.dekker.dev/](https://bries.dekker.dev/)

## About Bries
Bries was created to provide a free, privacy-first, ad-free, and open-source alternative to current weather apps. It relies primarily on the Open-Meteo API, requiring no API keys or personal data tracking.

- **GitHub Repository**: [https://github.com/wdekker/bries](https://github.com/wdekker/bries)
- **Contact**: [https://dekker.dev/contact](https://dekker.dev/contact)

## Features
- **Fast Offline-First PWA:** Installable on desktop, iOS, and Android home screens with Workbox caching and update notifications.
- **Rich Conditions & Adaptive Theme:** Feels-like, humidity, UV index, compass wind direction, weather/day-night adaptive gradients, and Air Quality & Pollen via Open-Meteo.
- **13-Day Forecast & Hourly Timeline:** Daily min/max temperature range bars, precipitation badges, expandable 24h timelines with sunrise/sunset/tides, and historical weather time-travel.
- **Saved Cities & Autocomplete:** Pin favorite cities for one-tap switching alongside real-time geocoding search and keyboard shortcuts (`/` to search, `Esc` to close).
- **Multi-Language & Units:** System Default, English, German, French, and Dutch; `°C`/`°F`; `km/h`, `mph`, `m/s`, `Beaufort`, and `Knots`.

## Tech Stack
- **Build & PWA:** Vite + `vite-plugin-pwa` (Workbox)
- **UI & State:** React 19, TypeScript, Zustand, modern CSS, Lucide React
- **APIs:** [Open-Meteo](https://open-meteo.com/) (Weather, Archive, Geocoding, Air Quality — no API key required) & optional Stormglass tides
- **Testing:** Vitest, `@testing-library/react`, and Playwright E2E

## Getting Started

### Prerequisites
- Node.js (v22+)
- npm

### Installation
```bash
git clone https://github.com/wdekker/bries.git
cd bries
npm ci
```

### Development & Build
```bash
npm run dev        # Start Vite dev server
npm run build      # Build production PWA into ./dist
npm run preview    # Preview production build locally
```

### Testing & Checks
```bash
npm run lint       # Run ESLint
npm run typecheck  # Run TypeScript check
npm test           # Run Vitest unit & component tests
npm run test:e2e   # Build and run Playwright E2E tests
```
