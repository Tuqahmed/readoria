import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from "vite-plugin-pwa"

// https://vite.dev/config/
export default defineConfig({
  devtools: false,
  plugins: [react(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "Readoria",
        short_name: "Readoria",
        description: "A year between the pages.",
        display: "standalone",
        theme_color: "#682C3A",
        background_color: "#F6F0E7",
        icons: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
        ]
      },
      workbox: {
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.hostname.endsWith(".supabase.co") && url.pathname.startsWith("/rest/"),
            handler: "NetworkFirst",
            options: { cacheName: "library-data", networkTimeoutSeconds: 5 }
          },
          {
            urlPattern: ({ request }) => request.destination === "image",
            handler: "CacheFirst",
            options: { cacheName: "covers", expiration: { maxEntries: 500 } }
          }
        ]
      }
    })
  ],
})
