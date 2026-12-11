/// <reference types="vitest/config" />
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] }), tailwindcss()],
  resolve: { alias: { "@": "/src" } },
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      // /api/books -> http://localhost:3001/books
      "/api": {
        target: "http://localhost:3001",
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    env: { TZ: "Europe/Paris" }, // mêmes dates sur tous les postes
    // Sous Node, react-router/dom chargeait un AUTRE exemplaire de react-router que notre code
    // (« useRouteError must be used within a data router »). En test seulement, on prend le
    // RouterProvider de react-router : un seul exemplaire, donc un seul contexte de routeur.
    alias: { "react-router/dom": "react-router" },
  },
});
