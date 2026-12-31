import { contextBridge, ipcRenderer } from "electron";

type Entry = { id: string; name: string; path: string; type: string; source: string; size?: number };
type StoredMedia = { id: string; name: string; path: string; type: string; source: string; tags: string[]; favorite: boolean };
type LibraryState = { items: StoredMedia[]; tags: string[] };

contextBridge.exposeInMainWorld("qiqi", {
  loadState: (): Promise<LibraryState> => ipcRenderer.invoke("library:load-state"),
  saveState: (state: LibraryState): Promise<boolean> => ipcRenderer.invoke("library:save-state", state),
  pickFiles: (): Promise<Entry[]> => ipcRenderer.invoke("library:pick-files"),
  pickFolder: (): Promise<Entry[]> => ipcRenderer.invoke("library:pick-folder"),
  importFiles: (): Promise<Entry[]> => ipcRenderer.invoke("library:import-files"),
  openPath: (path: string): Promise<boolean> => ipcRenderer.invoke("app:open-path", path)
});
