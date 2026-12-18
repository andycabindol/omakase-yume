import { defineConfig } from "vite";

// Base path the site is served from. Override at build time, e.g.:
//   BASE_PATH=/mama-papa-christmas-2026/ npm run build
// Default is the GitHub Pages project URL.
const base = process.env.BASE_PATH || "/omakase-yume/";

export default defineConfig({
  base,
  server: {
    host: true,
    port: 5173,
  },
});
