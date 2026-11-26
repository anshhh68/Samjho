import type { Locale } from "@/shared/languages/locales";
import type { Analysis } from "@/shared/schema/analysis";

/**
 * Documents the person chose to keep, stored in this browser only (IndexedDB).
 * Nothing is saved unless they press "Save on this device", and "Delete everything" removes
 * the whole database.
 */
export interface SavedDocument {
  id: string;
  savedAt: number;
  title: string;
  text: string;
  explanations: Partial<Record<Locale, Analysis>>;
  doneSteps: Record<string, boolean>;
}

const DB_NAME = "samjho-history";
const STORE = "documents";

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function open(): Promise<IDBDatabase> {
  const req = indexedDB.open(DB_NAME, 1);
  req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" });
  return request(req);
}

async function withStore<T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await open();
  try {
    return await request(run(db.transaction(STORE, mode).objectStore(STORE)));
  } finally {
    db.close();
  }
}

export function saveDocument(doc: SavedDocument): Promise<IDBValidKey> {
  return withStore("readwrite", (store) => store.put(doc));
}

export async function listDocuments(): Promise<SavedDocument[]> {
  const all = await withStore<SavedDocument[]>("readonly", (store) => store.getAll());
  return all.sort((a, b) => b.savedAt - a.savedAt);
}

export function deleteSavedDocument(id: string): Promise<undefined> {
  return withStore("readwrite", (store) => store.delete(id));
}

export function deleteAllSaved(): Promise<IDBDatabase> {
  return request(indexedDB.deleteDatabase(DB_NAME) as IDBRequest<IDBDatabase>);
}

/** False in browsers where storage is blocked or unavailable (we then hide "Save"). */
export function historyAvailable(): boolean {
  try {
    return typeof indexedDB !== "undefined";
  } catch {
    return false;
  }
}
