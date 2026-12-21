# Gemini AI Context

This document provides up-to-date architectural context, dependency guardrails, and engineering conventions for AI assistants working on **Bries** (`https://bries.dekker.dev/`).

## Architecture

The application is an Expo SDK 55 + React Native (iOS, Android, Web PWA) weather app using a **Store + Controller Hook + Presenter** pattern:

- **`app/_layout.tsx`**: Root Expo Router stack wrapped in `ErrorBoundary`, theme provider, web `<Head>` metadata, GoatCounter analytics, and `UpdateBanner` (which registers `/sw.js` via `useServiceWorkerUpdate`).
- **`app/index.tsx`**: Top-level screen presenter with a responsive centered desktop container (`maxWidth: 720`) and weather-adaptive gradients. Handles loading, error/retry, and layout composition. Contains NO data-fetching logic.
- **`store/weatherStore.ts`**: Central **Zustand** store holding weather data, air quality data, location, saved cities, search state, user preferences (`unit`, `windUnit`, `showSunEvents`, `showMoonPhase`, `showTides`, `showAirQuality`, `stormglassApiKey`, `language`, `languagePreference`, `selectedDate`), and UI flags (`loading`, `error`, `isOffline`, `refreshing`, `showSettings`).
- **`hooks/useWeather.ts`**: Central controller hook responsible for initialization, `AsyncStorage` persistence/caching (unit-aware weather cache, saved cities, preferences), `AbortController` + request sequence guards, geolocation with accuracy fallback (cleaning up race timers), IP-location fallback, Open-Meteo forecast/archive/geocoding/air-quality fetches, optional Stormglass tide fetches, debounced search autocomplete, and foreground/interval refresh (paused on historical dates).
- **`hooks/usePWAInstall.ts`**: Web-only PWA install prompt (`beforeinstallprompt` + iOS Safari guidance).
- **`hooks/useServiceWorkerUpdate.ts`**: Web-only `/sw.js` registration and waiting-worker update detection (`SKIP_WAITING` + reload).
- **`components/`**: Presentation components (`CurrentWeather`, `AirQualityCard`, `HourlyForecast`, `DailyForecast`, `SettingsModal`, `HeaderSearch`, `OfflineBanner`, `UpdateBanner`, `ErrorBoundary`). They must NOT make API calls. Most read directly from `useWeatherStore` via atomic selectors; `HeaderSearch` and `OfflineBanner` receive props from `app/index.tsx`.
- **`utils/weather.ts`**: Pure formatting/domain helpers (full WMO weather code mapping including showers/freezing precip, `parseLocalDate` avoiding UTC midnight shifts, wind speed conversion across `km/h`/`mph`/`m/s`/`Beaufort`/`Knots`, compass wind direction, adaptive weather gradients, lunar phase math, hourly timeline assembly with sun/tide events).
- **`utils/i18n.ts`**: `i18n-js` localization (`system`, `en`, `de`, `fr`, `nl`) with `AsyncStorage` persistence. Pass `{ locale: language }` (or subscribe to `language` in Zustand) when rendering reactive translations inside memoized components/modals.
- **`types/weather.ts`**: Strict TypeScript interfaces for Open-Meteo weather/air-quality, saved cities, location, units, and Stormglass tide responses.

## Critical Guardrails & Known Pitfalls

- **React 19 Exact Version Parity**: `react`, `react-dom`, and `react-test-renderer` in `package.json` MUST be pinned to the exact same version (currently `19.2.0`). Any patch mismatch between `react` and `react-dom` causes a fatal production blank screen (`Minified React error #527`).
- **Expo SDK Alignment**: Keep `expo`, `react-native`, and Expo-managed native modules aligned with the installed Expo SDK (SDK 55). Upgrade them using `npx expo install --fix` rather than individual npm bumps. `.github/dependabot.yml` groups React packages and ignores Expo-managed native dependencies to prevent drift.
- **Web Output Mode**: `app.json` intentionally uses `"web": { "output": "single" }` (SPA) rather than `"static"` to avoid `expo-router` static rendering issues on GitHub Pages.
- **React Compiler**: Enabled via `app.json` (`experiments.reactCompiler: true`). Keep components pure and follow Rules of React.
- **Removed Template Files**: Generic `app/modal.tsx` and Expo starter template components (`components/themed-text`, etc.) were intentionally removed; do not re-introduce them.
- **Repo Hygiene**: Do not commit generated outputs (`dist/`, `playwright-report/`, `test-results/`) or one-off debug scripts/logs.

## Testing, CI & Deployment

- **Lint & Typecheck**: `npm run lint` (`expo lint` with `eslint-config-expo/flat`) and `npx tsc --noEmit`.
- **Unit Tests**: `npm test` (Jest using `@react-native/jest-preset` instead of `jest-expo`, which collided with `expo-modules-core`). Setup/mocks live in `jest-setup.js` and `__mocks__/`.
- **E2E Tests**: `npx playwright test` (`playwright.config.ts`, tests in `e2e/`). E2E tests must mock external APIs (`ipapi.co`, `api.open-meteo.com`, `air-quality-api.open-meteo.com`), assert zero `pageerror` exceptions, and assert visible UI unconditionally so blank-screen regressions always fail CI.
- **Deployment**: Pushing to `main` runs `.github/workflows/deploy.yml`, which executes `npm ci --legacy-peer-deps`, `npx expo export -p web`, and `npx workbox-cli generateSW workbox-config.js`, then publishes `./dist` to GitHub Pages (`https://bries.dekker.dev/`). `workbox-config.js` uses `skipWaiting: false` and a 5 MB precache cap so the full entry bundle is precached and updates prompt via `UpdateBanner`.

## External APIs

- **Open-Meteo** (`api.open-meteo.com`, `archive-api.open-meteo.com`, `geocoding-api.open-meteo.com`, `air-quality-api.open-meteo.com`): Primary weather, historical archive, city search, and air quality/pollen APIs (no API key required). Parallel array format (`hourly.time[i]` corresponds to `hourly.temperature_2m[i]`, etc.).
- **BigDataCloud** (`api.bigdatacloud.net`): Client-side reverse geocoding on web when browser geolocation succeeds.
- **ipapi.co** (`ipapi.co/json/`): Fallback coarse location when geolocation is denied/fails, falling back further to London (`51.5074, -0.1278`).
- **Stormglass** (`api.stormglass.io`): Optional tide extremes API, activated only when the user supplies their own API key in Settings.
