import { app } from "electron";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";

export interface StoredMedia {
  id: string;
  name: string;
  path: string;
  type: string;
  source: string;
  tags: string[];
  favorite: boolean;
}
export interface LibraryState {
  items: StoredMedia[];
  tags: string[];
}
const defaults: LibraryState = { items: [], tags: ["Art", "Character", "Video", "Read later"] };

function isStoredMedia(value: unknown): value is StoredMedia {
  if (!value || typeof value !== "object") return false;
  const x = value as Record<string, unknown>;
  return typeof x.id === "string" && typeof x.name === "string" &&
    typeof x.path === "string" && typeof x.type === "string" &&
    typeof x.source === "string" && Array.isArray(x.tags) &&
    x.tags.every(t => typeof t === "string") && typeof x.favorite === "boolean";
}

function normalize(value: unknown): LibraryState {
  if (!value || typeof value !== "object") return defaults;
  const raw = value as Record<string, unknown>;
  return {
    items: Array.isArray(raw.items) ? raw.items.filter(isStoredMedia) : [],
    tags: Array.isArray(raw.tags) ? raw.tags.filter((t): t is string => typeof t === "string").slice(0, 500) : defaults.tags
  };
}

const filePath = () => join(app.getPath("userData"), "library-state.json");

export async function loadLibrary(): Promise<LibraryState> {
  try {
    return normalize(JSON.parse(await readFile(filePath(), "utf8")));
  } catch {
    return defaults;
  }
}

export async function saveLibrary(state: LibraryState): Promise<void> {
  const safe = normalize(state);
  const target = filePath();
  const dir = join(app.getPath("userData"));
  await mkdir(dir, { recursive: true });
  const temp = `${target}.tmp`;
  await writeFile(temp, JSON.stringify(safe, null, 2), { encoding: "utf8", mode: 0o600 });
  await rename(temp, target);
}
