import { defineConfig } from "vite";

export default defineConfig({
  // GitHub Pages project site: https://USERNAME.github.io/omakase-yume/
  base: "/omakase-yume/",
  server: {
    host: true,
    port: 5173,
  },
});
