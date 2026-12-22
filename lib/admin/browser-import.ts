import { repository } from "./repository";
import { seedProjects } from "./seed";
import type { AdminProject } from "./types";

// The first version of the admin kept everything in the browser. This moves it to the server.
// Delete this file and its banner once nobody has such data left.
const DATABASE = "seminario-admin";
const LOCAL = "local:";

const result = <T>(request: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

async function open() {
  // Opening would create it, so look first.
  const databases = await indexedDB.databases();
  return databases.some(({ name }) => name === DATABASE) ? result(indexedDB.open(DATABASE)) : null;
}

export type BrowserContent = { projects: AdminProject[]; drafts: AdminProject[]; order: string[] };

/** What this browser still holds, leaving out untouched samples. `null` when there is nothing to move. */
export async function findBrowserContent(): Promise<BrowserContent | null> {
  const database = await open();
  if (!database) return null;
  try {
    const transaction = database.transaction(["projects", "drafts", "meta"]);
    const [stored, drafts, savedOrder]: [AdminProject[], AdminProject[], string[] | undefined] = await Promise.all([
      result(transaction.objectStore("projects").getAll()),
      result(transaction.objectStore("drafts").getAll()),
      result(transaction.objectStore("meta").get("order")),
    ]);
    const seeds = seedProjects();
    const samples = new Set(seeds.map((project) => JSON.stringify(project)));
    const projects = stored.filter((project) => !samples.has(JSON.stringify(project)));
    const order = savedOrder ?? [];
    const reordered = order.join() !== seeds.map(({ id }) => id).join();
    return projects.length || drafts.length || (savedOrder && reordered) ? { projects, drafts, order } : null;
  } finally {
    database.close();
  }
}

/** Copies the browser's content to the server. The browser's copy goes only once all of it has arrived. */
export async function importBrowserContent({ projects, drafts, order }: BrowserContent) {
  const database = await open();
  if (!database) return;
  const uploaded = new Map<string, Promise<string>>();

  const upload = (src: string) => {
    if (!src.startsWith(LOCAL)) return Promise.resolve(src);
    const known = uploaded.get(src);
    if (known) return known;
    const url = result<Blob | undefined>(database.transaction("files").objectStore("files").get(src)).then((file) => {
      if (!file) throw new Error(`Missing file ${src}`);
      return repository.putFile(file);
    });
    uploaded.set(src, url);
    return url;
  };
  const withUrls = async (project: AdminProject): Promise<AdminProject> => ({
    ...project,
    media: await Promise.all(project.media.map(async (item) => ({
      ...item,
      src: await upload(item.src),
      poster: item.poster && (await upload(item.poster)),
    }))),
  });

  try {
    for (const project of projects) await repository.save(await withUrls(project));
    for (const draft of drafts) await repository.saveDraft(await withUrls(draft));
    if (order.length) await repository.reorder(order);
  } finally {
    database.close();
  }
  await result(indexedDB.deleteDatabase(DATABASE));
}
