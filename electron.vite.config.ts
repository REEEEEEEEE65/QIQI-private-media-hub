import { defineConfig, externalizeDepsPlugin } from "electron-vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  main: {
    entry: resolve("src/main/index.ts"),
    plugins: [externalizeDepsPlugin()],
    build: {
      outDir: "dist-electron",
      emptyOutDir: true,
      rollupOptions: {
        output: {
          entryFileNames: "main.js"
        }
      }
    }
  },

  preload: {
    input: {
      preload: resolve("src/preload/index.ts")
    },
    plugins: [externalizeDepsPlugin()],
    build: {
      outDir: "dist-electron",
      emptyOutDir: false,
      rollupOptions: {
        output: {
          entryFileNames: "preload.js"
        }
      }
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
