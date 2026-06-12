/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import preact from "@preact/preset-vite";

export default defineConfig({
  plugins: [preact()],
  server: {
    // Configure proxy rules here for development.
    // Example:
    // proxy: {
    //   "/api": {
    //     target: "https://your-api-server.com",
    //     changeOrigin: true,
    //     rewrite: (path) => path.replace(/^\/api/, ""),
    //   },
    // },
  },
  test: {
    environment: "jsdom",
  },
});
