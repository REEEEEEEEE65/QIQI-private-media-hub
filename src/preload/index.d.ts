export {};
declare global {
 interface Window { qiqi:{pickFiles:()=>Promise<MediaEntry[]>;pickFolder:()=>Promise<MediaEntry[]>;importFiles:()=>Promise<MediaEntry[]>;openPath:(path:string)=>Promise<boolean>}; }
 type MediaEntry={id:string;name:string;path:string;type:string;source:string;size?:number};
}
