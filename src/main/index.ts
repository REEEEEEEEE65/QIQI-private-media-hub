import { app, BrowserWindow, dialog, ipcMain, shell } from "electron";
import { copyFile, mkdir, readdir, stat } from "node:fs/promises";
import { basename, extname, join } from "node:path";
import { randomUUID } from "node:crypto";
import { loadLibrary, saveLibrary, type LibraryState } from "./storage/libraryStore";

const extensions = new Set([".jpg",".jpeg",".png",".webp",".gif",".mp4",".webm",".mkv",".mov",".epub",".cbz",".cbr"]);
function typeOf(path: string): LibraryState["items"][number]["type"] {
  const ext = extname(path).toLowerCase();
  if ([".jpg",".jpeg",".png",".webp"].includes(ext)) return "image";
  if (ext === ".gif") return "gif";
  if ([".mp4",".webm",".mkv",".mov"].includes(ext)) return "video";
  if (ext === ".epub") return "epub";
  if ([".cbz",".cbr"].includes(ext)) return "comic";
  return "other";
}
function toItem(path: string, source: "imported"|"linked") {
  return { id: randomUUID(), name: basename(path), path, type: typeOf(path), source,
    tags: [], favorite: false, addedAt: Date.now() };
}
let mainWindow: BrowserWindow | null = null;
async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1480, height: 940, minWidth: 1050, minHeight: 700,
    backgroundColor: "#100910", title: "QiQi Private Media Hub",
    webPreferences: {
      preload: join(__dirname, "../preload/index.js"),
      contextIsolation: true, nodeIntegration: false, sandbox: true
    }
  });
  if (process.env.ELECTRON_RENDERER_URL) await mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL);
  else await mainWindow.loadFile(join(__dirname, "../../out/renderer/index.html"));
}
app.whenReady().then(async () => {
  await mkdir(join(app.getPath("userData"), "imports"), { recursive: true });
  await createWindow();
  app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) void createWindow(); });
});
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
ipcMain.handle("library:load", () => loadLibrary());
ipcMain.handle("library:save", async (_event, state: LibraryState) => {
  if (!state || !Array.isArray(state.items) || !Array.isArray(state.tags) || !Array.isArray(state.collections))
    throw new Error("Invalid library state");
  await saveLibrary(state); return true;
});
ipcMain.handle("library:choose-files", async () => {
  const result = await dialog.showOpenDialog({ properties: ["openFile","multiSelections"],
    filters: [{ name: "Media and reading files", extensions: [...extensions].map(x => x.slice(1)) }] });
  return result.canceled ? [] : result.filePaths.map(path => toItem(path, "linked"));
});
ipcMain.handle("library:choose-folder", async () => {
  const result = await dialog.showOpenDialog({ properties: ["openDirectory"] });
  if (result.canceled || !result.filePaths[0]) return [];
  const found: ReturnType<typeof toItem>[] = [];
  async function walk(dir: string, depth: number) {
    if (depth > 15 || found.length >= 10000) return;
    let entries;
    try { entries = await readdir(dir, { withFileTypes: true }); } catch { return; }
    for (const entry of entries) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) await walk(path, depth + 1);
      else if (entry.isFile() && extensions.has(extname(entry.name).toLowerCase())) found.push(toItem(path, "linked"));
      if (found.length >= 10000) break;
    }
  }
  await walk(result.filePaths[0], 0);
  return found;
});
ipcMain.handle("library:import-files", async () => {
  const result = await dialog.showOpenDialog({ properties: ["openFile","multiSelections"],
    filters: [{ name: "Supported files", extensions: [...extensions].map(x => x.slice(1)) }] });
  if (result.canceled) return [];
  const destination = join(app.getPath("userData"), "imports");
  await mkdir(destination, { recursive: true });
  const imported = [];
  for (const source of result.filePaths) {
    const ext = extname(source).toLowerCase();
    if (!extensions.has(ext)) continue;
    const id = randomUUID();
    const target = join(destination, `${id}${ext}`);
    await copyFile(source, target);
    const info = await stat(target);
    imported.push({ ...toItem(target, "imported"), id, name: basename(source), size: info.size });
  }
  return imported;
});
ipcMain.handle("library:open-path", async (_event, path: string) => {
  if (typeof path !== "string" || path.length > 4096) throw new Error("Invalid path");
  return shell.openPath(path);
});
