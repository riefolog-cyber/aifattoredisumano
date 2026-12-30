import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import assetOptimizerPlugin from "./vite/__plugins/asset-optimizer-plugin.ts";

export default defineConfig(({ mode }) => ({
  // Per GitHub Pages (project page) gli asset devono stare sotto /aifattoredisumano/
  base: mode === "production" ? "/aifattoredisumano/" : "/",
  plugins: [react(), assetOptimizerPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src/web"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (
            id.includes("node_modules/react/") ||
            id.includes("node_modules/react-dom/") ||
            id.includes("node_modules/wouter/")
          ) {
            return "react-vendor";
          }
        },
      },
    },
  },
  server: {
    port: 4200,
    strictPort: true,
    allowedHosts: true,
    hmr: { overlay: false },
    cors: false,
  },
}));
