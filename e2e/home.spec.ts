import { test, expect } from '@playwright/test';

function buildMockForecast() {
  const now = new Date();
  now.setMinutes(0, 0, 0);
  const hourlyTimes: string[] = [];
  for (let i = 0; i < 48; i++) {
    const d = new Date(now.getTime() + i * 60 * 60 * 1000);
    hourlyTimes.push(d.toISOString().slice(0, 16));
  }

  const dailyTimes: string[] = [];
  const sunrises: string[] = [];
  const sunsets: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(now.getTime() + i * 24 * 60 * 60 * 1000);
    const dayStr = d.toISOString().slice(0, 10);
    dailyTimes.push(dayStr);
    sunrises.push(`${dayStr}T07:00`);
    sunsets.push(`${dayStr}T19:30`);
  }

  return {
    latitude: 51.5074,
    longitude: -0.1278,
    timezone: 'Europe/London',
    timezone_abbreviation: 'GMT',
    current_weather: {
      temperature: 18,
      windspeed: 12,
      winddirection: 225,
      weathercode: 1,
      is_day: 1,
      time: hourlyTimes[0],
    },
    hourly: {
      time: hourlyTimes,
      temperature_2m: hourlyTimes.map((_, i) => 15 + (i % 6)),
      weathercode: hourlyTimes.map(() => 1),
      precipitation_probability: hourlyTimes.map(() => 10),
      windspeed_10m: hourlyTimes.map(() => 12),
      winddirection_10m: hourlyTimes.map(() => 225),
      relativehumidity_2m: hourlyTimes.map(() => 60),
      uv_index: hourlyTimes.map(() => 3),
      apparent_temperature: hourlyTimes.map((_, i) => 14 + (i % 6)),
      is_day: hourlyTimes.map((_, i) => (i % 24 >= 7 && i % 24 <= 19 ? 1 : 0)),
    },
    daily: {
      time: dailyTimes,
      weathercode: dailyTimes.map(() => 1),
      temperature_2m_max: dailyTimes.map(() => 20),
      temperature_2m_min: dailyTimes.map(() => 12),
      sunrise: sunrises,
      sunset: sunsets,
    },
  };
}

test.describe('Bries Weather App', () => {
  test('loads the dashboard without runtime errors and opens settings', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.route('https://ipapi.co/**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ latitude: 51.5074, longitude: -0.1278, city: 'London' }),
      })
    );
    await page.route('https://api.open-meteo.com/**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(buildMockForecast()),
      })
    );
    await page.route('https://air-quality-api.open-meteo.com/**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          current: {
            european_aqi: 18,
            pm2_5: 5.2,
            pm10: 10.1,
            grass_pollen: 12,
            birch_pollen: 0,
            alder_pollen: 0,
            mugwort_pollen: 0,
            ragweed_pollen: 0,
            olive_pollen: 0,
          },
        }),
      })
    );

    await page.goto('/');

    const settingsButton = page.getByTestId('settings-button');
    await expect(settingsButton).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId('air-quality-card')).toBeVisible();
    expect(pageErrors).toEqual([]);

    // Pin current city and verify quick-switch chip appears
    await page.getByTestId('save-city-button').click();
    await expect(page.getByTestId('remove-saved-city-London')).toBeVisible();

    // Open native <dialog> Settings modal
    await settingsButton.click();
    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
    expect(pageErrors).toEqual([]);
  });
});
