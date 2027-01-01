import { defineConfig, externalizeDepsPlugin } from "electron-vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  // electron-vite erkennt src/main/index.ts automatisch.
  main: {
    plugins: [externalizeDepsPlugin()],
    build: {
      outDir: "dist-electron/main",
      emptyOutDir: true
    }
  },

  // Separates Verzeichnis verhindert, dass der Main-Build überschrieben wird.
  preload: {
    plugins: [externalizeDepsPlugin()],
    build: {
      outDir: "dist-electron/preload",
      emptyOutDir: true
    }
  },

  renderer: {
    resolve: {
      alias: {
        "@": resolve("src/renderer/src")
      }
    },
    plugins: [react()],
    build: {
      outDir: "out/renderer",
      emptyOutDir: true
    }
  }
});
