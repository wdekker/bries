module.exports = {
  globDirectory: 'dist/',
  globPatterns: [
    '**/*.{html,js,css,png,svg,jpg,gif,json,woff,woff2,eot,ico,webmanifest}'
  ],
  maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
  swDest: 'dist/sw.js',
  ignoreURLParametersMatching: [
    /^utm_/,
    /^fbclid$/
  ],
  skipWaiting: false,
  clientsClaim: true,
  runtimeCaching: [
    {
      urlPattern: /^https:\/\/(api|archive-api|air-quality-api)\.open-meteo\.com\/.*/i,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'weather-api-cache',
        expiration: {
          maxEntries: 50,
          maxAgeSeconds: 60 * 60 * 24 // 1 day
        },
        networkTimeoutSeconds: 5
      }
    },
    {
      urlPattern: /^https:\/\/geocoding-api\.open-meteo\.com\/.*/i,
      handler: 'CacheFirst',
      options: {
        cacheName: 'weather-geocoding-cache',
        expiration: {
          maxEntries: 100,
          maxAgeSeconds: 60 * 60 * 24 * 7 // 7 days
        }
      }
    }
  ]
};
