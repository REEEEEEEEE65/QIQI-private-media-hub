import { app, BrowserWindow, dialog, ipcMain, shell } from "electron";
import { copyFile, mkdir, readdir, stat } from "node:fs/promises";
import { basename, extname, join } from "node:path";
import { randomUUID } from "node:crypto";
import { loadLibrary, saveLibrary, type LibraryState } from "./storage/libraryStore";

const supported = new Set([".jpg",".jpeg",".png",".webp",".gif",".mp4",".webm",".mkv",".mov",".epub",".cbz",".cbr"]);

function mediaType(file: string) {
  const ext = extname(file).toLowerCase();
  if ([".jpg",".jpeg",".png",".webp"].includes(ext)) return "image";
  if (ext === ".gif") return "gif";
  if ([".mp4",".webm",".mkv",".mov"].includes(ext)) return "video";
  if (ext === ".epub") return "epub";
  if ([".cbz",".cbr"].includes(ext)) return "comic";
  return "other";
}

async function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1050,
    minHeight: 680,
    backgroundColor: "#160b11",
    title: "QiQi Private Media Hub",
    webPreferences: {
      preload: join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  if (process.env.ELECTRON_RENDERER_URL) {
    await win.loadURL(process.env.ELECTRON_RENDERER_URL);
  } else {
    await win.loadFile(join(__dirname, "../out/renderer/index.html"));
  }
}

app.whenReady().then(async () => {
  await mkdir(join(app.getPath("userData"), "imports"), { recursive: true });
  await createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) void createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

ipcMain.handle("library:load-state", async () => loadLibrary());

ipcMain.handle("library:save-state", async (_event, state: LibraryState) => {
  if (!state || !Array.isArray(state.items) || !Array.isArray(state.tags)) {
    throw new Error("Invalid library state");
  }
  await saveLibrary(state);
  return true;
});

ipcMain.handle("library:pick-files", async () => {
  const result = await dialog.showOpenDialog({
    properties: ["openFile", "multiSelections"],
    filters: [{
      name: "Supported media",
      extensions: ["jpg","jpeg","png","webp","gif","mp4","webm","mkv","mov","epub","cbz","cbr"]
    }]
  });
  return result.canceled ? [] : result.filePaths.map(path => ({
    id: randomUUID(), name: basename(path), path, type: mediaType(path), source: "linked"
  }));
});

ipcMain.handle("library:pick-folder", async () => {
  const result = await dialog.showOpenDialog({ properties: ["openDirectory"] });
  if (result.canceled || !result.filePaths[0]) return [];

  const found: Array<{id:string;name:string;path:string;type:string;source:string}> = [];

  async function walk(dir: string, depth: number) {
    if (depth > 12 || found.length >= 5000) return;
    let entries;
    try {
      entries = await readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(path, depth + 1);
      } else if (entry.isFile() && supported.has(extname(entry.name).toLowerCase())) {
        found.push({
          id: randomUUID(), name: entry.name, path,
          type: mediaType(path), source: "linked"
        });
      }
      if (found.length >= 5000) break;
    }
  }

  await walk(result.filePaths[0], 0);
  return found;
});

ipcMain.handle("library:import-files", async () => {
  const result = await dialog.showOpenDialog({ properties: ["openFile", "multiSelections"] });
  if (result.canceled) return [];

  const destination = join(app.getPath("userData"), "imports");
  await mkdir(destination, { recursive: true });
  const imported = [];

  for (const source of result.filePaths) {
    const ext = extname(source).toLowerCase();
    if (!supported.has(ext)) continue;
    const id = randomUUID();
    const target = join(destination, `${id}${ext}`);
    await copyFile(source, target);
    const info = await stat(target);
    imported.push({
      id, name: basename(source), path: target,
      type: mediaType(source), source: "imported", size: info.size
    });
  }

  return imported;
});

ipcMain.handle("app:open-path", async (_event, path: string) => {
  if (typeof path !== "string" || path.length > 4096) return false;
  await shell.openPath(path);
  return true;
});
