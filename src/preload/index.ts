import { contextBridge, ipcRenderer } from "electron";
type Entry={id:string;name:string;path:string;type:string;source:string;size?:number};
contextBridge.exposeInMainWorld("qiqi",{
 pickFiles:():Promise<Entry[]>=>ipcRenderer.invoke("library:pick-files"),
 pickFolder:():Promise<Entry[]>=>ipcRenderer.invoke("library:pick-folder"),
 importFiles:():Promise<Entry[]>=>ipcRenderer.invoke("library:import-files"),
 openPath:(path:string):Promise<boolean>=>ipcRenderer.invoke("app:open-path",path)
});
