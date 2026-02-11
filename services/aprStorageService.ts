const DB_NAME = 'eqtl_files';
const DB_VERSION = 1;
const STORE_NAME = 'apr_files';

export type AprFileEntry = {
  id: string; // Unique file id
  recordId: string;
  name: string;
  type: string;
  size: number;
  lastModified: number;
  blob: Blob;
};

const openDb = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION + 1); // incremented version

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('recordId', 'recordId', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

const withStore = async <T>(
  mode: IDBTransactionMode,
  fn: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, mode);
    const store = tx.objectStore(STORE_NAME);
    const request = fn(store);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);

    tx.oncomplete = () => db.close();
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
};

export const saveAprFile = async (entry: AprFileEntry): Promise<void> => {
  await withStore('readwrite', (store) => store.put(entry));
};

export const getAprFile = async (id: string): Promise<AprFileEntry | undefined> => {
  const result = await withStore('readonly', (store) => store.get(id));
  return result as AprFileEntry | undefined;
};

export const getAprFilesByRecord = async (recordId: string): Promise<AprFileEntry[]> => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const index = store.index('recordId');
    const request = index.getAll(recordId);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    tx.oncomplete = () => db.close();
  });
};

export const deleteAprFile = async (id: string): Promise<void> => {
  await withStore('readwrite', (store) => store.delete(id));
};
