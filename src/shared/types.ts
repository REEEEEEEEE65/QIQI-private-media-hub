export type MediaType="image"|"gif"|"video"|"epub"|"comic";
export interface LibraryItem{id:string;name:string;path:string;type:MediaType;source:"imported"|"linked";tags:string[];favorite:boolean;collectionIds:string[]}
export interface Collection{id:string;name:string;itemIds:string[]}
