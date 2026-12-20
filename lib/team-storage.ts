import { openDatabase } from "./local-database";
import type { Team } from "./squad";

const storeName = "teams";

export async function listTeams(): Promise<Team[]> {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, "readonly");
    const request = transaction.objectStore(storeName).getAll();
    transaction.oncomplete = () => {
      database.close();
      resolve(request.result as Team[]);
    };
    transaction.onabort = () => {
      database.close();
      reject(transaction.error);
    };
  });
}

export async function updateTeam(id: string, change: (current?: Team) => Team | undefined): Promise<Team | undefined> {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, "readwrite");
    const store = transaction.objectStore(storeName);
    const request = store.get(id);
    let result: Team | undefined;
    let failure: unknown;

    request.onsuccess = () => {
      try {
        result = change(request.result as Team | undefined);
        if (result) store.put(result);
        else store.delete(id);
      } catch (error) {
        failure = error;
        transaction.abort();
      }
    };
    transaction.oncomplete = () => {
      database.close();
      resolve(result);
    };
    transaction.onabort = () => {
      database.close();
      reject(failure ?? transaction.error);
    };
  });
}
