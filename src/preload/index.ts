import { contextBridge, ipcRenderer } from "electron";
type Item = {
  id:string; name:string; path:string;
  type:"image"|"gif"|"video"|"epub"|"comic"|"other";
  source:"imported"|"linked"; tags:string[]; favorite:boolean; addedAt:number; size?:number;
};
type State = { items:Item[]; tags:string[]; collections:{id:string;name:string;itemIds:string[]}[] };
contextBridge.exposeInMainWorld("qiqi", {
  load: ():Promise<State> => ipcRenderer.invoke("library:load"),
  save: (state:State):Promise<boolean> => ipcRenderer.invoke("library:save", state),
  chooseFiles: ():Promise<Item[]> => ipcRenderer.invoke("library:choose-files"),
  chooseFolder: ():Promise<Item[]> => ipcRenderer.invoke("library:choose-folder"),
  importFiles: ():Promise<Item[]> => ipcRenderer.invoke("library:import-files"),
  openPath: (path:string):Promise<string> => ipcRenderer.invoke("library:open-path", path)
});
