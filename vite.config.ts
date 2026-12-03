import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import fs from "fs";

// Domain-verification files live in /.well-known at the repo root.
// Copy them into the build output so they keep being served from the deployed site.
const copyWellKnown = (): Plugin => ({
  name: "copy-well-known",
  apply: "build",
  closeBundle() {
    const src = path.resolve(__dirname, ".well-known");
    if (fs.existsSync(src)) fs.cpSync(src, path.resolve(__dirname, "dist/.well-known"), { recursive: true });
  },
});

export default defineConfig(() => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), copyWellKnown()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
