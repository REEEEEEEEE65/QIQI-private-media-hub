import { defineConfig, externalizeDepsPlugin } from "electron-vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
    build: { outDir: "dist-electron", rollupOptions: { output: { entryFileNames: "main.js" } } }
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    build: { outDir: "dist-electron", rollupOptions: { output: { entryFileNames: "preload.js" } } }
  },
  renderer: {
    resolve: { alias: { "@": resolve("src/renderer/src") } },
    plugins: [react()],
    build: { outDir: "../../out/renderer", emptyOutDir: true }
  }
});
