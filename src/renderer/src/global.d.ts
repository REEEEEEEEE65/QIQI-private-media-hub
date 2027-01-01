export {};

declare global {
  interface QiQiItem {
    id: string;
    name: string;
    path: string;
    type: "image" | "gif" | "video" | "epub" | "comic" | "other";
    source: "imported" | "linked";
    tags: string[];
    favorite: boolean;
    addedAt: number;
    size?: number;
  }

  interface QiQiState {
    items: QiQiItem[];
    tags: string[];
    collections: Array<{
      id: string;
      name: string;
      itemIds: string[];
    }>;
  }

  interface Window {
    qiqi: {
      load: () => Promise<QiQiState>;
      save: (state: QiQiState) => Promise<boolean>;
      chooseFiles: () => Promise<QiQiItem[]>;
      chooseFolder: () => Promise<QiQiItem[]>;
      importFiles: () => Promise<QiQiItem[]>;
      openPath: (path: string) => Promise<string>;
    };
  }
}
