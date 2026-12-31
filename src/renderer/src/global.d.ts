export {};

declare global {
  interface MediaEntry {
    id: string;
    name: string;
    path: string;
    type: string;
    source: string;
    size?: number;
  }

  interface StoredMedia extends MediaEntry {
    tags: string[];
    favorite: boolean;
  }

  interface LibraryState {
    items: StoredMedia[];
    tags: string[];
  }

  interface Window {
    qiqi: {
      loadState: () => Promise<LibraryState>;
      saveState: (state: LibraryState) => Promise<boolean>;
      pickFiles: () => Promise<MediaEntry[]>;
      pickFolder: () => Promise<MediaEntry[]>;
      importFiles: () => Promise<MediaEntry[]>;
      openPath: (path: string) => Promise<boolean>;
    };
  }
}
