import { app } from "electron";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

export interface LibraryItem {
  id: string;
  name: string;
  path: string;
  type: "image" | "gif" | "video" | "epub" | "comic" | "other";
  source: "imported" | "linked";
  tags: string[];
  favorite: boolean;
  addedAt: number;
}
export interface LibraryState {
  items: LibraryItem[];
  tags: string[];
  collections: { id: string; name: string; itemIds: string[] }[];
}
const defaults: LibraryState = {
  items: [],
  tags: ["Art", "Character", "Video", "Read later"],
  collections: []
};
const statePath = () => join(app.getPath("userData"), "library-state.json");

function validItem(value: unknown): value is LibraryItem {
  if (!value || typeof value !== "object") return false;
  const x = value as Record<string, unknown>;
  return typeof x.id === "string" && typeof x.name === "string" &&
    typeof x.path === "string" && typeof x.type === "string" &&
    typeof x.source === "string" && Array.isArray(x.tags) &&
    x.tags.every(t => typeof t === "string") && typeof x.favorite === "boolean" &&
    typeof x.addedAt === "number";
}
function normalize(raw: unknown): LibraryState {
  if (!raw || typeof raw !== "object") return defaults;
  const x = raw as Record<string, unknown>;
  const tags = Array.isArray(x.tags)
    ? x.tags.filter((t): t is string => typeof t === "string").slice(0, 500)
    : defaults.tags;
  const collections = Array.isArray(x.collections)
    ? x.collections.filter((c): c is {id:string;name:string;itemIds:string[]} =>
        !!c && typeof c === "object" &&
        typeof (c as any).id === "string" && typeof (c as any).name === "string" &&
        Array.isArray((c as any).itemIds))
    : [];
  return {
    items: Array.isArray(x.items) ? x.items.filter(validItem).slice(0, 50000) : [],
    tags,
    collections
  };
}
export async function loadLibrary(): Promise<LibraryState> {
  try { return normalize(JSON.parse(await readFile(statePath(), "utf8"))); }
  catch { return defaults; }
}
export async function saveLibrary(state: LibraryState): Promise<void> {
  const safe = normalize(state);
  const target = statePath();
  await mkdir(dirname(target), { recursive: true });
  const temp = `${target}.tmp`;
  await writeFile(temp, JSON.stringify(safe), { encoding: "utf8", mode: 0o600 });
  await rename(temp, target);
}
