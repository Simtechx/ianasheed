import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { megaPresignPlugin } from "./vite-plugin-mega-presign";
import { securityHeadersPlugin } from "./vite-plugin-security-headers";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [
    react(),
    securityHeadersPlugin(mode),
    megaPresignPlugin(mode),
    mode === "development" && componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime"],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("catalog.json")) return "catalog";
          if (id.includes("node_modules")) {
            if (id.includes("react-router") || id.includes("react-dom") || id.includes("/react/")) {
              return "react-vendor";
            }
            if (id.includes("embla-carousel")) return "carousel";
            if (id.includes("lucide-react")) return "icons";
            if (id.includes("next-themes")) return "theme";
          }
        },
      },
    },
  },
}));
