import { defineConfig } from "vite";
import appFiles from "./scripts/app-files.mjs";
import react from "@vitejs/plugin-react";

export default defineConfig({
  root: "web",
  plugins: [react(),appFiles()],
  publicDir: "public",
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom"],
        },
      },
    },
  },
});
