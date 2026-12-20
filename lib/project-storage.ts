import { openDatabase } from "./local-database";
import type { LineupProject, ProjectSummary } from "./lineup-project";

export async function getProject(id: string): Promise<LineupProject | undefined> {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = database.transaction("projects", "readonly");
    const request = tx.objectStore("projects").get(id);
    tx.oncomplete = () => { database.close(); resolve(request.result as LineupProject | undefined); };
    tx.onabort = () => { database.close(); reject(tx.error); };
  });
}

export async function saveProject(project: LineupProject): Promise<void> {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = database.transaction("projects", "readwrite");
    tx.oncomplete = () => { database.close(); resolve(); };
    tx.onabort = () => { database.close(); reject(tx.error); };
    tx.objectStore("projects").put(project);
  });
}

export async function recentProjects(): Promise<ProjectSummary[]> {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = database.transaction("projects", "readonly");
    const request = tx.objectStore("projects").index("updatedAt").openCursor(null, "prev");
    const projects: ProjectSummary[] = [];
    request.onsuccess = () => {
      const cursor = request.result;
      if (!cursor) return;
      const { id, name, team, updatedAt } = cursor.value as LineupProject;
      projects.push({ id, name, teamName: team.name, updatedAt });
      if (projects.length < 8) cursor.continue();
    };
    tx.oncomplete = () => { database.close(); resolve(projects); };
    tx.onabort = () => { database.close(); reject(tx.error); };
  });
}
