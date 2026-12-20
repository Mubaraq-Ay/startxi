export function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("startxi", 2);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains("teams")) {
        database.createObjectStore("teams", { keyPath: "id" });
      }
      if (!database.objectStoreNames.contains("projects")) {
        const projects = database.createObjectStore("projects", { keyPath: "id" });
        projects.createIndex("updatedAt", "updatedAt");
      }
    };
    let blocked = false;
    request.onblocked = () => {
      blocked = true;
      reject(new Error("Close other STARTXI tabs and reload to update local storage."));
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const database = request.result;
      if (blocked) { database.close(); return; }
      database.onversionchange = () => database.close();
      resolve(database);
    };
  });
}
