# Bries

A beautiful, high-performance, cross-platform weather application built with Expo and React Native.

## About Bries
Bries was created to provide a free, privacy-first, ad-free, and open-source alternative to current weather apps. It relies purely on the Open-Meteo API, requiring no API keys or personal data tracking.

- **GitHub Repository**: [https://github.com/wdekker/bries](https://github.com/wdekker/bries)
- **Contact**: [https://dekker.dev/contact](https://dekker.dev/contact)

## Features
- **Cross-Platform PWA:** Runs on iOS, Android, and Web (`https://bries.dekker.dev/`) with Workbox offline caching and update notifications.
- **Rich Conditions & Adaptive Theme:** Feels-like, humidity, UV index, compass wind direction, weather/day-night adaptive gradients, and Air Quality & Pollen via Open-Meteo.
- **13-Day Forecast & Hourly Timeline:** Daily min/max temperature range bars, precipitation badges, expandable 24h timelines with sunrise/sunset/tides, and historical weather time-travel.
- **Saved Cities & Autocomplete:** Pin favorite cities for one-tap switching alongside real-time geocoding search and keyboard shortcuts (`/` to search, `Esc` to close).
- **Multi-Language & Units:** System Default, English, German, French, and Dutch; `°C`/`°F`; `km/h`, `mph`, `m/s`, `Beaufort`, and `Knots`.

## Tech Stack
- **Framework:** Expo SDK 55 & React Native (React 19)
- **Language:** TypeScript
- **State Management:** Zustand (`store/weatherStore.ts`) + controller hook (`hooks/useWeather.ts`)
- **APIs:** [Open-Meteo](https://open-meteo.com/) (Weather, Archive, Geocoding, Air Quality — no API key required) & optional Stormglass tides
- **Testing:** Jest, `@testing-library/react-native`, and Playwright E2E
- **Icons:** Lucide React Native

## Getting Started

### Prerequisites
- Node.js (v22+)
- npm
- Expo Go app on your mobile device (optional, for physical device testing)

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/wdekker/bries.git
   cd bries
   ```
2. Install dependencies:
   ```bash
   npm ci --legacy-peer-deps
   ```

### Running the App
To start the Expo development server:
```bash
npm start
```
- Press `w` to open the web version.
- Press `i` to open the iOS simulator.
- Press `a` to open the Android emulator.
- Scan the QR code with the Expo Go app to run on a physical device.

## Testing
To run the automated Jest test suite:
```bash
npm test
```
